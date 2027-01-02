import Tickets, {
  type TicketPageProps,
} from "@/components/shared/Account/Tickets";
export const metadata = { title: "تیکت‌های من" };
export default function Page({ searchParams }: TicketPageProps) {
  return <Tickets searchParams={searchParams} />;
}
