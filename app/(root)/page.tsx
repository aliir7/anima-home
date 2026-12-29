import CabinetOfferSection from "@/components/shared/CabinetOfferSection";
import HeroSection from "@/components/shared/HeroSection";
import ExpertiseSection from "@/components/shared/Expertise/ExpertiseSection";
import { APP_DESCRIPTION, ROOT_URL } from "@/lib/constants";
import { serializeProjectJsonLd } from "@/lib/utils/projectSeo";
import type { Metadata } from "next";
import openGraphImg from "@/public/opengraph-image.png";

export const metadata: Metadata = {
  title: "طراحی و اجرای کابینت و دکوراسیون داخلی",
  alternates: { canonical: "/" },
  openGraph: { title: { absolute: "طراحی و اجرای کابینت و دکوراسیون داخلی | آنیما هوم" }, description: APP_DESCRIPTION, url: "/", type: "website", locale: "fa_IR", siteName: "آنیما هوم", images: [{ url: openGraphImg.src, width: 1200, height: 630, alt: "آنیما هوم" }] },
  twitter: { card: "summary_large_image", title: "طراحی و اجرای کابینت و دکوراسیون داخلی | آنیما هوم", description: APP_DESCRIPTION, images: [openGraphImg.src] },
  description: APP_DESCRIPTION,
};
export const revalidate = 86400;

export default function HomePage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${ROOT_URL}/#webpage`,
    url: `${ROOT_URL}/`,
    name: "طراحی و اجرای کابینت و دکوراسیون داخلی | آنیما هوم",
    description: APP_DESCRIPTION,
    inLanguage: "fa-IR",
    isPartOf: { "@id": `${ROOT_URL}/#website` },
    mainEntity: { "@id": `${ROOT_URL}/#organization` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }} />
      <HeroSection />
      <div className="container mx-auto flex flex-col gap-20 px-5 py-14 md:gap-24 md:px-6 md:py-20 lg:gap-28 lg:px-8">
        <ExpertiseSection />
        <CabinetOfferSection />
      </div>
    </>
  );
}
