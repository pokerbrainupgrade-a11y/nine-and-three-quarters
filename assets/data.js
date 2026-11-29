/* Nine & Three-Quarters — trip content (reference data, no logic).
   Stop ids are stable keys for saved check-offs: never reuse or rename one.
   `check: true` marks a fact not yet verified against Universal's official site → shows "Check before trip". */
'use strict';

var META = {
  title: 'Nine & Three-Quarters',
  resort: 'Universal Orlando',
  travelers: 'Quincy, Staci & the baby',
  parkTimeZone: 'America/New_York',
  factsVerified: '2026-11-29', // see design/facts-verified.md for sources
  universalApp: { label: 'Universal Orlando app', note: 'Wait times · maps · showtimes', href: 'https://apps.apple.com/us/app/universal-orlando-resort/id878217080' }
};

/* Images are linked by slot id (img: '...'). Files, captions and credits live in assets/img/credits.json. */

/* at = minutes after midnight, park time. Used only to work out "now" and "next". */
var DAYS = [
  { n: 'I', id: 1, name: 'Arrival', place: 'Portofino Bay & the harbor', park: 'Hotel day',
    lede: 'Land, drop the bags, and let the harbor slow you down. Nothing in a park today; the magic starts tomorrow.',
    must: 'An early dinner with strolling musicians', img: 'day1',
    stops: [
      { id: 'd1-fly', img: 'fly', at: 600, time: 'Morning', title: 'Fly PHX → MCO', note: 'A nonstop that lands early afternoon. Gate-check the stroller and car seat. Wear layers: the humidity meets you at the jet bridge.' },
      { id: 'd1-hotel', img: 'portofino-hotel', at: 960, time: '4:00 PM', title: 'Check in at the hotel', note: 'Suggested home base: Loews Portofino Bay (check-in 4 PM). Ask for a crib when you book. Its room key works as Express Unlimited at Universal Studios and Islands of Adventure until the parks close on check-out day — not at Epic Universe.', tags: ['Suggested', 'To book'] },
      { id: 'd1-harbor', img: 'portofino-harbor', at: 1050, time: '5:30 PM', title: 'Sunset on the harbor', note: 'Walk the piazza and the waterfront while the baby naps in the stroller. A drink at The Thirsty Fish, then watch the boats come in.' },
      { id: 'd1-dinner', img: 'mama-dellas', at: 1110, time: '6:30 PM', title: 'Mama Della’s Ristorante', note: 'Strolling musicians, hand-rolled pasta, a room like a grandmother’s cottage. Book ahead; an early table suits a baby. Musica della Notte starts on the piazza around 7:30.', tags: ['To book'] }
    ] },
  { n: 'II', id: 2, name: 'Hogsmeade', place: 'Islands of Adventure', park: 'Islands of Adventure',
    lede: 'Snow on the roofs in the Florida heat, chimneys crooked on purpose, and the castle up the hill. Start early; the creatures are waiting.',
    must: 'Hagrid’s at opening, with Child Swap', img: 'day2',
    stops: [
      { id: 'd2-epa', img: 'early-entry', at: 450, time: '7:30 AM', title: 'Early Park Admission', note: 'Hotel guests with a park ticket get in up to an hour early at select rides. Which parks offer it changes week to week — check the calendar for your dates, then go straight to the back of Hogsmeade.', tags: ['Early entry'], check: true },
      { id: 'd2-hagrid', img: 'hagrids', at: 480, time: '8:00 AM', title: 'Hagrid’s Magical Creatures Motorbike Adventure', note: 'No Express on this one, so ride it first. Child Swap: one of you rides while the other waits with the baby in the swap area, then you trade without queuing again.', tags: ['Child Swap'] },
      { id: 'd2-fj', img: 'forbidden-journey', at: 555, time: '9:15 AM', title: 'Forbidden Journey', note: 'Walk the full castle queue once: the greenhouse, the talking portraits, the headmaster’s office. Child Swap again at the end.', tags: ['Child Swap'] },
      { id: 'd2-wand', img: 'ollivanders', at: 630, time: '10:30 AM', title: 'Ollivanders wand ceremony', note: 'The wand chooses the wizard. Stand near the front so the baby can see the light find someone.', tags: ['Signature'] },
      { id: 'd2-lunch', img: 'three-broomsticks', at: 690, time: '11:30 AM', title: 'Three Broomsticks', note: 'The Great Feast platter under the cast-iron chandeliers. Frozen Butterbeer first; Hog’s Head Brew and Dragon’s Scale at the bar next door.' },
      { id: 'd2-nap', img: 'pool', at: 780, time: '1:00 PM', title: 'Nap & pool reset', note: 'Boat or walk back to the hotel in the worst of the heat. Everyone naps, including you.', tags: ['Baby'] },
      { id: 'd2-dinner', img: 'hotel-dinner', at: 1080, time: '6:00 PM', title: 'Early dinner at the hotel', note: 'Something easy at Portofino: Trattoria del Porto, or pizza from Sal’s Market Deli.' },
      { id: 'd2-dusk', img: 'castle-night', at: 1230, time: 'After dark', title: 'Hogwarts Always', note: 'The projection show on the castle runs on select nights only — check the calendar in the Universal app. Ear protection for the baby.', tags: ['Signature', 'Select nights'] }
    ] },
  { n: 'III', id: 3, name: 'Diagon Alley', place: 'Universal Studios Florida', park: 'Universal Studios Florida',
    lede: 'London first, then the brick wall gives way. Take twenty quiet minutes to just walk the alley before you ride anything.',
    must: 'Gringotts, and the Hogwarts Express both ways', img: 'day3',
    stops: [
      { id: 'd3-london', img: 'london-waterfront', at: 480, time: '8:00 AM', title: 'Through the brick wall', note: 'The London waterfront: the Knight Bus, Grimmauld Place, King’s Cross. Then the hidden way in, and the dragon on the bank overhead.' },
      { id: 'd3-gringotts', img: 'gringotts', at: 510, time: '8:30 AM', title: 'Escape from Gringotts', note: 'Do the full queue once: the marble lobby of goblins at their desks is the show. Child Swap.', tags: ['Child Swap'] },
      { id: 'd3-knockturn', img: 'knockturn', at: 585, time: '9:45 AM', title: 'Knockturn Alley & spell spots', note: 'Permanent night in a side street. Find Borgin and Burkes and listen at the Vanishing Cabinet, then cast at the medallions in the cobbles.' },
      { id: 'd3-lunch', img: 'leaky-cauldron', at: 690, time: '11:30 AM', title: 'Leaky Cauldron', note: 'Wooden booths and hanging lanterns. Ploughman’s platter to share and Toad in the Hole. Fishy Green Ale from The Hopping Pot for whoever’s not pushing the stroller.' },
      { id: 'd3-express', img: 'hogwarts-express', at: 765, time: '12:45 PM', title: 'Hogwarts Express, both ways', note: 'King’s Cross to Hogsmeade and back. A different show in each direction. Needs a Park-to-Park ticket; no minimum height.', tags: ['Signature'] },
      { id: 'd3-nap', img: 'pool', at: 870, time: '2:30 PM', title: 'Nap & pool reset', note: 'Back to the hotel through the hottest hours.', tags: ['Baby'] },
      { id: 'd3-dragon', img: 'dragon', at: 1110, time: '6:30 PM', title: 'Diagon after dark', note: 'The dragon on Gringotts breathes fire every so often; stand back from the bank with the baby, it’s loud and hot.' },
      { id: 'd3-dinner', img: 'toothsome', at: 1170, time: '7:30 PM', title: 'Toothsome Chocolate Emporium', note: 'CityWalk. Reserve online. Bacon cheeseburger egg rolls and one enormous shared milkshake.', tags: ['To book'] }
    ] },
  { n: 'IV', id: 4, name: 'Ministry of Magic', place: 'Epic Universe', park: 'Epic Universe',
    lede: 'Wizarding Paris in the 1920s, a Métro-Floo into the Ministry, and a park that feels newly minted.',
    must: 'Battle at the Ministry, first thing', img: 'day4',
    stops: [
      { id: 'd4-arrive', img: 'epic-entrance', at: 450, time: '7:30 AM', title: 'To Epic Universe', note: 'Make sure your ticket includes Epic (newer multi-day Park-to-Park tickets cover all four parks). Hotel Express doesn’t work here; Epic Express is sold separately. Aim to be there for opening.', tags: ['Plan ahead'] },
      { id: 'd4-ministry', img: 'battle-ministry', at: 480, time: '8:00 AM', title: 'Harry Potter and the Battle at the Ministry', note: 'Travel by Métro-Floo, then down in the lift to the Ministry. 40-inch minimum, so Child Swap. Ride it first, while the line is short.', tags: ['Signature', 'Child Swap'] },
      { id: 'd4-paris', img: 'place-cachee', at: 570, time: '9:30 AM', title: 'Wander Place Cachée', note: 'Wizarding Paris: wrought iron, café awnings, shopfronts that never appear on screen. Pastries and coffee at Café L’air De La Sirène.' },
      { id: 'd4-cirque', img: 'cirque-arcanus', at: 660, time: '11:00 AM', title: 'Le Cirque Arcanus', note: 'A live show of puppetry and fantastic beasts, sit-down and shaded. Showtimes are in the app.', tags: ['Show'] },
      { id: 'd4-lunch', img: 'quiet-hour', at: 735, time: '12:15 PM', title: 'Lunch & a quiet hour', note: 'The Family Care Center for feeding and changing is right next to the Ministry of Magic land. Epic is a drive from the hotel, so the nap happens in the stroller today.', tags: ['Baby'] },
      { id: 'd4-other', img: 'other-world', at: 900, time: '3:00 PM', title: 'One more world', note: 'Pick one other land for the afternoon. Keep it gentle; you’ve had a big morning.' },
      { id: 'd4-dusk', img: 'celestial-park', at: 1140, time: '7:00 PM', title: 'Celestial Park at dusk', note: 'Fountains and lights as the park switches to night. Then home.' }
    ] },
  { n: 'V', id: 5, name: 'Farewell', place: 'One last Butterbeer', park: 'Hotel & one park',
    lede: 'A slow morning, a last walk through the land that hit hardest, and a letter home from Hogsmeade.',
    must: 'One last Butterbeer', img: 'day5',
    stops: [
      { id: 'd5-breakfast', img: 'breakfast', at: 510, time: '8:30 AM', title: 'Slow breakfast on the piazza', note: 'No rope drop today.' },
      { id: 'd5-checkout', img: 'checkout', at: 660, time: '11:00 AM', title: 'Check out, bags held', note: 'Check-out is 11 AM. Ask the bell desk to hold the bags for the afternoon; your room key still works as Express until the parks close.', check: true },
      { id: 'd5-last', img: 'butterbeer', at: 720, time: '12:00 PM', title: 'One last Butterbeer', note: 'Back to whichever land hit hardest. One re-ride, one last walk, one last mug.' },
      { id: 'd5-owl', img: 'owl-post', at: 810, time: '1:30 PM', title: 'Owl Post', note: 'Send a postcard home from Hogsmeade. It goes out with a Hogsmeade postmark.' },
      { id: 'd5-fly', img: 'fly-home', at: 960, time: 'Afternoon', title: 'To MCO and home', note: 'Allow 30–40 minutes by car, more at rush hour. Window seat on the left for the sunset heading west.' }
    ] }
];

/* Trackers. Group keys bb/worlds/spells/eggs match the original app's saved data. */
var TRACKERS = [
  { grp: 'bb', title: 'The Butterbeer Passport', sub: 'every way it’s served, stamped together', items: [['Frozen', 'in the heat, first'], ['Cold', 'the classic'], ['Hot', 'if it’s on the menu'], ['Ice cream', 'Florean Fortescue’s']] },
  { grp: 'worlds', title: 'The Three Worlds', sub: 'walk all three to break the seal', items: [['Hogsmeade', 'Islands of Adventure'], ['Diagon Alley', 'Universal Studios Florida'], ['Ministry of Magic', 'Epic Universe']] },
  { grp: 'spells', title: 'The Spellcasting Log', sub: 'get the motion right and the world answers', items: [['Alohomora', 'unlock what was locked'], ['Incendio', 'light lamps and hidden flames'], ['Wingardium Leviosa', 'lift things in shop windows'], ['Aguamenti', 'water from fountains and spouts'], ['Reparo', 'mend the broken behind the glass'], ['Descendo', 'lower what hangs above']] },
  { grp: 'eggs', title: 'The Easter-Egg Hunt', sub: 'spotted together, counted once', items: [['The Vanishing Cabinet', 'Borgin and Burkes'], ['The talking shrunken head', 'the Knight Bus'], ['Moaning Myrtle', 'the restrooms'], ['The unwritten shopfronts', 'Wiseacre’s · Scribbulus'], ['Fantastic Beasts details', 'around the Ministry'], ['An unmarked spell spot', 'undocumented · yours']] },
  { grp: 'baby', title: 'The First-Year’s Firsts', sub: 'for the smallest wizard in the party', items: [['First wave of a wand', 'held by a grown-up'], ['First train ride', 'the Hogwarts Express'], ['First sight of the castle', 'from the bridge'], ['First owl post', 'a letter home'], ['First photo with the Knight Bus', 'London waterfront'], ['First nap in Hogsmeade', 'it counts']] }
];

/* Wings. Block types: cover, prose, worlds, cards, list, plates, tips, letter, quote. */
var WINGS = {
  quincy: { who: 'Quincy', house: 'Slytherin', crest: 'sly', blurb: 'The making-of issue: canon, craft and the machines behind the magic.', blocks: [
    { type: 'cover', kicker: 'The Making-Of Issue', title: 'The Wizarding', em: 'World', deck: 'The one you’ve been reading toward since before it was a theme park. Since before it was a movie. Since it was just a book and a boy under a staircase.', meta: 'A superfan’s field manual · three parks · every world', img: 'wing-quincy' },
    { type: 'prose', kicker: 'Author’s note', title: 'You didn’t discover this world. You grew up inside it.', lede: 'Some people come to Hogwarts as tourists. You’re coming home to a place you’ve had memorized for twenty years — and this time, someone built it at full scale and left the lights on.', dropcap: true, paras: [
      'There’s a specific kind of person who reads the appendix. Who knows the wand woods. Who can tell you which staircase moves on which day and why the Room of Requirement only appears when you truly need it. You are that person. You were that kid, flashlight under the covers, three chapters past your bedtime, already dreading the last page because you never wanted it to end.',
      'It doesn’t have to end. That’s the whole thing. For five days, the fiction becomes architecture you can walk through, food you can taste, a train you can board on a platform between nine and ten. Diagon Alley isn’t a set you’re visiting — it’s a place you already know, rendered in brick and iron and glass by people who cared as much as you do.',
      'This isn’t a brochure for a theme park trip. It’s a field manual for a homecoming — organized the way a superfan actually experiences these places: by craft, by lore, by the small details that reward the person who knows what to look for.',
      'Wands out. Robes on. Let’s go home.'], sign: 'The editors' },
    { type: 'worlds', kicker: 'Three parks · three eras · one obsession', title: 'The whole canon, built.', lede: 'No other place on Earth holds all three Wizarding Worlds at once. You’re going to walk every one of them in a single trip.', items: [
      { n: 'I', park: 'Islands of Adventure', img: 'land-hogsmeade', t: 'Hogsmeade & Hogwarts Castle', meta: 'Opened 2010 · the original', body: ['The one that started it all. A snow-dusted Scottish village at the foot of the castle, with Forbidden Journey housed in the castle itself — a walk-through that is the payoff: the greenhouses, the Defence Against the Dark Arts classroom, the talking portraits, the headmaster’s office.', 'This is where Hagrid’s Magical Creatures Motorbike Adventure lives — the story coaster fans rank among the best anywhere.'] },
      { n: 'II', park: 'Universal Studios Florida', img: 'land-diagon', t: 'Diagon Alley & Knockturn Alley', meta: 'Opened 2014 · the masterpiece', body: ['Widely considered the finest themed land ever built. You enter through a hidden London waterfront — Grimmauld Place, the Knight Bus, the Leaky Cauldron front — then the brick wall parts and the fire-breathing dragon is overhead.', 'Escape from Gringotts anchors it, but the real reward is Knockturn Alley: a permanently darkened side street with Borgin and Burkes in it. The darker, denser, more novelistic Wizarding World, built for readers.'] },
      { n: 'III', park: 'Epic Universe', img: 'land-ministry', t: 'Ministry of Magic & 1920s Paris', meta: 'Opened 2025 · the new frontier', body: ['The newest and most ambitious Wizarding World yet — and the first to reach into the Fantastic Beasts era. Wizarding Paris of the 1920s, with a Floo network that drops you into the Ministry of Magic for Battle at the Ministry.', 'For a superfan this is the frontier — the part of the canon you’ve never been able to visit until now.'] }] },
    { type: 'cards', kicker: 'The details only you will notice', title: 'The Easter eggs earn the pilgrimage.', lede: 'Anyone can ride the rides. The reward for reading the books forty times is that this world is stuffed with things only you will catch.', items: [
      { tag: 'Diagon Alley · deep cut', img: 'borgin-burkes', t: 'The Vanishing Cabinet in Borgin and Burkes', body: 'In the Knockturn Alley window sits the twin of the cabinet Draco mended. Listen closely and you may hear a bird inside — a nod to the one he tested it on.' },
      { tag: 'London · interactive', img: 'london-waterfront', t: 'The talking shrunken head on the Knight Bus', body: 'The shrunken head by the Knight Bus will banter with you if you linger. Improvised, and different every time. Most people walk past. You won’t.' },
      { tag: 'Set craft', img: 'day2', t: 'Moaning Myrtle in the restrooms', body: 'Her sighing and splashing are piped into the Hogsmeade restrooms beside the Three Broomsticks. The greatest use of a restroom audio budget in themed-entertainment history.' },
      { tag: 'Diagon Alley · storefronts', img: 'shopfronts', t: 'The unwritten shops', body: 'Wiseacre’s, Scribbulus and others — shopfronts invented to fill the canon’s gaps. Peer in the windows: brooms on display, self-writing quills mid-scribble.' },
      { tag: 'Ministry · Fantastic Beasts', img: 'place-cachee', t: 'Newt’s-era details', body: 'The Ministry land is layered with Fantastic Beasts references — set dressing that assumes you’ve seen the spin-offs and read the screenplays. You have.' },
      { tag: 'Everywhere · interactive wands', img: 'spell-spot', t: 'The hidden spell spots', body: 'Beyond the marked medallions, fans have mapped a few unmarked spots the wand will answer. Finding one nobody told you about is the purest superfan high there is.', check: true }], foot: 'These feed the Easter-Egg Hunt in Trackers.' },
    { type: 'cards', kicker: 'A technical appreciation', title: 'The machines behind the magic.', lede: 'Because knowing how the trick works has never once ruined it for you — it only ever made it better.', items: [
      { tag: 'Robotic arm on a track', img: 'forbidden-journey', t: 'Harry Potter and the Forbidden Journey', meta: 'Hogwarts Castle · Islands of Adventure', body: 'An industrial robot arm — the same class of machine that builds cars — mounted on a track and choreographed to swoop, pitch and dive through practical sets and dome projection. When it opened in 2010 it redefined what a dark ride could physically do.', note: 'The talking portraits are a Pepper’s Ghost cousin. The founders’ argument loops longer than anyone stands to hear.' },
      { tag: 'Coaster + motion + 3D', img: 'gringotts', t: 'Escape from Gringotts', meta: 'Diagon Alley · Universal Studios Florida', body: 'Part coaster, part motion simulator, part 3D projection, wrapped in a queue through the marble Gringotts lobby past goblins so detailed you’ll stop to watch them work. The drop is real; the dragon is screen. The seam is nearly invisible — finding it is half the fun.' },
      { tag: 'Métro-Floo + motion simulation', img: 'battle-ministry', t: 'Harry Potter and the Battle at the Ministry', meta: 'Ministry of Magic · Epic Universe', body: 'You travel by Métro-Floo out of 1920s Paris, ride a lift down into the Ministry, then motion simulation carries the big beats. The newest Harry Potter ride, and the technical ceiling of the franchise so far.' },
      { tag: 'Projection compartment', img: 'hogwarts-express', t: 'Hogwarts Express', meta: 'King’s Cross ↔ Hogsmeade', body: 'Genius disguised as transit. The train really moves you between two parks, but the windows are screens and the corridor door is where the show happens. Each direction is a different film. Ride both; it needs a park-to-park ticket.', note: 'Watch the frosted corridor glass for silhouettes passing by.' }] },
    { type: 'cards', kicker: 'The Butterbeer canon', title: 'The food is lore you can taste.', lede: 'The park’s genius is that it made the pages edible, down to the foam. Your mission is completionist.', items: [
      { img: 'florean', t: 'Butterbeer, every form', meta: 'Frozen · cold · hot · ice cream', body: 'Cold, frozen and hot were all on the menus in late 2026; whether hot is pouring in your month is the one to check. Ice cream lives at Florean Fortescue’s in Diagon Alley.', check: true },
      { img: 'three-broomsticks', t: 'The Great Feast', meta: 'Three Broomsticks · Hogsmeade', body: 'The family platter straight out of the feast — ribs, chicken, corn, potatoes. The most on-the-nose meal of the trip, and that’s the point.' },
      { img: 'hogs-head', t: 'Exclusive brews', meta: 'Hog’s Head · Leaky Cauldron', body: 'Park-only drinks that never appeared in the books: Fishy Green Ale and Tongue Tying Lemon Squash at The Hopping Pot in Diagon Alley; Hog’s Head Brew and Dragon’s Scale at the Hog’s Head.' }] },
    { type: 'list', kicker: 'Wandlore & spellcasting', title: 'The wand chooses the wizard.', lede: 'At Ollivanders you’ll live the line you know by heart. Then the real game begins: an interactive wand that answers at marked medallions across all three lands. Get the motion right and the world responds.', items: [['Alohomora', 'Unlock what was locked — drawers, gates, chained boxes.'], ['Incendio', 'Light lamps, torches and hidden flames.'], ['Wingardium Leviosa', 'Lift objects in shop windows. Say it right.'], ['Aguamenti', 'Conjure water from fountains and spouts.'], ['Reparo', 'Mend the broken behind the glass.'], ['Descendo', 'Lower what hangs above — a rare, satisfying one.']] },
    { type: 'prose', kicker: 'Between the magic', title: 'Home base is a reconstructed Italian harbor.', paras: ['The suggested base is Loews Portofino Bay — a boat to the parks, a spritz on the piazza, a spa for the one non-wizarding indulgence. Nothing is booked yet; see Chapter I.'], small: true },
    { type: 'letter', kicker: 'A word from the Sorting Hat', title: 'Ah. You again.', from: 'As dictated to the brim, in the old tradition', seal: 'sly', paras: [
      'Sit down, sit down. Let me have a proper look at you. Oh, I know this head. I’ve been waiting on this head for the better part of thirty years — ever since a certain someone first cracked a spine and fell in, flashlight and all, and never quite climbed back out.',
      'Most heads I sort in a moment. Yours took me longer, and I’ll tell you why: you’ve got a bit of every house in you. The nerve of a Gryffindor, to build a whole pilgrimage out of a childhood love and bring the people you adore along to live it. The loyalty of a Hufflepuff, in how you make everything for the people you love before you ever make anything for yourself.',
      'The wit of a Ravenclaw — oh, don’t argue, you’re the one who reads the appendix, who knows the wand woods, who’ll be pointing at an unmarked spell spot going “I read about this on a forum” while the rest of them queue for Butterbeer. And yes, a thread of Slytherin, too: the ambition to want the whole canon, all three worlds, nothing left unvisited. Completionist to the bone.'],
      poem: ['So where to put a heart that holds', 'all four at once, and holds them well?', 'I’ll put you where you’ve always been —', 'at home inside the tale.'],
      after: ['You built this trip. You earned this trip. And when you step through that brick wall and the alley opens up in front of you, exactly the way you always pictured it — I want you to remember the kid with the flashlight, and know that he’d lose his entire mind.', 'Now off you go. The castle’s waiting. It always was.'], sign: 'The Sorting Hat' },
    { type: 'quote', lines: ['Help will always be given', 'at Hogwarts', 'to those who ask for it —', 'and you’ve been asking', 'to come home for years.'], who: 'Quincy' }
  ] },

  staci: { who: 'Staci', house: 'Hufflepuff', crest: 'huf', blurb: 'The enchanted issue: the castle, the tables, the wand, and a letter.', blocks: [
    { type: 'cover', kicker: 'The Enchanted Issue', title: 'The Wizarding', em: 'World', deck: 'Five days inside the story you’ve been carrying around since the very first page.', meta: 'Universal Orlando · Portofino Bay', img: 'wing-staci' },
    { type: 'prose', kicker: 'Editor’s letter · welcome, love', title: 'You’ve been waiting for a chapter like this.', lede: 'A gentle whisper of a story about a girl, a castle, a wand shop at twilight, and the wide-eyed feeling of stepping through a brick wall into somewhere completely else.', dropcap: true, paras: [
      'Every good story begins with a threshold. A wardrobe. A rabbit hole. A hidden platform between nine and ten. For five days, yours will be a brick wall in an unassuming courtyard — and the moment you press your palm against it and feel it yield, the world you’ve been reading about since you were young will simply be there. Cobblestones. Crooked shopfronts. A dragon on a bank.',
      'This isn’t a theme park weekend. This is the trip where the fictional finally meets the material, and it turns out the material is even more romantic than you’d hoped. There will be a wand ceremony. There will be Butterbeer, and then more Butterbeer, and then a small argument about which version was best. There will be a castle that lights up at dusk and makes you cry in the good way.'],
      pull: 'You bring the wonder. The world already knows what to do with it.', sign: 'The editors' },
    { type: 'prose', kicker: 'The castle & the wonder', title: 'Every stone a sentence.', lede: 'The castle you’ve stared at in books and on screens for two decades — waiting for you, at scale, at dusk, with the lights on.', paras: [
      'You’ll want to stop at the base of the castle and just look — not photograph, not narrate, just look — and let it hit you that it’s bigger than the movies made it seem. That the turrets have turrets. That every stained-glass window was placed by a person.',
      'Walk it once during early entry when it’s still cool and quiet. Walk it again at dusk when the projections start. Walk it a third time from the Hogwarts Express platform, because the angle from below is the one nobody photographs.',
      'Diagon Alley is architecture as literature. The lopsided angles were designed to feel dreamed, not drawn. Take a full hour and just wander before you ride anything.'],
      pull: 'You’ll turn a corner and realize the shop signs sway on iron chains. Somebody made those chains.' },
    { type: 'plates', kicker: 'Step inside', title: 'Four places to stand still.', items: [
      { n: '01', img: 'castle-night', t: 'Hogwarts at dusk', place: 'Islands of Adventure', body: 'The projection show on the castle after dark — the wall becomes a moving picture. Watch it twice.' },
      { n: '02', img: 'knockturn', t: 'Knockturn Alley', place: 'Diagon Alley', body: 'Slip through the archway and step into permanent night. The window of Borgin and Burkes is one of the great small-scale set pieces anywhere.' },
      { n: '03', img: 'place-cachee', t: 'Wizarding Paris', place: 'Epic Universe', body: 'The 1920s rebuilt on a Florida field. Café awnings, wrought iron, Art Deco moldings. Bring an actual camera.' },
      { n: '04', img: 'portofino-harbor', t: 'The harbor at sunset', place: 'Portofino Bay', body: 'The pastel village, the boats bobbing, music drifting over the water. You will not want to leave the balcony.' }] },
    { type: 'cards', kicker: 'Dining & Butterbeer', title: 'Tables for the girl who wondered.', lede: 'Rustic Italian on the first night. A wooden pub inside a wizarding village. A steampunk chocolate empire. You are going to eat so beautifully.', items: [
      { img: 'mama-dellas', t: 'Mama Della’s Ristorante', meta: 'First night · rustic Italian', body: 'The moment the strolling musicians start, the trip officially begins. Hand-rolled pasta in a room made to look like a Tuscan grandmother’s cottage.', order: 'Osso buco. Lobster ravioli. Tiramisu, obviously.' },
      { img: 'leaky-cauldron', t: 'The Leaky Cauldron', meta: 'Diagon Alley · British', body: 'Wooden booths, hanging lanterns, Toad in the Hole. The flagship inside the alley itself. Sit upstairs if you can.', order: 'Ploughman’s platter to share. Butterbeer frozen and cold.' },
      { img: 'toothsome', t: 'Toothsome Chocolate Emporium', meta: 'CityWalk · steampunk', body: 'A Victorian-industrial fantasia with milkshakes dressed like small monuments. Ridiculously photogenic.', order: 'A milkshake to share. Bacon cheeseburger egg rolls.' },
      { img: 'three-broomsticks', t: 'The Three Broomsticks', meta: 'Hogsmeade · country pub', body: 'Cast-iron chandeliers, exposed beams, sunbeams through old glass. The Great Feast is what the movies made you crave.', order: 'Shepherd’s pie or the Great Feast.' }], foot: 'A Hufflepuff is never far from the kitchens.' },
    { type: 'prose', kicker: 'The Ollivanders moment', title: 'The wand chooses her.', paras: [
      'Somewhere between the fifth and eighth box, Mr. Ollivander will place one in your hands, and the shop will darken, and one candle will flicker, and a single beam of light will find you. You have been waiting for this since the very first time you read chapter five.',
      'You’ll pick your wand out afterward. You’ll use it in every land, at every spell-casting station, and by the end of the trip it will feel like a small heirloom — the first one the baby will ever reach for.'] },
    { type: 'cards', kicker: 'Small wonders', title: 'Shops worth the detour.', items: [
      { img: 'weasleys', t: 'Weasleys’ Wizard Wheezes', meta: 'Diagon Alley', body: 'Moving windows, Pygmy Puffs, a whole floor of nonsense.' },
      { img: 'owl-post', t: 'Owl Post', meta: 'Hogsmeade', body: 'Send a letter home, postmarked from Hogsmeade. It really arrives.' },
      { img: 'madam-malkins', t: 'Madam Malkin’s', meta: 'Diagon Alley', body: 'Robes, ties, scarves. The house-scarf photo in Hogsmeade is required.', check: true }] },
    { type: 'cards', kicker: 'Shows & spectacle', title: 'The moments staged just for the light.', lede: 'You’ll be somewhere in a crowd looking up when it happens. None of these need a reservation. All of them need your attention.', items: [
      { tag: '01', img: 'castle-night', t: 'Hogwarts Always', meta: 'Islands of Adventure · select nights', body: 'The castle face becomes a moving canvas. It runs a few minutes and hits you square in the chest. Check the calendar for which nights.' },
      { tag: '02', img: 'celestial-park', t: 'Celestial Park at dusk', meta: 'Epic Universe', body: 'Lit fountains and astronomy-themed gardens as the park turns to night.' },
      { tag: '03', img: 'portofino-harbor', t: 'Musica della Notte', meta: 'Portofino Bay · sunset', body: 'Live music on the harbor piazza around 7:30 most evenings, weather permitting. Sit outside with a spritz and let time slow down.' },
      { tag: '04', img: 'cirque-arcanus', t: 'A sit-down show', meta: 'Universal Studios Florida', body: 'When legs and the baby need forty minutes of air conditioning, pick a stage show from the day’s list in the app.' }] },
    { type: 'cards', kicker: 'The rides she’ll fall for', title: 'The rides that write themselves into memory.', lede: 'Ones that leave marks on your heart, not your neck. Presented gently, because thrill is not really the point.', items: [
      { tag: 'Signature', img: 'forbidden-journey', t: 'Forbidden Journey', meta: 'Hogwarts Castle', body: 'You walk the inside of Hogwarts to get to it. Portraits, greenhouses, the headmaster’s office. Then you fly. Non-negotiable.' },
      { tag: 'Signature', img: 'gringotts', t: 'Escape from Gringotts', meta: 'Diagon Alley', body: 'The marble lobby full of goblins at their desks, then a plunge into the vaults. Ride it twice.' },
      { tag: 'Signature', img: 'battle-ministry', t: 'Battle at the Ministry', meta: 'Epic Universe', body: 'The newest one: down through the Floo and into the Ministry.' },
      { tag: 'Hidden gem', img: 'hogwarts-express', t: 'Hogwarts Express', meta: 'King’s Cross ↔ Hogsmeade', body: 'A ride disguised as transit. Shadows on the corridor glass, the trolley, the dementors. Different each way. No minimum height, so the baby can come too.', check: true },
      { tag: 'Hidden gem', img: 'hippogriff', t: 'Flight of the Hippogriff', meta: 'Hogsmeade', body: 'The gentle coaster. The best view of the castle is from the top of the first hill. 36-inch minimum, so it’s a Child Swap.' }] },
    { type: 'letter', kicker: 'A note from the one who loves you', title: 'Staci —', from: 'From Quincy, with all the magic he can conjure', seal: 'huf', paras: [
      'I have watched you carry these books around for as long as I’ve known you. The dog-eared corners. The way you go quiet when the movies are on. The way your face does the thing it does when someone says the word “Butterbeer.”',
      'I couldn’t build you Hogwarts. But I could get us on a plane, and I could get you a wand from Ollivanders, and I could stand behind you while you press your palm to the brick wall and it opens.',
      'This is your castle. Your Diagon Alley. Your dragon on Gringotts, your Hogwarts Express, your Butterbeer, your ivory scarf around a burgundy dress at Mama Della’s on the first night.',
      'All I want is to watch your face when the projection show starts on the castle and you realize this is not a dream. This is an ordinary evening. And I brought you here.',
      'Wand chose you. Story chose you. I choose you. Every trip. Every chapter.'], sign: 'Q' },
    { type: 'quote', lines: ['It does not do', 'to dwell on dreams', 'and forget to live —', 'unless the dream', 'is finally the plan.'], who: 'Staci' }
  ] },

  baby: { who: 'Baby', house: 'Not yet sorted', crest: 'baby', blurb: 'The first-year’s field guide: Child Swap, naps, shade and firsts.', blocks: [
    { type: 'cover', kicker: 'The First-Year’s Field Guide', title: 'Not yet', em: 'sorted', deck: 'The smallest wizard in the party. The Hat will want a word in about eleven years; until then, this wing is about making the parks work with a baby along.', meta: 'Child Swap · naps · shade · firsts', img: 'wing-baby' },
    { type: 'prose', kicker: 'To the smallest wizard', title: 'You won’t remember this. We will.', dropcap: true, paras: [
      'You’ll ride through London in a stroller, nap in Hogsmeade, and hear a dragon before you can say the word. Your first train will be a magic one. Someone will hand you a wand and you’ll try to eat it.',
      'This wing is the grown-ups’ plan for keeping you cool, fed, rested and close, so that they can each have their moment too.'], sign: 'Mom & Dad' },
    { type: 'tips', kicker: 'How the day works', title: 'The plan, with a baby along.', items: [
      { t: 'Child Swap', body: 'On rides the baby can’t go on, tell the attendant at the entrance you need Child Swap. You queue together, one of you rides while the other waits with the baby in the swap area, then you trade without queuing again.' },
      { t: 'Nursing facilities', body: 'Universal calls them Nursing Facilities. Universal Studios: First Aid at Family Services. Islands of Adventure: First Aid inside Guest Services, right of the entrance. Epic Universe: the Family Care Center, right next to the Ministry of Magic land.' },
      { img: 'stroller', t: 'Strollers', body: 'Bring your own, or rent one inside the gates for about $40 a day while they last. Stroller parking sits near each ride entrance; take valuables with you.' },
      { t: 'Heat and naps', body: 'May in Orlando is hot and storms often roll in mid-afternoon. Every park day in this plan has a midday hotel break. Shade, water, a fan clip and a sun hat.' },
      { t: 'Noise', body: 'The dragon, the castle show and fireworks are loud. Pack baby ear defenders.' },
      { t: 'Tickets', body: 'Children 2 and under get in free and don’t need a ticket.' }] },
    { type: 'cards', kicker: 'What the baby can do', title: 'Magic at any height.', lede: 'No height requirement, no queue drama. Check each one in the app on the day.', items: [
      { img: 'hogwarts-express', t: 'Hogwarts Express', meta: 'Both directions', body: 'A seated compartment with a show outside the window. No minimum height; ask the attendant about the baby riding on a lap.', check: true },
      { img: 'ollivanders', t: 'Ollivanders', meta: 'Wand ceremony', body: 'A short show in a dim, candlelit shop. Front of the group so they can see the light.', check: true },
      { img: 'day2', t: 'The lands themselves', meta: 'Hogsmeade · Diagon · Paris', body: 'Snowy roofs, the dragon, the Knight Bus, shop windows that move. Most of the magic is free to look at.' },
      { img: 'spell-spot', t: 'Spell spots', meta: 'Interactive wands', body: 'Hold their hand on the wand. The world answers anyway.' }] },
    { type: 'list', kicker: 'In the bag', title: 'The baby’s trunk.', items: [['Ear defenders', 'For the dragon and the castle show.'], ['Clip-on fan & sun hat', 'Shade is gold in May.'], ['Rain cover', 'For the stroller, for the 3pm storm.'], ['Swim diapers', 'For the hotel pool reset.'], ['A small blanket', 'Air conditioning indoors is fierce.']] },
    { type: 'quote', lines: ['Not yet sorted.', 'Already loved', 'by every house', 'in the family.'], who: 'Baby' }
  ] }
};
