// Use a local production build with this project's normal environment/DB.
// node tests/performance/renderedHome.check.mjs http://localhost:3000
import assert from "node:assert/strict";
const base = new URL(process.argv[2] ?? "http://localhost:3000");
const request = (path) => fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(30_000) });
const response = await request("/");
assert.equal(response.status, 200);
const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
const footer = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0];
assert.ok(footer, "complete footer present in rendered HTML");
assert.match(footer, /aria-label="آنیماهوم ANIMA HOME، صفحه اصلی"/u);
const credit = [...footer.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)]
  .map(([link]) => link).find((link) => /href="https:\/\/www\.alirezaeii\.ir\/"/.test(link));
assert.ok(credit, "developer credit link present");
assert.match(credit, /\bunderline\b/);
const hero = html.match(/<picture\b[\s\S]*?<\/picture>/i)?.[0];
assert.ok(hero, "responsive hero picture rendered");
assert.match(hero, /fetchpriority="high"/i);
assert.match(hero, /loading="eager"/i);
assert.match(html, /href="\/sign-in"/i, "guest sign-in link present");
assert.match(html, /href="\/shop\/cart"/i, "cart link present");
assert.doesNotMatch(response.headers.get("cache-control") ?? "", /\bpublic\b|\bs-maxage\s*=\s*[1-9]/i, "personalized HTML must not be publicly cacheable");
console.log("PASS homepage guest render, accessibility markup, eager hero and private cache policy");
const robots = await request("/robots.txt");
assert.equal(robots.status, 200);
assert.match(await robots.text(), /^Sitemap:\s*https:\/\/anima-home\.ir\/sitemap\.xml\s*$/im);
console.log("PASS robots.txt");
