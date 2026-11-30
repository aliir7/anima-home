import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { getStorageUrl } from "@/lib/utils/urlUtils";

type ItemCardProps = {
  title: string;
  description?: string;
  imageUrl: string | string[];
  priority?: boolean;
  href: string;
  buttonText?: string;
  showDescription?: boolean;
};

function ItemCard({
  title,
  description,
  imageUrl,
  href,
  priority,
  showDescription = true,
  buttonText = "مشاهده",
}: ItemCardProps) {
  const firstImage = typeof imageUrl === "string" ? imageUrl : imageUrl?.[0];

  if (!firstImage) return null;

  const imageSrc = getStorageUrl(firstImage);

  return (
    <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-2xl py-0 shadow-sm transition-shadow hover:shadow-md focus-within:shadow-md">
      <CardHeader className="gap-0 px-0">
        <Link href={href} aria-label={`مشاهده ${title}`} className="relative block aspect-4/3 w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-3px]">
          <Image
            src={imageSrc}
            alt={title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={true}
            className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
          />
        </Link>
      </CardHeader>

      <div className="flex flex-1 flex-col justify-between">
        <CardContent className="space-y-2 px-5 py-5 text-right">
          <CardTitle className="text-lg leading-7"><Link href={href} className="hover:text-primary">{title}</Link></CardTitle>

          {description && showDescription && (
            <p className="text-muted-foreground line-clamp-3 text-sm leading-7">
              {description}
            </p>
          )}
        </CardContent>

        <CardFooter className="mt-auto px-5 pt-0 pb-5">
          <Button asChild className="w-full min-h-11 rounded-full">
            <Link href={href}>{buttonText}</Link>
          </Button>
        </CardFooter>
      </div>
    </Card>
  );
}

export default ItemCard;
