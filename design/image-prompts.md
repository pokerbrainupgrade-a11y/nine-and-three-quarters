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


## Pass 2 — one art version per slot (prompts #9–#51)
Plates #1–#8 are the originals above (day1–day5, quincy, staci, baby). Same style lock. Machine copy: `assets/img/src/gemini/prompts.json`.
Status column: queued → done / regenerated / dropped.

| # | slot | prompt (after the style lock) | status |
|---|---|---|---|
| 9 | land-hogsmeade | A vast many-towered castle on a rocky crag above a dark lake and pine forest, wide daytime view from across the water. | done (screen capture) |
| 10 | land-diagon | A grand white marble wizarding bank with crooked columns at the end of a cobbled street, a pale dragon coiled on its domed roof. | done (screen capture) |
| 11 | land-ministry | A monumental Art Deco ministry atrium with dark green glazed tiles, golden arches and rows of tall fireplaces glowing green. | done (screen capture) |
| 12 | fly | View from an aeroplane window over a sea of morning clouds, the wing tip catching the sun. | done (screen capture) |
| 13 | portofino-hotel | A grand pastel Italian waterfront hotel with shuttered windows and terracotta roofs around a small harbour, bright midday. | done (screen capture) |
| 14 | portofino-harbor | A harbourside piazza at sunset, café tables and strings of lanterns, small boats rocking on golden water. | done (screen capture) |
| 15 | mama-dellas | A cosy trattoria table: a wide bowl of hand-rolled pasta, a carafe of red wine, a candle, patterned wallpaper behind. | done (screen capture) |
| 16 | early-entry | Tall iron park gates beside a stone lighthouse at first light, lamps still lit, an empty path leading in. | done (screen capture) |
| 17 | hagrids | An old enchanted motorbike with a sidecar parked beside mossy castle ruins at the edge of a dark forest. | done (screen capture) |
| 18 | forbidden-journey | Looking up at towering castle gates flanked by stone pillars topped with winged boars, the castle rising steeply behind. | done (screen capture) |
| 19 | ollivanders | The inside of a narrow wand shop: thousands of slim boxes stacked floor to ceiling, a rolling ladder, one lamp on a dusty counter. | done (screen capture) |
| 20 | three-broomsticks | A timber-beamed country inn hall with iron chandeliers, long tables and three broomsticks crossed above a great fireplace. | done (screen capture) |
| 21 | pool | A quiet resort swimming pool edged with striped umbrellas and cypress trees in drowsy afternoon sun. | done (screen capture) |
| 22 | hotel-dinner | A wood-fired pizza on a wooden board on an outdoor table in an Italian piazza at early evening. | done (screen capture) |
| 23 | castle-night | A great castle at night, its towers washed in coloured light and sparks, seen from a village street below. | done (screen capture) |
| 24 | london-waterfront | A tall, narrow, purple triple-decker bus parked on a foggy London street beside Georgian townhouses and a gas lamp. | done (screen capture) |
| 25 | gringotts | A long marble banking hall under huge crystal chandeliers, high clerks' desks down both sides with brass scales and ledgers. | done (screen capture) |
| 26 | knockturn | A dark, narrow alley of sinister shops under a permanent night sky, crooked lanterns, a hanging sign shaped like a skeletal hand. | done (screen capture) |
| 27 | leaky-cauldron | A shabby, welcoming old pub interior with a huge fireplace, blackened beams and a cauldron-shaped sign by the door. | done (screen capture) |
| 28 | hogwarts-express | A red steam locomotive waiting at a brick railway platform under an iron-and-glass roof, steam curling round a luggage trolley. | done (screen capture) |
| 29 | dragon | A pale dragon on a bank rooftop breathing a plume of fire into the dusk above a crooked street. | queued — Gemini limit reached 2026-11-29 |
| 30 | toothsome | A fantastical steampunk chocolate factory with tall brass smokestacks and riveted pipes beside a canal at twilight. | queued — Gemini limit reached 2026-11-29 |
| 31 | epic-entrance | A monumental celestial gateway tower of brass rings and astrolabe gears at the entrance to a great garden park, dawn. | queued — Gemini limit reached 2026-11-29 |
| 32 | battle-ministry | A row of tall arched fireplaces burning with green flame in a vast dark-tiled government hall, a brass lift cage beyond. | queued — Gemini limit reached 2026-11-29 |
| 33 | place-cachee | A hidden Paris square in the 1920s: striped café awnings, wrought-iron balconies, a Métro-style entrance arch and a circus poster column without text. | queued — Gemini limit reached 2026-11-29 |
| 34 | cirque-arcanus | A magical circus big top striped in midnight blue and gold, lanterns strung outside, the silhouette of a great bird above. | queued — Gemini limit reached 2026-11-29 |
| 35 | quiet-hour | A pram parked in dappled shade under plane trees beside a park bench, a blanket and a picnic basket. | queued — Gemini limit reached 2026-11-29 |
| 36 | other-world | A Viking village of carved wooden longhouses on sea cliffs with small dragons wheeling in the sky. | queued — Gemini limit reached 2026-11-29 |
| 37 | celestial-park | Illuminated fountains and star-patterned gardens at dusk, a great carousel of constellations glowing in the distance. | queued — Gemini limit reached 2026-11-29 |
| 38 | breakfast | A small café table in morning light: two espresso cups, a basket of pastries, a folded newspaper without text, harbour behind. | queued — Gemini limit reached 2026-11-29 |
| 39 | checkout | Worn leather trunks and suitcases stacked on a brass hotel luggage cart in a marble lobby. | queued — Gemini limit reached 2026-11-29 |
| 40 | butterbeer | A frothy mug of golden butterscotch drink on a barrel-top beside a red wooden street cart. | queued — Gemini limit reached 2026-11-29 |
| 41 | owl-post | A village post office with owls roosting in the rafters, pigeonholes of parcels and a brass stamp on the counter. | queued — Gemini limit reached 2026-11-29 |
| 42 | fly-home | An aeroplane wing against a deep orange sunset above the clouds, seen from the window. | queued — Gemini limit reached 2026-11-29 |
| 43 | borgin-burkes | A dim curiosity shop of dark antiques: a tall black lacquered cabinet, skulls, a withered hand on a cushion, dusty glass cases. | queued — Gemini limit reached 2026-11-29 |
| 44 | shopfronts | Crooked wizarding shop windows: brass telescopes and globes in one, self-writing quills and ink bottles in the next. | queued — Gemini limit reached 2026-11-29 |
| 45 | spell-spot | A hand holding a slender wooden wand, pointing at a shop window where a feather floats; a brass medallion set in the cobbles. | queued — Gemini limit reached 2026-11-29 |
| 46 | hogs-head | A rough village tavern bar with a boar's head mounted behind it, barrels, pewter tankards and a single lantern. | queued — Gemini limit reached 2026-11-29 |
| 47 | florean | A cheerful ice-cream parlour with a striped awning and a tall swirled cone on the counter. | queued — Gemini limit reached 2026-11-29 |
| 48 | weasleys | A riotous orange joke-shop front several storeys tall, its windows crammed with fireworks, tricks and toys, a top hat tipping on the roof. | queued — Gemini limit reached 2026-11-29 |
| 49 | madam-malkins | A robe-maker's shop: dark robes on wooden mannequins, bolts of cloth, striped scarves and a tape measure floating in mid-air. | queued — Gemini limit reached 2026-11-29 |
| 50 | hippogriff | A proud hippogriff, half eagle and half horse, standing in a pumpkin patch beside a small round stone hut. | queued — Gemini limit reached 2026-11-29 |
| 51 | stroller | A parent seen from behind pushing a pram along a cobbled village street towards a distant castle. | queued — Gemini limit reached 2026-11-29 |

### Pass 2 log (2026-11-29)
- Done: 20 of 43 (#9–#28), none rejected, none regenerated. With the 8 original plates, 28 of 51 slots have art.
- Stopped at #29 (dragon): Gemini said "I can create more images as soon as your limit resets. Check your usage in Settings." Banner: limit resets 7:28 PM. 23 prompts stay queued above.
- Chrome blocked Gemini downloads after scripted clicks, so #9–#28 were saved as screen captures (1038×681, inside the paper border) rather than full-size originals. Full-size versions remain in the Gemini chat "Castle on a Crag".
- No stock photo was uploaded to Gemini as a reference; every prompt was written from the scene description.

### Pass 2b — ChatGPT (2026-11-29)
Q asked for ChatGPT to cover what Gemini's limit left. 14 of the 23 queued prompts were generated there in the
engraved style lock (#29–#42: dragon … fly-home, 1536×1024 downloads in `assets/img/src/chatgpt/`), then the run
was stopped. Still without art: borgin-burkes, shopfronts, spell-spot, hogs-head, florean, weasleys,
madam-malkins, hippogriff, stroller. ChatGPT's rendering is warmer and more painterly than Gemini's engravings.

## Pass 3 — realistic photographs (QUEUED, not started)
Q's direction 2026-11-29: the AI pictures should look like real-life photographs, not drawings. To do when usage
renews: regenerate all 51 slots from `assets/img/src/real/prompts.json` into `assets/img/src/real/<slot>.png`,
then swap the pipeline to the version saved as `tools/images-realistic-pass.py.txt` (art from `src/real` only,
credit "AI-generated image, <maker>, prompt #N"). New style lock:
> Create a photorealistic image that looks like a real photograph taken on location with a full-frame camera:
> natural light, true-to-life materials and textures, realistic depth of field, subtle film grain, warm slightly
> muted colour grade. Not an illustration, drawing, painting or 3D render. Landscape 3:2, filling the frame.
> No people's faces, no text, no lettering, no logos, no watermarks. Subject: <prompt>
