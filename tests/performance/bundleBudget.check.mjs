// Run after a fresh npm run build (Turbopack). This measures first-load
// uncompressed JS from Next's build diagnostics, not transferred bytes or CWV.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Measured at eac14d9, Next 16.5.3. Allow 5% headroom for small build
// variations; intentional growth should get an explicit budget review.
const reference = {
  "/": 721965,
  "/about": 719059,
  "/faq": 728310,
  "/contact": 1166664,
  "/materials": 724162,
  "/projects": 726443,
  "/projects/category/[slug]": 724162,
  "/projects/[seoSlug]": 790937,
  "/shop": 728281,
  "/shop/products/[seoSlug]": 758001,
  "/shop/cart": 736799,
  "/privacy": 719059,
  "/terms": 719059,
};

const path = process.argv[2] ?? ".next/diagnostics/route-bundle-stats.json";
const stats = JSON.parse(readFileSync(path, "utf8"));
assert.ok(Array.isArray(stats), "Unsupported Next.js route-bundle-stats format");
const failures = [];
for (const [route, baseline] of Object.entries(reference)) {
  const matches = stats.filter((row) => row.route === route);
  assert.equal(matches.length, 1, `Expected exactly one build entry for ${route}`);
  const size = matches[0].firstLoadUncompressedJsBytes;
  assert.ok(Number.isSafeInteger(size) && size > 0, `Missing valid JS size for ${route}`);
  const budget = Math.ceil(baseline * 1.05);
  const passed = size <= budget;
  console.log(`${passed ? "PASS" : "FAIL"} ${route}: ${size} bytes (budget ${budget}, reference ${baseline})`);
  if (!passed) failures.push(route);
}
assert.equal(failures.length, 0, `Review bundle growth on: ${failures.join(", ")}`);
