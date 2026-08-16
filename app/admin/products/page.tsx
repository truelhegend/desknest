"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Edit, Package, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";
import { PRODUCT_STYLES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ProductData } from "@/types";

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/products")
      .then(async (res) => {
        if (res.status === 403) {
          toast.error("Admin access required.");
          router.replace("/");
          return [];
        }
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load products.");
        return json as ProductData[];
      })
      .then(setProducts)
      .catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load products."))
      .finally(() => setLoading(false));
  }, [router]);

  async function removeProduct(product: ProductData) {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete product.");
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast.success("Product deleted.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete product.");
    } finally {
      setBusyId(null);
    }
  }

  const styleLabel = (value: string) =>
    PRODUCT_STYLES.find((s) => s.value === value)?.label ?? value;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/reviews" className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> Admin Dashboard
          </Link>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your product catalog.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="mr-2 h-4 w-4" /> Add Product
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-secondary" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 rounded-2xl border bg-card px-6 py-16 text-center">
          <Package className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-display text-lg font-semibold">No products yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Add your first product to get started.</p>
          <Button asChild className="mt-4">
            <Link href="/admin/products/new">Add Product</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div key={product.id} className="group rounded-2xl border bg-card p-4 transition-shadow hover:shadow-md">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary">
                <Image
                  src={product.images[0] ?? "/images/product-1.jfif"}
                  alt={product.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
                <div className="absolute left-2 top-2 flex gap-1">
                  {product.isFeatured && <Badge variant="gold">Featured</Badge>}
                  {product.isNew && <Badge variant="default">New</Badge>}
                </div>
              </div>
              <div className="mt-3">
                <h3 className="font-display text-base font-semibold leading-tight">{product.name}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{styleLabel(product.style)}</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-semibold">{formatPrice(product.price)}</span>
                  {product.compareAtPrice && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatPrice(product.compareAtPrice)}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Stock: {product.stock} · {product.reviewCount} reviews
                </p>
              </div>
              <div className="mt-3 flex gap-2">
                <Button asChild size="sm" variant="outline" className="flex-1">
                  <Link href={`/admin/products/${product.id}`}>
                    <Edit className="mr-1.5 h-3.5 w-3.5" /> Edit
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-500 hover:text-red-600"
                  disabled={busyId === product.id}
                  onClick={() => removeProduct(product)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
