"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import AuthField from "@/components/shared/Auth/AuthField";
import AuthMethodTabs from "@/components/shared/Auth/AuthMethodTabs";
import { Button } from "@/components/ui/button";
import { signupAction } from "@/lib/actions/auth.actions";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";
import { signupFormSchema } from "@/lib/validations/usersValidations";
import type { SignupFormValues } from "@/types";

export default function SignUpForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const router = useRouter();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema),
    mode: "onTouched",
  });
  const onEmailSubmit = async (data: SignupFormValues) => {
    const result = await signupAction(data);
    if (result.success) {
      showSuccessToast("ثبت‌نام با موفقیت انجام شد", "top-right", "ایمیل فعالسازی برای شما ارسال شد");
      router.push("/sign-in");
    }
    if (!result.success && result.error.type === "custom") {
      showErrorToast(result.error.message, "top-right");
    }
  };

  return (
    <AuthMethodTabs mode="sign-up" callbackUrl={callbackUrl} emailPending={isSubmitting}>
      <form onSubmit={handleSubmit(onEmailSubmit)} noValidate aria-busy={isSubmitting} className="space-y-5">
        <AuthField id="name" label="نام و نام خانوادگی" autoComplete="name" {...register("name")} error={errors.name?.message} disabled={isSubmitting} />
        <AuthField id="email" label="ایمیل" type="email" dir="ltr" autoComplete="email" placeholder="name@example.com" {...register("email")} error={errors.email?.message} disabled={isSubmitting} />
        <AuthField id="password" label="رمز عبور" type="password" dir="ltr" autoComplete="new-password" placeholder="حداقل ۶ کاراکتر" {...register("password")} error={errors.password?.message} disabled={isSubmitting} />
        <AuthField id="confirmPassword" label="تکرار رمز عبور" type="password" dir="ltr" autoComplete="new-password" {...register("confirmPassword")} error={errors.confirmPassword?.message} disabled={isSubmitting} />
        <Button type="submit" disabled={isSubmitting} className="min-h-12 w-full rounded-full">{isSubmitting ? "در حال ارسال..." : "ایجاد حساب کاربری"}</Button>
      </form>
    </AuthMethodTabs>
  );
}
