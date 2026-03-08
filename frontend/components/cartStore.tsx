"use client";

import React, { createContext, useContext, useMemo, useState } from "react";

export type Item = { id: string; name: string; desc: string; price: number };
export type CartItem = Item & { qty: number };

type CartCtx = {
  items: CartItem[];
  addItem: (item: Item) => void;
  removeOne: (id: string) => void;
  clear: () => void;
  count: number;
};

const CartContext = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (item: Item) => {
    setItems((prev) => {
      const found = prev.find((p) => p.id === item.id);
      if (found) return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + 1 } : p));
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const removeOne = (id: string) => {
    setItems((prev) => {
      const found = prev.find((p) => p.id === id);
      if (!found) return prev;
      if (found.qty === 1) return prev.filter((p) => p.id !== id);
      return prev.map((p) => (p.id === id ? { ...p, qty: p.qty - 1 } : p));
    });
  };

  const clear = () => setItems([]);

  const count = useMemo(() => items.reduce((s, it) => s + it.qty, 0), [items]);

  const value: CartCtx = { items, addItem, removeOne, clear, count };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
