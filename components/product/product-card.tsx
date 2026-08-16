"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Plus, Scale } from "lucide-react";
import { CartIcon } from "@/components/shared/cart-icon";
import { toast } from "sonner";
import { useCartStore } from "@/lib/store/cart-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { useComparisonStore } from "@/lib/store/comparison-store";
import { MAX_COMPARE } from "@/lib/store/comparison-store";
import { formatPrice, cn } from "@/lib/utils";
import { RatingStars } from "@/components/shared/rating-stars";
import type { ProductData } from "@/types";

export function ProductCard({ product, compareable = true }: { product: ProductData; compareable?: boolean }) {
  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const compareIds = useComparisonStore((s) => s.ids);
  const toggleCompare = useComparisonStore((s) => s.toggle);

  const [added, setAdded] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const sale = product.compareAtPrice && product.compareAtPrice > product.price;
  const discount = sale
    ? Math.round((1 - product.price / (product.compareAtPrice ?? product.price)) * 100)
    : 0;

  const handleAdd = () => {
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: product.price,
      color: product.colors[0],
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
    toast.success(`${product.name} added to cart`);
  };

  const handleWishlist = () => {
    toggleWishlist(product.id);
    if (!isWishlisted) toast.success("Saved to wishlist");
    else toast("Removed from wishlist");
  };

  const handleCompare = () => {
    const result = toggleCompare(product.id);
    if (result.full) {
      toast.error(`You can compare up to ${MAX_COMPARE} products.`);
    } else if (result.added) {
      toast.success("Added to comparison");
    } else {
      toast("Removed from comparison");
    }
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[hsl(var(--brand-pink)/0.25)]">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-secondary"
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          width={600}
          height={600}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {product.isNew && (
            <span className="rounded-full bg-[hsl(var(--brand-pink))] px-2.5 py-0.5 text-xs font-semibold text-foreground shadow-sm">
              New
            </span>
          )}
          {sale && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground shadow-sm">
              {discount}% off
            </span>
          )}
        </div>

        {/* Quick actions on hover */}
        <div className="absolute right-3 top-3 flex flex-col gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100">
          <button
            type="button"
            aria-label="Toggle wishlist"
            onClick={(e) => {
              e.preventDefault();
              handleWishlist();
            }}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur transition-all",
              isWishlisted
                ? "bg-[hsl(var(--brand-pink))] text-foreground"
                : "bg-white/90 text-foreground hover:bg-white"
            )}
          >
            <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
          </button>
          {compareable && (
            <button
              type="button"
              aria-label="Toggle compare"
              onClick={(e) => {
                e.preventDefault();
                handleCompare();
              }}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur transition-all",
                isCompared
                  ? "bg-primary text-primary-foreground"
                  : "bg-white/90 text-foreground hover:bg-white"
              )}
            >
              <Scale className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 translate-y-full p-3 transition-transform duration-300 group-hover:translate-y-0">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              handleAdd();
            }}
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold shadow-lg transition-all",
              added ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {added ? (
              <>
                <CartIcon className="h-4 w-4" /> Added!
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between">
          <RatingStars rating={product.rating} size={14} showValue={product.reviewCount > 0} />
          {compareable && (
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
              <button
                type="button"
                onClick={handleCompare}
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded border transition-colors",
                  isCompared
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background"
                )}
                aria-pressed={isCompared}
              >
                {isCompared && (
                  <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                    <path d="M2 6.5L4.5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
              </button>
              Compare
            </label>
          )}
        </div>
        <Link href={`/product/${product.slug}`} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-[hsl(var(--brand-gold))]">
          {product.name}
        </Link>
        <p className="line-clamp-1 text-xs text-muted-foreground">{product.style.split("-").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ")}</p>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="font-display text-lg font-semibold">{formatPrice(product.price)}</span>
          {sale && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice ?? product.price)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
