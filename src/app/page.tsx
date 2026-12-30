import { cacheLife } from "next/cache";
import SmoothScroll from "@/components/SmoothScroll";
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
      <Intro />
      <Header />
      <SoundButton />
      <main>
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
