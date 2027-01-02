"use client";
import { Fragment, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { holdDoors, isFirstPage } from "@/lib/doors";
import { heroEnter, heroReady, newVisit } from "@/lib/intro";
import { measureQuality } from "@/lib/quality";
import Intro from "@/sections/Intro";

/** Next.js keeps the home page alive and hidden while the visitor is on another page. A new key starts it fresh for every visit. */
export function FreshVisit({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => { newVisit(); setVisit((n) => n + 1); }, []);
  useEffect(measureQuality, []);
  return <Fragment key={visit}>{children}</Fragment>;
}

/** The intro, but only when the site was loaded here. Later the doors wait for the hero, which then stands there at once. */
export function FirstIntro() {
  const [first] = useState(() => isFirstPage("/"));
  useEffect(() => {
    if (first) return;
    holdDoors(heroReady.opened);
    heroEnter.open("doors");
  }, [first]);
  return first ? <Intro /> : null;
}
