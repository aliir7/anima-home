import { getSiteSettings } from "@/lib/actions/settings.actions";
import { footerRoutes, publicRoutes } from "@/lib/constants";
import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import BrandMark from "../Header/BrandMark";
import EnamadTrust from "./EnamadTrust";
import SocialLinks from "./SocialLinks";

const headingClass = "mb-4 text-base font-semibold text-hero-gold";
const linkClass =
  "rounded-sm text-hero-cream/90 motion-safe:transition-colors hover:text-hero-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-gold";

export default async function Footer() {
  const settings = await getSiteSettings();
  const phones = Array.from(
    new Set(
      [settings.phonePrimary, settings.phoneSecondary]
        .map((phone) => phone?.trim())
        .filter((phone): phone is string => Boolean(phone)),
    ),
  );
  const email = settings.email?.trim();

  return (
    <footer
      dir="rtl"
      className="bg-hero-surface text-hero-cream mt-12 border-t border-hero-cream/15 md:mt-16"
    >
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-6 md:px-6 md:pt-14 lg:px-8">
        <div className="grid grid-cols-2 items-start gap-x-5 gap-y-9 md:gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_auto] lg:gap-8">
          <div className="col-span-2 min-w-0 text-center md:col-span-1 md:text-start">
            <Link
              href={publicRoutes.home.href}
              aria-label="آنیماهوم ANIMA HOME، صفحه اصلی"
              className="inline-flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-gold"
            >
              <BrandMark className="text-hero-logo h-12 w-11 shrink-0" />
              <span className="flex flex-col items-start gap-1">
                <span className="text-2xl font-bold">آنیماهوم</span>
                <span
                  lang="en"
                  dir="ltr"
                  className="text-hero-logo text-xs tracking-[0.22em]"
                >
                  ANIMA HOME
                </span>
              </span>
            </Link>
            <p className="mt-5 text-lg leading-8 font-semibold">
              سه نسل تجربه، یک امضای{" "}
              <span className="text-hero-gold">ماندگار</span>
            </p>
            <p className="text-hero-cream/80 mx-auto mt-2 max-w-xs text-sm leading-7 md:mx-0">
              طراحی و اجرای تخصصی کابینت و دکوراسیون داخلی، با اصالت در طراحی و
              دقت در اجرا.
            </p>
          </div>

          <nav aria-label="دسترسی سریع فوتر" className="min-w-0">
            <h2 className={headingClass}>دسترسی سریع</h2>
            <ul className="space-y-2 text-sm leading-7">
              {footerRoutes.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <h2 className={headingClass}>ارتباط با ما</h2>
            <address className="not-italic">
              <ul className="space-y-3 text-sm leading-7">
                {phones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={`tel:${phone}`}
                      className={`${linkClass} flex min-w-0 items-center gap-2`}
                    >
                      <Phone aria-hidden="true" className="text-hero-logo size-4 shrink-0" />
                      <span dir="ltr" className="min-w-0 break-all">
                        {phone}
                      </span>
                    </a>
                  </li>
                ))}
                {email && (
                  <li>
                    <a
                      href={`mailto:${email}`}
                      className={`${linkClass} flex min-w-0 items-start gap-2`}
                    >
                      <Mail aria-hidden="true" className="text-hero-logo mt-1.5 size-4 shrink-0" />
                      <span dir="ltr" className="min-w-0 break-all">
                        {email}
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            </address>
          </div>

          <div className="col-span-2 flex min-w-0 flex-col items-center gap-6 md:col-span-1 md:items-start">
            <SocialLinks settings={settings} />
            <EnamadTrust />
          </div>
        </div>

        <div className="mt-9 flex flex-col items-center gap-2 border-t border-hero-cream/20 pt-5 text-center text-xs leading-6 text-hero-cream/80 md:mt-12 md:flex-row md:justify-between md:text-start">
          <p>© {new Date().getFullYear()} آنیماهوم — تمام حقوق محفوظ است.</p>
          <p>
            طراحی و توسعه توسط{" "}
            <a
              href="https://www.alirezaeii.ir/"
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} underline underline-offset-4`}
            >
              علی رضایی
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
