"use client";

import Image from "next/image";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowUpDown, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

const THUMB_IMAGES = [
  "/images/product-1.jfif",
  "/images/product-2.png",
  "/images/product-3.jfif",
  "/images/product-4.jfif",
  "/images/product-5.jfif",
  "/images/product-6.jfif",
  "/images/product-7.png",
  "/images/product-8.jfif",
];

export function ShopControls({ total }: { total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sort = searchParams.get("sort") ?? "newest";
  const hasFilters = Boolean(searchParams.get("style") || searchParams.get("q"));

  const update = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  };

  const clearAll = () => router.push(pathname);

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          {THUMB_IMAGES.slice(0, Math.min(total, THUMB_IMAGES.length)).map((src, i) => (
            <div
              key={src}
              className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-background"
            >
              <Image
                src={src}
                alt={`Organizer ${i + 1}`}
                width={32}
                height={32}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
          {total > THUMB_IMAGES.length && (
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-secondary text-[10px] font-semibold text-muted-foreground">
              +{total - THUMB_IMAGES.length}
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{total}</span>{" "}
          {total === 1 ? "organizer" : "organizers"}
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="ml-3 inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5 text-xs font-medium transition-colors hover:border-[hsl(var(--brand-pink))] hover:text-foreground"
            >
              Clear filters <X className="h-3 w-3" />
            </button>
          )}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
        <Select value={sort} onValueChange={(v) => update("sort", v === "newest" ? null : v)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
