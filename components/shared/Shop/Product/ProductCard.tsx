import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import formatPrice from "@/lib/utils/formatPrice";
import { getSafeImageSrc } from "@/lib/utils/urlUtils";
import type { ProductWithRelations } from "@/types"; // مسیر را مطابق پروژه خودت نگه دار
import ResponsiveStorageImage from "../../ResponsiveStorageImage";
import Link from "next/link";

type ProductCardProps = {
  product: ProductWithRelations;
  href: string;
  priority?: boolean;
};

function ProductCard({ product, href, priority }: ProductCardProps) {
  const firstVariant = product.variants?.[0];

  if (!firstVariant) return null;

  const discountPercent = firstVariant.discountPercent ?? 0;

  const discountedPrice = Math.round(
    firstVariant.price * (1 - discountPercent / 100),
  );

  const imageUrl = getSafeImageSrc(firstVariant.images?.[0]);

  const isOutOfStock = firstVariant.stock === 0;
  // Include visible badge text in the accessible name of the image link.
  const imageLinkLabel = [
    product.title,
    firstVariant.title !== product.title ? firstVariant.title : null,
    product.category?.name,
    discountPercent > 0 ? `${discountPercent}٪ تخفیف` : null,
  ].filter(Boolean).join("، ");

  return (
    <Card className="group bg-card flex h-full min-w-0 flex-col gap-0 overflow-hidden rounded-2xl border py-0 shadow-none motion-safe:transition-shadow hover:shadow-sm focus-within:shadow-sm">
      {/* Image */}
      <Link
        href={href}
        aria-label={imageLinkLabel}
        className="bg-muted/30 relative block aspect-4/3 w-full shrink-0 overflow-hidden"
      >
        <ResponsiveStorageImage
          fill
          quality={80}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          src={imageUrl}
          alt={firstVariant.title}
          sizes="
            (min-width: 1280px) 365px,
            (max-width: 389px) 100vw,
            (max-width: 1024px) 50vw,
            33vw
          "
          className="object-contain object-center p-3 transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        />

        {/* Category */}
        {product.category?.name && (
          <Badge className="absolute start-2 top-2 z-10 max-w-[65%] truncate rounded-full border-0 bg-hero-cream px-2 py-1 text-[10px] font-medium text-hero-olive md:start-3 md:top-3 md:text-xs">
            {product.category.name}
          </Badge>
        )}

        {/* Discount */}
        {discountPercent > 0 && (
          <Badge className="absolute end-2 bottom-2 z-10 rounded-full border-0 bg-red-700 px-2 py-1 text-[10px] font-semibold text-white md:end-3 md:text-xs">
            {discountPercent}٪ تخفیف
          </Badge>
        )}
      </Link>

      <CardContent className="flex min-w-0 flex-1 flex-col gap-3 p-3 md:gap-2 md:p-5">
        {/* Title + Rating */}
        <div className="flex items-start gap-3">
          <Link href={href} className="min-w-0 flex-1">
            <h2 className="group-hover:text-primary line-clamp-2 min-h-12 text-sm leading-6 font-semibold md:min-h-0 md:text-base md:leading-7">
              {product.title}
            </h2>
          </Link>

        </div>

        {/* Variant */}

        {/* Description */}
        <div className="min-h-12 md:min-h-0">
          {product.shortDescription && (
            <p className="text-muted-foreground line-clamp-2 text-sm leading-5">
              {product.shortDescription}
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="my-1 border-t md:hidden" />

        {/* Bottom */}
        <div className="mt-auto flex min-w-0 flex-col gap-3 md:gap-2 md:border-t md:pt-3">
          {/* Price */}
          <div className="min-w-0 min-h-10 md:min-h-0">
            {isOutOfStock ? (
              <span className="block text-xs font-semibold whitespace-nowrap text-primary lg:text-sm">
                تماس بگیرید
              </span>
            ) : discountPercent > 0 ? (
              <div className="flex min-w-0 flex-col">
                <span className="text-muted-foreground break-words text-[10px] line-through">
                  {formatPrice(firstVariant.price)}
                </span>

                <div className="flex min-w-0 flex-wrap items-baseline gap-1">
                  <span className="text-destructive break-all text-sm font-bold lg:text-base">
                    {discountedPrice.toLocaleString("fa-IR")}
                  </span>

                  <span className="text-muted-foreground text-[10px]">
                    تومان
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex min-w-0 flex-wrap items-baseline gap-1">
                <span className="break-words text-sm font-bold lg:text-base">
                  {formatPrice(firstVariant.price)}
                </span>
              </div>
            )}
          </div>

          {/* Button */}
          <Link
            href={href}
            className="bg-primary text-primary-foreground flex min-h-11 w-full items-center justify-center rounded-full px-2 text-xs font-medium motion-safe:transition-colors hover:opacity-90 md:text-sm"
          >
            مشاهده محصول
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default ProductCard;
