"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { MapPin } from "lucide-react";

import { Reveal, RevealWords } from "@/components/landing/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const heroImage =
  "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80";

const stats = [
  { value: "18 min", label: "Avg delivery" },
  { value: "4.9", label: "Rider rating" },
  { value: "62°C", label: "Arrival temp" },
];

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const plateY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const plateRotate = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const plateScale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} id="top" className="relative min-h-[100svh] overflow-hidden pt-28">
      <div className="absolute top-[-10%] left-1/2 size-[38rem] -translate-x-1/2 animate-ember-pulse rounded-full bg-ember/25 blur-[140px]" />
      <div className="grain absolute inset-0 opacity-60" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 pb-24 lg:grid-cols-[1.05fr_1fr]">
        <motion.div style={{ y: copyY, opacity: copyOpacity }}>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase backdrop-blur"
          >
            <span className="size-2 animate-pulse rounded-full bg-lime" aria-hidden="true" />
            34 kitchens cooking near you
          </motion.div>

          <h1 className="mt-6 text-[clamp(3.4rem,9vw,7.5rem)] leading-[0.95]">
            <RevealWords text="Still" />
            <RevealWords text="steaming" className="text-ember" />
            <RevealWords text="when it lands." />
          </h1>

          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              Ember routes your order to the closest fire, not the closest driver. Average door
              time: 18 minutes, lid still hot.
            </p>
          </Reveal>

          <Reveal delay={0.25} id="order" className="mt-9 flex flex-wrap items-center gap-3">
            <form
              onSubmit={(event) => event.preventDefault()}
              className="flex items-center gap-2 rounded-full border border-border bg-surface/80 py-2 pr-2 pl-4 backdrop-blur"
            >
              <MapPin className="size-4 shrink-0 text-ember" aria-hidden="true" />
              <Input
                aria-label="Delivery address"
                placeholder="Enter your address"
                className="h-auto w-52 border-0 bg-transparent px-0 py-1 text-sm shadow-none focus-visible:ring-0"
              />
              <Button
                type="submit"
                variant="ember"
                size="sm"
                className="rounded-full px-4 text-sm font-semibold tracking-wide uppercase"
              >
                Find food
              </Button>
            </form>
          </Reveal>

          <Reveal delay={0.35} className="mt-10 flex gap-8">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl">{stat.value}</p>
                <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                  {stat.label}
                </p>
              </div>
            ))}
          </Reveal>
        </motion.div>

        <motion.div
          style={{ y: plateY, rotate: plateRotate, scale: plateScale }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto aspect-square w-full max-w-[34rem]"
        >
          <div className="size-full overflow-hidden rounded-full shadow-deep ring-1 ring-border">
            <Image
              src={heroImage}
              alt="Hand-pulled noodle bowl with chili oil, herbs and peanuts"
              width={1200}
              height={1200}
              priority
              unoptimized
              className="size-full object-cover"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
