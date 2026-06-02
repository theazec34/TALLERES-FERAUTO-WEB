import { NextResponse } from "next/server";
import { sendWhatsAppOutbound } from "@/lib/integrations";

function autoReplyText() {
  return [
    "Gracias por escribir a Talleres Ferauto.",
    "Hemos recibido tu mensaje y te responderemos en horario de taller.",
    "Horario: L-V 9:00-14:00 y 16:00-20:00."
  ].join(" ");
}

function extractMetaPhone(payload) {
  try {
    return payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.from || null;
  } catch {
    return null;
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expected = process.env.META_VERIFY_TOKEN;

  if (mode === "subscribe" && token && expected && token === expected) {
    return new Response(challenge || "ok", { status: 200 });
  }

  return new Response("forbidden", { status: 403 });
}

export async function POST(request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    // Twilio webhook (x-www-form-urlencoded)
    if (contentType.includes("application/x-www-form-urlencoded")) {
      const form = await request.formData();
      const from = String(form.get("From") || "");
      const normalizedPhone = from.replace("whatsapp:", "").replace("+", "");
      await sendWhatsAppOutbound(normalizedPhone, autoReplyText());
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?><Response></Response>`,
        { status: 200, headers: { "Content-Type": "application/xml" } }
      );
    }

    // Meta webhook (application/json)
    const payload = await request.json();
    const fromPhone = extractMetaPhone(payload);
    if (fromPhone) {
      await sendWhatsAppOutbound(fromPhone, autoReplyText());
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ received: false }, { status: 500 });
  }
}
