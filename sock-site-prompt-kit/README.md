# How to use this kit

1. Make an empty folder for your project. Copy `prompts` and `reference` into it.
2. Open that folder in your coding agent and send this message:

   `Read prompts/01-setup-and-rules.md and do only that step. Then stop and tell me how to check it.`

3. Look at the result in the browser. Every prompt ends with a "Done when" list. Check it, and compare with the picture named at the top of the prompt.
4. If it is right, make a git commit and go on with the next number. One prompt at a time, in order.

If your agent cannot read files, paste the text of each prompt and attach its picture.

## When something looks wrong

Send this, with the right numbers:

`Compare the page with reference/05-hero.jpg, frame 4. List every difference in position, size, color and timing. Then fix them. Do not change anything else.`

## What you need to bring

The prompts build everything with stand-in pictures first, so you can start today. For the final look you need your own media. `prompts/02-media.md` lists every file with its size and a text for an image or video generator. The three that matter most:

- the jump: one clip of a player's legs, cut out from the background, saved as 72 frames, twice (both legs, and the front leg alone)
- the intro film, 5.7 seconds, ending on the same picture as the first screen
- a 3D model of your sock

Your own words go into `src/content.ts`.
