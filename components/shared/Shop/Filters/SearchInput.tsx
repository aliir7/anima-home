"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";

type SearchInputProps = {
  initialValue: string | null;
  onSearch: (value: string | null) => void;
  placeholder?: string;
};

export default function SearchInput({
  initialValue,
  onSearch,
  placeholder = "جستجوی محصول...",
}: SearchInputProps) {
  const [value, setValue] = useState(initialValue ?? "");
  const debouncedValue = useDebounce(value, 400);

  // فقط وقتی مقدار debounce-شده تغییر کرد navigation انجام بده
  useEffect(() => {
    const trimmed = debouncedValue.trim();
    // Initial hydration and URL-driven input sync are not user searches.
    // Avoid a redundant router.push that would also drop ?page=...
    if (trimmed === (initialValue ?? "").trim()) return;
    onSearch(trimmed.length > 0 ? trimmed : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  // اگر مقدار اولیه از URL (مثلاً بعد از رفرش) تغییر کرد، input را هم‌سو کن
  useEffect(() => {
    setValue(initialValue ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValue]);

  return (
    <div className="relative w-full min-w-0 md:max-w-xs">
      <Search className="text-muted-foreground pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2" />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="جستجوی محصول"
        className="min-h-11 rounded-full px-10"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue("")}
          className="text-muted-foreground hover:text-foreground absolute top-1/2 end-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-full"
          aria-label="پاک کردن جستجو"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
