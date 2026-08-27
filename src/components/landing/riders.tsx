"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { Clock, Star } from "lucide-react";

import { Reveal, RevealWords } from "@/components/landing/reveal";

const riderImage =
  "https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=1600&q=80";

const highlights = [
  { icon: Star, label: "4.9 avg rating across 380k trips" },
  { icon: Clock, label: "94% arrive ahead of the quoted time" },
];

export function Riders() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1.05, 1.15]);

  return (
    <section id="riders" ref={ref} className="relative h-[95svh] overflow-hidden">
      <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0">
        <Image
          src={riderImage}
          alt="Ember courier riding through a neon city street at night"
          fill
          sizes="100vw"
          loading="lazy"
          unoptimized
          className="object-cover"
        />
      </motion.div>
      <div className="veil absolute inset-0" />
      {/*
        A fixed dark scrim and fixed light type, in both themes. This section is
        a full-bleed night photograph — the one surface on the page whose
        background does not change when the theme does, so text coloured from
        `--foreground` would flip to near-black over a night street.
      */}
      <div className="absolute inset-0 bg-[oklch(0.12_0.02_40/0.45)]" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-20 text-white">
        <h2 className="max-w-2xl text-[clamp(2.6rem,6.5vw,5.5rem)]">
          <RevealWords text="1,200 riders who know every shortcut" />
        </h2>
        <Reveal delay={0.15} className="mt-6 flex flex-wrap gap-10">
          {highlights.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              {/* Pinned to the dark theme's ember for the same reason as the
                  scrim above: `text-ember` deepens to carry cream, and a burnt
                  brown icon disappears into a night street. */}
              <item.icon className="size-5 text-[oklch(0.68_0.19_38)]" aria-hidden="true" />
              <p className="max-w-56 text-sm">{item.label}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
