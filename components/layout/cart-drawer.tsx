"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { CartIcon } from "@/components/shared/cart-icon";
import { useCartStore } from "@/lib/store/cart-store";
import { useUIStore } from "@/lib/store/ui-store";
import { formatPrice, cn } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function CartDrawer() {
  const { items, removeItem, updateQuantity, subtotal } = useCartStore();
  const { cartOpen, closeCart } = useUIStore();

  const total = subtotal();
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const progress = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <Sheet open={cartOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent className="flex w-full max-w-md flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b px-6 py-4 text-left">
          <SheetTitle className="flex items-center gap-2">
            <CartIcon className="h-5 w-5" />
            Your Cart
            <span className="ml-auto text-sm font-normal text-muted-foreground">
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
          </SheetTitle>
          <SheetDescription className="sr-only">Review the items in your cart.</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl border bg-secondary">
              <Image
                src="/images/product-1.jfif"
                alt="DeskNest organizer"
                width={96}
                height={96}
                className="h-full w-full object-cover opacity-60"
              />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Beautiful organizers are waiting for a good home.
              </p>
            </div>
            <Button asChild onClick={closeCart}>
              <Link href="/shop">Continue Shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="border-b px-6 py-4">
              <p className="text-sm text-muted-foreground">
                {remaining > 0 ? (
                  <>
                    Add{" "}
                    <span className="font-semibold text-[hsl(var(--brand-gold))]">
                      {formatPrice(remaining)}
                    </span>{" "}
                    more for free shipping
                  </>
                ) : (
                  <span className="font-medium text-emerald-600">You&apos;ve unlocked free shipping!</span>
                )}
              </p>
              <Progress value={progress} className="mt-2 h-1.5" />
            </div>

            <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-6 py-4">
              {items.map((item) => (
                <div key={`${item.id}::${item.color ?? ""}`} className="flex gap-4">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeCart}
                    className="block h-24 w-24 shrink-0 overflow-hidden rounded-xl border bg-secondary"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={96}
                      height={96}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="line-clamp-2 text-sm font-semibold leading-snug hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(item.id, item.color)}
                        className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {item.color && (
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.color}</p>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateQuantity(item.id, item.color, item.quantity - 1)}
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-accent",
                            item.quantity <= 1 && "pointer-events-none opacity-40"
                          )}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQuantity(item.id, item.color, item.quantity + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-accent"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t px-6 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="font-display text-lg font-semibold">{formatPrice(total)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Shipping and taxes calculated at checkout.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" asChild onClick={closeCart}>
                  <Link href="/shop">Continue Shopping</Link>
                </Button>
                <Button className="flex-1" asChild onClick={closeCart}>
                  <Link href="/checkout">Proceed to Checkout</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
