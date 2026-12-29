// Run against a local production server. These pages include a personalized
// header even for guests; the whole HTML response must not be shared-cached.
import assert from "node:assert/strict";
const base = new URL(process.argv[2] ?? "http://localhost:3000");
for (const path of ["/", "/projects", "/shop", "/materials", "/contact", "/shop/cart"]) {
  const response = await fetch(new URL(path, base), {
    redirect: "manual",
    signal: AbortSignal.timeout(30_000),
  });
  assert.equal(response.status, 200, path);
  const cacheControl = response.headers.get("cache-control") ?? "";
  const directives = cacheControl.toLowerCase().split(",").map((part) => part.trim());
  assert.ok(directives.includes("private"), path + " requires private cache policy");
  assert.ok(directives.includes("no-store"), path + " requires no-store");
  assert.ok(!directives.includes("public"), path + " cannot be public");
  assert.ok(!directives.some((part) => /^s-maxage\s*=/.test(part)), path + " cannot have s-maxage");
  const html = await response.text();
  assert.match(html, /href="\/sign-in"/i, path + " guest header");
  console.log("PASS", path, cacheControl);
}
