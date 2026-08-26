import { Flame } from "lucide-react";

const items = ["18 min average", "no cold lids", "live rider map", "zero markup menus", "24/7"];
const track = [...items, ...items, ...items, ...items];

export function Marquee() {
  return (
    <div className="border-y border-border bg-surface/40 py-5">
      <div className="flex w-max animate-marquee gap-10 pr-10" aria-hidden="true">
        {track.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-10 font-display text-2xl whitespace-nowrap text-muted-foreground"
          >
            {item}
            <Flame className="size-4 text-ember" />
          </span>
        ))}
      </div>
    </div>
  );
}
