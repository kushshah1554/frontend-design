// Handshake between the intro and the hero. Each gate opens once per page load.
const gate = () => {
  let open!: () => void;
  const opened = new Promise<void>((resolve) => { open = resolve; });
  return { opened, open };
};

/** Opened by the hero when its pictures are decoded. The counter waits for it at 100. */
export const heroReady = gate();
/** Opened by the intro when the camera has arrived. The hero entrance starts here. */
export const heroEnter = gate();
