"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_COMPARE = 4;

type ComparisonStore = {
  ids: string[];
  toggle: (id: string) => { added: boolean; full: boolean };
  has: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
};

export const useComparisonStore = create<ComparisonStore>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const current = get().ids;
        if (current.includes(id)) {
          set({ ids: current.filter((i) => i !== id) });
          return { added: false, full: false };
        }
        if (current.length >= MAX_COMPARE) {
          return { added: false, full: true };
        }
        set({ ids: [...current, id] });
        return { added: true, full: false };
      },
      has: (id) => get().ids.includes(id),
      remove: (id) => set({ ids: get().ids.filter((i) => i !== id) }),
      clear: () => set({ ids: [] }),
    }),
    { name: "desknest-comparison" }
  )
);

export { MAX_COMPARE };
