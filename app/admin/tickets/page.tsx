import Tickets, {
  type TicketPageProps,
} from "@/components/shared/Account/Tickets";
export const metadata = { title: "تیکت‌های مشتریان" };
export default function Page({ searchParams }: TicketPageProps) {
  return <Tickets staff searchParams={searchParams} />;
}
