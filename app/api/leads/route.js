import { NextResponse } from "next/server";
import {
  buildLeadEmailHtml,
  buildLeadMessage,
  detectPriority,
  validateLeadPayload
} from "@/lib/lead-utils";
import { getLeadAdapters, makeWhatsAppWaLink } from "@/lib/integrations";
import { getClientIp, getRateLimiter } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 8_000;

function deliveryStatus(result) {
  if (result.status === "rejected") return "failed";
  if (!result.value.configured) return "not_configured";
  return result.value.delivered ? "delivered" : "failed";
}

export async function POST(request) {
  try {
    if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
      return NextResponse.json({ error: "Content-Type must be application/json." }, { status: 415 });
    }

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
    }

    const ip = getClientIp(request);
    const rateLimit = await getRateLimiter().consume(ip);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Try again later." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } }
      );
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
    }

    let rawPayload;
    try {
      rawPayload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Request body must contain valid JSON." }, { status: 400 });
    }
    const validation = validateLeadPayload(rawPayload);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const payload = validation.payload;
    const priority = detectPriority(payload.message);
    const leadMessage = buildLeadMessage(payload, priority);
    const whatsappUrl = makeWhatsAppWaLink(leadMessage);
    const adapters = getLeadAdapters();
    const leadRecord = {
      source: "flowpilot_web",
      priority,
      contact: payload,
      receivedAt: new Date().toISOString()
    };

    const [emailResult, crmResult] = await Promise.allSettled([
      adapters.email.sendLead({
        subject: `FlowPilot ${priority}-priority inquiry — ${payload.name}`,
        html: buildLeadEmailHtml(payload, priority),
        replyTo: payload.email || undefined
      }),
      adapters.crm.sendLead(leadRecord)
    ]);

    return NextResponse.json({
      ok: true,
      whatsappUrl,
      delivery: {
        email: deliveryStatus(emailResult),
        crm: deliveryStatus(crmResult)
      }
    }, { status: 202 });
  } catch {
    return NextResponse.json({ error: "The inquiry could not be processed." }, { status: 500 });
  }
}
