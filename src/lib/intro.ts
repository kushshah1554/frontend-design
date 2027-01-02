// Handshake between the intro and the hero. Each gate opens once per visit of the home page.
type Gate<T> = { opened: Promise<T>; open: (value: T) => void; renew: () => void };
const gate = <T = void>() => {
  const g = {
    renew: () => {
      const old = g.open;
      g.opened = new Promise<T>((resolve) => { g.open = resolve; });
      // Strict Mode starts a visit twice: who still waits at the old gate goes on when the new one opens.
      if (old) void g.opened.then(old);
    },
  } as Gate<T>;
  g.renew();
  return g;
};

/** Opened by the fixed Legs layer when the first front leg frame is drawn. */
export const frontLegReady = gate();
/** Opened by the 3D scene when it is built and has drawn once. The counter starts after it. */
export const stageReady = gate();
/** Opened by the hero when its first screen is complete. The counter waits for it at 100, Skip and the doors wait for it too. */
export const heroReady = gate();
/**
 * Opened by the intro when it ends, with the way it ended, or by the doors when there is no intro. The first ending wins.
 * Hero, header and sound button start their own tweens here. Tweens made inside the intro would be reverted with it.
 */
export const heroEnter = gate<"full" | "skip" | "doors">();

/** The visitor leaves the home page: shut all gates. Slow work of the old visit must take its open() early, or it opens the new gate. */
export const newVisit = () => { for (const g of [frontLegReady, stageReady, heroReady, heroEnter]) g.renew(); };
