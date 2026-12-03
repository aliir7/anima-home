import CartClientWrapper from "@/components/shared/Shop/Cart/CartClientWrapper";
import EmptyCart from "@/components/shared/Shop/Cart/EmptyCart";
import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import { getMyCart } from "@/lib/actions/cart.actions";
import type { Cart } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سبد خرید",
  robots: { index: false, follow: true },
};

export const revalidate = 0;

export default async function CartPage() {
  const cart = (await getMyCart()) as Cart;

  return (
    <CollectionFrame label="سبد خرید" eyebrow="YOUR SELECTION" heading="سبد خرید شما" intro="اقلام انتخاب‌شده و خلاصه سفارش خود را بررسی کنید.">
      {!cart || cart.items.length === 0 ? <EmptyCart /> : <CartClientWrapper initialCart={cart} />}
    </CollectionFrame>
  );
}
