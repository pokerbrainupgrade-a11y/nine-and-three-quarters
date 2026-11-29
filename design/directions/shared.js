/* Shared mockup content + original crest art for the three Phase 1 directions. */
var DAYS = [
  { n: 'I', name: 'Arrival', place: 'Portofino Bay & the harbour' },
  { n: 'II', name: 'Hogsmeade', place: 'Islands of Adventure' },
  { n: 'III', name: 'Diagon Alley', place: 'Universal Studios Florida' },
  { n: 'IV', name: 'Ministry of Magic', place: 'Epic Universe' },
  { n: 'V', name: 'Farewell', place: 'One last Butterbeer' }
];
var STOPS = [
  { t: '7:15', ap: 'AM', title: 'Hagrid’s Magical Creatures', note: 'Rope drop. Rider Switch: one rides, one keeps the baby, then swap without re-queuing.', tag: 'Rider Switch', done: true },
  { t: '8:30', ap: 'AM', title: 'Forbidden Journey', note: 'Walk the full castle queue once: portraits, greenhouses, the headmaster’s office.', tag: 'Rider Switch', done: true },
  { t: '10:00', ap: 'AM', title: 'Ollivanders wand ceremony', note: 'The wand chooses the wizard. Stand near the front so the baby can see the lights.', tag: 'Signature', now: true },
  { t: '12:00', ap: 'PM', title: 'Three Broomsticks', note: 'The Great Feast platter. Frozen Butterbeer first.', tag: 'Lunch' },
  { t: '1:30', ap: 'PM', title: 'Nap & pool reset', note: 'Water taxi back to the hotel. Everyone naps.', tag: 'Baby' },
  { t: 'Dusk', ap: '', title: 'The castle after dark', note: 'Projection show on the castle face. Watch it twice.', tag: 'Check before trip' }
];

var SHIELD = 'M8 6 H92 V56 C92 88 68 104 50 114 C32 104 8 88 8 56 Z';
/* Original heraldic crests drawn for this app (house colours + beasts, not studio artwork). */
function crest(house, size, o) {
  o = o || {};
  var id = 'c' + house + Math.random().toString(36).slice(2, 7);
  var rim = o.rim || '#c9973f';
  var inner = '';
  if (house === 'sly') {
    inner = '<path d="' + SHIELD + '" fill="#1a472a"/>'
      + '<path d="' + SHIELD + '" fill="url(#g' + id + ')" opacity=".55"/>'
      // serpent: coiled S-body with a diamond head and forked tongue
      + '<path d="M66 30 C44 22 30 38 46 48 C62 58 70 70 54 82 C46 88 36 86 32 80" fill="none" stroke="#c7ced8" stroke-width="7" stroke-linecap="round"/>'
      + '<path d="M66 30 C44 22 30 38 46 48 C62 58 70 70 54 82 C46 88 36 86 32 80" fill="none" stroke="#e9edf2" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 5" opacity=".7"/>'
      + '<path d="M60 24 L74 27 L76 33 L63 36 Z" fill="#c7ced8"/>'
      + '<circle cx="70" cy="29.5" r="1.4" fill="#0b2c1a"/>'
      + '<path d="M76 30 L82 28 M76 30 L82 33" stroke="#9e1b24" stroke-width="1.3" stroke-linecap="round"/>';
  } else if (house === 'huf') {
    inner = '<path d="' + SHIELD + '" fill="#ecb939"/>'
      + '<path d="M50 6 V114" stroke="#1c1917" stroke-width="0" />'
      + '<path d="' + SHIELD + '" fill="url(#g' + id + ')" opacity=".45"/>'
      // badger head
      + '<ellipse cx="50" cy="62" rx="22" ry="20" fill="#f7efd9"/>'
      + '<circle cx="33" cy="46" r="6.5" fill="#f7efd9"/><circle cx="67" cy="46" r="6.5" fill="#f7efd9"/>'
      + '<circle cx="33" cy="46" r="3" fill="#1c1917"/><circle cx="67" cy="46" r="3" fill="#1c1917"/>'
      + '<rect x="35" y="42" width="9" height="34" rx="4.5" fill="#1c1917" transform="rotate(-10 39 59)"/>'
      + '<rect x="56" y="42" width="9" height="34" rx="4.5" fill="#1c1917" transform="rotate(10 61 59)"/>'
      + '<ellipse cx="50" cy="77" rx="5.5" ry="4" fill="#1c1917"/>';
  } else { // baby: quartered four-house field, not yet sorted
    inner = '<clipPath id="k' + id + '"><path d="' + SHIELD + '"/></clipPath>'
      + '<g clip-path="url(#k' + id + ')">'
      + '<rect x="0" y="0" width="50" height="60" fill="#7f1d1d"/><rect x="50" y="0" width="50" height="60" fill="#1a472a"/>'
      + '<rect x="0" y="60" width="50" height="60" fill="#d9a62e"/><rect x="50" y="60" width="50" height="60" fill="#1f2f5c"/>'
      + '<path d="' + SHIELD + '" fill="url(#g' + id + ')" opacity=".5"/></g>'
      + '<path d="M8 60 H92 M50 6 V114" stroke="' + rim + '" stroke-width="3"/>'
      + '<circle cx="50" cy="60" r="17" fill="#f4ecd8" stroke="' + rim + '" stroke-width="3"/>'
      + '<text x="50" y="69" text-anchor="middle" font-family="' + (o.font || 'serif') + '" font-size="26" fill="#2b1e15">?</text>';
  }
  return '<svg viewBox="0 0 100 120" width="' + size + '" height="' + Math.round(size * 1.2) + '" aria-hidden="true">'
    + '<defs><radialGradient id="g' + id + '" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>'
    + inner
    + '<path d="' + SHIELD + '" fill="none" stroke="' + rim + '" stroke-width="4"/>'
    + '<path d="' + SHIELD + '" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1" transform="translate(50 60) scale(.9) translate(-50 -60)"/>'
    + '</svg>';
}
var WINGS = [
  { h: 'sly', who: 'Quincy', house: 'Slytherin' },
  { h: 'huf', who: 'Staci', house: 'Hufflepuff' },
  { h: 'baby', who: 'Baby', house: 'Not yet sorted' }
];
function show() {
  var s = (location.hash || '#home').slice(1);
  document.querySelectorAll('[data-screen]').forEach(function (el) { el.hidden = el.getAttribute('data-screen') !== s; });
}
window.addEventListener('hashchange', show);
