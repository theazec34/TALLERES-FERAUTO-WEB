import { NextResponse } from "next/server";
import { sendWhatsAppOutbound } from "@/lib/integrations";
import {
  getPublicWebhookUrl,
  isProduction,
  verifyMetaChallengeToken,
  verifyMetaSignature,
  verifyTwilioSignature
} from "@/lib/webhook-security";

const MAX_WEBHOOK_BYTES = 256_000;
const AUTO_REPLY = "Thanks for contacting FlowPilot. Your message has reached our customer operations queue.";

function extractMetaPhone(payload) {
  const value = payload?.entry?.[0]?.changes?.[0]?.value;
  if (value?.messaging_product !== "whatsapp") return null;
  const phone = value.messages?.[0]?.from;
  return typeof phone === "string" && /^\d{7,15}$/.test(phone) ? phone : null;
}

function bodyTooLarge(request) {
  return Number(request.headers.get("content-length") || 0) > MAX_WEBHOOK_BYTES;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (
    mode === "subscribe" &&
    challenge &&
    challenge.length <= 256 &&
    verifyMetaChallengeToken({ receivedToken: token })
  ) {
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }

  return new Response("forbidden", { status: 403 });
}

export async function POST(request) {
  try {
    if (bodyTooLarge(request)) {
      return NextResponse.json({ received: false }, { status: 413 });
    }

    const contentType = request.headers.get("content-type")?.toLowerCase() || "";
    if (contentType.includes("application/x-www-form-urlencoded")) {
      if (isProduction() && !process.env.TWILIO_AUTH_TOKEN) {
        return NextResponse.json({ received: false }, { status: 503 });
      }
      const rawBody = await request.text();
      if (Buffer.byteLength(rawBody, "utf8") > MAX_WEBHOOK_BYTES) {
        return NextResponse.json({ received: false }, { status: 413 });
      }
      const parameters = new URLSearchParams(rawBody);
      const valid = verifyTwilioSignature({
        url: getPublicWebhookUrl(request.url),
        parameters,
        signature: request.headers.get("x-twilio-signature")
      });
      if (!valid) return NextResponse.json({ received: false }, { status: 401 });

      const from = parameters.get("From") || "";
      if (!/^whatsapp:\+\d{7,15}$/.test(from)) {
        return NextResponse.json({ received: false }, { status: 400 });
      }
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${AUTO_REPLY}</Message></Response>`,
        { status: 200, headers: { "Content-Type": "application/xml" } }
      );
    }

    if (!contentType.includes("application/json")) {
      return NextResponse.json({ received: false }, { status: 415 });
    }
    if (isProduction() && !process.env.META_APP_SECRET) {
      return NextResponse.json({ received: false }, { status: 503 });
    }
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_WEBHOOK_BYTES) {
      return NextResponse.json({ received: false }, { status: 413 });
    }
    const valid = verifyMetaSignature({
      rawBody,
      signature: request.headers.get("x-hub-signature-256")
    });
    if (!valid) return NextResponse.json({ received: false }, { status: 401 });

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ received: false }, { status: 400 });
    }
    const fromPhone = extractMetaPhone(payload);
    if (fromPhone) {
      await sendWhatsAppOutbound(fromPhone, AUTO_REPLY);
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ received: false }, { status: 500 });
  }
}
