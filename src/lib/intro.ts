// Handshake between the intro and the hero. Each gate opens once per page load.
const gate = <T = void>() => {
  let open!: (value: T) => void;
  const opened = new Promise<T>((resolve) => { open = resolve; });
  return { opened, open };
};

/** Opened by the fixed Legs layer when the first front leg frame is drawn. */
export const frontLegReady = gate();
/** Opened by the 3D scene when it is built and has drawn once. The counter starts after it. */
export const stageReady = gate();
/** Opened by the hero when its first screen is complete. The counter waits for it at 100, and Skip waits for it too. */
export const heroReady = gate();
/**
 * Opened by the intro when it ends, with the way it ended. The first ending wins.
 * Hero, header and sound button start their own tweens here. Tweens made inside the intro would be reverted with it.
 */
export const heroEnter = gate<"full" | "skip">();
