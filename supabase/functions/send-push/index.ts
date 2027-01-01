// @ts-nocheck
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import webpush from "https://esm.sh/web-push@3.6.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-push-secret, x-konecta-worker-secret",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Método não permitido." }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (!serviceRoleKey) return new Response(JSON.stringify({ error: "Configuração do servidor incompleta." }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const supabaseClient = createClient(Deno.env.get("SUPABASE_URL") ?? "", serviceRoleKey);
    const authHeader = req.headers.get("Authorization") ?? "";
    const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const xPushSecret = req.headers.get("x-push-secret") ?? "";
    const xWorkerSecret = req.headers.get("x-konecta-worker-secret") ?? "";
    const configuredPushSecret = Deno.env.get("PUSH_WEBHOOK_SECRET") ?? "";
    const isServiceRole = bearerToken.length > 0 && bearerToken === serviceRoleKey;
    const isPushSecret = configuredPushSecret.length > 0 && xPushSecret === configuredPushSecret;

    const { data: workerSetting, error: workerSettingError } = await supabaseClient.from("konecta_ai_settings").select("setting_value").eq("setting_key", "worker_secret").maybeSingle();
    const expectedWorkerSecret = workerSetting?.setting_value?.value;
    const isWorkerSecret = !workerSettingError && typeof expectedWorkerSecret === "string" && xWorkerSecret.length > 0 && xWorkerSecret.length === expectedWorkerSecret.length && [...xWorkerSecret].every((ch, i) => ch.charCodeAt(0) === expectedWorkerSecret.charCodeAt(i));
    if (!isServiceRole && !isPushSecret && !isWorkerSecret) return new Response(JSON.stringify({ error: "Não autorizado" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { user_id, title, body, icon, url, notification_type, target_type, target_id, notification_id } = await req.json();
    if (!user_id || !title) return new Response(JSON.stringify({ error: "Parâmetros obrigatórios em falta." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    let actorId = null;
    let actorAvatarUrl = icon || null;
    let effectiveNotificationType = notification_type || null;
    if (notification_id) {
      const { data: notification } = await supabaseClient.from("notifications")
        .select("actor_id, notification_type, target_type, target_id")
        .eq("id", notification_id).maybeSingle();
      actorId = notification?.actor_id || null;
      effectiveNotificationType = effectiveNotificationType || notification?.notification_type || null;
      if (actorId) {
        const { data: actor } = await supabaseClient.from("profiles")
          .select("avatar_url").eq("user_id", actorId).maybeSingle();
        actorAvatarUrl = actor?.avatar_url || actorAvatarUrl;
      }
    }

    // Respect each account's global push switch, notification categories and quiet hours
    // before attempting delivery to Android/iOS or browser devices.
    const [{ data: userSettings, error: settingsError }, { data: categoryPreferences, error: categoryError }] = await Promise.all([
      supabaseClient.from("user_settings")
        .select("push_notifications,timezone,privacy_settings")
        .eq("user_id", user_id).maybeSingle(),
      supabaseClient.from("notification_preferences")
        .select("likes,comments,follows,friend_requests,messages,community_updates,event_updates,friend_suggestions")
        .eq("user_id", user_id).maybeSingle()
    ]);
    if (settingsError) throw settingsError;
    if (categoryError) throw categoryError;
    if (userSettings?.push_notifications === false) {
      return new Response(JSON.stringify({ success: true, skipped: true, reason: "push_disabled", count: 0, attempted: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const preferenceKeyByType = {
      post_like: "likes", reel_like: "likes", like: "likes",
      post_comment: "comments", reel_comment: "comments", comment: "comments",
      new_follower: "follows", follow: "follows",
      friend_request: "friend_requests",
      message: "messages",
      community_update: "community_updates", community_post: "community_updates",
      community_invitation: "community_updates", community_announcement: "community_updates",
      event_update: "event_updates", event_invitation: "event_updates", event_reminder: "event_updates",
      friend_suggestion: "friend_suggestions", personalized_recommendation: "friend_suggestions"
    };
    const preferenceKey = preferenceKeyByType[effectiveNotificationType || ""];
    if (preferenceKey && categoryPreferences?.[preferenceKey] === false) {
      return new Response(JSON.stringify({ success: true, skipped: true, reason: "notification_category_disabled", category: preferenceKey, count: 0, attempted: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const devicePreferences = userSettings?.privacy_settings?.device_preferences || {};
    if (devicePreferences.quiet_hours === true) {
      const parseClock = (value, fallback) => {
        const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ""));
        if (!match) return fallback;
        const hours = Number(match[1]), minutes = Number(match[2]);
        return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : fallback;
      };
      const timezone = userSettings?.timezone || "Africa/Luanda";
      const clockParts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).formatToParts(new Date());
      const hour = Number(clockParts.find(part => part.type === "hour")?.value || 0);
      const minute = Number(clockParts.find(part => part.type === "minute")?.value || 0);
      const nowMinutes = hour * 60 + minute;
      const startMinutes = parseClock(devicePreferences.quiet_start, 22 * 60);
      const endMinutes = parseClock(devicePreferences.quiet_end, 7 * 60);
      const isQuiet = startMinutes <= endMinutes
        ? nowMinutes >= startMinutes && nowMinutes < endMinutes
        : nowMinutes >= startMinutes || nowMinutes < endMinutes;
      if (isQuiet) {
        return new Response(JSON.stringify({ success: true, skipped: true, reason: "quiet_hours", count: 0, attempted: 0 }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
    }

    const categoryId = effectiveNotificationType === "friend_request"
      ? "konecta_friend_request"
      : effectiveNotificationType === "message" ? "konecta_message" : undefined;

    const { data: devices, error } = await supabaseClient.from("push_devices").select("*").eq("user_id", user_id).eq("enabled", true);
    if (error) throw error;
    if (!devices?.length) return new Response(JSON.stringify({
      success: false, count: 0, attempted: 0, native: { attempted: 0, sent: 0, failed: 0 },
      web: { attempted: 0, sent: 0, failed: 0 }, message: "Sem dispositivos associados."
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const isIncomingCall = effectiveNotificationType === "incoming_call";
    const officialLogo = icon || "https://pub-1254e1eb3a2d4f5c862358bd53521486.r2.dev/Emails/file_0000000048e081f4b8e6153888da12ba.png";
    const notificationData = {
      id: notification_id || target_id || undefined,
      url: url || (isIncomingCall ? "/messages" : "/notifications"),
      notification_type: effectiveNotificationType || "push",
      target_type: target_type || null,
      target_id: target_id || null,
      actor_id: actorId,
      actor_avatar_url: actorAvatarUrl,
      action: categoryId || null,
      tag: isIncomingCall ? ("konecta-call-" + (target_id || notification_id || user_id)) : (notification_id || undefined),
    };
    const nativeDevices = devices.filter((device) => {
      const token = typeof device.device_token === "string" ? device.device_token : "";
      return token.startsWith("ExpoPushToken[") || token.startsWith("ExponentPushToken[") || device.platform === "android" || device.platform === "ios";
    });
    const webDevices = devices.filter((device) => !nativeDevices.includes(device));
    const results = [];
    let nativeSent = 0, nativeFailed = 0, webSent = 0, webFailed = 0;

    // Expo exige que cada request contenha tokens do mesmo projeto EAS.
    // Tokens antigos de diferentes organizações/projetos podem coexistir na tabela.
    // Enviar um token por request evita que um token antigo bloqueie todos os dispositivos.
    for (const device of nativeDevices) {
      const message = {
        to: device.device_token, title, body: body || "", sound: "default",
        priority: isIncomingCall ? "high" : "default",
        channelId: isIncomingCall ? "calls" : "default",
        ...(categoryId ? { categoryId } : {}),
        ...(actorAvatarUrl ? { richContent: { image: actorAvatarUrl } } : {}),
        data: notificationData,
      };
      try {
        const response = await fetch("https://exp.host/--/api/v2/push/send", {
          method: "POST",
          headers: { "Accept": "application/json", "Accept-Encoding": "gzip, deflate", "Content-Type": "application/json" },
          body: JSON.stringify([message]),
        });
        const payload = await response.json().catch(() => ({}));
        const ticket = Array.isArray(payload?.data) ? payload.data[0] : payload?.data;
        if (!response.ok || ticket?.status !== "ok") {
          nativeFailed++;
          const reason = ticket?.details?.error || ticket?.message || payload?.errors?.[0]?.message || response.statusText || "Falha no serviço Expo Push";
          results.push({ id: device.id, status: "failed", provider: "expo", reason });
          if (reason === "DeviceNotRegistered") {
            await supabaseClient.from("push_devices").delete().eq("id", device.id);
          }
        } else {
          nativeSent++;
          results.push({ id: device.id, status: "accepted_by_expo", provider: "expo", ticket_id: ticket.id || null });
        }
      } catch (error) {
        nativeFailed++;
        results.push({ id: device.id, status: "expo_network_error", provider: "expo", reason: String(error?.message || error).slice(0, 240) });
      }
    }

    if (webDevices.length > 0) {
      const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY");
      const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY");
      const vapidSubject = Deno.env.get("VAPID_SUBJECT") || "mailto:suporte@konectaangola.online";
      if (!vapidPublicKey || !vapidPrivateKey) {
        webFailed += webDevices.length;
        results.push({ status: "web_push_not_configured", attempted: webDevices.length });
      } else {
        webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
        const webPayload = JSON.stringify({
          ...notificationData, title, body: body || "", icon: actorAvatarUrl || officialLogo, badge: officialLogo, image: actorAvatarUrl || undefined,
          requireInteraction: isIncomingCall, silent: false
        });
        const webResults = await Promise.allSettled(webDevices.map(async (device) => {
          let subscription;
          try { subscription = typeof device.device_token === "string" ? JSON.parse(device.device_token) : device.device_token; }
          catch { return { id: device.id, status: "invalid_json", provider: "web" }; }
          try {
            await webpush.sendNotification(subscription, webPayload);
            return { id: device.id, status: "accepted_by_webpush", provider: "web" };
          } catch (err) {
            if (err?.statusCode === 410 || err?.statusCode === 404) await supabaseClient.from("push_devices").delete().eq("id", device.id);
            return { id: device.id, status: "failed", provider: "web", reason: String(err?.message || err).slice(0, 240) };
          }
        }));
        for (const item of webResults) {
          if (item.status === "fulfilled" && item.value.status === "accepted_by_webpush") {
            webSent++;
            results.push(item.value);
          } else {
            webFailed++;
            results.push(item.status === "fulfilled" ? item.value : {
              status: "failed", provider: "web", reason: String(item.reason?.message || item.reason || "Erro push").slice(0, 240)
            });
          }
        }
      }
    }

    const attempted = devices.length;
    const sent = nativeSent + webSent;
    const failed = nativeFailed + webFailed;
    const responseBody = {
      success: failed === 0 && sent > 0,
      partial_success: sent > 0 && failed > 0,
      count: sent,
      attempted,
      failed,
      native: { attempted: nativeDevices.length, sent: nativeSent, failed: nativeFailed },
      web: { attempted: webDevices.length, sent: webSent, failed: webFailed },
      results
    };
    if (failed > 0) console.error("KONECTA push partial/total failure", JSON.stringify({
      user_id, notification_type, native: responseBody.native, web: responseBody.web,
      reasons: results.filter((item) => item.status === "failed" || item.status.endsWith("_error")).map((item) => item.reason || item.status).slice(0, 12)
    }));
    return new Response(JSON.stringify(responseBody), {
      status: failed === 0 || attempted === 0 ? 200 : 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error("KONECTA send-push error", String(err?.message || err));
    return new Response(JSON.stringify({ error: err?.message || "Erro interno no servidor push" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});