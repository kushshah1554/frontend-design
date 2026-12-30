export const content = {
  brand: "Your Brand",
  cta: "Get a quote",
  skip: "Skip",
  hero: {
    line: "Fast-break grip socks",
    sub: "Knitted for the final minute",
    body: "four knit zones shaped around how players move. Worn in real games. Measured on court, not in a slogan.",
    secondCta: "Explore the tech",
    scroll: "Scroll to explore",
    tracker: ["TRK·01", "CREW / 01"],
    rotating: ["Small things decide games.", "Made for the final quarter.", "Dry from first whistle to last.", "Grip you forget about."],
  },
  court: ["Chosen", "for every minute."],
  tech: {
    title: ["Two socks on.", "Four quarters", "without a slip."],
    note: ["Tested in real games", "First minute to last."],
    cards: [
      { tag: "Sole", name: "Holdfast", text: "Grips the insole when you plant and turn. No slide inside the shoe." },
      { tag: "Cushion", name: "Softdrop", text: "Two knit densities under heel and forefoot for every landing." },
      { tag: "Ankle", name: "Archband", text: "A firm wrap from arch to ankle that you notice on the first cut." },
      { tag: "Mesh", name: "Cooltop", text: "Open knit over the top of the foot. Dry feet late in the game." },
    ],
  },
  team: ["Make it yours", "with your", "team's initials"],
  initials: {
    word: "Sewn in.",
    name: "Adrian Wolfe",
    title: "Player initials",
    text: "Send the full roster. We sew two letters at the ankle, in thread, on every pair you order.",
    cta: "Try your initials",
  },
  testimonials: {
    title: ["Talk", "from the", "bench"],
    items: [
      // *word* turns orange
      { quote: "Put a *real* customer quote here, two short lines.", name: "Player name", role: "Team · Position" },
      { quote: "Put a second real quote here. Up to three short lines fit well.", name: "Player name", role: "Team · Number" },
    ],
    camera: { rec: "Rec", cam: "Cam", format: "9:16 · 60fps" },
    play: "Play the clip of",
    close: "Close",
  },
  product: { eyebrow: "New season", title: ["Game", "time."], cta: "Order the pair" },
  finale: { title: ["Played,", "not posed."] },
  footer: { pause: "Pause motion", play: "Play motion", links: ["Privacy", "Terms", "Cookies", "Legal", "Accessibility", "FAQ"], contact: "Get in touch" },
  clock: ["Hero", "On the court", "The tech", "Initials", "Testimonials", "Game time", "Final whistle"],
} as const;
