import { contactEmail } from "@/lib/auth/contact";
import { db } from "@/db";
import { customerOverview } from "@/lib/services/customer-account";
import SettingsForm from "./SettingsForm";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { ChevronLeft, Mail, MapPin, Smartphone } from "lucide-react";
import { redirect } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getUserById } from "@/lib/actions/user.actions";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { getStorageUrl } from "@/lib/utils/urlUtils";
import { ShippingAddress } from "@/types";

function VerifiedBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <Badge className="border-transparent bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
      تایید شده
    </Badge>
  ) : (
    <Badge className="border-transparent bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400">
      تایید نشده
    </Badge>
  );
}

function AccountRow({
  icon: Icon,
  label,
  value,
  badge,
  href,
  actionLabel,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  badge?: React.ReactNode;
  href: string;
  actionLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="bg-secondary text-secondary-foreground flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-xs">{label}</p>
          <div className="flex flex-wrap items-center gap-2">
            <span
              dir="auto"
              className="text-foreground break-all text-sm font-medium"
            >
              {value}
            </span>
            {badge}
          </div>
        </div>
      </div>

      <Link
        href={href}
        className="text-primary hover:bg-accent flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-sm whitespace-nowrap"
      >
        {actionLabel}
        <ChevronLeft className="h-4 w-4" />
      </Link>
    </div>
  );
}

async function UserDetails() {
  const session = await getCurrentSession();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const user = await getUserById();

  if (!user) {
    redirect("/");
  }

  const overview = await customerOverview(db, session.user.id);
  const address = user.address as ShippingAddress | null;

  return (
    <section id="profile" className="space-y-5">
      <h1 className="text-foreground text-2xl font-bold md:text-3xl">حساب کاربری من</h1>
      {/* هدر پروفایل */}
      <div className="bg-hero-surface text-hero-cream flex flex-wrap items-center gap-4 rounded-2xl p-5 md:p-6">
        <Avatar className="h-16 w-16">
          <AvatarImage
            src={getStorageUrl(user.image)}
            alt={user.name || "کاربر"}
          />
          <AvatarFallback className="bg-secondary text-secondary-foreground text-xl">
            {user.name?.charAt(0).toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <h2 className="text-hero-cream truncate text-xl font-bold">
            {user.name ?? "کاربر انیما هوم"}
          </h2>
          <p className="text-hero-cream/80 text-sm">
            {user.role === "admin" ? "مدیر" : "کاربر"}
          </p>
        </div>

        <Link
          href="/my-account/avatar"
          className="text-hero-gold flex min-h-11 items-center text-sm whitespace-nowrap hover:text-hero-cream"
        >
          تغییر عکس
        </Link>
      </div>

      <Link href="/my-account/orders" className="bg-card hover:bg-accent grid grid-cols-3 gap-2 rounded-2xl border p-4 text-center">
        {[
          { title: "کل سفارش‌ها", count: overview.total },
          { title: "پرداخت‌شده و در انتظار تحویل", count: overview.pending },
          { title: "تحویل‌شده", count: overview.delivered },
        ].map(({title,count}) => (
          <div key={title}>
            <strong className="block text-xl">{count.toLocaleString("fa-IR")}</strong>
            <span className="text-muted-foreground text-xs">{title}</span>
          </div>
        ))}
      </Link>

      <details className="bg-card rounded-2xl border px-5 pb-3">
        <summary className="cursor-pointer pt-4 pb-2 font-medium">ویرایش نام و نام خانوادگی</summary>
        <SettingsForm action="name" label="ذخیره نام">
          <label className="block text-sm">نام و نام خانوادگی
            <Input name="name" autoComplete="name" required maxLength={100}
              defaultValue={user.name === "NO_NAME" || user.name === user.phoneNumber ? "" : user.name ?? ""} />
          </label>
        </SettingsForm>
      </details>

      {/* وضعیت اطلاعات حساب */}
      <div className="bg-card border-border divide-y divide-border rounded-2xl border px-4 md:px-6">
        <h2 className="text-foreground py-5 text-lg font-semibold">اطلاعات حساب</h2>
        <AccountRow
          icon={Mail}
          label="ایمیل"
          value={contactEmail(user.email) ?? "ثبت نشده"}
          badge={contactEmail(user.email) && <VerifiedBadge verified={!!user.emailVerified} />}
          href="/my-account/email"
          actionLabel="مدیریت"
        />

        <AccountRow
          icon={Smartphone}
          label="شماره موبایل"
          value={user.phoneNumber ?? "ثبت نشده"}
          badge={<VerifiedBadge verified={!!user.phoneNumberVerified} />}
          href="/my-account/phone"
          actionLabel="مدیریت"
        />

        <AccountRow
          icon={MapPin}
          label="آدرس"
          value={
            address?.city
              ? `${address.city} - ${address.streetAddress}`
              : "ثبت نشده"
          }
          href="/my-account/address"
          actionLabel="مدیریت"
        />
      </div>
    </section>
  );
}

export default UserDetails;
