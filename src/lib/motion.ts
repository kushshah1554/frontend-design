// "Pause motion" in the footer. Everything that moves on its own asks here. Scrolling and the mouse are not affected.
const KEY = "motion-paused";
const listeners = new Set<() => void>();

const remembered = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; } // server, or storage is blocked
};

export const motion = {
  paused: remembered(),
  set(paused: boolean) {
    motion.paused = paused;
    try { localStorage.setItem(KEY, paused ? "1" : "0"); } catch {} // then it only holds until the next reload
    listeners.forEach((fn) => fn());
  },
  /** Calls fn after every change. Returns the function that ends it. */
  on(fn: () => void) {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  },
};
