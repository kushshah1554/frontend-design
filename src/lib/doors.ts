// Small shared state between the doors and the pages. No React in here.
type Go = (href: string) => void;

let go: Go | null = null;
let jobs: Promise<unknown>[] = [];
let left = false;
let opened = Promise.resolve(), release: (() => void) | null = null;
const firstPath = typeof window === "undefined" ? null : location.pathname;

/** Used by <PageDoors> only. */
export const connectDoors = (fn: Go | null) => { go = fn; };
export const takeJobs = () => { const list = jobs; jobs = []; return list; };
export const markLeft = () => { left = true; };

export const doorsShut = () => { if (!release) opened = new Promise((done) => { release = done; }); };
export const doorsOpen = () => { release?.(); release = null; };

/** For heavy loading that the first screen does not need: done at once, or when the doors stand open. */
export const whenDoorsOpen = () => opened;

/** Closes the doors, changes the page, opens the doors. */
export const goThroughDoors: Go = (href) => (go ? go(href) : location.assign(href));

/** A page calls this in an effect when it needs time. The doors stay shut until the promise is done. */
export const holdDoors = (job: Promise<unknown>) => { jobs.push(job); };

/** True only when the site was loaded on this page and the visitor has not left it yet. The home page shows its intro only then. */
export const isFirstPage = (path: string) => !left && (firstPath === null || firstPath === path);
