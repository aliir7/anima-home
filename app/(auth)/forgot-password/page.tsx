import { KeyRound } from "lucide-react";
import AuthHeading from "@/components/shared/Auth/AuthHeading";
import Link from "next/link";
import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { redirect } from "next/navigation";
import ForgotPasswordForm from "./ForgotPasswordForm";

export const metadata: Metadata = { title: "فراموشی رمز عبور" };

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function ForgotPasswordPage() {
  const session = await getCurrentSession();

  // if user logged in redirect to homepage
  if (session) {
    redirect("/");
  }
  return (
    <div>
      <AuthHeading title="بازیابی رمز عبور" description="ایمیل حساب خود را وارد کنید تا لینک بازیابی برای شما ارسال شود." icon={KeyRound} />
      <ForgotPasswordForm />
      <p className="text-muted-foreground mt-6 text-center text-sm leading-7">
         <Link href="/sign-in" className="text-primary inline-flex min-h-11 items-center font-semibold hover:underline underline-offset-4">بازگشت به ورود</Link>
      </p>
    </div>
  );
}

export default ForgotPasswordPage;
