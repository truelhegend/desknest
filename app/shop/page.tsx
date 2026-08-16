import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { serializeProduct } from "@/lib/db/serialize";
import { PRODUCT_STYLES } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { ProductCard } from "@/components/product/product-card";
import { ShopControls } from "@/components/shop/shop-controls";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse the full collection of DeskNest paper desk organizers. Eco-friendly, lightweight and beautifully designed in five signature styles.",
  openGraph: {
    title: "Shop DeskNest Paper Desk Organizers",
    description: "Premium paper organizers in every color and style.",
    type: "website",
  },
};

const PRODUCTS_PER_PAGE = 12;

type ShopSearchParams = {
  style?: string;
  q?: string;
  sort?: string;
  page?: string;
};

const STYLE_IMAGES: Record<string, string> = {
  "pink-chic": "/images/product-1.jfif",
  "modern-black": "/images/product-2.png",
  marble: "/images/product-3.jfif",
  floral: "/images/product-4.jfif",
  mint: "/images/product-5.jfif",
};

async function getProducts(params: ShopSearchParams) {
  const q = params.q?.trim();
  const style = params.style;
  const sort = params.sort;
  const page = Math.max(1, Number(params.page) || 1);

  const where: {
    OR?: { name?: { contains: string }; description?: { contains: string }; colors?: { contains: string }; style?: { contains: string } }[];
    style?: string;
  } = {};

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
      { colors: { contains: q } },
      { style: { contains: q } },
    ];
  }
  if (style) where.style = style;

  const orderBy: Record<string, "asc" | "desc"> =
    sort === "price-asc"
      ? { price: "asc" }
      : sort === "price-desc"
        ? { price: "desc" }
        : sort === "rating"
          ? { rating: "desc" }
          : { createdAt: "desc" };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PRODUCTS_PER_PAGE,
      take: PRODUCTS_PER_PAGE,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products: products.map(serializeProduct),
    total,
    page,
    totalPages: Math.ceil(total / PRODUCTS_PER_PAGE),
  };
}

function buildHref(params: ShopSearchParams, overrides: Record<string, string | undefined>) {
  const q: Record<string, string> = {};
  if (params.style) q.style = params.style;
  if (params.q) q.q = params.q;
  if (params.sort) q.sort = params.sort;
  for (const [k, v] of Object.entries(overrides)) {
    if (v) q[k] = v;
    else delete q[k];
  }
  return { pathname: "/shop", query: q };
}

async function ShopGrid({ params }: { params: ShopSearchParams }) {
  const { products, total, page, totalPages } = await getProducts(params);
  const hasFilters = Boolean(params.q?.trim() || params.style);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      <ShopControls total={total} />

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border bg-secondary">
            <Image
              src="/images/product-10.png"
              alt="DeskNest organizer"
              width={80}
              height={80}
              className="h-full w-full object-cover opacity-60"
            />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold">No organizers found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different style or clear your search.
            </p>
          </div>
          {hasFilters && (
            <Button asChild>
              <Link href="/shop">Clear Filters</Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <Button
                asChild
                variant="outline"
                size="sm"
                disabled={page <= 1}
              >
                <Link href={buildHref(params, { page: page > 1 ? String(page - 1) : undefined })}>
                  <ChevronLeft className="mr-1 h-4 w-4" /> Prev
                </Link>
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                .reduce<(number | "...")[]>((acc, p, i, arr) => {
                  if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === "..." ? (
                    <span key={`ellipsis-${i}`} className="px-2 text-muted-foreground">
                      ...
                    </span>
                  ) : (
                    <Button
                      key={p}
                      asChild
                      variant={p === page ? "default" : "outline"}
                      size="sm"
                      className="min-w-9"
                    >
                      <Link href={buildHref(params, { page: p === 1 ? undefined : String(p) })}>
                        {p}
                      </Link>
                    </Button>
                  )
                )}
              <Button
                asChild
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
              >
                <Link href={buildHref(params, { page: page < totalPages ? String(page + 1) : undefined })}>
                  Next <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>;
}) {
  const params = await searchParams;

  return (
    <>
      <PageHeader
        eyebrow="The Collection"
        title="Paper Desk Organizers"
        description="Eco-friendly, lightweight and beautiful — each organizer is crafted from premium paper with elegant gold accents."
      />

      {/* Shop Banner */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl">
          <Image
            src="/images/product-10.png"
            alt="DeskNest paper desk organizer collection"
            width={1200}
            height={400}
            className="w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
          <div className="absolute bottom-6 left-6 max-w-md text-white">
            <p className="text-sm font-semibold uppercase tracking-wider text-white/80">New Arrivals</p>
            <h2 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Explore the full range</h2>
            <p className="mt-2 text-sm text-white/80">Premium paper organizers in every color and shape.</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-3 pb-6 pt-8">
          <span className="mr-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <SlidersHorizontal className="h-4 w-4" /> Style:
          </span>
          <Link
            href="/shop"
            className={cn(
              "overflow-hidden rounded-full border transition-all",
              !params.style
                ? "border-primary ring-2 ring-primary"
                : "border-border hover:border-[hsl(var(--brand-pink))]"
            )}
          >
            <span className={cn(
              "block px-4 py-1.5 text-sm font-medium",
              !params.style
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:text-foreground"
            )}>
              All
            </span>
          </Link>
          {PRODUCT_STYLES.map((style) => (
            <Link
              key={style.value}
              href={{ pathname: "/shop", query: { ...params, style: style.value } }}
              className={cn(
                "group flex items-center gap-2 overflow-hidden rounded-full border transition-all",
                params.style === style.value
                  ? "border-primary ring-2 ring-primary"
                  : "border-border hover:border-[hsl(var(--brand-pink))]"
              )}
            >
              <div className="h-7 w-7 overflow-hidden rounded-full">
                <Image
                  src={STYLE_IMAGES[style.value] ?? "/images/product-1.jfif"}
                  alt={style.label}
                  width={28}
                  height={28}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <span className={cn(
                "pr-3 text-sm font-medium",
                params.style === style.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground group-hover:text-foreground"
              )}>
                {style.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <Suspense fallback={<ShopSkeleton />}>
        <ShopGrid params={params} />
      </Suspense>
    </>
  );
}

function ShopSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      <div className="mb-6 h-10 w-48 animate-pulse rounded-full bg-muted" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border">
            <div className="aspect-square animate-pulse bg-muted" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
