import { Reveal, RevealWords } from "@/components/landing/reveal";
import { DishCard } from "@/components/landing/dish-card";
import { dishes } from "@/components/landing/dishes";

export function MenuSection() {
  return (
    <section id="menu" className="mx-auto max-w-7xl px-6 py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-xl text-[clamp(2.5rem,5.5vw,4.5rem)]">
          <RevealWords text="Tonight's hottest three" />
        </h2>
        <Reveal delay={0.1}>
          <p className="max-w-xs text-sm text-muted-foreground">
            Ranked by how fast they leave the pass. Updated every 90 seconds.
          </p>
        </Reveal>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {dishes.map((dish, index) => (
          <DishCard key={dish.name} dish={dish} delay={index * 0.12} />
        ))}
      </div>
    </section>
  );
}
