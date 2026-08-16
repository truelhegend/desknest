"use client";

import { Toaster } from "@/components/ui/sonner";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { WishlistDrawer } from "@/components/layout/wishlist-drawer";
import { ComparisonBar } from "@/components/product/comparison-bar";
import { ComparisonModal } from "@/components/product/comparison-modal";
import { BackToTop } from "@/components/shared/back-to-top";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="bottom-right" richColors closeButton />
      <CartDrawer />
      <WishlistDrawer />
      <ComparisonBar />
      <ComparisonModal />
      <BackToTop />
    </>
  );
}
