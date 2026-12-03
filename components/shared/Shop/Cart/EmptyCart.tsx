import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import EmptyState from "@/components/shared/Page/EmptyState";

export default function EmptyCart() {
  return (
    <EmptyState icon={ShoppingBag} title="سبد خرید شما خالی است" description="برای مشاهده و انتخاب محصولات به فروشگاه برگردید.">
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <Button asChild className="min-h-12 rounded-full px-6"><Link href="/shop">مشاهده فروشگاه</Link></Button>
        <Button asChild variant="outline" className="min-h-12 rounded-full px-6"><Link href="/projects">مشاهده پروژه‌ها</Link></Button>
      </div>
    </EmptyState>
  );
}
