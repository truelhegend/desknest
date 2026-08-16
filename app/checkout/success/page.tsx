"use client";

import { useEffect, useState } from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import type { OrderData } from "@/types";

function SuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId && !sessionId) return;
    const query = new URLSearchParams();
    if (sessionId) query.set("session_id", sessionId);
    if (orderId) query.set("orderId", orderId);
    fetch(`/api/checkout/order?${query.toString()}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load your order.");
        setOrder(data as OrderData);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load your order."));
  }, [orderId, sessionId]);

  return (
    <section className="px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card px-6 py-12 text-center">
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl border bg-secondary">
            <Image
              src="/images/product-8.jfif"
              alt="DeskNest organizer"
              width={96}
              height={96}
              className="h-full w-full object-cover"
            />
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            Thank you for your order!
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {error
              ? error
              : order
                ? `Order ${order.orderNumber} is confirmed. We've emailed your receipt and we'll let you know as soon as it ships.`
                : "Your order is being processed. We'll email your receipt shortly."}
          </p>

          {order && (
            <div className="mt-4 w-full rounded-2xl border bg-background p-6 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  Order <span className="text-[hsl(var(--brand-gold))]">{order.orderNumber}</span>
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
              </div>

              <ul className="mt-4 divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 py-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-secondary">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={56}
                          height={56}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Qty {item.quantity}
                        {item.color ? ` · ${item.color}` : ""}
                      </p>
                    </div>
                    <p className="text-sm">{formatPrice(item.price * item.quantity)}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex justify-between border-t border-border pt-4 text-base font-semibold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/shop">Continue Shopping</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/track-order">Track Your Order</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <>
      <PageHeader eyebrow="Checkout" title="Order received" description="" />
      <Suspense>
        <SuccessInner />
      </Suspense>
    </>
  );
}
