# Prompt 2 of 13: Media and stand-ins

All pictures and clips live in `public/media`. I will add the final ones later under exactly the names below. Make stand-ins now, so that every effect can be built and judged today.

## Stand-ins

- Write `scripts/make-placeholders.mjs` with `sharp`. It makes every missing image below at the right size: flat warm colors, soft light, and the file name in small type. It never overwrites a file that exists.
- For the leg frames, draw a simple leg: thigh, calf in a white sock, shoe. Bend it, then lift it out of the top of the frame across the 72 frames, as described below.
- `LoopVideo` (Prompt 3) shows the poster image when the mp4 is missing.
- For the 3D sock, use the fallback shape in Prompt 6.
- A missing file must never crash the page or leave an error in the console.

## One look for all media

Late sun in an old gym. Camera at ankle height. Warm gold light shafts against dark olive shadows. Fine film grain, soft background. No logos and no readable text on clothes or shoes.

## Files

Each entry has the file name, size, what it shows, and text that I can paste into an image or video generator.

1. `hero-plate.webp`, 2560 x 1440. The empty court. Nothing in it moves.
   Generator: Empty old basketball gym, camera at ankle height, late sun through high windows on the right, thick warm light shafts, dust in the air, dark olive wall, a blurred hoop far away left of center, glossy hardwood floor in the bottom fifth, film grain, no people, no text, 16:9.

2. `legs-back/000.webp` to `071.webp` and `legs-front/000.webp` to `071.webp`, 1600 x 900, transparent. One jump, cut out from its background. `legs-back` holds both legs. `legs-front` holds only the front leg, in exactly the same place. Frame 000 is standing. Around frame 26 the knees are bent and the shorts come into view. Around frame 45 the heels leave the floor. By frame 071 the feet are gone over the top edge.
   Generator: Basketball player from the thighs down on a plain green background, white crew socks, plain off-white high-top sneakers, standing slightly right of center, front leg close to the camera, second leg behind it to the right, warm light from the upper right, bends the knees, then jumps straight up out of the frame, locked camera, 3 seconds.

3. `intro.mp4`, 1920 x 1080, 5.7 seconds, no sound. Eight fast shots: empty gym, macro of the floor line, folded sock, macro of the knit, hands pulling the sock up, foot from the side, player standing by the hoop, foot stepping down. The last frame must be identical to `hero-plate` with leg frame 000 on top, because the intro cuts straight to the live hero.

4. `sock.glb`, under 1.5 MB, about 8,000 triangles, white knit with a normal map, hanging straight down with the toe pointing down and to the right.

5. `court/1.mp4` to `8.mp4`, 540 x 360, 4 seconds, silent loops, under 400 KB each, plus a `.webp` poster for each. Feet and socks in real play.

6. `tech/1.mp4` to `4.mp4`, 900 x 856, 5 seconds, silent loops, plus posters: a heel pressing dust off the floor, macro of thick knit, a flexing ankle from the side, toes on warm wood.
   Generator for the first one: Extreme close-up of a foot in a white ribbed crew sock pressing its heel on a dusty hardwood floor, fine dust rises, warm side light, dark background, shallow focus, slow motion.

7. `initials-bg.webp` and `initials-foot.webp`, 2560 x 1440. The first is a blurred court. The second is the cut-out foot, transparent: a leg lying sideways, sole of the shoe at the left, ankle in the middle, shin leaving the frame on the right. The sock must have an empty area at 60% from the left and 57% from the top for the initials.

8. `talk-bg.webp`, 1920 x 1000. Dark leather with thin chalk-like court lines, small plus signs and tiny dashes, a little warm light in the top left corner, everything else nearly black.

9. `talk/1.mp4` and `talk/2.mp4`, 720 x 1280. Portrait clips of your own customers who agreed to be shown, plus posters.

10. `pouch-light.webp` and `pouch-dark.webp`, 760 x 1180, transparent. A clear zip pouch with one white sock, and one with a black sock, seen from the front in soft light, no shadow.

11. `arena.webp`, `arena-lit.webp`, `arena-leg.webp`, 2560 x 1440. A dark arena with a blurred crowd, the same picture much brighter, and a cut-out standing leg in sock and dark shoe, right of center, its top fading to black.

12. `rays.webp`, 1600 x 1000, transparent. A fan of six soft gold light beams that starts at the top edge, already blurred.

13. `paper-grain.webp`, 512 x 512, seamless fine paper grain.

14. `ambient.mp3`, optional, a quiet gym sound loop.

## Commands for me

```
# clip with transparency to 72 frames
ffmpeg -i legs-front.mov -vf "fps=24,scale=1600:-1" -frames:v 72 -start_number 0 -c:v libwebp -quality 78 public/media/legs-front/%03d.webp

# small silent loop
ffmpeg -i in.mp4 -an -vf "scale=900:-2" -c:v libx264 -crf 26 -preset slow -movflags +faststart out.mp4
```

## Size limits

Everything needed for the intro and the first screen: under 5 MB. The whole page: under 30 MB. Load the media of a section only when the visitor is about one and a half screens away from it.

## Done when

- `node scripts/make-placeholders.mjs` fills `public/media`, and running it twice changes nothing.
- The list of files matches this prompt exactly.
