import type { Metadata } from "next";
import { Anton, Caveat, Geist, Geist_Mono } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import { content } from "@/content";
import PageDoors from "@/fixed/PageDoors";
import "./globals.css";
import "@/fixed/doors.css";

const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });
const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

export const metadata: Metadata = {
  title: content.brand,
  description: content.hero.sub,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${geist.variable} ${geistMono.variable} ${caveat.variable} antialiased`}
    >
      <body>
        <SmoothScroll>
          {children}
          <PageDoors />
        </SmoothScroll>
        {/* Back arrow from another website: no intro again. Inline and replace(), so that :target hides it before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: `if(location.pathname==="/"&&performance.getEntriesByType("navigation")[0]?.type==="back_forward")location.replace("#intro")` }} />
      </body>
    </html>
  );
}
