const REQUEST_TIMEOUT_MS = 8_000;

function endpointUrl(value, name) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) throw new Error();
    return url.toString();
  } catch {
    throw new Error(`${name} must be a credential-free HTTPS URL.`);
  }
}

async function request(url, options, fetchImplementation = fetch) {
  const response = await fetchImplementation(url, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });
  return response;
}

export class ResendEmailAdapter {
  constructor({
    apiKey = process.env.RESEND_API_KEY,
    from = process.env.RESEND_FROM,
    to = process.env.LEADS_EMAIL_TO,
    fetchImplementation = fetch
  } = {}) {
    this.apiKey = apiKey;
    this.from = from;
    this.to = to;
    this.fetchImplementation = fetchImplementation;
  }

  async sendLead({ subject, html, replyTo }) {
    if (!this.apiKey || !this.from || !this.to) return { delivered: false, configured: false };
    const response = await request("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: this.from,
        to: [this.to],
        subject: subject.replace(/[\r\n]/g, " ").slice(0, 180),
        html,
        reply_to: replyTo || undefined
      })
    }, this.fetchImplementation);
    return { delivered: response.ok, configured: true };
  }
}

export class WebhookCrmAdapter {
  constructor({
    webhookUrl = process.env.CRM_WEBHOOK_URL,
    bearerToken = process.env.CRM_WEBHOOK_TOKEN,
    fetchImplementation = fetch
  } = {}) {
    this.webhookUrl = webhookUrl;
    this.bearerToken = bearerToken;
    this.fetchImplementation = fetchImplementation;
  }

  async sendLead(payload) {
    if (!this.webhookUrl) return { delivered: false, configured: false };
    const response = await request(endpointUrl(this.webhookUrl, "CRM_WEBHOOK_URL"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(this.bearerToken ? { Authorization: `Bearer ${this.bearerToken}` } : {})
      },
      body: JSON.stringify(payload)
    }, this.fetchImplementation);
    return { delivered: response.ok, configured: true };
  }
}

export function getLeadAdapters() {
  return {
    email: new ResendEmailAdapter(),
    crm: new WebhookCrmAdapter()
  };
}

export async function sendWhatsAppOutbound(toPhone, message) {
  const provider = process.env.WHATSAPP_PROVIDER?.toLowerCase();
  if (!provider) return { delivered: false, configured: false };
  const normalizedPhone = String(toPhone).replace(/\D/g, "").slice(0, 15);
  const boundedMessage = String(message).slice(0, 1500);
  if (normalizedPhone.length < 7 || !boundedMessage) return { delivered: false, configured: true };

  if (provider === "twilio") {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_WHATSAPP_FROM;
    if (!accountSid || !authToken || !from) return { delivered: false, configured: false };
    const basic = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
    const body = new URLSearchParams({
      To: `whatsapp:+${normalizedPhone}`,
      From: from,
      Body: boundedMessage
    });
    const response = await request(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basic}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body
      }
    );
    return { delivered: response.ok, configured: true };
  }

  if (provider === "meta") {
    const token = process.env.META_WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.META_PHONE_NUMBER_ID;
    const graphVersion = process.env.META_GRAPH_API_VERSION || "v24.0";
    if (!token || !phoneNumberId) return { delivered: false, configured: false };
    const response = await request(
      `https://graph.facebook.com/${graphVersion}/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalizedPhone,
          type: "text",
          text: { body: boundedMessage }
        })
      }
    );
    return { delivered: response.ok, configured: true };
  }

  return { delivered: false, configured: false };
}

export function makeWhatsAppWaLink(prefilledMessage) {
  const phone = String(process.env.FLOWPILOT_WHATSAPP_NUMBER || "").replace(/\D/g, "").slice(0, 15);
  if (phone.length < 7) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(String(prefilledMessage).slice(0, 1500))}`;
}
