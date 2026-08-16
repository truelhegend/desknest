import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronRight, Leaf, Package, RotateCcw } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { serializeProduct, serializeReview } from "@/lib/db/serialize";
import { getCurrentUser } from "@/lib/auth";
import { formatPrice } from "@/lib/utils";
import { ProductGallery } from "@/components/product/product-gallery";
import { BuyBox } from "@/components/product/buy-box";
import { ProductCard } from "@/components/product/product-card";
import { RatingStars } from "@/components/shared/rating-stars";
import { ReviewForm } from "@/components/reviews/review-form";
import { ReviewItem } from "@/components/reviews/review-item";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

async function getProduct(slug: string) {
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return null;

  const [reviews, related, session] = await Promise.all([
    prisma.review.findMany({
      where: { productId: product.id, status: "APPROVED" },
      include: { user: { select: { name: true, image: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.product.findMany({
      where: { style: product.style, id: { not: product.id } },
      take: 4,
    }),
    getCurrentUser().catch(() => null),
  ]);

  return {
    product: serializeProduct(product),
    reviews: reviews.map(serializeReview),
    related: related.map(serializeProduct),
    session,
  };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) return { title: "Product not found" };
  return {
    title: data.product.name,
    description: data.product.description,
    openGraph: {
      title: data.product.name,
      description: data.product.tagline ?? data.product.description,
      images: data.product.images[0],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) notFound();

  const { product, reviews, related, session } = data;

  const avg = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : product.rating;

  const breakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const sale = product.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <>
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="transition-colors hover:text-foreground">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="line-clamp-1 font-medium text-foreground">{product.name}</span>
        </nav>
      </div>

      {/* Main */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-12">
        <ProductGallery images={product.images} productName={product.name} />

        <div className="flex flex-col gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.isNew && <Badge variant="secondary">New</Badge>}
              {sale && <Badge variant="gold">{Math.round((1 - product.price / (product.compareAtPrice ?? product.price)) * 100)}% off</Badge>}
              <Badge variant="outline" className="capitalize">
                {product.style.split("-").join(" ")}
              </Badge>
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {product.name}
            </h1>
            {product.tagline && (
              <p className="mt-2 text-base text-muted-foreground">{product.tagline}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RatingStars rating={avg} size={18} showValue />
              <a href="#reviews" className="text-sm font-medium text-muted-foreground underline-offset-4 hover:underline">
                {product.reviewCount} review{product.reviewCount === 1 ? "" : "s"}
              </a>
            </div>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-3xl font-semibold">
                {formatPrice(product.price)}
              </span>
              {sale && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatPrice(product.compareAtPrice ?? 0)}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Save {formatPrice((product.compareAtPrice ?? 0) - product.price)}
                  </span>
                </>
              )}
            </div>
          </div>

          <Separator />

          <BuyBox product={product} />

          <Separator />

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider">Features</h2>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {product.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[hsl(var(--brand-gold))]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border bg-[hsl(var(--brand-pink-soft))] p-5 text-sm text-muted-foreground">
            <p className="flex items-start gap-2.5">
              <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--brand-gold))]" />
              Made from high-quality, recyclable paper — eco-friendly, lightweight and durable.
            </p>
            <p className="mt-2 flex items-start gap-2.5">
              <Package className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--brand-gold))]" />
              Ships flat-packed in plastic-free packaging. Assembles in seconds.
            </p>
            <p className="mt-2 flex items-start gap-2.5">
              <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--brand-gold))]" />
              30-day returns, no questions asked.
            </p>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border bg-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold">About this organizer</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl border bg-card p-6">
              <h3 className="mb-4 font-display text-lg font-semibold">At a glance</h3>
              <dl className="space-y-3 text-sm">
                {[
                  { label: "Material", value: "Recycled paper" },
                  { label: "Dimensions", value: "30 × 15 × 18 cm" },
                  { label: "Weight", value: "~450 g" },
                  { label: "Assembly", value: "None needed" },
                  { label: "Recyclable", value: "Yes, 100%" },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between gap-4 border-b border-border pb-2 last:border-0">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="font-medium">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="border-t bg-[hsl(var(--brand-pink-soft)/0.5)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-3xl font-semibold tracking-tight">
            Reviews
          </h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-[340px_1fr]">
            {/* Summary */}
            <div className="h-fit space-y-5 rounded-2xl border bg-card p-6">
              <div className="text-center">
                <p className="font-display text-5xl font-semibold">{avg.toFixed(1)}</p>
                <RatingStars rating={avg} size={18} className="mt-2 justify-center" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Based on {reviews.length} review{reviews.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="space-y-2">
                {breakdown.map((row) => (
                  <div key={row.star} className="flex items-center gap-3 text-sm">
                    <span className="w-8 text-muted-foreground">{row.star} ★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-[hsl(var(--brand-gold))]"
                        style={{
                          width: reviews.length ? `${(row.count / reviews.length) * 100}%` : "0%",
                        }}
                      />
                    </div>
                    <span className="w-6 text-right text-xs text-muted-foreground">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Review form + list */}
            <div className="space-y-6">
              <ReviewForm
                productId={product.id}
                productName={product.name}
                productSlug={product.slug}
                isLoggedIn={Boolean(session)}
              />

              {reviews.length === 0 ? (
                <div className="rounded-2xl border bg-card px-6 py-12 text-center">
                  <p className="font-display text-lg font-semibold">No reviews yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Be the first to share how this organizer transformed your desk.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <ReviewItem key={review.id} review={review} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-3xl font-semibold tracking-tight">
            Complete the look
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            More organizers in the {product.style.split("-").join(" ")} family.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
