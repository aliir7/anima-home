"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { auth } from "../auth";
import { getCurrentSession } from "../auth/authGuard";
import { linkContact, type LinkResult } from "../services/contact-link";
import { sendContactSms } from "../services/contact-sms";
import { sendMailAction } from "./mail.actions";

export async function linkContactAction(input: unknown): Promise<LinkResult> {
  try {
    const session = await getCurrentSession();
    if (!session) return "failed";
    const result = await linkContact(
      db,
      {
        userId: session.user.id,
        sessionId: session.session.id,
      },
      input,
      (await auth.$context).secret,
      async ({ address, code, owner }) => {
        if (!address.includes("@")) return sendContactSms(address, code);
        const sent = await sendMailAction({
          email: address,
          subject: owner
            ? "تأیید هویت برای افزودن موبایل"
            : "تأیید ایمیل جدید آنیما هوم",
          text: `کد تأیید شما ${code} است. این کد دو دقیقه معتبر است. آن را در اختیار دیگران نگذارید.`,
        });
        if (!sent.success) throw new Error("Delivery failed");
      },
    );
    if (result === "done") revalidatePath("/my-account", "layout");
    return result;
  } catch {
    return "failed";
  }
}
