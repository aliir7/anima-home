// Run against a local production build: node tests/seo/renderedSeo.check.mjs http://localhost:3000
import assert from "node:assert/strict";

const base = new URL(process.argv[2] ?? "http://localhost:3000");
const origin = "https://anima-home.ir";
const organizationId = origin + "/#organization";
const websiteId = origin + "/#website";

async function request(path) {
  const response = await fetch(new URL(path, base), {
    redirect: "manual",
    headers: { "User-Agent": "OAI-SearchBot" },
    signal: AbortSignal.timeout(30_000),
  });
  return { response, body: await response.text() };
}

function attribute(tag, name) {
  return tag.match(new RegExp("\\b" + name + "=[\"']([^\"']*)[\"']", "i"))?.[1];
}

function canonical(html) {
  const link = [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => tag)
    .find((tag) => attribute(tag, "rel") === "canonical");
  return link && attribute(link, "href")?.replaceAll("&amp;", "&");
}

function noindex(html, response) {
  const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag);
  return tags.some((tag) =>
    ["robots", "googlebot"].includes(attribute(tag, "name")) &&
    /\bnoindex\b/i.test(attribute(tag, "content") ?? ""),
  ) || /\bnoindex\b/i.test(response.headers.get("x-robots-tag") ?? "");
}

function jsonLd(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attrs]) => attribute(attrs, "type") === "application/ld+json")
    .flatMap(([, , json]) => {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : parsed["@graph"] ?? [parsed];
    });
}

function withoutScripts(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

function checkBrandTitles(html, path) {
  const markup = withoutScripts(html);
  const title = markup.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const tags = [...markup.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag);
  for (const [label, value] of [
    ["title", title],
    ["og:title", attribute(tags.find((tag) => attribute(tag, "property") === "og:title") ?? "", "content")],
    ["twitter:title", attribute(tags.find((tag) => attribute(tag, "name") === "twitter:title") ?? "", "content")],
  ]) {
    assert.ok(value, path + " " + label + " is present");
    const parts = value.trim().split(/\s*\|\s*/u);
    assert.equal(parts.at(-1), "آنیما هوم", path + " " + label + " ends with the brand");
    assert.equal(parts.filter((part) => part === "آنیما هوم").length, 1, path + " " + label + " brand appears once");
  }
}

function checkHeadingOrder(html, path) {
  const markup = withoutScripts(html);
  const levels = [...markup.matchAll(/<h([1-6])\b[^>]*>/gi)].map(([, level]) => Number(level));
  assert.equal(levels[0], 1, path + " starts with H1");
  assert.equal(levels.filter((level) => level === 1).length, 1, path + " has one H1");
  assert.ok(levels.includes(2), path + " has H2 headings");
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i] <= levels[i - 1] + 1, path + " heading levels do not skip");
  }
}

async function checkPage(path) {
  const { response, body } = await request(path);
  assert.equal(response.status, 200, path + " must be accessible without cookies");
  // URL normalizes the empty path at the origin to "/", but preserves non-root trailing slashes.
  const href = canonical(body);
  assert.ok(href && URL.canParse(href), path + " canonical must be an absolute URL");
  assert.equal(new URL(href).href, new URL(path, origin).href, path + " canonical");
  assert.equal(noindex(body, response), false, path + " is indexable");
  checkBrandTitles(body, path);
  if (path === "/faq" || path === "/shop") checkHeadingOrder(body, path);
  assert.match(body, /<html\b[^>]*\blang=["']fa(?:-IR)?["']/i, path + " language");
  const nodes = jsonLd(body);
  assert.ok(nodes.some((n) => n["@id"] === organizationId), path + " organization schema");
  assert.ok(nodes.some((n) => n["@id"] === websiteId && n.publisher?.["@id"] === organizationId), path + " website schema");
  console.log("PASS", path);
  return { body, nodes };
}

const robots = await request("/robots.txt");
assert.equal(robots.response.status, 200, "robots.txt is public");
assert.match(robots.body, /^User-agent:\s*\*\s*$/im);
assert.match(robots.body, /^Sitemap:\s*https:\/\/anima-home\.ir\/sitemap\.xml\s*$/im);
assert.doesNotMatch(robots.body, /^Disallow:\s*\/\s*$/im, "public site must not be blocked");
console.log("PASS /robots.txt");

const sitemap = await request("/sitemap.xml");
assert.equal(sitemap.response.status, 200, "sitemap.xml is public");
const urls = [...sitemap.body.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)]
  .map(([, url]) => new URL(url.trim().replaceAll("&amp;", "&")));
assert.ok(urls.length, "sitemap must not be empty");
assert.equal(new Set(urls.map((url) => url.href)).size, urls.length, "unique sitemap URLs");
assert.ok(urls.every((url) => url.origin === origin && !url.search && !url.hash), "canonical sitemap URLs");
assert.ok(urls.every((url) => !/^\/(?:admin|my-account|sign-in|sign-up|verify-email|forgot-password|reset-password|shop\/(?:cart|order))(?:\/|$)/.test(url.pathname)), "private URLs excluded");
for (const path of ["/", "/projects", "/shop", "/materials", "/about", "/contact", "/faq"]) {
  assert.ok(urls.some((url) => url.pathname === path), path + " in sitemap");
}
console.log("PASS /sitemap.xml");

const home = await checkPage("/");
const brand = home.nodes.find((n) => n["@id"] === organizationId);
assert.equal(brand.name, "آنیما هوم");
assert.equal(brand.logo, origin + "/apple-touch-icon.png");
assert.ok(home.nodes.some((n) => n["@id"] === origin + "/#webpage" && n.mainEntity?.["@id"] === organizationId));
for (const path of ["/apple-touch-icon.png", "/opengraph-image.png"]) {
  const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(30_000) });
  assert.equal(response.status, 200, path + " public asset");
  assert.match(response.headers.get("content-type") ?? "", /^image\//, path + " image content");
  await response.arrayBuffer();
  console.log("PASS", path);
}

const projects = await checkPage("/projects");
await checkPage("/about");
await checkPage("/contact");
const faq = await checkPage("/faq");
const questions = faq.nodes.find((node) => node["@type"] === "FAQPage")?.mainEntity ?? [];
assert.ok(questions.length, "FAQ structured data");
const renderedFaq = withoutScripts(faq.body);
for (const question of questions) {
  assert.ok(renderedFaq.includes(question.name), "FAQ question present in rendered HTML");
  assert.ok(renderedFaq.includes(question.acceptedAnswer.text), "FAQ answer present in rendered HTML");
}
await checkPage("/shop");
await checkPage("/materials");

const categories = urls.filter((url) => /^\/projects\/category\/[^/]+$/.test(url.pathname));
for (const category of categories) {
  assert.ok(projects.body.includes('href="' + category.pathname + '"'), category.pathname + " discoverable from projects");
  const landing = await checkPage(category.pathname);
  const collection = landing.nodes.find((n) => n["@type"] === "CollectionPage");
  assert.ok(collection?.mainEntity?.itemListElement?.length, category.pathname + " real projects");
  assert.equal(collection.about?.provider?.["@id"], organizationId);
}
for (const [label, pattern] of [
  ["project", /^\/projects\/(?!category\/)[^/]+$/],
  ["product", /^\/shop\/products\/[^/]+$/],
]) {
  const sample = urls.find((url) => pattern.test(url.pathname));
  if (sample) await checkPage(sample.pathname);
  else console.log("SKIP no indexable " + label + " in sitemap");
}

for (const path of ["/projects?page=0", "/projects?page=1&page=2", "/projects/category/seo-check-nonexistent"]) {
  const { response, body } = await request(path);
  assert.ok(response.status === 404 || (response.status === 200 && noindex(body, response)), path + " invalid URL must not be indexed");
  console.log("PASS", path);
}

console.log("Rendered SEO checks passed.");
