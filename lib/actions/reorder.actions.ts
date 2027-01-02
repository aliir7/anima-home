"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { getCurrentSession } from "../auth/authGuard";
import { validateCouponForUser } from "../services/coupon.service";
import { reorder } from "../services/customer-orders";

export async function reorderAction(orderId: string) {
  try {
    const session = await getCurrentSession();
    if (!session?.user.id) return "unavailable";
    const result = await reorder(
      db,
      session.user.id,
      orderId,
      validateCouponForUser,
    );
    if (result === "done") revalidatePath("/shop/cart");
    return result;
  } catch {
    return "invalid";
  }
}
