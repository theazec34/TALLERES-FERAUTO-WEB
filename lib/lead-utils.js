const PHONE_REGEX = /^[+\d\s().-]{7,20}$/;
const MAX_FIELD_LEN = 800;

export function sanitizeText(value) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, MAX_FIELD_LEN);
}

export function validateLeadPayload(rawPayload) {
  const payload = {
    nombre: sanitizeText(rawPayload?.nombre),
    telefono: sanitizeText(rawPayload?.telefono),
    vehiculo: sanitizeText(rawPayload?.vehiculo),
    servicio: sanitizeText(rawPayload?.servicio),
    mensaje: sanitizeText(rawPayload?.mensaje),
    email: sanitizeText(rawPayload?.email),
    website: sanitizeText(rawPayload?.website)
  };

  if (payload.website) {
    return { ok: false, error: "Detección de spam activada." };
  }

  if (!payload.nombre || !payload.telefono || !payload.vehiculo || !payload.servicio || !payload.mensaje) {
    return { ok: false, error: "Faltan campos obligatorios." };
  }

  if (!PHONE_REGEX.test(payload.telefono)) {
    return { ok: false, error: "Teléfono inválido." };
  }

  return { ok: true, payload };
}

export function detectPriority(message) {
  const lower = message.toLowerCase();
  const urgentKeywords = ["grua", "urgente", "no arranca", "humo", "freno", "accidente"];
  return urgentKeywords.some((k) => lower.includes(k)) ? "ALTA" : "NORMAL";
}

export function buildLeadMessage(payload, priority) {
  return [
    "Hola Talleres Ferauto, quiero reservar cita.",
    "",
    `*Prioridad detectada:* ${priority}`,
    `*Nombre:* ${payload.nombre}`,
    `*Teléfono:* ${payload.telefono}`,
    `*Vehículo:* ${payload.vehiculo}`,
    `*Servicio:* ${payload.servicio}`,
    payload.email ? `*Email:* ${payload.email}` : null,
    "*Detalles:*",
    payload.mensaje,
    "",
    "¿Podéis confirmarme disponibilidad?"
  ]
    .filter(Boolean)
    .join("\n");
}
