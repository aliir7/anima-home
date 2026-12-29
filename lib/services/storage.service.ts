// Direct removal is for non-catalog uploads only. Catalog files require verified purge.
import { s3 } from "@/lib/s3";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";

export const ALLOWED_STORAGE_FOLDERS = [
  "projects",
  "products",
  "materials/images",
  "materials/pdfs",
  // پوشه‌ی عکس پروفایل کاربران — برخلاف پوشه‌های بالا که مخصوص ادمین
  // هستند، این یکی تنها پوشه‌ای است که هر کاربر لاگین‌شده (نه فقط ادمین)
  // اجازه‌ی آپلود در آن را دارد؛ محدودیتش در app/api/storage/upload اعمال می‌شود.
  "avatars",
];

// همیشه از همین متغیر محیطی استفاده کنید — همان چیزی که در upload/route.ts
// برای ساخت URL فایل‌های تازه‌آپلودشده استفاده می‌شود. (نکته: قبلاً سه جای
// مختلف کد یک آدرس Liara قدیمی و از‌کارافتاده را hardcode کرده بودند که
// باعث می‌شد حذف فایل روی هیچ‌کدام از عکس‌های فعلی -که روی ArvanCloud
// هستند- اصلاً match نشود و بی‌سروصدا نادیده گرفته شود.)
export function extractStorageKey(url: string): string | null {
  const bucketUrl = process.env.NEXT_PUBLIC_STORAGE_URL;
  if (!bucketUrl || !url.startsWith(bucketUrl)) return null;
  return url.replace(`${bucketUrl}/`, "");
}

// از این به بعد فایل‌های تازه‌آپلودشده به‌صورت کلید نسبی (مثل
// "products/xxx.jpg") در دیتابیس ذخیره می‌شوند، نه URL کامل. اما رکوردهای
// قدیمی‌تر ممکن است هنوز URL کامل داشته باشند. این تابع هر دو فرمت را به
// یک کلید قابل‌حذف تبدیل می‌کند تا منطق حذف فایل (deleteStorageFiles) برای
// هر دو حالت درست کار کند.
export function resolveStorageKey(value: string): string | null {
  if (!value) return null;
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return extractStorageKey(value);
  }
  return value;
}

export async function deleteStorageFiles(keys: string[]) {
  if (!keys || keys.length === 0) return [];

  if (keys.some((key) =>
    typeof key !== "string" ||
    !/^(?:avatars|materials\/(?:images|pdfs))\/[^/\\%?#]+$/.test(key) ||
    /\/\.{1,2}$/.test(key)
  )) {
    throw new Error("مسیر فایل مجاز نیست.");
  }

  return Promise.all(
    keys.map(async (key) => {
      const command = new DeleteObjectCommand({
        Bucket: process.env.ARVAN_BUCKET_NAME!,
        Key: key,
      });
      await s3.send(command);
      return key;
    }),
  );
}
