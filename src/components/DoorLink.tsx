"use client";
import Link from "next/link";
import type { ComponentProps } from "react";
import { goThroughDoors } from "@/lib/doors";

/** A normal Next link that goes through the doors. Ctrl-click, middle click and "open in new tab" still work as always. */
export default function DoorLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link {...rest} href={href} onNavigate={(e) => { e.preventDefault(); goThroughDoors(href); }} />;
}
