import { ArrowUpLeft } from "lucide-react";
import ResponsiveStorageImage from "../ResponsiveStorageImage";
import Link from "next/link";
import { getSafeImageSrc } from "@/lib/utils/urlUtils";

type ItemCardProps = {
  title: string;
  description?: string;
  imageUrl: string | string[];
  priority?: boolean;
  href: string;
  buttonText?: string;
  showDescription?: boolean;
  eyebrow?: string;
  eyebrowHref?: string;
};

function ItemCard({
  title, description, imageUrl, href, priority,
  showDescription = true, buttonText = "مشاهده", eyebrow, eyebrowHref,
}: ItemCardProps) {
  const firstImage = typeof imageUrl === "string" ? imageUrl : imageUrl?.[0];
  if (!firstImage) return null;
  const imageSrc = getSafeImageSrc(firstImage);
  const external = /^https?:\/\//i.test(href);
  const Destination = external ? "a" : Link;

  return (
    <article className="group bg-card text-card-foreground border-border flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border md:rounded-3xl">
      <Destination href={href} aria-label={`مشاهده ${title}`} className="bg-muted relative block aspect-4/3 w-full shrink-0 overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-3px]">
        <ResponsiveStorageImage src={imageSrc} alt={title} fill quality={80} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} sizes="(min-width: 1280px) 365px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, calc(100vw - 40px)" className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]" />
      </Destination>
      <div className="flex flex-1 flex-col gap-3 p-5 md:gap-2">
        {eyebrow && <p className="text-ring line-clamp-1 text-xs font-medium dark:text-hero-gold">{eyebrowHref ? <Link href={eyebrowHref} className="focus-visible:outline-ring focus-visible:outline-2">{eyebrow}</Link> : eyebrow}</p>}
        <h2 className="text-foreground text-lg leading-7 font-semibold">
          <Destination href={href} className="hover:text-primary line-clamp-2 focus-visible:outline-ring focus-visible:outline-2">{title}</Destination>
        </h2>
        {showDescription && description && <div>
          <p className="text-muted-foreground line-clamp-3 text-sm leading-7">{description}</p>
        </div>}
        <Destination href={href} className="border-border text-primary mt-auto flex min-h-11 items-center justify-between gap-3 border-t pt-3 text-sm font-semibold md:pt-2 motion-safe:transition-colors hover:text-ring focus-visible:outline-ring focus-visible:outline-2 dark:text-hero-gold">
          {buttonText}<ArrowUpLeft aria-hidden="true" className="size-4 shrink-0" />
        </Destination>
      </div>
    </article>
  );
}
export default ItemCard;
