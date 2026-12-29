import Link from "next/link";
import BreadcrumbSection from "@/components/shared/BreadcrumbSection";

import { ArrowLeft, Phone, ShoppingCart } from "lucide-react";

import { CartItem, ProductWithRelations, ReviewWithUser } from "@/types";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { ProductReviewsSection } from "./ProductReviewsSection";
import { ProductSpecs } from "./ProductSpecs";
import ProductImages from "./ProductImages";
import CartActionsHandler from "../CartActionsHandler";
import ProductDescription from "./ProductDescription";

import Rating from "@/components/ui/Rating";
import { getStorageUrl } from "@/lib/utils/urlUtils";

type ProductDetailsContentProps = {
  product: ProductWithRelations;
  cartItems: CartItem[];
  initialReviews: ReviewWithUser[];
  initialHasMore: boolean;
  eligibility: {
    canReview: boolean;
    reason?: "NOT_LOGGED_IN" | "NOT_PURCHASED" | "ALREADY_REVIEWED";
  };
};

function ProductDetailsContent({
  product,
  cartItems,
  initialReviews,
  initialHasMore,
  eligibility,
}: ProductDetailsContentProps) {
  const firstVariant = product.variants?.[0];

  if (!firstVariant) return null;

  const discountPercent = firstVariant.discountPercent ?? 0;
  const isInStock = firstVariant.stock > 0;

  const discountedPrice =
    discountPercent > 0
      ? Math.round(firstVariant.price * (1 - discountPercent / 100))
      : firstVariant.price;

  const rating = Number(product.rating) || 0;

  const images =
    firstVariant.images
      ?.map((image) => getStorageUrl(image))
      .filter((image): image is string => Boolean(image)) ?? [];

  return (
    <section className="mx-auto w-full max-w-6xl space-y-8 px-1 pt-6 pb-4 md:pt-10 lg:px-2">
      <BreadcrumbSection items={[{ label: "صفحه اصلی", href: "/" }, { label: "فروشگاه", href: "/shop" }, { label: product.title }]} />
      {/* Product Main Content */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-10">
        {/* Images */}
        <div className="min-w-0 lg:sticky lg:top-6">
          <ProductImages images={images} productTitle={product.title} />
        </div>

        {/* Details */}
        <div className="min-w-0 space-y-5">
          <div className="flex flex-col gap-6">
            {/* Brand / Category / SKU */}
            <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
              {product.brand && <span>{product.brand}</span>}

              {product.brand && product.category?.name && <span>•</span>}

              {product.category?.name && <span>{product.category.name}</span>}

              {(product.brand || product.category?.name) && <span>•</span>}

              <span>
                کد محصول:{" "}
                <span className="text-foreground font-medium">
                  {firstVariant.sku}
                </span>
              </span>
            </div>

            {/* Title */}
            <h1 className="text-foreground text-2xl leading-relaxed font-bold md:text-3xl">{product.title}</h1>

            {/* Rating */}
            {product.numReviews > 0 && (
              <div className="flex items-center gap-2">
                <Rating rate={rating} size={18} />
                <span className="text-muted-foreground text-sm">
                  {rating.toLocaleString("fa-IR")} از ۵ ({product.numReviews.toLocaleString("fa-IR")} نظر)
                </span>
              </div>
            )}

            <Separator />

            {/* Specs */}
            {firstVariant.specs &&
              Object.keys(firstVariant.specs).length > 0 && (
                <ProductSpecs specs={firstVariant.specs} />
              )}
          </div>

          {/* Buy Box */}
          <div className="min-w-0">
            <Card className="rounded-2xl border-border shadow-none py-0">
              <CardContent className="space-y-5 p-5 md:p-6">
                {/* Discount */}
                {discountPercent > 0 && isInStock && (
                  <Badge variant="destructive" className="w-fit rounded-full">
                    {discountPercent}٪ تخفیف
                  </Badge>
                )}
  
                {/* Price */}
                <div className="flex flex-col gap-1">
                  {discountPercent > 0 && isInStock && (
                    <span className="text-muted-foreground text-sm line-through">
                      {firstVariant.price.toLocaleString("fa-IR")} تومان
                    </span>
                  )}
  
                  {isInStock ? (
                    <span className="text-primary text-xl font-bold">
                      {discountedPrice.toLocaleString("fa-IR")} تومان
                    </span>
                  ) : (
                    <span className="text-primary text-xl font-bold">
                      تماس بگیرید
                    </span>
                  )}
                </div>
  
                {/* Stock / Contact */}
                {isInStock ? (
                  <Badge
                    variant="secondary"
                    className="w-fit rounded-full px-3 py-1"
                  >
                    موجودی: {firstVariant.stock}
                  </Badge>
                ) : (
                  <Button
                    asChild
                    variant="outline"
                    className="w-full justify-between rounded-full"
                  >
                    <Link href="/contact">
                      <span className="flex items-center gap-2">
                        <Phone className="size-4" />
                        تماس با ما
                      </span>
  
                      <ArrowLeft className="size-4" />
                    </Link>
                  </Button>
                )}
  
                {/* Cart */}
                {isInStock && (
                  <CartActionsHandler
                    item={{
                      productId: product.id,
                      name: product.title,
                      price: discountedPrice,
                      slug: product.slug,
                      qty: 1,
                      image: firstVariant.images?.[0],
                      variantId: firstVariant.id,
                    }}
                    cartItems={cartItems}
                  />
                )}
  
                {/* Go To Cart */}
                {cartItems.length > 0 && (
                  <Button
                    className="w-full gap-2 rounded-full"
                    size="lg"
                    type="button"
                    variant="outline"
                    asChild
                  >
                    <Link href="/shop/cart">
                      <ShoppingCart className="size-4" />
                      رفتن به سبد خرید
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Long Description */}
      {product.description && (
        <ProductDescription content={product.description} />
      )}

      {/* Reviews */}
      <div>
        <ProductReviewsSection
          product={{ id: product.id, rating: product.rating, numReviews: product.numReviews }}
          initialReviews={initialReviews}
          initialHasMore={initialHasMore}
          eligibility={eligibility}
        />
      </div>
    </section>
  );
}

export default ProductDetailsContent;
