import { Reveal, RevealWords } from "@/components/landing/reveal";
import { Button } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="relative overflow-hidden py-32">
      <div className="absolute bottom-[-20%] left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-ember/20 blur-[150px]" />
      <div className="relative mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-[clamp(2.8rem,7vw,6rem)]">
          <RevealWords text="Hungry? It's already moving." />
        </h2>
        <Reveal delay={0.15}>
          <p className="mx-auto mt-6 max-w-md text-muted-foreground">
            Free delivery on your first three orders. No subscription, no dark patterns.
          </p>
        </Reveal>
        <Reveal delay={0.25}>
          <Button
            asChild
            variant="ember"
            className="mt-10 rounded-full px-9 py-4 text-base font-semibold tracking-[0.12em] uppercase transition-transform hover:scale-[1.04] active:scale-[0.97]"
          >
            <a href="#top">Start an order</a>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
