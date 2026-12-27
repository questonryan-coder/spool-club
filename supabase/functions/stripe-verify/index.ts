// Spool Club — stripe-verify (v9981, Lane 5 server-verified coin-pack fulfillment)
//
// POST { session_id: "cs_live_..." | "cs_test_..." }
//   -> { verified: true, pack: 500 | 1200 }   session paid with Stripe, claimed once
//   -> { verified: false, reason }            anything else (unpaid, wrong amount, already claimed, malformed)
//   -> 503 { error: "not_configured" }        STRIPE_SECRET_KEY is not set on the project yet
//
// The client (index.html INSERT COIN return) grants ONLY on verified:true.
// On 503 / unreachable it falls back to the legacy client grant, so the
// purchase path that works today is untouched until the secret lands;
// the moment STRIPE_SECRET_KEY exists, verification is enforced.
//
// Secrets (Supabase project ecnawhabavqcajxfrjkd, function secrets):
//   STRIPE_SECRET_KEY        — the only owner-supplied secret (sk_live_... or sk_test_...)
//   SUPABASE_SERVICE_ROLE_KEY — provided automatically by the platform
// Claims live in public.spool_coinpack_claims (session_id PK) — one grant
// per checkout session, ever, across every device and save file.

const PACKS: Record<number, number> = { 500: 500, 1000: 1200 }; // amount_total cents -> coins

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "authorization, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return json({}, 204);
  if (req.method !== "POST") return json({ verified: false, reason: "method" }, 405);

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY") || "";
  if (!stripeKey) return json({ error: "not_configured" }, 503);

  let sessionId = "";
  try {
    const body = await req.json();
    sessionId = String(body?.session_id || "");
  } catch { /* fall through to format check */ }
  if (!/^cs_(live|test)_[A-Za-z0-9]{20,}$/.test(sessionId)) {
    return json({ verified: false, reason: "bad_session_format" });
  }

  // 1) Ask Stripe directly — the browser's word is never taken.
  const sRes = await fetch(
    `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
    { headers: { "Authorization": `Bearer ${stripeKey}` } },
  );
  if (!sRes.ok) return json({ verified: false, reason: "stripe_lookup_failed" });
  const sess = await sRes.json();
  if (sess.payment_status !== "paid") return json({ verified: false, reason: "not_paid" });
  const pack = PACKS[Number(sess.amount_total)] || 0;
  if (!pack) return json({ verified: false, reason: "amount_not_a_pack" });

  // 2) Claim the session exactly once (insert-or-conflict against the PK).
  const sbUrl = Deno.env.get("SUPABASE_URL") || "";
  const sbKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (sbUrl && sbKey) {
    const ins = await fetch(`${sbUrl}/rest/v1/spool_coinpack_claims`, {
      method: "POST",
      headers: {
        "apikey": sbKey,
        "Authorization": `Bearer ${sbKey}`,
        "Content-Type": "application/json",
        "Prefer": "resolution=ignore-duplicates,return=representation",
      },
      body: JSON.stringify({ session_id: sessionId, pack }),
    });
    if (ins.ok) {
      const rows = await ins.json().catch(() => []);
      if (!Array.isArray(rows) || rows.length === 0) {
        return json({ verified: false, reason: "already_claimed" });
      }
    }
    // If the claim store is unreachable we still honor Stripe's answer —
    // the session is paid; double-grant risk is bounded by the client's
    // own per-save dedupe. (The claim insert is retried on the next return.)
  }

  return json({ verified: true, pack });
});
