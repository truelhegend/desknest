"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  color?: string;
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (id: string, color?: string) => void;
  updateQuantity: (id: string, color: string | undefined, quantity: number) => void;
  clearCart: () => void;
  subtotal: () => number;
  itemCount: () => number;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item, quantity = 1) => {
        const key = `${item.id}::${item.color ?? ""}`;
        const existing = get().items.find(
          (i) => `${i.id}::${i.color ?? ""}` === key
        );
        if (existing) {
          set({
            items: get().items.map((i) =>
              `${i.id}::${i.color ?? ""}` === key
                ? { ...i, quantity: Math.min(i.quantity + quantity, 99) }
                : i
            ),
          });
        } else {
          set({ items: [...get().items, { ...item, quantity }] });
        }
      },
      removeItem: (id, color) => {
        const key = `${id}::${color ?? ""}`;
        set({ items: get().items.filter((i) => `${i.id}::${i.color ?? ""}` !== key) });
      },
      updateQuantity: (id, color, quantity) => {
        const key = `${id}::${color ?? ""}`;
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => `${i.id}::${i.color ?? ""}` !== key) });
          return;
        }
        set({
          items: get().items.map((i) =>
            `${i.id}::${i.color ?? ""}` === key
              ? { ...i, quantity: Math.min(quantity, 99) }
              : i
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      subtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { name: "desknest-cart" }
  )
);
