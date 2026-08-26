import { ScrollProgress } from "@/components/landing/scroll-progress";
import { Nav } from "@/components/landing/nav";
import { Hero } from "@/components/landing/hero";
import { Marquee } from "@/components/landing/marquee";
import { MenuSection } from "@/components/landing/menu-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Riders } from "@/components/landing/riders";
import { Cta } from "@/components/landing/cta";
import { Footer } from "@/components/landing/footer";
import { BasketProvider } from "@/components/landing/basket/context";
import { FloatingBasketButton } from "@/components/landing/basket/floating-button";
import { BasketSheet } from "@/components/landing/basket/sheet";

export function Landing() {
  return (
    <BasketProvider>
      <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
        <ScrollProgress />
        <Nav />
        <main>
          <Hero />
          <Marquee />
          <MenuSection />
          <HowItWorks />
          <Riders />
          <Cta />
        </main>
        <Footer />
      </div>
      <FloatingBasketButton />
      <BasketSheet />
    </BasketProvider>
  );
}
