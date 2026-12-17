// Cloudflare Pages Function: POST /api/contact.
// No depende de Node.js, SMTP ni del homelab.
import { specialistServices } from "../../app/specialist-services";

type Env = {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  CONTACT_TO?: string;
  TURNSTILE_SECRET_KEY?: string;
};

type Form = Record<string, unknown>;
type Locale = "es" | "en";
const SERVICE_LABELS: Record<string, Record<Locale, string>> = {
  ...Object.fromEntries(specialistServices.map((service) => [service.id, service.name])),
  landing: { es: "Landing page", en: "Landing page" },
  ecommerce: { es: "Ecommerce", en: "Ecommerce" },
  web_app: { es: "Aplicación web o MVP", en: "Web application or MVP" },
  sales_automation: { es: "Sistema para ventas", en: "Sales system" },
  automation_ai: { es: "Automatización e IA", en: "Automation and AI" },
  infrastructure: { es: "Infraestructura digital", en: "Digital infrastructure" },
  consulting: { es: "Consultoría tecnológica", en: "Technology consulting" },
  other: { es: "Otra necesidad", en: "Other" },
};
const PAGE_IDS = new Set(["home", "services", "ecommerce", "sales", "automations", "pricing", "faq", "contact"]);
const MAX_BODY_BYTES = 24 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

function response(ok: boolean, status: number, code?: string) {
  return Response.json(ok ? { ok: true } : { ok: false, code }, { status, headers: NO_STORE });
}

function single(value: unknown, max: number) {
  return typeof value === "string"
    ? value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max).trim()
    : "";
}

function multiline(value: unknown, max: number) {
  return typeof value === "string"
    ? value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max).trim()
    : "";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char] || char);
}

async function readLimited(request: Request) {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let body = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
  return body + decoder.decode();
}

async function verifyTurnstile(secret: string, token: string, ip: string | null) {
  if (!token || token.length > 2048) return false;
  const data = new FormData();
  data.set("secret", secret);
  data.set("response", token);
  if (ip) data.set("remoteip", ip);
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: data,
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch {
    return false;
  }
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL || !env.CONTACT_TO || !env.TURNSTILE_SECRET_KEY) {
    console.error("[contact] Falta configurar Resend/Turnstile en Cloudflare Pages");
    return response(false, 503, "SMTP_UNAVAILABLE");
  }
  // JSON cross-origin no autorizado. Los despliegues Pages preview funcionan con su propio origen.
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return response(false, 403, "INVALID_FORM");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return response(false, 415, "INVALID_FORM");
  }
  const declared = request.headers.get("content-length");
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > MAX_BODY_BYTES)) {
    return response(false, 413, "TOO_LARGE");
  }
  const raw = await readLimited(request);
  if (raw === null) return response(false, 413, "TOO_LARGE");

  let payload: Form;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return response(false, 400, "INVALID_FORM");
    payload = parsed as Form;
  } catch {
    return response(false, 400, "INVALID_FORM");
  }
  // Honeypot: devolver éxito sin enviar correo para no revelar el filtro a bots.
  if (single(payload.website, 200)) return response(true, 200);

  const name = single(payload.name, 100);
  const company = single(payload.company, 120);
  const email = single(payload.email, 254).toLowerCase();
  const phone = single(payload.phone, 40);
  const service = single(payload.service, 80);
  const message = multiline(payload.message, 4000);
  const locale = single(payload.locale, 5);
  const page = single(payload.page, 30);
  const consent = payload.consent === true || single(payload.consent, 20) === "accepted";
  const token = single(payload.turnstileToken, 2048);
  if (name.length < 2 || !EMAIL_PATTERN.test(email) || !Object.hasOwn(SERVICE_LABELS, service) ||
      message.length < 10 || !consent || (locale !== "es" && locale !== "en") ||
      (page && !PAGE_IDS.has(page))) {
    return response(false, 400, "INVALID_FORM");
  }
  const verified = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, request.headers.get("cf-connecting-ip"));
  if (!verified) return response(false, 400, "INVALID_FORM");

  const lang = locale as Locale;
  const safeHtml = (text: string) => escapeHtml(text).replace(/\n/g, "<br>");
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;padding:32px;background:#f6f9f7;color:#15332a;font-family:Arial,sans-serif">
  <div style="max-width:640px;margin:auto;background:white;padding:28px;border-radius:12px">
  <h1 style="font-size:22px">Nueva solicitud — SOSDEV</h1>
  <p><strong>Nombre:</strong> ${safeHtml(name)}</p>
  <p><strong>Empresa:</strong> ${safeHtml(company || "No indicada")}</p>
  <p><strong>Correo:</strong> ${safeHtml(email)}</p>
  <p><strong>Teléfono:</strong> ${safeHtml(phone || "No indicado")}</p>
  <p><strong>Servicio:</strong> ${safeHtml(SERVICE_LABELS[service][lang])}</p>
  <p><strong>Idioma:</strong> ${lang}</p>
  <p><strong>Página:</strong> ${safeHtml(page || "contact")}</p>
  <p><strong>Mensaje:</strong><br>${safeHtml(message)}</p>
  </div></body></html>`;

  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.RESEND_FROM_EMAIL,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `Nueva solicitud SOSDEV — ${name}`,
        html,
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!sent.ok) {
      console.error("[contact] Resend rechazó el envío", { status: sent.status });
      return response(false, 502, "SEND_FAILED");
    }
    return response(true, 200);
  } catch {
    console.error("[contact] Error de red al enviar mensaje");
    return response(false, 502, "SEND_FAILED");
  }
}
