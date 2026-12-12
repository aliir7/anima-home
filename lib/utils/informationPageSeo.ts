import type { Metadata } from "next";
import { APP_NAME, ROOT_URL } from "@/lib/constants";
import type { InformationPage } from "@/lib/constants/informationPages";
import openGraphImg from "@/public/opengraph-image.png";

export function informationPageMetadata(page: InformationPage): Metadata {
  const url = new URL(page.path, ROOT_URL).href;
  const image = new URL(openGraphImg.src, ROOT_URL).href;
  return {
    title: page.path === "/about" ? "درباره ما و تجربه طراحی و اجرای کابینت" : page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: page.title,
      description: page.description,
      url,
      siteName: APP_NAME,
      locale: "fa_IR",
      images: [{ url: image, width: 1200, height: 630, alt: APP_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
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
      ...(mainEntity ? { mainEntity } : {}),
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
