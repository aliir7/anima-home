import assert from "node:assert/strict";
import test from "node:test";
import { contactFormSchema } from "../../lib/validations/contactValidations";

test("contact form retains validation, messages and optional subject", () => {
  const valid = { name: "علی رضایی", email: "fixture@example.test", message: "متن آزمایشی معتبر" };
  assert.deepEqual(contactFormSchema.parse(valid), valid);
  assert.deepEqual(contactFormSchema.parse({ ...valid, subject: "" }), { ...valid, subject: "" });
  const denied = contactFormSchema.safeParse({ name: "ab", email: "no-email", message: "short" });
  assert.equal(denied.success, false);
  if (!denied.success) assert.deepEqual(denied.error.issues.map(i => [i.path[0], i.message]), [
    ["name", "نام باید حداقل 3 کاراکتر باشد"],
    ["email", "لطفاً یک ایمیل معتبر وارد کنید"],
    ["message", "پیام باید حداقل ۱۰ کاراکتر باشد"],
  ]);
});
