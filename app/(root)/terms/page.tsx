import PageContainer from "@/components/shared/Page/PageContainer";
import LegalDocument, { type LegalSection } from "@/components/shared/Page/LegalDocument";
import { informationPages } from "@/lib/constants/informationPages";
import { informationPageMetadata } from "@/lib/utils/informationPageSeo";

const page = informationPages.terms;
export const metadata = informationPageMetadata(page);
export const revalidate = 86400;

const sections = [
  {
    id: "services",
    title: "۱. معرفی خدمات",
    content: (
      <>
        <p>
        آنیماهوم در زمینه طراحی، مشاوره، معرفی و ثبت سفارش تجهیزات مرتبط با
        دکوراسیون داخلی، کابینت آشپزخانه و یراق‌آلات وابسته فعالیت می‌کند.
        برخی خدمات و محصولات ارائه‌شده در سایت دارای ماهیت سفارشی بوده و پس
        از ثبت سفارش نهایی‌سازی می‌شوند.
        </p>
      </>
    ),
  },
  {
    id: "orders",
    title: "۲. ثبت سفارش",
    content: (
      <>
        <ul >
        <li>
        ثبت سفارش در وب‌سایت به‌منظور اعلام درخواست و آغاز فرآیند بررسی و
        هماهنگی نهایی انجام می‌شود.
        </li>
        <li>
        نهایی شدن سفارش ممکن است نیازمند تأیید ابعاد، مشخصات فنی یا
        هماهنگی تلفنی با مشتری باشد.
        </li>
        <li>
        در سفارش‌های دارای ماهیت سفارشی، پس از شروع فرآیند آماده‌سازی یا
        اجرا، امکان لغو سفارش وجود نخواهد داشت.
        </li>
        <li>مسئولیت ارائه اطلاعات صحیح بر عهده مشتری است.</li>
        </ul>
      </>
    ),
  },
  {
    id: "payment",
    title: "۳. پرداخت",
    content: (
      <>
        <p>
        پرداخت‌های انجام‌شده در وب‌سایت آنیماهوم به‌منظور ثبت سفارش و رزرو
        خدمات یا محصولات صورت می‌گیرد. پرداخت‌ها از طریق درگاه‌های امن بانکی
        انجام می‌شود و آنیماهوم هیچ‌گونه اطلاعات بانکی کاربران را ذخیره
        نمی‌کند.
        </p>
      </>
    ),
  },
  {
    id: "updates",
    title: "۴. تغییر قوانین",
    content: (
      <>
        <p>
        آنیماهوم حق دارد در هر زمان قوانین و مقررات را به‌روزرسانی کند. نسخه
        جدید از طریق همین صفحه در دسترس خواهد بود.
        </p>
      </>
    ),
  },
] satisfies readonly LegalSection[];

export default function TermsPage() {
  return (
    <PageContainer page={page}>
      <LegalDocument
        introduction={<p>استفاده از وب‌سایت آنیماهوم به‌منزله پذیرش کامل قوانین و مقررات حاضر است. لطفاً پیش از ثبت سفارش یا استفاده از خدمات، این موارد را با دقت مطالعه فرمایید.</p>}
        sections={sections}
        related={informationPages.privacy}
      />
    </PageContainer>
  );
}
