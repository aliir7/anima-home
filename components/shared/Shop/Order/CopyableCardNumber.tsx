"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";

interface CopyableCardNumberProps {
  cardNumber: string; // شماره کارت با ارقام فارسی یا انگلیسی برای نمایش
  rawValue: string; // شماره کارت خالص (بدون فاصله و انگلیسی) برای کپی شدن
  className?: string;
}

export default function CopyableCardNumber({
  cardNumber,
  rawValue,
  className,
}: CopyableCardNumberProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawValue);
      setCopied(true);
      showSuccessToast("شماره کارت کپی شد", "top-center");
      setTimeout(() => setCopied(false), 2000); // بعد از ۲ ثانیه وضعیت را برگردان
    } catch (err) {
      console.error("Failed to copy!", err);
      showErrorToast("خطا در کپی رخ داد", "top-center");
    }
  };

  return (
    <div
      className={cn(
        "bg-card border-border flex flex-wrap items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={handleCopy}
        className="text-primary hover:bg-accent size-11 shrink-0"
        title="کپی شماره کارت"
        aria-label="کپی شماره کارت"
      >
        {copied ? (
          <Check className="size-4 text-green-700 dark:text-green-300" />
        ) : (
          <Copy className="size-4" />
        )}
      </Button>
      <span dir="ltr" className="text-foreground break-words text-sm font-bold tabular-nums md:text-lg">
        {rawValue.replace(/\s/g, "").match(/.{1,4}/g)?.join(" ") || cardNumber}
      </span>
    </div>
  );
}
