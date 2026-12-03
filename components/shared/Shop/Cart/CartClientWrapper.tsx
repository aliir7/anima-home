"use client";

import { useCartActions } from "@/hooks/useCartActions";
import { calculateCartPrice } from "@/lib/utils/calculateCartPrice"; // مسیر فایلی که تابع محاسبه در آن است را اصلاح کنید
import { Cart } from "@/types";
import CartItems from "./CartItems";
import CartSummary from "./CartSummary";
import EmptyCart from "./EmptyCart";

export default function CartClientWrapper({
  initialCart,
}: {
  initialCart: Cart;
}) {
  // ۱. ساخت استیت خوش‌بینانه فقط و فقط یک بار در سطح پدر
  const { optimisticCart, addToCart, removeFromCart } = useCartActions(
    initialCart.items,
  );

  // ۲. اگر سبد خرید خالی شد
  if (optimisticCart.length === 0) {
    return <EmptyCart />;
  }

  // ۳. محاسبه تمام قیمت‌ها بر اساس لیست آیتم‌های آپدیت شده در همان لحظه
  // (استفاده از همان تابعی که خودتان نوشتید) — کد تخفیف فعلی سبد هم لحاظ
  // می‌شود تا در حین افزودن/حذف آیتم، تخفیف هم به‌درستی به‌روز بماند
  const appliedCoupon =
    initialCart.couponType && initialCart.couponValue != null
      ? { type: initialCart.couponType, value: initialCart.couponValue }
      : null;
  const prices = calculateCartPrice(optimisticCart, appliedCoupon);

  // ۴. ساختن آبجکت سبد خرید برای پاس دادن به CartSummary
  const optimisticCartObject: Cart = {
    ...initialCart, // آیدی سبد خرید و بقیه اطلاعات حفظ شود
    items: optimisticCart, // لیست جدید
    itemsPrice: prices.itemsPrice, // قیمت محاسبه شده جدید
    taxPrice: prices.taxPrice, // مالیات محاسبه شده جدید
    discountAmount: prices.discountAmount, // تخفیف محاسبه‌شده جدید
    totalPrice: prices.totalPrice, // قیمت کل جدید
    // shippingPrice: initialCart.shippingPrice || 0, // هزینه ارسال
  };

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-8">
      {/* لیست آیتم‌ها */}
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-foreground text-lg font-semibold">اقلام انتخاب‌شده</h2>
          <p className="text-muted-foreground text-sm">{optimisticCart.length} قلم کالا</p>
        </div>
        {optimisticCart.map((item) => (
          <CartItems
            key={`${item.productId}-${item.variantId}`}
            item={item}
            addToCart={addToCart}
            removeFromCart={removeFromCart}
          />
        ))}
      </div>

      {/* صورت‌حساب لحظه‌ای */}
      <div className="min-w-0 lg:sticky lg:top-6">
        {/* وقتی روی + کلیک کنید، قیمت کل در CartSummary هم بدون مکث تغییر می‌کند */}
        <CartSummary cart={optimisticCartObject} />
      </div>
    </div>
  );
}
