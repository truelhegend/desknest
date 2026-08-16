"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { PRODUCT_STYLES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import type { ProductData } from "@/types";

type ProductFormData = {
  name: string;
  tagline: string;
  description: string;
  price: string;
  compareAtPrice: string;
  style: string;
  category: string;
  stock: string;
  isFeatured: boolean;
  isNew: boolean;
  images: string[];
  colors: string[];
  features: string[];
};

const EMPTY_FORM: ProductFormData = {
  name: "",
  tagline: "",
  description: "",
  price: "",
  compareAtPrice: "",
  style: "pink-chic",
  category: "Desk Organizer",
  stock: "100",
  isFeatured: false,
  isNew: false,
  images: [],
  colors: [],
  features: [],
};

export function ProductForm({ product }: { product?: ProductData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<ProductFormData>(
    product
      ? {
          name: product.name,
          tagline: product.tagline ?? "",
          description: product.description,
          price: (product.price / 100).toString(),
          compareAtPrice: product.compareAtPrice ? (product.compareAtPrice / 100).toString() : "",
          style: product.style,
          category: product.category,
          stock: product.stock.toString(),
          isFeatured: product.isFeatured,
          isNew: product.isNew,
          images: product.images,
          colors: product.colors,
          features: product.features,
        }
      : EMPTY_FORM
  );
  const [newImage, setNewImage] = useState("");
  const [newColor, setNewColor] = useState("");
  const [newFeature, setNewFeature] = useState("");

  const isEditing = !!product;

  function addToList(field: "images" | "colors" | "features", value: string, setter: (v: string) => void) {
    if (!value.trim()) return;
    setForm((prev) => ({ ...prev, [field]: [...prev[field], value.trim()] }));
    setter("");
  }

  function removeFromList(field: "images" | "colors" | "features", index: number) {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const url = isEditing ? `/api/admin/products/${product.id}` : "/api/admin/products";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product.");
      toast.success(isEditing ? "Product updated." : "Product created.");
      router.push("/admin/products");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save product.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/admin/products" className="rounded-full border p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            {isEditing ? "Edit Product" : "New Product"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEditing ? "Update product details below." : "Fill in the details to create a new product."}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Basic Info</h2>
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Pink Chic Desk Organizer" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Input id="tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Short catchy line" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea id="description" required rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Detailed product description..." />
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Pricing & Stock</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="price">Price ($) *</Label>
                <Input id="price" type="number" step="0.01" min="0" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="32.00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="compareAt">Compare at ($)</Label>
                <Input id="compareAt" type="number" step="0.01" min="0" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} placeholder="45.00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Input id="stock" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Images</h2>
            <p className="text-xs text-muted-foreground">Paste image URLs (from Uploadthing or public URLs) and press Add.</p>
            <div className="flex gap-2">
              <Input value={newImage} onChange={(e) => setNewImage(e.target.value)} placeholder="https://..." onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addToList("images", newImage, setNewImage); } }} />
              <Button type="button" variant="outline" onClick={() => addToList("images", newImage, setNewImage)}>Add</Button>
            </div>
            {form.images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.images.map((img, i) => (
                  <button key={i} type="button" onClick={() => removeFromList("images", i)} className="group relative h-16 w-16 overflow-hidden rounded-lg border bg-secondary">
                    <Image src={img} alt="" fill unoptimized className="object-cover" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">Remove</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Colors</h2>
            <div className="flex gap-2">
              <Input value={newColor} onChange={(e) => setNewColor(e.target.value)} placeholder="e.g. Blush Pink" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addToList("colors", newColor, setNewColor); } }} />
              <Button type="button" variant="outline" onClick={() => addToList("colors", newColor, setNewColor)}>Add</Button>
            </div>
            {form.colors.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.colors.map((c, i) => (
                  <button key={i} type="button" onClick={() => removeFromList("colors", i)} className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500">
                    {c} &times;
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Features</h2>
            <div className="flex gap-2">
              <Input value={newFeature} onChange={(e) => setNewFeature(e.target.value)} placeholder="e.g. Eco-Friendly Paper" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addToList("features", newFeature, setNewFeature); } }} />
              <Button type="button" variant="outline" onClick={() => addToList("features", newFeature, setNewFeature)}>Add</Button>
            </div>
            {form.features.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.features.map((f, i) => (
                  <button key={i} type="button" onClick={() => removeFromList("features", i)} className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500">
                    {f} &times;
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Organization</h2>
            <div className="space-y-2">
              <Label>Style *</Label>
              <div className="flex flex-wrap gap-2">
                {PRODUCT_STYLES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setForm({ ...form, style: s.value })}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      form.style === s.value
                        ? "border-[hsl(var(--brand-gold))] bg-[hsl(var(--brand-gold))]/10 text-[hsl(var(--brand-gold))]"
                        : "text-muted-foreground hover:border-foreground hover:text-foreground"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input id="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox id="featured" checked={form.isFeatured} onCheckedChange={(c) => setForm({ ...form, isFeatured: c === true })} />
                <Label htmlFor="featured" className="text-sm font-medium">Featured product</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="new" checked={form.isNew} onCheckedChange={(c) => setForm({ ...form, isNew: c === true })} />
                <Label htmlFor="new" className="text-sm font-medium">Mark as new</Label>
              </div>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {isEditing ? "Save Changes" : "Create Product"}
          </Button>
        </div>
      </div>
    </form>
  );
}
