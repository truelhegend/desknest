"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { ProductForm } from "@/components/admin/product-form";
import type { ProductData } from "@/types";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/products/${params.id}`)
      .then(async (res) => {
        if (res.status === 403) {
          toast.error("Admin access required.");
          router.replace("/");
          return null;
        }
        if (!res.ok) throw new Error("Product not found.");
        return res.json();
      })
      .then(setProduct)
      .catch((e) => {
        toast.error(e instanceof Error ? e.message : "Failed to load product.");
        router.replace("/admin/products");
      })
      .finally(() => setLoading(false));
  }, [params.id, router]);

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-secondary" />
          <div className="h-96 animate-pulse rounded-2xl bg-secondary" />
        </div>
      </section>
    );
  }

  if (!product) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <ProductForm product={product} />
    </section>
  );
}
