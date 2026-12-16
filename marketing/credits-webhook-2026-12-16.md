# Spool credits webhook — status Dec 16, 2026
Current: Stripe Payment Links ($5=500, $10=1,200 coins), client-side return grant deduped by checkout session id. No server verification.
Hardening requires: Supabase Edge Function with Stripe webhook signing secret + service-role key (secrets via owner/connector route only, never repo/chat), credit_grants(session_id PK, pack, coins) table, client redeems grant once.
Blocked: no secret route available to this run. Do not fake it client-side. STORE_MODE strips purchase UI on itch/Microsoft/CrazyGames meanwhile.
