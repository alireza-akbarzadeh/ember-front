"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type BasketItem = {
  name: string;
  kitchen: string;
  price: number;
  image: string;
  qty: number;
};

type BasketContextValue = {
  items: BasketItem[];
  count: number;
  total: number;
  add: (item: Omit<BasketItem, "qty">) => void;
  remove: (name: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const BasketContext = createContext<BasketContextValue | null>(null);

export function useBasket() {
  const ctx = useContext(BasketContext);
  if (!ctx) throw new Error("useBasket must be used inside BasketProvider");
  return ctx;
}

export function BasketProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BasketItem[]>([]);
  const [open, setOpen] = useState(false);

  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);

  const value = useMemo<BasketContextValue>(
    () => ({
      items,
      count,
      total,
      open,
      setOpen,
      add: (item) => {
        setItems((prev) => {
          const found = prev.find((i) => i.name === item.name);
          if (found) {
            return prev.map((i) => (i.name === item.name ? { ...i, qty: i.qty + 1 } : i));
          }
          return [...prev, { ...item, qty: 1 }];
        });
        setOpen(true);
      },
      remove: (name) =>
        setItems((prev) =>
          prev.flatMap((i) => (i.name === name ? (i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : []) : [i])),
        ),
      clear: () => setItems([]),
    }),
    [items, count, total, open],
  );

  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}
