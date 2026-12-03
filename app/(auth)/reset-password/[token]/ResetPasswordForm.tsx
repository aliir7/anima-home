"use client";

import { Button } from "@/components/ui/button";
import AuthField from "@/components/shared/Auth/AuthField";
import AuthFeedback from "@/components/shared/Auth/AuthFeedback";
import { changePasswordAction } from "@/lib/actions/auth.actions";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";
import { changePasswordSchema } from "@/lib/validations/usersValidations";
import type { ChangePasswordValues } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function ResetPasswordForm({ token }: { token: string }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
  });
  const [success, setSuccess] = useState(false);
  const onSubmit = async (data: ChangePasswordValues) => {
    const result = await changePasswordAction("", token, data.password);
    if (result.success) {
      showSuccessToast("رمز عبور با موفقیت تغییر کرد", "bottom-right");
      setSuccess(true);
    } else if (!result.success && result.error.type === "custom") {
      showErrorToast(result.error?.message || "خطا در تغییر رمز", "bottom-right");
    }
  };

  if (success) return (
    <AuthFeedback title="رمز عبور تغییر کرد" description="اکنون می‌توانید با رمز عبور جدید وارد حساب کاربری خود شوید.">
      <Button asChild className="min-h-12 w-full rounded-full"><Link href="/sign-in">ورود به حساب</Link></Button>
    </AuthFeedback>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isSubmitting} className="space-y-5">
      <AuthField id="password" label="رمز عبور جدید" type="password" dir="ltr" autoComplete="new-password" placeholder="حداقل ۶ کاراکتر" {...register("password")} error={errors.password?.message} disabled={isSubmitting} />
      <AuthField id="confirmPassword" label="تأیید رمز عبور جدید" type="password" dir="ltr" autoComplete="new-password" {...register("confirmPassword")} error={errors.confirmPassword?.message} disabled={isSubmitting} />
      <Button type="submit" className="min-h-12 w-full rounded-full" disabled={isSubmitting}>{isSubmitting ? "در حال ذخیره..." : "ذخیره رمز عبور جدید"}</Button>
    </form>
  );
}
