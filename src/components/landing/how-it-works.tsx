"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

import { Reveal, RevealWords } from "@/components/landing/reveal";
import { steps } from "@/components/landing/steps";

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="how" className="border-y border-border bg-surface/30 py-28">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="text-center text-[clamp(2.5rem,5.5vw,4.5rem)]">
          <RevealWords text="Four moves, zero cold food" />
        </h2>

        <div ref={ref} className="relative mt-16 pl-10 md:pl-0">
          <div className="absolute top-0 bottom-0 left-[7px] w-px bg-border md:left-1/2">
            <motion.div style={{ height: lineHeight }} className="w-px bg-gradient-ember" />
          </div>

          {steps.map((step, i) => (
            <Reveal
              key={step.title}
              delay={0.05}
              className={`relative pb-14 md:w-1/2 ${i % 2 ? "md:ml-auto md:pl-14" : "md:pr-14 md:text-right"}`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-1.5 left-[-33px] grid size-4 place-items-center rounded-full border-2 border-ember bg-background md:left-auto ${i % 2 ? "md:-left-2" : "md:-right-2"}`}
              />
              <step.icon className="mb-3 inline-block size-6 text-ember" aria-hidden="true" />
              <h3 className="text-3xl">{step.title}</h3>
              <p className="mt-2 text-base text-muted-foreground">{step.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
