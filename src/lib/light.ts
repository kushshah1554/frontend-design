import { ScrollTrigger } from "@/lib/gsap";
import { map, vh } from "@/lib/scroll-map";

/**
 * Gives a fixed element the class "on-light" while it lies over the light product section.
 * wash = how far the light wash is when it gets there, 0..1
 * dark = where the horizon is dark, in vh below its top edge. y = where the element is, in % of the screen
 */
export function lightWhile(el: Element, { wash, dark, y }: { wash: number; dark: number; y: number }) {
  ScrollTrigger.create({
    trigger: document.getElementById("product"),
    start: () => `top+=${vh(map.product.wash * wash)} top`,
    endTrigger: document.getElementById("finale"),
    end: () => `top+=${vh(dark)} ${y}%`,
    toggleClass: { targets: el, className: "on-light" },
  });
}
