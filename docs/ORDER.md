# Order section

Approved mockups in `docs/order/`: `desktop.jpg` and `desktop-sent.jpg` (1440x900 at 1.5x), `phone.jpg` and `phone-sent.jpg` (390x1330 at 2x). "Sent" is the state after the button is pressed.

The section sits right after the scroll story, inside `[data-after-story]`, with `id="order"`. The "Order for €150" and "Send me this tree" buttons lead here. It is a normal page section, not part of the scaled stage, and it has no scroll animation.

## Background
- Painted snow: `order-snow.webp` (2160x1500, drawn at 1440x1000) and `order-snow-mobile.webp` (780x2700, drawn at 390x1350). Phones load only the mobile one.
- The top edge is a snow drift on a transparent background. Pull the section up over the end of the story (about 32px on desktop, 24px on phones) so the drift rises over the story's snow. No strip of page background may show through, and the drift must not touch the scene 6 button or the price.
- Behind and below the image: #DFE6E4. No visible end of the image on tall or wide screens.

## Content
Headline: "It all comes / with the tree" (h2, Emilys Candy, #17382D)
Caption: "Everything you just watched, in one delivery"

Six items, a real list:

| Image | Name | Detail |
| --- | --- | --- |
| tree-bare.webp | A real tree | About 2 metres tall |
| light-string.webp | Warm gold lights | Already on the tree |
| bauble-red.webp over bauble-gold.webp | Glass baubles | Berry and gold |
| bow.webp | Velvet bows | Deep red |
| gingerbread.webp | Gingerbread men | Iced by hand |
| star.webp | A gold star | For the very top |

No quantities anywhere. The item images are decorative (empty alt), the names carry the meaning. Detail text #4B6057.

Order panel (dark green, `order-panel.webp` stretched over #1D4A3A, text #FDEFD2, radius 6px), with `bow.webp` centred on its top edge. The bow never covers text.
- "€150" from the shared price constant, with "Tree, lights, every ornament and delivery" beside it
- "Pick your day in December": 8, 11, 14, 17, 20. Default 17.
- Button: "Send it on 17 December", following the chosen day. #FDEFD2 with #8E1B2C text.
- Note under the button: "A concept project: nothing is sold or sent"

After the button is pressed, the panel shows, without changing height:
- "See you on 17 December"
- "Or we would, if Treepost were real. This is a concept project, so nothing was sold or sent. Thank you for dressing the tree."
- Outlined button "Change the day", which returns to the choice

Footer line: "Treepost is a concept site, designed and built by Olesia", with "Olesia" linking to https://olesiadev.com

## The day picker
- Each day is a glass bauble with its number on it: gold with #1C1203 text; the chosen one is red with #FFF3DC text and 1.16x larger, growing from its cap.
- Build it as a fieldset of native radio inputs, visually hidden, so arrow keys and screen readers work. Each is announced as "17 December". Clear focus ring (#FFDF92).
- Tap area at least 44x44px.

## Sizes
| | Desktop 1440 | Phone 390 |
| --- | --- | --- |
| Side margins | 76px | 24px |
| Headline | 88px / 0.98 | 50px / 0.98, centred |
| Caption | 28px | 20px, centred, balanced |
| Items | 3 columns, image 112px high, name 23px, detail 18px | 2 columns, image 74px high, name 18px, detail 16px |
| Panel | 480px wide, padding 104 40 34 | full width, padding 78 24 24 |
| Bow | 104px wide | 80px wide |
| Price | 92px | 68px |
| Day baubles | 66px wide | 54px wide |
| Button | 62px high, text 25px | 56px high, text 21px |

Desktop: headline and items on the left, panel on the right at x = 884, starting about 222px from the top of the section. Between the two sizes, scale smoothly and stack to one column when the panel no longer fits beside the items. On screens wider than 1440 keep the content centred, no wider than about 1440px plus gentle scaling.
