import type { Metadata } from "next";
import { ROOT_URL } from "@/lib/constants";
import { brandedSeoTitle } from "@/lib/utils/projectSeo";
import type { InformationPage } from "@/lib/constants/informationPages";
import openGraphImg from "@/public/opengraph-image.png";

export function informationPageMetadata(page: InformationPage): Metadata {
  const url = new URL(page.path, ROOT_URL).href;
  const image = new URL(openGraphImg.src, ROOT_URL).href;
  const title = brandedSeoTitle(page.path === "/about" ? "درباره ما و تجربه طراحی و اجرای کابینت" : page.title);
  return {
    title: { absolute: title },
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description: page.description,
      url,
      siteName: "آنیما هوم",
      locale: "fa_IR",
      images: [{ url: image, width: 1200, height: 630, alt: "آنیما هوم" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.description,
      images: [image],
    },
  };
}

export function informationPageSchema(page: InformationPage, mainEntity?: unknown) {
  const url = new URL(page.path, ROOT_URL).href;
  return [
    {
      "@context": "https://schema.org",
      "@type": page.schemaType,
      "@id": `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      inLanguage: "fa-IR",
      isPartOf: { "@id": `${ROOT_URL}/#website` },
      publisher: { "@id": `${ROOT_URL}/#organization` },
      ...(page.schemaType === "AboutPage" || page.schemaType === "ContactPage"
        ? { about: { "@id": `${ROOT_URL}/#organization` } }
        : {}),
      ...(mainEntity ? { mainEntity } : page.schemaType === "AboutPage"
        ? { mainEntity: { "@id": `${ROOT_URL}/#organization` } }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "صفحه اصلی", item: new URL("/", ROOT_URL).href },
        { "@type": "ListItem", position: 2, name: page.label, item: url },
      ],
    },
  ];
}
