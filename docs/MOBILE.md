# Phone layout

Approved mockups: `docs/mobile/scene-1.jpg` to `scene-6.jpg`, a 390x844 stage saved at 2x. Same scenes, colours, animation and order as desktop. Only the composition changes.

## Composition on the 390x844 stage
- Tree box: the same 588x730 box, scaled to 0.66, centred horizontally, foot of the trunk at y = 704. The tree is about 388px wide. Ornaments, star, tree-front and light mask stay inside the box and scale with it.
- Gifts sit inside the tree box at left 40, top 542, width 508, height 173, before the 0.66 scale.
- Headline: Emilys Candy 53px / 0.97, centred, two lines, top at y = 54. Scene 4 is smaller (about 39px) so its longer line fits.
- Caption: Newsreader 500, 20px, centred, 10px under the headline.
- Button: 24px from both sides, 28px from the bottom plus env(safe-area-inset-bottom), 56px high, text 21px.
- One line of dark text (#22303A, 17px) centred just above the button: "Scroll to dress the tree" in scene 1, "€150, delivered by 20 December" in scene 6, nothing in between.
- No scene dots and no big price block on phones.

Two-line headlines:
1. Fresh from / the forest
2. Let there / be light
3. Hang the / red & gold
4. Then add / something sweet
5. Reach for / the star
6. Take me / home

## Background
- Halo and glow are centred behind the tree at about (195, 520). The halo reaches 440px, the glow 260px.
- A soft dark gradient at the top (black 34% to 0 over the first 40%) keeps the text readable.
- Brush strokes cover the whole screen, with the centre of the swirl behind the tree. No visible edge.
- `snow-ground-mobile.webp` is 430x300 at 2x, at left -20, top 600. Its painted shadow lines up with the trunk.
- Snowflakes are fainter behind the text.

## Other sizes
- Use this layout for portrait screens up to 1024px wide. Landscape phones and everything wider use the desktop layout.
- Scale the stage by the smaller of width / 390 and height / 844, using svh. The background always covers the full screen.
- The button always keeps 24px side margins, up to 420px wide. Caption and note never go below 16px.
