"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2 } from "lucide-react";
import { CartItem } from "@/types";
import formatPrice from "@/lib/utils/formatPrice";
import { getStorageUrl } from "@/lib/utils/urlUtils";

type CartItemsProps = {
  item: CartItem;
  addToCart: (item: CartItem) => void;
  removeFromCart: (
    productId: string,
    variantId: string,
    removeAll?: boolean,
  ) => void;
};

export default function CartItems({
  item,
  addToCart,
  removeFromCart,
}: CartItemsProps) {
  return (
    <article className="bg-card text-card-foreground border-border min-w-0 space-y-4 rounded-2xl border p-4 md:p-5">
      <div className="flex min-w-0 items-center gap-4">
        <div className="bg-muted relative size-20 shrink-0 overflow-hidden rounded-xl md:size-24">
          <Image
            src={getStorageUrl(item.image) || "/images/placeholder.svg"}
            alt={item.name}
            fill
            sizes="(min-width: 768px) 96px, 80px"
            className="object-contain p-1"
          />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <h3 className="text-foreground break-words text-base leading-7 font-semibold">{item.name}</h3>
          <p className="text-muted-foreground text-sm leading-6">قیمت واحد: {formatPrice(item.price)}</p>
        </div>
      </div>
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-3">
        <div role="group" aria-label="تعداد محصول" className="bg-muted flex shrink-0 items-center gap-1 rounded-full p-1">
          <Button type="button" size="icon" variant="ghost" aria-label={`افزایش تعداد ${item.name}`} onClick={() => addToCart(item)} className="size-11 rounded-full">
            <Plus aria-hidden="true" className="size-4" />
          </Button>
          <span aria-live="polite" className="text-foreground min-w-6 text-center text-sm font-semibold tabular-nums">{item.qty}</span>
          <Button type="button" size="icon" variant="ghost" aria-label={`کاهش تعداد ${item.name}`} onClick={() => removeFromCart(item.productId, item.variantId!)} className="size-11 rounded-full">
            <Minus aria-hidden="true" className="size-4" />
          </Button>
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">
          <span className="text-foreground min-w-0 break-words text-sm font-semibold">{formatPrice(item.price * item.qty)}</span>
          <Button type="button" size="icon" variant="ghost" aria-label={`حذف ${item.name} از سبد خرید`} onClick={() => removeFromCart(item.productId, item.variantId!, true)} className="text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/15 size-11 rounded-full">
            <Trash2 aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
