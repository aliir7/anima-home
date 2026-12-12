"use client";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/utils";
import Link from "next/link";
import { projectListPath } from "@/lib/utils/projectSeo";

type PaginationControlsProps = {
  totalPages: number;
  currentPage: number; // نام پراپ را با صفحه‌ی والد هماهنگ کنید (معمولاً page است)
  onPageChange?: (page: number) => void;
  basePath?: string;
  urlParamName?: string; // امکان تغییر نام پارامتر در URL (پیش‌فرض page)
};

function PaginationControls({
  totalPages,
  currentPage,
  onPageChange,
  basePath,
  urlParamName = "page",
}: PaginationControlsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // محاسبه شماره صفحه فعلی (در صورتی که currentPage پاس داده نشود، از URL می‌خواند)
  const page = currentPage || Number(searchParams.get(urlParamName)) || 1;

  const isCategoryLanding = basePath?.startsWith("/projects/category/") ?? false;
  const crawlable = (["/projects", "/shop", "/materials"].includes(basePath ?? "") || isCategoryLanding) && !onPageChange;

  // تابع ایجاد URL جدید با حفظ سایر پارامترها (مثل query)
  const createPageUrl = useCallback(
    (pageNumber: number) => {
      if (basePath === "/projects" && crawlable) return projectListPath(pageNumber, searchParams.get("category") ?? "");
      const params = new URLSearchParams(isCategoryLanding ? "" : searchParams.toString());
      if (crawlable && pageNumber === 1) params.delete(urlParamName);
      else params.set(urlParamName, pageNumber.toString());
      const query = params.toString();
      return query ? `${basePath || ""}?${query}` : (basePath || "?");
    },
    [searchParams, basePath, urlParamName, crawlable, isCategoryLanding],
  );

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;

    // اگر متد دستی پاس داده شده (برای حالت کلاینت کامل)
    if (onPageChange) {
      onPageChange(newPage);
      return;
    }

    // اگر مسیر پایه وجود دارد (برای حالت سرور و مسیریابی)
    if (basePath) {
      router.push(createPageUrl(newPage));
    }
  };

  if (totalPages <= 1) return null;

  // منطق نمایش صفحات (بدون تغییر)
  const MAX_VISIBLE = 5;
  let start = Math.max(1, page - 2);
  let end = Math.min(totalPages, start + MAX_VISIBLE - 1);

  if (end - start < MAX_VISIBLE - 1) {
    start = Math.max(1, end - MAX_VISIBLE + 1);
  }

  const visiblePages = Array.from(
    { length: end - start + 1 },
    (_, i) => start + i,
  );

  const pageItems: (number | "start-gap" | "end-gap")[] = [
    ...(start > 1 ? [1] : []),
    ...(start > 2 ? ["start-gap" as const] : []),
    ...visiblePages,
    ...(end < totalPages - 1 ? ["end-gap" as const] : []),
    ...(end < totalPages ? [totalPages] : []),
  ];

  const control = (target: number, label: string, children: ReactNode, disabled = false, active = false) => (
    <PageControl
      href={crawlable && !disabled ? createPageUrl(target) : undefined}
      onClick={crawlable ? undefined : () => handlePageChange(target)}
      label={label}
      disabled={disabled}
      active={active}
    >
      {children}
    </PageControl>
  );

  return (
    <Pagination aria-label="صفحه‌بندی" dir="rtl" className="mt-4 flex flex-col items-center gap-3 md:mt-6">
      <PaginationContent className="w-full flex-wrap justify-center gap-1 md:gap-2">
        <PaginationItem>
          {control(page - 1, "صفحه قبلی", <><ChevronRight aria-hidden="true" className="size-4" /><span className="hidden md:inline">قبلی</span></>, page === 1)}
        </PaginationItem>
        {pageItems.map((item) => (
          <PaginationItem key={item}>
            {typeof item === "number" ? (
              control(item, `صفحه ${item.toLocaleString("fa-IR")}`, item.toLocaleString("fa-IR"), false, item === page)
            ) : (
              <PaginationEllipsis className="text-muted-foreground size-7" />
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          {control(page + 1, "صفحه بعدی", <><span className="hidden md:inline">بعدی</span><ChevronLeft aria-hidden="true" className="size-4" /></>, page === totalPages)}
        </PaginationItem>
      </PaginationContent>
      <p className="text-muted-foreground text-xs">صفحه {page.toLocaleString("fa-IR")} از {totalPages.toLocaleString("fa-IR")}</p>
    </Pagination>
  );
}

function PageControl({ href, onClick, label, active, disabled, children }: {
  href?: string;
  onClick?: () => void;
  label: string;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  const className = cn(
    "min-h-11 min-w-11 rounded-full border border-border px-3 tabular-nums shadow-none motion-safe:transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground dark:hover:bg-primary/90"
      : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent",
  );
  return href ? (
    <Button asChild variant="ghost" className={className}>
      <Link href={href} aria-label={label} aria-current={active ? "page" : undefined}>{children}</Link>
    </Button>
  ) : (
    <Button type="button" variant="ghost" className={className} aria-label={label} aria-current={active ? "page" : undefined} disabled={disabled} onClick={onClick}>
      {children}
    </Button>
  );
}

export default PaginationControls;
