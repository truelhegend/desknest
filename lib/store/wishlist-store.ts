"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistStore = {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
};

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        if (get().ids.includes(id)) {
          set({ ids: get().ids.filter((i) => i !== id) });
        } else {
          set({ ids: [...get().ids, id] });
        }
      },
      has: (id) => get().ids.includes(id),
      remove: (id) => set({ ids: get().ids.filter((i) => i !== id) }),
      clear: () => set({ ids: [] }),
    }),
    { name: "desknest-wishlist" }
  )
);
