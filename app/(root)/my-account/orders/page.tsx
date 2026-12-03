import UserOrdersList from "@/components/shared/Account/UserOrdersList";
import PaginationControls from "@/components/shared/Pagination/PaginationControls";
import { getMyOrders } from "@/lib/actions/order.actions";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { Order } from "@/types";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "سفارش های من",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function UserOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/");
  }

  const { page } = await searchParams;
  const currentPage = Number(page) || 1;

  const { data, totalPages } = await getMyOrders({
    page: currentPage,
    limit: 6,
  });

  const orders = data;

  return (
    <section className="space-y-6">
      <h1 className="text-foreground text-2xl font-bold md:text-3xl">
        سفارش‌های من
      </h1>
      <UserOrdersList orders={orders} />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        basePath="/my-account/orders"
      />
    </section>
  );
}

export default UserOrdersPage;
