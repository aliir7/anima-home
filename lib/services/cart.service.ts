import "server-only";

import { db } from "@/db";
import { carts } from "@/db/schema";
import type { Cart, CartItem } from "@/types";
import { and, eq, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Session } from "../auth";

// Only trusted server callers may pass a verified session (null = guest).
export async function getSessionCartId() {
  return (await cookies()).get("sessionCartId")?.value;
}

function guestCartWhere(sessionCartId: string) {
  return and(eq(carts.sessionCartId, sessionCartId), isNull(carts.userId));
}

async function getCartLookup(session: Session | null) {
  if (session?.user?.id) return eq(carts.userId, session.user.id);
  const sessionCartId = await getSessionCartId();
  return sessionCartId ? guestCartWhere(sessionCartId) : undefined;
}

// Fresh read for mutations and checkout; never use a shared/persistent cache.
export async function getMyCart(session: Session | null) {
  const where = await getCartLookup(session);
  if (!where) return undefined;
  return db.query.carts.findFirst({ where });
}

// Only the line items are needed in the header and product detail. React cache
// deduplicates reads during a single server render, not across requests.
export const getCartItems = cache(async (session: Session | null) => {
  const where = await getCartLookup(session);
  if (!where) return [];
  const cart = await db.query.carts.findFirst({ where, columns: { items: true } });
  return Array.isArray(cart?.items) ? (cart.items as CartItem[]) : [];
});

export async function getCartItemsCount(session: Session | null) {
  return (await getCartItems(session)).length;
}

// Do not serialize the guest cookie or account ownership to the browser.
export function toCartView(cart: NonNullable<Awaited<ReturnType<typeof getMyCart>>>): Cart {
  return {
    items: cart.items as CartItem[],
    itemsPrice: cart.itemsPrice,
    taxPrice: cart.taxPrice,
    totalPrice: cart.totalPrice,
    discountAmount: cart.discountAmount,
    couponCode: cart.couponCode,
    couponType: cart.couponType,
    couponValue: cart.couponValue,
  };
}

// Preserve the existing guest-cart replacement policy on sign-in, but only
// transfer a real guest cart. Deletion and reassignment must commit together.
export async function adoptGuestCart(userId: string, sessionCartId: string) {
  await db.transaction(async (tx) => {
    const where = guestCartWhere(sessionCartId);
    const [guest] = await tx.select({ id: carts.id }).from(carts)
      .where(where).limit(1).for("update");

    if (!guest) return;
    await tx.delete(carts).where(eq(carts.userId, userId));
    await tx.update(carts)
      .set({ userId, sessionCartId: null })
      .where(and(eq(carts.id, guest.id), where));
  });
}
