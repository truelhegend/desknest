"use client";

import { create } from "zustand";

type UIStore = {
  cartOpen: boolean;
  wishlistOpen: boolean;
  comparisonOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  openComparison: () => void;
  closeComparison: () => void;
};

export const useUIStore = create<UIStore>((set) => ({
  cartOpen: false,
  wishlistOpen: false,
  comparisonOpen: false,
  openCart: () => set({ cartOpen: true, wishlistOpen: false }),
  closeCart: () => set({ cartOpen: false }),
  openWishlist: () => set({ wishlistOpen: true, cartOpen: false }),
  closeWishlist: () => set({ wishlistOpen: false }),
  openComparison: () => set({ comparisonOpen: true }),
  closeComparison: () => set({ comparisonOpen: false }),
}));
