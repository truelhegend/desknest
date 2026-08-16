"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog";

export type LightboxImage = {
  src: string;
  alt?: string;
};

type ImageLightboxProps = {
  open: boolean;
  images: LightboxImage[];
  initialIndex?: number;
  onClose: () => void;
  onIndexChange?: (index: number) => void;
};

export function ImageLightbox({
  open,
  images,
  initialIndex = 0,
  onClose,
  onIndexChange,
}: ImageLightboxProps) {
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex, open]);

  const goTo = useCallback(
    (next: number) => {
      if (images.length === 0) return;
      const clamped = (next + images.length) % images.length;
      setIndex(clamped);
      onIndexChange?.(clamped);
    },
    [images.length, onIndexChange]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        goTo(index + 1);
      } else if (e.key === "ArrowLeft") {
        goTo(index - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, goTo, onClose]);

  const current = images[index];
  const multi = images.length > 1;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogOverlay className="bg-black/85 backdrop-blur-sm" />
      <DialogContent className="max-w-5xl border-none bg-transparent p-0 shadow-none sm:rounded-3xl" hideCloseButton={true}>
        <DialogTitle className="sr-only">Image viewer</DialogTitle>
        <div className="relative flex h-[82vh] flex-col items-center justify-center">
          <button
            type="button"
            aria-label="Close image viewer"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {multi && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => goTo(index - 1)}
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => goTo(index + 1)}
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div key={index} className="animate-scale-in flex h-full w-full items-center justify-center p-6">
            {current ? (
              <Image
                src={current.src}
                alt={current.alt ?? "Product image"}
                width={1400}
                height={1400}
                className="max-h-full w-auto max-w-full rounded-2xl object-contain shadow-2xl"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-white/70">
                <ZoomIn className="h-10 w-10" />
                <p>No image available</p>
              </div>
            )}
          </div>

          {multi && (
            <>
              <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
                {index + 1} / {images.length}
              </div>
              <div className="absolute bottom-16 left-1/2 z-10 flex -translate-x-1/2 gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`View image ${i + 1}`}
                    onClick={() => goTo(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === index ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
