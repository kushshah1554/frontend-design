import type { Metadata } from "next";
import { content } from "@/content";
import Kit from "@/sections/Kit";

export const metadata: Metadata = {
  title: `${content.kit.room} · ${content.brand}`,
  description: content.kit.lead,
};

export default function KitPage() {
  return <Kit />;
}
