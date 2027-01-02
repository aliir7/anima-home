"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { auth } from "../auth";
import { getCurrentSession } from "../auth/authGuard";
import { contactEmail } from "../auth/contact";
import { checkRateLimit } from "../rate-limit";
import { revokeDevice, saveCustomerName } from "../services/customer-account";
import { sendResetPasswordEmailAction } from "./auth.actions";

const credentials = z
  .object({
    currentPassword: z.string().min(1).max(50),
    newPassword: z.string().min(8).max(50),
    confirm: z.string().max(50),
  })
  .refine(
    (data) =>
      data.currentPassword !== data.newPassword &&
      data.newPassword === data.confirm,
  );

export async function customerSettingsAction(
  _previous: string,
  form: FormData,
): Promise<string> {
  try {
    const session = await getCurrentSession();
    if (!session) return "ابتدا وارد حساب شوید.";
    const id = session.user.id;
    const action = form.get("action");
    let message: string;
    switch (action) {
      case "name":
        if (!(await saveCustomerName(db, id, form.get("name"))))
          return "نام و نام خانوادگی را با حروف و فاصله وارد کنید.";
        message = "نام و نام خانوادگی ذخیره شد.";
        break;
      case "revoke":
        if (
          !(await revokeDevice(
            db,
            id,
            session.session.id,
            String(form.get("device") ?? ""),
          ))
        )
          return "این نشست قابل حذف نیست.";
        message = "نشست دستگاه دیگر بسته شد.";
        break;
      case "setup": {
        const email = contactEmail(session.user.email);
        if (!email || !session.user.emailVerified)
          return "ابتدا ایمیل خود را تأیید کنید.";
        const result = await sendResetPasswordEmailAction(email);
        return result.success
          ? "برای تعریف رمز، ایمیل خود را بررسی کنید."
          : "درخواست ثبت نشد.";
      }
      case "password": {
        const parsed = credentials.safeParse(Object.fromEntries(form));
        if (!parsed.success)
          return "رمز جدید باید ۸ تا ۵۰ کاراکتر، متفاوت از قبلی و با تکرار آن یکسان باشد.";
        const limit = await checkRateLimit(
          "account-password",
          { max: 5, windowMs: 600000 },
          id,
        );
        if (!limit.allowed)
          return "تعداد تلاش‌ها زیاد است. ده دقیقه دیگر تلاش کنید.";
        const { currentPassword, newPassword } = parsed.data;
        await auth.api.changePassword({
          headers: await headers(),
          body: { currentPassword, newPassword, revokeOtherSessions: true },
        });
        message = "رمز تغییر کرد و سایر نشست‌ها بسته شدند.";
        break;
      }
      default:
        return "درخواست نامعتبر است.";
    }
    revalidatePath("/my-account", "layout");
    return message;
  } catch {
    return "عملیات انجام نشد. اطلاعات واردشده و اعتبار نشست خود را بررسی کنید.";
  }
}
