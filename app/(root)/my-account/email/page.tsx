import { contactEmail } from "@/lib/auth/contact";
import { Metadata } from "next";
import { redirect } from "next/navigation";

import ContactForm from "@/components/shared/Account/ContactForm";
import ChangeEmailForm from "@/components/shared/Account/ChangeEmailForm";
import { getCurrentSession } from "@/lib/auth/authGuard";

export const metadata: Metadata = {
  title: "مدیریت ایمیل",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function EmailSettingsPage() {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/");
  }

  const email = contactEmail(session.user.email);
  return (
    <section className="space-y-6">
      <h2 className="text-primary text-xl font-semibold dark:text-neutral-100">
        مدیریت ایمیل
      </h2>

      {email ? (
        <ChangeEmailForm
          currentEmail={email}
          emailVerified={session.user.emailVerified}
        />
      ) : (
        <ContactForm
          kind="email"
          currentPhone={session.user.phoneNumber ?? null}
          phoneVerified={!!session.user.phoneNumberVerified}
        />
      )}
    </section>
  );
}

export default EmailSettingsPage;
