import assert from "node:assert/strict";
import { test } from "node:test";
import { compareReports, median } from "./lighthouseCompare.mjs";

const report = (score = 0.9, tbt = 320, formFactor = "mobile") => ({
  lighthouseVersion: "13.6.0",
  finalDisplayedUrl: "https://anima-home.ir/",
  configSettings: { formFactor, throttlingMethod: "simulate" },
  categories: Object.fromEntries(["performance", "accessibility", "best-practices", "seo"].map((id) => [id, { score }])),
  audits: {
    "first-contentful-paint": { numericValue: 1000 },
    "largest-contentful-paint": { numericValue: 1500 },
    "total-blocking-time": { numericValue: tbt },
    "cumulative-layout-shift": { numericValue: 0 },
    "speed-index": { numericValue: 2000 },
    "server-response-time": { numericValue: 100 },
  },
});

test("Lighthouse comparison uses medians without converting lab TBT into INP", () => {
  const result = compareReports(report(), [report(0.98, 100), report(0.96, 200), report(0.5, 800)]);
  assert.equal(result.scores[0].current, 96);
  assert.equal(result.measurements.find((row) => row.id === "total-blocking-time").current, 200);
  assert.equal(result.measurements.find((row) => row.id === "cumulative-layout-shift").current, 0);
  assert.equal(median([3, 1, 2, 4]), 2.5);
  assert.deepEqual(result.warnings, []);
});

test("Lighthouse comparison rejects mixed device/page and failed or incomplete reports", () => {
  assert.throws(() => compareReports(report(), [report(1, 0, "desktop")]), /Compare mobile/);
  assert.throws(() => compareReports(report(), [{ ...report(), finalDisplayedUrl: "https://anima-home.ir/shop" }]), /same page/);
  assert.throws(() => compareReports(report(), [{ ...report(), runtimeError: { code: "FAILED" } }]), /runtime error/);
  const incomplete = report();
  delete incomplete.audits["total-blocking-time"];
  assert.throws(() => compareReports(report(), [incomplete]), /Missing audits.total-blocking-time/);
});

test("Lighthouse comparison warns about local vs deployed environments and changed throttling", () => {
  const current = report();
  current.finalDisplayedUrl = "http://localhost:3000/";
  current.configSettings.throttlingMethod = "devtools";
  const { warnings } = compareReports(report(), [current]);
  assert.ok(warnings.some((message) => message.includes("Different origins")));
  assert.ok(warnings.some((message) => message.includes("throttlingMethod")));
  assert.ok(warnings.some((message) => message.includes("Fewer than three")));
});
