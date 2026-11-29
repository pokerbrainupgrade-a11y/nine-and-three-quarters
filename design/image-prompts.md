# Image prompts — Nine & Three-Quarters (Spellbook)

Generated in Gemini (Q's logged-in account, Chrome). Originals → `assets/img/src/`, web copies → `assets/img/`
(WebP, ≤1600 px long side, ≤250 KB). Each image becomes a tipped-in "plate" in the app (`PLATES` in `assets/data.js`).

## Rules (every prompt)
Original wizarding-atmosphere art only. No characters from the books or films, no actor likenesses, no film
stills, no house or school crests, no Universal or Warner Bros logos, no copied park photographs, no text or
lettering in the image. Real park photos only from Q's own uploads or properly licensed sources (Unsplash),
credited in `CREDITS.md`.

## Style lock (pasted at the start of every prompt)
> Antique storybook plate illustration: hand-coloured copperplate engraving with fine cross-hatching and
> iron-gall sepia linework, muted watercolour washes of madder red, sap green, ochre and faded indigo on aged
> cream paper with soft foxing at the edges; warm lantern light; quiet, wondrous atmosphere; landscape 3:2;
> no people's faces, no text, no lettering, no logos, no signatures.

## Plates
| id | file | prompt (after the style lock) |
|---|---|---|
| day1 | day1-harbor.webp | A pastel Italian harbour village at dusk: fishing boats moored along a curved quay, lantern light reflected on still water, a small piazza with café umbrellas, a bell tower, two tiny distant figures strolling with a pram. |
| day2 | day2-village.webp | A snow-roofed Scottish highland village street in early morning mist, steep gables and crooked chimneys, warm glowing shop windows, a many-towered castle on a crag high above the rooftops. |
| day3 | day3-alley.webp | A narrow, crooked cobbled wizarding market street in old London, leaning shopfronts with bay windows stacked with curiosities, iron shop signs hanging on chains, and a great pale dragon perched on the roof of a white marble bank at the end of the street. |
| day4 | day4-paris.webp | A hidden magical quarter of 1920s Paris at blue hour: wrought-iron street lamps, café awnings, Art Deco façades with gilded ironwork, and at the end of the square a grand government building whose doorway glows with green fireplace flame. |
| day5 | day5-train.webp | A vintage red steam locomotive crossing a curved stone viaduct over a highland glen at golden hour, steam trailing back over the carriages, a small owl flying alongside with a sealed letter. |
| quincy | quincy-library.webp | A candlelit library alcove in a stone vault beneath a lake: green underwater light through a round leaded window, a silver serpent-shaped candleholder, tall stacks of old leather books, a wand resting across an open book. |
| staci | staci-common.webp | A warm, low-ceilinged cellar common room beside a kitchen: round wooden door, honey-gold lamplight, potted plants and drying herbs hanging from the beams, a copper teapot, a yellow-and-black striped scarf over a chair, a wand on the windowsill. |
| baby | baby-nursery.webp | A cosy nursery in a castle tower at night: a wooden cradle with a knitted blanket, a mobile of hand-cut paper stars and tiny broomsticks, a small pointed hat on a peg, moonlight through a leaded window. |

## Log
All generated 2026-11-29 in one Gemini chat (Q's account, "Pro" plan; model picker read "Hydrogen"). Downloaded full size.
| plate | result | original |
|---|---|---|
| day1 | kept, first try | src/day1-harbor.jpg (2528×1696) |
| day2 | kept, first try | src/day2-village.jpg |
| day3 | Gemini self-regenerated once to remove lettering; kept (tiny illegible sign squiggles only) | src/day3-alley.jpg |
| day4 | kept, first try | src/day4-paris.jpg |
| day5 | kept, first try | src/day5-train.jpg |
| quincy | kept, first try | src/quincy-library.jpg |
| staci | kept, first try | src/staci-common.jpg |
| baby | first try had legible lettering on a book spine → regenerated once with "no books and no writing"; kept | src/baby-nursery.jpg |

Web copies: WebP q66, 1000×671 px, 87–141 KB each (first pass at 1300–1600 px cost Lighthouse 8–13 points; the plates display ~350 pt wide, so 1000 px stays sharp).
