import BrandMark from "@/components/shared/Header/BrandMark";
import styles from "./BrandLoader.module.css";

export default function BrandLoader() {
  return (
    <div dir="rtl" role="status" aria-live="polite" className="bg-background text-foreground flex min-h-dvh flex-col items-center justify-center gap-5 px-5 py-10 text-center">
      <div className="flex size-28 items-center justify-center">
        <BrandMark className={`text-primary size-24 ${styles.breathing}`} />
      </div>
      <div className="space-y-2">
        <p className="text-foreground text-2xl font-bold">آنیماهوم</p>
        <p lang="en" dir="ltr" className="text-muted-foreground text-xs tracking-[0.25em]">ANIMA HOME</p>
      </div>
      <p className="text-muted-foreground text-sm leading-7">در حال بارگذاری...</p>
    </div>
  );
}
