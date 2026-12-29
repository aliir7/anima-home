import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { db } from "@/db";
import { products, projects } from "@/db/schema";
import type { ActionResult } from "@/types";

export type CatalogKind = "project" | "product";
export const trashTarget = z.object({
  kind: z.enum(["project", "product"]),
  id: z.uuid(),
});

export function revalidateCatalog(kind: CatalogKind) {
  revalidatePath(`/admin/${kind}s`);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  if (kind === "project") {
    revalidatePath("/projects");
    revalidatePath("/projects/category/[slug]", "page");
    revalidatePath("/projects/[seoSlug]", "page");
  } else {
    revalidatePath("/shop");
    revalidatePath("/shop/products/[seoSlug]", "page");
    revalidatePath("/shop/cart");
  }
}

export function failure(message: string): ActionResult<string> {
  return { success: false, error: { type: "custom", message } };
}

export function success(message: string): ActionResult<string> {
  return { success: true, data: message, message };
}

// Internal service. Admin checks live in the public actions.
export async function changeTrashState(kind: CatalogKind, id: string, restore = false) {
  if (!trashTarget.safeParse({ kind, id }).success) return failure("شناسه نامعتبر است.");
  const table = kind === "project" ? projects : products;
  try {
    const [changed] = await db.update(table)
      .set(restore
        ? { deletionStatus: "active", deletedAt: null }
        : { deletionStatus: "trashed", deletedAt: new Date() })
      .where(and(eq(table.id, id), eq(table.deletionStatus, restore ? "trashed" : "active")))
      .returning({ id: table.id });
    if (!changed) return failure("این مورد در وضعیت مورد انتظار نیست. صفحه را تازه کنید.");
    revalidateCatalog(kind);
    return success(restore ? "بازیابی شد." : "به سطل زباله منتقل شد.");
  } catch {
    return failure("تغییر وضعیت انجام نشد. دوباره تلاش کنید.");
  }
}
