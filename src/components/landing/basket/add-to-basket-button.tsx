"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useBasket, type BasketItem } from "@/components/landing/basket/context";

export function AddToBasketButton({ item }: { item: Omit<BasketItem, "qty"> }) {
  const { add } = useBasket();

  return (
    <Button
      type="button"
      variant="ember"
      onClick={() => add(item)}
      aria-label={`Add ${item.name} to basket`}
      className="w-full rounded-full px-5 py-3 text-sm font-semibold tracking-[0.12em] uppercase transition-transform hover:scale-[1.02] active:scale-95"
    >
      <Plus className="size-4" aria-hidden="true" />
      Add to basket
    </Button>
  );
}
