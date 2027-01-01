import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[c]!);
const firstWord = (value: unknown) => {
  const clean = String(value ?? "").trim().replace(/\s+/g, " ");
  return clean ? clean.split(" ")[0].slice(0, 80) : "";
};

Deno.serve(async (req: Request) => {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...cors, "Content-Type": "application/json" },
  });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization) return json({ error: "Sessão não encontrada." }, 401);
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const from = Deno.env.get("RESEND_FROM_EMAIL");
    if (!url || !anon || !service || !resendKey || !from) {
      return json({ error: "Configuração de email incompleta." }, 500);
    }

    const userClient = createClient(url, anon, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await userClient.auth.getUser();
    if (authError || !authData.user) return json({ error: "Sessão inválida." }, 401);
    const { data: isAdmin, error: roleError } = await userClient.rpc("is_konecta_admin");
    if (roleError || isAdmin !== true) return json({ error: "Apenas administradores podem enviar mensagens." }, 403);

    const body = await req.json();
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const html = typeof body.html === "string" ? body.html : "";
    // Default to promotion to preserve the previous campaign endpoint's safe audience rules.
    const messageType = body.message_type ?? "promotion";
    const audience = body.audience ?? (messageType === "promotion" ? "subscribers" : "all_users");
    const operationalTypes = ["service_update", "security", "account"];

    if (!["promotion", "operational"].includes(messageType)) {
      return json({ error: "Tipo de mensagem inválido." }, 400);
    }
    if (messageType === "promotion" && audience !== "subscribers") {
      return json({ error: "Promoções só podem ser enviadas a subscritores com consentimento ativo." }, 403);
    }
    if (messageType === "operational" && !["all_users", "subscribers"].includes(audience)) {
      return json({ error: "Público operacional inválido." }, 400);
    }
    const noticeType = body.notice_type;
    if (messageType === "operational" && !operationalTypes.includes(noticeType)) {
      return json({ error: "Comunicado operacional inválido. Use service_update, security ou account." }, 400);
    }
    if (!subject || subject.length > 180 || !html.trim() || html.length > 60000) {
      return json({ error: "Assunto (até 180 caracteres) e HTML (até 60 KB) são obrigatórios." }, 400);
    }
    if (/<(script|iframe|object|embed)\b/i.test(html)) {
      return json({ error: "O conteúdo contém elementos HTML não permitidos." }, 400);
    }

    const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
    const recipients: { email: string; name: string }[] = [];
    let skippedEmailPreferences = 0;
    if (messageType === "promotion" || audience === "subscribers") {
      let page = 0;
      const pageSize = 1000;
      while (page < 10) {
        const { data, error } = await admin.from("email_subscribers")
          .select("user_id,email,first_name,status,consented_at,unsubscribed_at")
          .eq("status", "active")
          .not("consented_at", "is", null)
          .is("unsubscribed_at", null)
          .range(page * pageSize, (page + 1) * pageSize - 1);
        if (error) return json({ error: "Erro ao consultar subscritores.", details: error.message }, 500);

        // Promotional campaigns respect the account's email-notification preference.
        // Operational security/account notices continue through their separate audience path.
        const linkedUserIds = [...new Set((data || []).map((s) => s.user_id).filter(Boolean))];
        const optedOutUserIds = new Set();
        if (messageType === "promotion" && linkedUserIds.length) {
          const { data: userSettings, error: preferenceError } = await admin.from("user_settings")
            .select("user_id,email_notifications")
            .in("user_id", linkedUserIds);
          if (preferenceError) return json({ error: "Não foi possível consultar preferências de email.", details: preferenceError.message }, 500);
          for (const setting of userSettings || []) {
            if (setting.email_notifications === false) optedOutUserIds.add(String(setting.user_id));
          }
        }
        for (const s of data || []) {
          const email = String(s.email || "").trim().toLowerCase();
          if (!validEmail(email)) continue;
          if (messageType === "promotion" && s.user_id && optedOutUserIds.has(String(s.user_id))) {
            skippedEmailPreferences++;
            continue;
          }
          recipients.push({ email, name: firstWord(s.first_name) });
        }
        if (!data || data.length < pageSize) break;
        page++;
      }
    } else {
      const pageSize = 500;
      for (let page = 1; page <= 100; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: pageSize });
        if (error) return json({ error: "Não foi possível consultar os utilizadores.", details: error.message }, 500);
        for (const u of data.users || []) {
          if (!u.email || !u.email_confirmed_at || u.deleted_at || u.banned_until) continue;
          const email = u.email.trim().toLowerCase();
          if (!validEmail(email)) continue;
          const meta = u.user_metadata || {};
          recipients.push({
            email,
            name: firstWord(meta.first_name || meta.full_name || meta.name),
          });
        }
        if (!data.users || data.users.length < pageSize) break;
      }
    }

    const unique = [...new Map(recipients.map((r) => [r.email, r])).values()];
    if (!unique.length && skippedEmailPreferences > 0) {
      return json({ success: true, message: "Nenhum envio necessário: os subscritores associados desativaram notificações por email.", eligible_recipients: 0, sent: 0, failed: 0, skipped_email_preferences: skippedEmailPreferences });
    }
    if (!unique.length) return json({ error: "Não existem destinatários elegíveis para este público." }, 400);

    let sent = 0, failed = 0;
    const failures: string[] = [];
    for (const recipient of unique) {
      const greeting = recipient.name ? "Olá, " + escapeHtml(recipient.name) + "!" : "Olá!";
      let personalized = /<body\b[^>]*>/i.test(html)
        ? html.replace(/(<body\b[^>]*>)/i, "$1" + '<p style="font-family:Arial,sans-serif">' + greeting + "</p>")
        : '<p style="font-family:Arial,sans-serif">' + greeting + "</p>" + html;
      if (messageType === "promotion" && !/cancelar|unsubscribe|descadast/i.test(personalized)) {
        personalized += '<p style="font:12px Arial,sans-serif;color:#667085">Recebe esta mensagem porque autorizou comunicações promocionais da KONECTA. <a href="https://konectaangola.online/cancelar-inscricao">Cancelar inscrição</a>.</p>';
      }
      try {
        const headers = messageType === "promotion" ? {
          "List-Unsubscribe": "<https://konectaangola.online/cancelar-inscricao>",
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        } : undefined;
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: "Bearer " + resendKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: "KONECTA <" + from + ">",
            to: [recipient.email],
            subject,
            html: personalized,
            text: greeting + "\n\n" + subject + (messageType === "promotion" ? "\n\nPara cancelar a inscrição: https://konectaangola.online/cancelar-inscricao" : "\n\nComunicado oficial da KONECTA."),
            ...(headers ? { headers } : {}),
            tags: [
              { name: "message_type", value: messageType },
              { name: "audience", value: audience },
              ...(messageType === "operational" ? [{ name: "notice_type", value: noticeType }] : []),
            ],
          }),
        });
        if (response.ok) sent++;
        else {
          failed++;
          if (failures.length < 10) failures.push(recipient.email + ": " + (await response.text()).slice(0, 150));
        }
      } catch (error) {
        failed++;
        if (failures.length < 10) failures.push(recipient.email + ": " + String(error).slice(0, 150));
      }
    }
    return json({
      success: failed === 0,
      message_type: messageType,
      notice_type: messageType === "operational" ? noticeType : null,
      audience,
      eligible_recipients: unique.length,
      skipped_email_preferences: skippedEmailPreferences,
      sent,
      failed,
      failures,
    });
  } catch (error) {
    console.error("send-email-campaign error:", error);
    return json({ error: "Erro interno ao processar mensagem." }, 500);
  }
});