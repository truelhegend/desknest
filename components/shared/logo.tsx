import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-9 w-9", className)}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="44" height="44" rx="12" fill="hsl(var(--brand-pink))" />
      <path
        d="M24 10C16.5 10 10 14.5 10 21c0 3.2 1.6 6 4 8v9h20v-9c2.4-2 4-4.8 4-8 0-6.5-6.5-11-14-11Z"
        fill="#FFFDFE"
        opacity="0.92"
      />
      <path
        d="M15 24c3.5-2 7.5-2 11-0.5 2.5 1 5 1 7.5-0.5"
        stroke="hsl(var(--brand-gold))"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M17 29c3-1.6 6-1.6 8.5-.4 1.8.9 3.6 1.1 5.5.1"
        stroke="hsl(var(--brand-gold))"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.8"
      />
      <circle cx="24" cy="19" r="2.6" fill="hsl(var(--brand-gold))" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)}>
      <LogoMark className="transition-transform duration-300 group-hover:-translate-y-0.5" />
      <span className="font-display text-2xl font-semibold tracking-tight text-foreground">
        Desk<span className="text-[hsl(var(--brand-gold))]">Nest</span>
      </span>
    </Link>
  );
}
