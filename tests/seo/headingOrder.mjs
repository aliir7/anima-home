import assert from "node:assert/strict";

export function checkHeadingOrder(html, path) {
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const headingLevels = (fragment) =>
    [...fragment.matchAll(/<h([1-6])\b[^>]*>/gi)].map(([, level]) => Number(level));

  // Keep the one-H1 contract across the entire document. The shared footer's
  // H2s describe independent site-wide sections, not the page content.
  assert.equal(headingLevels(markup).filter((level) => level === 1).length, 1, path + " has one H1");

  // React/Next.js can stream the footer before the page's HTML segment.
  // Removing just the shared footer avoids a false heading-order failure.
  // Do not slice <main> from raw HTML: its streamed children may arrive later.
  const pageMarkup = markup.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, "");
  const levels = headingLevels(pageMarkup);
  assert.equal(levels[0], 1, path + " page content starts with H1");
  assert.ok(levels.includes(2), path + " page content has H2 headings");
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i] <= levels[i - 1] + 1, path + " heading levels do not skip");
  }
}
