import { CALM, isCalm } from "@/lib/mode";

// "Pause motion" in the footer. Everything that moves on its own asks here. Scrolling and the mouse are not affected.
const KEY = "motion-paused";
const listeners = new Set<() => void>();

const remembered = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; } // server, or storage is blocked
};

let off = remembered();
const tell = () => listeners.forEach((fn) => fn());
if (typeof window !== "undefined") matchMedia(CALM).addEventListener("change", tell);

export const motion = {
  /** Also true when the system asks for reduced motion. */
  get paused() { return off || isCalm(); },
  set(paused: boolean) {
    off = paused;
    try { localStorage.setItem(KEY, paused ? "1" : "0"); } catch {} // then it only holds until the next reload
    tell();
  },
  /** Calls fn after every change. Returns the function that ends it. */
  on(fn: () => void) {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  },
};
