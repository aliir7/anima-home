import PageContainer from "@/components/shared/Page/PageContainer";
import { Button } from "@/components/ui/button";
import { publicRoutes } from "@/lib/constants";
import { informationPages } from "@/lib/constants/informationPages";
import { informationPageMetadata } from "@/lib/utils/informationPageSeo";
import { DraftingCompass, Hammer, Layers3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const page = informationPages.about;
export const metadata = informationPageMetadata(page);
export const revalidate = 86400;

const story = [
  "همه‌چیز از کارگاه کوچک و کم‌نور پدربزرگم شروع شد. جایی که بوی خاک‌ارّه‌، صدای ارّه‌ی دستی، و نورِ کمِ لامپ زرد، بخشی از حال‌وهوای هر روز بودن. او یک نجار واقعی بود—نه فقط با دست‌هایی پینه‌بسته و ابزارهایی قدیمی، بلکه با نگاهی عمیق به چوب. برای پدربزرگم، هر تخته چوب یه موجود زنده بود که باید باهاش گفت‌وگو می‌کرد.",
  "وقتی نوبت به پدرم رسید، این عشق به ساختن با دنیای مدرن گره خورد. او یاد گرفت چطور از چوب‌های سنتی به سمت مصنوعات چوبی مثل MDF حرکت کنه و نسل خودش رو با ابزارها و متریال‌های جدید هماهنگ کرد. من وارد این حرفه شدم وقتی پدرم دیگه یه اوستاکار کامل بود. بیشتر از ۱۵ ساله که کنار اون کار می‌کنم — نه فقط کار، بلکه رشد، یادگیری، و پشت سر گذاشتن پروژه‌های سخت و سنگین، یکی پس از دیگری. توی این سال‌ها، باهم پروژه‌هایی رو انجام دادیم که بعضی‌هاش واقعاً مثل مأموریت غیرممکن بودن. از شمال تا جنوب تهران، از شرق تا غرب، تقریباً در تمام مناطق تهران ردی از کار ما هست.",
  "اما مسیر ما فقط به تهران محدود نشد؛ گاهی سفارش‌هایی از دل شهرهای دور رسید، گاهی پروژه‌هایی که نیاز به تخصص و اعتماد داشتن، ما رو به نقاط مختلف کشور کشوند. از خونه‌های شخصی تا فضاهای عمومی، هرجا که نیاز به طراحی دقیق و اجرای تمیز بود، ما با همه‌ی توانمون وارد شدیم.",
  "امروز ما یک تیم حرفه‌ای هستیم—تیمی که ریشه‌هاش به سه نسل تجربه در کار با چوب و مصنوعات چوبی برمی‌گرده. من سال‌ها کنار پدرم، با صدای ارّه، بوی MDF، و متر و دریل و پیچ‌گوشتی بزرگ شدم، و امروز بیشتر از همیشه می‌دونم که کیفیت، فقط توی ابزار و متریال نیست، توی دل و دقتیه که برای هر پروژه می‌ذاری.",
  "حالا کنار پدرم که هنوز با همون دقت و عشق سابق کار می‌کنه، من هم تلاش می‌کنم تا تجربه‌هامون رو به نسل امروز منتقل کنم. و نگاه برادرم به دنیای دیجیتال، کمکمون کرده تا این مسیر سنتی رو با ابزارهای امروزی زنده نگه داریم",
  "در رابطه‌ی ما با مشتری‌هامون فقط یک قرارداد کاری نیست؛ برای خیلی از اون‌ها، این همکاری به دوستی‌های ماندگار تبدیل شده. این صمیمیت و احترام متقابل، همیشه بخشی جدایی‌ناپذیر از هویت کاری ما بوده — و خواهد بود.",
] as const;

const generations = [
  {
    title: "نسل اول",
    subtitle: "اصالت در ساخت",
    description: "آغاز مسیر با هنر نجاری سنتی.",
    icon: Hammer,
  },
  {
    title: "نسل دوم",
    subtitle: "تجربه و تحول",
    description: "همگام شدن با متریال و ابزارهای جدید.",
    icon: Layers3,
  },
  {
    title: "نسل سوم",
    subtitle: "نگاه امروز",
    description: "پیوند تجربه نجاری با طراحی و فناوری.",
    icon: DraftingCompass,
  },
] as const;

const stats = [
  { value: "۱۵+", label: "سال سابقه فعالیت" },
  { value: "۲۰۰+", label: "مشتری وفادار" },
  { value: "۱۰۰۰+", label: "سفارش موفق" },
] as const;

export default function AboutPage() {
  return (
    <PageContainer page={page}>
      <div className="space-y-12 md:space-y-16">
        <section
          aria-labelledby="heritage-heading"
          className="grid items-center gap-6 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-8"
        >
          <div className="space-y-4">
            <p className="text-ring text-sm font-medium">ریشه‌های آنیماهوم</p>
            <h2
              id="heritage-heading"
              className="text-foreground text-2xl leading-relaxed font-bold"
            >
              داستانی که با چوب آغاز شد
            </h2>
            <p className="text-muted-foreground text-justify text-base leading-8">
              {story[0]}
            </p>
          </div>
          <figure className="min-w-0 lg:p-4">
            <div className="bg-muted relative aspect-4/3 overflow-hidden rounded-2xl md:rounded-3xl lg:transform-[perspective(1100px)_rotateY(15deg)] lg:shadow-xl">
              <Image
                src="/images/about/craftsmanship.webp"
                alt="تصویر مفهومی دست‌های نجار هنگام رنده‌کردن چوب در کارگاه"
                fill
                loading="eager"
                sizes="(min-width: 1280px) 550px, (min-width: 1024px) 50vw, calc(100vw - 40px)"
                className="object-cover"
              />
            </div>
          </figure>
          <div className="text-muted-foreground mx-auto w-full max-w-3xl space-y-5 text-justify text-base leading-9 lg:col-span-2">
            {story.slice(1).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section aria-labelledby="generations-heading" className="space-y-5">
          <h2
            id="generations-heading"
            className="text-foreground text-center text-2xl font-bold"
          >
            از گذشته تا امروز
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {generations.map(({ title, subtitle, description, icon: Icon }) => (
              <article
                key={title}
                className="bg-card border-border flex items-center gap-4 rounded-2xl border p-5 md:flex-col md:text-center"
              >
                <span className="bg-secondary text-secondary-foreground flex size-12 shrink-0 items-center justify-center rounded-full">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <div className="space-y-2">
                  <p className="text-ring text-xs font-medium">{title}</p>
                  <h3 className="text-foreground font-semibold">{subtitle}</h3>
                  <p className="text-muted-foreground text-sm leading-7">
                    {description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-label="آنیماهوم در یک نگاه"
          className="bg-hero-surface text-hero-cream rounded-2xl px-4 py-6 md:p-8"
        >
          <dl className="grid grid-cols-3 gap-3 text-center">
            {stats.map(({ value, label }) => (
              <div key={label} className="min-w-0 space-y-2">
                <dt className="text-hero-cream/90 text-xs leading-6 md:text-sm">
                  {label}
                </dt>
                <dd
                  dir="ltr"
                  className="text-hero-gold text-2xl font-bold md:text-4xl"
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="space-y-4 text-center">
          <h2 className="text-foreground text-xl font-bold md:text-2xl">
            تجربه‌ای که در هر پروژه ادامه دارد
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild className="min-h-11 rounded-full px-6">
              <Link href={publicRoutes.projects.href}>مشاهده نمونه‌کارها</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="min-h-11 rounded-full px-6"
            >
              <Link href={publicRoutes.contact.href}>درخواست مشاوره</Link>
            </Button>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
