"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/utils";

type Props = ComponentProps<typeof Input> & {
  id: string;
  label: string;
  error?: string;
};

export default function AuthField({ id, label, error, className, type, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";

  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id} className="text-foreground text-sm font-medium">{label}</Label>
      <div dir={props.dir} className="relative">
        <Input
          {...props}
          id={id}
          type={password && visible ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn("bg-card min-h-12 rounded-xl px-4 text-base shadow-none md:text-base", password && "pe-12", className)}
        />
        {password && (
          <button type="button" aria-label={visible ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"} aria-controls={id} aria-pressed={visible} disabled={props.disabled} onClick={() => setVisible((v) => !v)} className="text-muted-foreground hover:text-foreground focus-visible:outline-ring absolute inset-e-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg focus-visible:outline-2 disabled:opacity-50">
            {visible ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="text-destructive text-xs leading-6">{error}</p>}
    </div>
  );
}
