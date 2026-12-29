"use server";

import { requireAdmin } from "../auth/authGuard";
import { purgeCatalogItem } from "../services/catalogPurge";
import { changeTrashState, revalidateCatalog, type CatalogKind } from "../services/catalogTrash";

export async function restoreCatalogItem(kind: CatalogKind, id: string) {
  await requireAdmin();
  return changeTrashState(kind, id, true);
}

export async function purgeTrashItem(kind: CatalogKind, id: string) {
  await requireAdmin();
  const result = await purgeCatalogItem(kind, id);
  if (result.success) revalidateCatalog(kind);
  return result;
}
