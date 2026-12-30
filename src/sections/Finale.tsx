import { box, map } from "@/lib/scroll-map";

export default function Finale() {
  return (
    <section id="finale" className="relative bg-night" style={box(map.finale)}>
      <div className="placeholder" style={{ height: `${map.finale.glow}vh` }}>Glow</div>
      <div className="placeholder" style={{ height: `${map.finale.scene}vh` }}>Finale</div>
    </section>
  );
}
