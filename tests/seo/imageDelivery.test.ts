import assert from "node:assert/strict";
import { test } from "node:test";
import { canOptimizeImage } from "../../lib/utils/imageDelivery";

test("optimize public raster assets on configured hosts", () => {
  assert.equal(canOptimizeImage("/images/hero-olive.webp"), true);
  assert.equal(canOptimizeImage("https://anima-bucket.hot.ir-central1.arvanstorage.ir/projects/a.jpg"), true);
  assert.equal(canOptimizeImage("https://anima-home.storage.c2.liara.space/projects/a.PNG"), true);
});
test("preserve unsupported or signed assets without routing them through the optimizer", () => {
  for (const src of ["/images/placeholder.svg", "/images/animation.gif", "/catalog.pdf", "https://example.com/a.jpg", "//example.com/a.jpg", "http://anima-home.ir/a.jpg", "https://anima-home.ir/a.jpg?signature=test", "https://anima-home.ir:444/a.jpg", "https://user@anima-home.ir/a.jpg", ""]) {
    assert.equal(canOptimizeImage(src), false, src);
  }
});
