"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import AuthField from "@/components/shared/Auth/AuthField";
import AuthFeedback from "@/components/shared/Auth/AuthFeedback";
import { sendResetPasswordEmailAction } from "@/lib/actions/auth.actions";
import { showSuccessToast, showErrorToast } from "@/lib/utils/showToastMessage";
import { forgotPasswordSchema } from "@/lib/validations/usersValidations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

export default function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const defaultEmail = searchParams.get("email") || "";
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: defaultEmail },
  });

  const onSubmit = async (data: { email: string }) => {
    const result = await sendResetPasswordEmailAction(data.email);
    if (result.success) {
      showSuccessToast("ایمیل بازیابی ارسال شد ✅", "bottom-right");
      setSent(true);
    } else if (result.error.type === "custom") {
      showErrorToast(result.error.message, "bottom-right");
    }
  };

  if (sent) return (
    <AuthFeedback kind="email" title="ایمیل خود را بررسی کنید" description="لینک بازیابی رمز عبور ارسال شد. پوشه هرزنامه را نیز بررسی کنید.">
      <Button type="button" variant="outline" className="min-h-12 w-full rounded-full" onClick={() => setSent(false)}>بازگشت به فرم بازیابی</Button>
    </AuthFeedback>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isSubmitting} className="space-y-5">
      <AuthField id="email" label="ایمیل حساب کاربری" type="email" dir="ltr" autoComplete="email" placeholder="name@example.com" {...register("email")} error={errors.email?.message} disabled={isSubmitting} />
      <Button type="submit" className="min-h-12 w-full rounded-full" disabled={isSubmitting}>{isSubmitting ? "در حال ارسال..." : "ارسال لینک بازیابی"}</Button>
    </form>
  );
}
