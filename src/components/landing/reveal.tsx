"use client";

import { motion } from "motion/react";
import type { ComponentPropsWithoutRef } from "react";

type RevealProps = ComponentPropsWithoutRef<typeof motion.div> & {
  delay?: number;
  y?: number;
};

export function Reveal({ children, delay = 0, y = 32, ...props }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function RevealWords({ text, className }: { text: string; className?: string }) {
  return (
    <span>
      {text.split(" ").map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          className={`inline-block ${className ?? ""}`}
          initial={{ opacity: 0, y: "0.4em", rotate: 3 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
        >
          {word}
          {" "}
        </motion.span>
      ))}
    </span>
  );
}
