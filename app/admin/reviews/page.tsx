"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Check, Package, ShieldAlert, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { formatDate, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/shared/rating-stars";
import type { ReviewData } from "@/types";

type AdminReview = ReviewData & { productName: string; productSlug: string };

type Filter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

export default function AdminReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/admin/reviews?status=${filter}`)
      .then(async (res) => {
        if (res.status === 403) {
          toast.error("Admin access required.");
          router.replace("/");
          return [];
        }
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load reviews.");
        return json as AdminReview[];
      })
      .then(setReviews)
      .catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load reviews."))
      .finally(() => setLoading(false));
  }, [filter, router]);

  async function setStatus(review: AdminReview, status: "APPROVED" | "REJECTED") {
    setBusyId(review.id);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update review.");
      setReviews((prev) => prev.map((r) => (r.id === review.id ? { ...r, status } : r)));
      toast.success(status === "APPROVED" ? "Review approved." : "Review rejected.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update review.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(review: AdminReview) {
    setBusyId(review.id);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete review.");
      setReviews((prev) => prev.filter((r) => r.id !== review.id));
      toast.success("Review deleted.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete review.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--brand-gold))]">
            Admin
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Review Moderation</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Approve, reject or delete customer reviews.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/products">
              <Package className="mr-1.5 h-4 w-4" /> Products
            </Link>
          </Button>
          <div className="flex gap-1 rounded-full border bg-card p-1">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  filter === f.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-secondary" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="mt-8 rounded-2xl border bg-card px-6 py-16 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-display text-lg font-semibold">No reviews here</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different filter.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-2xl border bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border bg-secondary">
                    <AvatarImage src={review.user?.image ?? undefined} alt={review.user?.name ?? "Reviewer"} />
                    <AvatarFallback>{getInitials(review.user?.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{review.user?.name ?? "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <RatingStars rating={review.rating} size={15} />
                  <Badge
                    variant={
                      review.status === "APPROVED"
                        ? "default"
                        : review.status === "REJECTED"
                          ? "outline"
                          : "gold"
                    }
                  >
                    {review.status}
                  </Badge>
                </div>
              </div>

              <Link
                href={`/product/${review.productSlug}`}
                className="mt-3 inline-block text-xs font-medium text-[hsl(var(--brand-gold))] hover:underline"
              >
                {review.productName}
              </Link>

              {review.title && (
                <h3 className="mt-2 font-display text-base font-semibold">{review.title}</h3>
              )}
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>

              {review.images.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {review.images.map((img, i) => (
                    <Image
                      key={i}
                      src={img}
                      alt=""
                      width={64}
                      height={64}
                      unoptimized
                      className="h-16 w-16 rounded-lg border object-cover"
                    />
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {review.status !== "APPROVED" && (
                  <Button
                    size="sm"
                    variant="default"
                    disabled={busyId === review.id}
                    onClick={() => setStatus(review, "APPROVED")}
                  >
                    <Check className="mr-1.5 h-4 w-4" /> Approve
                  </Button>
                )}
                {review.status !== "REJECTED" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === review.id}
                    onClick={() => setStatus(review, "REJECTED")}
                  >
                    <X className="mr-1.5 h-4 w-4" /> Reject
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-500 hover:text-red-600"
                  disabled={busyId === review.id}
                  onClick={() => remove(review)}
                >
                  <Trash2 className="mr-1.5 h-4 w-4" /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
