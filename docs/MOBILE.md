# Phone layout

Approved mockups: `docs/mobile/scene-1.jpg` to `scene-6.jpg`, a 390x844 stage saved at 2x. Same scenes, colours, animation and order as desktop. The composition changes, and the story moves one scene per swipe (see Scrolling). The mockups predate the larger tree and headline below; the numbers here win.

## Composition on the 390x844 stage
- Tree box: the same 588x730 box, scaled to 0.70, centred horizontally, foot of the trunk at y = 712. The tree is about 412px wide. Ornaments, star, tree-front and light mask stay inside the box and scale with it.
- Gifts sit inside the tree box at left 40, top 542, width 508, height 173, before the 0.70 scale.
- Headline: Emilys Candy 56px / 0.97, centred, two lines, top at y = 42. Scene 4 is smaller (41px) so its longer line fits.
- Caption: Newsreader 500, 20px / 1.1, centred, 10px under the headline. At least 20px between the caption and the star, at every size.
- Button: 24px from both sides, 28px from the bottom plus env(safe-area-inset-bottom), 56px high, text 21px.
- One line of dark text (#22303A, 17px / 1.15) centred 12px above the button, always at least 8px clear of the gifts. On small screens (360x640) the gap to the button shrinks to 6px and the button moves down (never nearer than 12px to the bottom) to make that room: "Scroll to dress the tree" in scene 1, "€150, delivered by 20 December" in scene 6, nothing in between.
- No scene dots and no big price block on phones.

Two-line headlines:
1. Fresh from / the forest
2. Let there / be light
3. Hang the / red & gold
4. Then add / something sweet
5. Reach for / the star
6. Take me / home

## Background
- Halo and glow are centred behind the tree at about (195, 517). The halo reaches 466px, the glow 276px. They scale with the tree about the foot of the trunk.
- The light burst behind the star is centred on the star at about (195, 266), 462x434.
- A soft dark gradient at the top (black 34% to 0 over the first 40%) keeps the text readable.
- Brush strokes cover the whole screen, with the centre of the swirl behind the tree. No visible edge.
- `snow-ground-mobile.webp` is 430x300 at 2x, at left -20, top 608. Its painted shadow lines up with the trunk.
- When the browser bar hides, the extra space at the bottom shows more painted snow: faded copies of the plain lower half of `snow-ground-mobile.webp`. No flat strip, seam or stretching.
- Snowflakes are fainter behind the text.

## Other sizes
- Use this layout for portrait screens up to 1024px wide. Landscape phones and everything wider use the desktop layout.
- Scale the stage by the smaller of width / 390 and height / 844, using svh. The background always covers the full screen.
- The button always keeps 24px side margins, up to 420px wide. Caption and note never go below 16px.

## Scrolling (phones only; desktop keeps its scroll scrub)
- One swipe = one scene. Native CSS scroll snap: `scroll-snap-type: y mandatory` on `html`, and one invisible, aria-hidden snap anchor per scene at that scene's rest position (`scroll-snap-align: start`, `scroll-snap-stop: always`).
- Content after the story goes inside one `[data-after-story]` element, which is one more snap point. When it is taller than the screen it scrolls freely inside; swiping back up returns to scene 6.
- The swipe chooses the scene; the story plays to it at its own pace on the same timeline, not scrubbed. The target follows the real scroll: about 15% of a scene toward the next scene chooses it, with a little hysteresis so it does not flicker, and several quick swipes move it on scene by scene. When the scroll rests on scene n, the target is n. If a drag snaps back, the animation returns too.
- Times, in `phoneSceneSeconds` (lib/scenes.ts): lights 1.4s, baubles 2s, bows and gingerbread 2.2s, star 1.5s, gifts 1.5s. Going back takes half as long. A new target mid-play carries on from where the story is, faster (0.6x), never jumping, queueing or restarting.
- Load, reload, resize and rotation show the right scene at once, without playing.
- Text cross-fades on its own: the old headline fades out (0.2s), then the new one fades in (0.3s), so it is fully visible within 0.6s while the ornaments are still falling behind it. Two headlines are never readable at once. The button label, the hint and the price line change with the headline.
- Reduced motion: short cross-fades only (0.4s), nothing falls.
