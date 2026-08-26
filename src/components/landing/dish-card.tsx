import Image from "next/image";
import { Clock } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { AddToBasketButton } from "@/components/landing/basket/add-to-basket-button";
import type { Dish } from "@/components/landing/dishes";

export function DishCard({ dish, delay }: { dish: Dish; delay: number }) {
  return (
    <Reveal delay={delay}>
      <article className="group relative overflow-hidden rounded-3xl border border-border bg-surface shadow-deep transition-transform duration-300 hover:-translate-y-2">
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={dish.image}
            alt={dish.alt}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            loading="lazy"
            unoptimized
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="veil absolute inset-0" />
          <span className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-background/70 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Clock className="size-3.5 text-ember" aria-hidden="true" />
            {dish.time}
          </span>
        </div>
        <div className="flex items-end justify-between gap-4 p-6 pb-4">
          <div className="min-w-0">
            <h3 className="truncate text-2xl">{dish.name}</h3>
            <p className="text-sm text-muted-foreground">{dish.kitchen}</p>
          </div>
          <p className="font-display text-gradient-ember shrink-0 text-3xl">${dish.price}</p>
        </div>
        <div className="px-6 pb-6">
          <AddToBasketButton
            item={{
              name: dish.name,
              kitchen: dish.kitchen,
              price: dish.price,
              image: dish.image,
            }}
          />
        </div>
      </article>
    </Reveal>
  );
}
