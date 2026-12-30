import { useSyncExternalStore, type CSSProperties } from "react";

// The versions of the page. In CSS: phone: and motion-reduce:
export const PHONE = "(width < 900px)", CALM = "(prefers-reduced-motion: reduce)";

const matches = (query: string) => typeof window !== "undefined" && matchMedia(query).matches;
export const isPhone = () => matches(PHONE);
export const isCalm = () => matches(CALM);

const subscribe = (fn: () => void) => {
  const queries = [PHONE, CALM].map((q) => matchMedia(q));
  queries.forEach((q) => q.addEventListener("change", fn));
  return () => queries.forEach((q) => q.removeEventListener("change", fn));
};
/** A place on the page for both screens. Use with the classes left-(--at) and phone:left-(--at-phone). */
export const places = (desktop: string, phone: string) => ({ "--at": desktop, "--at-phone": phone }) as CSSProperties;

/** For effects only, never for markup: the server does not know the screen. */
export const useScreen = () => ({
  phone: useSyncExternalStore(subscribe, isPhone, isPhone),
  calm: useSyncExternalStore(subscribe, isCalm, isCalm),
});
