import openGraphImg from "@/public/opengraph-image.png";
import { ROOT_URL } from "@/lib/constants";
import { serializeProjectJsonLd } from "@/lib/utils/projectSeo";

function SchemaScript() {
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${ROOT_URL}/#organization`,
      name: "آنیما هوم",
      alternateName: "Anima Home",
      url: ROOT_URL,
      logo: new URL(openGraphImg.src, ROOT_URL).href,
      sameAs: [
        "https://telegram.me/AnimaHomeDecor",
        "https://wa.me/989129277302",
        "https://www.instagram.com/anima.home.ir?igsh=YTB4eHhmdG82bnpn",
        "https://www.youtube.com/@Anima-HomeOfficial",
        "https://www.aparat.com/animahome.ir/",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+98-912-927-7302",
        contactType: "customer service",
        areaServed: "IR",
        availableLanguage: "Persian",
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: "شهرک صنعتی چهاردانگه خیابان بیست و چهارم",
        addressLocality: "تهران",
        addressCountry: "IR",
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

export default SchemaScript;
