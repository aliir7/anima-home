import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { contactEmail } from "@/lib/auth/contact";
import { customerAccess } from "@/lib/services/customer-account";
import SettingsForm from "@/components/shared/Account/SettingsForm";
import { Input } from "@/components/ui/input";

export const metadata = { title: "امنیت و نشست‌ها" };

export default async function SecurityPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");
  const { hasPassword, devices } = await customerAccess(db, session.user.id);
  const canSetup =
    session.user.emailVerified && contactEmail(session.user.email);
  return (
    <>
      <h1 className="text-2xl font-bold">امنیت و نشست‌ها</h1>
      <section className="bg-card space-y-4 rounded-2xl border p-5">
        <h2 className="font-semibold">رمز عبور</h2>
        {hasPassword ? (
          <>
            <p className="text-muted-foreground text-sm">
              با تغییر رمز، از همه دستگاه‌های دیگر خارج می‌شوید.
            </p>
            <SettingsForm action="password" label="تغییر رمز عبور">
              <label className="block">
                رمز فعلی
                <Input
                  type="password"
                  dir="ltr"
                  required
                  name="currentPassword"
                  autoComplete="current-password"
                  maxLength={50}
                />
              </label>
              <label className="block">
                رمز جدید (۸ تا ۵۰ کاراکتر)
                <Input
                  type="password"
                  dir="ltr"
                  required
                  name="newPassword"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={50}
                />
              </label>
              <label className="block">
                تکرار رمز جدید
                <Input
                  type="password"
                  dir="ltr"
                  required
                  name="confirm"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={50}
                />
              </label>
            </SettingsForm>
          </>
        ) : canSetup ? (
          <SettingsForm action="setup" label="دریافت لینک تعریف رمز" />
        ) : (
          <Link className="block py-3 underline" href="/my-account/email">
            برای تعریف رمز، ایمیل خود را اضافه و تأیید کنید
          </Link>
        )}
      </section>
      <section className="bg-card rounded-2xl border p-5">
        <h2 className="font-semibold">نشست‌های فعال</h2>
        <ul className="divide-y">
          {devices.map((device) => {
            const current = device.id === session.session.id;
            const agent = device.agent ?? "";
            const browser =
              agent.match(/(Edg|Firefox|SamsungBrowser|OPR)\//)?.[1] ??
              agent.match(/(Chrome|Safari)\//)?.[1] ??
              "مرورگر ناشناس";
            const platform = agent.match(
              /Android|iPhone|iPad|Windows|Macintosh|Linux/,
            )?.[0];
            return (
              <li
                key={device.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <bdi>{[browser, platform].filter(Boolean).join(" · ")}</bdi>
                  <p className="text-muted-foreground text-xs">
                    ورود در{" "}
                    {device.createdAt.toLocaleString("fa-IR", {
                      timeZone: "Asia/Tehran",
                    })}
                  </p>
                </div>
                {current ? (
                  <span className="text-sm font-semibold">نشست فعلی</span>
                ) : (
                  <SettingsForm action="revoke" label="خروج از این نشست">
                    <input type="hidden" name="device" value={device.id} />
                  </SettingsForm>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
