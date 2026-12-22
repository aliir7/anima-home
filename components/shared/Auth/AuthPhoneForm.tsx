"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useWebOtp } from "@/hooks/useWebOtp";
import { sendOtpAction, signinWithOtpAction } from "@/lib/actions/sms.actions";
import { mobileSchema, otpSchema } from "@/lib/validations/smsValidations";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";
import AuthField from "./AuthField";
import OtpTimer from "./Otp/OtpTimer";

const asciiDigits = (value: string) => value.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660)));
const normalizeCode = (value: string) => asciiDigits(value).replace(/[^0-9]/g, "").slice(0, 6);
const formatTime = (time: number) => `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;

export default function AuthPhoneForm({ mode, callbackUrl, active, onBusyChange }: {
  mode: "sign-in" | "sign-up";
  callbackUrl: string;
  active: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const id = useId();
  const router = useRouter();
  const { start, cancel } = useWebOtp();
  const [step, setStep] = useState<"mobile" | "code">("mobile");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<"send" | "verify" | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [timer, setTimer] = useState(0);
  const busy = useRef(false);

  useEffect(() => {
    if (!active) cancel();
  }, [active, cancel]);

  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setTimer(remaining);
      if (remaining === 0) {
        cancel();
        clearInterval(interval);
      }
    };
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [deadline, cancel]);

  const begin = (kind: "send" | "verify") => {
    if (busy.current) return false;
    busy.current = true;
    setPending(kind);
    onBusyChange(true);
    setError("");
    return true;
  };

  const end = () => {
    busy.current = false;
    setPending(null);
    onBusyChange(false);
  };

  const verify = async (value: string, phone = mobile) => {
    if (busy.current) return;
    const parsed = otpSchema.safeParse({ mobile: phone, code: value });
    if (!/^\d{6}$/.test(value) || !parsed.success) {
      setError("کد تأیید باید ۶ رقم باشد.");
      return;
    }
    cancel();
    if (!begin("verify")) return;
    try {
      const result = await signinWithOtpAction(parsed.data);
      if (result.success) {
        showSuccessToast(mode === "sign-up" ? "خوش آمدید! ثبت‌نام شما انجام شد." : "با موفقیت وارد شدید", "top-right");
        router.push(callbackUrl);
        router.refresh();
      } else {
        const message = result.error?.message || "کد اشتباه است";
        setError(message);
        showErrorToast(message, "top-right");
      }
    } catch {
      setError("بررسی کد انجام نشد. دوباره تلاش کنید.");
    } finally {
      end();
    }
  };

  const send = async () => {
    if (busy.current) return;
    const parsed = mobileSchema.safeParse({ mobile });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "شماره موبایل معتبر نیست.");
      return;
    }
    if (!begin("send")) return;
    setCode("");
    // Start listening before the SMS action to handle fast delivery.
    const request = start();
    let sent = false;
    try {
      const result = await sendOtpAction(parsed.data.mobile);
      if (result.success) {
        sent = true;
        showSuccessToast("کد تأیید ارسال شد", "top-right");
        setStep("code");
        setDeadline(Date.now() + 120_000);
        setTimer(120);
      } else {
        const message = result.message || "خطا در ارسال پیامک";
        setError(message);
        showErrorToast(message, "top-right");
      }
    } catch {
      setError("ارسال پیامک انجام نشد. دوباره تلاش کنید.");
    } finally {
      if (!sent) cancel();
      end();
    }
    if (sent && request) {
      void request.promise.then((value) => {
        if (!value || !request.isCurrent() || busy.current) return;
        cancel();
        setCode(value);
        setError("");
        if (mode === "sign-in") void verify(value, parsed.data.mobile);
      });
    }
  };

  const changeCode = (value: string) => {
    const next = normalizeCode(value);
    if (next === code) return;
    setCode(next);
    setError("");
    if (next.length === 6) {
      cancel();
      if (mode === "sign-in") void verify(next);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === "mobile") void send();
    else void verify(code);
  };

  const edit = () => {
    cancel();
    setStep("mobile");
    setCode("");
    setError("");
  };

  return (
    <form onSubmit={submit} noValidate aria-busy={Boolean(pending)} className="space-y-5 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {step === "mobile" ? (
        <>
          <p className="text-muted-foreground text-sm leading-7">شماره موبایل خود را وارد کنید تا کد تأیید برای شما پیامک شود.</p>
          <AuthField id={`${id}-mobile`} label="شماره موبایل" type="tel" dir="ltr" inputMode="tel" autoComplete="tel-national" placeholder="09123456789" value={mobile} required disabled={Boolean(pending)} error={error || undefined} onChange={(event) => {
            setMobile(asciiDigits(event.target.value).replace(/\s/g, ""));
            setError("");
          }} />
          <Button type="submit" disabled={Boolean(pending)} className="min-h-12 w-full rounded-full">{pending === "send" ? "در حال ارسال..." : "دریافت کد تأیید"}</Button>
        </>
      ) : (
        <>
          <div className="space-y-1 text-center">
            <h2 className="text-foreground text-lg leading-8 font-semibold">کد تأیید را وارد کنید</h2>
            <p className="text-muted-foreground text-sm leading-7">کد شش‌رقمی به شماره زیر پیامک شد.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-2">
              <bdi dir="ltr" className="text-foreground font-semibold tabular-nums">{mobile}</bdi>
              <Button
                type="button"
                variant="ghost"
                disabled={Boolean(pending)}
                onClick={edit}
                aria-label="ویرایش شماره موبایل"
                className="text-primary min-h-11 rounded-full px-3 text-xs"
              >
                <Pencil aria-hidden="true" className="size-3.5" />
                ویرایش
              </Button>
            </div>
          </div>
          <div className="space-y-3">
            <Label htmlFor={`${id}-code`} className="block text-center">کد تأیید</Label>
            <div dir="ltr" className="flex min-w-0 justify-center">
              <InputOTP
                id={`${id}-code`}
                name="code"
                maxLength={6}
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="^[0-9۰-۹٠-٩]*$"
                pasteTransformer={normalizeCode}
                autoFocus={active}
                disabled={Boolean(pending)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-code-error` : undefined}
                value={code}
                onChange={changeCode}
                containerClassName="w-full max-w-[328px] justify-center"
              >
                <InputOTPGroup className="grid w-full grid-cols-6 gap-1.5 sm:gap-2">
                  {Array.from({ length: 6 }, (_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      aria-hidden="true"
                      className={[
                        "h-14 w-full min-w-0 rounded-xl border text-xl font-semibold tabular-nums shadow-none transition-colors duration-150 motion-reduce:transition-none first:rounded-l-xl last:rounded-r-xl",
                        code[index]
                          ? "bg-secondary text-secondary-foreground dark:bg-secondary"
                          : "bg-card text-foreground dark:bg-card",
                        "data-[active=true]:bg-accent data-[active=true]:ring-2 dark:data-[active=true]:bg-accent",
                        error
                          ? "border-destructive data-[active=true]:border-destructive data-[active=true]:ring-destructive/30"
                          : "border-input data-[active=true]:border-ring data-[active=true]:ring-ring/40",
                      ].join(" ")}
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            {error && <p id={`${id}-code-error`} role="alert" className="text-destructive text-center text-xs leading-6">{error}</p>}
          </div>
          <OtpTimer timer={timer} formatTime={formatTime} isPending={Boolean(pending)} onResend={send} />
          <Button type="submit" disabled={Boolean(pending) || code.length !== 6} className="min-h-12 w-full rounded-full">
            {pending === "verify" ? "در حال بررسی..." : mode === "sign-in" ? "تأیید و ورود" : "ثبت‌نام و ورود"}
          </Button>
        </>
      )}
    </form>
  );
}
