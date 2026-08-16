import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db/prisma";
import { serializeReview } from "@/lib/db/serialize";
import { PageHeader } from "@/components/shared/page-header";
import { RatingStars } from "@/components/shared/rating-stars";
import { ReviewItem } from "@/components/reviews/review-item";
import { Button } from "@/components/ui/button";
import type { ReviewData } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Reviews",
  description:
    "Read real reviews from DeskNest customers. See what people are saying about our eco-friendly paper desk organizers.",
  openGraph: {
    title: "Customer Reviews — DeskNest",
    description: "Real reviews from real tidy humans who chose DeskNest.",
    type: "website",
  },
};

type ReviewWithProduct = ReviewData & { productName: string; productSlug: string };

export default async function ReviewsPage() {
  const [approvedReviews, productAgg, ratingGroups] = await Promise.all([
    prisma.review.findMany({
      where: { status: "APPROVED" },
      include: {
        user: { select: { name: true, image: true } },
        product: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.review.aggregate({
      where: { status: "APPROVED" },
      _count: true,
      _avg: { rating: true },
    }),
    prisma.review.groupBy({
      by: ["rating"],
      where: { status: "APPROVED" },
      _count: { _all: true },
    }),
  ]);

  const reviews: ReviewWithProduct[] = approvedReviews.map((r) => ({
    ...serializeReview(r),
    productName: r.product.name,
    productSlug: r.product.slug,
  }));

  const total = productAgg._count;
  const average = total > 0 ? productAgg._avg.rating ?? 0 : 0;
  const breakdown = new Map(ratingGroups.map((r) => [r.rating, r._count._all]));
  const breakdownTotal = [...breakdown.values()].reduce((a, b) => a + b, 0) || 1;

  return (
    <>
      <PageHeader
        eyebrow="Wall of Love"
        title="What our customers are saying"
        description="Real reviews from real tidy humans who traded plastic trays for DeskNest."
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* Summary sidebar */}
          <aside className="h-fit rounded-2xl border bg-card p-6 lg:sticky lg:top-24">
            <p className="font-display text-6xl font-semibold tracking-tight">
              {average.toFixed(1)}
            </p>
            <div className="mt-2">
              <RatingStars rating={average} size={18} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Based on {total} review{total === 1 ? "" : "s"}
            </p>
            <div className="mt-6 space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = breakdown.get(star) ?? 0;
                const pct = Math.round((count / breakdownTotal) * 100);
                return (
                  <div key={star} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="w-3">{star}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-[hsl(var(--brand-gold))]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
            <Button asChild className="mt-6 w-full">
              <Link href="/shop">Shop Best Sellers</Link>
            </Button>
          </aside>

          {/* Reviews */}
          <div>
            {reviews.length === 0 ? (
              <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card py-20 text-center">
                <div className="relative h-20 w-20 overflow-hidden rounded-2xl border bg-secondary">
                  <Image
                    src="/images/product-6.jfif"
                    alt="DeskNest organizer"
                    width={80}
                    height={80}
                    className="h-full w-full object-cover opacity-60"
                  />
                </div>
                <div>
                  <p className="font-display text-xl font-semibold">No reviews yet</p>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    Be the first to share how your DeskNest organizer transformed your desk.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {reviews.map((review) => (
                  <div key={review.id} className="flex flex-col">
                    <ReviewItem review={review} />
                    <Link
                      href={`/product/${review.productSlug}`}
                      className="mt-2 px-2 text-xs font-medium text-[hsl(var(--brand-gold))] hover:underline"
                    >
                      {review.productName}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
