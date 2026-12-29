import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { materials, orderItems, products, productVariants, projects, users } from "@/db/schema";
import { s3 } from "@/lib/s3";
import { catalogKeys, mediaKey, removeAndVerify } from "./catalogMedia";
import { type CatalogKind, failure, success, trashTarget } from "./catalogTrash";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

// Include unpublished and trashed rows. Only inspect media columns on an explicit purge.
async function sharedMedia(tx: Transaction, kind: CatalogKind, id: string, keys: Set<string>) {
  if (!keys.size) return false;
  function matches(value: unknown): boolean {
    if (Array.isArray(value)) return value.some(matches);
    const key = mediaKey(value);
    return key !== null && keys.has(key);
  }
  const others = await tx.select({ images: projects.images, videos: projects.videos })
    .from(projects).where(kind === "project" ? ne(projects.id, id) : undefined);
  if (others.some((row) => matches(row.images) || matches(row.videos))) return true;
  const variants = await tx.select({ images: productVariants.images }).from(productVariants)
    .where(kind === "product" ? ne(productVariants.productId, id) : undefined);
  if (variants.some((row) => matches(row.images))) return true;
  const files = await tx.select({ image: materials.image, pdf: materials.pdfUrl }).from(materials);
  if (files.some((row) => matches(row.image) || matches(row.pdf))) return true;
  const avatars = await tx.select({ image: users.image }).from(users);
  if (avatars.some((row) => matches(row.image))) return true;
  const history = await tx.select({ image: orderItems.image }).from(orderItems);
  return history.some((row) => matches(row.image));
}

export async function purgeCatalogItem(kind: CatalogKind, id: string) {
  if (!trashTarget.safeParse({ kind, id }).success) return failure("شناسه نامعتبر است.");
  const table = kind === "project" ? projects : products;
  const target = eq(table.id, id);
  try {
    // Commit the irreversible boundary before the first storage call. A crash must
    // never allow restoration of a gallery that may already be partially deleted.
    const plan = await db.transaction(async (tx) => {
      const [row] = await tx.select({ status: table.deletionStatus }).from(table)
        .where(target).for("update", { noWait: true });
      if (!row || row.status === "active") return failure("فقط از سطل زباله حذف کنید.");
      let keys: Set<string> | null;
      if (kind === "product") {
        const [order] = await tx.select({ id: orderItems.id }).from(orderItems)
          .where(eq(orderItems.productId, id)).limit(1);
        if (order) return failure("محصول سابقه سفارش دارد و برای حفظ سوابق حذف دائمی نمی‌شود.");
        const variants = await tx.select({ images: productVariants.images }).from(productVariants)
          .where(eq(productVariants.productId, id));
        keys = catalogKeys("products", variants.map((variant) => variant.images));
      } else {
        const [project] = await tx.select({ images: projects.images, videos: projects.videos })
          .from(projects).where(eq(projects.id, id));
        keys = catalogKeys("projects", [project.images], project.videos);
      }
      if (!keys) return failure("مسیر یکی از فایل‌ها قابل تأیید نیست. هیچ فایلی در این تلاش حذف نشد.");
      if (keys.size && (!process.env.ARVAN_BUCKET_NAME || !process.env.ARVAN_ENDPOINT)) {
        return failure("تنظیمات فضای ذخیره‌سازی ناقص است.");
      }
      if (await sharedMedia(tx, kind, id, keys)) {
        return failure("یکی از فایل‌ها جای دیگری هم استفاده شده است. ابتدا وابستگی را بررسی کنید.");
      }
      await tx.update(table).set({ deletionStatus: "deleting" }).where(target);
      return keys;
    });
    if (!(plan instanceof Set)) return plan;

    // NOWAIT excludes concurrent retries. A lost connection leaves a retryable
    // 'deleting' row. Neither the gallery nor product variants can be edited in trash.
    return await db.transaction(async (tx) => {
      const deleting = and(target, eq(table.deletionStatus, "deleting"));
      const [locked] = await tx.select({ id: table.id }).from(table)
        .where(deleting).for("update", { noWait: true });
      if (!locked) return failure("وضعیت تغییر کرده است. صفحه را تازه کنید.");
      const remaining = await removeAndVerify(s3, process.env.ARVAN_BUCKET_NAME!, plan);
      if (remaining) {
        await tx.update(table).set({ deletionStatus: "failed" }).where(deleting);
        return failure(`حذف ${remaining} فایل از ${plan.size} فایل تأیید نشد. رکورد حفظ شد. دوباره تلاش کنید.`);
      }
      await tx.delete(table).where(deleting);
      return success("حذف دائمی انجام شد.");
    });
  } catch {
    return failure("حذف تأیید نشد. وضعیت را بررسی کنید و در صورت نیاز دوباره تلاش کنید.");
  }
}
