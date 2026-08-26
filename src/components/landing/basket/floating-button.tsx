"use client";

import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag } from "lucide-react";

import { useBasket } from "@/components/landing/basket/context";

export function FloatingBasketButton() {
  const { count, total, setOpen } = useBasket();

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.button
          type="button"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          onClick={() => setOpen(true)}
          aria-label={`Open basket, ${count} item${count > 1 ? "s" : ""}, total $${total}`}
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-gradient-ember px-6 py-4 text-sm font-semibold tracking-[0.12em] text-primary-foreground uppercase shadow-ember"
        >
          <ShoppingBag className="size-5" aria-hidden="true" />
          <span>
            {count} item{count > 1 ? "s" : ""}
          </span>
          <span className="opacity-70">·</span>
          <span>${total}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
