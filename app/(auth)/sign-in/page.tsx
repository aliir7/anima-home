import AuthHeading from "@/components/shared/Auth/AuthHeading";
import Link from "next/link";
import { Metadata } from "next";
import SignInForm from "./SignInForm";

import { getCurrentSession } from "@/lib/auth/authGuard";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "ورود",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SignInPageProps = {
  searchParams: Promise<{ callbackUrl?: string; verified?: string }>;
};

async function SignInPage({ searchParams }: SignInPageProps) {
  // get session for redirect user to home page
  const { callbackUrl = "/", verified } = await searchParams;
  const session = await getCurrentSession();

  if (session) {
    redirect(callbackUrl);
  }
  return (
    <div>
      <AuthHeading title="ورود به حساب کاربری" description="با شماره موبایل یا ایمیل خود وارد شوید." />
      <SignInForm verified={verified === "1"} />
      <p className="text-muted-foreground mt-6 text-center text-sm leading-7">
        حساب کاربری ندارید؟ <Link href="/sign-up" className="text-primary inline-flex min-h-11 items-center font-semibold hover:underline underline-offset-4">ثبت‌نام کنید</Link>
      </p>
    </div>
  );
}

export default SignInPage;
