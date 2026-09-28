import { createHmac, timingSafeEqual } from "node:crypto";

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(String(left));
  const rightBuffer = Buffer.from(String(right));
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function isProduction(environment = process.env.NODE_ENV) {
  return environment === "production";
}

export function getPublicWebhookUrl(requestUrl, configuredUrl = process.env.WEBHOOK_PUBLIC_URL) {
  return configuredUrl || requestUrl;
}

export function createTwilioSignature(url, parameters, authToken) {
  const sortedEntries = [...parameters.entries()].sort(([left], [right]) => {
    if (left === right) return 0;
    return left < right ? -1 : 1;
  });
  const data = sortedEntries.reduce((value, [key, entry]) => `${value}${key}${entry}`, url);
  return createHmac("sha1", authToken).update(data).digest("base64");
}

export function verifyTwilioSignature({
  url,
  parameters,
  signature,
  authToken = process.env.TWILIO_AUTH_TOKEN,
  environment = process.env.NODE_ENV
}) {
  if (!authToken) return !isProduction(environment);
  if (!signature) return false;
  return safeEqual(createTwilioSignature(url, parameters, authToken), signature);
}

export function createMetaSignature(rawBody, appSecret) {
  return `sha256=${createHmac("sha256", appSecret).update(rawBody).digest("hex")}`;
}

export function verifyMetaSignature({
  rawBody,
  signature,
  appSecret = process.env.META_APP_SECRET,
  environment = process.env.NODE_ENV
}) {
  if (!appSecret) return !isProduction(environment);
  if (!signature) return false;
  return safeEqual(createMetaSignature(rawBody, appSecret), signature);
}

export function verifyMetaChallengeToken({
  receivedToken,
  expectedToken = process.env.META_VERIFY_TOKEN
}) {
  return Boolean(receivedToken && expectedToken && safeEqual(receivedToken, expectedToken));
}
