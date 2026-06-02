import { SITE_CONFIG } from "./site-config";

const REQUEST_TIMEOUT_MS = 10000;

async function safeFetch(url, options) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export async function sendLeadToResend({ subject, html, replyTo }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  const to = process.env.LEADS_EMAIL_TO;

  if (!apiKey || !from || !to) return { sent: false, reason: "resend_not_configured" };

  const response = await safeFetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      html,
      reply_to: replyTo || undefined
    })
  });

  if (!response.ok) {
    return { sent: false, reason: "resend_error", status: response.status };
  }
  return { sent: true };
}

export async function sendLeadToCRM(payload) {
  const webhook = process.env.CRM_WEBHOOK_URL;
  if (!webhook) return { sent: false, reason: "crm_not_configured" };

  const response = await safeFetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) return { sent: false, reason: "crm_error", status: response.status };
  return { sent: true };
}

export async function sendWhatsAppOutbound(toPhone, message) {
  const provider = process.env.WHATSAPP_PROVIDER;
  if (!provider) return { sent: false, reason: "provider_not_configured" };

  if (provider === "twilio") {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_WHATSAPP_FROM;
    if (!accountSid || !authToken || !from) {
      return { sent: false, reason: "twilio_not_configured" };
    }

    const basic = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
    const body = new URLSearchParams({
      To: `whatsapp:+${toPhone.replace(/\D/g, "")}`,
      From: from,
      Body: message
    });

    const response = await safeFetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basic}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body
      }
    );
    return response.ok ? { sent: true } : { sent: false, reason: "twilio_send_error", status: response.status };
  }

  if (provider === "meta") {
    const token = process.env.META_WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.META_PHONE_NUMBER_ID;
    if (!token || !phoneNumberId) return { sent: false, reason: "meta_not_configured" };

    const response = await safeFetch(
      `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: toPhone.replace(/\D/g, ""),
          type: "text",
          text: { body: message }
        })
      }
    );
    return response.ok ? { sent: true } : { sent: false, reason: "meta_send_error", status: response.status };
  }

  return { sent: false, reason: "unsupported_provider" };
}

export function makeWhatsAppWaLink(prefilledMessage) {
  return `https://wa.me/${SITE_CONFIG.phones.whatsappE164}?text=${encodeURIComponent(prefilledMessage)}`;
}
