import { cacheLife } from "next/cache";
import SmoothScroll from "@/components/SmoothScroll";
import { content } from "@/content";
import Header from "@/fixed/Header";
import Legs from "@/fixed/Legs";
import PlayPill from "@/fixed/PlayPill";
import Scoreboard from "@/fixed/Scoreboard";
import SoundButton from "@/fixed/SoundButton";
import Stage3D from "@/fixed/Stage3D";
import Court from "@/sections/Court";
import Finale from "@/sections/Finale";
import Hero from "@/sections/Hero";
import Intro from "@/sections/Intro";
import Product from "@/sections/Product";
import TechStage from "@/sections/TechStage";
import Testimonials from "@/sections/Testimonials";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Home() {
  const year = await currentYear();
  return (
    <SmoothScroll>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-90 focus:bg-cream focus:px-5 focus:py-3 focus:text-ink">{content.toContent}</a>
      <Intro />
      {/* The back arrow does the same as the link on the kit page. Inline and replace(), so that :target is set before the first paint. */}
      <script dangerouslySetInnerHTML={{ __html: `if(location.hash==="#intro"||performance.getEntriesByType("navigation")[0]?.type==="back_forward")location.replace("#intro")` }} />
      <Header />
      <SoundButton />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Court />
        <Scoreboard /> {/* fixed, but here in the Tab order: this is where it is visible */}
        <TechStage />
        <Testimonials />
        <Product />
        <Finale year={year} />
      </main>
      <Stage3D />
      <Legs />
      <PlayPill />
    </SmoothScroll>
  );
}
