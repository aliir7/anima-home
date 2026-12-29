import CartClientWrapper from "@/components/shared/Shop/Cart/CartClientWrapper";
import EmptyCart from "@/components/shared/Shop/Cart/EmptyCart";
import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import { getMyCart, toCartView } from "@/lib/services/cart.service";
import { getRenderSession } from "@/lib/auth/authGuard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سبد خرید",
  robots: { index: false, follow: true },
};

export const revalidate = 0;

export default async function CartPage() {
  const row = await getMyCart(await getRenderSession());
  const cart = row ? toCartView(row) : undefined;

  return (
    <CollectionFrame label="سبد خرید" eyebrow="YOUR SELECTION" heading="سبد خرید شما" intro="اقلام انتخاب‌شده و خلاصه سفارش خود را بررسی کنید.">
      {!cart || cart.items.length === 0 ? <EmptyCart /> : <CartClientWrapper initialCart={cart} />}
    </CollectionFrame>
  );
}
