import Image from "next/image";

/**
 * The food arrangement in the top corner of each auth screen.
 *
 * Purely decorative: `aria-hidden` throughout, and `pointer-events-none` so it
 * can overlap the card without ever intercepting a tap meant for the back
 * button underneath.
 *
 * The reference art uses cut-out product shots. Photography from a stock
 * source arrives rectangular, so the plates are circle-masked instead — the
 * silhouette reads the same at this size, and it avoids shipping a
 * hand-traced alpha channel for every dish.
 */

const PLATES = {
  login: [
    {
      src: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=520&q=80",
      className: "right-[-3.5rem] top-[-3rem] size-44 sm:size-52",
    },
    {
      src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=360&q=80",
      className: "right-16 top-24 size-24 sm:size-28",
    },
  ],
  register: [
    {
      src: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=520&q=80",
      className: "right-[-3rem] top-[-2rem] size-40 sm:size-48",
    },
    {
      src: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=360&q=80",
      className: "right-24 top-28 size-20 sm:size-24",
    },
  ],
} as const;

export function FoodCollage({ variant }: { variant: keyof typeof PLATES }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden">
      {/* Soft blush the plates sit on, echoing the dune at the other end. */}
      <div className="absolute -top-24 -right-20 size-64 rounded-full bg-[var(--blush)] blur-2xl" />

      {PLATES[variant].map((plate) => (
        <div
          key={plate.src}
          className={`absolute overflow-hidden rounded-full shadow-[0_18px_40px_-18px_oklch(0.5_0.12_45/0.5)] ring-4 ring-[var(--plate-ring)] ${plate.className}`}
        >
          <Image
            src={plate.src}
            alt=""
            width={520}
            height={520}
            priority
            unoptimized
            className="size-full object-cover"
          />
        </div>
      ))}

      <Doodles />
    </div>
  );
}

/** The hand-drawn marks scattered around the plates. */
function Doodles() {
  return (
    <svg
      className="absolute inset-0 size-full text-ember"
      viewBox="0 0 375 256"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2.5"
    >
      {/* sparkle above the plates */}
      <path d="M232 34v10M226 40l5 3M244 30l-4 5" opacity="0.7" />
      {/* trailing dots */}
      <circle cx="204" cy="86" r="2.5" fill="currentColor" stroke="none" opacity="0.55" />
      <circle cx="352" cy="118" r="3" fill="currentColor" stroke="none" opacity="0.4" />
      <circle cx="330" cy="152" r="2" fill="currentColor" stroke="none" opacity="0.5" />
      {/* squiggle under the wordmark */}
      <path
        d="M24 208c6-7 12-7 18 0s12 7 18 0 12-7 18 0"
        opacity="0.6"
        strokeWidth="3"
      />
    </svg>
  );
}
