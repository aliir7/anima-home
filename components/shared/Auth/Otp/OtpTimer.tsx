"use client";

import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

type Props = {
  timer: number;
  isPending: boolean;
  formatTime: (time: number) => string;
  onResend: () => void;
};

export default function OtpTimer({
  timer,
  isPending,
  formatTime,
  onResend,
}: Props) {
  if (timer > 0) {
    return (
      <div className="text-muted-foreground flex min-h-11 flex-wrap items-center justify-center gap-x-2 text-sm">
        <span>تا ارسال مجدد کد</span>
        <bdi dir="ltr" className="text-primary min-w-[4ch] text-center font-semibold tabular-nums">
          {formatTime(timer)}
        </bdi>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isPending}
        onClick={onResend}
        className="text-primary hover:text-primary min-h-11 gap-2 rounded-full"
      >
        <RotateCcw aria-hidden="true" className="size-4" />
        ارسال مجدد کد
      </Button>
    </div>
  );
}
