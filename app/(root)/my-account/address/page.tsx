import AddressBook from "@/components/shared/Account/AddressBook";
import { db } from "@/db";
import { addressBook } from "@/lib/services/address-book";
import { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentSession } from "@/lib/auth/authGuard";

export const metadata: Metadata = {
  title: "آدرس",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function AddressSettingsPage() {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/");
  }

  const items = await addressBook(db,session.user.id);

  return (
    <section className="space-y-6">
      <h2 className="text-primary text-xl font-semibold dark:text-neutral-100">
        آدرس
      </h2>

      <AddressBook items={items} />
    </section>
  );
}

export default AddressSettingsPage;
