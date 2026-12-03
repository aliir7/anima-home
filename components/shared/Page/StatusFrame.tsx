import type { ReactNode } from "react";
import BrandMark from "@/components/shared/Header/BrandMark";

export default function StatusFrame({ children }: { children: ReactNode }) {
  return (
    <div dir="rtl" className="bg-background text-foreground flex min-h-dvh flex-col items-center justify-center px-5 py-10 md:px-8 md:py-12">
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-8 text-center">
        <div className="flex items-center justify-center gap-3">
          <BrandMark className="text-primary h-11 w-10 shrink-0" />
          <div className="space-y-1">
            <p className="text-xl font-bold">آنیماهوم</p>
            <p lang="en" dir="ltr" className="text-muted-foreground text-[10px] tracking-[0.22em]">ANIMA HOME</p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
