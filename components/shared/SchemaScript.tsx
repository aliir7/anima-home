import { getSiteSettings } from "@/lib/actions/settings.actions";
import { APP_DESCRIPTION, ROOT_URL, SOCIAL_LINKS_DEFAULTS } from "@/lib/constants";
import { serializeProjectJsonLd } from "@/lib/utils/projectSeo";

export default async function SchemaScript() {
  const settings = await getSiteSettings();
  const phones = Array.from(
    new Set(
      [settings.phonePrimary, settings.phoneSecondary]
        .map((phone) => phone?.trim())
        .filter((phone): phone is string => Boolean(phone))
        .map((phone) => /^09\d{9}$/.test(phone) ? `+98${phone.slice(1)}` : phone),
    ),
  );
  const email = settings.email?.trim();
  const address = settings.address?.trim();
  const sameAs = Array.from(new Set([
    settings.instagramUrl?.trim() || SOCIAL_LINKS_DEFAULTS.instagramUrl,
    settings.telegramUrl?.trim() || SOCIAL_LINKS_DEFAULTS.telegramUrl,
    settings.youtubeUrl?.trim() || SOCIAL_LINKS_DEFAULTS.youtubeUrl,
    settings.aparatUrl?.trim() || SOCIAL_LINKS_DEFAULTS.aparatUrl,
    settings.bleUrl?.trim() || SOCIAL_LINKS_DEFAULTS.bleUrl,
  ].filter((url) => /^https?:\/\//i.test(url))));

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${ROOT_URL}/#organization`,
      name: "آنیما هوم",
      alternateName: "Anima Home",
      url: `${ROOT_URL}/`,
      description: APP_DESCRIPTION,
      logo: new URL("/apple-touch-icon.png", ROOT_URL).href,
      sameAs,
      ...(phones.length ? {
        telephone: phones[0],
        contactPoint: phones.map((telephone) => ({
          "@type": "ContactPoint",
          telephone,
          contactType: "customer service",
          availableLanguage: "Persian",
        })),
      } : {}),
      ...(email ? { email } : {}),
      address: {
        "@type": "PostalAddress",
        streetAddress: address || "شهرک صنعتی چهاردانگه، خیابان بیست و چهارم",
        ...(!address ? { addressLocality: "تهران", addressCountry: "IR" } : {}),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${ROOT_URL}/#website`,
      url: `${ROOT_URL}/`,
      name: "آنیما هوم",
      alternateName: "Anima Home",
      inLanguage: "fa-IR",
      publisher: { "@id": `${ROOT_URL}/#organization` },
    },
  ];

  return (
    <script
      id="schema-anima-home"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }}
    />
  );
}
