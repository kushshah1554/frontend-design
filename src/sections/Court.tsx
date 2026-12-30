import { box, map } from "@/lib/scroll-map";

export default function Court() {
  return (
    <section id="court" className="relative bg-night" style={box(map.court)}>
      <div className="placeholder sticky top-0 h-screen">Court</div>
    </section>
  );
}
