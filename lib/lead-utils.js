const PHONE_REGEX = /^\+?[0-9][0-9\s().-]{6,19}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

export const LEAD_LIMITS = Object.freeze({
  name: 100,
  phone: 20,
  email: 254,
  company: 120,
  service: 80,
  message: 1500,
  website: 200
});

function readText(value, field, { required = false } = {}) {
  if (value === undefined || value === null) {
    return required ? { error: `${field} is required.` } : { value: "" };
  }
  if (typeof value !== "string") return { error: `${field} must be text.` };

  const valueWithoutControls = value.replace(CONTROL_CHARACTERS, "").trim();
  if (required && !valueWithoutControls) return { error: `${field} is required.` };
  if (valueWithoutControls.length > LEAD_LIMITS[field]) {
    return { error: `${field} must be ${LEAD_LIMITS[field]} characters or fewer.` };
  }
  return { value: valueWithoutControls };
}

export function validateLeadPayload(rawPayload) {
  if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
    return { ok: false, error: "The request body must be a JSON object." };
  }

  const fields = {
    name: readText(rawPayload.name, "name", { required: true }),
    phone: readText(rawPayload.phone, "phone", { required: true }),
    email: readText(rawPayload.email, "email"),
    company: readText(rawPayload.company, "company"),
    service: readText(rawPayload.service, "service", { required: true }),
    message: readText(rawPayload.message, "message", { required: true }),
    website: readText(rawPayload.website, "website")
  };
  const invalid = Object.values(fields).find((field) => field.error);
  if (invalid) return { ok: false, error: invalid.error };

  const payload = Object.fromEntries(
    Object.entries(fields).map(([field, result]) => [field, result.value])
  );
  if (payload.website) return { ok: false, error: "Spam check failed." };
  if (!PHONE_REGEX.test(payload.phone)) return { ok: false, error: "Enter a valid phone number." };
  if (payload.email && !EMAIL_REGEX.test(payload.email)) {
    return { ok: false, error: "Enter a valid email address." };
  }

  return { ok: true, payload };
}

export function detectPriority(message) {
  const normalized = String(message).toLowerCase();
  const highPriorityPatterns = [
    /\burgent\b/,
    /\basap\b/,
    /\bsecurity\b/,
    /\bbreach\b/,
    /\boutage\b/,
    /\bproduction (?:is )?down\b/,
    /\bblocked\b/
  ];
  return highPriorityPatterns.some((pattern) => pattern.test(normalized)) ? "high" : "normal";
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildLeadEmailHtml(payload, priority) {
  const row = (label, value) =>
    `<p><strong>${label}:</strong> ${escapeHtml(value || "Not provided")}</p>`;
  return [
    "<h2>New FlowPilot inquiry</h2>",
    row("Priority", priority),
    row("Name", payload.name),
    row("Phone", payload.phone),
    row("Email", payload.email),
    row("Company", payload.company),
    row("Request type", payload.service),
    `<p><strong>Message:</strong><br>${escapeHtml(payload.message).replaceAll("\n", "<br>")}</p>`
  ].join("");
}

export function buildLeadMessage(payload, priority) {
  return [
    "Hello FlowPilot, I have a customer operations inquiry.",
    `Priority: ${priority}`,
    `Name: ${payload.name}`,
    `Phone: ${payload.phone}`,
    payload.company ? `Company: ${payload.company}` : null,
    `Request: ${payload.service}`,
    payload.email ? `Email: ${payload.email}` : null,
    `Details: ${payload.message}`
  ].filter(Boolean).join("\n");
}
