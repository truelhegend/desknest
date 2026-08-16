import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type RatingStarsProps = {
  rating: number;
  size?: number;
  className?: string;
  showValue?: boolean;
};

export function RatingStars({ rating, size = 16, className, showValue = false }: RatingStarsProps) {
  const rounded = Math.round(rating * 2) / 2;

  return (
    <div className={cn("flex items-center gap-1", className)} aria-label={`Rated ${rating} out of 5`}>
      <div className="flex items-center">
        {[0, 1, 2, 3, 4].map((i) => {
          const fill = Math.max(0, Math.min(1, rounded - i));
          const isHalf = fill > 0 && fill < 1;
          const filled = fill >= 1;
          if (isHalf) {
            return (
              <span key={i} className="relative inline-flex" style={{ width: size, height: size }}>
                <Star size={size} className="absolute inset-0 fill-muted text-muted-foreground/30" />
                <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                  <Star
                    size={size}
                    className="fill-[hsl(var(--brand-gold))] text-[hsl(var(--brand-gold))]"
                  />
                </span>
              </span>
            );
          }
          return (
            <Star
              key={i}
              size={size}
              className={cn(
                filled
                  ? "fill-[hsl(var(--brand-gold))] text-[hsl(var(--brand-gold))]"
                  : "fill-muted text-muted-foreground/30"
              )}
            />
          );
        })}
      </div>
      {showValue && <span className="text-sm font-medium text-muted-foreground">{rating.toFixed(1)}</span>}
    </div>
  );
}
