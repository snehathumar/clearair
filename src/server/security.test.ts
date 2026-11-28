import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter, isSafeHttpUrl, sanitizeInputText } from './security.ts';

test('isSafeHttpUrl allows public http/https URLs and blocks unsafe schemes or private hosts', () => {
  assert.equal(isSafeHttpUrl('https://aqicn.org/city/delhi/'), true);
  assert.equal(isSafeHttpUrl('http://airnow.gov/aqi'), true);

  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('http://localhost:3000/test'), false);
  assert.equal(isSafeHttpUrl('http://127.0.0.1/admin'), false);
  assert.equal(isSafeHttpUrl('http://169.254.169.254/latest/meta-data'), false);
  assert.equal(isSafeHttpUrl('http://10.0.0.5/internal'), false);
  assert.equal(isSafeHttpUrl('http://192.168.1.1/router'), false);
  assert.equal(isSafeHttpUrl('not-a-url'), false);
});

test('sanitizeInputText strips control characters and enforces maxLength', () => {
  assert.equal(sanitizeInputText('  Delhi\u0000 NCR\u0007  ', 20), 'Delhi NCR');
  assert.equal(sanitizeInputText('abcdef', 3), 'abc');
  assert.equal(sanitizeInputText(null, 10), '');
});

test('createRateLimiter enforces per-key limits and resets after window expires', () => {
  const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 2 });
  const t0 = 1_000_000;

  const r1 = limiter('1.2.3.4', t0);
  assert.equal(r1.allowed, true);
  assert.equal(r1.remaining, 1);

  const r2 = limiter('1.2.3.4', t0 + 500);
  assert.equal(r2.allowed, true);
  assert.equal(r2.remaining, 0);

  const r3 = limiter('1.2.3.4', t0 + 1000);
  assert.equal(r3.allowed, false);
  assert.ok(r3.retryAfterSeconds >= 9);

  const otherIp = limiter('5.6.7.8', t0 + 1000);
  assert.equal(otherIp.allowed, true);

  const afterWindow = limiter('1.2.3.4', t0 + 10_001);
  assert.equal(afterWindow.allowed, true);
});
