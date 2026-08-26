import { Flame } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/landing/mobile-nav";

const links = [
  { href: "#menu", label: "Menu" },
  { href: "#how", label: "How it works" },
  { href: "#riders", label: "Riders" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <a href="#top" className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-ember shadow-ember">
            <Flame className="size-5 text-primary-foreground" aria-hidden="true" />
          </span>
          <span className="font-display text-2xl tracking-wide">Ember</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 text-sm font-medium tracking-wide text-muted-foreground uppercase md:flex"
        >
          {links.map((link) => (
            <a key={link.href} href={link.href} className="transition-colors hover:text-foreground">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="ember"
            size="sm"
            className="rounded-full px-5 py-2.5 text-sm font-semibold tracking-wide uppercase"
          >
            <a href="#order">Order now</a>
          </Button>
          <MobileNav links={links} />
        </div>
      </div>
    </header>
  );
}
