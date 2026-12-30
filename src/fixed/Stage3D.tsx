"use client";
import dynamic from "next/dynamic";
import { layer } from "@/lib/scroll-map";

// three.js stays out of the first JavaScript bundle
const CourtScene = dynamic(() => import("@/fixed/CourtScene"), { ssr: false });

export default function Stage3D() {
  return (
    <div id="stage3d" aria-hidden>
      <div className="pointer-events-none fixed inset-0" style={{ zIndex: layer.stage3d }}>
        <CourtScene />
      </div>
      {/* Second copy of the rays, so that the light also falls over the cards and the headline. */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden mix-blend-screen" style={{ zIndex: layer.rays }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/rays.webp" alt="" className="rays-front absolute top-0 left-[-25vw] h-screen w-[50vw] max-w-none opacity-0" />
      </div>
    </div>
  );
}
