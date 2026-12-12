import assert from "node:assert/strict";
import { test } from "node:test";
import { projectEditorial } from "../../lib/seo/projectEditorial";

const source = "کابینت با طراحی مدرن به رنگ دودی کتان همراه با صفحه مشکی مات و دستگیره‌های مخفی اجرا شده در شهرک ویلایی باوان";
const firstTitle = "کابینت مدرن دودی کتان (پروژه شهرک ویلایی باوان) - تیپ 1";
const secondTitle = "کابینت مدرن دودی کتان (پروژه شهرک ویلایی باوان) - تیپ 2";

test("two audited projects receive distinct descriptions and concise SEO titles", () => {
  const first = projectEditorial("modern-cabinet-4", firstTitle, source);
  const second = projectEditorial("modern-cabinet-5", secondTitle, source);
  assert.notEqual(first.description, second.description);
  assert.notEqual(first.title, second.title);
  assert.match(first.title, /تیپ ۱/u);
  assert.match(second.title, /تیپ ۲/u);
  assert.ok(first.description && first.description.length <= 160);
  assert.ok(second.description && second.description.length <= 160);
});

test("updated admin data and unknown slugs remain unchanged", () => {
  const changed = "توضیحات جدید از پنل مدیریت";
  assert.deepEqual(projectEditorial("modern-cabinet-4", firstTitle, changed), { title: firstTitle, description: changed });
  assert.deepEqual(projectEditorial("modern-cabinet-4", "عنوان تازه", source), { title: "عنوان تازه", description: source });
  assert.deepEqual(projectEditorial("unknown", firstTitle, source), { title: firstTitle, description: source });
});
