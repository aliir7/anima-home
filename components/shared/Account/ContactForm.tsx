"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { linkContactAction } from "@/lib/actions/contact.actions";

type Props = {
  kind: "email" | "phone";
  currentPhone: string | null;
  phoneVerified: boolean;
};

const errors = {
  invalid:
    "اطلاعات یا کد معتبر نیست. اگر دو دقیقه گذشته یا پنج بار تلاش کرده‌اید، از ابتدا شروع کنید.",
  unavailable:
    "این راه ارتباطی قابل اتصال نیست. برای حساب‌های جداگانه ادغام انجام نمی‌شود.",
  limited: "حداکثر سه درخواست در ده دقیقه مجاز است. کمی صبر کنید.",
  failed: "درخواست انجام نشد. ورود به حساب را بررسی کنید و دوباره تلاش کنید.",
};

function digits(text: string) {
  return text.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15));
}

export default function ContactForm({
  kind,
  currentPhone,
  phoneVerified,
}: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [step, setStep] = useState<"start" | "owner" | "destination">("start");
  const [target, setTarget] = useState("");
  const [message, setMessage] = useState("");
  const email = kind === "email";
  const label = email ? "ایمیل" : "شماره موبایل";
  const via = currentPhone && phoneVerified ? "موبایل فعلی" : "ایمیل تأییدشده";
  const title =
    !email && currentPhone && phoneVerified
      ? "تغییر شماره موبایل"
      : "افزودن " + label;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") || "");
    if (password !== String(data.get("confirm") || "")) {
      setMessage("تکرار رمز با رمز عبور یکسان نیست.");
      return;
    }
    setMessage("");
    start(async () => {
      try {
        const result = await linkContactAction({
          kind,
          step,
          target: email ? target : digits(target),
          ...(step !== "start" && { code: digits(String(data.get("code"))) }),
          ...(password && { password }),
        });
        if (result === "done") {
          setStep("start");
          setTarget("");
          setMessage(label + " تأیید و به همین حساب متصل شد.");
          router.refresh();
        } else if (result === "owner" || result === "destination") {
          setStep(result);
        } else setMessage(errors[result]);
      } catch {
        setMessage(errors.failed);
      }
    });
  }

  return (
    <form
      dir="rtl"
      onSubmit={submit}
      className="bg-card text-card-foreground space-y-5 rounded-2xl border p-4 md:p-6"
    >
      <h3 className="font-semibold">{title}</h3>
      {currentPhone && (
        <p className="text-sm">
          شماره فعلی <bdi>{currentPhone}</bdi>
        </p>
      )}
      <p role="status" className="text-muted-foreground text-sm leading-7">
        {step === "start"
          ? `ابتدا هویت شما با کد ارسالی به ${via} بررسی می‌شود. سپس کد دوم به ${label} جدید ارسال می‌شود.`
          : `کد شش‌رقمی ارسال‌شده به ${step === "owner" ? via : label + " جدید"} را وارد کنید. اعتبار کد دو دقیقه است.`}
      </p>
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        <label className="block space-y-2">
          <span>{label} جدید</span>
          <Input
            dir="ltr"
            required
            maxLength={email ? 254 : 11}
            type={email ? "email" : "tel"}
            autoComplete={email ? "email" : "tel"}
            readOnly={step !== "start"}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
        </label>
        {step !== "start" && (
          <label key={step} className="block space-y-2">
            <span>{step === "owner" ? "کد تأیید هویت" : "کد تأیید مقصد"}</span>
            <Input
              name="code"
              autoFocus
              dir="ltr"
              autoComplete="one-time-code"
              inputMode="numeric"
              required
              minLength={6}
              maxLength={6}
            />
          </label>
        )}
        {step === "destination" && email && (
          <>
            <p className="text-muted-foreground text-sm">
              برای ورود با ایمیل می‌توانید همین‌جا رمز ۸ تا ۵۰ کاراکتری بسازید
              یا بعداً از بازیابی رمز استفاده کنید.
            </p>
            <label className="block">
              رمز جدید (اختیاری)
              <Input
                name="password"
                dir="ltr"
                type="password"
                minLength={8}
                maxLength={50}
                autoComplete="new-password"
              />
            </label>
            <label className="block">
              تکرار رمز
              <Input
                name="confirm"
                dir="ltr"
                type="password"
                maxLength={50}
                autoComplete="new-password"
              />
            </label>
          </>
        )}
        <div className="flex flex-wrap gap-3">
          <Button className="min-h-11" type="submit">
            {pending
              ? "در حال بررسی…"
              : step === "start"
                ? "ارسال کد تأیید هویت"
                : step === "owner"
                  ? "تأیید و ارسال کد دوم"
                  : "تأیید و ثبت"}
          </Button>
          {step !== "start" && (
            <Button
              className="min-h-11"
              variant="outline"
              type="button"
              onClick={() => {
                setStep("start");
                setMessage("");
              }}
            >
              شروع دوباره
            </Button>
          )}
        </div>
      </fieldset>
      <p role="alert" className="text-sm">
        {message}
      </p>
    </form>
  );
}
