import PageContainer from "@/components/shared/Page/PageContainer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { publicRoutes } from "@/lib/constants";
import {
  informationPages,
  projectFaqs,
} from "@/lib/constants/informationPages";
import { informationPageMetadata } from "@/lib/utils/informationPageSeo";
import { Headset } from "lucide-react";
import Link from "next/link";

const page = informationPages.faq;
export const metadata = informationPageMetadata(page);
export const revalidate = 86400;

const faqSchema = projectFaqs.map(({ question, answer }) => ({
  "@type": "Question",
  name: question,
  acceptedAnswer: { "@type": "Answer", text: answer },
}));

export default function FAQPage() {
  return (
    <PageContainer page={page} mainEntity={faqSchema}>
      <div className="mx-auto max-w-3xl space-y-8 md:space-y-12">
        <Accordion
          type="single"
          collapsible
          dir="rtl"
          defaultValue={projectFaqs[0].id}
          className="space-y-3"
        >
          {projectFaqs.map(({ id, question, answer }) => (
            <AccordionItem
              key={id}
              value={id}
              className="bg-card border-border data-[state=open]:border-hero-decoration dark:data-[state=open]:border-hero-gold/60 rounded-2xl border last:border-b motion-safe:transition-colors motion-safe:duration-200"
            >
              <AccordionTrigger headingLevel={2} className="text-foreground min-h-14 items-center px-4 py-4 text-start text-base leading-7 hover:no-underline md:px-6 [&>svg]:size-5">
                {question}
              </AccordionTrigger>
              <AccordionContent
                className="text-muted-foreground px-4 pb-5 text-sm leading-8 md:px-6 md:text-base"
                forceMount
              >
                <div>{answer}</div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <section className="bg-secondary text-secondary-foreground space-y-3 rounded-2xl p-6 text-center md:p-8">
          <Headset aria-hidden="true" className="mx-auto size-8" />
          <h2 className="text-xl font-bold">
            هنوز سؤالی درباره پروژه خود دارید؟
          </h2>
          <p className="text-sm leading-7">
            برای بررسی فضای شما و هماهنگی مشاوره با تیم آنیماهوم در ارتباط
            باشید.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild className="min-h-11 rounded-full px-6">
              <Link href={publicRoutes.contact.href}>درخواست مشاوره</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="min-h-11 rounded-full px-6"
            >
              <Link href={publicRoutes.projects.href}>مشاهده پروژه‌ها</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="min-h-11 rounded-full px-6"
            >
              <Link href={publicRoutes.materials.href}>مشاهده متریال</Link>
            </Button>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
