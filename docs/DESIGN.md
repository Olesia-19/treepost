# Treepost: design brief

One-page scroll story for a fictional service that delivers a Christmas tree with its decorations.
One tree stays pinned on screen. As the visitor scrolls, the tree gets decorated and the background mood changes. Snow falls the whole time.

## Sources of truth, in this order
1. `docs/screens/*.jpg`: how every scene and transition must look at 1440x810.
2. `docs/scene-data.json`: exact copy, colours, positions and sizes. All positions are px on a 1440x810 stage. Bauble, sweet, star and tree-front positions are relative to the 588x730 tree box, before its 1.05 scale.
3. `docs/scroll-prototype.txt`: source of the approved prototype. Use its timing and easing maths. Its template syntax belongs to a design tool, so do not copy the markup or the per-scroll `setState`.

## Fonts (next/font/google)
- Headlines and price: Emilys Candy 400, 138px / 0.96 on the 1440 stage.
- Everything else: Newsreader 500. Caption 34px, button 25px.

## Layers, back to front
1. Six full-size skies, cross-faded with opacity only. Each sky: base colour, a wide halo and a small glow centred behind the tree at (1010, 480), and a soft dark gradient on the left for text contrast.
2. Light burst behind the star (scenes 5 and 6).
3. `brush-strokes.webp`, very slowly rotating with scroll, scaled to 1.12 so its edges never show.
4. `snow-ground.webp`
5. Tree box: `tree-bare`, then `tree-lights` revealed by a soft top-to-bottom mask, baubles, sweets, `star`, then `tree-front` (branches that hide the foot of the star).
6. `gifts.webp` (scene 6)
7. `snowflakes.webp`, two stacked copies in a seamless 26s CSS loop, faint behind the text.
8. Text, button, scene dots.

## Scroll
- About 800px of scroll per scene transition, five transitions. Each scene rests for the first and last 10% of its segment.
- 1 to 2: lights reveal downwards. 2 to 3: baubles drop one after another with a small overshoot and swing. 3 to 4: bows and gingerbread drop the same way. 4 to 5: star lowers, then the light burst appears. 5 to 6: gifts rise and fade in, the price appears, the button label becomes "Send me this tree".
- Old text moves up and fades, new text rises from below.
- Everything runs backwards when scrolling up.
