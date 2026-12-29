"use server";

import { requireAdmin } from "../auth/authGuard";
import { changeTrashState, type CatalogKind } from "../services/catalogTrash";

export async function restoreCatalogItem(kind: CatalogKind, id: string) {
  await requireAdmin();
  return changeTrashState(kind, id, true);
}
