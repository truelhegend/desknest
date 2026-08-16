"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { useComparisonStore } from "@/lib/store/comparison-store";
import { useUIStore } from "@/lib/store/ui-store";
import { useCartStore } from "@/lib/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { RatingStars } from "@/components/shared/rating-stars";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { ProductData } from "@/types";

export function ComparisonModal() {
  const { ids, remove } = useComparisonStore();
  const { comparisonOpen, closeComparison } = useUIStore();
  const addItem = useCartStore((s) => s.addItem);
  const [products, setProducts] = useState<ProductData[]>([]);

  useEffect(() => {
    if (!comparisonOpen || ids.length === 0) {
      setProducts([]);
      return;
    }
    fetch(`/api/products?ids=${ids.join(",")}`)
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => {});
  }, [comparisonOpen, ids]);

  const compared = products.filter((p) => ids.includes(p.id));

  return (
    <Dialog open={comparisonOpen} onOpenChange={(v) => !v && closeComparison()}>
      <DialogContent className="max-h-[88vh] max-w-4xl gap-0 overflow-hidden p-0 sm:rounded-3xl">
        <DialogHeader className="border-b px-6 py-4 text-left">
          <DialogTitle>Compare Organizers</DialogTitle>
          <DialogDescription>
            {compared.length} of {ids.length} products side by side.
          </DialogDescription>
        </DialogHeader>

        {compared.length === 0 ? (
          <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl border bg-secondary">
              <Image
                src="/images/product-1.jfif"
                alt="DeskNest organizer"
                width={80}
                height={80}
                className="h-full w-full object-cover opacity-60"
              />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">Nothing to compare</p>
              <p className="text-sm text-muted-foreground">
                Select 2–4 products in the shop to compare them here.
              </p>
            </div>
            <Button asChild onClick={closeComparison}>
              <Link href="/shop">Go to Shop</Link>
            </Button>
          </div>
        ) : (
          <div className="scrollbar-thin overflow-auto px-6 py-6">
            <div className="grid min-w-[760px] grid-cols-[140px_repeat(auto-fit,minmax(140px,1fr))] gap-4">
              {/* header row */}
              <div />
              {compared.map((p) => (
                <div key={p.id} className="flex flex-col items-center gap-2 text-center">
                  <div className="relative">
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      width={140}
                      height={140}
                      className="aspect-square w-full rounded-xl border object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${p.name} from comparison`}
                      onClick={() => {
                        remove(p.id);
                        toast("Removed from comparison");
                      }}
                      className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow hover:bg-destructive"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                  </div>
                  <Link
                    href={`/product/${p.slug}`}
                    onClick={closeComparison}
                    className="line-clamp-2 text-sm font-semibold leading-snug hover:text-[hsl(var(--brand-gold))]"
                  >
                    {p.name}
                  </Link>
                </div>
              ))}

              {/* price */}
              <div className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Price
              </div>
              {compared.map((p) => (
                <div key={p.id} className="text-center">
                  <span className="font-display text-lg font-semibold">{formatPrice(p.price)}</span>
                  {p.compareAtPrice && (
                    <span className="ml-1.5 text-xs text-muted-foreground line-through">
                      {formatPrice(p.compareAtPrice)}
                    </span>
                  )}
                </div>
              ))}

              {/* rating */}
              <div className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Rating
              </div>
              {compared.map((p) => (
                <div key={p.id} className="flex flex-col items-center gap-1">
                  <RatingStars rating={p.rating} size={14} />
                  <span className="text-xs text-muted-foreground">
                    {p.reviewCount > 0 ? `${p.reviewCount} review${p.reviewCount === 1 ? "" : "s"}` : "No reviews yet"}
                  </span>
                </div>
              ))}

              {/* colors */}
              <div className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Colors
              </div>
              {compared.map((p) => (
                <div key={p.id} className="flex flex-wrap justify-center gap-1.5">
                  {p.colors.map((c) => (
                    <span
                      key={c}
                      className="rounded-full border bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              ))}

              {/* features */}
              <div className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Features
              </div>
              {compared.map((p) => (
                <ul key={p.id} className="space-y-1.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                      <Check className="h-3 w-3 shrink-0 text-emerald-500" />
                      {f}
                    </li>
                  ))}
                </ul>
              ))}

              {/* style */}
              <div className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Style
              </div>
              {compared.map((p) => (
                <div key={p.id} className="text-center text-sm capitalize">
                  {p.style.split("-").join(" ")}
                </div>
              ))}

              {/* actions */}
              <div />
              {compared.map((p) => (
                <div key={p.id} className="flex justify-center">
                  <Button
                    size="sm"
                    onClick={() => {
                      addItem({
                        id: p.id,
                        slug: p.slug,
                        name: p.name,
                        image: p.images[0],
                        price: p.price,
                        color: p.colors[0],
                      });
                      toast.success(`${p.name} added to cart`);
                    }}
                  >
                    Add to Cart
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
