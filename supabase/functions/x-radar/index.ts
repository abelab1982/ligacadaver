import { collect } from "./search.mjs";

// This endpoint only accepts the single-use ticket sent by the database cron.
// Neither the X token nor the Supabase service key is sent by the scheduler.
async function rpc(name: string, args: Record<string, unknown>) {
  const secret = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default ||
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!secret) throw new Error("storage_error");
  const response = await fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/" + name, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(7000),
    headers: { apikey: secret, "Content-Type": "application/json",
      ...(secret.startsWith("sb_secret_") ? {} : { Authorization: "Bearer " + secret }) },
    body: JSON.stringify(args),
  });
  if (!response.ok) throw new Error("storage_error");
  return response.json();
}

Deno.serve(async req => {
  if (req.method !== "POST") return new Response(null, {status: 405});
  const ticket = req.headers.get("x-radar-ticket");
  if (!ticket || !/^[a-f0-9-]{36}$/.test(ticket)) return new Response(null, {status: 403});
  const token = Deno.env.get("X_BEARER_TOKEN")?.trim();
  let lease;
  try {
    lease = await rpc("x_radar_claim", { ticket, configured: Boolean(token) });
  } catch {
    return new Response(null, {status: 503});
  }
  if (!lease) return new Response(null, {status: 403});
  try {
    const aiKey = Deno.env.get("RADAR_X_AI_APPROVED")?.trim() === "yes" && Deno.env.get("RADAR_OPENROUTER_API_KEY")?.trim();
    const result = await collect(lease, token, fetch, aiKey || "");
    Object.assign(result,{aiReady:Boolean(aiKey)});
    if (!await rpc("x_radar_finish", { ticket, result, failure: null })) throw new Error("storage_error");
    return new Response(null, {status: 204});
  } catch (error) {
    const code = error instanceof Error && /^(x_[0-9]{3}|expired_window|stalled_page|invalid_post|unexpected_response|invalid_window)$/.test(error.message)
      ? error.message : "unconfirmed_request";
    await rpc("x_radar_finish", { ticket, result: null, failure: code }).catch(() => {});
    return new Response(null, {status: 502});
  }
});
