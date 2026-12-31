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
- "A concept project: nothing you type leaves this page", one line above the fields. It must stay true: no request, no storage, no logging, no analytics on the fields.
- Two fields (see Address and phone).
- Button: "Send it on 17 December", following the chosen day. #FDEFD2 with #8E1B2C text. It stays the strongest element in the panel.

The mockups predate the fields: the panel is taller than drawn, the section grows with it, and on desktop the panel starts higher (bow about 120px from the top of the section) to stay balanced with the list. Bow, price, day picker and button keep their sizes.

After the button is pressed with both fields valid, the panel shows, without changing height (the address and phone are not repeated):
- "See you on 17 December"
- "Or we would, if Treepost were real. This is a concept project, so nothing was sold or sent. Thank you for dressing the tree."
- Outlined button "Change something", which returns to the choice with everything entered kept, and focus on the chosen day

Footer line: "Treepost is a concept site, designed and built by Olesia", with "Olesia" linking to https://olesiadev.com

## The day picker
- Each day is a glass bauble with its number on it: gold with #1C1203 text; the chosen one is red with #FFF3DC text and 1.16x larger, growing from its cap.
- Build it as a fieldset of native radio inputs, visually hidden, so arrow keys and screen readers work. Each is announced as "17 December". Clear focus ring (#FFDF92).
- Tap area at least 44x44px.

## Address and phone
Between the day picker and the button, each with a visible label above it and no placeholder:
- "Your address": text, autocomplete="address-line1", maxlength 120.
- "Your phone": type="tel", autocomplete="tel", maxlength 20.
- Full panel width, 48px high on phones and 52px on desktop, a transparent dark wash, 2px #FDEFD2 border, radius 4px, #FDEFD2 Newsreader text, never under 16px (iOS zooms in below that). Browser autofill must not turn them white, blue or yellow. Same #FFDF92 focus ring as the rest of the panel.
- No form element and no field names, so nothing can be submitted, even before the page has loaded its script. The values live only in the page's memory.

Validation, when the button is pressed (Enter in a field does the same):
- Empty address: "Tell us where to bring the tree".
- Empty phone, fewer than 7 digits, or anything other than digits, spaces, +, - and brackets: "Add a phone number we could call".
- The error is text under its field (a line is kept for it, so the panel never changes height), linked with aria-describedby and aria-invalid. Focus goes to the first field with an error. An error clears as soon as the field is valid.

Phones: while a field has focus, scroll snapping is off (html[data-typing]), so the keyboard opening, switching fields or closing does not make snapping move the page; the browser keeps the focused field above the keyboard. Snapping comes back shortly after focus leaves the fields.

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
| Fields | 52px high, text 19px, label 18px | 48px high, text 18px, label 16px |
| Button | 62px high, text 25px | 56px high, text 21px |

Desktop: headline and items on the left, panel on the right at x = 884 (with the fields, starting about 175px from the top of the section). Between the two sizes, scale smoothly and stack to one column when the panel no longer fits beside the items. On screens wider than 1440 keep the content centred, no wider than about 1440px plus gentle scaling.
