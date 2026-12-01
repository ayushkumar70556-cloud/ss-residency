import { serviceTitle } from "@/config/services";
import "server-only";

/**
 * Instant alert to the owner when a new enquiry arrives. All channels are optional —
 * configure any of them in .env; failures never block the guest's enquiry.
 *
 *  1. WhatsApp Cloud API (Meta, official):   WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, ADMIN_WHATSAPP
 *     (+ optional WHATSAPP_TEMPLATE — required by Meta if the owner hasn't messaged the business number in the last 24h)
 *  2. CallMeBot (free, personal WhatsApp):    CALLMEBOT_APIKEY, ADMIN_WHATSAPP
 *  3. Any webhook (Zapier/Make/n8n/Slack):    NOTIFY_WEBHOOK_URL
 */
type Enq = Record<string, unknown>;

const fmtDate = (d: unknown) => (d ? new Date(String(d)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "-");

export function enquiryText(e: Enq) {
  const guests = e.guests ?? `${e.adults ?? 0} adults, ${e.children ?? 0} children`;
  return [
    "🛎 New enquiry — SS Residency",
    e.fullName ? `Name: ${e.fullName}` : "",
    e.phone ? `Phone: ${e.phone}` : "",
    e.email ? `Email: ${e.email}` : "",
    e.source === "service" ? (e.checkIn ? `Date: ${fmtDate(e.checkIn)}` : "") : `Dates: ${fmtDate(e.checkIn)} → ${fmtDate(e.checkOut)}`,
    `Guests: ${guests}`,
    e.service ? `Service: ${e.serviceName || serviceTitle(String(e.service)) || e.service}` : "",
    e.accommodation ? `Stay: ${e.accommodation}` : "",
    e.message ? `Message: ${String(e.message).slice(0, 300)}` : "",
    `Source: ${e.source}`,
  ].filter(Boolean).join("\n");
}

async function withTimeout(p: Promise<Response>, ms = 6000) {
  return Promise.race([p, new Promise<never>((_, r) => setTimeout(() => r(new Error("timeout")), ms))]);
}

export async function notifyNewEnquiry(e: Enq) {
  const text = enquiryText(e);
  const admin = process.env.ADMIN_WHATSAPP?.replace(/\D/g, "");
  const jobs: Promise<unknown>[] = [];

  if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID && admin) {
    const template = process.env.WHATSAPP_TEMPLATE;
    const body = template
      ? { messaging_product: "whatsapp", to: admin, type: "template", template: { name: template, language: { code: "en" }, components: [{ type: "body", parameters: [{ type: "text", text: text.replace(/\n/g, " | ").slice(0, 1000) }] }] } }
      : { messaging_product: "whatsapp", to: admin, type: "text", text: { body: text } };
    jobs.push(withTimeout(fetch(`https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })));
  }
  if (process.env.CALLMEBOT_APIKEY && admin) {
    jobs.push(withTimeout(fetch(`https://api.callmebot.com/whatsapp.php?phone=${admin}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(process.env.CALLMEBOT_APIKEY)}`)));
  }
  if (process.env.NOTIFY_WEBHOOK_URL) {
    jobs.push(withTimeout(fetch(process.env.NOTIFY_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, enquiry: e }) })));
  }
  const results = await Promise.allSettled(jobs);
  results.forEach((r) => r.status === "rejected" && console.error("[notify] failed:", r.reason));
}
