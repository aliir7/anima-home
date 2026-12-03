"use client";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationNext,
} from "@/components/ui/pagination";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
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

  const crawlable = basePath === "/projects" && !onPageChange;

  // تابع ایجاد URL جدید با حفظ سایر پارامترها (مثل query)
  const createPageUrl = useCallback(
    (pageNumber: number) => {
      if (crawlable) return projectListPath(pageNumber, searchParams.get("category") ?? "");
      const params = new URLSearchParams(searchParams.toString());
      params.set(urlParamName, pageNumber.toString());
      return `${basePath || "?"}?${params.toString()}`;
    },
    [searchParams, basePath, urlParamName, crawlable],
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

  return (
    <Pagination className="mt-8 flex justify-center">
      <PaginationContent className="flex-wrap gap-1 md:gap-2">
        {/* دکمه قبلی */}
        <PaginationItem>
          <PaginationPrevious
            href={crawlable && page > 1 ? createPageUrl(page - 1) : undefined}
            aria-disabled={page === 1}
            onClick={crawlable ? undefined : () => handlePageChange(page - 1)}
            className={`${
              page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"
            } rounded-full`}
          />
        </PaginationItem>

        {/* صفحه اول */}
        {start > 1 && (
          <>
            <PaginationItem>
              <PaginationLink
                href={crawlable ? createPageUrl(1) : undefined}
                onClick={crawlable ? undefined : () => handlePageChange(1)}
                className="cursor-pointer rounded-full"
              >
                1
              </PaginationLink>
            </PaginationItem>
            {start > 2 && (
              <PaginationItem className="opacity-70">...</PaginationItem>
            )}
          </>
        )}

        {/* صفحات میانی */}
        {visiblePages.map((p) => {
          const isActive = p === page;
          return (
            <PaginationItem key={p}>
              <PaginationLink
                isActive={isActive}
                href={crawlable ? createPageUrl(p) : undefined}
                onClick={crawlable ? undefined : () => handlePageChange(p)}
                className={`cursor-pointer rounded-full transition-colors ${
                  isActive
                    ? "bg-primary hover:bg-primary/90 text-primary-foreground hover:text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                {p}
              </PaginationLink>
            </PaginationItem>
          );
        })}

        {/* صفحه آخر */}
        {end < totalPages && (
          <>
            {end < totalPages - 1 && (
              <PaginationItem className="opacity-70">...</PaginationItem>
            )}
            <PaginationItem>
              <PaginationLink
                href={crawlable ? createPageUrl(totalPages) : undefined}
                onClick={crawlable ? undefined : () => handlePageChange(totalPages)}
                className="cursor-pointer rounded-full"
              >
                {totalPages}
              </PaginationLink>
            </PaginationItem>
          </>
        )}

        {/* دکمه بعدی */}
        <PaginationItem>
          <PaginationNext
            href={crawlable && page < totalPages ? createPageUrl(page + 1) : undefined}
            aria-disabled={page === totalPages}
            onClick={crawlable ? undefined : () => handlePageChange(page + 1)}
            className={`${
              page === totalPages
                ? "pointer-events-none opacity-50"
                : "cursor-pointer"
            } rounded-full`}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export default PaginationControls;
