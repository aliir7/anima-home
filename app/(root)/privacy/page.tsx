import PageContainer from "@/components/shared/Page/PageContainer";
import LegalDocument, { type LegalSection } from "@/components/shared/Page/LegalDocument";
import { informationPages } from "@/lib/constants/informationPages";
import { informationPageMetadata } from "@/lib/utils/informationPageSeo";

const page = informationPages.privacy;
export const metadata = informationPageMetadata(page);
export const revalidate = 86400;

const sections = [
  {
    id: "collected-information",
    title: "۱. اطلاعات جمع‌آوری‌شده",
    content: (
      <>
        <ul >
        <li>نام و نام خانوادگی</li>
        <li>شماره تماس و آدرس ایمیل</li>
        <li>اطلاعات لازم برای ثبت سفارش، هماهنگی و پشتیبانی</li>
        <li>اطلاعات فنی محدود جهت بهبود تجربه کاربری (مانند کوکی‌ها)</li>
        </ul>
      </>
    ),
  },
  {
    id: "information-use",
    title: "۲. نحوه استفاده از اطلاعات",
    content: (
      <>
        <p>
        اطلاعات کاربران تنها برای ارتباط با مشتری، پردازش و پیگیری سفارش‌ها،
        هماهنگی خدمات، و بهبود کیفیت تجربه کاربری استفاده می‌شود و در اختیار
        اشخاص یا سازمان‌های ثالث قرار نخواهد گرفت، مگر در مواردی که الزام
        قانونی وجود داشته باشد.
        </p>
      </>
    ),
  },
  {
    id: "security-and-payment",
    title: "۳. امنیت اطلاعات و پرداخت",
    content: (
      <>
        <p>
        پرداخت‌های آنلاین از طریق درگاه‌های امن بانکی انجام می‌شود و
        آنیماهوم هیچ‌گونه اطلاعات مربوط به کارت بانکی یا حساب کاربران را
        ذخیره یا نگهداری نمی‌کند. تمامی تراکنش‌ها مطابق با استانداردهای
        امنیتی انجام می‌شود.
        </p>
      </>
    ),
  },
  {
    id: "user-rights",
    title: "۴. حقوق کاربران",
    content: (
      <>
        <p>
        کاربران این حق را دارند که در هر زمان درخواست مشاهده، ویرایش یا حذف
        اطلاعات شخصی خود را از طریق راه‌های ارتباطی درج‌شده در وب‌سایت
        آنیماهوم ثبت کنند.
        </p>
      </>
    ),
  },
] satisfies readonly LegalSection[];

export default function PrivacyPage() {
  return (
    <PageContainer page={page}>
      <LegalDocument
        introduction={<p>آنیماهوم متعهد است از اطلاعات شخصی کاربران با نهایت دقت و مسئولیت‌پذیری محافظت کند. اطلاعات کاربران صرفاً در چارچوب ارائه خدمات، ثبت سفارش و پشتیبانی استفاده می‌شود.</p>}
        sections={sections}
        related={informationPages.terms}
      />
    </PageContainer>
  );
}
