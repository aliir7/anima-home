// Usage: node tests/performance/lighthouseCompare.mjs baseline.json current1.json [current2.json current3.json]
// Compare one device at a time; medians of repeated runs reduce lab noise.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const categories = ["performance", "accessibility", "best-practices", "seo"];
const metrics = {
  "first-contentful-paint": "ms",
  "largest-contentful-paint": "ms",
  "total-blocking-time": "ms",
  "cumulative-layout-shift": "",
  "speed-index": "ms",
  "server-response-time": "ms",
};

export function median(values) {
  assert.ok(values.length && values.every(Number.isFinite), "Expected finite non-empty values");
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function readValue(report, group, id, key) {
  const value = report[group]?.[id]?.[key];
  assert.ok(Number.isFinite(value), `Missing ${group}.${id}.${key} in Lighthouse report`);
  return value;
}

function validate(report) {
  assert.ok(!report.runtimeError, "Lighthouse run has a runtime error");
  assert.ok(report.lighthouseVersion, "Missing Lighthouse version");
  const url = new URL(report.finalDisplayedUrl ?? report.finalUrl ?? report.requestedUrl);
  const device = report.configSettings?.formFactor;
  assert.ok(["mobile", "desktop"].includes(device), "Missing Lighthouse device form factor");
  return { url, device };
}

export function compareReports(baseline, currents) {
  assert.ok(currents.length, "At least one current report is required");
  const before = validate(baseline);
  const warnings = new Set();
  if (currents.length < 3) warnings.add("Fewer than three current runs; lab measurements are noisy.");
  for (const report of currents) {
    const current = validate(report);
    assert.equal(current.device, before.device, "Compare mobile with mobile or desktop with desktop");
    assert.equal(current.url.pathname, before.url.pathname, "Compare the same page path");
    assert.equal(current.url.search, before.url.search, "Compare identical URL parameters");
    if (current.url.origin !== before.url.origin) warnings.add("Different origins (e.g. deployed vs local): timing differences are indicative, not a controlled comparison.");
    if (report.lighthouseVersion !== baseline.lighthouseVersion) warnings.add("Lighthouse versions differ.");
    for (const key of ["throttlingMethod", "throttling", "screenEmulation", "channel"]) {
      if (JSON.stringify(report.configSettings?.[key]) !== JSON.stringify(baseline.configSettings?.[key]))
        warnings.add(`Lighthouse configuration differs: ${key}.`);
    }
  }
  const scores = categories.map((id) => ({
    id,
    baseline: readValue(baseline, "categories", id, "score") * 100,
    current: median(currents.map((r) => readValue(r, "categories", id, "score") * 100)),
  }));
  const measurements = Object.entries(metrics).map(([id, unit]) => ({
    id,
    unit,
    baseline: readValue(baseline, "audits", id, "numericValue"),
    current: median(currents.map((r) => readValue(r, "audits", id, "numericValue"))),
  }));
  return { device: before.device, count: currents.length, scores, measurements, warnings: [...warnings] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [baselineFile, ...currentFiles] = process.argv.slice(2);
  assert.ok(baselineFile && currentFiles.length, "Usage: node tests/performance/lighthouseCompare.mjs baseline.json current1.json [current2.json current3.json]");
  const load = (file) => JSON.parse(readFileSync(file, "utf8"));
  const result = compareReports(load(baselineFile), currentFiles.map(load));
  console.log(`Lighthouse ${result.device}: 1 baseline vs ${result.count} current run(s), current median`);
  for (const row of result.scores) console.log(`${row.id}: ${row.baseline.toFixed(1)} → ${row.current.toFixed(1)} / 100`);
  for (const row of result.measurements) {
    const digits = row.unit ? 1 : 4;
    console.log(`${row.id}: ${row.baseline.toFixed(digits)} → ${row.current.toFixed(digits)} ${row.unit}`.trim());
  }
  for (const warning of result.warnings) console.warn("NOTE:", warning);
  console.log("Lab comparison only; TBT is not field INP. Use the same Chrome/device, production build, network/CPU settings and fresh browser state.");
}
