import test from "node:test";
import assert from "node:assert/strict";
import { MemoryRateLimiter, getRateLimiter, setRateLimiter } from "../lib/rate-limit.js";

test("bounds requests per key and resets after the window", async () => {
  let now = 1_000;
  const limiter = new MemoryRateLimiter({ limit: 2, windowMs: 100, now: () => now });
  assert.equal((await limiter.consume("client")).allowed, true);
  assert.equal((await limiter.consume("client")).allowed, true);
  assert.equal((await limiter.consume("client")).allowed, false);

  now += 100;
  assert.equal((await limiter.consume("client")).allowed, true);
});

test("allows the limiter implementation to be injected", async () => {
  const custom = { consume: async () => ({ allowed: true }) };
  setRateLimiter(custom);
  assert.equal(getRateLimiter(), custom);
});
