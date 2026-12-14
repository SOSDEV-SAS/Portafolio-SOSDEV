// Healthcheck sin servidor Node.js.
export function onRequestGet(): Response {
  return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
