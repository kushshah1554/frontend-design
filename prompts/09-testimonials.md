# Prompt 9 of 13: Testimonials

Reference: `reference/09-testimonials.jpg`

## Section

- 175vh tall, z 28, `position: sticky; top: -75vh`. It scrolls normally until its bottom reaches the bottom of the screen, then stays pinned while the product section comes over it.
- The background (`talk-bg.webp`) does not scroll. It is a fixed full-screen layer that is only visible inside this section. Use `clip-path: inset(0)` on the section and `position: fixed; inset: 0; z-index: -1` on the background. The photo scene above lifts off like a sheet, and the court drawing already stands behind it.

## Layout (vh measured from the top of the section)

- Headline in three steps, 12.67vw. Line 1 at 6.2vw / 16vh, cream. Line 2 at 20.3vw / 38.4vh, `--cream-2`. Line 3 at 28.4vw / 78.7vh, cream, followed by an orange square full stop. The positions are the top left corners of the capitals.
- The headline lies above the video frames. Line 2 overlaps the left edge of the first video, line 3 the top of the second.
- Video 1: 63.3vw / 13.8vh, 20.6vw wide, 70.2vh high.
- Video 2: 20.8vw / 86.6vh, 18.1vw wide, 61.7vh high.
- Quote 1 at 45.8vw / 64.8vh, quote 2 at 45.8vw / 115vh. Each starts with an orange line, 75 x 2px. Then the quote in Caveat 38px, line-height 1.2, cream, at most 24vw wide, turned -2 degrees. One key word may be orange.

## Video frame

- 1px border in 60% white. A 5px white square on each corner.
- Inside, in mono 13px: a blinking orange dot and `Rec` at the top left, a running timecode `00:04:00` at the top right, `Cam 01` at the bottom left, `9:16 · 60fps` at the bottom right in 60% white.
- Under the frame: name in mono 14px, and below it team and position in 50% cream.
- The clips loop silently as a preview. A click opens a dialog with the full clip, sound, play and pause, time, and a close button. Escape closes it. Stop Lenis while it is open.

## Motion

- Headline lines: timed Sweep when each line reaches 85% of the screen height. The full stop lights up last.
- Frames: first the four corner squares appear, then the border lines draw from corner to corner in 0.4s, then the picture opens from the bottom with `clip-path`, from `inset(50% 0 0 0)` to `inset(0)`, 0.9s, ease `snap`. The small labels fade in last.
- Quotes: the orange line draws from left to right in 0.3s, then the words appear one after another, 0.04s apart, as if written.
- Everything reverses when the visitor scrolls back above it.
- A very slight parallax: video 1 moves 4% faster than the page, video 2 2% slower.
- While the section is pinned and the light wash climbs over it (Prompt 10), the layers drift up a little, tied to scroll: background and headline 4vh, video 1 7vh, video 2 2vh. Make the background 4vh taller than the screen for this.

## Rule for the quotes

Only use quotes and faces of real customers who agreed to it. Until I send them, keep the stand-in text from `content.ts` visible. Do not invent quotes or names.

## Done when

- The background stands still while the headline and the videos scroll over it.
- The last screen of the section, with line 3, video 2 and quote 2, stays pinned and only drifts by the few vh above.
- Videos outside the screen are paused.
