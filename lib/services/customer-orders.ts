import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import type { db } from "@/db";
import {
  carts,
  orders,
  orderItems,
  products,
  productVariants,
  users,
} from "@/db/schema";
import type { validateCouponForUser } from "./coupon.service";
import { calculateCartPrice } from "../utils/calculateCartPrice";
import { cartItemSchema } from "../validations/cartValidations";

export async function customerInvoice(
  database: typeof db,
  owner: string,
  id: string,
) {
  if (!z.uuid().safeParse(id).success) return;
  return database.query.orders.findFirst({
    where: and(eq(orders.id, id), eq(orders.userId, owner)),
    columns: {
      id: true,
      refNumber: true,
      createdAt: true,
      isPaid: true,
      shippingAddress: true,
      itemsPrice: true,
      discountAmount: true,
      taxPrice: true,
      totalPrice: true,
    },
    with: {
      items: { columns: { id: true, name: true, qty: true, price: true } },
    },
  });
}

export async function reorder(
  database: typeof db,
  owner: string,
  id: string,
  validateCoupon: typeof validateCouponForUser,
) {
  if (!z.uuid().safeParse(id).success) return "unavailable";
  return database.transaction(async (tx) => {
    // Also serialize two first writes when the customer has no cart yet.
    const [customer] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, owner))
      .for("update");
    if (!customer) return "unavailable";
    const history = await tx
      .select({
        variantId: orderItems.variantId,
        productId: orderItems.productId,
        qty: orderItems.qty,
        image: orderItems.image,
      })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(and(eq(orders.id, id), eq(orders.userId, owner)));
    const ids = history.flatMap((item) =>
      item.variantId ? [item.variantId] : [],
    );
    if (!ids.length || ids.length !== history.length) return "unavailable";
    const [cart] = await tx
      .select()
      .from(carts)
      .where(eq(carts.userId, owner))
      .for("update");
    const parsed = cartItemSchema.array().safeParse(cart?.items ?? []);
    if (!parsed.success) return "invalid";
    const items = parsed.data;
    const catalog = await tx
      .select({
        variant: productVariants,
        title: products.title,
        slug: products.slug,
      })
      .from(productVariants)
      .innerJoin(products, eq(productVariants.productId, products.id))
      .where(
        and(
          inArray(productVariants.id, ids),
          eq(productVariants.isActive, true),
          eq(products.isActive, true),
          eq(products.deletionStatus, "active"),
        ),
      )
      .orderBy(productVariants.id)
      .for("share");
    for (const row of history) {
      const match = catalog.find(
        ({ variant }) =>
          variant.id === row.variantId && variant.productId === row.productId,
      );
      if (!match || row.qty < 1) return "unavailable";
      const { variant, title, slug } = match;
      const index = items.findIndex(
        (item) =>
          item.productId === row.productId && item.variantId === variant.id,
      );
      const qty = (items[index]?.qty ?? 0) + row.qty;
      if (qty > variant.stock) return "stock";
      if (
        variant.price < 0 ||
        variant.discountPercent < 0 ||
        variant.discountPercent > 100
      )
        return "invalid";
      const image =
        Array.isArray(variant.images) && typeof variant.images[0] === "string"
          ? variant.images[0]
          : row.image;
      const item = cartItemSchema.safeParse({
        productId: row.productId,
        variantId: variant.id,
        name: title,
        slug,
        qty,
        image,
        price: Math.round(variant.price * (1 - variant.discountPercent / 100)),
      });
      if (!item.success) return "invalid";
      if (index < 0) items.push(item.data);
      else items[index] = item.data;
    }

    let prices = calculateCartPrice(items);
    if (prices.itemsPrice > 2147483647) return "invalid";
    let coupon = null;
    if (cart?.couponCode) {
      const checked = await validateCoupon(
        cart.couponCode,
        owner,
        prices.itemsPrice,
      );
      if (!checked.valid) return "coupon";
      coupon = checked.coupon;
      prices = calculateCartPrice(items, coupon);
    }
    const values = {
      items,
      ...prices,
      updatedAt: new Date(),
      couponType: coupon?.type ?? null,
      couponValue: coupon?.value ?? null,
    };
    if (cart)
      await tx
        .update(carts)
        .set(values)
        .where(and(eq(carts.userId, owner), eq(carts.id, cart.id)));
    else await tx.insert(carts).values({ ...values, userId: owner });
    return "done";
  });
}
