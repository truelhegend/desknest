"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { useUIStore } from "@/lib/store/ui-store";
import { useCartStore } from "@/lib/store/cart-store";
import { formatPrice } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import type { ProductData } from "@/types";

export function WishlistDrawer() {
  const { ids, remove } = useWishlistStore();
  const { wishlistOpen, closeWishlist } = useUIStore();
  const addItem = useCartStore((s) => s.addItem);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!wishlistOpen || ids.length === 0) {
      setProducts([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/products?ids=${ids.join(",")}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [wishlistOpen, ids]);

  const wishlistProducts = products.filter((p) => ids.includes(p.id));

  return (
    <Sheet open={wishlistOpen} onOpenChange={(open) => !open && closeWishlist()}>
      <SheetContent className="flex w-full max-w-md flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b px-6 py-4 text-left">
          <SheetTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Wishlist
            <span className="ml-auto text-sm font-normal text-muted-foreground">
              {wishlistProducts.length} saved
            </span>
          </SheetTitle>
          <SheetDescription className="sr-only">Your saved products.</SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="flex-1 animate-pulse space-y-4 px-6 py-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="h-24 w-24 rounded-xl bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-muted" />
                  <div className="h-4 w-1/3 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : wishlistProducts.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl border bg-secondary">
              <Image
                src="/images/product-5.jfif"
                alt="DeskNest organizer"
                width={96}
                height={96}
                className="h-full w-full object-cover opacity-60"
              />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">Your wishlist is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Tap the heart on any product to save it here.
              </p>
            </div>
            <Button asChild onClick={closeWishlist}>
              <Link href="/shop">Browse Organizers</Link>
            </Button>
          </div>
        ) : (
          <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-6 py-4">
            {wishlistProducts.map((product) => (
              <div key={product.id} className="flex gap-4">
                <Link
                  href={`/product/${product.slug}`}
                  onClick={closeWishlist}
                  className="block h-24 w-24 shrink-0 overflow-hidden rounded-xl border bg-secondary"
                >
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    width={96}
                    height={96}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={closeWishlist}
                      className="line-clamp-2 text-sm font-semibold leading-snug hover:underline"
                    >
                      {product.name}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Remove ${product.name} from wishlist`}
                      onClick={() => remove(product.id)}
                      className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold">{formatPrice(product.price)}</p>
                  <div className="mt-auto pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        addItem({
                          id: product.id,
                          slug: product.slug,
                          name: product.name,
                          image: product.images[0],
                          price: product.price,
                          color: product.colors[0],
                        });
                        closeWishlist();
                      }}
                    >
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
