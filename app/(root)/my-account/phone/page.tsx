import { Metadata } from "next";
import { redirect } from "next/navigation";

import ContactForm from "@/components/shared/Account/ContactForm";
import { getCurrentSession } from "@/lib/auth/authGuard";

export const metadata: Metadata = {
  title: "مدیریت شماره موبایل",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function PhoneSettingsPage() {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/");
  }

  return (
    <section className="space-y-6">
      <h2 className="text-primary text-xl font-semibold dark:text-neutral-100">
        مدیریت شماره موبایل
      </h2>

      <ContactForm
        kind="phone"
        currentPhone={session.user.phoneNumber ?? null}
        phoneVerified={!!session.user.phoneNumberVerified}
      />
    </section>
  );
}

export default PhoneSettingsPage;
