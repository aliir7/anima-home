import { redirect, notFound } from "next/navigation";
import { db } from "@/db";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { customerInvoice } from "@/lib/services/customer-orders";
import { shippingAddressSchema } from "@/lib/validations/orderValidations";
import { PrintInvoice } from "@/components/shared/Account/OrderTools";
import formatPrice from "@/lib/utils/formatPrice";
import styles from "./invoice.module.css";

export const metadata = {
  title: "فاکتور سفارش",
  robots: { index: false, follow: false },
};

export default async function Invoice({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session?.user.id) redirect("/sign-in");
  const order = await customerInvoice(db, session.user.id, (await params).id);
  if (!order) notFound();
  const address = shippingAddressSchema.safeParse(order.shippingAddress);
  return (
    <article
      dir="rtl"
      className={`${styles.invoice} bg-card text-card-foreground space-y-6 rounded-2xl border p-4 md:p-8`}
    >
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold">فاکتور سفارش آنیما هوم</h1>
        <PrintInvoice />
      </header>
      <div className="space-y-2 text-sm">
        <p className="break-all">
          شماره سفارش <bdi>{order.refNumber || order.id}</bdi>
        </p>
        <p>
          تاریخ ثبت{" "}
          {order.createdAt.toLocaleDateString("fa-IR", {
            timeZone: "Asia/Tehran",
          })}
        </p>
        <p>{order.isPaid ? "پرداخت شده" : "پرداخت تأیید نشده است"}</p>
        {address.success && (
          <p className="break-words leading-7">
            گیرنده {address.data.fullName}، {address.data.city}،{" "}
            {address.data.streetAddress}، کد پستی {address.data.postalCode}
          </p>
        )}
      </div>
      <table className="w-full table-fixed text-right text-xs leading-6 md:text-sm">
        <caption className="mb-3 text-right font-semibold">
          اقلام سفارش به تومان
        </caption>
        <thead>
          <tr className="border-b">
            {["شرح کالا", "تعداد", "قیمت واحد", "مبلغ"].map((title, i) => (
              <th key={title} scope="col" className={i === 1 ? "w-12" : ""}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr className="border-b [overflow-wrap:anywhere]" key={item.id}>
              <th scope="row" className="py-3 font-medium">
                {item.name}
              </th>
              <td>{item.qty.toLocaleString("fa-IR")}</td>
              <td>{item.price.toLocaleString("fa-IR")}</td>
              <td>{(item.price * item.qty).toLocaleString("fa-IR")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ms-auto max-w-sm space-y-2 text-sm">
        {[
          { label: "جمع کالاها", amount: order.itemsPrice },
          { label: "مالیات", amount: order.taxPrice },
          { label: "تخفیف", amount: order.discountAmount },
          { label: "مبلغ نهایی", amount: order.totalPrice },
        ].map(({ label, amount }) => (
          <div
            key={label}
            className="flex flex-wrap justify-between gap-2 last:border-t last:pt-3 last:font-bold"
          >
            <dt>{label}</dt>
            <dd>{formatPrice(amount)}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
