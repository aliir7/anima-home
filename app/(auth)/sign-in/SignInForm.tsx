"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import AuthField from "@/components/shared/Auth/AuthField";
import AuthMethodTabs from "@/components/shared/Auth/AuthMethodTabs";
import { Button } from "@/components/ui/button";
import { signinWithCredentials } from "@/lib/actions/auth.actions";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";
import { signinSchema } from "@/lib/validations/usersValidations";
import type { SigninValues } from "@/types";

export default function SignInForm({ verified }: { verified?: boolean; callbackUrl?: string }) {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const router = useRouter();

  useEffect(() => {
    if (verified) showSuccessToast("ایمیل شما با موفقیت تأیید شد ✅ اکنون می‌توانید وارد شوید.", "top-right");
  }, [verified]);

  const { register, formState: { errors, isSubmitting }, watch, handleSubmit } = useForm<SigninValues>({
    resolver: zodResolver(signinSchema),
    mode: "onSubmit",
  });
  const emailValue = watch("email");

  const onEmailSubmit = async (data: SigninValues) => {
    const result = await signinWithCredentials(data);
    if (result.success) {
      showSuccessToast("با موفقیت وارد شدید", "top-right");
      router.push(callbackUrl);
      router.refresh();
    }
    if (!result.success && result.error.type === "custom") {
      showErrorToast(result.error.message, "top-right");
    }
  };

  return (
    <AuthMethodTabs mode="sign-in" callbackUrl={callbackUrl} emailPending={isSubmitting}>
      <form onSubmit={handleSubmit(onEmailSubmit)} noValidate aria-busy={isSubmitting} className="space-y-5">
        <AuthField id="email" label="ایمیل" type="email" dir="ltr" autoComplete="username" placeholder="name@example.com" {...register("email")} error={errors.email?.message} disabled={isSubmitting} />
        <AuthField id="password" label="رمز عبور" type="password" dir="ltr" autoComplete="current-password" {...register("password")} error={errors.password?.message} disabled={isSubmitting} />
        <div dir="rtl" className="flex justify-start text-start">
          <Link href={`/forgot-password${emailValue ? `?email=${encodeURIComponent(emailValue)}` : ""}`} className="text-primary inline-flex min-h-11 items-center text-sm hover:underline underline-offset-4">رمز عبور را فراموش کرده‌اید؟</Link>
        </div>
        <Button type="submit" disabled={isSubmitting} className="min-h-12 w-full rounded-full">{isSubmitting ? "در حال ورود..." : "ورود به حساب"}</Button>
      </form>
    </AuthMethodTabs>
  );
}
