import { box, map } from "@/lib/scroll-map";

export default function Hero() {
  return (
    <section id="hero" className="placeholder relative bg-night" style={box(map.hero)}>
      Hero
    </section>
  );
}
