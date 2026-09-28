import test from "node:test";
import assert from "node:assert/strict";
import {
  buildLeadEmailHtml,
  detectPriority,
  escapeHtml,
  validateLeadPayload
} from "../lib/lead-utils.js";

const validLead = {
  name: "Jordan Lee",
  phone: "+1 555 010 1234",
  email: "jordan@example.com",
  company: "Northstar",
  service: "Customer onboarding",
  message: "We would like help planning our onboarding.",
  website: ""
};

test("validates and normalizes a complete lead", () => {
  const result = validateLeadPayload({ ...validLead, name: "  Jordan Lee  " });
  assert.equal(result.ok, true);
  assert.equal(result.payload.name, "Jordan Lee");
});

test("rejects non-text, invalid, oversized, and honeypot values", () => {
  assert.equal(validateLeadPayload({ ...validLead, name: 42 }).ok, false);
  assert.equal(validateLeadPayload({ ...validLead, phone: "123" }).ok, false);
  assert.equal(validateLeadPayload({ ...validLead, message: "x".repeat(1501) }).ok, false);
  assert.equal(validateLeadPayload({ ...validLead, website: "https://spam.example" }).ok, false);
});

test("classifies urgent operational language without substring false positives", () => {
  assert.equal(detectPriority("Production is down and the team is blocked."), "high");
  assert.equal(detectPriority("We want to discuss security planning."), "high");
  assert.equal(detectPriority("Our new product is ASAPify."), "normal");
  assert.equal(detectPriority("Please share onboarding options."), "normal");
});

test("escapes untrusted content before constructing email HTML", () => {
  assert.equal(
    escapeHtml(`<img src=x onerror="alert('x')">&`),
    "&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;"
  );
  const html = buildLeadEmailHtml(
    { ...validLead, name: "<script>alert(1)</script>", message: "First & second\nline" },
    "normal"
  );
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /First &amp; second<br>line/);
});
