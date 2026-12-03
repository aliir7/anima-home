import ContactForm from "@/components/shared/Account/ContactForm";
import SocialLinks from "@/components/shared/Footer/SocialLinks";
import PageContainer from "@/components/shared/Page/PageContainer";
import { getSiteSettings } from "@/lib/actions/settings.actions";
import { informationPages } from "@/lib/constants/informationPages";
import { informationPageMetadata } from "@/lib/utils/informationPageSeo";
import { Mail, MapPin, Phone } from "lucide-react";

const page = informationPages.contact;
export const metadata = informationPageMetadata(page);
export const revalidate = 86400;

const linkClass =
  "text-hero-cream hover:text-hero-gold focus-visible:outline-hero-gold rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2";
const iconClass = "text-hero-logo mt-1 size-5 shrink-0";

export default async function ContactPage() {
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
    <PageContainer page={page}>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-8">
        <aside className="bg-hero-surface text-hero-cream min-w-0 space-y-6 rounded-2xl p-5 md:rounded-3xl md:p-8">
          <div className="space-y-2">
            <h2 className="text-xl font-bold">ارتباط مستقیم</h2>
            <p className="text-hero-cream/85 text-sm leading-7">
              برای بررسی نیازهای پروژه و هماهنگی مشاوره با ما تماس بگیرید.
            </p>
          </div>
          <address className="space-y-5 text-sm leading-7 not-italic">
            {phones.length > 0 && (
              <div className="flex items-start gap-3">
                <Phone aria-hidden="true" className={iconClass} />
                <div className="min-w-0 space-y-1">
                  <p className="text-hero-gold font-medium">شماره تماس</p>
                  {phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone}`}
                      dir="ltr"
                      className={`${linkClass} block text-start`}
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </div>
            )}
            {email && (
              <div className="flex items-start gap-3">
                <Mail aria-hidden="true" className={iconClass} />
                <div className="min-w-0 space-y-1">
                  <p className="text-hero-gold font-medium">ایمیل</p>
                  <a
                    href={`mailto:${email}`}
                    dir="ltr"
                    className={`${linkClass} block break-all`}
                  >
                    {email}
                  </a>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3">
              <MapPin aria-hidden="true" className={iconClass} />
              <div className="space-y-1">
                <p className="text-hero-gold font-medium">آدرس</p>
                <p>
                  {settings.address?.trim() ||
                    "تهران، شهرک صنعتی چهاردانگه، خیابان بیست و چهارم"}
                </p>
              </div>
            </div>
          </address>
          <div className="border-hero-cream/20 border-t pt-6">
            <SocialLinks isFooter={false} tone="brand" settings={settings} />
          </div>
        </aside>

        <section
          aria-labelledby="contact-form-heading"
          className="bg-card border-border min-w-0 rounded-2xl border p-5 md:rounded-3xl md:p-8"
        >
          <div className="mb-6 space-y-2">
            <h2
              id="contact-form-heading"
              className="text-foreground text-xl font-bold"
            >
              برای ما پیام بگذارید
            </h2>
            <p className="text-muted-foreground text-sm leading-7">
              نوع پروژه، فضای موردنظر و جزئیات درخواست خود را بنویسید تا بتوانیم
              راهنمایی دقیق‌تری ارائه کنیم.
            </p>
          </div>
          <ContactForm />
        </section>
      </div>
    </PageContainer>
  );
}
