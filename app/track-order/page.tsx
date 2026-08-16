"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { formatPrice, formatDate } from "@/lib/utils";
import { ORDER_STATUS_FLOW } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { OrderData } from "@/types";

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setOrder(null);
    setSearched(false);
    try {
      const res = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No order found.");
      setOrder(data as OrderData);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }

  const currentIndex = order
    ? ORDER_STATUS_FLOW.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <>
      <PageHeader
        eyebrow="Order Tracking"
        title="Track your order"
        description="Enter your order number and the email you used at checkout to see live status."
      />

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border bg-card p-6 sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="orderNumber">Order number</Label>
              <Input
                id="orderNumber"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="DN-100234"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>
          <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto" disabled={loading}>
            {loading ? "Searching…" : "Track Order"}
          </Button>
        </form>

        {searched && !order && !loading && (
          <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border bg-card py-16 text-center">
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl border bg-secondary">
              <Image
                src="/images/product-7.png"
                alt="DeskNest organizer"
                width={80}
                height={80}
                className="h-full w-full object-cover opacity-60"
              />
            </div>
            <div>
              <p className="font-display text-xl font-semibold">No order found</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Double-check your order number and email. Orders appear right after checkout.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/contact">Contact Support</Link>
            </Button>
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-6">
            <div className="rounded-2xl border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Order number
                  </p>
                  <p className="font-display text-2xl font-semibold">{order.orderNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Placed on
                  </p>
                  <p className="text-sm font-medium">{formatDate(order.createdAt)}</p>
                </div>
              </div>

              {/* Status stepper */}
              <div className="mt-8">
                <div className="flex items-center">
                  {ORDER_STATUS_FLOW.map((step, i) => {
                    const done = i <= currentIndex;
                    const active = i === currentIndex;
                    return (
                      <div
                        key={step.key}
                        className="flex flex-1 flex-col items-center"
                        style={{ flex: i === 0 ? 0 : 1 }}
                      >
                        {i > 0 && (
                          <span
                            className={`-ml-2 mr-2 h-0.5 flex-1 ${done ? "bg-[hsl(var(--brand-gold))]" : "bg-border"}`}
                            style={{ width: "100%" }}
                          />
                        )}
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                            done
                              ? "border-[hsl(var(--brand-gold))] bg-[hsl(var(--brand-gold))] text-white"
                              : "border-border bg-background text-muted-foreground"
                          }`}
                        >
                          {done ? <Check className="h-4 w-4" /> : i + 1}
                        </span>
                        <span
                          className={`mt-2 hidden text-center text-xs font-medium sm:block ${
                            active ? "text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-4 text-center text-sm text-muted-foreground">
                  {ORDER_STATUS_FLOW[currentIndex]?.description}
                </p>
              </div>
            </div>

            {/* Items */}
            <div className="rounded-2xl border bg-card p-6">
              <h2 className="font-display text-lg font-semibold">Items</h2>
              <ul className="mt-4 divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 py-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-secondary">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">
                        {item.slug ? (
                          <Link href={`/product/${item.slug}`} className="hover:underline">
                            {item.name}
                          </Link>
                        ) : (
                          item.name
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty {item.quantity}
                        {item.color ? ` · ${item.color}` : ""}
                      </p>
                    </div>
                    <p className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-2 space-y-1 border-t border-border pt-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span>
                </div>
                <div className="flex justify-between pt-1 text-base font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 rounded-2xl border bg-card p-6 text-center">
              <p className="text-sm text-muted-foreground">
                Have a question about this order?
              </p>
              <Button asChild variant="outline">
                <Link href="/contact">Contact Support</Link>
              </Button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
