import AddressBook from "@/components/shared/Account/AddressBook";
import { db } from "@/db";
import { addressBook } from "@/lib/services/address-book";
import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { redirect } from "next/navigation";
import CheckoutSteps from "@/components/shared/Shop/Checkout/CheckoutSteps";

export const metadata: Metadata = {
  title: "آدرس ارسال سفارش",
};

async function CheckoutPage() {
  const session = await getCurrentSession();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/sign-in");
  }

  const items = await addressBook(db,session.user.id);

  return (
    <section className="wrapper">
      <CheckoutSteps current={1} />
      <h1 className="mb-6 text-center text-xl font-bold">انتخاب آدرس ارسال</h1>
      <AddressBook items={items} checkout />
    </section>
  );
}

export default CheckoutPage;
