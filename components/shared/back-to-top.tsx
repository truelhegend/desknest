"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={cn(
        "fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center",
        "rounded-full border bg-card shadow-lg transition-all",
        "hover:bg-[hsl(var(--brand-gold))] hover:text-white hover:border-[hsl(var(--brand-gold))]",
        "animate-in fade-in slide-in-from-bottom-4"
      )}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
