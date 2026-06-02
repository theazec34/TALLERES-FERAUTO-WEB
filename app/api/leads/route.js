import { NextResponse } from "next/server";
import { buildLeadMessage, detectPriority, validateLeadPayload } from "@/lib/lead-utils";
import {
  makeWhatsAppWaLink,
  sendLeadToCRM,
  sendLeadToResend,
  sendWhatsAppOutbound
} from "@/lib/integrations";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import { SITE_CONFIG } from "@/lib/site-config";

function toEmailHtml(payload, priority) {
  return `
    <h2>Nueva solicitud de reserva - ${SITE_CONFIG.businessName}</h2>
    <p><strong>Prioridad:</strong> ${priority}</p>
    <p><strong>Nombre:</strong> ${payload.nombre}</p>
    <p><strong>Telefono:</strong> ${payload.telefono}</p>
    <p><strong>Vehiculo:</strong> ${payload.vehiculo}</p>
    <p><strong>Servicio:</strong> ${payload.servicio}</p>
    <p><strong>Email:</strong> ${payload.email || "No facilitado"}</p>
    <p><strong>Mensaje:</strong><br/>${payload.mensaje}</p>
  `;
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: "Demasiadas solicitudes. Intentalo en unos minutos." }, { status: 429 });
    }

    const rawPayload = await request.json();
    const validation = validateLeadPayload(rawPayload);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const payload = validation.payload;
    const priority = detectPriority(payload.mensaje);
    const leadMessage = buildLeadMessage(payload, priority);
    const whatsappUrl = makeWhatsAppWaLink(leadMessage);

    const [emailResult, crmResult, whatsappBotResult] = await Promise.allSettled([
      sendLeadToResend({
        subject: `Nueva reserva ${priority} - ${payload.nombre}`,
        html: toEmailHtml(payload, priority),
        replyTo: payload.email || undefined
      }),
      sendLeadToCRM({
        source: "web",
        workshop: SITE_CONFIG.businessName,
        priority,
        payload,
        createdAt: new Date().toISOString()
      }),
      sendWhatsAppOutbound(payload.telefono, "Gracias por contactar con Talleres Ferauto. Hemos recibido tu solicitud y te responderemos en breve.")
    ]);

    return NextResponse.json({
      ok: true,
      whatsappUrl,
      integrations: {
        email: emailResult.status === "fulfilled" ? emailResult.value : { sent: false, reason: "email_failed" },
        crm: crmResult.status === "fulfilled" ? crmResult.value : { sent: false, reason: "crm_failed" },
        whatsappBot:
          whatsappBotResult.status === "fulfilled"
            ? whatsappBotResult.value
            : { sent: false, reason: "whatsapp_failed" }
      }
    });
  } catch (_error) {
    return NextResponse.json({ error: "No se pudo procesar la solicitud." }, { status: 500 });
  }
}
