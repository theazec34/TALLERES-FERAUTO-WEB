import test from "node:test";
import assert from "node:assert/strict";
import {
  createMetaSignature,
  createTwilioSignature,
  verifyMetaChallengeToken,
  verifyMetaSignature,
  verifyTwilioSignature
} from "../lib/webhook-security.js";

test("accepts a valid Twilio signature and rejects tampering", () => {
  const url = "https://flowpilot.example/api/whatsapp-webhook";
  const parameters = new URLSearchParams({
    From: "whatsapp:+15550101234",
    Body: "Hello"
  });
  const signature = createTwilioSignature(url, parameters, "twilio-secret");

  assert.equal(verifyTwilioSignature({
    url,
    parameters,
    signature,
    authToken: "twilio-secret",
    environment: "production"
  }), true);
  parameters.set("Body", "Tampered");
  assert.equal(verifyTwilioSignature({
    url,
    parameters,
    signature,
    authToken: "twilio-secret",
    environment: "production"
  }), false);
});

test("accepts a valid Meta body signature and rejects a changed body", () => {
  const rawBody = JSON.stringify({ object: "whatsapp_business_account" });
  const signature = createMetaSignature(rawBody, "meta-secret");
  assert.equal(verifyMetaSignature({
    rawBody,
    signature,
    appSecret: "meta-secret",
    environment: "production"
  }), true);
  assert.equal(verifyMetaSignature({
    rawBody: `${rawBody} `,
    signature,
    appSecret: "meta-secret",
    environment: "production"
  }), false);
});

test("fails closed in production when webhook signing secrets are absent", () => {
  assert.equal(verifyTwilioSignature({
    url: "https://example.test",
    parameters: new URLSearchParams(),
    signature: "anything",
    authToken: "",
    environment: "production"
  }), false);
  assert.equal(verifyMetaSignature({
    rawBody: "{}",
    signature: "anything",
    appSecret: "",
    environment: "production"
  }), false);
});

test("compares Meta verification tokens exactly", () => {
  assert.equal(verifyMetaChallengeToken({
    receivedToken: "expected",
    expectedToken: "expected"
  }), true);
  assert.equal(verifyMetaChallengeToken({
    receivedToken: "expected ",
    expectedToken: "expected"
  }), false);
});
