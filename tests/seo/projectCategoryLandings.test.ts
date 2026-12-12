import assert from "node:assert/strict";
import { test } from "node:test";
import { categoryLandingById, categoryLandingBySlug, categoryLandingPath, projectCategoryLandings } from "../../lib/seo/projectCategoryLandings";

test("the six configured categories have unique ids and routes", () => {
  assert.equal(projectCategoryLandings.length, 6);
  assert.equal(new Set(projectCategoryLandings.map((item) => item.id)).size, 6);
  assert.equal(new Set(projectCategoryLandings.map((item) => item.slug)).size, 6);
  for (const item of projectCategoryLandings) {
    assert.equal(categoryLandingById(item.id), item);
    assert.equal(categoryLandingBySlug(item.slug), item);
    assert.match(item.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(item.title && item.description && item.intro && item.question && item.answer);
  }
});

test("classic and neoclassical use the real shared category", () => {
  assert.equal(categoryLandingById("8abb5243-62cf-4ca9-abe0-11efdd01f858")?.slug, "classic-neoclassical-cabinets");
  assert.equal(categoryLandingBySlug("classic-cabinets"), undefined);
  assert.equal(categoryLandingBySlug("neoclassical-cabinets"), undefined);
});

test("unknown categories do not map and pagination has stable URLs", () => {
  assert.equal(categoryLandingById("unknown"), undefined);
  assert.equal(categoryLandingBySlug("unknown"), undefined);
  assert.equal(categoryLandingPath("coffee-bar"), "/projects/category/coffee-bar");
  assert.equal(categoryLandingPath("coffee-bar", 1), "/projects/category/coffee-bar");
  assert.equal(categoryLandingPath("coffee-bar", 2), "/projects/category/coffee-bar?page=2");
});

test("category metadata uses service wording without portfolio terms or brand duplication", () => {
  for (const item of projectCategoryLandings) {
    assert.ok(item.seoTitle.trim());
    assert.doesNotMatch(item.seoTitle + " " + item.description, /نمونه[\s\u200c]*کار/u);
    assert.doesNotMatch(item.seoTitle, /آنیما[\s\u200c]*هوم/u);
  }
});
