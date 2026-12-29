"use server";

import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath, unstable_cache, updateTag } from "next/cache";
import { connection } from "next/server";
import { cache } from "react";

import { ActionResult } from "@/types";
import { requireAdmin } from "../auth/authGuard";
import { updateSiteSettingsSchema } from "../validations/settingsValidations";
import { formatError } from "../utils/formatError";

// مقادیر پیش‌فرض — اگر هنوز هیچ ردیفی در دیتابیس ساخته نشده باشد
// (مثلاً بلافاصله بعد از اجرای migration)، سایت با همین مقادیر فعلی
// (که قبلاً hardcode بودند) کار می‌کند، نه با فیلدهای خالی.
const DEFAULT_SETTINGS = {
  phonePrimary: "09128184930",
  phoneSecondary: "09129277302",
  email: "info@anima-home.ir",
  address: null as string | null,
  instagramUrl: "https://www.instagram.com/anima.home.ir",
  telegramUrl: "https://telegram.me/AnimaHomeDecor",
  whatsappUrl: "https://wa.me/989129277302",
  youtubeUrl: "https://www.youtube.com/@Anima-HomeOfficial",
  aparatUrl: "https://www.aparat.com/animahome.ir/",
  bleUrl: "https://ble.ir/AnimaHome",
};

const SITE_SETTINGS_CACHE_TAG = "anima-home:public-site-settings";

// Only public, JSON-serializable fields; no session/cart/user data.
// A failed query must reject here so the error fallback is never cached.
const readPublicSiteSettings = unstable_cache(
  async () =>
    (await db.query.siteSettings.findFirst({
      columns: {
        phonePrimary: true,
        phoneSecondary: true,
        email: true,
        address: true,
        instagramUrl: true,
        telegramUrl: true,
        whatsappUrl: true,
        youtubeUrl: true,
        aparatUrl: true,
        bleUrl: true,
      },
    })) ?? null,
  [SITE_SETTINGS_CACHE_TAG],
  { tags: [SITE_SETTINGS_CACHE_TAG], revalidate: 300 },
);

// خواندن تنظیمات سایت — عمومی است (فوتر/صفحه‌ی تماس همه از این استفاده می‌کنند)
export const getSiteSettings = cache(async () => {
  // Settings are runtime data; do not open database connections during prerender.
  // Keep the dynamic-render boundary outside the fallback catch.
  await connection();
  try {
    const row = await readPublicSiteSettings();
    return row ?? DEFAULT_SETTINGS;
  } catch (error) {
    console.error("getSiteSettings error:", error);
    return DEFAULT_SETTINGS;
  }
});

// به‌روزرسانی تنظیمات — چون این یک جدول singleton است، یا ردیف موجود را
// آپدیت می‌کنیم یا (فقط برای اولین بار) یکی می‌سازیم
export async function updateSiteSettings(data: unknown): Promise<ActionResult<string>> {
  try {
    await requireAdmin();

    const validated = updateSiteSettingsSchema.safeParse(data);
    if (!validated.success) {
      return {
        success: false,
        error: { type: "zod", issues: validated.error.issues },
      };
    }

    const existing = await db.query.siteSettings.findFirst({
      columns: { id: true },
    });

    if (existing) {
      await db
        .update(siteSettings)
        .set(validated.data)
        .where(eq(siteSettings.id, existing.id));
    } else {
      await db.insert(siteSettings).values(validated.data);
    }

    // Expire the shared data only after the authorized database write succeeds.
    updateTag(SITE_SETTINGS_CACHE_TAG);
    revalidatePath("/admin/settings");
    revalidatePath("/"); // فوتر در همه‌ی صفحات هست
    revalidatePath("/contact");

    return { success: true, data: "تنظیمات با موفقیت ذخیره شد" };
  } catch (error) {
    return {
      success: false,
      error: { type: "custom", message: formatError(error) },
    };
  }
}
