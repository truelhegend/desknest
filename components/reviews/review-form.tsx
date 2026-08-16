"use client";

import { useState } from "react";
import Image from "next/image";
import { Star, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ReviewImageUploader } from "@/components/reviews/review-image-uploader";

type ReviewFormProps = {
  productId: string;
  productName: string;
  productSlug: string;
  isLoggedIn: boolean;
  onSubmitted?: () => void;
};

export function ReviewForm({
  productId,
  productName,
  productSlug,
  isLoggedIn,
  onSubmitted,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border bg-secondary/50 px-6 py-10 text-center">
        <div className="relative h-16 w-16 overflow-hidden rounded-2xl border bg-secondary">
          <Image
            src="/images/product-2.png"
            alt="DeskNest organizer"
            width={64}
            height={64}
            className="h-full w-full object-cover opacity-60"
          />
        </div>
        <div>
          <p className="font-display text-lg font-semibold">Share your experience</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to write a review of the {productName}.
          </p>
        </div>
        <Button asChild>
          <Link href={`/login?callbackUrl=${encodeURIComponent(`/product/${productSlug}`)}`}>
            Sign in to review
          </Link>
        </Button>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a star rating.");
      return;
    }
    if (!comment.trim()) {
      toast.error("Please write a short review.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, comment, images }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Submission failed");
      toast.success("Review submitted! It will appear once approved.");
      setRating(0);
      setTitle("");
      setComment("");
      setImages([]);
      onSubmitted?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit your review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border bg-card p-6">
      <div>
        <Label className="mb-2 block">Your rating</Label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  "h-7 w-7 transition-colors",
                  star <= (hoverRating || rating)
                    ? "fill-[hsl(var(--brand-gold))] text-[hsl(var(--brand-gold))]"
                    : "fill-muted text-muted-foreground/30"
                )}
              />
            </button>
          ))}
          <span className="ml-2 text-sm font-medium text-muted-foreground">
            {rating > 0 ? `${rating} out of 5` : "Tap a star to rate"}
          </span>
        </div>
      </div>

      <div>
        <Label htmlFor="review-title" className="mb-2 block">
          Title <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="review-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Great organizer, so pretty!"
          maxLength={100}
        />
      </div>

      <div>
        <Label htmlFor="review-comment" className="mb-2 block">
          Review <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tell others about the quality, design and how it keeps your desk tidy…"
          rows={4}
          required
        />
      </div>

      <div>
        <Label className="mb-2 block">Photos (optional)</Label>
        <ReviewImageUploader value={images} onChange={setImages} disabled={submitting} />
      </div>

      <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? "Submitting…" : "Submit Review"}
      </Button>
    </form>
  );
}
