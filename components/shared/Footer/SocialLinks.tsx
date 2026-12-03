import { SOCIAL_LINKS_DEFAULTS } from "@/lib/constants";
import { cn } from "@/lib/utils/utils";
import { SocialBaleMono, VodAparatMono } from "@persianlabs/icons/react";
import { FaInstagram, FaTelegram, FaWhatsapp, FaYoutube } from "react-icons/fa";

type SocialLinkKey = keyof typeof SOCIAL_LINKS_DEFAULTS;

type SocialLinksProps = {
  isFooter?: boolean;
  tone?: "brand" | "default";
  settings?: Partial<Record<SocialLinkKey, string | null>>;
};

const socialPlatforms = [
  { key: "instagramUrl", label: "اینستاگرام", icon: FaInstagram },
  { key: "telegramUrl", label: "تلگرام", icon: FaTelegram },
  { key: "whatsappUrl", label: "واتساپ", icon: FaWhatsapp },
  { key: "youtubeUrl", label: "یوتیوب", icon: FaYoutube },
  { key: "aparatUrl", label: "آپارات", icon: VodAparatMono },
  { key: "bleUrl", label: "بله", icon: SocialBaleMono },
] as const satisfies readonly {
  key: SocialLinkKey;
  label: string;
  icon: unknown;
}[];

export default function SocialLinks({
  isFooter = true,
  tone = isFooter ? "brand" : "default",
  settings,
}: SocialLinksProps) {
  const Heading = isFooter ? "h2" : "h3";
  const branded = tone === "brand";

  return (
    <div className={cn("min-w-0", isFooter && "text-center md:text-start")}>
      <Heading
        className={cn(
          "mb-4 text-base font-semibold",
          branded ? "text-hero-gold" : "text-foreground",
        )}
      >
        ما را دنبال کنید
      </Heading>
      <ul
        aria-label="شبکه‌های اجتماعی"
        className={cn(
          "gap-2",
          isFooter
            ? "mx-auto grid w-fit grid-cols-3 min-[420px]:grid-cols-6 md:mx-0 md:grid-cols-3"
            : "flex flex-wrap",
        )}
      >
        {socialPlatforms.map(({ key, label, icon: Icon }) => (
          <li key={key}>
            <a
              href={settings?.[key]?.trim() || SOCIAL_LINKS_DEFAULTS[key]}
              aria-label={`آنیماهوم در ${label} (در پنجره جدید)`}
              title={label}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-full border motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                branded
                  ? "border-hero-cream/35 text-hero-cream hover:border-hero-gold hover:bg-hero-cream/10 hover:text-hero-gold focus-visible:outline-hero-gold"
                  : "border-border bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-ring",
              )}
            >
              <span aria-hidden="true" className="flex items-center justify-center">
                <Icon className="size-5" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
