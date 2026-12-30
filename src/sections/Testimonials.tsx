import { box, map } from "@/lib/scroll-map";

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="placeholder sticky bg-night"
      style={{ ...box(map.testimonials), top: `${map.testimonials.stickyTop}vh` }}
    >
      Testimonials
    </section>
  );
}
