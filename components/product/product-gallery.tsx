"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ZoomIn } from "lucide-react";
import { ImageLightbox } from "@/components/shared/image-lightbox";
import { cn } from "@/lib/utils";

const ZOOM_FACTOR = 2.6;
const LENS_SIZE = 180;
const STIFFNESS = 0.18;
const DAMPING = 0.68;

function vibrate(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* unsupported */
    }
  }
}

type SpringState = { x: number; y: number };
type Size = { w: number; h: number };

export function ProductGallery({ images, productName }: { images: string[]; productName: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lensVisible, setLensVisible] = useState(false);
  const [containerSize, setContainerSize] = useState<Size | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<SpringState>({ x: 0, y: 0 });
  const posRef = useRef<SpringState>({ x: 0, y: 0 });
  const velRef = useRef<SpringState>({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () =>
      setContainerSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tick = useCallback(() => {
    const target = targetRef.current;
    const pos = posRef.current;
    const vel = velRef.current;

    vel.x = (vel.x + (target.x - pos.x) * STIFFNESS) * DAMPING;
    vel.y = (vel.y + (target.y - pos.y) * STIFFNESS) * DAMPING;
    pos.x += vel.x;
    pos.y += vel.y;

    const settling =
      Math.abs(target.x - pos.x) < 0.5 &&
      Math.abs(target.y - pos.y) < 0.5 &&
      Math.abs(vel.x) < 0.5 &&
      Math.abs(vel.y) < 0.5;

    if (!settling) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      posRef.current = { ...target };
      velRef.current = { x: 0, y: 0 };
    }
  }, []);

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const half = LENS_SIZE / 2;
      const maxX = Math.max(half, rect.width - half);
      const maxY = Math.max(half, rect.height - half);
      const cx = Math.min(maxX, Math.max(half, e.clientX - rect.left));
      const cy = Math.min(maxY, Math.max(half, e.clientY - rect.top));

      if (targetRef.current.x !== cx || targetRef.current.y !== cy) {
        targetRef.current = { x: cx, y: cy };
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(tick);
      }
    },
    [tick]
  );

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleEnter = () => {
    vibrate(12);
    setLensVisible(true);
  };

  const handleLeave = () => {
    setLensVisible(false);
    cancelAnimationFrame(rafRef.current);
  };

  const selectThumb = (i: number) => {
    setActiveIndex(i);
    vibrate(8);
  };

  const openLightbox = () => {
    vibrate([10, 30, 10]);
    setLightboxOpen(true);
  };

  const pos = posRef.current;
  const lensLeft = pos.x - LENS_SIZE / 2;
  const lensTop = pos.y - LENS_SIZE / 2;
  const layerLeft = -pos.x * (ZOOM_FACTOR - 1);
  const layerTop = -pos.y * (ZOOM_FACTOR - 1);

  const zoomedW = (containerSize?.w ?? 800) * ZOOM_FACTOR;
  const zoomedH = (containerSize?.h ?? 800) * ZOOM_FACTOR;

  const mainImage = images[activeIndex] ?? "/images/product-1.jfif";

  return (
    <div className="grid gap-4">
      <div
        ref={containerRef}
        className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-3xl border bg-secondary"
        onMouseMove={handleMove}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onClick={openLightbox}
        role="button"
        tabIndex={0}
        aria-label={`View ${productName} image gallery`}
        onKeyDown={(e) => e.key === "Enter" && openLightbox()}
      >
        <Image
          src={mainImage}
          alt={`${productName} — image ${activeIndex + 1}`}
          width={1000}
          height={1000}
          priority
          className="h-full w-full object-cover"
        />

        <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-foreground opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100">
          <ZoomIn className="h-5 w-5" />
        </span>

        {/* Magnifier lens */}
        {lensVisible && containerSize && (
          <div
            className="pointer-events-none absolute z-10 hidden overflow-hidden rounded-full border-4 border-white shadow-2xl md:block"
            style={{ left: lensLeft, top: lensTop, width: LENS_SIZE, height: LENS_SIZE }}
            aria-hidden="true"
          >
            <div
              className="absolute left-0 top-0"
              style={{
                width: zoomedW,
                height: zoomedH,
                transform: `translate(${layerLeft}px, ${layerTop}px)`,
              }}
            >
              <Image
                src={mainImage}
                alt=""
                width={1000}
                height={1000}
                className="object-cover"
                style={{ width: zoomedW, height: zoomedH }}
              />
            </div>
          </div>
        )}

        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-muted-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
          Click to enlarge
        </span>
      </div>

      {/* Thumbnails */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => selectThumb(i)}
            aria-label={`Show image ${i + 1}`}
            className={cn(
              "relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-secondary transition-all",
              i === activeIndex
                ? "border-[hsl(var(--brand-gold))] shadow-sm"
                : "border-transparent opacity-70 hover:opacity-100"
            )}
          >
            <Image src={img} alt="" width={80} height={80} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      <ImageLightbox
        open={lightboxOpen}
        images={images.map((src) => ({ src, alt: productName }))}
        initialIndex={activeIndex}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={(i) => setActiveIndex(i)}
      />
    </div>
  );
}
