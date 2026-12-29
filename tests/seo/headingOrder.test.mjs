import assert from "node:assert/strict";
import test from "node:test";
import { checkHeadingOrder } from "./headingOrder.mjs";

const footer = '<footer><h2>دسترسی سریع</h2><h2>ارتباط با ما</h2></footer>';
const content = '<section><h1>فروشگاه آنیماهوم</h1><h2>اطلاعیه قیمت محصولات</h2><h3>جزئیات</h3></section>';

test("accepts the shop headings when React streams the footer first", () => {
  const streamed = `<main><template id="P:3"></template></main><div hidden id="S:4">${footer}</div><div hidden id="S:3">${content}</div><script>/* <h4>not markup</h4> */</script>`;
  assert.doesNotThrow(() => checkHeadingOrder(streamed, "/shop"));
  assert.doesNotThrow(() => checkHeadingOrder(`<main>${content}</main>${footer}`, "/shop"));
});

test("rejects a real H2 before the page H1, including streamed content", () => {
  assert.throws(() => checkHeadingOrder(`${footer}<div hidden id="S:3"><h2>مقدمه</h2>${content}</div>`, "/shop"), /starts with H1/);
});

test("rejects a skipped heading level and missing page H2", () => {
  assert.throws(() => checkHeadingOrder(`${footer}<main><h1>فروشگاه</h1><h2>محصولات</h2><h4>جزئیات</h4></main>`, "/shop"), /levels do not skip/);
  assert.throws(() => checkHeadingOrder(`<main><h1>فروشگاه</h1></main>${footer}`, "/shop"), /page content has H2/);
});

test("rejects missing or duplicate H1, even in the shared footer", () => {
  assert.throws(() => checkHeadingOrder(`<main><h2>فروشگاه</h2></main>${footer}`, "/shop"), /has one H1/);
  assert.throws(() => checkHeadingOrder(`<main>${content}<h1>عنوان تکراری</h1></main>${footer}`, "/shop"), /has one H1/);
  assert.throws(() => checkHeadingOrder(`<main>${content}</main><footer><h1>عنوان فوتر</h1></footer>`, "/shop"), /has one H1/);
});
