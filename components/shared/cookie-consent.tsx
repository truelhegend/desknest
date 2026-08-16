"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";

const CONSENT_KEY = "desknest-cookie-consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) setVisible(true);
  }, []);

  function accept() {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setVisible(false);
  }

  function decline() {
    localStorage.setItem(CONSENT_KEY, "declined");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border bg-card p-5 shadow-2xl sm:flex-row sm:items-center sm:gap-6">
        <Cookie className="h-8 w-8 shrink-0 text-[hsl(var(--brand-gold))]" />
        <div className="flex-1">
          <p className="text-sm font-semibold">We use cookies</p>
          <p className="mt-1 text-xs text-muted-foreground">
            We use essential cookies to make DeskNest work. Optional analytics cookies help us improve
            your experience.{" "}
            <Link href="/about" className="underline underline-offset-2 hover:text-foreground">
              Learn more
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="outline" onClick={decline}>
            Decline
          </Button>
          <Button size="sm" onClick={accept}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}
