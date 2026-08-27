import Image from "next/image";
import Link from "next/link";
import { Flame, Star, Timer } from "lucide-react";

/**
 * The left half of the auth screens from `lg` up.
 *
 * It exists to answer the desktop problem directly: a 28rem form centred in a
 * 1440px window leaves two thirds of the screen empty, and empty reads as
 * broken rather than minimal. This fills that space with the one thing a
 * sign-in screen can honestly put there — what the product is and why the
 * account is worth making.
 *
 * `sticky` with a viewport-height box so the panel holds still while the
 * register form, which is twice the height of the login form, scrolls past it.
 *
 * Rendered only at `lg`. The image is `loading="lazy"` so a phone, where the
 * panel is `display: none` and never enters the viewport, does not pay for a
 * 1400px photo it will never show.
 */

const PANELS = {
  login: {
    image:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1400&q=80",
    headline: "Still steaming when it lands.",
    body: "Sign in to reorder in a tap, follow your rider street by street, and keep every address exactly where you left it.",
  },
  register: {
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1400&q=80",
    headline: "Thirty-four kitchens are already cooking.",
    body: "One account puts all of them a tap away — live tracking from the pass to your door, and a reorder button that remembers.",
  },
} as const;

/** The same three figures the marketing site leads with. */
const PROOF = [
  { icon: Timer, value: "18 min", label: "Average door time" },
  { icon: Flame, value: "62°C", label: "Heat on arrival" },
  { icon: Star, value: "4.9", label: "Rider rating" },
];

export function BrandPanel({ variant }: { variant: keyof typeof PANELS }) {
  const panel = PANELS[variant];

  return (
    <aside className="relative hidden overflow-hidden bg-[oklch(0.16_0.03_40)] lg:sticky lg:top-0 lg:block lg:h-dvh">
      <Image
        src={panel.image}
        alt=""
        fill
        loading="lazy"
        unoptimized
        className="object-cover"
      />

      {/* Warms the photograph into the brand's range without flattening it —
          multiply keeps the highlights on the food rather than washing the
          whole frame one colour. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-ember opacity-35 mix-blend-multiply"
      />
      {/* Two scrims, one per block of text. Both themes show this panel over the
          same dark photograph, so the type below is fixed light rather than
          token-driven — there is no light-mode version of this surface. */}
      <div aria-hidden="true" className="veil absolute inset-0" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-44 bg-linear-to-b from-black/55 to-transparent"
      />
      <div aria-hidden="true" className="grain absolute inset-0 opacity-50" />

      <div className="relative flex h-full flex-col justify-between p-12 text-white xl:p-16">
        <Link
          href="/"
          className="tap inline-flex items-center gap-3 self-start"
          aria-label="Ember home"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-gradient-ember shadow-ember">
            <Flame className="size-5 text-white" aria-hidden="true" />
          </span>
          <span className="font-display text-2xl leading-none tracking-tight">Ember</span>
        </Link>

        <div className="max-w-lg">
          <p className="font-display text-[clamp(2.25rem,3.2vw,3.25rem)] leading-[1.05] text-balance">
            {panel.headline}
          </p>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/75">{panel.body}</p>

          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-6">
            {PROOF.map(({ icon: Icon, value, label }) => (
              // `flex-col-reverse` puts the figure above its caption while
              // keeping the term before its description in the DOM, which is
              // the order a screen reader reads a definition list in.
              <div key={label} className="flex flex-col-reverse gap-2">
                <dt className="text-xs tracking-[0.16em] text-white/60 uppercase">{label}</dt>
                <dd className="flex items-center gap-2 font-display text-3xl leading-none">
                  {/* The dark theme's amber, pinned. `text-amber` follows the
                      document theme, and this panel is a dark photograph in
                      both — in light mode the token darkens to carry cream and
                      would put a burnt brown icon on a night shot. */}
                  <Icon className="size-5 text-[oklch(0.8_0.15_75)]" aria-hidden="true" />
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </aside>
  );
}
