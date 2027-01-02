"use client";
import { useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { addressAction } from "@/lib/actions/address.actions";
import type { addressBook } from "@/lib/services/address-book";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";
import AccountAddressForm from "./AccountAddressForm";

export default function AddressBook({
  items,
  checkout = false,
}: {
  items: Awaited<ReturnType<typeof addressBook>>;
  checkout?: boolean;
}) {
  const [pending, start] = useTransition();
  function change(key: string, action: "default" | "delete") {
    if (
      action === "delete" &&
      !window.confirm(
        "آدرس حذف شود؟ با حذف آدرس پیش‌فرض، آدرس دیگری در صورت وجود جایگزین می‌شود.",
      )
    )
      return;
    start(async () => {
      const ok = await addressAction({ action, key });
      if (ok) showSuccessToast("فهرست آدرس‌ها به‌روز شد.", "bottom-right");
      else showErrorToast("آدرس تغییر کرده یا در دسترس نیست.", "top-right");
    });
  }
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {items.map(({ address, key, isDefault }) => (
        <article
          key={key}
          className="bg-card text-card-foreground space-y-3 rounded-2xl border p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="break-words font-semibold">
              {address?.fullName ?? "آدرس نیاز به تکمیل دارد"}
            </h3>
            {isDefault && (
              <span className="bg-secondary rounded-full px-3 py-1 text-sm">
                پیش‌فرض
              </span>
            )}
          </div>
          {address && (
            <>
              <p className="break-words text-sm leading-7">
                {address.city}، {address.streetAddress}
              </p>
              <p className="text-muted-foreground text-sm">
                کد پستی <bdi>{address.postalCode}</bdi> · تلفن{" "}
                <bdi>{address.phone}</bdi>
              </p>
            </>
          )}
          <div className="flex flex-wrap gap-2">
            {checkout && address && (
              <Button asChild className="min-h-11">
                <Link href={`/shop/checkout/payment-method?address=${key}`}>
                  ارسال به این آدرس
                </Link>
              </Button>
            )}
            {!checkout && !isDefault && address && (
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => change(key, "default")}
                className="min-h-11"
              >
                انتخاب به‌عنوان پیش‌فرض
              </Button>
            )}
            {!checkout && (
              <Button
                className="text-destructive min-h-11"
                variant="ghost"
                disabled={pending}
                onClick={() => change(key, "delete")}
              >
                حذف آدرس
              </Button>
            )}
          </div>
          <details>
            <summary className="cursor-pointer py-3 text-sm font-medium">
              ویرایش آدرس
            </summary>
            <AccountAddressForm
              address={address}
              addressKey={key}
              checkout={checkout}
            />
          </details>
        </article>
      ))}
      <details
        key={items.length}
        open={!items.length}
        className="rounded-2xl border px-4"
      >
        <summary className="cursor-pointer py-4 font-medium">
          افزودن آدرس جدید
        </summary>
        <AccountAddressForm address={null} checkout={checkout} />
      </details>
    </div>
  );
}
