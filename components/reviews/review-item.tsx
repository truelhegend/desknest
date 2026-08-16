"use client";

import { useState } from "react";
import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { formatDate, getInitials } from "@/lib/utils";
import { RatingStars } from "@/components/shared/rating-stars";
import { ImageLightbox } from "@/components/shared/image-lightbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ReviewData } from "@/types";

export function ReviewItem({ review }: { review: ReviewData }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const hasImages = review.images.length > 0;

  return (
    <article className="rounded-2xl border bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border bg-secondary">
            <AvatarImage src={review.user?.image ?? undefined} alt={review.user?.name ?? "Reviewer"} />
            <AvatarFallback>{getInitials(review.user?.name)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              {review.user?.name ?? "Verified Customer"}
              {review.isVerified && (
                <span title="Verified purchase" className="text-emerald-500">
                  <BadgeCheck className="h-4 w-4" />
                </span>
              )}
            </p>
            <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        <RatingStars rating={review.rating} size={15} />
      </div>

      {review.title && (
        <h3 className="mt-4 font-display text-base font-semibold">{review.title}</h3>
      )}
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>

      {hasImages && (
        <div className="mt-4 flex flex-wrap gap-2.5">
          {review.images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setLightboxIndex(i);
                setLightboxOpen(true);
              }}
              className="h-20 w-20 overflow-hidden rounded-xl border transition-transform hover:scale-105"
              aria-label={`Open review image ${i + 1}`}
            >
              <Image
                src={img}
                alt=""
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <ImageLightbox
        open={lightboxOpen}
        images={review.images.map((src) => ({ src }))}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
      />
    </article>
  );
}
