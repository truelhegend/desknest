"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus, Scale, ShoppingBag } from "lucide-react";
import { CartIcon } from "@/components/shared/cart-icon";
import { toast } from "sonner";
import { useCartStore } from "@/lib/store/cart-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { useComparisonStore } from "@/lib/store/comparison-store";
import { useUIStore } from "@/lib/store/ui-store";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { ProductData } from "@/types";

export function BuyBox({ product }: { product: ProductData }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const compareIds = useComparisonStore((s) => s.ids);
  const toggleCompare = useComparisonStore((s) => s.toggle);

  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState(product.colors[0] ?? "");

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const outOfStock = product.stock <= 0;

  const handleAdd = (openDrawer = true) => {
    addItem(
      {
        id: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0],
        price: product.price,
        color,
      },
      quantity
    );
    toast.success(`${product.name} added to cart`);
    if (openDrawer) openCart();
  };

  const handleWishlist = () => {
    toggleWishlist(product.id);
    toast(isWishlisted ? "Removed from wishlist" : "Saved to wishlist");
  };

  const handleCompare = () => {
    const result = toggleCompare(product.id);
    if (result.full) toast.error("You can compare up to 4 products.");
    else toast(result.added ? "Added to comparison" : "Removed from comparison");
  };

  const handleBuyNow = () => {
    handleAdd(false);
    router.push("/checkout");
  };

  return (
    <div className="space-y-6">
      {product.colors.length > 1 && (
        <div>
          <p className="mb-2 text-sm font-medium">
            Style: <span className="text-muted-foreground">{color || "Select"}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-all",
                  color === c
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background text-muted-foreground hover:border-[hsl(var(--brand-pink))] hover:text-foreground"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-medium">Quantity</p>
        <div className="flex items-center rounded-full border w-fit">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-accent"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-base font-semibold">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => Math.min(99, q + 1))}
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-accent"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        {product.stock <= 10 && product.stock > 0 && (
          <p className="mt-2 text-xs font-medium text-amber-600">
            Only {product.stock} left in stock
          </p>
        )}
      </div>

      {outOfStock ? (
        <Button disabled size="lg" className="w-full">
          Out of Stock
        </Button>
      ) : (
        <div className="grid gap-3">
          <Button size="lg" onClick={() => handleAdd(true)} className="w-full">
            <CartIcon className="h-5 w-5" />
            Add to Cart — {formatPrice(product.price * quantity)}
          </Button>
          <Button size="lg" variant="gold" onClick={handleBuyNow} className="w-full">
            <ShoppingBag className="h-5 w-5" />
            Buy It Now
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={handleWishlist}>
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-current text-[hsl(var(--brand-pink))]")} />
          {isWishlisted ? "Saved" : "Wishlist"}
        </Button>
        <Button variant="outline" onClick={handleCompare}>
          <Scale className={cn("h-4 w-4", isCompared && "text-[hsl(var(--brand-gold))]")} />
          {isCompared ? "Comparing" : "Compare"}
        </Button>
      </div>

      <div className="rounded-2xl border bg-secondary/60 p-4 text-sm">
        <ul className="space-y-2 text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="text-emerald-600">✓</span> Free shipping on orders over $50
          </li>
          <li className="flex items-center gap-2">
            <span className="text-emerald-600">✓</span> 30-day happiness guarantee
          </li>
          <li className="flex items-center gap-2">
            <span className="text-emerald-600">✓</span> Eco-friendly, recyclable paper
          </li>
        </ul>
      </div>
    </div>
  );
}
