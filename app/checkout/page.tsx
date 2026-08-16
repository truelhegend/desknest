"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { useCartStore } from "@/lib/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_RATE } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

type AddressForm = {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
};

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const clearCart = useCartStore((s) => s.clearCart);

  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [address, setAddress] = useState<AddressForm>({
    fullName: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "US",
    phone: "",
  });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (searchParams.get("cancelled") === "1") {
      toast.info("Checkout cancelled — your cart is still saved.");
    }
  }, [searchParams]);

  const shipping = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE;
  }, [subtotal]);

  const total = subtotal + shipping;

  function setField(field: keyof AddressForm, value: string) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (items.length === 0) return;
    setPlacing(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          email,
          shippingAddress: address,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed.");
      if (data.demo) {
        clearCart();
        toast.success(`Demo order ${data.orderNumber} placed!`);
        router.push(`/checkout/success?orderId=${data.orderId}`);
      } else if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("Unexpected checkout response.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Checkout failed.");
      setPlacing(false);
    }
  }

  if (items.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Checkout" title="Your cart is empty" />
        <section className="px-4 pb-24 sm:px-6">
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border bg-card px-6 py-16 text-center">
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl border bg-secondary">
              <Image
                src="/images/product-2.png"
                alt="DeskNest organizer"
                width={80}
                height={80}
                className="h-full w-full object-cover opacity-60"
              />
            </div>
            <h2 className="font-display text-xl font-semibold">Nothing to check out yet</h2>
            <p className="text-sm text-muted-foreground">
              Add a beautiful organizer to your cart first.
            </p>
            <Button asChild size="lg">
              <Link href="/shop">Shop Organizers</Link>
            </Button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Almost there"
        title="Checkout"
        description="You're one step away from a beautifully organized desk."
      />

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          {/* Left: details */}
          <div className="space-y-8">
            <div className="rounded-2xl border bg-card p-6 sm:p-8">
              <h2 className="font-display text-lg font-semibold">Contact</h2>
              <div className="mt-4 space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="rounded-2xl border bg-card p-6 sm:p-8">
              <h2 className="font-display text-lg font-semibold">Shipping address</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full name *</Label>
                  <Input
                    id="fullName"
                    required
                    value={address.fullName}
                    onChange={(e) => setField("fullName", e.target.value)}
                    placeholder="Jane Doe"
                    autoComplete="name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={address.phone ?? ""}
                    onChange={(e) => setField("phone", e.target.value)}
                    placeholder="(555) 555-0100"
                    autoComplete="tel"
                  />
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <Label htmlFor="street">Street address *</Label>
                <Input
                  id="street"
                  required
                  value={address.street}
                  onChange={(e) => setField("street", e.target.value)}
                  placeholder="123 Main Street"
                  autoComplete="address-line1"
                />
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    required
                    value={address.city}
                    onChange={(e) => setField("city", e.target.value)}
                    placeholder="Portland"
                    autoComplete="address-level2"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State / Province</Label>
                  <Input
                    id="state"
                    value={address.state}
                    onChange={(e) => setField("state", e.target.value)}
                    placeholder="OR"
                    autoComplete="address-level1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip">ZIP / Postal code *</Label>
                  <Input
                    id="zip"
                    required
                    value={address.zip}
                    onChange={(e) => setField("zip", e.target.value)}
                    placeholder="97201"
                    autoComplete="postal-code"
                  />
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Input
                  id="country"
                  required
                  value={address.country}
                  onChange={(e) => setField("country", e.target.value)}
                  placeholder="US"
                  autoComplete="country-name"
                />
              </div>
            </div>

            <div className="rounded-2xl border bg-card p-6 sm:p-8">
              <h2 className="font-display text-lg font-semibold">Order notes (optional)</h2>
              <div className="mt-4 space-y-2">
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Gift message, delivery instructions…"
                />
              </div>
            </div>
          </div>

          {/* Right: summary */}
          <aside className="h-fit rounded-2xl border bg-card p-6 sm:p-8 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-semibold">Order summary</h2>
            <ul className="mt-4 divide-y divide-border">
              {items.map((item) => (
                <li key={`${item.id}::${item.color ?? ""}`} className="flex items-center gap-4 py-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-secondary">
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={64}
                      height={64}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{item.name}</p>
                    {item.color && <p className="text-xs text-muted-foreground">{item.color}</p>}
                  </div>
                  <p className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>

            <Separator />

            <div className="space-y-1.5 pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? "Free" : formatPrice(shipping)}
                  {shipping > 0 && (
                    <span className="ml-1 block text-xs">
                      Free over {formatPrice(FREE_SHIPPING_THRESHOLD)}
                    </span>
                  )}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Button type="submit" size="lg" className="mt-6 w-full" disabled={placing}>
              {placing ? "Placing order…" : `Place order · ${formatPrice(total)}`}
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Secure checkout · 30-day happiness guarantee
            </p>
          </aside>
        </form>
      </section>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense>
      <CheckoutContent />
    </Suspense>
  );
}
