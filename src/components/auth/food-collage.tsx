import Image from "next/image";

/**
 * The food arrangement in the top corner of each auth screen.
 *
 * Purely decorative: `aria-hidden` throughout, and `pointer-events-none` so it
 * can overlap the header without ever intercepting a tap meant for the back or
 * theme control underneath.
 *
 * The reference art uses cut-out product shots. Stock photography arrives
 * rectangular, so the plates are circle-masked instead — the silhouette reads
 * the same at this size, and it avoids hand-tracing an alpha channel per dish.
 *
 * Positioning rule: nothing may sit in the top-left (back button) or the first
 * ~4.5rem of the top-right (theme toggle). Those controls draw above this
 * layer, and a photo behind a floating button looks like a mistake even when
 * the button still works.
 */

const PLATES = {
  login: [
    {
      src: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=440&q=80",
      className: "right-[-2.75rem] top-[4.5rem] size-32 sm:size-36",
    },
    {
      src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80",
      className: "right-[5.5rem] top-[9.5rem] size-20 sm:size-24",
    },
  ],
  register: [
    {
      src: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=440&q=80",
      className: "right-[-2.5rem] top-[4.5rem] size-28 sm:size-32",
    },
    {
      src: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80",
      className: "right-[5rem] top-[9rem] size-16 sm:size-20",
    },
  ],
} as const;

export function FoodCollage({ variant }: { variant: keyof typeof PLATES }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-72 overflow-hidden"
    >
      {/* Soft blush the plates sit on, echoing the dune at the other end. */}
      <div className="absolute -top-16 -right-16 size-56 rounded-full bg-(--blush) blur-3xl" />

      {PLATES[variant].map((plate) => (
        <div
          key={plate.src}
          className={`absolute overflow-hidden rounded-full shadow-[0_18px_40px_-18px_oklch(0.5_0.12_45/0.5)] ring-4 ring-(--plate-ring) ${plate.className}`}
        >
          <Image
            src={plate.src}
            alt=""
            width={440}
            height={440}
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

/**
 * The hand-drawn marks around the plates.
 *
 * Coordinates are in a 375×288 space matched to the container, so they stay
 * pinned to the plates rather than drifting as the card resizes. All of them
 * live to the right of x≈190 — the left column carries the wordmark and
 * tagline, and a squiggle through a line of text reads as a rendering bug.
 */
function Doodles() {
  return (
    <svg
      className="absolute inset-0 size-full text-ember"
      viewBox="0 0 375 288"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2.5"
    >
      {/* sparkle above the large plate */}
      <path d="M236 58v9M230 63l5 3M248 54l-4 5" opacity="0.65" />
      {/* leaf flick */}
      <path d="M206 120c6-5 13-4 16 2" opacity="0.5" strokeWidth="3" />
      {/* trailing dots */}
      <circle cx="196" cy="96" r="2.5" fill="currentColor" stroke="none" opacity="0.5" />
      <circle cx="349" cy="205" r="3" fill="currentColor" stroke="none" opacity="0.35" />
      <circle cx="318" cy="232" r="2" fill="currentColor" stroke="none" opacity="0.45" />
    </svg>
  );
}
