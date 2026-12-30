import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const EXPECTED_AD_UNIT = "ca-app-pub-6416409704289308/4422376876";

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

function derToP1363(der: Uint8Array): Uint8Array {
  let i = 0;
  if (der[i++] !== 0x30) throw new Error("invalid_der");
  let sequenceLength = der[i++];
  if (sequenceLength & 0x80) {
    const count = sequenceLength & 0x7f;
    sequenceLength = 0;
    for (let j = 0; j < count; j++) sequenceLength = (sequenceLength << 8) | der[i++];
  }
  if (der[i++] !== 0x02) throw new Error("invalid_der_r");
  let rLength = der[i++];
  let r = der.slice(i, i + rLength); i += rLength;
  if (der[i++] !== 0x02) throw new Error("invalid_der_s");
  let sLength = der[i++];
  let s = der.slice(i, i + sLength);
  while (r.length > 32 && r[0] === 0) r = r.slice(1);
  while (s.length > 32 && s[0] === 0) s = s.slice(1);
  if (r.length > 32 || s.length > 32) throw new Error("invalid_signature_size");
  const out = new Uint8Array(64);
  out.set(r, 32 - r.length);
  out.set(s, 64 - s.length);
  return out;
}

async function verifyAdMobSignature(rawQuery: string, signature: string, keyId: string): Promise<boolean> {
  const response = await fetch("https://www.gstatic.com/admob/reward/verifier-keys.json", {
    headers: { "cache-control": "no-cache" },
  });
  if (!response.ok) throw new Error("admob_key_server_unavailable");
  const payload = await response.json();
  const key = payload.keys?.find((entry: { keyId: number }) => String(entry.keyId) === keyId);
  if (!key?.base64) return false;

  const cryptoKey = await crypto.subtle.importKey(
    "spki",
    Uint8Array.from(atob(key.base64), (c) => c.charCodeAt(0)),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["verify"],
  );

  const derSignature = decodeBase64Url(signature);
  const signatureBytes = derSignature[0] === 0x30 ? derToP1363(derSignature) : derSignature;
  return await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    cryptoKey,
    signatureBytes,
    new TextEncoder().encode(rawQuery),
  );
}

Deno.serve(async (req: Request) => {
  if (req.method !== "GET") return new Response("method_not_allowed", { status: 405 });
  try {
    const url = new URL(req.url);
    const rawQuery = url.search.startsWith("?") ? url.search.slice(1) : url.search;
    const signatureMarker = "&signature=";
    const signatureIndex = rawQuery.indexOf(signatureMarker);
    if (signatureIndex < 0 || !rawQuery.endsWith(
      "&key_id=" + (url.searchParams.get("key_id") ?? ""),
    )) return new Response("invalid_callback_format", { status: 400 });

    const signedContent = rawQuery.slice(0, signatureIndex);
    const signature = url.searchParams.get("signature");
    const keyId = url.searchParams.get("key_id");
    if (!signature || !keyId) return new Response("missing_signature", { status: 400 });

    const valid = await verifyAdMobSignature(signedContent, signature, keyId);
    if (!valid) return new Response("invalid_signature", { status: 401 });

    const userId = url.searchParams.get("user_id") ?? "";
    const transactionId = url.searchParams.get("transaction_id") ?? "";
    const adUnit = url.searchParams.get("ad_unit") ?? "";
    const rewardAmount = Number(url.searchParams.get("reward_amount"));
    const rewardItem = url.searchParams.get("reward_item") ?? "";
    const admobTimestamp = url.searchParams.get("timestamp") ?? "";
    const customData = url.searchParams.get("custom_data") ?? "";

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId))
      return new Response("invalid_user_id", { status: 400 });
    if (!transactionId || adUnit !== EXPECTED_AD_UNIT || rewardAmount !== 50 ||
        !["coins", "konecta coins"].includes(rewardItem.toLowerCase()) ||
        customData !== "konecta_coins_50" || !admobTimestamp)
      return new Response("invalid_reward_parameters", { status: 400 });

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.rpc("credit_konecta_ad_reward", {
      p_user_id: userId,
      p_transaction_id: transactionId,
      p_ad_unit_id: adUnit,
      p_reward_amount: rewardAmount,
      p_reward_item: rewardItem,
      p_admob_timestamp: admobTimestamp,
    });
    if (error) {
      console.error("reward_credit_failed", error.message);
      return new Response("reward_processing_failed", { status: 500 });
    }
    if (data?.credited === false && data?.reason === "duplicate")
      return new Response("duplicate_ignored", { status: 200 });
    if (data?.credited === false && data?.reason === "daily_limit")
      return new Response("daily_limit_reached", { status: 200 });
    if (data?.credited === false && data?.reason === "cooldown")
      return new Response("cooldown_active", { status: 200 });
    return new Response("reward_credited", { status: 200 });
  } catch (error) {
    console.error("admob_ssv_error", error);
    return new Response("server_error", { status: 500 });
  }
});
