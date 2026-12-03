import Link from "next/link";
import { ArrowRight, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusFrame from "@/components/shared/Page/StatusFrame";
import NotFoundIllustration from "@/components/shared/Page/NotFoundIllustration";

export default function NotFound() {
  return (
    <StatusFrame>
      <NotFoundIllustration />
      <div className="space-y-3">
        <p lang="en" dir="ltr" className="text-ring text-xs font-medium tracking-widest">PAGE NOT FOUND</p>
        <h1 className="text-foreground text-2xl leading-relaxed font-bold md:text-3xl">۴۰۴ — این صفحه پیدا نشد</h1>
        <p className="text-muted-foreground mx-auto max-w-md text-sm leading-8 md:text-base">ممکن است آدرس صفحه تغییر کرده باشد یا دیگر در دسترس نباشد. می‌توانید از صفحه اصلی مسیر خود را ادامه دهید.</p>
      </div>
      <nav aria-label="مسیرهای پیشنهادی" className="flex w-full flex-wrap justify-center gap-3">
        <Button asChild className="min-h-12 rounded-full px-6"><Link href="/"><ArrowRight aria-hidden="true" /> بازگشت به خانه</Link></Button>
        <Button asChild variant="outline" className="min-h-12 rounded-full px-6"><Link href="/projects"><Images aria-hidden="true" /> مشاهده پروژه‌ها</Link></Button>
      </nav>
      <p className="text-muted-foreground text-sm">نیاز به راهنمایی دارید؟ <Link href="/contact" className="text-primary font-medium underline underline-offset-4">تماس با ما</Link></p>
    </StatusFrame>
  );
}
