"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Link2, X } from "lucide-react";
import { useComparisonStore } from "@/lib/store/comparison-store";
import { useUIStore } from "@/lib/store/ui-store";
import { Button } from "@/components/ui/button";
import type { ProductData } from "@/types";

export function ComparisonBar() {
  const { ids, clear } = useComparisonStore();
  const openComparison = useUIStore((s) => s.openComparison);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (ids.length >= 2) {
      fetch(`/api/products?ids=${ids.join(",")}`)
        .then((r) => r.json())
        .then(setProducts)
        .catch(() => {});
    } else {
      setProducts([]);
    }
  }, [ids]);

  useEffect(() => {
    setVisible(ids.length >= 2);
  }, [ids.length]);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4">
      <div className="mx-auto flex max-w-3xl items-center gap-4 rounded-2xl border bg-background/95 p-3 shadow-2xl shadow-black/10 backdrop-blur">
        <Link2 className="h-5 w-5 shrink-0 text-[hsl(var(--brand-gold))]" />
        <div className="flex flex-1 items-center gap-2 overflow-x-auto">
          {products.map((p) => (
            <div key={p.id} className="relative shrink-0">
              <Image
                src={p.images[0]}
                alt={p.name}
                width={44}
                height={44}
                className="h-11 w-11 rounded-lg border object-cover"
              />
            </div>
          ))}
          {products.length === 0 &&
            ids.map((id) => <div key={id} className="h-11 w-11 animate-pulse rounded-lg bg-muted" />)}
          <span className="ml-2 hidden whitespace-nowrap text-sm font-medium text-muted-foreground sm:block">
            {ids.length} products selected
          </span>
        </div>
        <Button size="sm" onClick={openComparison}>
          Compare Now
        </Button>
        <button
          type="button"
          onClick={clear}
          aria-label="Clear comparison"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
