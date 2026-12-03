import AuthHeading from "@/components/shared/Auth/AuthHeading";
import { Metadata } from "next";
import SignUpForm from "./SignUpForm";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "ثبت‌ نام ",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SignUpPageProps = {
  searchParams: Promise<{ callbackUrl: string }>;
};

async function SignUpPage({ searchParams }: SignUpPageProps) {
  // get session for redirect user to home page
  const { callbackUrl } = await searchParams;
  const session = await getCurrentSession();

  if (session) {
    redirect(callbackUrl || "/");
  }
  return (
    <div>
      <AuthHeading title="ایجاد حساب کاربری" description="به آنیماهوم خوش آمدید. روش ثبت‌نام خود را انتخاب کنید." />
      <SignUpForm />
      <p className="text-muted-foreground mt-6 text-center text-sm leading-7">
        قبلاً حساب کاربری دارید؟ <Link href="/sign-in" className="text-primary inline-flex min-h-11 items-center font-semibold hover:underline underline-offset-4">وارد شوید</Link>
      </p>
    </div>
  );
}

export default SignUpPage;
