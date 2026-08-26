import { Bike, Flame, Leaf, MapPin, type LucideIcon } from "lucide-react";

export type Step = {
  icon: LucideIcon;
  title: string;
  body: string;
};

export const steps: Step[] = [
  {
    icon: MapPin,
    title: "Drop your pin",
    body: "We map every kitchen within a 9-minute ride and hide the rest.",
  },
  {
    icon: Flame,
    title: "Fire the order",
    body: "The pass gets your ticket the second you tap. No queue, no batching.",
  },
  {
    icon: Bike,
    title: "Rider claims it",
    body: "A courier is already outside the door before the plate is boxed.",
  },
  {
    icon: Leaf,
    title: "Hot at your door",
    body: "Insulated cases hold 62°C so the first bite tastes like the kitchen.",
  },
];
