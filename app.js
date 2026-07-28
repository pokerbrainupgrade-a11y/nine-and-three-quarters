'use strict';
/* Nine & Three-Quarters — vanilla PWA port of the Hogwarts Companion design. */

var KEY = 'hogwarts-companion-trackers';
var IMG = {
  a: 'assets/img/castle-a.jpg',
  b: 'assets/img/castle-b.jpg',
  harbor: 'assets/img/harbor.jpg',
  london: 'assets/img/london.jpg',
  paris: 'assets/img/paris.jpg'
};

var state = {
  screen: 'splash', veilKind: null, veilOn: false, veilSeq: 0,
  scene: null, loveOpen: false, hat: 'sealed', agDay: 0, agBlock: 'M',
  trk: { bb: [0,0,0,0], worlds: [0,0,0], spells: [0,0,0,0,0,0], eggs: [0,0,0,0,0,0] }
};

/* ---------- motion ---------- */
var _rm;
function rm(){ if(_rm===undefined){ try{ _rm = matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ _rm=false; } } return _rm; }
function rng(seed){ var s=seed||42; return function(){ s=(s*16807)%2147483647; return s/2147483647; }; }

/* ---------- audio chime ---------- */
var _ac;
function chime(){
  try{
    var AC = window.AudioContext || window.webkitAudioContext;
    _ac = _ac || new AC();
    var t = _ac.currentTime;
    [1046.5,1568].forEach(function(f,i){
      var o=_ac.createOscillator(), g=_ac.createGain();
      o.type='sine'; o.frequency.value=f;
      g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(i?0.03:0.06, t+0.02+i*0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t+0.55);
      o.connect(g); g.connect(_ac.destination); o.start(t+i*0.06); o.stop(t+0.6);
    });
  }catch(e){}
}

/* ---------- graphics (SVG + particle fields) ---------- */
function serpent(size,color,glow){
  return '<svg viewBox="0 0 64 64" style="width:'+size+'px;height:'+size+'px;filter:drop-shadow(0 0 10px '+glow+')">'
    +'<path d="M32 8 C 12 14, 52 26, 32 34 C 12 42, 52 52, 33 58" stroke="'+color+'" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
    +'<circle cx="32" cy="8" r="3.6" fill="'+color+'"/></svg>';
}
function badger(size){
  return '<svg viewBox="0 0 64 64" style="width:'+size+'px;height:'+size+'px">'
    +'<ellipse cx="32" cy="34" rx="17" ry="15.5" fill="#f7efd9"/>'
    +'<circle cx="19" cy="22" r="5" fill="#f7efd9"/><circle cx="45" cy="22" r="5" fill="#f7efd9"/>'
    +'<rect x="20.5" y="19" width="7" height="26" rx="3.5" fill="#1c1917" transform="rotate(-9 24 32)"/>'
    +'<rect x="36.5" y="19" width="7" height="26" rx="3.5" fill="#1c1917" transform="rotate(9 40 32)"/>'
    +'<ellipse cx="32" cy="45.5" rx="4.2" ry="3.2" fill="#1c1917"/></svg>';
}
function hatSvg(size,color){
  return '<svg viewBox="0 0 120 120" style="width:'+size+'px;height:'+size+'px" fill="none" stroke="'+color+'">'
    +'<path d="M 60 12 C 55 12 52 18 50 28 C 48 40 44 55 38 68 C 34 76 28 84 22 90 C 30 92 44 94 60 94 C 76 94 90 92 98 90 C 92 84 86 76 82 68 C 76 55 72 40 70 28 C 68 18 65 12 60 12 Z" stroke-width="2.5"/>'
    +'<ellipse cx="60" cy="94" rx="42" ry="10" stroke-width="2.5"/>'
    +'<path d="M 48 45 Q 55 48 62 44" stroke-width="1.5"/>'
    +'<path d="M 66 58 Q 73 62 78 56" stroke-width="1.5"/>'
    +'<path d="M 44 62 Q 50 66 56 61" stroke-width="1.5"/>'
    +'<path d="M 40 78 Q 55 88 74 76" stroke-width="2"/>'
    +'<path d="M 50 55 Q 53 53 56 55" stroke-width="1.5"/>'
    +'<path d="M 64 50 Q 67 48 70 50" stroke-width="1.5"/></svg>';
}
function wandArt(){
  return '<svg viewBox="0 0 120 84" style="width:128px;height:90px">'
    +'<line x1="16" y1="72" x2="92" y2="22" stroke="#ecdcad" stroke-width="3" stroke-linecap="round"/>'
    +'<circle cx="16" cy="72" r="5" fill="#ecdcad"/>'
    +'<path d="M 98 12 L 98 26 M 91 19 L 105 19" stroke="#f2c230" stroke-width="1.6" stroke-linecap="round"/>'
    +'<path d="M 110 26 L 110 34 M 106 30 L 114 30" stroke="#f2c230" stroke-width="1.2" stroke-linecap="round"/>'
    +'<circle cx="104" cy="36" r="1.6" fill="#f2c230"/><circle cx="88" cy="8" r="1.2" fill="#f2c230"/></svg>';
}
function stars(){
  var r=rng(42), motion=!rm(), o='';
  for(var i=0;i<46;i++){
    var sz=(1+r()*1.6), left=(r()*100), top=(r()*52), a=(0.35+r()*0.5).toFixed(2), dur=(2.5+r()*4).toFixed(1), del=(r()*5).toFixed(1);
    o+='<div style="position:absolute;left:'+left+'%;top:'+top+'%;width:'+sz+'px;height:'+sz+'px;border-radius:50%;background:rgba(237,224,196,'+a+');animation:'+(motion?('twinkle '+dur+'s ease-in-out '+del+'s infinite'):'none')+'"></div>';
  }
  return '<div style="position:absolute;inset:0;pointer-events:none">'+o+'</div>';
}
function riseField(n,seed,zIndex,make){
  var r=rng(seed), motion=!rm(), o='';
  for(var i=0;i<n;i++){
    var sz=2+r()*2.4, left=(r()*96+2), bottom=(r()*22), dur=(9+r()*9).toFixed(1), del=(r()*10).toFixed(1), extra=make(r);
    o+='<div style="position:absolute;left:'+left+'%;bottom:'+bottom+'%;width:'+sz+'px;height:'+sz+'px;border-radius:50%;'+extra+';opacity:'+(motion?0:0.5)+';animation:'+(motion?('rise '+dur+'s linear '+del+'s infinite'):'none')+'"></div>';
  }
  return '<div style="position:absolute;inset:0;pointer-events:none;z-index:'+zIndex+'">'+o+'</div>';
}
function particles(){ return riseField(16,7,4,function(){ return 'background:radial-gradient(circle,#e6c97f,rgba(201,165,90,.25));box-shadow:0 0 8px rgba(230,201,127,.7)'; }); }
function honeyField(n,seed){ return riseField(n,seed,2,function(){ return 'background:radial-gradient(circle,#f2c230,rgba(224,163,39,.2));box-shadow:0 0 8px rgba(242,194,48,.7)'; }); }
function coldField(n,seed){ return riseField(n,seed,2,function(r){ var silver=r()>0.5; return silver?'background:radial-gradient(circle,#e4e8ee,rgba(188,196,207,.2));box-shadow:0 0 8px rgba(228,232,238,.6)':'background:radial-gradient(circle,#1f9e57,rgba(31,158,87,.2));box-shadow:0 0 8px rgba(31,158,87,.7)'; }); }
function castleFront(){
  var motion=!rm(), winPos=[[47,226],[53,238],[209,218],[217,234],[225,208],[303,240],[141,244],[370,244]], wins='';
  winPos.forEach(function(p,i){ wins+='<rect x="'+p[0]+'" y="'+p[1]+'" width="2.6" height="4.4" fill="#e6c97f" opacity="0.8" style="animation:'+(motion?('flickr '+(3+i*0.7)+'s ease-in-out '+(i*0.4)+'s infinite'):'none')+'"/>'; });
  return '<svg viewBox="0 0 430 300" preserveAspectRatio="none" style="position:absolute;bottom:19%;left:-18px;width:466px;height:300px;z-index:2;animation:'+(motion?'drift 30s ease-in-out infinite alternate':'none')+'"><polygon points="0,300 0,258 36,258 36,212 48,176 60,212 60,258 118,258 118,238 150,238 150,258 200,258 200,196 214,150 228,196 228,258 288,258 288,232 300,202 312,232 312,258 366,258 366,236 430,252 430,300" fill="#06080a"/>'+wins+'</svg>';
}
function castleBack(){
  var motion=!rm();
  return '<svg viewBox="0 0 430 300" preserveAspectRatio="none" style="position:absolute;bottom:21%;left:-18px;width:466px;height:300px;z-index:1;opacity:0.85;animation:'+(motion?'driftSlow 42s ease-in-out infinite alternate':'none')+'"><polygon points="0,300 0,228 26,228 26,196 34,170 42,196 42,228 88,228 88,170 96,170 104,130 112,170 120,170 120,228 168,228 168,208 214,208 214,146 224,146 232,98 240,146 250,146 250,208 296,208 296,180 306,156 316,180 316,208 372,220 372,192 380,170 388,192 388,220 430,232 430,300" fill="#0e1116"/></svg>';
}
function veilInner(kind){
  var cfg = {
    quincy:{ wash:'radial-gradient(circle at 30% 70%, rgba(31,158,87,.96), rgba(5,8,10,.99) 70%)', sweep:'rgba(228,232,238,.45)', dust:null },
    staci:{ wash:'radial-gradient(circle at 70% 70%, rgba(242,194,48,.95), rgba(28,25,23,.99) 72%)', sweep:'rgba(255,253,245,.35)', dust:'#f2c230' }
  }[kind] || { wash:'radial-gradient(circle at 50% 45%, rgba(230,201,127,.92), rgba(19,21,24,.99) 75%)', sweep:'rgba(237,224,196,.3)', dust:null };
  var dust='';
  if(cfg.dust){ for(var i=0;i<12;i++){ dust+='<div style="position:absolute;left:'+(6+i*7.6)+'%;top:'+(16+(i*37)%58)+'%;width:3px;height:3px;border-radius:50%;background:'+cfg.dust+';box-shadow:0 0 8px '+cfg.dust+';animation:dustSettle .6s ease '+(i*0.03).toFixed(2)+'s both"></div>'; } }
  return '<div style="position:absolute;inset:0">'
    +'<div style="position:absolute;inset:-45%;border-radius:50%;background:'+cfg.wash+';animation:veilRipple .5s ease both"></div>'
    +'<div style="position:absolute;top:0;bottom:0;left:0;width:38%;background:linear-gradient(90deg,transparent,'+cfg.sweep+',transparent);animation:glint .55s ease both"></div>'
    +(cfg.dust?'<div style="position:absolute;inset:0">'+dust+'</div>':'')
    +'</div>';
}

/* ---------- data ---------- */
var SC = [
  { n:'01', t:'Hogwarts at Dusk', v:'Islands of Adventure', p:'The projection show on the castle facade after dark — the wall becomes a movie. Watch it twice; nobody watches it twice.', img:IMG.b },
  { n:'02', t:'Knockturn Alley', v:'Diagon Alley', p:'Slip through the archway near Weasleys’ and step into permanent night. Borgin & Burkes’ front window is one of the great small-scale set pieces in the world.', ph:'knockturn alley photo' },
  { n:'03', t:'Ministry of Magic Boulevard', v:'Epic Universe', p:'1920s Paris rebuilt on a Florida field. Café awnings, wrought iron, Art Deco moldings. Bring an actual camera; the phone doesn’t quite catch it.', ph:'1920s paris boulevard photo' },
  { n:'04', t:'Portofino Harbor at Sunset', v:'Loews Portofino Bay', p:'The pastel village around the harbor, the boats bobbing, the opera on the piazza on Thursday-through-Sunday evenings. You will not want to leave your balcony.', ph:'portofino harbor photo' }
];
var RIDES = [
  { badge:'Signature', t1:'Harry Potter and the', t2:'Forbidden Journey', venue:'HOGWARTS CASTLE · ISLANDS OF ADVENTURE', body:'You walk the interior of Hogwarts to get to it. Portraits, greenhouses, Dumbledore’s office. Then the ride itself — flying through the castle grounds with Harry. Motion, story, projection, magic. Non-negotiable.' },
  { badge:'Signature', t1:'Escape from', t2:'Gringotts', venue:'DIAGON ALLEY · UNIVERSAL STUDIOS FLORIDA', body:'The vault ride. A twenty-minute themed queue walking through the marble Gringotts lobby with animatronic goblins at every desk. Then a plunge into the vaults with a Ministry-era Voldemort chase. Ride it twice.' },
  { badge:'Signature', t1:'Battle at', t2:'the Ministry', venue:'MINISTRY OF MAGIC · EPIC UNIVERSE', body:'The newest one. Metro-Floo down into the 1920s Ministry courtroom for the Dolores Umbridge trial. Trackless dark ride with motion simulation. Universal’s most technologically advanced Harry Potter attraction ever built.' },
  { badge:'Hidden Gem', t1:'Hogwarts', t2:'Express', venue:'KING’S CROSS ↔ HOGSMEADE', body:'A ride disguised as transit. Full compartment show with shadow figures on the corridor windows, dementors, the trolley witch. Completely different in each direction. Ride it both ways. Bring tissues if you’re a book person.' },
  { badge:'Hidden Gem', t1:'Flight of the', t2:'Hippogriff', venue:'HOGSMEADE · ISLANDS OF ADVENTURE', body:'The gentle coaster. Family-scale. Best photograph of Hogwarts Castle in the entire park is taken from the top of the first hill. Ride it, look right, take the picture.' },
  { badge:"If You're Brave", t1:'Jurassic Park', t2:'VelociCoaster', venue:'ISLANDS OF ADVENTURE', body:'Only if the mood strikes. The best coaster Universal has ever built — top-five globally — and the queue tells a real story. But you don’t have to. This is not the point of the trip. The point is the wand.' }
];
var EGGS = [
  { tag:'DIAGON ALLEY · DEEP CUT', t1:'The', t2:'Vanishing Cabinet', t3:'in Borgin & Burkes', body:'Sitting in the Knockturn Alley window is the twin of the cabinet Draco repaired to smuggle Death Eaters into Hogwarts. Listen closely — you can hear a bird chirping inside it. A nod to Montague, and the bird Draco tested it on.' },
  { tag:'DIAGON ALLEY · INTERACTIVE', t1:'Talking Shrunken Head', t2:'on the Knight Bus', t3:'', body:'The shrunken head that hangs by the Knight Bus driver — voiced and animated — will banter with you if you linger. Improvised, responsive, and different every time. Most guests walk right past. You won’t.' },
  { tag:'HOGSMEADE · SET CRAFT', t1:'Moaning Myrtle', t2:'in the Restrooms', t3:'', body:'Yes — the actual bathrooms in both Hogsmeade and Diagon Alley pipe in Moaning Myrtle’s voice, complete with her sighing and splashing. The single greatest use of a restroom audio budget in themed-entertainment history.' },
  { tag:'DIAGON ALLEY · STOREFRONT', t1:'The', t2:'Unwritten', t3:'Shops', body:'Wiseacre’s, Mr. Mullpepper’s Apothecary, Scribbulus — storefronts that never appear in the films, invented to fill the canon’s gaps. Peer in the windows: Nimbus 2001s on display, dragon-liver stock, self-writing quills mid-scribble. Backstory with no ride attached.' },
  { tag:'MINISTRY · FANTASTIC BEASTS', t1:'Newt’s Case', t2:'Details', t3:'', body:'The Ministry land is layered with Fantastic Beasts references — case-adjacent creatures, MACUSA signage, Grindelwald-era propaganda posters. The kind of set dressing that assumes you’ve seen the spinoffs and read the screenplays. You have.' },
  { tag:'EVERYWHERE · INTERACTIVE WANDS', t1:'The', t2:'Hidden', t3:'Spell Locations', body:'Beyond the marked medallions, there are unmarked, undocumented spell spots the wand will trigger if you know where to point. Fan forums have mapped a handful. Finding one nobody told you about is the purest superfan high there is.' }
];
var QRIDES = [
  { t1:'Harry Potter and the', t2:'Forbidden Journey', loc:'HOGWARTS CASTLE · ISLANDS OF ADVENTURE', sys:'KUKA ROBOCOASTER ARM', body:'A repurposed industrial robotic arm — the same class of machine that builds cars — mounted to a track and choreographed to swoop, dive and pitch while surrounding you with a mix of practical sets and dome projection. When it debuted in 2010 it redefined what a dark ride could physically do. The queue alone is a masterwork: the Mirror of Erised, the Sorting Hat, the greenhouse.', note:'The talking portraits use a Pepper’s Ghost variant. Watch the Fat Lady and the four founders argue — the dialogue loops are longer than anyone stands to hear.' },
  { t1:'Escape from', t2:'Gringotts', loc:'DIAGON ALLEY · UNIVERSAL STUDIOS FLORIDA', sys:'MULTI-SENSORY COASTER + 3D', body:'A hybrid — part steel coaster, part motion simulator, part 3D projection, wrapped in a queue that walks you through the marble Gringotts lobby past a row of animatronic goblins so detailed you’ll stop to watch them work. The drop-and-plunge into the vaults is real; the dragon and the Voldemort chase are screen. The seam between physical and projected is nearly invisible — and finding it is half the fun.', note:'Bill Weasley (Domhnall Gleeson) reprises the role in the pre-show. The head goblin animatronic is arguably the finest figure Universal has ever built.' },
  { t1:'Battle at', t2:'the Ministry', loc:'MINISTRY OF MAGIC · EPIC UNIVERSE', sys:'TRACKLESS + MOTION BASE', body:'The newest architecture in the Universal arsenal: trackless dark-ride vehicles that move freely through the scene with no visible track, fused with a motion base for the simulator beats. The Metro-Floo pre-show transports you from 1920s Paris to the 1990s Ministry courtroom. This is the most advanced Harry Potter attraction ever constructed — the technical ceiling of the entire franchise, and you’ll be among the first superfans to log it.', note:'The trackless system means no two ride paths need be identical — Universal can vary the choreography. Ride it more than once and watch for divergence.' },
  { t1:'Hogwarts', t2:'Express', loc:'KING’S CROSS ↔ HOGSMEADE STATION', sys:'PROJECTION COMPARTMENT', body:'Genius disguised as transit. The train physically moves you between two separate theme parks — but the windows are screens, and the corridor door beyond them is where the show happens: the trolley witch, spiders, dementors, shadow figures passing in the corridor. The London-to-Hogsmeade trip and the return trip are entirely different films. Ride both. This requires a Park-to-Park ticket, which you have.', note:'Ron, Harry and Hermione appear as silhouettes in the corridor glass. The two directions were shot as separate productions — the level of investment for what is technically a people-mover is staggering.' }
];
var SPELLS = [
  { incant:'Alohomora', effect:'Unlock what was locked — drawers, gates, chained boxes.' },
  { incant:'Incendio', effect:'Light lamps, torches, and hidden flames.' },
  { incant:'Wingardium Leviosa', effect:'Levitate objects in shop windows. Say it right.' },
  { incant:'Aguamenti', effect:'Conjure water from fountains and spouts.' },
  { incant:'Reparo', effect:'Mend the broken behind the glass.' },
  { incant:'Descendo', effect:'Lower what hangs above — a rare, satisfying one.' }
];
var BB_DEFS = [['FROZEN','in the heat, first'],['REGULAR','the classic'],['HOT','seasonal — chase it'],['ICE CREAM','Florean Fortescue’s']];
var WORLD_DEFS = [['I','HOGSMEADE','Islands of Adventure'],['II','DIAGON ALLEY','Universal Studios FL'],['III','MINISTRY OF MAGIC','Epic Universe']];
var EGG_DEFS = [['Vanishing Cabinet','THE CHIRPING BIRD · BORGIN & BURKES'],['Talking Shrunken Head','KNIGHT BUS · DIAGON ALLEY'],['Moaning Myrtle','THE RESTROOMS · BOTH LANDS'],['The Unwritten Shopfronts','WISEACRE’S · MULLPEPPER’S · SCRIBBULUS'],['Fantastic Beasts References','MACUSA SIGNAGE · MINISTRY'],['A Hidden Spell Spot','UNMARKED · UNDOCUMENTED · YOURS']];

var AG = [
  { dow:'FRI', num:'14', kicker:'DAY ONE · SETTING THE TONE', title:'Arrival & the Harbor', park:'Portofino Bay', weather:'Warm evening · easy landing pace', must:'Mama Della’s, 7:30 PM', img:IMG.harbor,
    M:[{ time:'AM', title:'PHX → MCO', body:'Non-stop, landing 1–3pm ET. Wear layers — the humidity hits the moment you step out of the terminal.' }],
    A:[{ time:'3:00 PM', title:'Portofino Check-In', tag:'Club Level', body:'Club Lounge hors d’oeuvres run 5–7pm. Express Unlimited passes are issued at check-in — confirm they’re active for the full stay.' },
       { time:'5:00 PM', title:'Sunset at the Harbor', body:'A drink at Bar American or Splendido on the piazza. Take the water taxi at sunset at least once; opera on the piazza runs Thu–Sun.' }],
    E:[{ time:'7:30 PM', title:'Mama Della’s Ristorante', tag:'Reserve', body:'Strolling musicians, Chianti, hand-rolled pasta. Osso buco and the lobster ravioli. The “we’re really here” dinner.' }] },
  { dow:'SAT', num:'15', kicker:'DAY TWO · ISLANDS OF ADVENTURE', title:'Hogsmeade', park:'Islands of Adventure', weather:'Hot · storm risk 3–6pm · start early', must:'Hagrid’s at rope drop', img:IMG.a,
    M:[{ time:'7:15 AM', title:'Rope-Drop Hagrid’s', tag:'Rope Drop', body:'Early Park Admission — Hagrid’s has no Express Pass. At the gates by 7am; standby hits 90–120 min by mid-morning.' },
       { time:'8:30 AM', title:'Forbidden Journey + Hippogriff', tag:'Express', body:'Walk the full castle queue once — Dumbledore’s office, the greenhouses — then loop back through Express. Hippogriff has the best castle photo from the first hill.' },
       { time:'10:30 AM', title:'Ollivander’s Wand Ceremony', tag:'Signature', body:'The wand chooses the wizard. Split into separate showtimes so you each get a ceremony. Interactive wands only — they cast in all three lands.' }],
    A:[{ time:'12:00 PM', title:'Three Broomsticks + Hog’s Head', body:'The Great Feast platter. Frozen Butterbeer first; the warm comparison happens at Diagon tomorrow. Wizard’s Brew is a Hog’s Head exclusive.' },
       { time:'1:30 PM', title:'VelociCoaster + Hulk Loop', tag:'Express', body:'Jurassic Park island, then Marvel island. Express Unlimited turns it into a two-hour loop.' }],
    E:[{ time:'4:30 PM', title:'Portofino Reset', body:'Water taxi back. Club Lounge 5–7pm. Pool, balcony, breathe.' },
       { time:'7:30 PM', title:'Bice Ristorante', tag:'Reserve', body:'Portofino’s refined flagship — osso buco Milanese, branzino. (Bigfire at CityWalk if you’d rather roam.)' },
       { time:'Dusk', title:'Castle at Dusk', tag:'Signature', body:'Nighttime Lights on the Hogwarts facade — the wall becomes a movie. Watch it twice.' }] },
  { dow:'SUN', num:'16', kicker:'DAY THREE · UNIVERSAL STUDIOS FLORIDA', title:'Diagon Alley', park:'Universal Studios FL', weather:'Warm · afternoon storms likely', must:'Gringotts — ride it twice', img:IMG.london,
    M:[{ time:'7:30 AM', title:'EPA → Diagon Alley', tag:'Rope Drop', body:'Through the London waterfront, then the brick wall parts. Take 20 quiet minutes to just walk it before the crowd builds.' },
       { time:'8:30 AM', title:'Escape from Gringotts', tag:'Express', body:'Do the full 20-minute queue once — the goblin lobby is the show. Ride twice: once for story, once for the details you missed.' },
       { time:'10:00 AM', title:'Knockturn Alley + Ollivander’s', body:'Permanent night, Borgin & Burkes in the window. Diagon’s ceremony is bigger and more theatrical; new spell spots to cast here.' }],
    A:[{ time:'12:00 PM', title:'Leaky Cauldron', body:'Ploughman’s platter, Toad in the Hole, one Fishy Green Ale minimum. Upstairs table if you can.' },
       { time:'1:30 PM', title:'Hogwarts Express — Both Ways', tag:'Signature', body:'An entirely different show in each direction. Park-to-Park ticket required — you have it.' },
       { time:'3:30 PM', title:'Mummy + Men in Black', tag:'Express', body:'Revenge of the Mummy is Universal’s best-kept secret; MIB is competitive fun for two. Bourne Stuntacular if legs need a break.' }],
    E:[{ time:'5:30 PM', title:'Diagon After Dark', body:'The Gringotts dragon lit at dusk is the money shot. Weasleys’ windows come alive after 6pm.' },
       { time:'7:30 PM', title:'Toothsome Chocolate Emporium', tag:'Reserve', body:'Bacon Cheeseburger Egg Rolls (weird, work) and one enormous shared milkshake.' }] },
  { dow:'MON', num:'17', kicker:'DAY FOUR · EPIC UNIVERSE', title:'Ministry of Magic', park:'Epic Universe', weather:'Hot · Epic Express Pass day', must:'Battle at the Ministry, first', img:IMG.paris,
    M:[{ time:'7:30 AM', title:'Shuttle to Epic', tag:'Rope Drop', body:'12-min bus from Portofino. Epic Express Pass ready in the app — hotel Express Unlimited does NOT work here.' },
       { time:'8:00 AM', title:'Battle at the Ministry', tag:'Express', body:'Metro-Floo down to the Umbridge trial. Trackless + motion base — the most advanced HP ride ever built. Priority #1, ride early.' },
       { time:'9:30 AM', title:'Ministry Walk-Through', body:'1920s Paris streets — your wand from Saturday works here. Café L’Air de la Sirène for pastries and coffee.' }],
    A:[{ time:'11:00 AM', title:'Mine-Cart Madness', tag:'Express', body:'Donkey Kong’s trackless coaster with the jumping-gap illusion. Priority #2 for Express.' },
       { time:'12:30 PM', title:'Le Cirque Arcanus', body:'The Fantastic Beasts dining hall — the strongest food story in Epic.' },
       { time:'2:00 PM', title:'Stardust Racers', tag:'Express', body:'Dual launch coaster, dueling tracks with distinct choreography — ride both sides.' }],
    E:[{ time:'6:00 PM', title:'Celestial Park at Dusk', tag:'Signature', body:'Fountains, night-mode lighting, a cocktail at Oak & Star Tavern. The underrated gem of the park.' },
       { time:'8:00 PM', title:'Atlantic at Helios Grand', tag:'Reserve', body:'Seafood and cocktails right at the park gates. Worn out? Trattoria del Porto back home is casual and quick.' }] },
  { dow:'TUE', num:'18', kicker:'DAY FIVE · THE FLEX & FAREWELL', title:'Farewell', park:'Portofino + one last park', weather:'Checkout 11am · fly 8pm+', must:'One last Butterbeer', img:IMG.b,
    M:[{ time:'9:00 AM', title:'Spa Mandara Couples Treatment', tag:'Reserve', body:'80-min Balinese massage, then whirlpool and the relaxation lounge. Book the couples’ slot 2–3 weeks out.' },
       { time:'11:00 AM', title:'Checkout & Bell Desk', body:'Luggage held free for on-property guests. Shower at the Mandara lockers, then back into the parks.' }],
    A:[{ time:'12:00 PM', title:'Targeted Re-Rides', tag:'Express', body:'Express Unlimited is active as long as you hold park tickets. Pick 2–3: Hagrid’s, VelociCoaster, Gringotts. One last walk of the land that hit hardest.' },
       { time:'3:00 PM', title:'CityWalk Farewell Lunch', body:'Vivo for a light pasta, Antojitos for tacos, or the Bigfire patio for oysters and cocktails.' }],
    E:[{ time:'5:30 PM', title:'MCO → PHX', body:'Uber runs 30–40 min in evening traffic. Left side of the aircraft for sunset views heading west.' }] }
];

/* ---------- style helpers ---------- */
function boxStyle(on,accent,glow){
  return 'flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;transition:all .25s ease;line-height:1;'
    +'border:'+(on?('1.5px solid '+accent):'1.5px solid rgba(22,17,10,.4)')+';'
    +'background:'+(on?('radial-gradient(circle at 35% 30%, '+accent+', '+glow+')'):'transparent')+';'
    +'color:'+(on?'#fffdf5':'transparent')+';'
    +'box-shadow:'+(on?('0 0 12px '+glow):'none')+';'
    +'animation:'+(on?'popIn .35s ease':'none');
}
var TAG_BASE = "font-family:'Cinzel', serif;font-size:6.5px;letter-spacing:.18em;font-weight:700;padding:3px 7px 2px calc(7px + .18em);border-radius:4px;text-transform:uppercase;white-space:nowrap;flex:none";
function tagStyle(tag){
  var m = {
    'Rope Drop': TAG_BASE+';background:#d98b3a;color:#16110a',
    'Express': TAG_BASE+';border:1px solid #8a5a1a;color:#8a5a1a',
    'Club Level': TAG_BASE+';border:1px solid #8a5a1a;color:#8a5a1a',
    'Reserve': TAG_BASE+';background:#16110a;color:#ede0c4',
    'Signature': TAG_BASE+';background:#c9a55a;color:#16110a'
  };
  return m[tag] || TAG_BASE;
}
var BADGE_BASE = "font-family:'Cinzel', serif;font-size:7.5px;letter-spacing:.28em;font-weight:700;padding:5px 10px 4px calc(10px + .28em);border-radius:999px;align-self:flex-start;text-transform:uppercase";
function badgeStyle(badge){
  var m = {
    'Signature': BADGE_BASE+';background:#f2c230;color:#1c1917',
    'Hidden Gem': BADGE_BASE+';border:1px solid rgba(242,194,48,.6);color:#f2c230',
    "If You're Brave": BADGE_BASE+";border:1px solid rgba(217,139,58,.55);background:rgba(217,139,58,.14);color:#d98b3a"
  };
  return m[badge] || BADGE_BASE;
}
function days(){ return Math.max(0, Math.ceil((new Date(2027,4,14) - new Date())/864e5)); }

/* ---------- SCREEN: Splash ---------- */
function splashHTML(){
  return '<div data-act="nav" data-screen="hub" style="position:absolute;inset:0;cursor:pointer;overflow:hidden;background:linear-gradient(180deg,#04060a 0%,#0a0f16 40%,#141822 66%,#1a150d 100%)">'
    +'<div style="position:absolute;inset:0;background:radial-gradient(circle at 74% 15%, rgba(230,201,127,.16), transparent 30%)"></div>'
    + stars()
    +'<div style="position:absolute;left:0;right:0;bottom:20%;height:44%;background:radial-gradient(ellipse at 50% 100%, rgba(217,139,58,.14), transparent 62%)"></div>'
    + castleBack() + castleFront()
    +'<div style="position:absolute;left:0;right:0;bottom:0;height:32%;background:linear-gradient(180deg, transparent, rgba(19,21,24,.85) 45%, #131518)"></div>'
    + particles()
    +'<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(4,6,10,.55))"></div>'
    +'<div style="position:relative;z-index:5;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:60px 28px 52px;text-align:center">'
      +'<div style="font-family:\'Cinzel\',serif;font-size:10px;letter-spacing:.45em;color:var(--candle-lt);font-weight:600;text-transform:uppercase;text-indent:.45em">The Wizarding World Weekend</div>'
      +'<div style="display:flex;flex-direction:column;align-items:center;gap:0;animation:fadeUp 1.2s ease both">'
        +'<h1 style="margin:0;font-family:\'Bodoni Moda\',serif;font-weight:500;font-size:46px;line-height:1.08;color:var(--parchment);text-shadow:0 4px 30px rgba(0,0,0,.6)">Nine <em style="font-style:italic;color:var(--candle-lt);font-weight:400">&amp;</em><br>Three-Quarters</h1>'
        +'<div style="display:flex;align-items:center;gap:12px;width:230px;margin:20px 0 18px">'
          +'<div style="flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(201,165,90,.7))"></div>'
          +'<div style="color:var(--candle);font-size:11px">✦</div>'
          +'<div style="flex:1;height:1px;background:linear-gradient(90deg,rgba(201,165,90,.7),transparent)"></div>'
        +'</div>'
        +'<div style="font-family:\'Cinzel\',serif;font-size:12px;letter-spacing:.32em;color:var(--candle-lt);font-weight:600;text-indent:.32em">May 14 – 18, 2027</div>'
        +'<div style="font-family:\'Cinzel\',serif;font-size:11px;letter-spacing:.26em;color:rgba(237,224,196,.72);margin-top:12px;text-indent:.26em">Quincy <span style="color:var(--sly-emerald)">✦</span> Staci <span style="color:var(--huf-yellow)">✦</span></div>'
      +'</div>'
      +'<div style="display:flex;flex-direction:column;align-items:center;gap:14px">'
        +'<div style="font-family:\'Cinzel\',serif;font-size:11px;letter-spacing:.4em;color:var(--candle-lt);font-weight:600;padding:15px 30px 15px calc(30px + .4em);border:1px solid rgba(201,165,90,.5);border-radius:999px;background:rgba(19,21,24,.45);backdrop-filter:blur(4px);animation:pulseGlow 2.8s ease-in-out infinite;text-transform:uppercase">Enter the Castle</div>'
        +'<div style="font-family:\'Caveat\',cursive;font-size:16px;color:rgba(230,201,127,.6)">the doors are listening…</div>'
      +'</div>'
    +'</div>'
  +'</div>';
}

/* ---------- SCREEN: Entrance Hall (hub) ---------- */
function hubHTML(){
  return '<div data-scrollkey="hub" class="scroller" style="position:absolute;inset:0;overflow-y:auto;background:radial-gradient(circle at 14% 6%, rgba(217,139,58,.18), transparent 28%),radial-gradient(circle at 88% 10%, rgba(217,139,58,.13), transparent 26%),repeating-linear-gradient(0deg, rgba(0,0,0,.34) 0px, rgba(0,0,0,.34) 2px, rgba(255,255,255,.028) 2px, rgba(255,255,255,.028) 4px, transparent 4px, transparent 56px),repeating-linear-gradient(90deg, rgba(0,0,0,.16) 0px, rgba(0,0,0,.16) 2px, transparent 2px, transparent 88px),repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0px, rgba(0,0,0,.12) 2px, transparent 2px, transparent 61px),linear-gradient(180deg,#23272d 0%,#1a1d22 45%,#111317 100%);animation:fadeUp .55s ease both">'
  +'<div style="position:absolute;top:74px;left:0;width:70px;height:110px;pointer-events:none;background:radial-gradient(ellipse at 40% 30%, rgba(217,139,58,.42), transparent 65%);animation:flickr 3.6s ease-in-out infinite;filter:blur(3px)"></div>'
  +'<div style="position:absolute;top:96px;right:0;width:70px;height:110px;pointer-events:none;background:radial-gradient(ellipse at 60% 30%, rgba(217,139,58,.36), transparent 65%);animation:flickr 4.4s ease-in-out .8s infinite;filter:blur(3px)"></div>'
  +'<div style="display:flex;flex-direction:column;gap:20px;padding:30px 20px 96px;position:relative">'
    +'<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">'
      +'<div style="display:flex;align-items:center;gap:10px;width:180px">'
        +'<div style="flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(201,165,90,.6))"></div>'
        +'<div style="color:var(--candle);font-size:10px;animation:flickr 4s ease-in-out infinite">🕯</div>'
        +'<div style="flex:1;height:1px;background:linear-gradient(90deg,rgba(201,165,90,.6),transparent)"></div>'
      +'</div>'
      +'<h2 style="margin:0;font-family:\'Cinzel\',serif;font-size:19px;letter-spacing:.22em;font-weight:600;color:var(--parchment);text-indent:.22em">THE ENTRANCE HALL</h2>'
      +'<div style="font-size:15px;font-style:italic;color:rgba(237,224,196,.6)">Hogwarts is your home for the weekend</div>'
    +'</div>'
    +'<div style="position:relative;margin:2px 10px 0;background:linear-gradient(180deg,#f2e6c8,#e2d1a9);border-radius:4px;padding:15px 16px 13px;text-align:center;color:var(--ink);box-shadow:0 12px 28px rgba(0,0,0,.55), inset 0 0 32px rgba(111,79,39,.16);transform:rotate(-.5deg)">'
      +'<div style="position:absolute;top:-5px;left:50%;transform:translateX(-50%);width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #9aa2ac, #363b40);box-shadow:0 2px 5px rgba(0,0,0,.6)"></div>'
      +'<div style="font-family:\'Bodoni Moda\',serif;font-size:44px;font-weight:500;line-height:1;color:var(--ink)">'+days()+'</div>'
      +'<div style="font-family:\'EB Garamond\',serif;font-size:16px;font-style:italic;color:#4a3c22;margin-top:3px">days until the magic</div>'
      +'<div style="font-family:\'Cinzel\',serif;font-size:8.5px;letter-spacing:.28em;color:#8a5a1a;font-weight:700;margin-top:7px;text-indent:.28em">MAY 14, 2027 · UNIVERSAL ORLANDO</div>'
    +'</div>'
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">'
      + door('quincy') + door('staci')
    +'</div>'
    +'<div style="display:flex;flex-direction:column;gap:12px">'
      + utilDoor('agenda','THE AGENDA','the Marauder’s footsteps, day by day','4s')
      + utilDoor('trackers','TRIP TRACKERS','spellbook, scores &amp; sweet victories','5s')
    +'</div>'
    +'<div style="text-align:center;font-family:\'Caveat\',cursive;font-size:16px;color:rgba(230,201,127,.45)">mischief managed, eventually</div>'
  +'</div>'
  +'</div>';
}
function door(house){
  var Q = house==='quincy';
  var hover = Q ? 'transform:translateY(-4px);box-shadow:0 22px 48px rgba(31,158,87,.35), inset 0 0 0 1px rgba(0,0,0,.5)'
                : 'transform:translateY(-4px);box-shadow:0 22px 48px rgba(224,163,39,.32), inset 0 0 0 1px rgba(0,0,0,.5)';
  var leafBg = Q ? 'repeating-linear-gradient(90deg, rgba(0,0,0,.38) 0px, rgba(0,0,0,.38) 2px, transparent 2px, transparent 25px),linear-gradient(180deg,#141b1f 0%,#0e1614 55%,#0a1a12 100%)'
                 : 'repeating-linear-gradient(90deg, rgba(46,26,8,.55) 0px, rgba(46,26,8,.55) 2px, transparent 2px, transparent 23px),linear-gradient(180deg,#3c2b14 0%,#2d200f 55%,#241a0c 100%)';
  var glowFill = Q ? 'radial-gradient(ellipse at 50% 100%, rgba(31,158,87,.4), rgba(11,44,26,.24) 45%, transparent 75%)'
                   : 'radial-gradient(ellipse at 50% 100%, rgba(242,194,48,.34), rgba(111,79,39,.2) 45%, transparent 75%)';
  var glowLine = Q ? 'linear-gradient(90deg,transparent,rgba(31,158,87,.85),transparent)'
                   : 'linear-gradient(90deg,transparent,rgba(242,194,48,.85),transparent)';
  var breathe = Q ? 'breatheGreen' : 'breatheGold';
  var ring = Q ? 'border:2px solid rgba(188,196,207,.45);background:radial-gradient(circle at 50% 42%, rgba(31,158,87,.3), rgba(11,44,26,.3) 60%, rgba(5,8,10,.3));box-shadow:0 0 30px rgba(31,158,87,.35), inset 0 0 22px rgba(31,158,87,.3)'
               : 'border:2px solid rgba(242,194,48,.5);background:radial-gradient(circle at 50% 42%, rgba(242,194,48,.32), rgba(224,163,39,.14) 55%, rgba(28,25,23,.25));box-shadow:0 0 30px rgba(224,163,39,.32), inset 0 0 22px rgba(224,163,39,.24)';
  var innerRing = Q ? 'border:1px solid rgba(188,196,207,.25)' : 'border:1px solid rgba(242,194,48,.3)';
  var crest = Q ? serpent(74,'#bcc4cf','rgba(31,158,87,.55)') : badger(76);
  var over = Q ? 'THE DUNGEONS' : 'BY THE KITCHENS';
  var overCol = Q ? 'color:var(--sly-silver-dk)' : 'color:rgba(236,220,173,.6)';
  var sub = Q ? 'beneath the Black Lake' : 'tap the barrel in rhythm';
  var subCol = Q ? 'color:rgba(188,196,207,.65)' : 'color:rgba(236,220,173,.7)';
  var wing = Q ? 'QUINCY’S WING' : 'STACI’S WING';
  var wingCol = Q ? 'color:var(--sly-silver-lt)' : 'color:var(--huf-cream)';
  var house2 = Q ? 'SLYTHERIN' : 'HUFFLEPUFF';
  var house2Col = Q ? 'color:var(--sly-emerald)' : 'color:var(--huf-yellow)';
  return '<div data-act="nav" data-screen="'+house+'" role="button" data-hover="'+hover+'" data-active="transform:scale(.97)" style="position:relative;height:330px;cursor:pointer;border-radius:160px 160px 10px 10px;border:2px solid #3f454c;background:linear-gradient(180deg,#2c3138,#1d2126);box-shadow:0 14px 30px rgba(0,0,0,.5), inset 0 0 0 1px rgba(0,0,0,.5);transition:transform .35s ease, box-shadow .35s ease">'
    +'<div style="position:absolute;inset:8px;border-radius:152px 152px 6px 6px;overflow:hidden;background:'+leafBg+'">'
      +'<div style="position:absolute;left:0;right:0;bottom:0;height:64%;background:'+glowFill+';animation:'+breathe+' 4.5s ease-in-out infinite"></div>'
      +'<div style="position:absolute;left:0;right:0;bottom:-2px;height:7px;background:'+glowLine+';filter:blur(3px);animation:'+breathe+' 4.5s ease-in-out infinite"></div>'
      +'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:24px 12px 20px;text-align:center">'
        +'<div style="display:flex;flex-direction:column;align-items:center;gap:11px">'
          +'<div style="position:relative;width:104px;height:104px;border-radius:50%;'+ring+';display:flex;align-items:center;justify-content:center;animation:'+breathe+' 4.5s ease-in-out infinite">'
            +'<div style="position:absolute;inset:8px;border-radius:50%;'+innerRing+'"></div>'+crest
          +'</div>'
          +'<div style="font-family:\'Cinzel\',serif;font-size:8.5px;letter-spacing:.3em;'+overCol+';font-weight:600;text-indent:.3em">'+over+'</div>'
        +'</div>'
        +'<div style="display:flex;flex-direction:column;gap:5px;align-items:center">'
          +'<div style="font-size:13px;font-style:italic;'+subCol+'">'+sub+'</div>'
          +'<div style="font-family:\'Cinzel\',serif;font-size:11px;letter-spacing:.22em;'+wingCol+';font-weight:600;text-indent:.22em">'+wing+'</div>'
          +'<div style="font-family:\'Cinzel\',serif;font-size:10px;letter-spacing:.3em;'+house2Col+';font-weight:600;text-indent:.3em">'+house2+'</div>'
        +'</div>'
      +'</div>'
    +'</div>'
  +'</div>';
}
function utilDoor(screen,title,sub,flick){
  return '<div data-act="nav" data-screen="'+screen+'" role="button" data-hover="transform:translateY(-2px);border-color:rgba(201,165,90,.55);box-shadow:0 12px 26px rgba(217,139,58,.22)" data-active="transform:scale(.985)" style="display:flex;align-items:center;gap:14px;cursor:pointer;border:2px solid #3f454c;border-radius:10px;background:repeating-linear-gradient(90deg, rgba(0,0,0,.3) 0px, rgba(0,0,0,.3) 2px, transparent 2px, transparent 30px),linear-gradient(180deg,#2b2217 0%,#1f1911 100%);padding:12px 16px;box-shadow:0 8px 20px rgba(0,0,0,.45);transition:transform .3s ease, border-color .3s ease, box-shadow .3s ease">'
    +'<div style="flex:none;width:34px;height:44px;border-radius:17px 17px 3px 3px;border:1.5px solid rgba(201,165,90,.5);background:radial-gradient(ellipse at 50% 65%, rgba(230,201,127,.5), rgba(217,139,58,.18) 60%, rgba(19,21,24,.3));box-shadow:0 0 14px rgba(217,139,58,.35), inset 0 0 8px rgba(230,201,127,.35);animation:flickr '+flick+' ease-in-out infinite"></div>'
    +'<div style="flex:1;display:flex;flex-direction:column;gap:3px">'
      +'<div style="font-family:\'Cinzel\',serif;font-size:11px;letter-spacing:.24em;color:var(--candle-lt);font-weight:600">'+title+'</div>'
      +'<div style="font-size:14px;font-style:italic;color:rgba(237,224,196,.55)">'+sub+'</div>'
    +'</div>'
    +'<div style="font-size:20px;color:var(--candle);line-height:1">❯</div>'
  +'</div>';
}

/* ---------- back-to-castle pill ---------- */
function backPill(type,label){
  var c = {
    neutral:{col:'var(--candle-lt)',bd:'rgba(201,165,90,.4)',bg:'rgba(19,21,24,.55)',hv:'rgba(230,201,127,.85)'},
    quincy:{col:'var(--sly-silver)',bd:'rgba(188,196,207,.35)',bg:'rgba(5,8,10,.55)',hv:'rgba(228,232,238,.8)'},
    staci:{col:'var(--huf-wheat)',bd:'rgba(242,194,48,.4)',bg:'rgba(18,16,11,.55)',hv:'rgba(242,194,48,.85)'}
  }[type];
  return '<div data-act="nav" data-screen="hub" role="button" data-hover="border-color:'+c.hv+'" data-active="transform:scale(.96)" style="position:absolute;top:14px;left:14px;z-index:46;cursor:pointer;display:flex;align-items:center;gap:7px;font-family:\'Cinzel\',serif;font-size:9px;letter-spacing:.22em;font-weight:600;color:'+c.col+';border:1px solid '+c.bd+';border-radius:999px;padding:12px 17px;background:'+c.bg+';backdrop-filter:blur(8px);transition:border-color .3s ease">'+(label||'⟵ &nbsp;CASTLE')+'</div>';
}

/* ---------- SCREEN: Agenda ---------- */
function agendaHTML(){
  var s = state, day = AG[s.agDay] || AG[0];
  var tabs = AG.map(function(d,i){
    var col = i===s.agDay ? '#e6c97f' : 'rgba(237,224,196,.42)';
    var line = i===s.agDay ? '#c9a55a' : 'transparent';
    return '<div data-act="agday" data-i="'+i+'" role="button" style="flex:1;cursor:pointer;text-align:center;padding:8px 2px 10px;border-bottom:2px solid '+line+';transition:border-color .3s ease">'
      +'<div style="font-family:\'Cinzel\',serif;font-size:8.5px;letter-spacing:.14em;font-weight:700;color:'+col+'">'+d.dow+'</div>'
      +'<div style="font-family:\'Bodoni Moda\',serif;font-size:17px;color:'+col+';margin-top:2px">'+d.num+'</div>'
    +'</div>';
  }).join('');
  var hero = agHero(day);
  var blocks = [['M','MORNING'],['A','AFTERNOON'],['E','EVENING']].map(function(pair){
    var k=pair[0], label=pair[1], open=s.agBlock===k, list=day[k];
    var sum = list.map(function(x){return x.title;}).slice(0,2).join(' · ');
    var items = open ? ('<div style="border-top:1px dashed rgba(22,17,10,.35);padding:2px 14px 10px;animation:fadeUp .35s ease both">'
      + list.map(function(it){
          var tag = it.tag ? '<div style="'+tagStyle(it.tag)+'">'+it.tag+'</div>' : '';
          return '<div style="display:flex;gap:12px;padding:11px 0;border-bottom:1px dotted rgba(22,17,10,.22)">'
            +'<div style="flex:none;width:54px;font-family:\'Cinzel\',serif;font-size:8.5px;font-weight:700;color:#8a5a1a;line-height:1.5;letter-spacing:.04em;padding-top:2px">'+it.time+'</div>'
            +'<div style="flex:1"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div style="font-family:\'Bodoni Moda\',serif;font-size:15.5px;font-weight:600;color:var(--ink);line-height:1.25">'+it.title+'</div>'+tag+'</div>'
            +'<p style="margin:4px 0 0;font-family:\'EB Garamond\',serif;font-size:12.5px;line-height:1.5;color:#4a3c22">'+it.body+'</p></div>'
          +'</div>';
        }).join('')
      +'</div>') : '';
    return '<div style="border:1px solid rgba(22,17,10,.28);border-radius:11px;margin-top:12px;overflow:hidden;background:rgba(255,252,240,.55)">'
      +'<div data-act="agblock" data-k="'+k+'" role="button" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px">'
        +'<div><div style="font-family:\'Cinzel\',serif;font-size:9px;letter-spacing:.26em;font-weight:700;color:var(--ink)">'+label+'</div><div style="font-family:\'EB Garamond\',serif;font-size:12px;font-style:italic;color:#6a5940;margin-top:3px">'+sum+'</div></div>'
        +'<div style="flex:none;font-size:16px;color:#8a5a1a;line-height:1">'+(open?'⌄':'›')+'</div>'
      +'</div>'+items
    +'</div>';
  }).join('');
  return '<div style="position:absolute;inset:0;background:radial-gradient(circle at 20% 0%, rgba(217,139,58,.1), transparent 32%),linear-gradient(180deg,#17191d,#101114);animation:fadeUp .55s ease both;display:flex;flex-direction:column">'
    + backPill('neutral')
    +'<div style="flex:none;padding:60px 20px 0;text-align:center">'
      +'<div style="font-family:\'Cinzel\',serif;font-size:16px;letter-spacing:.3em;font-weight:600;color:var(--parchment);text-indent:.3em">THE AGENDA</div>'
      +'<div style="margin-top:4px;font-family:\'Caveat\',cursive;font-size:16px;color:rgba(230,201,127,.75)">i solemnly swear that i am up to no good</div>'
    +'</div>'
    +'<div style="flex:none;display:flex;gap:4px;padding:12px 14px 0">'+tabs+'</div>'
    +'<div data-scrollkey="agenda" class="scroller" style="flex:1;overflow-y:auto;padding:14px 14px 92px">'
      +'<div style="background:radial-gradient(ellipse at 50% 0%, rgba(255,252,240,.55), transparent 60%),#ede0c4;border-radius:14px;padding:16px 16px 22px;color:var(--ink);box-shadow:0 18px 46px rgba(0,0,0,.5), inset 0 0 46px rgba(111,79,39,.14);animation:inkUnfurl .65s ease both">'
        +'<div style="position:relative;height:148px;border-radius:10px;overflow:hidden;margin-bottom:14px;border:1px solid rgba(22,17,10,.25)">'+hero+'</div>'
        +'<div style="font-family:\'Cinzel\',serif;font-size:8px;letter-spacing:.3em;color:#8a5a1a;font-weight:700">'+day.kicker+'</div>'
        +'<h2 style="margin:6px 0 0;font-family:\'Bodoni Moda\',serif;font-size:26px;font-weight:500;line-height:1.15;color:var(--ink)">'+day.title+'</h2>'
        +'<div style="display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:8px;margin-top:14px;border-top:1px solid rgba(22,17,10,.3);border-bottom:1px solid rgba(22,17,10,.3);padding:10px 0">'
          +'<div><div style="font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.22em;color:#8a5a1a;font-weight:700">PARK</div><div style="font-family:\'EB Garamond\',serif;font-size:12px;line-height:1.4;color:#241a0d;margin-top:3px">'+day.park+'</div></div>'
          +'<div style="border-left:1px dotted rgba(22,17,10,.35);border-right:1px dotted rgba(22,17,10,.35);padding:0 8px"><div style="font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.22em;color:#8a5a1a;font-weight:700">WEATHER</div><div style="font-family:\'EB Garamond\',serif;font-size:12px;line-height:1.4;color:#241a0d;margin-top:3px">'+day.weather+'</div></div>'
          +'<div><div style="font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.22em;color:#8a5a1a;font-weight:700">MUST-DO</div><div style="font-family:\'EB Garamond\',serif;font-size:12px;line-height:1.4;color:#241a0d;margin-top:3px">'+day.must+'</div></div>'
        +'</div>'
        + blocks
        +'<div style="text-align:center;margin-top:20px">'
          +'<div style="font-family:\'Caveat\',cursive;font-size:18px;color:#8a5a1a">mischief managed.</div>'
          +'<div style="margin-top:4px;font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.24em;color:rgba(22,17,10,.45);font-weight:700">MESSRS. MOONY, WORMTAIL, PADFOOT &amp; PRONGS APPROVE THIS ITINERARY</div>'
        +'</div>'
      +'</div>'
    +'</div>'
  +'</div>';
}
function agHero(day){
  if(day.img){
    return '<div style="position:absolute;inset:0"><img src="'+day.img+'" style="width:100%;height:100%;object-fit:cover;filter:sepia(.3) saturate(1.05) brightness(.92)"><div style="position:absolute;inset:0;box-shadow:inset 0 0 30px rgba(22,17,10,.35)"></div></div>';
  }
  return '<div style="position:absolute;inset:0"><div style="width:100%;height:100%;background:repeating-linear-gradient(45deg, rgba(22,17,10,.08) 0 12px, rgba(22,17,10,.02) 12px 24px), #e2d3ab;display:flex;align-items:center;justify-content:center"><div style="font-family:ui-monospace, SFMono-Regular, monospace;font-size:11px;letter-spacing:.08em;color:rgba(22,17,10,.55)">[ '+day.ph+' ]</div></div><div style="position:absolute;inset:0;box-shadow:inset 0 0 30px rgba(22,17,10,.35)"></div></div>';
}

/* ---------- SCREEN: Trip Trackers ---------- */
function rule(){ return '<div style="display:flex;align-items:center;gap:12px;margin:20px 0"><div style="flex:1;height:1px;background:rgba(138,90,26,.4)"></div><div style="color:#8a5a1a;font-size:9px;letter-spacing:.3em">◈ ◈ ◈</div><div style="flex:1;height:1px;background:rgba(138,90,26,.4)"></div></div>'; }
function trackersHTML(){
  var trk = state.trk;
  var msLeft = Math.max(0, new Date(2027,4,14) - new Date());
  var cdD = Math.floor(msLeft/864e5), cdH = Math.floor(msLeft/36e5)%24, cdM = Math.floor(msLeft/6e4)%60;
  var bbN = trk.bb.filter(Boolean).length, wN = trk.worlds.filter(Boolean).length, spN = trk.spells.filter(Boolean).length, egN = trk.eggs.filter(Boolean).length;
  var bbDash = 150.8*(1 - bbN/4), sealOn = wN===3;

  var bbCards = BB_DEFS.map(function(d,i){
    var on = trk.bb[i];
    var cardStyle = 'cursor:pointer;text-align:center;padding:13px 8px;border-radius:10px;transition:all .25s ease;display:flex;flex-direction:column;align-items:center;border:'+(on?'1px solid rgba(198,138,21,.75)':'1px dashed rgba(22,17,10,.35)')+';background:'+(on?'rgba(224,163,39,.12)':'transparent');
    return '<div data-act="toggle" data-grp="bb" data-i="'+i+'" role="button" data-active="transform:scale(.96)" style="'+cardStyle+'">'
      +'<div style="'+boxStyle(on,'#e0a327','rgba(198,138,21,.85)')+'">'+(on?'✓':'')+'</div>'
      +'<div style="font-family:\'Cinzel\',serif;font-size:9px;letter-spacing:.14em;font-weight:700;color:var(--ink);margin-top:8px">'+d[0]+'</div>'
      +'<div style="font-family:\'EB Garamond\',serif;font-size:10.5px;font-style:italic;color:#6a5940;margin-top:2px">'+d[1]+'</div>'
    +'</div>';
  }).join('');

  var worldRows = WORLD_DEFS.map(function(d,i){
    var on = trk.worlds[i];
    return '<div data-act="toggle" data-grp="worlds" data-i="'+i+'" role="button" data-active="transform:scale(.98)" style="display:flex;align-items:center;gap:14px;padding:12px 2px;border-bottom:1px dotted rgba(22,17,10,.22);cursor:pointer">'
      +'<div style="flex:none;width:30px;text-align:center;font-family:\'Bodoni Moda\',serif;font-size:22px;color:#8a5a1a">'+d[0]+'</div>'
      +'<div style="flex:1"><div style="font-family:\'Cinzel\',serif;font-size:10px;letter-spacing:.12em;font-weight:700;color:var(--ink)">'+d[1]+'</div><div style="font-family:\'EB Garamond\',serif;font-size:11.5px;font-style:italic;color:#6a5940;margin-top:2px">'+d[2]+'</div></div>'
      +'<div style="'+boxStyle(on,'#c9a55a','rgba(138,90,26,.9)')+'">'+(on?'✓':'')+'</div>'
    +'</div>';
  }).join('');
  var sealStyle = 'width:76px;height:76px;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;font-family:\'Cinzel\',serif;font-size:7.5px;font-weight:700;letter-spacing:.14em;line-height:1.7;transition:all .4s ease;border:'+(sealOn?'2px solid #c9a55a':'1.5px dashed rgba(22,17,10,.35)')+';background:'+(sealOn?'radial-gradient(circle at 35% 30%, #256b3d, #0b2c1a 75%)':'transparent')+';color:'+(sealOn?'#e4e8ee':'rgba(22,17,10,.35)')+';box-shadow:'+(sealOn?'0 0 22px rgba(31,158,87,.5)':'none')+';animation:'+(sealOn?'popIn .5s ease':'none');
  var sealCaption = sealOn ? 'the complete canon — all three worlds walked' : 'walk all three to break the seal';

  var spellRows = SPELLS.map(function(sp,i){
    var on = trk.spells[i];
    return '<div data-act="toggle" data-grp="spells" data-i="'+i+'" role="button" data-active="transform:scale(.98)" style="display:flex;align-items:center;gap:12px;padding:10px 2px;border-bottom:1px dotted rgba(22,17,10,.22);cursor:pointer">'
      +'<div style="flex:1"><div style="font-family:\'Cinzel\',serif;font-size:10px;letter-spacing:.1em;font-weight:700;color:'+(on?'#1f7a46':'#8a5a1a')+';transition:color .3s ease">'+sp.incant.toUpperCase()+'</div><div style="font-family:\'EB Garamond\',serif;font-size:11.5px;font-style:italic;color:#6a5940;margin-top:2px">'+sp.effect+'</div></div>'
      +'<div style="'+boxStyle(on,'#1f7a46','rgba(26,71,42,.9)')+'">'+(on?'✓':'')+'</div>'
    +'</div>';
  }).join('');

  var eggRows = EGG_DEFS.map(function(d,i){
    var on = trk.eggs[i], accent = i%2?'#c9a55a':'#1f7a46', glow = i%2?'rgba(138,90,26,.9)':'rgba(26,71,42,.9)';
    return '<div data-act="toggle" data-grp="eggs" data-i="'+i+'" role="button" data-active="transform:scale(.98)" style="display:flex;align-items:center;gap:12px;padding:11px 2px;border-bottom:1px dotted rgba(22,17,10,.22);cursor:pointer">'
      +'<div style="'+boxStyle(on,accent,glow)+'">'+(on?'✓':'')+'</div>'
      +'<div style="flex:1"><div style="font-family:\'Bodoni Moda\',serif;font-size:15px;font-weight:600;color:var(--ink);line-height:1.25">'+d[0]+'</div><div style="font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.18em;color:#8a5a1a;font-weight:700;margin-top:3px">'+d[1]+'</div></div>'
    +'</div>';
  }).join('');

  return '<div style="position:absolute;inset:0;background:radial-gradient(circle at 80% 0%, rgba(201,165,90,.1), transparent 32%),linear-gradient(180deg,#17191d,#101114);animation:fadeUp .55s ease both;display:flex;flex-direction:column">'
    + backPill('neutral')
    +'<div style="flex:none;padding:60px 20px 0;text-align:center">'
      +'<div style="font-family:\'Cinzel\',serif;font-size:16px;letter-spacing:.3em;font-weight:600;color:var(--parchment);text-indent:.3em">TRIP TRACKERS</div>'
      +'<div style="margin-top:4px;font-family:\'Caveat\',cursive;font-size:16px;color:rgba(230,201,127,.75)">the shared spellbook of Quincy <span style="color:var(--sly-emerald)">✦</span> Staci <span style="color:var(--huf-yellow)">✦</span></div>'
    +'</div>'
    +'<div data-scrollkey="trackers" class="scroller" style="flex:1;overflow-y:auto;padding:14px 14px 92px;perspective:1200px">'
      +'<div style="background:radial-gradient(ellipse at 50% 0%, rgba(255,252,240,.55), transparent 60%),#ede0c4;border-radius:14px;padding:20px 16px 24px;color:var(--ink);box-shadow:0 18px 46px rgba(0,0,0,.5), inset 0 0 46px rgba(111,79,39,.14);transform-origin:left center;animation:pageTurn .55s ease both">'
        +'<div style="text-align:center">'
          +'<div style="font-family:\'Cinzel\',serif;font-size:8px;letter-spacing:.32em;color:#8a5a1a;font-weight:700;text-indent:.32em">✦ THE COUNTDOWN ✦</div>'
          +'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:12px">'
            +'<div><div style="font-family:\'Bodoni Moda\',serif;font-size:34px;font-weight:500;color:var(--ink);line-height:1">'+cdD+'</div><div style="font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.26em;color:#8a5a1a;font-weight:700;margin-top:5px">DAYS</div></div>'
            +'<div style="border-left:1px dotted rgba(22,17,10,.35);border-right:1px dotted rgba(22,17,10,.35)"><div style="font-family:\'Bodoni Moda\',serif;font-size:34px;font-weight:500;color:var(--ink);line-height:1">'+cdH+'</div><div style="font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.26em;color:#8a5a1a;font-weight:700;margin-top:5px">HOURS</div></div>'
            +'<div><div style="font-family:\'Bodoni Moda\',serif;font-size:34px;font-weight:500;color:var(--ink);line-height:1">'+cdM+'</div><div style="font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.26em;color:#8a5a1a;font-weight:700;margin-top:5px">MINUTES</div></div>'
          +'</div>'
          +'<div style="margin-top:10px;font-family:\'EB Garamond\',serif;font-size:12.5px;font-style:italic;color:#6a5940">until the magic — May 14, 2027</div>'
        +'</div>'
        + rule()
        +'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px">'
          +'<div><div style="font-family:\'Cinzel\',serif;font-size:9.5px;letter-spacing:.24em;color:var(--ink);font-weight:700">BUTTERBEER PASSPORT</div><div style="font-family:\'EB Garamond\',serif;font-size:12px;font-style:italic;color:#6a5940;margin-top:3px">every format, stamped together</div></div>'
          +'<div style="flex:none;position:relative;width:58px;height:58px">'
            +'<svg width="58" height="58" viewBox="0 0 58 58" style="transform:rotate(-90deg)"><circle cx="29" cy="29" r="24" fill="none" stroke="rgba(22,17,10,.16)" stroke-width="5"></circle><circle cx="29" cy="29" r="24" fill="none" stroke="#c68a15" stroke-width="5" stroke-linecap="round" stroke-dasharray="150.8" stroke-dashoffset="'+bbDash+'" style="transition:stroke-dashoffset .5s ease"></circle></svg>'
            +'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:\'Bodoni Moda\',serif;font-size:14px;font-weight:600;color:var(--ink)">'+bbN+'/4</div>'
          +'</div>'
        +'</div>'
        +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">'+bbCards+'</div>'
        +(bbN===4 ? '<div style="text-align:center;margin-top:12px;animation:popIn .5s ease both"><span style="font-family:\'Caveat\',cursive;font-size:21px;color:#c68a15">collection complete! ✦ four of four, foam and all</span></div>' : '')
        + rule()
        +'<div style="font-family:\'Cinzel\',serif;font-size:9.5px;letter-spacing:.24em;color:var(--ink);font-weight:700">THE THREE WORLDS</div>'
        +'<div style="font-family:\'EB Garamond\',serif;font-size:12px;font-style:italic;color:#6a5940;margin-top:3px">the only campus that holds the whole canon</div>'
        +'<div style="margin-top:6px">'+worldRows+'</div>'
        +'<div style="display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:16px">'
          +'<div style="'+sealStyle+'">COMPLETE<br>CANON</div>'
          +'<div style="font-family:\'EB Garamond\',serif;font-size:11.5px;font-style:italic;color:#6a5940">'+sealCaption+'</div>'
        +'</div>'
        + rule()
        +'<div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">'
          +'<div><div style="font-family:\'Cinzel\',serif;font-size:9.5px;letter-spacing:.24em;color:var(--ink);font-weight:700">SPELLCASTING LOG</div><div style="font-family:\'EB Garamond\',serif;font-size:12px;font-style:italic;color:#6a5940;margin-top:3px">get the motion right and the world responds</div></div>'
          +'<div style="flex:none;font-family:\'Cinzel\',serif;font-size:7.5px;letter-spacing:.2em;color:#1f7a46;font-weight:700">'+spN+' OF 6 CAST</div>'
        +'</div>'
        +'<div style="margin-top:6px">'+spellRows+'</div>'
        + rule()
        +'<div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">'
          +'<div><div style="font-family:\'Cinzel\',serif;font-size:9.5px;letter-spacing:.24em;color:var(--ink);font-weight:700">THE EASTER-EGG HUNT</div><div style="font-family:\'EB Garamond\',serif;font-size:12px;font-style:italic;color:#6a5940;margin-top:3px">spotted together, counted once</div></div>'
          +'<div style="flex:none;font-family:\'Cinzel\',serif;font-size:7.5px;letter-spacing:.2em;color:#8a5a1a;font-weight:700">'+egN+' OF 6 FOUND</div>'
        +'</div>'
        +'<div style="margin-top:6px">'+eggRows+'</div>'
        +'<div style="text-align:center;margin-top:20px">'
          +'<div style="font-family:\'Caveat\',cursive;font-size:18px;color:#8a5a1a">points will be awarded ✦</div>'
          +'<div style="margin-top:4px;font-family:\'Cinzel\',serif;font-size:6.5px;letter-spacing:.24em;color:rgba(22,17,10,.45);font-weight:700">ONE LEDGER · TWO HOUSES · JOINT CUSTODY OF THE MAGIC</div>'
        +'</div>'
      +'</div>'
    +'</div>'
  +'</div>';
}

/* ---------- SCREEN: Quincy's Wing (Slytherin) ---------- */
function quincyHTML(){
  var s = state;
  var eggsHTML = EGGS.map(function(e){
    return `<div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;border:1px solid rgba(188,196,207,.2);border-radius:12px;background:rgba(16,22,26,.62);padding:16px;display:flex;flex-direction:column;gap:7px">
      <div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.26em;color:var(--sly-emerald);font-weight:700">${e.tag}</div>
      <h4 style="margin:0;font-family:'Bodoni Moda',serif;font-size:19px;font-weight:500;color:var(--sly-silver-lt);line-height:1.25">${e.t1} <em style="font-style:italic;color:var(--sly-emerald)">${e.t2}</em> ${e.t3}</h4>
      <p style="margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.55;color:rgba(228,232,238,.8)">${e.body}</p>
    </div>`;
  }).join('');
  var qridesHTML = QRIDES.map(function(r){
    return `<div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;border:1px solid rgba(188,196,207,.2);border-radius:12px;background:rgba(16,22,26,.62);overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:16px 16px 12px;border-bottom:1px solid rgba(188,196,207,.14)">
        <div><h4 style="margin:0;font-family:'Bodoni Moda',serif;font-size:19px;font-weight:500;color:var(--sly-silver-lt);line-height:1.22">${r.t1} <em style="font-style:italic;color:var(--sly-emerald)">${r.t2}</em></h4><div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.2em;color:var(--sly-silver-dk);font-weight:600;margin-top:5px">${r.loc}</div></div>
        <div style="flex:none;text-align:right;border:1px solid rgba(31,158,87,.45);border-radius:8px;padding:8px 10px;background:rgba(11,44,26,.35)"><div style="font-family:'Cinzel',serif;font-size:6.5px;letter-spacing:.22em;color:var(--sly-emerald);font-weight:700">RIDE SYSTEM</div><div style="font-family:'Cinzel',serif;font-size:9px;letter-spacing:.08em;color:var(--sly-silver-lt);font-weight:600;margin-top:3px;line-height:1.5">${r.sys}</div></div>
      </div>
      <div style="padding:14px 16px 16px">
        <p style="margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.55;color:rgba(228,232,238,.8)">${r.body}</p>
        <div style="margin-top:12px;border-left:2px solid var(--sly-emerald);background:rgba(31,158,87,.08);padding:10px 12px;font-family:'EB Garamond',serif;font-size:13px;line-height:1.5;color:rgba(228,232,238,.85)"><span style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.24em;color:var(--sly-emerald);font-weight:700">FAN NOTE&nbsp;&nbsp;</span>${r.note}</div>
      </div>
    </div>`;
  }).join('');
  var spellsHTML = SPELLS.map(function(sp){
    return `<div style="display:flex;gap:14px;align-items:baseline;padding:10px 0;border-bottom:1px solid rgba(188,196,207,.12)">
      <div style="flex:none;width:132px;font-family:'Cinzel',serif;font-size:10px;letter-spacing:.1em;color:var(--sly-emerald);font-weight:700">${sp.incant}</div>
      <div style="font-family:'EB Garamond',serif;font-size:13px;font-style:italic;line-height:1.45;color:rgba(228,232,238,.75)">${sp.effect}</div>
    </div>`;
  }).join('');

  var hatBlock;
  if(s.hat==='sealed'){
    hatBlock = `<div>
      <div data-act="askhat" role="button" data-active="transform:scale(.97)" style="cursor:pointer;position:relative;width:200px;height:200px;margin:30px auto 0;display:flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(188,196,207,.35);background:radial-gradient(circle at 50% 40%, rgba(31,158,87,.16), rgba(5,8,10,.4));box-shadow:0 0 40px rgba(31,158,87,.25);overflow:hidden">
        <div style="position:absolute;top:0;bottom:0;left:0;width:46px;background:linear-gradient(90deg,transparent,rgba(228,232,238,.14),transparent);animation:glint 3.4s ease-in-out infinite"></div>
        <div style="animation:hatBob 5s ease-in-out infinite">${hatSvg(120,'#bcc4cf')}</div>
      </div>
      <div style="margin-top:20px;font-family:'Cinzel',serif;font-size:9px;letter-spacing:.32em;color:var(--sly-emerald);font-weight:700;text-indent:.32em">PLACE THE HAT</div>
      <div style="margin-top:8px;font-family:'EB Garamond',serif;font-size:14px;font-style:italic;color:rgba(228,232,238,.6)">it has been waiting to say something</div>
    </div>`;
  } else if(s.hat==='thinking'){
    hatBlock = `<div>
      <div style="position:relative;width:200px;height:200px;margin:30px auto 0;display:flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(31,158,87,.6);background:radial-gradient(circle at 50% 40%, rgba(31,158,87,.28), rgba(5,8,10,.4));box-shadow:0 0 60px rgba(31,158,87,.45);overflow:hidden">
        <div style="position:absolute;top:0;bottom:0;left:0;width:60px;background:linear-gradient(90deg,transparent,rgba(228,232,238,.28),transparent);animation:glint 1.1s ease-in-out infinite"></div>
        <div style="animation:hatBob 1.2s ease-in-out infinite">${hatSvg(120,'#bcc4cf')}</div>
      </div>
      <div style="margin-top:20px;font-family:'EB Garamond',serif;font-size:16px;font-style:italic;color:var(--sly-silver-lt);animation:flickr 1.4s ease-in-out infinite">hmm… difficult. <em>very</em> difficult…</div>
    </div>`;
  } else {
    hatBlock = `<div style="background:var(--parchment);border-radius:8px;padding:28px 22px 26px;margin-top:24px;box-shadow:0 26px 64px rgba(0,0,0,.6), inset 0 0 40px rgba(111,79,39,.12);animation:fadeUp .8s ease both;text-align:left;color:var(--ink)">
      <div style="display:flex;justify-content:center;margin-bottom:12px;color:#5a6470">${hatSvg(56,'#5a6470')}</div>
      <h3 style="margin:0 0 4px;font-family:'Bodoni Moda',serif;font-size:26px;font-weight:500;text-align:center;color:var(--ink)">Ah. <em style="font-style:italic;color:#1a472a">You again.</em></h3>
      <div style="font-family:'Cinzel',serif;font-size:7px;letter-spacing:.24em;color:#6a5940;font-weight:600;text-align:center;margin-bottom:18px">AS DICTATED TO THE BRIM, IN THE OLD TRADITION</div>
      <div style="font-family:'EB Garamond',serif;font-size:14.5px;line-height:1.62;color:#241a0d">
        <p style="margin:0 0 12px">Sit down, sit down. Let me have a proper look at you. Oh, I know this head. I've been waiting on this head for the better part of thirty years — ever since a certain someone first cracked a spine and fell in, flashlight and all, and never quite climbed back out.</p>
        <p style="margin:0 0 12px">Most heads I sort in a moment. Yours took me longer, and I'll tell you why: <em>you've got a bit of every house in you.</em> The nerve of a Gryffindor, to build a whole pilgrimage out of a childhood love and drag the woman you adore across the country to live it. The loyalty of a Hufflepuff, in how you make everything for the people you love before you ever make anything for yourself.</p>
        <p style="margin:0 0 12px">The wit of a Ravenclaw — oh, don't argue, you're the one who reads the appendix, who knows the wand woods, who'll be pointing at an unmarked spell spot going <em>"I read about this on a forum"</em> while the rest of them queue for Butterbeer. And yes, a thread of Slytherin, too: the ambition to want the whole canon, all three worlds, nothing left unvisited. Completionist to the bone.</p>
        <div style="margin:16px 0;padding:14px 16px;border-top:1px solid rgba(26,71,42,.35);border-bottom:1px solid rgba(26,71,42,.35);font-style:italic;font-size:15.5px;line-height:1.6;text-align:center;color:#1a472a">"So where to put a heart that holds<br>all four at once, and holds them well?<br>I'll put you where you've always been —<br><em>at home inside the tale.</em>"</div>
        <p style="margin:0 0 12px">You built this trip. You earned this trip. And when you step through that brick wall and the alley opens up in front of you, exactly the way you always pictured it — <em>I want you to remember the kid with the flashlight, and know that he'd lose his entire mind.</em></p>
        <p style="margin:0 0 16px">Now off you go. The castle's waiting. It always was.</p>
        <div style="text-align:center;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.3em;font-weight:700;color:#241a0d">THE SORTING HAT</div>
        <div style="text-align:center;font-family:'EB Garamond',serif;font-size:11.5px;font-style:italic;color:#6a5940;margin-top:4px">Hogwarts School of Witchcraft &amp; Wizardry · est. c. 990</div>
      </div>
      <div style="display:flex;justify-content:center;margin-top:18px"><div style="width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #256b3d, #0b2c1a 75%);box-shadow:0 3px 10px rgba(5,8,10,.4), inset 0 -2px 6px rgba(5,8,10,.5);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Cinzel',serif;font-size:7.5px;font-weight:700;color:var(--sly-silver-lt);line-height:1.5;text-align:center;letter-spacing:.06em">SORTED<br>AT LAST</div></div>
    </div>`;
  }

  return `<div style="position:absolute;inset:0;background:#05080a;animation:fadeUp .55s ease both">
  ${backPill('quincy')}
  <div data-scrollkey="wing" class="scroller" style="position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y proximity;scroll-behavior:smooth">

    <div data-screen-label="Q · Cover" style="position:relative;min-height:100%;scroll-snap-align:start;overflow:hidden;display:flex;flex-direction:column;background:#05080a">
      <div style="position:absolute;inset:0;overflow:hidden"><img data-plx src="${IMG.a}" alt="Hogwarts Castle" style="position:absolute;top:-6%;left:0;width:100%;height:112%;object-fit:cover;opacity:.44;filter:sepia(.55) saturate(1.25) hue-rotate(70deg) brightness(.72)"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,8,10,.6),rgba(5,8,10,.25) 42%,rgba(5,8,10,.95) 86%),radial-gradient(circle at 50% 12%, rgba(31,158,87,.14), transparent 45%)"></div>
      ${coldField(14,101)}
      <div style="position:absolute;inset:16px;border:1px solid rgba(188,196,207,.4);box-shadow:inset 0 0 60px rgba(31,158,87,.22);pointer-events:none;z-index:3"></div>
      <div style="position:absolute;inset:26px;border:1px solid rgba(188,196,207,.15);pointer-events:none;z-index:3"></div>
      <div style="position:relative;z-index:5;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:64px 32px 78px;text-align:center">
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px">
          <div style="font-family:'Cinzel',serif;font-size:9px;letter-spacing:.4em;color:var(--sly-silver);font-weight:600;text-indent:.4em">THE MAKING-OF ISSUE · NO. 27</div>
          <div style="font-family:'Bodoni Moda',serif;font-size:17px;letter-spacing:.28em;color:var(--sly-silver-lt);text-transform:uppercase">The <em style="font-style:italic;color:var(--sly-emerald);text-transform:none;letter-spacing:.12em">Wizarding</em> Report</div>
          <div style="display:flex;align-items:center;gap:10px;width:200px"><div style="flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(188,196,207,.55))"></div><div style="color:var(--sly-emerald);font-size:9px;letter-spacing:.3em">⚜ ✦ ⚜</div><div style="flex:1;height:1px;background:linear-gradient(90deg,rgba(188,196,207,.55),transparent)"></div></div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:12px;animation:fadeUp 1.1s ease both">
          <div style="width:88px;height:88px;border-radius:50%;border:1.5px solid rgba(188,196,207,.5);background:radial-gradient(circle at 50% 40%, rgba(31,158,87,.24), rgba(5,8,10,.3));box-shadow:0 0 28px rgba(31,158,87,.35);display:flex;align-items:center;justify-content:center">${serpent(52,'#bcc4cf','rgba(31,158,87,.55)')}</div>
          <div style="font-family:'Cinzel',serif;font-size:11px;letter-spacing:.42em;color:var(--sly-silver);font-weight:600;text-indent:.42em">FOR QUINCY</div>
          <h1 style="margin:0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:40px;line-height:1.1;color:var(--sly-silver-lt)">The Wizarding <em style="font-style:italic;color:var(--sly-emerald);font-weight:400">World</em></h1>
          <div style="max-width:280px;font-family:'EB Garamond',serif;font-size:15.5px;font-style:italic;line-height:1.5;color:rgba(228,232,238,.8)">The one you've been reading toward since before it was a theme park. Since before it was a movie. Since it was just a book and a boy under a staircase.</div>
          <div style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.28em;color:var(--sly-emerald);font-weight:600;text-indent:.28em">A SUPERFAN'S FIELD MANUAL · THREE PARKS · EVERY WORLD</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:14px">
          <div style="font-family:'Cinzel',serif;font-size:10px;letter-spacing:.26em;color:var(--sly-silver-lt);font-weight:600;text-indent:.26em">XIV · XV · XVI · XVII · XVIII · MAY MMXXVII</div>
          <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.3em;color:rgba(188,196,207,.5);text-indent:.3em">UNIVERSAL ORLANDO RESORT · LOEWS PORTOFINO BAY</div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:6px;animation:bounceDown 2.2s ease-in-out infinite"><div style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.3em;color:rgba(31,158,87,.9)">DESCEND</div><div style="color:var(--sly-emerald);font-size:16px;line-height:.6">⌄</div></div>
        </div>
      </div>
    </div>

    <div data-screen-label="Q · Author's Note" style="position:relative;min-height:100%;scroll-snap-align:start;background:linear-gradient(180deg,#10161a,#0a1210);color:var(--sly-silver-lt);display:flex;flex-direction:column;justify-content:center;padding:74px 30px 100px">
      <div style="position:absolute;left:0;right:0;top:0;height:40%;background:radial-gradient(ellipse at 50% 0%, rgba(31,158,87,.1), transparent 60%);pointer-events:none"></div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;justify-content:space-between;font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.24em;color:var(--sly-silver-dk);font-weight:600;border-bottom:1px solid rgba(188,196,207,.25);padding-bottom:10px;margin-bottom:26px"><span>THE MAKING-OF ISSUE</span><span>AUTHOR'S NOTE</span><span>MAY 2027</span></div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease">
        <div style="font-family:'Cinzel',serif;font-size:9px;letter-spacing:.36em;color:var(--sly-emerald);font-weight:700;margin-bottom:14px;text-indent:.36em">FROM ONE WHO WAS THERE FROM THE START</div>
        <h2 style="margin:0 0 16px;font-family:'Bodoni Moda',serif;font-weight:500;font-size:29px;line-height:1.22;color:var(--sly-silver-lt)">You didn't discover this world. <strong style="font-weight:700;color:var(--sly-emerald)">You grew up inside it.</strong></h2>
        <p style="margin:0 0 22px;font-family:'EB Garamond',serif;font-size:17px;font-style:italic;line-height:1.5;color:var(--sly-silver)">Some people come to Hogwarts as tourists. You're coming home to a place you've had memorized for twenty years — and this time, someone built it at full scale and left the lights on.</p>
      </div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;font-family:'EB Garamond',serif;font-size:15px;line-height:1.65;color:rgba(228,232,238,.82)">
        <p style="margin:0 0 14px"><span style="float:left;font-family:'Bodoni Moda',serif;font-size:54px;line-height:.82;color:var(--sly-emerald);padding:6px 8px 0 0">T</span>here's a specific kind of person who reads the appendix. Who knows the wand woods. Who can tell you which staircase moves on which day and why the Room of Requirement only appears when you truly need it. You are that person. You were that kid, flashlight under the covers, three chapters past your bedtime, already dreading the last page because you never wanted it to end.</p>
        <p style="margin:0 0 14px">It doesn't have to end. That's the whole thing. For five days this May, the fiction becomes architecture you can walk through, food you can taste, a train you can board on a platform between nine and ten. Diagon Alley isn't a set you're visiting — it's a place you already know, rendered in brick and iron and glass by people who cared as much as you do.</p>
        <div style="display:flex;align-items:center;gap:12px;margin:20px 0"><div style="flex:1;height:1px;background:rgba(188,196,207,.3)"></div><div style="color:var(--sly-emerald);font-size:10px;letter-spacing:.3em">⚜ ◈ ⚜</div><div style="flex:1;height:1px;background:rgba(188,196,207,.3)"></div></div>
        <p style="margin:0 0 14px">This isn't a brochure for a theme park trip. It's a field manual for a homecoming — organized the way a superfan actually experiences these places: by <em>craft, by lore, by the small details that reward the person who knows what to look for.</em></p>
        <p style="margin:0;text-align:center;font-style:italic;color:var(--sly-silver-lt)">Wands out. Robes on. Let's go home.</p>
        <p style="text-align:center;margin:26px 0 0;font-family:'Cinzel',serif;font-size:9px;letter-spacing:.36em;color:var(--sly-silver);font-weight:700;text-indent:.36em">— THE EDITORS OF THE WIZARDING REPORT</p>
      </div>
    </div>

    <div data-screen-label="Q · Three Worlds" style="position:relative;min-height:100%;scroll-snap-align:start;background:#0a1210;display:flex;flex-direction:column">
      <div style="position:relative;height:370px;overflow:hidden;flex:none">
        <img data-plx src="${IMG.b}" alt="Hogwarts Castle" style="position:absolute;top:-10%;left:0;width:100%;height:120%;object-fit:cover;filter:sepia(.5) saturate(1.25) hue-rotate(70deg) brightness(.7)">
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,18,16,.35),transparent 35%,rgba(10,18,16,.97) 92%)"></div>
        <div style="position:absolute;left:26px;right:26px;bottom:18px;z-index:2">
          <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.3em;color:var(--sly-emerald);font-weight:600;margin-bottom:8px">⚜ FEATURE · THREE PARKS · THREE ERAS · ONE OBSESSION</div>
          <h2 style="margin:0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:33px;line-height:1.12;color:var(--sly-silver-lt)">The whole <em style="font-style:italic;color:var(--sly-emerald)">canon,</em> built.</h2>
          <div style="margin-top:8px;font-family:'EB Garamond',serif;font-size:15px;font-style:italic;line-height:1.45;color:rgba(228,232,238,.78)">No other place on Earth holds all three Wizarding Worlds at once. You're going to walk every one of them in a single weekend.</div>
        </div>
      </div>
      <div style="padding:24px 26px 100px;display:flex;flex-direction:column;gap:20px">
        <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'EB Garamond',serif;font-size:15px;line-height:1.6;color:rgba(228,232,238,.85)">Most fans get one. You're getting the complete set — Hogsmeade, Diagon Alley, and the brand-new Ministry of Magic — connected by a train that's a ride in its own right. Here's the <em>superfan's map</em> to the only campus that holds the entire saga.</p>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:16px;border-top:1px solid rgba(188,196,207,.2);padding-top:18px">
          <div style="flex:none;width:58px;text-align:center"><div style="font-family:'Bodoni Moda',serif;font-size:34px;color:var(--sly-emerald);line-height:1">I</div><div style="font-family:'Cinzel',serif;font-size:6.5px;letter-spacing:.16em;color:var(--sly-silver-dk);font-weight:600;margin-top:4px;line-height:1.6">ISLANDS OF<br>ADVENTURE</div></div>
          <div><div style="font-family:'Bodoni Moda',serif;font-size:19px;font-weight:500;color:var(--sly-silver-lt)">Hogsmeade &amp; <em style="font-style:italic;color:var(--sly-emerald)">Hogwarts Castle</em></div><div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.22em;color:var(--sly-silver);font-weight:600;margin:4px 0 8px">OPENED 2010 · THE ORIGINAL</div><p style="margin:0 0 8px;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(228,232,238,.78)">The one that started it all. A snow-dusted Scottish village at the foot of a 150-foot castle, with <strong style="color:var(--sly-silver-lt)">Forbidden Journey</strong> housed in the castle interior — a walk-through that IS the payoff: the greenhouses, the Defence Against the Dark Arts classroom, the talking portraits, Dumbledore's office rebuilt to the film's spec.</p><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(228,232,238,.78)">This is where <strong style="color:var(--sly-silver-lt)">Hagrid's Motorbike Adventure</strong> lives — the story-coaster that fans consistently rank among the best in the world. And it's your <em>only</em> access to the frozen-in-time Hogsmeade you memorized from the third film.</p></div>
        </div>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:16px;border-top:1px solid rgba(188,196,207,.2);padding-top:18px">
          <div style="flex:none;width:58px;text-align:center"><div style="font-family:'Bodoni Moda',serif;font-size:34px;color:var(--sly-emerald);line-height:1">II</div><div style="font-family:'Cinzel',serif;font-size:6.5px;letter-spacing:.16em;color:var(--sly-silver-dk);font-weight:600;margin-top:4px;line-height:1.6">UNIVERSAL<br>STUDIOS FL</div></div>
          <div><div style="font-family:'Bodoni Moda',serif;font-size:19px;font-weight:500;color:var(--sly-silver-lt)">Diagon Alley &amp; <em style="font-style:italic;color:var(--sly-emerald)">Knockturn Alley</em></div><div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.22em;color:var(--sly-silver);font-weight:600;margin:4px 0 8px">OPENED 2014 · THE MASTERPIECE</div><p style="margin:0 0 8px;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(228,232,238,.78)">Widely considered the finest themed land ever constructed. You enter through a hidden London waterfront — Grimmauld Place, the Knight Bus, the Leaky Cauldron facade — and then <em>the brick wall parts</em> and you're standing in Diagon Alley with the fire-breathing Gringotts dragon overhead.</p><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(228,232,238,.78)"><strong style="color:var(--sly-silver-lt)">Escape from Gringotts</strong> anchors it, but the real reward is <strong style="color:var(--sly-silver-lt)">Knockturn Alley</strong> — a permanently darkened side street with Borgin &amp; Burkes, where the Vanishing Cabinet and the Hand of Glory sit in the window. This is the darker, denser, more novelistic Wizarding World, and it's the one built for readers.</p></div>
        </div>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:16px;border-top:1px solid rgba(188,196,207,.2);padding-top:18px">
          <div style="flex:none;width:58px;text-align:center"><div style="font-family:'Bodoni Moda',serif;font-size:34px;color:var(--sly-emerald);line-height:1">III</div><div style="font-family:'Cinzel',serif;font-size:6.5px;letter-spacing:.16em;color:var(--sly-silver-dk);font-weight:600;margin-top:4px;line-height:1.6">EPIC<br>UNIVERSE</div></div>
          <div><div style="font-family:'Bodoni Moda',serif;font-size:19px;font-weight:500;color:var(--sly-silver-lt)">Ministry of Magic &amp; <em style="font-style:italic;color:var(--sly-emerald)">1920s Paris</em></div><div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.22em;color:var(--sly-silver);font-weight:600;margin:4px 0 8px">OPENED 2025 · THE NEW FRONTIER</div><p style="margin:0 0 8px;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(228,232,238,.78)">The newest, most technologically ambitious Wizarding World ever built — and the first to leave the Potter era for the <em>Fantastic Beasts</em> timeline. A meticulous recreation of 1920s wizarding Paris, complete with a Metro-Floo network that transports you into the 1990s Ministry of Magic for the <strong style="color:var(--sly-silver-lt)">Battle at the Ministry</strong>.</p><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(228,232,238,.78)">Dolores Umbridge on trial. A trackless dark ride fused with motion simulation. For a superfan, <em>this is the frontier</em> — the part of the canon you've never been able to visit until now.</p></div>
        </div>
      </div>
    </div>

    <div data-screen-label="Q · The Details" style="position:relative;min-height:100%;scroll-snap-align:start;background:radial-gradient(circle at 50% 0%, rgba(31,158,87,.12), transparent 42%),linear-gradient(180deg,#10161a,#0b1410);display:flex;flex-direction:column;padding:72px 24px 100px;gap:14px">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center;margin-bottom:6px">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.32em;color:var(--sly-silver);font-weight:600;text-indent:.32em">✦ · THE DETAILS ONLY YOU WILL NOTICE · ✦</div>
        <h2 style="margin:12px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:30px;line-height:1.15;color:var(--sly-silver-lt)">The <em style="font-style:italic;color:var(--sly-emerald)">Easter eggs</em> earn the pilgrimage.</h2>
        <div style="margin-top:10px;font-family:'EB Garamond',serif;font-size:14.5px;font-style:italic;line-height:1.5;color:rgba(228,232,238,.72)">Anyone can ride the rides. The reward for reading the books forty times is that this world is stuffed with things only you will catch.</div>
      </div>
      <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0 0 4px;font-family:'EB Garamond',serif;font-size:14.5px;line-height:1.6;color:rgba(228,232,238,.82);text-align:center">The Imagineers who built these lands were fans too. They hid the deep cuts on purpose — in shop windows, on street signs, in the mutterings of animatronic goblins — <em>for exactly the kind of person you are.</em> Here's your hit list.</p>
      ${eggsHTML}
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center;font-family:'Cinzel',serif;font-size:8px;letter-spacing:.28em;color:rgba(188,196,207,.45);margin-top:4px">THESE FEED THE EASTER-EGG TRACKER · COMING TO TRIP TRACKERS</div>
    </div>

    <div data-screen-label="Q · The Rides" style="position:relative;min-height:100%;scroll-snap-align:start;background:#0a1210;display:flex;flex-direction:column;padding:72px 24px 100px;gap:16px">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center;margin-bottom:6px">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.32em;color:var(--sly-silver);font-weight:600;text-indent:.32em">⚡ · THE RIDES · A TECHNICAL APPRECIATION · ⚡</div>
        <h2 style="margin:12px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:30px;line-height:1.15;color:var(--sly-silver-lt)">The <em style="font-style:italic;color:var(--sly-emerald)">machines</em> behind the magic.</h2>
        <div style="margin-top:10px;font-family:'EB Garamond',serif;font-size:14.5px;font-style:italic;line-height:1.5;color:rgba(228,232,238,.72)">Because knowing how the trick works has never once ruined it for you — it only ever made it better.</div>
      </div>
      ${qridesHTML}
    </div>

    <div data-screen-label="Q · Butterbeer & Wandlore" style="position:relative;min-height:100%;scroll-snap-align:start;background:radial-gradient(circle at 50% 0%, rgba(31,158,87,.1), transparent 40%),linear-gradient(180deg,#10161a,#0a1210);display:flex;flex-direction:column;padding:72px 24px 100px;gap:16px">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.32em;color:var(--sly-silver);font-weight:600;text-indent:.32em">✦ · THE BUTTERBEER CANON · ✦</div>
        <h2 style="margin:12px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:28px;line-height:1.18;color:var(--sly-silver-lt)">The food is <em style="font-style:italic;color:var(--sly-emerald)">lore you can taste.</em></h2>
        <p style="margin:10px 0 0;font-family:'EB Garamond',serif;font-size:14.5px;line-height:1.55;color:rgba(228,232,238,.78)">You already know the menu. You've read every meal ever described — the Great Feast, the treacle tart, the Butterbeer at the Three Broomsticks. The park's genius is that it <em>made those pages edible,</em> down to the foam. Your mission is completionist: <em>every Butterbeer format, every canonical dish, the drinks that exist nowhere else on Earth.</em></p>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;border:1px solid rgba(188,196,207,.2);border-radius:11px;background:rgba(16,22,26,.62);padding:14px 16px"><div style="font-family:'Bodoni Moda',serif;font-size:17px;font-weight:500;color:var(--sly-silver-lt)">Butterbeer, <em style="font-style:italic;color:var(--sly-emerald)">All Forms</em></div><div style="font-family:'Cinzel',serif;font-size:7px;letter-spacing:.22em;color:var(--sly-emerald);font-weight:700;margin:4px 0 7px">FROZEN · REGULAR · HOT · ICE CREAM</div><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.5;color:rgba(228,232,238,.78)">Four formats across the parks. The hot version is seasonal and may not run in May — chase it if it does. Ice cream lives only at Florean Fortescue's in Diagon Alley.</p></div>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;border:1px solid rgba(188,196,207,.2);border-radius:11px;background:rgba(16,22,26,.62);padding:14px 16px"><div style="font-family:'Bodoni Moda',serif;font-size:17px;font-weight:500;color:var(--sly-silver-lt)">The <em style="font-style:italic;color:var(--sly-emerald)">Great Feast</em></div><div style="font-family:'Cinzel',serif;font-size:7px;letter-spacing:.22em;color:var(--sly-emerald);font-weight:700;margin:4px 0 7px">THREE BROOMSTICKS · HOGSMEADE</div><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.5;color:rgba(228,232,238,.78)">The family platter straight out of the Sorting Feast — ribs, chicken, corn, potatoes. Cast-iron chandeliers overhead. The most on-the-nose meal of the trip, and that's the point.</p></div>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;border:1px solid rgba(188,196,207,.2);border-radius:11px;background:rgba(16,22,26,.62);padding:14px 16px"><div style="font-family:'Bodoni Moda',serif;font-size:17px;font-weight:500;color:var(--sly-silver-lt)">Exclusive <em style="font-style:italic;color:var(--sly-emerald)">Brews</em></div><div style="font-family:'Cinzel',serif;font-size:7px;letter-spacing:.22em;color:var(--sly-emerald);font-weight:700;margin:4px 0 7px">HOG'S HEAD · LEAKY CAULDRON</div><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.5;color:rgba(228,232,238,.78)">Wizard's Brew and Dragon Scale at Hog's Head. Fishy Green Ale and Tongue-Tying Lemon Squash in Diagon Alley. Drinks invented for the parks that never appeared in the books — deep-canon expansions.</p></div>
      </div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center;margin-top:8px">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.32em;color:var(--sly-silver);font-weight:600;text-indent:.32em">✧ · WANDLORE &amp; SPELLCASTING · ✧</div>
        <h2 style="margin:12px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:26px;line-height:1.18;color:var(--sly-silver-lt)">The wand chooses <em style="font-style:italic;color:var(--sly-emerald)">the wizard.</em></h2>
        <p style="margin:10px 0 0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.55;color:rgba(228,232,238,.78)">You know the line by heart. At Ollivander's, you'll live it — the darkened shop, the flickering candle, the beam of light that finds the chosen one. Then the <em>real</em> game begins: an interactive wand that triggers spell locations across all three lands. Marked medallions on the cobblestones. Precise wrist movements. <em>Get the motion right and the world responds.</em> You will absolutely try to find the unmarked ones.</p>
      </div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;border:1px solid rgba(188,196,207,.22);border-radius:12px;background:rgba(16,22,26,.62);padding:6px 16px">
        ${spellsHTML}
      </div>
    </div>

    <div data-screen-label="Q · Interlude" style="position:relative;min-height:100%;scroll-snap-align:start;background:linear-gradient(180deg,#0a1210,#10161a);display:flex;flex-direction:column;justify-content:center;padding:72px 30px 100px;text-align:center">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.36em;color:var(--sly-silver-dk);font-weight:600;text-indent:.36em">BETWEEN THE MAGIC</div>
        <h2 style="margin:16px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:26px;line-height:1.25;color:var(--sly-silver-lt)">Home base is a <strong style="font-weight:700;color:var(--sly-emerald)">reconstructed Italian harbor.</strong></h2>
        <p style="margin:18px auto 0;max-width:300px;font-family:'EB Garamond',serif;font-size:15px;line-height:1.65;color:rgba(228,232,238,.8)">You're sleeping at <em>Loews Portofino Bay</em> — bay-view Club Level suite, a complimentary boat to the parks, and free Universal Express Unlimited on your wrist for the two original parks. When the wands are put away, this is where you'll decompress: a spritz on the piazza, opera drifting over the water, a Balinese massage at Spa Mandara. <em>The one non-wizarding indulgence, and it's a good one.</em></p>
        <div style="display:flex;align-items:center;gap:12px;margin:26px auto 0;max-width:200px"><div style="flex:1;height:1px;background:rgba(188,196,207,.3)"></div><div style="color:var(--sly-silver-dk);font-size:9px;letter-spacing:.3em">◈</div><div style="flex:1;height:1px;background:rgba(188,196,207,.3)"></div></div>
        <div style="margin-top:14px;font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.28em;color:rgba(188,196,207,.45)">KEPT INTENTIONALLY MINOR · THE MAGIC IS THE POINT</div>
      </div>
    </div>

    <div data-screen-label="Q · Sorting Hat" style="position:relative;min-height:100%;scroll-snap-align:start;background:radial-gradient(circle at 50% 18%, rgba(31,158,87,.14), transparent 50%),#0a1210;display:flex;flex-direction:column;justify-content:center;padding:72px 26px 100px;overflow:hidden">
      ${coldField(11,113)}
      <div style="position:relative;text-align:center">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.3em;color:var(--sly-silver);font-weight:600;text-indent:.3em">✦ &nbsp;A WORD FROM THE SORTING HAT&nbsp; ✦</div>
        ${hatBlock}
      </div>
    </div>

    <div data-screen-label="Q · Closing" style="position:relative;min-height:100%;scroll-snap-align:start;overflow:hidden;display:flex;flex-direction:column;background:#05080a">
      <div style="position:absolute;inset:0;overflow:hidden"><img src="${IMG.a}" alt="Castle at dusk" style="width:100%;height:100%;object-fit:cover;opacity:.38;filter:sepia(.55) saturate(1.25) hue-rotate(70deg) brightness(.7)"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,8,10,.72),rgba(5,8,10,.4) 45%,rgba(5,8,10,.96) 88%)"></div>
      <div style="position:relative;z-index:3;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:70px 32px 110px;text-align:center">
        <div style="font-family:'Cinzel',serif;font-size:11px;letter-spacing:.4em;color:var(--sly-emerald)">⚜ ✦ ⚡ ✦ ⚜</div>
        <h2 style="margin:0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:26px;line-height:1.45;color:var(--sly-silver-lt)">"Help will always be given<br>at Hogwarts<br><em style="font-style:italic;color:var(--sly-emerald)">to those who ask for it —</em><br>and you've been asking<br>to come home for years."</h2>
        <div style="font-family:'Cinzel',serif;font-size:17px;letter-spacing:.4em;color:var(--sly-silver);margin-top:6px;text-indent:.4em">QUINCY</div>
        <div style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.3em;color:rgba(188,196,207,.45);text-indent:.3em">THE WIZARDING WORLD WEEKEND · MAY 2027 · THE MAKING-OF ISSUE</div>
        <div data-act="nav" data-screen="hub" role="button" data-hover="border-color:rgba(228,232,238,.9);box-shadow:0 0 24px rgba(31,158,87,.3)" data-active="transform:scale(.97)" style="margin-top:14px;cursor:pointer;font-family:'Cinzel',serif;font-size:10px;letter-spacing:.3em;font-weight:600;color:var(--sly-silver-lt);border:1px solid rgba(188,196,207,.45);border-radius:999px;padding:13px 24px 13px calc(24px + .3em);background:rgba(5,8,10,.4);transition:border-color .3s ease, box-shadow .3s ease">⟵ &nbsp;BACK TO THE CASTLE</div>
      </div>
    </div>

  </div>
</div>`;
}

/* ---------- SCREEN: Staci's Wing (Hufflepuff) ---------- */
function staciHTML(){
  var s = state;
  var sceneCards = SC.map(function(sc,i){
    return `<div data-act="scene" data-i="${i}" role="button" data-fade data-hover="border-color:rgba(242,194,48,.7)" data-active="transform:scale(.97)" style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease,border-color .3s ease;cursor:pointer;border:1px solid rgba(242,194,48,.28);border-radius:11px;background:rgba(36,32,20,.55);padding:14px 13px;display:flex;flex-direction:column;gap:6px">
      <div style="font-family:'Bodoni Moda',serif;font-size:22px;color:var(--huf-honey);line-height:1">${sc.n}</div>
      <div style="font-family:'Cinzel',serif;font-size:10.5px;letter-spacing:.1em;color:var(--huf-cream);font-weight:600;line-height:1.35">${sc.t}</div>
      <div style="font-size:12.5px;font-style:italic;color:rgba(236,220,173,.6)">${sc.v}</div>
      <div style="margin-top:2px;font-family:'Caveat',cursive;font-size:14px;color:rgba(242,194,48,.7)">tap to step inside ↗</div>
    </div>`;
  }).join('');
  var ridesHTML = RIDES.map(function(r){
    return `<div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;border:1px solid rgba(242,194,48,.22);border-radius:12px;background:rgba(36,32,20,.55);padding:16px;display:flex;flex-direction:column;gap:8px">
      <div style="${badgeStyle(r.badge)}">${r.badge}</div>
      <h4 style="margin:0;font-family:'Bodoni Moda',serif;font-size:20px;font-weight:500;color:var(--huf-cream);line-height:1.22">${r.t1} <em style="font-style:italic;color:var(--huf-yellow)">${r.t2}</em></h4>
      <div style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.24em;color:rgba(236,220,173,.55);font-weight:600">${r.venue}</div>
      <p style="margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.55;color:rgba(247,239,217,.82)">${r.body}</p>
    </div>`;
  }).join('');

  var loveBlock;
  if(!s.loveOpen){
    loveBlock = `<div>
      <div data-act="openlove" role="button" data-active="transform:scale(.97)" style="cursor:pointer;position:relative;width:292px;height:198px;margin:34px auto 0;animation:floatEnv 4s ease-in-out infinite">
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,#f7efd9,#ecdcad);border-radius:8px;box-shadow:0 26px 60px rgba(0,0,0,.55), inset 0 0 0 1px rgba(198,138,21,.3)"></div>
        <div style="position:absolute;top:0;left:0;right:0;height:52%;clip-path:polygon(0 0,100% 0,50% 100%);background:linear-gradient(180deg,#f2e6c8,#e4d2a2);border-radius:8px 8px 0 0;box-shadow:0 2px 4px rgba(111,79,39,.25)"></div>
        <div style="position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #f2c230, #c68a15 72%);box-shadow:0 4px 12px rgba(111,79,39,.5), inset 0 -2px 6px rgba(111,79,39,.4);display:flex;align-items:center;justify-content:center;font-family:'Cinzel',serif;font-size:12px;font-weight:700;color:#1c1917;letter-spacing:.08em">Q·S</div>
        <div style="position:absolute;bottom:16px;left:0;right:0;text-align:center;font-family:'Caveat',cursive;font-size:21px;color:#6f4f27">for Staci, love</div>
      </div>
      <div style="margin-top:18px;font-family:'Caveat',cursive;font-size:17px;color:rgba(242,194,48,.75)">tap to break the seal ✦</div>
    </div>`;
  } else {
    loveBlock = `<div style="background:var(--huf-white);border-radius:10px;padding:26px 22px 28px;margin-top:26px;box-shadow:0 26px 64px rgba(0,0,0,.55);animation:fadeUp .8s ease both;text-align:left">
      <div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.24em;color:var(--huf-gold);font-weight:700;text-align:center;margin-bottom:6px">FOR YOU, LOVE —</div>
      <div style="font-family:'Cinzel',serif;font-size:7px;letter-spacing:.2em;color:rgba(111,79,39,.7);font-weight:600;text-align:center;margin-bottom:18px">FROM QUINCY · WITH ALL THE MAGIC HE CAN CONJURE</div>
      <div style="font-family:'Caveat',cursive;font-size:19.5px;line-height:1.5;color:#2a2118">
        <p style="margin:0 0 12px;font-size:26px">Staci —</p>
        <p style="margin:0 0 12px">I have watched you carry these books around for as long as I've known you. The dog-eared corners. The way you go quiet when the movies are on. The way your face does the thing it does when someone says the word "Butterbeer."</p>
        <p style="margin:0 0 12px">I couldn't build you Hogwarts. But I could get us on a plane, and I could get you a wand from Ollivander's, and I could stand behind you while you press your palm to the brick wall and it <em>opens.</em></p>
        <p style="margin:0 0 12px">This is your castle. Your Diagon Alley. Your dragon on Gringotts, your Hogwarts Express, your Butterbeer, your ivory scarf around a burgundy dress at Mama Della's on Friday night.</p>
        <p style="margin:0 0 12px">All I want is to watch your face when the projection show starts on the castle facade and you realize <em>this is not a dream. This is a Tuesday. In May. And I brought you here.</em></p>
        <p style="margin:0 0 12px">Wand chose you. Story chose you. I choose you. Every trip. Every chapter.</p>
        <p style="margin:0;font-size:30px;color:var(--huf-gold)">— Q</p>
      </div>
      <div style="display:flex;justify-content:center;margin-top:18px"><div style="width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #f2c230, #c68a15 72%);box-shadow:0 3px 10px rgba(111,79,39,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Cinzel',serif;font-size:8px;font-weight:700;color:#1c1917;line-height:1.4;text-align:center">Q &amp; S<br>MMXXVII</div></div>
    </div>`;
  }

  var sceneModal = '';
  if(s.scene != null){
    var csc = SC[s.scene];
    var media = csc.img
      ? `<img src="${csc.img}" style="width:100%;height:100%;object-fit:cover;filter:sepia(.35) saturate(1.1) hue-rotate(-10deg) brightness(.85)">`
      : `<div style="width:100%;height:100%;background:repeating-linear-gradient(45deg, rgba(242,194,48,.1) 0 12px, rgba(242,194,48,.03) 12px 24px), #241c11;display:flex;align-items:center;justify-content:center"><div style="font-family:ui-monospace, SFMono-Regular, monospace;font-size:11px;letter-spacing:.08em;color:rgba(236,220,173,.6)">[ ${csc.ph} ]</div></div>`;
    sceneModal = `<div data-act="closescene" style="position:absolute;inset:0;z-index:55;background:rgba(10,8,5,.82);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:26px;animation:fadeUp .35s ease both;cursor:pointer">
      <div style="width:100%;max-width:340px;background:#1c1712;border:1px solid rgba(242,194,48,.4);border-radius:14px;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.65)">
        <div style="position:relative;height:186px;overflow:hidden">${media}</div>
        <div style="padding:18px 20px 20px">
          <div style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.28em;color:var(--huf-honey);font-weight:700">${csc.n} · ${csc.v.toUpperCase()}</div>
          <h3 style="margin:8px 0 10px;font-family:'Bodoni Moda',serif;font-size:24px;font-weight:500;color:var(--huf-white);line-height:1.15">${csc.t}</h3>
          <p style="margin:0;font-family:'EB Garamond',serif;font-size:14.5px;line-height:1.6;color:rgba(247,239,217,.85)">${csc.p}</p>
          <div style="margin-top:14px;text-align:center;font-family:'Caveat',cursive;font-size:15px;color:rgba(242,194,48,.65)">tap anywhere to close</div>
        </div>
      </div>
    </div>`;
  }

  return `<div style="position:absolute;inset:0;background:#12100b;animation:fadeUp .55s ease both">
  ${backPill('staci')}
  <div data-scrollkey="wing" class="scroller" style="position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y proximity;scroll-behavior:smooth">

    <div data-screen-label="S · Cover" style="position:relative;min-height:100%;scroll-snap-align:start;overflow:hidden;display:flex;flex-direction:column;background:#12100b">
      <div style="position:absolute;inset:0;overflow:hidden"><img data-plx src="${IMG.b}" alt="Hogwarts Castle at dusk" style="position:absolute;top:-6%;left:0;width:100%;height:112%;object-fit:cover;opacity:.5;filter:sepia(.4) saturate(1.08) hue-rotate(-10deg) brightness(.85)"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,16,11,.6),rgba(18,16,11,.25) 42%,rgba(18,16,11,.94) 86%),radial-gradient(circle at 50% 10%, rgba(242,194,48,.12), transparent 45%)"></div>
      ${honeyField(14,201)}
      <div style="position:absolute;inset:16px;border:1px solid rgba(242,194,48,.38);pointer-events:none;z-index:3"></div>
      <div style="position:absolute;inset:26px;border:1px solid rgba(242,194,48,.16);pointer-events:none;z-index:3"></div>
      <div style="position:relative;z-index:5;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:64px 32px 78px;text-align:center">
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px">
          <div style="font-family:'Cinzel',serif;font-size:9px;letter-spacing:.4em;color:var(--huf-honey);font-weight:600;text-indent:.4em">VOL. I · ISSUE 27 · WIZARDING</div>
          <div style="font-family:'Bodoni Moda',serif;font-style:italic;font-size:17px;letter-spacing:.3em;color:var(--huf-wheat)">The Enchanted Issue</div>
          <div style="display:flex;align-items:center;gap:10px;width:200px"><div style="flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(242,194,48,.6))"></div><div style="color:var(--huf-yellow);font-size:9px;letter-spacing:.3em">✦ ✧ ✦</div><div style="flex:1;height:1px;background:linear-gradient(90deg,rgba(242,194,48,.6),transparent)"></div></div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:12px;animation:fadeUp 1.1s ease both">
          <div style="width:88px;height:88px;border-radius:50%;border:1.5px solid rgba(242,194,48,.55);background:radial-gradient(circle at 50% 40%, rgba(242,194,48,.22), rgba(28,25,23,.25));box-shadow:0 0 28px rgba(224,163,39,.3);display:flex;align-items:center;justify-content:center">${badger(54)}</div>
          <div style="font-family:'Cinzel',serif;font-size:11px;letter-spacing:.42em;color:var(--huf-wheat);font-weight:600;text-indent:.42em">FOR STACI</div>
          <h1 style="margin:0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:40px;line-height:1.1;color:var(--huf-white)">The Wizarding <em style="font-style:italic;color:var(--huf-yellow);font-weight:400">World</em></h1>
          <div style="max-width:270px;font-size:16.5px;font-style:italic;line-height:1.5;color:rgba(247,239,217,.85)">Five nights inside the story you've been carrying around since the very first page.</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:14px">
          <div style="font-family:'Cinzel',serif;font-size:10px;letter-spacing:.26em;color:var(--huf-yellow);font-weight:600;text-indent:.26em">MAY 14 · 15 · 16 · 17 · 18 · MMXXVII</div>
          <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.3em;color:rgba(236,220,173,.55);text-indent:.3em">UNIVERSAL ORLANDO RESORT · PORTOFINO BAY</div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:6px;animation:bounceDown 2.2s ease-in-out infinite"><div style="font-family:'Caveat',cursive;font-size:16px;color:rgba(242,194,48,.75)">swipe</div><div style="color:var(--huf-yellow);font-size:16px;line-height:.6">⌄</div></div>
        </div>
      </div>
    </div>

    <div data-screen-label="S · Welcome Love" style="position:relative;min-height:100%;scroll-snap-align:start;background:linear-gradient(180deg,#f7efd9,#f0e3c2);color:#1a1408;display:flex;flex-direction:column;justify-content:center;padding:74px 30px 100px">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;justify-content:space-between;font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.24em;color:var(--huf-brown);font-weight:600;border-bottom:1px solid rgba(198,138,21,.35);padding-bottom:10px;margin-bottom:26px"><span>THE ENCHANTED ISSUE</span><span>EDITOR'S LETTER</span><span>MAY 2027</span></div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease">
        <div style="font-family:'Cinzel',serif;font-size:10px;letter-spacing:.4em;color:var(--huf-gold);font-weight:700;margin-bottom:14px;text-indent:.4em">WELCOME, LOVE</div>
        <h2 style="margin:0 0 16px;font-family:'Bodoni Moda',serif;font-weight:500;font-size:31px;line-height:1.2;color:#1a1408">You've been <strong style="font-weight:700">waiting</strong> for <em style="font-style:italic;color:var(--huf-gold)">a chapter like this.</em></h2>
        <p style="margin:0 0 22px;font-size:18px;font-style:italic;line-height:1.5;color:var(--huf-brown)">A gentle whisper of a story about a girl, a castle, a wand shop at twilight, and the wide-eyed feeling of stepping through a brick wall into somewhere completely else.</p>
      </div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;font-family:'EB Garamond',serif;font-size:15.5px;line-height:1.65;color:#32270f">
        <p style="margin:0 0 14px"><span style="float:left;font-family:'Bodoni Moda',serif;font-size:54px;line-height:.82;color:var(--huf-honey);padding:6px 8px 0 0">E</span>very good story begins with a threshold. A wardrobe. A rabbit hole. A hidden platform between nine and ten. For five days in May, yours will be a brick wall in an unassuming courtyard — and the moment you press your palm against it and feel it yield, the world you've been reading about since you were young will simply <em>be there.</em> Cobblestones. Crooked shopfronts. A dragon on a bank.</p>
        <p style="margin:0 0 14px">This isn't a theme park weekend. This is the trip where the fictional finally meets the material, and it turns out the material is even more romantic than you'd hoped. There will be a wand ceremony where you get chosen. There will be Butterbeer, and then more Butterbeer, and then a small argument about which version was best. There will be a castle that lights up at dusk and makes you cry in the good way.</p>
        <div style="display:flex;align-items:center;gap:12px;margin:20px 0"><div style="flex:1;height:1px;background:rgba(198,138,21,.4)"></div><div style="color:var(--huf-honey);font-size:10px;letter-spacing:.3em">◈ ◈ ◈</div><div style="flex:1;height:1px;background:rgba(198,138,21,.4)"></div></div>
        <p style="margin:0;text-align:center;font-style:italic">You bring the wonder. The world already knows what to do with it.</p>
        <p style="text-align:center;margin:26px 0 0;font-family:'Cinzel',serif;font-size:9px;letter-spacing:.4em;color:var(--huf-gold);font-weight:700;text-indent:.4em">— THE EDITORS</p>
      </div>
    </div>

    <div data-screen-label="S · Castle & Wonder" style="position:relative;min-height:100%;scroll-snap-align:start;background:#171209;display:flex;flex-direction:column">
      <div style="position:relative;height:390px;overflow:hidden;flex:none">
        <img data-plx src="${IMG.a}" alt="Hogwarts at dusk" style="position:absolute;top:-10%;left:0;width:100%;height:120%;object-fit:cover;filter:sepia(.3) saturate(1.12) hue-rotate(-8deg) brightness(.82)">
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,18,9,.35),transparent 35%,rgba(23,18,9,.96) 92%)"></div>
        <div style="position:absolute;left:26px;right:26px;bottom:18px;z-index:2">
          <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.32em;color:var(--huf-yellow);font-weight:600;margin-bottom:8px">✦ FEATURE · THE CASTLE &amp; THE WONDER</div>
          <h2 style="margin:0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:33px;line-height:1.12;color:var(--huf-white)">Every stone <em style="font-style:italic;color:var(--huf-yellow)">a sentence.</em></h2>
          <div style="margin-top:8px;font-size:15.5px;font-style:italic;line-height:1.45;color:rgba(247,239,217,.8)">The castle you've stared at in books and screens for two decades — waiting for you, at scale, at dusk, with the light on.</div>
        </div>
      </div>
      <div style="padding:26px 26px 100px;display:flex;flex-direction:column;gap:18px">
        <h3 data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:20px;line-height:1.3;color:var(--huf-cream)">The <strong style="font-weight:700;color:var(--huf-yellow)">real</strong> reason we're going is <em style="font-style:italic">architectural.</em></h3>
        <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'EB Garamond',serif;font-size:15px;line-height:1.6;color:rgba(247,239,217,.85)">You'll want to stop at the base of the castle and just look — not photograph, not narrate, just <em>look</em> — and let it hit you that it's bigger than the movies made it seem. That the turrets have turrets. That every stained-glass window was placed by a person. This is the panel we sell hardest: the sheer analog beauty of the built world.</p>
        <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.6;color:rgba(247,239,217,.72)"><strong style="color:var(--huf-wheat)">Hogwarts Castle</strong> stands one hundred and fifty feet tall, but the perspective illusions of the mountain build push it into something closer to legend. Walk it once during Early Park Admission when it's still cool and quiet. Walk it again at dusk when the projections start. Walk it a third time from the Hogwarts Express platform, because the angle from below is the one nobody photographs and it might be the best one.</p>
        <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.6;color:rgba(247,239,217,.72)"><strong style="color:var(--huf-wheat)">Diagon Alley</strong> is architecture as literature. The Weasleys' Wizard Wheezes tower has a mechanical rabbit that ducks in and out of a hat. Ollivander's has bay windows stacked with thousands of wand boxes. The lopsided angles were designed by set architects to feel dreamed, not drawn. Take a full hour and just wander before you ride anything.</p>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;border-left:2px solid rgba(242,194,48,.55);padding:6px 0 6px 16px">
          <p style="margin:0;font-size:17px;font-style:italic;line-height:1.5;color:var(--huf-wheat)">You'll turn a corner and realize the shop signs sway on iron chains. Somebody made those chains.</p>
          <div style="margin-top:8px;font-family:'Cinzel',serif;font-size:8px;letter-spacing:.28em;color:var(--huf-honey);font-weight:600">— THE WANDERING EDIT</div>
        </div>
        <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'EB Garamond',serif;font-size:15px;line-height:1.6;color:rgba(247,239,217,.85)">And then there's <em>Portofino</em> — the Italian Riviera reproduction we're staying at, which turns out to be the third castle of the trip.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          ${sceneCards}
        </div>
      </div>
    </div>

    <div data-screen-label="S · Dining" style="position:relative;min-height:100%;scroll-snap-align:start;background:radial-gradient(circle at 50% 0%, rgba(224,163,39,.14), transparent 40%),linear-gradient(180deg,#1c1712,#241c11);display:flex;flex-direction:column;padding:72px 24px 100px;gap:16px">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.34em;color:var(--huf-honey);font-weight:600;text-indent:.34em">✦ · THE DINING &amp; BUTTERBEER CULTURE · ✦</div>
        <h2 style="margin:12px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:30px;line-height:1.15;color:var(--huf-white)">Tables for <em style="font-style:italic;color:var(--huf-yellow)">the girl who wondered</em></h2>
        <div style="margin-top:10px;font-size:15px;font-style:italic;line-height:1.5;color:rgba(247,239,217,.75)">Rustic Italian on arrival night. A wooden pub inside a wizarding village. A steampunk chocolate empire. You are going to eat <em>so beautifully.</em></div>
      </div>
      <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'EB Garamond',serif;font-size:14.5px;line-height:1.6;color:rgba(247,239,217,.8);text-align:center">You'll begin with a plate of hand-rolled pasta in a room with strolling musicians, and you'll end with a milkshake taller than a wine bottle. In between: Butterbeer in three formats, a Fishy Green Ale that tastes better than it sounds, and the Great Feast platter under cast-iron chandeliers. Every meal is <em>a scene from a novel.</em></p>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;background:var(--huf-cream);border-radius:12px;padding:18px 18px 16px;color:#1a1408">
        <div style="font-family:'Bodoni Moda',serif;font-size:21px;font-weight:500">Mama Della's <em style="font-style:italic;color:var(--huf-gold)">Ristorante</em></div>
        <div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.26em;color:var(--huf-brown);font-weight:700;margin:5px 0 9px">ARRIVAL NIGHT · RUSTIC ITALIAN</div>
        <p style="margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.55;color:#32270f">The moment your first Chianti hits the table and the strolling musicians start "That's Amore," the trip officially begins. Live music. Hand-rolled pasta. A dining room designed to look like a Tuscan grandmother's cottage.</p>
        <div style="margin-top:11px;padding-top:9px;border-top:1px dashed rgba(198,138,21,.5)"><span style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.26em;color:var(--huf-gold);font-weight:700">ORDER&nbsp;&nbsp;</span><span style="font-size:14.5px;font-style:italic;color:var(--huf-brown)">Osso buco. Lobster ravioli. Tiramisu, obviously.</span></div>
      </div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;background:var(--huf-cream);border-radius:12px;padding:18px 18px 16px;color:#1a1408">
        <div style="font-family:'Bodoni Moda',serif;font-size:21px;font-weight:500">The <em style="font-style:italic;color:var(--huf-gold)">Leaky</em> Cauldron</div>
        <div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.26em;color:var(--huf-brown);font-weight:700;margin:5px 0 9px">DIAGON ALLEY · BRITISH WIZARDING</div>
        <p style="margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.55;color:#32270f">Wooden booths, hanging lanterns, Toad in the Hole, and a Fishy Green Ale that comes topped with something suspiciously fizzy. The reservation-optional flagship inside the alley itself. Sit upstairs if you can.</p>
        <div style="margin-top:11px;padding-top:9px;border-top:1px dashed rgba(198,138,21,.5)"><span style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.26em;color:var(--huf-gold);font-weight:700">ORDER&nbsp;&nbsp;</span><span style="font-size:14.5px;font-style:italic;color:var(--huf-brown)">Ploughman's platter to share. Butterbeer both frozen and regular.</span></div>
      </div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;background:var(--huf-cream);border-radius:12px;padding:18px 18px 16px;color:#1a1408">
        <div style="font-family:'Bodoni Moda',serif;font-size:21px;font-weight:500">Toothsome <em style="font-style:italic;color:var(--huf-gold)">Chocolate Emporium</em></div>
        <div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.26em;color:var(--huf-brown);font-weight:700;margin:5px 0 9px">CITYWALK · STEAMPUNK AMERICANA</div>
        <p style="margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.55;color:#32270f">A Victorian-industrial fantasia with milkshakes that arrive dressed like small architectural monuments. Better savory menu than you'd expect from a place named "chocolate emporium." Ridiculously photogenic.</p>
        <div style="margin-top:11px;padding-top:9px;border-top:1px dashed rgba(198,138,21,.5)"><span style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.26em;color:var(--huf-gold);font-weight:700">ORDER&nbsp;&nbsp;</span><span style="font-size:14.5px;font-style:italic;color:var(--huf-brown)">The Red Velvet milkshake. Bacon cheeseburger egg rolls. Split everything.</span></div>
      </div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;background:var(--huf-cream);border-radius:12px;padding:18px 18px 16px;color:#1a1408">
        <div style="font-family:'Bodoni Moda',serif;font-size:21px;font-weight:500">The <em style="font-style:italic;color:var(--huf-gold)">Three</em> Broomsticks</div>
        <div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.26em;color:var(--huf-brown);font-weight:700;margin:5px 0 9px">HOGSMEADE · BRITISH COUNTRY PUB</div>
        <p style="margin:0;font-family:'EB Garamond',serif;font-size:14px;line-height:1.55;color:#32270f">Cast-iron chandeliers, exposed beams, sunbeams through old glass. The Great Feast platter is what the movies made you crave. Butterbeer at Hog's Head next door — get it warm if it's on the menu.</p>
        <div style="margin-top:11px;padding-top:9px;border-top:1px dashed rgba(198,138,21,.5)"><span style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.26em;color:var(--huf-gold);font-weight:700">ORDER&nbsp;&nbsp;</span><span style="font-size:14.5px;font-style:italic;color:var(--huf-brown)">Shepherd's pie or the Great Feast. Warm Butterbeer if offered.</span></div>
      </div>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center;font-family:'Caveat',cursive;font-size:16px;color:rgba(242,194,48,.6)">a Hufflepuff is never far from the kitchens ✦</div>
    </div>

    <div data-screen-label="S · The Wand" style="position:relative;min-height:100%;scroll-snap-align:start;background:#0f0d08;display:flex;flex-direction:column;justify-content:center;padding:72px 28px 100px;overflow:hidden">
      <div style="position:absolute;left:0;right:0;top:0;height:55%;background:radial-gradient(ellipse at 50% 30%, rgba(242,194,48,.16), transparent 60%);animation:flickr 5s ease-in-out infinite"></div>
      <div style="position:relative;display:flex;flex-direction:column;gap:16px">
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;justify-content:center">${wandArt()}</div>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center">
          <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.34em;color:var(--huf-honey);font-weight:600;text-indent:.34em">✧ THE OLLIVANDER'S MOMENT ✧</div>
          <h2 style="margin:12px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:32px;line-height:1.12;color:var(--huf-white)">The wand <em style="font-style:italic;color:var(--huf-yellow)">chooses her.</em></h2>
        </div>
        <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'EB Garamond',serif;font-size:15.5px;line-height:1.65;color:rgba(247,239,217,.88);text-align:center">Somewhere between the fifth and eighth box, Mr. Ollivander will place one in your hands, and the shop will darken, and one candle will flicker, and a single beam of light will find you. You have been waiting for this since <em>the very first time you read chapter five.</em></p>
        <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0;font-family:'EB Garamond',serif;font-size:14.5px;line-height:1.6;color:rgba(247,239,217,.72);text-align:center">You'll pick her wand out afterward — thirteen inches, rose gold detailing, cherry wood, unicorn hair. She'll use it in every land, at every spell-casting station, and by the end of the trip it will feel like <em>a small heirloom.</em></p>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
          <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:14px;align-items:flex-start;border:1px solid rgba(242,194,48,.24);border-radius:11px;background:rgba(36,32,20,.5);padding:14px 16px"><div style="font-size:20px;color:var(--huf-yellow);line-height:1.2">⚱</div><div><div style="font-family:'Cinzel',serif;font-size:10px;letter-spacing:.18em;color:var(--huf-cream);font-weight:600">WEASLEYS' WHEEZES</div><p style="margin:4px 0 0;font-size:14px;font-style:italic;line-height:1.45;color:rgba(236,220,173,.72)">The Weasley twins' joke shop — moving windows, pygmy puffs, love potions. A whole floor of wonder.</p></div></div>
          <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:14px;align-items:flex-start;border:1px solid rgba(242,194,48,.24);border-radius:11px;background:rgba(36,32,20,.5);padding:14px 16px"><div style="font-size:20px;color:var(--huf-yellow);line-height:1.2">✉</div><div><div style="font-family:'Cinzel',serif;font-size:10px;letter-spacing:.18em;color:var(--huf-cream);font-weight:600">OWL POST</div><p style="margin:4px 0 0;font-size:14px;font-style:italic;line-height:1.45;color:rgba(236,220,173,.72)">Send yourself a letter home, sealed with wax, postmarked from Hogsmeade or Diagon Alley. It really arrives.</p></div></div>
          <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:14px;align-items:flex-start;border:1px solid rgba(242,194,48,.24);border-radius:11px;background:rgba(36,32,20,.5);padding:14px 16px"><div style="font-size:20px;color:var(--huf-yellow);line-height:1.2">✦</div><div><div style="font-family:'Cinzel',serif;font-size:10px;letter-spacing:.18em;color:var(--huf-cream);font-weight:600">MADAM MALKIN'S</div><p style="margin:4px 0 0;font-size:14px;font-style:italic;line-height:1.45;color:rgba(236,220,173,.72)">Robes, ties, scarves, sweaters. The house scarf photo op in Hogsmeade is required. Wear it in Portofino Bay too.</p></div></div>
        </div>
      </div>
    </div>

    <div data-screen-label="S · Shows" style="position:relative;min-height:100%;scroll-snap-align:start;background:linear-gradient(180deg,#171209 0%,#12100b 100%);display:flex;flex-direction:column;justify-content:center;padding:72px 26px 100px">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center;margin-bottom:22px">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.34em;color:var(--huf-honey);font-weight:600;text-indent:.34em">✦ · SHOWS &amp; SPECTACLE · ✦</div>
        <h2 style="margin:12px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:28px;line-height:1.18;color:var(--huf-white)">The moments <em style="font-style:italic;color:var(--huf-yellow)">the parks stage just for the light.</em></h2>
        <div style="margin-top:10px;font-size:14.5px;font-style:italic;line-height:1.5;color:rgba(247,239,217,.72)">You'll be somewhere in the middle of a crowd looking up when it happens. None of these require a ticket. All of them require your attention.</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:16px;align-items:flex-start;border-bottom:1px solid rgba(242,194,48,.18);padding-bottom:14px"><div style="font-family:'Bodoni Moda',serif;font-size:26px;color:var(--huf-honey);line-height:1">01</div><div><div style="font-family:'Bodoni Moda',serif;font-size:18px;font-weight:500;color:var(--huf-cream)">Nighttime Lights <em style="font-style:italic;color:var(--huf-yellow)">at Hogwarts Castle</em></div><div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.24em;color:rgba(236,220,173,.55);font-weight:600;margin:4px 0 6px">ISLANDS OF ADVENTURE · AFTER DARK</div><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(247,239,217,.78)">The castle facade becomes a moving canvas. The Hogwarts houses fly across the towers in impossibly saturated color. It runs several minutes and it hits you square in the chest.</p></div></div>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:16px;align-items:flex-start;border-bottom:1px solid rgba(242,194,48,.18);padding-bottom:14px"><div style="font-family:'Bodoni Moda',serif;font-size:26px;color:var(--huf-honey);line-height:1">02</div><div><div style="font-family:'Bodoni Moda',serif;font-size:18px;font-weight:500;color:var(--huf-cream)">Celestial Park <em style="font-style:italic;color:var(--huf-yellow)">at Dusk</em></div><div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.24em;color:rgba(236,220,173,.55);font-weight:600;margin:4px 0 6px">EPIC UNIVERSE · CENTRAL HUB</div><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(247,239,217,.78)">The illuminated fountains, the astronomy-themed landscaping, the water shows. Grab a cocktail from Oak &amp; Star Tavern and watch the park transition into night mode.</p></div></div>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:16px;align-items:flex-start;border-bottom:1px solid rgba(242,194,48,.18);padding-bottom:14px"><div style="font-family:'Bodoni Moda',serif;font-size:26px;color:var(--huf-honey);line-height:1">03</div><div><div style="font-family:'Bodoni Moda',serif;font-size:18px;font-weight:500;color:var(--huf-cream)">Opera <em style="font-style:italic;color:var(--huf-yellow)">on the Piazza</em></div><div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.24em;color:rgba(236,220,173,.55);font-weight:600;margin:4px 0 6px">LOEWS PORTOFINO BAY · THU–SUN</div><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(247,239,217,.78)">Live opera performances from the second-floor balconies of the harbor buildings, drifting down over the water. Sit at Bar American with a spritz. Time slows all the way down.</p></div></div>
        <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;gap:16px;align-items:flex-start"><div style="font-family:'Bodoni Moda',serif;font-size:26px;color:var(--huf-honey);line-height:1">04</div><div><div style="font-family:'Bodoni Moda',serif;font-size:18px;font-weight:500;color:var(--huf-cream)">The Bourne <em style="font-style:italic;color:var(--huf-yellow)">Stuntacular</em></div><div style="font-family:'Cinzel',serif;font-size:7.5px;letter-spacing:.24em;color:rgba(236,220,173,.55);font-weight:600;margin:4px 0 6px">UNIVERSAL STUDIOS FLORIDA · MULTIPLE TIMES DAILY</div><p style="margin:0;font-family:'EB Garamond',serif;font-size:13.5px;line-height:1.55;color:rgba(247,239,217,.78)">Live stunts, film integration, motorcycle chases across a wraparound screen. A genuine spectacle when you need to sit down for forty minutes.</p></div></div>
      </div>
    </div>

    <div data-screen-label="S · Portofino" style="position:relative;min-height:100%;scroll-snap-align:start;background:radial-gradient(circle at 50% 8%, rgba(224,163,39,.15), transparent 42%),linear-gradient(180deg,#241c11,#1c150c);display:flex;flex-direction:column;justify-content:center;padding:72px 26px 100px">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;margin-bottom:20px">
        <div style="width:74px;height:74px;border-radius:50%;border:1.5px solid rgba(242,194,48,.5);display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(36,32,20,.5)"><div style="font-family:'Bodoni Moda',serif;font-size:30px;font-style:italic;color:var(--huf-yellow);line-height:1">P</div></div>
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.34em;color:var(--huf-honey);font-weight:600;text-indent:.34em">THE ITALIAN INTERLUDE</div>
        <h2 style="margin:0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:29px;line-height:1.15;color:var(--huf-white)">Between spells, <em style="font-style:italic;color:var(--huf-yellow)">a spritz on the piazza.</em></h2>
      </div>
      <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0 0 12px;font-family:'EB Garamond',serif;font-size:15px;line-height:1.6;color:rgba(247,239,217,.85);text-align:center">You are staying at a Loews-reconstructed Italian Riviera village on the edge of Universal — a hotel that thinks it's Portofino, and does the job so well you'll <em>forget the theme parks exist</em> for entire afternoons.</p>
      <p data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;margin:0 0 18px;font-size:16px;font-style:italic;color:var(--huf-wheat);text-align:center">Bay-view suite. Club level access. Complimentary boat to CityWalk. And a spa named Mandara.</p>
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;background:var(--huf-cream);border-radius:12px;padding:20px;color:#1a1408">
        <div style="font-family:'Cinzel',serif;font-size:9px;letter-spacing:.3em;color:var(--huf-gold);font-weight:700;text-align:center;margin-bottom:14px;text-indent:.3em">THE RETREAT MENU</div>
        <div style="display:flex;flex-direction:column;gap:10px;font-family:'EB Garamond',serif;font-size:14px;line-height:1.5;color:#32270f">
          <div><strong style="font-family:'Bodoni Moda',serif;color:var(--huf-brown)">Spa Mandara</strong> · Balinese couples' massage · 80 minutes · rose petals, oud oil, gold leaf</div>
          <div><strong style="font-family:'Bodoni Moda',serif;color:var(--huf-brown)">Villa Pool</strong> · adults-only cabanas, poolside prosecco, an actual siesta</div>
          <div><strong style="font-family:'Bodoni Moda',serif;color:var(--huf-brown)">Club Lounge</strong> · evening hors d'oeuvres and aperitifs · 5–7pm daily</div>
          <div><strong style="font-family:'Bodoni Moda',serif;color:var(--huf-brown)">Bar American</strong> · Aperol spritz on the harbor · sunset only, obviously</div>
          <div><strong style="font-family:'Bodoni Moda',serif;color:var(--huf-brown)">Splendido Pizzeria</strong> · crust-first, wood-fired, casual, perfect after Hagrid's</div>
        </div>
      </div>
    </div>

    <div data-screen-label="S · Rides" style="position:relative;min-height:100%;scroll-snap-align:start;background:#171209;display:flex;flex-direction:column;padding:72px 24px 100px;gap:14px">
      <div data-fade style="opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s ease;text-align:center;margin-bottom:6px">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.34em;color:var(--huf-honey);font-weight:600;text-indent:.34em">⚡ · THE RIDES SHE'LL FALL FOR · ⚡</div>
        <h2 style="margin:12px 0 0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:28px;line-height:1.18;color:var(--huf-white)">The rides that <em style="font-style:italic;color:var(--huf-yellow)">write themselves</em> into memory.</h2>
        <div style="margin-top:10px;font-size:14.5px;font-style:italic;line-height:1.5;color:rgba(247,239,217,.72)">Six that will leave marks on your heart, not your neck. Presented gently, because "thrill" is not really the point.</div>
      </div>
      ${ridesHTML}
    </div>

    <div data-screen-label="S · Love Note" style="position:relative;min-height:100%;scroll-snap-align:start;background:radial-gradient(circle at 50% 20%, rgba(242,194,48,.13), transparent 50%),#171209;display:flex;flex-direction:column;justify-content:center;padding:72px 26px 100px;overflow:hidden">
      ${honeyField(11,217)}
      <div style="position:relative;text-align:center">
        <div style="font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.32em;color:var(--huf-honey);font-weight:600;text-indent:.32em">✦ &nbsp;A NOTE FROM THE ONE WHO LOVES YOU&nbsp; ✦</div>
        ${loveBlock}
      </div>
    </div>

    <div data-screen-label="S · Closing" style="position:relative;min-height:100%;scroll-snap-align:start;overflow:hidden;display:flex;flex-direction:column;background:#12100b">
      <div style="position:absolute;inset:0;overflow:hidden"><img src="${IMG.b}" alt="Castle at dusk" style="width:100%;height:100%;object-fit:cover;opacity:.42;filter:sepia(.4) saturate(1.08) hue-rotate(-10deg) brightness(.8)"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,16,11,.7),rgba(18,16,11,.4) 45%,rgba(18,16,11,.95) 88%)"></div>
      <div style="position:relative;z-index:3;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:70px 32px 110px;text-align:center">
        <div style="font-family:'Cinzel',serif;font-size:11px;letter-spacing:.4em;color:var(--huf-yellow)">✦ ✧ ⚡ ✧ ✦</div>
        <h2 style="margin:0;font-family:'Bodoni Moda',serif;font-weight:500;font-size:27px;line-height:1.45;color:var(--huf-white)">"It does not do<br>to dwell on dreams<br><em style="font-style:italic;color:var(--huf-yellow)">and forget to live —</em><br>unless the dream<br>is finally the plan."</h2>
        <div style="font-family:'Caveat',cursive;font-size:36px;color:var(--huf-wheat);margin-top:6px">Staci</div>
        <div style="font-family:'Cinzel',serif;font-size:8px;letter-spacing:.3em;color:rgba(236,220,173,.5);text-indent:.3em">THE WIZARDING WORLD WEEKEND · MAY 2027 · VOL. I</div>
        <div data-act="nav" data-screen="hub" role="button" data-hover="border-color:rgba(242,194,48,.9);box-shadow:0 0 24px rgba(242,194,48,.25)" data-active="transform:scale(.97)" style="margin-top:14px;cursor:pointer;font-family:'Cinzel',serif;font-size:10px;letter-spacing:.3em;font-weight:600;color:var(--huf-wheat);border:1px solid rgba(242,194,48,.5);border-radius:999px;padding:13px 24px 13px calc(24px + .3em);background:rgba(18,16,11,.4);transition:border-color .3s ease, box-shadow .3s ease">⟵ &nbsp;BACK TO THE CASTLE</div>
      </div>
    </div>

  </div>
  ${sceneModal}
</div>`;
}

/* ---------- bottom bar ---------- */
function barHTML(){
  if(state.screen==='splash') return '';
  var accents = { hub:'#e6c97f', quincy:'#1f9e57', staci:'#f2c230', agenda:'#c9a55a', trackers:'#c9a55a' };
  var items = [['hub','CASTLE'],['quincy','QUINCY'],['staci','STACI'],['agenda','AGENDA'],['trackers','TRACKERS']].map(function(pair){
    var id=pair[0], label=pair[1], active=state.screen===id;
    var col = active ? accents[id] : 'rgba(237,224,196,.48)';
    var dot = active ? accents[id] : 'transparent';
    return '<div data-act="nav" data-screen="'+id+'" role="button" style="cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:12px 8px;min-width:56px;min-height:48px">'
      +'<div style="width:4px;height:4px;border-radius:50%;background:'+dot+';transition:background .3s ease"></div>'
      +'<div style="font-family:\'Cinzel\',serif;font-size:8.5px;letter-spacing:.16em;font-weight:600;color:'+col+';transition:color .3s ease">'+label+'</div>'
    +'</div>';
  }).join('');
  return '<div style="position:absolute;left:0;right:0;bottom:0;z-index:40;display:flex;justify-content:space-around;align-items:center;height:60px;padding:0 6px calc(6px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(19,21,24,.72),rgba(8,9,11,.97));backdrop-filter:blur(12px);border-top:1px solid rgba(201,165,90,.22)">'+items+'</div>';
}

/* ---------- engine ---------- */
function screenHTML(){
  switch(state.screen){
    case 'splash': return splashHTML();
    case 'hub': return hubHTML();
    case 'quincy': return quincyHTML();
    case 'staci': return staciHTML();
    case 'agenda': return agendaHTML();
    case 'trackers': return trackersHTML();
    default: return splashHTML();
  }
}
var wingIO=null, rafPending=false;
function reveal(n){ n.style.opacity='1'; n.style.transform='translateY(0)'; }
function onWingScroll(){
  if(rafPending) return; rafPending=true;
  requestAnimationFrame(function(){
    rafPending=false;
    var root=document.querySelector('[data-scrollkey="wing"]'); if(!root||rm()) return;
    var rr=root.getBoundingClientRect();
    root.querySelectorAll('[data-plx]').forEach(function(img){
      var r=img.parentElement.getBoundingClientRect();
      img.style.transform='translateY('+(-(r.top-rr.top)*0.05).toFixed(1)+'px)';
    });
    var H=rr.height||1;
    Array.prototype.forEach.call(root.children, function(p){
      var r=p.getBoundingClientRect();
      var prog=(r.top-rr.top)/H;
      if(Math.abs(prog)>1.3){ p.style.opacity=''; p.style.transform=''; return; }
      p.style.opacity=String(1-Math.min(0.38,Math.abs(prog)*0.42));
      p.style.transform='translateY('+(prog*16).toFixed(1)+'px)';
    });
  });
}
function wingSetup(){
  var root=document.querySelector('[data-scrollkey="wing"]'); if(!root) return;
  var fades=root.querySelectorAll('[data-fade]');
  if(typeof IntersectionObserver==='undefined'){ fades.forEach(reveal); }
  else{
    if(wingIO){ wingIO.disconnect(); }
    wingIO=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ reveal(en.target); wingIO.unobserve(en.target); } }); }, { root: root, threshold:0.08, rootMargin:'0px 0px -6% 0px' });
    fades.forEach(function(n){ wingIO.observe(n); });
  }
  root.onscroll=onWingScroll;
  if(!rm()) requestAnimationFrame(onWingScroll);
}
var _vseq=-1;
function syncVeil(){
  var v=document.getElementById('veil');
  if(state.veilSeq!==_vseq){ _vseq=state.veilSeq; v.innerHTML = state.veilSeq ? veilInner(state.veilKind) : ''; }
  v.style.opacity = state.veilOn ? '1' : '0';
}
function render(){
  var host=document.getElementById('screen');
  var saved={};
  document.querySelectorAll('[data-scrollkey]').forEach(function(el){ saved[el.getAttribute('data-scrollkey')]=el.scrollTop; });
  host.innerHTML = screenHTML() + barHTML();
  document.querySelectorAll('[data-scrollkey]').forEach(function(el){ var k=el.getAttribute('data-scrollkey'); if(saved[k]!=null) el.scrollTop=saved[k]; });
  if(state.screen==='quincy'||state.screen==='staci') wingSetup();
  else if(wingIO){ wingIO.disconnect(); wingIO=null; }
  syncVeil();
}

var v1,v2,hatT;
function go(screen, kind){
  if(state.screen===screen) return;
  clearTimeout(v1); clearTimeout(v2);
  function reset(){ state.screen=screen; state.scene=null; state.loveOpen=false; state.hat='sealed'; }
  if(rm() || !kind){ reset(); state.veilOn=false; render(); return; }
  state.veilKind=kind; state.veilOn=true; state.veilSeq++; render();
  v1=setTimeout(function(){ reset(); render(); }, 280);
  v2=setTimeout(function(){ state.veilOn=false; render(); }, 560);
}
function toggle(g,i){
  state.trk[g][i] = state.trk[g][i] ? 0 : 1;
  if(state.trk[g][i]) chime();
  try{ localStorage.setItem(KEY, JSON.stringify(state.trk)); }catch(e){}
  render();
}
function spark(e){
  if(rm()) return;
  var root=document.getElementById('app'), r=root.getBoundingClientRect();
  var colors={ quincy:'#1f9e57', staci:'#f2c230' };
  var sp=document.createElement('div');
  sp.style.cssText='position:absolute;z-index:80;pointer-events:none;width:26px;height:26px;border-radius:50%;left:'+(e.clientX-r.left)+'px;top:'+(e.clientY-r.top)+'px;background:radial-gradient(circle,'+(colors[state.screen]||'#e6c97f')+',transparent 70%);animation:sparkPop .45s ease both';
  root.appendChild(sp);
  setTimeout(function(){ sp.remove(); }, 500);
}

/* ---------- input (delegated on #app) ---------- */
function bindInput(){
  var app=document.getElementById('app');
  app.addEventListener('click', function(e){
    spark(e);
    var t=e.target.closest('[data-act]'); if(!t) return;
    var a=t.getAttribute('data-act');
    if(a==='nav'){ var sc=t.getAttribute('data-screen'); go(sc, sc); }
    else if(a==='agday'){ state.agDay=+t.getAttribute('data-i'); state.agBlock='M'; render(); }
    else if(a==='agblock'){ var k=t.getAttribute('data-k'); state.agBlock = state.agBlock===k ? null : k; render(); }
    else if(a==='scene'){ state.scene=+t.getAttribute('data-i'); render(); }
    else if(a==='closescene'){ state.scene=null; render(); }
    else if(a==='openlove'){ state.loveOpen=true; render(); }
    else if(a==='askhat'){ state.hat='thinking'; render(); clearTimeout(hatT); hatT=setTimeout(function(){ state.hat='open'; render(); }, 1400); }
    else if(a==='toggle'){ toggle(t.getAttribute('data-grp'), +t.getAttribute('data-i')); }
  });
  // press feedback (data-active)
  var pressedEl=null, pressedCss='';
  app.addEventListener('pointerdown', function(e){
    var t=e.target.closest('[data-active]'); if(!t) return;
    pressedEl=t; pressedCss=t.style.cssText;
    t.style.cssText = pressedCss + ';' + t.getAttribute('data-active');
  }, {passive:true});
  function release(){ if(pressedEl){ pressedEl.style.cssText=pressedCss; pressedEl=null; } }
  ['pointerup','pointercancel','pointerleave','pointerout'].forEach(function(ev){ app.addEventListener(ev, release, {passive:true}); });
  // hover (mouse only)
  app.addEventListener('pointerover', function(e){
    if(e.pointerType!=='mouse') return;
    var t=e.target.closest('[data-hover]'); if(!t || t.__hprev!=null) return;
    t.__hprev=t.style.cssText; t.style.cssText=t.__hprev+';'+t.getAttribute('data-hover');
  });
  app.addEventListener('pointerout', function(e){
    if(e.pointerType!=='mouse') return;
    var t=e.target.closest('[data-hover]'); if(!t || t.__hprev==null) return;
    t.style.cssText=t.__hprev; t.__hprev=null;
  });
}

/* ---------- init ---------- */
function init(){
  try{ var v=JSON.parse(localStorage.getItem(KEY)); if(v && v.bb && v.worlds && v.spells && v.eggs) state.trk=v; }catch(e){}
  // deep-link: #hub / #quincy / #staci / #agenda / #trackers opens straight to a screen
  var hs=(location.hash||'').replace('#','');
  if(['hub','quincy','staci','agenda','trackers'].indexOf(hs)>=0) state.screen=hs;
  bindInput();
  render();
  setInterval(function(){
    if(!state.veilOn && (state.screen==='hub' || state.screen==='trackers')) render();
  }, 60000);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
else init();
