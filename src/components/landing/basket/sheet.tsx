"use client";

import Image from "next/image";
import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useBasket } from "@/components/landing/basket/context";

export function BasketSheet() {
  const { items, open, setOpen, add, remove, total, clear } = useBasket();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 sm:max-w-sm">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-display text-3xl">Your basket</SheetTitle>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6">
          {items.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nothing here yet. Pick something from tonight&apos;s hottest three.
            </p>
          )}
          {items.map((item) => (
            <div key={item.name} className="flex items-center gap-4">
              <Image
                src={item.image}
                alt={item.name}
                width={64}
                height={64}
                unoptimized
                className="size-16 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xl">{item.name}</p>
                <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  {item.kitchen}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-border px-2 py-1">
                <button
                  type="button"
                  onClick={() => remove(item.name)}
                  aria-label={`Remove one ${item.name}`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Minus className="size-4" />
                </button>
                <span className="font-display w-4 text-center text-lg">{item.qty}</span>
                <button
                  type="button"
                  onClick={() => add(item)}
                  aria-label={`Add one ${item.name}`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Plus className="size-4" />
                </button>
              </div>
              <p className="font-display w-12 shrink-0 text-right text-xl">
                ${item.qty * item.price}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-4 border-t border-border px-4 py-6">
          <div className="flex items-end justify-between">
            <span className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
              Total · free delivery
            </span>
            <span className="font-display text-4xl">${total}</span>
          </div>
          <Button
            type="button"
            variant="ember"
            disabled={items.length === 0}
            className="w-full rounded-full px-6 py-4 text-sm font-semibold tracking-[0.12em] uppercase disabled:opacity-40 disabled:shadow-none"
          >
            Checkout
          </Button>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clear}
              className="w-full text-xs tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground"
            >
              Clear basket
            </button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
