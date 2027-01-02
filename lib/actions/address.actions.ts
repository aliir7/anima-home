"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { getCurrentSession } from "../auth/authGuard";
import { changeAddress } from "../services/address-book";

export async function addressAction(request: unknown) {
  try {
    const session = await getCurrentSession();
    if (!session?.user.id) return null;
    const key = await changeAddress(db, session.user.id, request);
    if (!key) return null;
    revalidatePath("/my-account", "layout");
    revalidatePath("/shop/checkout", "layout");
    return key;
  } catch {
    return null;
  }
}
