import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Timer } from "lucide-react";

/**
 * The promotional banner at the top of the home screen.
 *
 * The figures on it are the marketing site's, not invented ones: 18 minutes is
 * the number the landing page leads with. The reference design shows
 * "25–35 min" as a delivery estimate — a real estimate needs the customer's
 * address and the kitchen's queue, and neither is available at this point in
 * the page, so this states the service average and says so.
 */
export function HeroBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-[var(--blush)]">
      <div className="relative z-10 max-w-[62%] py-6 pl-6">
        <h2 className="font-display text-2xl leading-tight text-[oklch(0.24_0.014_48)]">
          Hot meals,
          <br />
          <span className="text-ember-deep">happy</span> feels
        </h2>
        <p className="mt-2 text-sm leading-snug text-[oklch(0.38_0.02_48)]">
          Straight off the fire, to your door
        </p>

        <Link
          href="#popular"
          className="tap mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-ember px-4 text-sm font-semibold text-primary-foreground shadow-ember transition-all hover:brightness-105 focus-visible:ring-4 focus-visible:ring-ember/30 focus-visible:outline-none active:scale-[0.98]"
        >
          Order Now
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {/*
        The image is decorative and remote, so the tile is given the blush
        background it sits on: if Unsplash is slow, blocked, or the ID rots,
        the banner degrades to a warm circle rather than a broken-image glyph.
        The URL is one already proven in `components/landing/dishes.ts` rather
        than a fresh id — an unverified photo id is a 404 waiting for a deploy.
      */}
      <div
        aria-hidden="true"
        className="absolute -right-8 bottom-[-2.5rem] size-44 overflow-hidden rounded-full bg-[oklch(0.88_0.06_60)] ring-8 ring-[oklch(1_0_0_/_0.35)] sm:size-52"
      >
        <Image
          src="https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=520&q=80"
          alt=""
          width={520}
          height={520}
          priority
          unoptimized
          className="size-full object-cover"
        />
      </div>

      <p className="absolute right-4 bottom-4 z-10 flex items-center gap-1.5 rounded-xl bg-[oklch(1_0_0_/_0.92)] px-3 py-1.5 text-xs shadow-sm">
        <Timer className="size-4 text-ember" aria-hidden="true" />
        <span className="font-semibold text-[oklch(0.24_0.014_48)]">18 min</span>
        <span className="text-[oklch(0.45_0.02_50)]">average</span>
      </p>
    </section>
  );
}
