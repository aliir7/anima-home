import { LockKeyhole } from "lucide-react";
import AuthHeading from "@/components/shared/Auth/AuthHeading";
import Link from "next/link";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/authGuard";
import ResetPasswordForm from "./ResetPasswordForm";

export const metadata: Metadata = {
  title: "تغییر رمز عبور",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ResetPasswordPageProps = {
  params: Promise<{ token: string }>;
};

async function ResetPasswordPage({ params }: ResetPasswordPageProps) {
  // اگر کاربر از قبل وارد شده، نیازی به این صفحه ندارد
  const session = await getCurrentSession();
  if (session) {
    redirect("/");
  }

  const { token } = await params;

  // توجه: برخلاف قبل، اینجا دیگر توکن را از قبل اعتبارسنجی نمی‌کنیم.
  // خود auth.api.resetPassword (که در changePasswordAction فراخوانی
  // می‌شود) توکن را هنگام ارسال فرم بررسی می‌کند و در صورت نامعتبر/
  // منقضی بودن، پیام خطای مناسب را نشان می‌دهد.
  return (
    <div>
      <AuthHeading title="رمز عبور جدید" description="رمز عبور جدیدی برای حساب خود انتخاب کنید." icon={LockKeyhole} />
      <ResetPasswordForm token={token} />
      <p className="text-muted-foreground mt-6 text-center text-sm leading-7">
         <Link href="/sign-in" className="text-primary inline-flex min-h-11 items-center font-semibold hover:underline underline-offset-4">بازگشت به ورود</Link>
      </p>
    </div>
  );
}

export default ResetPasswordPage;
