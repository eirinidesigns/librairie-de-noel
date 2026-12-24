/* =========================================================
   Librairie de Noël · script.js
   1. Settings         6. Tear-off calendar
   2. Scene data       7. The bookseller's note
   3. Day schedule     8. Wall sconces
   4. Which day?       9. Panorama on phones
   5. Interface       10. Snow, steamy window, side table, bookmarks
                      11. Start
   ========================================================= */

/* ---------- 1. Settings ---------- */

const START = { year: 2026, month: 12, day: 5 };   // Day 1 = 5 December 2026 (local time)
const TOTAL_DAYS = 21;                             // 5 → 25 December

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 2. Scene data (from assets/layers.json + layers-update.json) ----------
   All values are % of the scene: x = left, y = top, w = width, h = height.
   The ORDER of LAYERS is the stacking order: first = furthest back. */

const SCENE = { width: 5152, height: 2876 };       // the room picture in pixels (2× since v21; same ratio)
const WINDOW_GLASS = { x: 38.82, y: 7.3, w: 23.29, h: 61.89 };

// Lamps that are lit from Day 1. size = width of the glow in % of the scene.
// The two wall sconces can be switched off (see section 8).
const GLOWS = [
  { name: 'left wall sconce',    sconce: 'left',  x: 36.34, y: 41.45, size: 10, speed: 7.5, delay: 0 },
  { name: 'right wall sconce',   sconce: 'right', x: 64.56, y: 41.45, size: 10, speed: 8,   delay: -3 },
  { name: 'left shelf lamp',     x: 22.2,  y: 50.4,  size: 8,  speed: 6.5, delay: -1.5 },
  { name: 'right shelf lamp',    x: 79.66, y: 50.4,  size: 8,  speed: 7,   delay: -4.5 },
  { name: 'street lamp outside', x: 59.67, y: 51.6,  size: 5,  speed: 9,   delay: -2 },
];

// The sconces in their "off" state: pictures that fade in over the lit ones
const SCONCES = {
  left:  { x: 36.34, y: 41.45, off: { x: 29.736, y: 29.903, w: 13.199, h: 23.644 } },
  right: { x: 64.56, y: 41.45, off: { x: 57.958, y: 29.903, w: 13.199, h: 23.644 } },
};

const LAYERS = {
  // From the back to the front: the fairy lights (unlit bulbs under the lit ones), the ladder,
  // the reading corner, its side table, the blown-out candle, then the armchair's velvets.
  // v = a version number, bumped when the picture is replaced (so browsers fetch the new one)
  'lights-left-off':  { x: 0,      y: 4.172,  w: 31.056, h: 30.598, v: 21, alt: '' },
  'lights-right-off': { x: 72.205, y: 15.299, w: 27.795, h: 19.471, v: 21, alt: '' },
  // The lit bulbs, in three groups per side that twinkle on their own (see 10e)
  'lights-left-a':    { x: 0,      y: 4.172,  w: 31.056, h: 30.598, v: 21, alt: 'Fairy lights along the top shelves on the left.' },
  'lights-left-b':    { x: 0,      y: 4.172,  w: 31.056, h: 30.598, v: 21, alt: '' },
  'lights-left-c':    { x: 0,      y: 4.172,  w: 31.056, h: 30.598, v: 21, alt: '' },
  'lights-right-a':   { x: 72.205, y: 15.299, w: 27.795, h: 19.471, v: 21, alt: 'Fairy lights along the top shelves on the right.' },
  'lights-right-b':   { x: 72.205, y: 15.299, w: 27.795, h: 19.471, v: 21, alt: '' },
  'lights-right-c':   { x: 72.205, y: 15.299, w: 27.795, h: 19.471, v: 21, alt: '' },
  'ladder-static':    { x: 83.307, y: 17.038, w: 12.267, h: 76.565, v: 21, alt: 'A wooden library ladder leaning on the shelves.' },
  // The reading corner holds the rug, armchair, books, and the side table with
  // the reading lamp, the cup of hot chocolate and the candle (all in one picture)
  corner:      { x: 24.689, y: 57.789, w: 67.857, h: 42.211, v: 21, alt: 'A reading corner: a green velvet armchair on a faded purple rug, a pile of books, and a lit lamp on a small round table.',
                  glow: { x: 81.4, y: 62, size: 11 } },
  // The side table again, cut out whole (all its legs and the book shelf underneath), over the corner
  'side-table': { x: 75.311, y: 75.243, w: 11.297, h: 24.131, v: 21, alt: '' },
  // The candle blown out: hidden until someone blows (see 10c)
  'candle-off': { x: 81.366, y: 68.150, w: 3.727,  h: 8.206,  v: 21, alt: '' },
  // The armchair in four other velvets, laid exactly over the green one, hidden until chosen (see 10f)
  'armchair-bordeaux': { x: 57.531, y: 58.136, w: 19.488, h: 33.102, v: 21, alt: '' },
  'armchair-midnight': { x: 57.531, y: 58.136, w: 19.488, h: 33.102, v: 21, alt: '' },
  'armchair-mustard':  { x: 57.531, y: 58.136, w: 19.488, h: 33.102, v: 21, alt: '' },
  'armchair-plum':     { x: 57.531, y: 58.136, w: 19.488, h: 33.102, v: 21, alt: '' },
  // The reader (day 21), over any velvet, and her book and hands again on top: a page turns between them (10y)
  reader:        { x: 59.491, y: 51.912, w: 16.440, h: 36.231, v: 1, alt: 'A young woman in glasses and a warm jumper, curled up in the armchair under a blanket, reading.' },
  'reader-book': { x: 62.345, y: 63.804, w: 6.347, h: 7.510, v: 1, alt: '' },
  // The flashlight (day 13), lying on the book stack left of the armchair (see 10s)
  flashlight:   { x: 53.668, y: 74.374, w: 4.775, h: 4.103, v: 24, alt: 'A small flashlight lying on the books by the armchair.' },
  recordplayer: { x: 1.592,  y: 55.981, w: 19.682, h: 44.159, v: 21, alt: 'An old record player with its lid open, on a wooden cabinet.' },
  // The tree (day 9), in front of the record player: the fir with its bulbs unlit, then three
  // groups of lit bulbs (hidden until the star is on top, see 10n), then the parcels underneath
  'tree-base':   { x: 19.546, y: 23.331, w: 26.320, h: 73.853, v: 22, alt: 'A tall fir Christmas tree with glass baubles and strings of small bulbs.' },
  'tree-glow-a': { x: 19.546, y: 23.331, w: 26.320, h: 73.853, v: 22, alt: '' },
  'tree-glow-b': { x: 19.546, y: 23.331, w: 26.320, h: 73.853, v: 22, alt: '' },
  'tree-glow-c': { x: 19.546, y: 23.331, w: 26.320, h: 73.853, v: 22, alt: '' },
  gifts:         { x: 20.439, y: 79.312, w: 25.427, h: 18.011, v: 22, alt: 'Parcels wrapped in brown paper and string under the tree.' },
  // The Christmas cracker (day 14), on the tall parcel right of the tree (see 10t)
  cracker:       { x: 38.141, y: 77.225, w: 8.385, h: 5.772, v: 25, alt: 'A Christmas cracker lying on a parcel.' },
  // The telephone (day 12) in two parts: the base, and the receiver that lifts off it (see 10q)
  'phone-base':     { x: 13.470, y: 61.474, w: 7.065, h: 11.057, v: 23, alt: 'A brass and wood rotary telephone.' },
  'phone-receiver': { x: 13.956, y: 61.439, w: 6.561, h: 1.808,  v: 23, alt: '' },
  cat:          { x: 45.846, y: 64.534, w: 8.463,  h: 7.371,  v: 21, alt: 'A ginger cat asleep on a cushion on the windowsill.' },
  // The two poinsettias stand in front of the cat (each one moves on its own, see 10l)
  'poinsettia-left':  { x: 43.168, y: 58.484, w: 5.512, h: 10.640, v: 21, alt: 'A red poinsettia in a pot on the windowsill.' },
  'poinsettia-right': { x: 53.416, y: 55.424, w: 8.463, h: 13.700, v: 21, alt: 'A second red poinsettia on the windowsill.' },
  // The garland over the arch: the pine with unlit bulbs, then three groups of lit bulbs
  'garland-base':   { x: 34.394, y: 1.182, w: 31.910, h: 27.816, v: 21, alt: 'A pine garland with small lights over the arched window.' },
  'garland-glow-a': { x: 34.394, y: 1.182, w: 31.910, h: 27.816, v: 21, alt: '' },
  'garland-glow-b': { x: 34.394, y: 1.182, w: 31.910, h: 27.816, v: 21, alt: '' },
  'garland-glow-c': { x: 34.394, y: 1.182, w: 31.910, h: 27.816, v: 21, alt: '' },
};


/* ---------- 3. Day schedule ----------
   One entry per day. To add a new day later, you only edit its entry here.
   - layer:  name of the object that appears (a key of LAYERS), or null
   - also:   more layers that come with it, without the "arrive" glow
   - interaction: something that becomes touchable from that day on
   - title / text: what the note says (the note is the only thing that
                   introduces today's new thing: there's no circle or label) */

const DAYS = [
  { day: 1,  layer: null,               // the snow itself is the new thing
    title: 'The snow has started',
    text: 'Over the rooftops of Paris the first flakes are drifting past the window. The shop is still empty, but every evening until Christmas something new will find its way inside.' },
  { day: 2,  layer: 'corner', with: ['side-table'],   // with: layers that arrive together with it
    title: 'A reading corner',
    text: 'A worn rug, a deep green armchair, a lamp on a little round table and a pile of books nobody has shelved yet. Every bookshop needs one seat that makes you stay.' },
  { day: 3,  layer: null, also: ['lights-left-off', 'lights-right-off', 'lights-left-a', 'lights-left-b', 'lights-left-c', 'lights-right-a', 'lights-right-b', 'lights-right-c', 'ladder-static'],   // also: layers that arrive quietly
    title: 'Fairy lights',
    text: 'Fairy lights along the top shelves tonight. Touch a bulb to switch them off, and again to switch them back on.' },
  { day: 4,  layer: null, interaction: 'candle',
    also: ['candle-off', 'armchair-bordeaux', 'armchair-midnight', 'armchair-mustard', 'armchair-plum'],
    title: 'A candle to wish on',
    text: 'Blow out the candle and make a wish. Then fold it into the paper plane on the windowsill and send it off over Paris. Oh, and the upholsterer left a few velvet swatches tucked in the armchair.' },
  { day: 5,  layer: null, interaction: 'tonights-read',
    title: 'Tonight’s read',
    text: 'The stack of books by the armchair always knows what you should read tonight. Just ask it.' },
  { day: 6,  layer: 'cat',
    title: 'The shop cat',
    text: 'The shop cat has claimed the windowsill, and the cushion with it. Be gentle: she likes a pet or three.' },
  { day: 7,  layer: 'recordplayer', with: ['poinsettia-left', 'poinsettia-right'], interaction: 'record-player',
    title: 'A song and a star',
    text: 'The old record player in the corner works again. Drop the needle and let it play. And two étoiles de Noël have arrived for the windowsill.' },
  { day: 8,  layer: 'garland-base', with: ['garland-glow-a', 'garland-glow-b', 'garland-glow-c'], interaction: 'globe',
    title: 'Around the world',
    text: 'Give the old globe on the shelf a spin and see where Christmas takes you tonight. And a pine garland now hangs over the window.' },
  { day: 9,  layer: 'tree-base', with: ['gifts'], also: ['tree-glow-a', 'tree-glow-b', 'tree-glow-c'], interaction: 'tree-star',
    title: 'The tree',
    text: 'The tree arrived this morning, a real fir nearly up to the top shelves. It only needs its star: it’s lying on the floor, waiting for you. And no peeking at the presents.' },
  { day: 10, layer: null, interaction: 'ornaments',
    title: 'Make it yours',
    text: 'The presents under the tree aren’t for sale, they’re for decorating. Open one and make an ornament for the tree. Or ten.' },
  { day: 11, layer: null, interaction: 'reading-receipt',
    title: 'Your reading receipt',
    text: 'Before the year closes its covers, let the till print your reading year. Keep the receipt, they say it’s good luck.' },
  { day: 12, layer: 'phone-base', with: ['phone-receiver'], interaction: 'now-showing',
    title: 'An old telephone',
    text: 'A telephone appeared by the records. It isn’t ringing yet. Keep an ear out. Under the side table, five old cinema tickets. Each film began as a book. Guess which.' },

  { day: 13, layer: 'flashlight', interaction: 'lights-out',
    title: 'Lights out',
    text: 'The lights in this old shop flicker on winter nights. If they ever go out, the flashlight is on the books by the armchair. And the bookseller’s little lockbox has been locked for years…' },

  { day: 14, layer: 'cracker', interaction: 'cracker',
    title: 'A Christmas cracker',
    text: 'Someone left a Christmas cracker on the parcels. In Britain you pull one with a friend at the table: a bang, a paper crown, a terrible joke, and a little fortune for the new year.' },

  // teaser: what the day before says about it ("Tomorrow: …"), when its title shouldn't give it away
  { day: 15, layer: null, interaction: 'send-gift',
    title: 'Send a gift',
    text: 'Tonight the bookseller is wrapping presents. Pick a book, write a letter, and send it to someone you love. It will be waiting under their tree.' },
  { day: 16, layer: null, interaction: 'spine-poetry', teaser: 'a poem hidden in the shelves',
    title: 'Book spine poetry',
    text: 'A bookseller’s game for slow Sundays: stack a few books so their spines read like a poem. Every stack tells a different story.' },
  { day: 17, layer: null, interaction: 'santa-letter', teaser: 'something new in the shop',
    title: 'Letter to Santa',
    text: 'The longest night of the year. The old typewriter is out, and there’s a post box on the corner that only takes one kind of letter.' },
  { day: 18, layer: null, interaction: 'three-cards', teaser: 'one more surprise in the shop',
    title: 'Three cards for 2027',
    text: 'The bookseller keeps an old deck in the drawer. Three cards: the book that will find you, where you’ll read it, and who you’ll meet in its pages.' },
  { day: 19, layer: null, interaction: 'carol-line', teaser: 'a little more magic before Christmas',
    title: 'The carol line',
    text: 'The telephone works again! The operator says there’s a carol line tonight: lift the receiver and dial a number.' },
  { day: 20, layer: null, interaction: 'santa-calls', teaser: 'Christmas Eve in the shop',
    title: 'Santa calls',
    text: 'Christmas Eve. If the telephone rings tonight, answer it: they say someone calls this shop every year, from very far north.' },
  { day: 21, layer: 'reader', with: ['reader-book'], interaction: 'reader', teaser: 'Christmas Day in the shop',
    title: 'Someone is reading in the armchair',
    text: 'Merry Christmas. Twenty-one nights, and the shop is full of your little traces. Someone is finally reading in the armchair. Take your time; the lights stay on.' },
];


/* ---------- 4. Which day is it? ---------- */

function getCurrentDay() {
  // 1) A ?day=N in the address wins (handy for previewing)
  const param = new URLSearchParams(window.location.search).get('day');
  const asked = parseInt(param, 10);
  if (!Number.isNaN(asked)) {
    return { day: clamp(asked, 1, TOTAL_DAYS), isPreview: true, after: asked > TOTAL_DAYS };
  }

  // 2) Otherwise count calendar days since 5 December, in the visitor's own time zone.
  //    We compare dates with Date.UTC so clock changes (DST) can't shift the count.
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const start = Date.UTC(START.year, START.month - 1, START.day);
  const daysSinceStart = Math.floor((today - start) / 86400000);

  // Before 5 Dec → day 1. After 25 Dec → day 21, and "after": the shop stays open as it was that day.
  return { day: clamp(daysSinceStart + 1, 1, TOTAL_DAYS), isPreview: false, after: daysSinceStart + 1 > TOTAL_DAYS };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// The calendar date that belongs to day N (day 1 = 5 Dec)
function dateOfDay(n) {
  return new Date(START.year, START.month - 1, START.day + n - 1);
}

// "Saturday 5 December"
function formatDate(date) {
  return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

// The note's date: "5 December"
function formatShortDate(date) {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}


/* ---------- 5. Build the scene and the interface ---------- */

// Helper: put an element at a % position inside the scene
function placeInScene(el, box) {
  el.style.left = box.x + '%';
  el.style.top = box.y + '%';
  if (box.w !== undefined) el.style.width = box.w + '%';
  if (box.h !== undefined) el.style.height = box.h + '%';
}

function buildLayers(currentDay, after) {
  const container = document.getElementById('layers');

  // Which objects are in the room today? Every layer from day 1 up to today.
  const visible = DAYS
    .filter(entry => entry.day <= currentDay)
    .flatMap(entry => [entry.layer, ...(entry.with || []), ...(entry.also || [])])
    .filter(Boolean);
  const today = DAYS[currentDay - 1];
  const arriving = after ? [] : [today.layer, ...(today.with || [])];

  // Walk LAYERS in stacking order, so the corner always sits in front of the fairy lights, etc.
  Object.entries(LAYERS).forEach(([name, layer]) => {
    if (!visible.includes(name)) return;

    const img = document.createElement('img');
    img.className = 'layer';
    img.src = `assets/objects/${name}.webp${layer.v ? `?v=${layer.v}` : ''}`;   // v = bumped when a picture is replaced
    img.alt = layer.alt;
    img.decoding = 'async';
    img.id = `layer-${name}`;
    placeInScene(img, layer);
    if (arriving.includes(name)) img.classList.add('is-new');
    container.appendChild(img);

    // Some objects bring their own light (the reading lamp)
    if (layer.glow) addGlow({ ...layer.glow, speed: 6, delay: -2 });
  });
}

// A glow is two boxes: .light (position, blending, on/off, hover)
// and .glow inside it (the slow breathing). Splitting them means the
// breathing animation never fights the on/off fade.
function addGlow(glow) {
  const light = document.createElement('div');
  light.className = 'light';
  light.style.left = glow.x + '%';
  light.style.top = glow.y + '%';
  light.style.setProperty('--size', glow.size + '%');

  const inner = document.createElement('div');
  inner.className = 'glow';
  inner.style.setProperty('--speed', glow.speed + 's');
  inner.style.setProperty('--delay', glow.delay + 's');

  light.appendChild(inner);
  document.getElementById('glows').appendChild(light);
  return light;
}

function buildInterface(currentDay, isPreview) {
  document.getElementById('dayNum').textContent = currentDay;
  document.getElementById('dayTotal').textContent = TOTAL_DAYS;
  document.getElementById('previewTag').hidden = !isPreview;
  document.title = `Day ${currentDay} · Librairie de Noël`;
}


/* ---------- 6. The tear-off day calendar ----------
   A little paper pad: one sheet per day. The pad gets thinner as December
   passes, and on a new day yesterday's sheet tears off and falls.        */

const TORN_KEY = 'librairie-de-noel:last-sheet';   // the last day whose sheet was shown

// Fill one sheet with a day: "Saturday / 5 / December"
function fillSheet(sheet, day) {
  const date = dateOfDay(day);
  sheet.querySelector('.sheet__weekday').textContent =
    date.toLocaleDateString('en-GB', { weekday: 'long' });
  sheet.querySelector('.sheet__day').textContent = date.getDate();
  sheet.querySelector('.sheet__month').textContent =
    date.toLocaleDateString('en-GB', { month: 'long' });
}

function buildCalendar(currentDay, after) {
  const pad = document.getElementById('pad');
  const today = document.getElementById('sheetToday');
  const torn = document.getElementById('sheetTorn');
  const nights = TOTAL_DAYS - currentDay;

  fillSheet(today, currentDay);

  // Sheets left underneath: 3 → 2 → 1 → 0, so the pad visibly thins out
  pad.dataset.under = nights >= 14 ? 3 : nights >= 7 ? 2 : nights >= 1 ? 1 : 0;

  // Handwritten countdown next to the pad
  document.getElementById('countdown').textContent =
    after ? 'merry Christmas ✦' :
    nights === 0 ? 'Merry Christmas' :
    nights === 1 ? '1 more night…' :
    `${nights} more nights…`;

  // One full sentence for screen readers (the pad itself is aria-hidden)
  document.getElementById('dateText').textContent =
    `${formatDate(dateOfDay(currentDay))}, day ${currentDay} of ${TOTAL_DAYS}, ` +
    (nights === 0 ? 'Christmas Day' : `${nights} night${nights === 1 ? '' : 's'} until Christmas`);

  // Tear yesterday's sheet off — only when the day has moved forward since the last visit.
  // (A ?day= preview counts too, but only if it's a later day than the one you saw last.)
  let lastShown = null;
  try { lastShown = parseInt(localStorage.getItem(TORN_KEY), 10); } catch { /* ignore */ }
  try { localStorage.setItem(TORN_KEY, String(currentDay)); } catch { /* ignore */ }

  if (!reduceMotion && Number.isInteger(lastShown) && lastShown < currentDay) {
    fillSheet(torn, currentDay - 1);
    torn.hidden = false;
    torn.classList.add('is-tearing');     // the CSS animation starts after the intro
    torn.addEventListener('animationend', () => { torn.hidden = true; }, { once: true });
  }
}


/* ---------- 7. The bookseller's note ----------
   The note is on screen by itself and is the only thing that introduces
   today's new thing. "close" folds it into a small paper tab; the tab opens
   it again. The folded state is kept per day. */

const FOLDED_KEY = 'librairie-de-noel:folded';      // days whose note was folded away

function setupNote(currentDay, after) {
  const entry = DAYS[currentDay - 1];
  const note = document.getElementById('note');
  const tab = document.getElementById('noteTab');
  const close = document.getElementById('noteClose');

  // Fill the note: handwritten date + title, then the printed text
  document.getElementById('noteDate').textContent = formatShortDate(dateOfDay(currentDay));
  document.getElementById('noteTitle').textContent = after ? 'the shop stays open ✦' : withFullStop(entry.title);
  document.getElementById('noteText').textContent = entry.text;
  const next = DAYS[currentDay];   // tomorrow's entry (undefined on the last day)
  // From day 2, a whispered hint about the bookmarks at the end of the note
  document.getElementById('notePsst').hidden = currentDay < 2;
  document.getElementById('noteNext').textContent = next
    ? `Tomorrow: ${next.teaser || lowerFirst(next.title)}.`
    : '';

  // byHand = the visitor folded it. Only then do we move focus and remember it;
  // the automatic fold on phones (below) stays quiet and is forgotten next visit.
  function fold(byHand = true) {
    if (note.classList.contains('is-folded')) return;
    note.classList.add('is-folded');
    tab.hidden = false;
    if (byHand) {
      tab.focus({ preventScroll: true });   // keep keyboard users where the note was
      setFolded(currentDay, true);
    }
  }
  function unfold() {
    note.classList.remove('is-folded', 'is-entering');
    tab.hidden = true;
    note.focus({ preventScroll: true });
    setFolded(currentDay, false);
  }

  // Start folded on phones (the note would cover the window: there it's just the
  // tab by the calendar, opened with a tap) and if you folded today's note before.
  // Otherwise it arrives after the intro.
  const isPhone = window.matchMedia('(max-width: 639px)').matches;
  if (isPhone || getFolded().includes(currentDay)) {
    note.classList.add('is-folded');
    tab.hidden = false;
  } else {
    note.classList.add('is-entering');
  }

  close.addEventListener('click', () => fold());
  tab.addEventListener('click', unfold);

  // Esc while the note has focus folds it, like closing a dialog
  note.addEventListener('keydown', event => {
    if (event.key === 'Escape') fold();
  });
}

/* ---------- 7b. Phones: one "today ✦" tab ----------
   On phones the paper slips (today's note, your receipt, send a gift…) wait folded under one
   tab by the calendar. A tap fans them out above it, one after another; a slip opens its card
   as before. Tap outside, Esc, or the tab again folds them back. Desktop and tablet don't show
   this tab: there the slips keep their own places (style.css). */
const TODAY_SEEN_KEY = 'librairie-de-noel:today-seen';   // the day whose slips were last looked at

function setupTodayTab(currentDay) {
  const tab = document.getElementById('todayTab');
  const stack = document.getElementById('tabStack');
  const dot = document.getElementById('todayDot');
  const calendar = document.querySelector('.calendar');
  const mark = tab.querySelector('.today-tab__mark');
  const slips = [...stack.children].filter(el => el.matches('button'));
  let open = false;

  // a dot until today's slips have been looked at once (kept per day)
  let seen = null;
  try { seen = Number(localStorage.getItem(TODAY_SEEN_KEY)); } catch { /* private mode */ }
  dot.hidden = seen === currentDay;

  // the slips that are out today, bottom to top: the note, the receipt, the gift
  const shown = () => slips.filter(el => !el.hidden);
  const restack = () => shown().forEach((el, i) => el.style.setProperty('--i', i));
  const fitTab = () => {
    tab.hidden = shown().length === 0;
    if (tab.hidden && open) fold();
  };
  const watch = new MutationObserver(() => { restack(); fitTab(); });
  slips.forEach(el => watch.observe(el, { attributes: true, attributeFilter: ['hidden'] }));
  restack();
  fitTab();

  function paperSound() {
    presentNoise(0.16, x => Math.sin(Math.PI * x) * (1 - x) * 0.8, 'bandpass', 3200, 0.9, 0.05);
  }
  function fan() {
    if (open) return;
    open = true;
    restack();
    calendar.classList.add('is-fanned');
    tab.setAttribute('aria-expanded', 'true');
    tab.setAttribute('aria-label', 'Fold today\u2019s papers away');
    mark.textContent = '✕';
    paperSound();
    if (!dot.hidden) {
      dot.hidden = true;
      try { localStorage.setItem(TODAY_SEEN_KEY, String(currentDay)); } catch { /* private mode */ }
    }
  }
  function fold() {
    if (!open) return;
    open = false;
    calendar.classList.remove('is-fanned');
    tab.setAttribute('aria-expanded', 'false');
    tab.removeAttribute('aria-label');
    mark.textContent = '✦';
  }
  tab.addEventListener('click', () => (open ? fold() : fan()));
  // a slip opens its card (its own handler), and the stack folds back behind it
  stack.addEventListener('click', e => { if (e.target.closest('button')) setTimeout(fold, 0); });
  document.addEventListener('pointerdown', e => {
    if (open && !tab.contains(e.target) && !stack.contains(e.target)) fold();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) { fold(); tab.focus({ preventScroll: true }); }
  });
}

// Small text helpers for the note: "The snow has started" → "The snow has started."
function withFullStop(text) {
  return /[.!?]$/.test(text) ? text : text + '.';
}
// "A reading corner" → "a reading corner" (for "Tomorrow: …"), but keep names like "Santa"
function lowerFirst(text) {
  if (/^(Santa|Paris)\b/.test(text)) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

// localStorage can be blocked (private mode), so every access is wrapped in try/catch
function getFolded() {
  try { return JSON.parse(localStorage.getItem(FOLDED_KEY)) || []; }
  catch { return []; }
}
function setFolded(day, folded) {
  try {
    const days = getFolded().filter(d => d !== day);
    if (folded) days.push(day);
    localStorage.setItem(FOLDED_KEY, JSON.stringify(days));
  } catch { /* nothing to do */ }
}


/* ---------- 8. Wall sconces ----------
   The two lamps beside the curtains are switches. Each one is an invisible
   <button> over the lamp: hover makes the glow flicker, click fades in the
   "off" picture and fades out the glow. Both off = the room dims a little. */

function setupSconces(lights) {
  const scene = document.getElementById('scene');
  const offLayer = document.getElementById('sconcesOff');
  const state = { left: true, right: true };      // true = on

  Object.entries(SCONCES).forEach(([side, sconce]) => {
    // The "off" picture, invisible until switched off
    const img = document.createElement('img');
    img.className = 'sconce-off';
    img.src = `assets/objects/sconce-${side}-off.webp?v=21`;
    img.alt = '';                                   // decorative: the button says what happens
    img.decoding = 'async';
    placeInScene(img, sconce.off);
    offLayer.appendChild(img);

    // The switch
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sconce';
    button.style.left = sconce.x + '%';
    button.style.top = sconce.y + '%';
    scene.querySelector('.scene__inner').appendChild(button);

    const light = lights[side];
    const label = () => `Switch the ${side} wall light ${state[side] ? 'off' : 'on'}`;
    button.setAttribute('aria-label', label());
    button.setAttribute('aria-pressed', 'false');  // pressed = switched off

    button.addEventListener('pointerenter', () => light.classList.add('is-hover'));
    button.addEventListener('pointerleave', () => light.classList.remove('is-hover'));
    button.addEventListener('focus', () => light.classList.add('is-hover'));
    button.addEventListener('blur', () => light.classList.remove('is-hover'));

    button.addEventListener('click', () => {
      state[side] = !state[side];
      light.classList.toggle('is-off', !state[side]);
      img.classList.toggle('is-shown', !state[side]);
      button.setAttribute('aria-label', label());
      button.setAttribute('aria-pressed', String(!state[side]));
      scene.classList.toggle('is-dim', !state.left && !state.right);
      clickSound();
    });
  });
}

// Every sound is made by the browser itself (Web Audio, no sound files) and goes
// through one master volume, so the speaker toggle (top right) silences them all:
// the sconces, and later the record player and Santa's call.
// Browsers only allow sound after the visitor has clicked or touched something,
// and that's the only time we ever start one.
const SOUND_KEY = 'librairie-de-noel:sound';
const sound = { ctx: null, master: null, on: true };
try { sound.on = localStorage.getItem(SOUND_KEY) !== 'off'; } catch { /* blocked: default on */ }

// The output to connect a sound to, or null when sound is off / not possible
const soundOut = () => (sound.on ? openSound() : null);
// The same, open even while the sound is off (then silent): for the carol line, whose
// carol goes on underneath, so it is heard as soon as the sound is turned on
function openSound() {
  try {
    if (!sound.ctx) {
      sound.ctx = new (window.AudioContext || window.webkitAudioContext)();
      sound.master = sound.ctx.createGain();
      sound.master.gain.value = sound.on ? 1 : 0;
      sound.master.connect(sound.ctx.destination);
    }
    if (sound.ctx.state !== 'running' && !document.hidden) sound.ctx.resume().catch(() => {});
    return sound.master;
  } catch { return null; }
}

function setupSoundToggle() {
  const button = document.getElementById('soundToggle');
  const label = document.getElementById('soundLabel');
  const show = () => {
    label.textContent = sound.on ? 'sound on' : 'sound off';
    button.classList.toggle('is-off', !sound.on);
  };
  show();
  button.addEventListener('click', () => {
    sound.on = !sound.on;
    try { localStorage.setItem(SOUND_KEY, sound.on ? 'on' : 'off'); } catch { /* fine */ }
    if (sound.master) sound.master.gain.setTargetAtTime(sound.on ? 1 : 0, sound.ctx.currentTime, 0.05);
    show();
    if (sound.on) clickSound();
  });
}

// A very quiet, tiny "click"
function clickSound() {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1400, t);
  osc.frequency.exponentialRampToValueAtTime(500, t + 0.03);
  gain.gain.setValueAtTime(0.03, t);                       // very quiet
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + 0.06);
}

// Soft noise through a band-pass filter: the base of the "puff" and the "whoosh".
// from / to = the filter's pitch at the start and the end, peak = loudness.
function airSound({ duration, from, to, peak, attack }) {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  noise.connect(filter).connect(gain).connect(out);
  noise.start(t);
  noise.stop(t + duration);
}

// Blowing out the candle: a short, soft breath
const puffSound = () => airSound({ duration: 0.32, from: 900, to: 420, peak: 0.09, attack: 0.03 });
// A paper plane taking off: a slow rising swish
const whooshSound = () => airSound({ duration: 0.9, from: 380, to: 1500, peak: 0.05, attack: 0.25 });
// A page turning: a quick papery flick, then the page settling
function pageSound() {
  airSound({ duration: 0.22, from: 3200, to: 1400, peak: 0.05, attack: 0.02 });
  setTimeout(() => airSound({ duration: 0.3, from: 1600, to: 700, peak: 0.03, attack: 0.04 }), 140);
}


/* ---------- 9. Panorama on phones ----------
   On a portrait screen the room is wider than the screen. The stage is a
   normal horizontal scroll area, so swiping just works. We only:
   a) open it centred on the window — but only once the room picture is
      decoded and laid out (iOS Safari ignores scrollLeft set any earlier),
   b) re-centre on resize / rotation until the visitor scrolls themselves,
   c) show the hint for 5 seconds or until the first swipe,
   d) tell the rest of the page about that first swipe ("room:swiped").   */

function setupPanorama() {
  const stage = document.getElementById('stage');
  const hint = document.getElementById('hint');
  const base = document.querySelector('.scene__base');
  const windowCentre = (WINDOW_GLASS.x + WINDOW_GLASS.w / 2) / 100;   // ≈ 0.505 of the room
  let programmatic = null;         // scrollLeft we set ourselves (not a swipe)
  let userHasScrolled = false;
  let focus = windowCentre;        // the share of the room at the centre of the screen

  function centreOn(share) {
    const max = stage.scrollWidth - stage.clientWidth;
    if (max <= 0) return;                               // nothing to pan (wide screens)
    programmatic = Math.round(clamp(share * stage.scrollWidth - stage.clientWidth / 2, 0, max));
    stage.scrollLeft = programmatic;
  }

  // Wait until the picture is decoded, then one more frame so the layout is final
  function whenRoomIsReady(callback) {
    const ready = base.decode ? base.decode() : Promise.resolve();
    ready
      .catch(() => new Promise(resolve =>                 // decode() can fail: fall back to "load"
        base.complete ? resolve() : base.addEventListener('load', resolve, { once: true })))
      .then(() => requestAnimationFrame(() => requestAnimationFrame(callback)));
  }

  // --- The hint ---
  let hintDone = false;
  function dismissHint() {
    if (hintDone) return;
    hintDone = true;
    hint.classList.add('is-gone');
    setTimeout(() => { hint.hidden = true; }, 700);
  }
  function showHintIfPannable() {
    const canPan = stage.scrollWidth > stage.clientWidth * 1.4;   // portrait phones
    if (canPan && !hintDone) {
      hint.hidden = false;
      setTimeout(dismissHint, 5000);
    }
  }

  // --- Open on the window ---
  // A gift link opens with its parcel in view, a little right of centre (clear of the calendar)
  const opening = () => (presentView.focus != null
    ? presentView.focus - 0.28 * stage.clientWidth / stage.scrollWidth : windowCentre);
  whenRoomIsReady(() => {
    centreOn(opening());
    showHintIfPannable();
  });

  // Re-centre after resize or rotation — unless the visitor has already looked around,
  // in which case we keep the spot they were looking at.
  function onResize() {
    requestAnimationFrame(() => centreOn(userHasScrolled ? focus : opening()));
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  // Only scrolling that follows a touch, wheel or key press counts as a swipe
  // (the browser also scrolls by itself, e.g. when the window is resized).
  let userIsPanning = false;
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(type =>
    stage.addEventListener(type, () => { userIsPanning = true; }, { passive: true }));

  stage.addEventListener('scroll', () => {
    if (!userIsPanning || programmatic === null) return;
    if (Math.abs(stage.scrollLeft - programmatic) < 24) return;   // not a real swipe yet

    focus = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
    if (!userHasScrolled) {
      userHasScrolled = true;
      dismissHint();
      document.dispatchEvent(new CustomEvent('room:swiped'));     // the note listens for this
    }
  }, { passive: true });
}


/* ---------- 10. Snow ----------
   Each flake has a depth "z" from 0 (far) to 1 (near).
   Far flakes: small, faint, slow. Near flakes: bigger, brighter, faster.
   Every flake also sways left-right on its own sine wave.            */

let thickenSnow = () => {};                        // (seconds) a heavier fall for a while; day 21 asks for it

function setupSnow(isNew) {
  const canvas = document.getElementById('snow');
  const ctx = canvas.getContext('2d');
  placeInScene(canvas, WINDOW_GLASS);
  if (isNew) canvas.classList.add('is-new');

  // One soft flake, drawn once, then stamped many times (much faster than drawing circles)
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const s = sprite.getContext('2d');
  const g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  s.fillStyle = g;
  s.fillRect(0, 0, 32, 32);

  let width = 0, height = 0, unit = 1;
  let flakes = [];

  function makeFlake(randomY) {
    const z = Math.pow(Math.random(), 1.6);        // more far flakes than near ones
    return {
      z,
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      size: (1.2 + z * 4.2) * unit,                // diameter of the soft dot
      speed: (14 + z * 46) * unit,                 // px per second, falling
      swayAmp: (3 + z * 9) * unit,
      swayFreq: 0.25 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + z * 0.7,
    };
  }

  // Size the canvas to its box on screen (sharp on retina, capped at 2× for speed)
  function resize() {
    // offsetWidth = layout size, unaffected by the intro zoom (getBoundingClientRect would be)
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    unit = height / 600;                           // scale flakes with the window size
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = clamp(Math.round((width * height) / 1100), 70, 240);
    flakes = Array.from({ length: count }, () => makeFlake(true));
    if (reduceMotion) draw(0);                     // a still snowy frame
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      const sway = Math.sin(time * f.swayFreq + f.phase) * f.swayAmp;
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(sprite, f.x + sway - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }
    ctx.globalAlpha = 1;
  }

  let last = performance.now();
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);  // seconds since last frame (capped)
    last = now;
    const wind = 6 * unit;                           // a very light breeze to the right

    for (const f of flakes) {
      f.y += f.speed * dt;
      f.x += wind * f.z * dt;
      if (f.y - f.size > height) {
        if (f.extra && now > heavyUntil) f.gone = true;
        else Object.assign(f, makeFlake(false));
      }
      if (f.x > width + 10) f.x = -10;
    }
    if (flakes.some(f => f.gone)) flakes = flakes.filter(f => !f.gone);
    draw(now / 1000);
    requestAnimationFrame(tick);                     // the browser pauses this in hidden tabs
  }

  // Heavier: twice as many again, coming in from above; each one melts away at the sill once time is up
  let heavyUntil = 0;
  thickenSnow = seconds => {
    if (reduceMotion) return;
    heavyUntil = performance.now() + seconds * 1000;
    const more = flakes.length * 2;
    for (let i = 0; i < more; i++) flakes.push({ ...makeFlake(false), y: -Math.random() * height * 0.7, extra: true });
  };

  new ResizeObserver(resize).observe(canvas);
  resize();
  if (!reduceMotion) requestAnimationFrame(tick);
}


/* ---------- 10b. Every day: a steamy window you can write on ----------
   Three canvases work together:
   - texture (off screen): the condensation itself. A blurred copy of the street,
     a milky cream layer (thicker at the edges and the bottom, where it gathers)
     and a little grain. Built once per size.
   - wipe (off screen): where a fingertip has wiped. Opaque = clear glass.
   - fog (on screen): texture minus wipe. Redrawn only while something changes.
   After the last stroke the wipe slowly fades (~20s), so the fog comes back.  */

const WROTE_KEY = 'librairie-de-noel:wrote-on-window';
const FOG_HOLD = 1200;        // ms the writing stays sharp after the last stroke
const FOG_REGROW = 20000;     // ms for the fog to cover it again

function setupFog(currentDay, isPreview) {
  const canvas = document.getElementById('fog');
  const ctx = canvas.getContext('2d');
  const snow = document.getElementById('snow');
  const base = document.querySelector('.scene__base');
  const hint = document.getElementById('windowHint');
  const save = document.getElementById('saveWindow');
  const tokens = getComputedStyle(document.documentElement);
  const cream = tokens.getPropertyValue('--cream').trim();
  const cream70 = tokens.getPropertyValue('--cream-70').trim();
  const plum = tokens.getPropertyValue('--plum').trim();
  const paper = tokens.getPropertyValue('--paper').trim();
  const ink = tokens.getPropertyValue('--ink').trim();
  const binding = tokens.getPropertyValue('--binding').trim();

  placeInScene(canvas, WINDOW_GLASS);
  canvas.hidden = false;

  const texture = document.createElement('canvas');
  const wipe = document.createElement('canvas');
  const wctx = wipe.getContext('2d');
  let dpr = 1;
  let wiped = false;              // is anything wiped right now?
  let lastStroke = -Infinity;     // when the finger last moved

  // How clear the wiped parts are: 1 = fully clear, 0 = fogged over again.
  // Eased (slow start, slow end); with reduced motion it simply returns, linearly.
  function clearness(now) {
    const t = clamp((now - lastStroke - FOG_HOLD) / FOG_REGROW, 0, 1);
    return reduceMotion ? 1 - t : 1 - t * t * (3 - 2 * t);
  }

  // --- The fog texture ---
  function buildTexture() {
    const w = canvas.width, h = canvas.height;
    texture.width = w;
    texture.height = h;
    const t = texture.getContext('2d');

    // 1. The street, out of focus: shrink it a lot, then scale it back up
    //    in two steps (a cheap, smooth blur that works in every browser, iOS too).
    const sx = base.naturalWidth * WINDOW_GLASS.x / 100;
    const sy = base.naturalHeight * WINDOW_GLASS.y / 100;
    const sw = base.naturalWidth * WINDOW_GLASS.w / 100;
    const sh = base.naturalHeight * WINDOW_GLASS.h / 100;
    const tiny = sizedCanvas(Math.max(8, w / 24), Math.max(8, h / 24));
    tiny.getContext('2d').drawImage(base, sx, sy, sw, sh, 0, 0, tiny.width, tiny.height);
    const mid = sizedCanvas(w / 6, h / 6);
    mid.getContext('2d').drawImage(tiny, 0, 0, mid.width, mid.height);
    t.globalAlpha = 0.35;
    t.drawImage(mid, 0, 0, w, h);

    // 2. The milky layer: cream, a little thicker at the edges and the bottom
    t.globalAlpha = 1;
    t.fillStyle = rgbaFromHex(cream, 0.3);
    t.fillRect(0, 0, w, h);
    const edges = t.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.25, w / 2, h * 0.45, Math.max(w, h) * 0.65);
    edges.addColorStop(0, rgbaFromHex(cream, 0));
    edges.addColorStop(1, rgbaFromHex(cream, 0.12));
    t.fillStyle = edges;
    t.fillRect(0, 0, w, h);
    const bottom = t.createLinearGradient(0, h * 0.65, 0, h);
    bottom.addColorStop(0, rgbaFromHex(cream, 0));
    bottom.addColorStop(1, rgbaFromHex(cream, 0.12));
    t.fillStyle = bottom;
    t.fillRect(0, h * 0.65, w, h * 0.35);

    // 3. Grain: tiny light and dark specks, so it reads as a surface, not a tint
    t.fillStyle = t.createPattern(makeGrain(cream), 'repeat');
    t.fillRect(0, 0, w, h);

    // 4. Behind the curtains, low on both sides, the window mask is rough and blocky.
    //    The faint snow hides that, a milky fog doesn't, so the fog fades out there.
    const cut = sizedCanvas(w, h);
    const c = cut.getContext('2d');
    const sides = c.createLinearGradient(0, 0, w, 0);
    sides.addColorStop(0, '#000');
    sides.addColorStop(0.2, '#000');
    sides.addColorStop(0.255, 'transparent');
    sides.addColorStop(0.745, 'transparent');
    sides.addColorStop(0.8, '#000');
    sides.addColorStop(1, '#000');
    c.fillStyle = sides;
    c.fillRect(0, 0, w, h);
    const low = c.createLinearGradient(0, h * 0.36, 0, h * 0.46);   // only the lower part
    low.addColorStop(0, 'transparent');
    low.addColorStop(1, '#000');
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = low;
    c.fillRect(0, 0, w, h);
    t.globalCompositeOperation = 'destination-out';
    t.drawImage(cut, 0, 0);
    t.globalCompositeOperation = 'source-over';
  }

  // --- Drawing the fog on screen ---
  function render(now) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(texture, 0, 0);
    if (!wiped) return;

    const c = clearness(now);
    if (c <= 0) {                                     // fully fogged again: forget the wipe
      wctx.clearRect(0, 0, wipe.width, wipe.height);
      wiped = false;
      return;
    }
    ctx.globalCompositeOperation = 'destination-out'; // cut the wiped parts out of the fog
    ctx.globalAlpha = c;
    ctx.drawImage(wipe, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  // Only animate while there's something to animate
  let looping = false;
  function loop(now) {
    render(now);
    if (wiped) requestAnimationFrame(loop);
    else looping = false;
  }
  function startLoop() {
    if (!looping) { looping = true; requestAnimationFrame(loop); }
  }

  // Before a new stroke, "bake" how far the old writing has already fogged over,
  // so it doesn't jump back to fully clear when the new stroke resets the timer.
  function bake(now) {
    const c = clearness(now);
    if (!wiped || c >= 1) return;
    wctx.globalCompositeOperation = 'destination-in';  // keeps the wipe, times c
    wctx.globalAlpha = c;
    wctx.fillRect(0, 0, wipe.width, wipe.height);
    wctx.globalCompositeOperation = 'source-over';
    wctx.globalAlpha = 1;
  }

  // --- The fingertip: a soft round brush with a feathered edge ---
  const brush = sizedCanvas(64, 64);
  const b = brush.getContext('2d');
  const soft = b.createRadialGradient(32, 32, 0, 32, 32, 32);
  soft.addColorStop(0, 'rgba(0,0,0,1)');
  soft.addColorStop(0.55, 'rgba(0,0,0,0.9)');
  soft.addColorStop(1, 'rgba(0,0,0,0)');
  b.fillStyle = soft;
  b.fillRect(0, 0, 64, 64);

  const coarse = window.matchMedia('(pointer: coarse)');
  // A thin fingertip line: ~14px with a mouse, ~12px on a phone (fingers are less precise,
  // but a thinner line lets you write smaller words on the small glass).
  function brushSize() {                              // in canvas pixels; the soft edge adds a bit
    return (coarse.matches ? 12 : 14) * dpr * 1.3;
  }
  function stamp(x, y) {
    const d = brushSize();
    wctx.drawImage(brush, x - d / 2, y - d / 2, d, d);
  }
  let px = 0, py = 0;
  function strokeTo(x, y) {                           // stamp along the line, so fast moves stay smooth
    const dist = Math.hypot(x - px, y - py);
    const step = Math.max(1, brushSize() * 0.15);
    for (let i = step; i < dist; i += step) {
      stamp(px + (x - px) * i / dist, py + (y - py) * i / dist);
    }
    stamp(x, y);
    px = x;
    py = y;
  }
  function toCanvas(e) {                              // pointer position → canvas pixels
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * canvas.width, (e.clientY - r.top) / r.height * canvas.height];
  }

  // Only the glass itself takes a stroke (window mask alpha > 0.5 under the pointer):
  // over the curtains, the frame and anything else in the box, the fog stands aside
  // (and the objects there, the plants, the cat, the bulbs, keep their own pointer)
  let onGlass = () => true;                            // until the mask is read
  const glassMask = new Image();
  glassMask.src = 'assets/window-mask.png?v=17';
  glassMask.decode().then(() => {
    const w = glassMask.naturalWidth, h = glassMask.naturalHeight;
    const c = sizedCanvas(w, h).getContext('2d', { willReadFrequently: true });
    c.drawImage(glassMask, 0, 0);
    const data = c.getImageData(0, 0, w, h).data;
    onGlass = (clientX, clientY) => {
      const r = canvas.getBoundingClientRect();
      const x = Math.floor((clientX - r.left) / r.width * w), y = Math.floor((clientY - r.top) / r.height * h);
      return x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 127;
    };
  }).catch(() => { /* no mask: the whole box stays writable, as before */ });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) canvas.classList.toggle('is-off-glass', !onGlass(e.clientX, e.clientY));
  });

  let drawing = false;
  canvas.addEventListener('pointerdown', e => {
    if (e.button > 0 || !onGlass(e.clientX, e.clientY)) return;
    const now = performance.now();
    bake(now);
    drawing = true;
    try { canvas.setPointerCapture(e.pointerId); } catch {}   // keep the stroke even outside the glass
    [px, py] = toCanvas(e);
    stamp(px, py);
    wiped = true;
    lastStroke = now;
    ready = null;                                     // the old picture is out of date
    startLoop();
    firstStroke();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const many = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (many.length ? many : [e]).forEach(ev => strokeTo(...toCanvas(ev)));
    lastStroke = performance.now();
  });
  function endStroke() {
    if (!drawing) return;
    drawing = false;
    lastStroke = performance.now();
    prepareImage();
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
  // iOS: make extra sure a drag on the glass never scrolls the room
  canvas.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  // --- Size: match the canvas to its box (sharp on retina, max 2×) ---
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.offsetWidth * dpr);
    const h = Math.round(canvas.offsetHeight * dpr);
    if (!w || !h || (w === canvas.width && h === canvas.height)) return;
    const old = wiped ? copyCanvas(wipe) : null;      // keep the writing, stretched to the new size
    canvas.width = wipe.width = w;
    canvas.height = wipe.height = h;
    if (old) wctx.drawImage(old, 0, 0, w, h);
    buildTexture();
    render(performance.now());
  }

  // The blur needs the room picture, so wait until it's decoded
  (base.decode ? base.decode() : Promise.resolve())
    .catch(() => {})
    .then(() => {
      new ResizeObserver(resize).observe(canvas);
      resize();                                       // don't wait for the observer's first call
    });

  // --- The first time: a handwritten hint; after the first stroke, the save button ---
  let started = false;
  try { if (!localStorage.getItem(WROTE_KEY)) hint.hidden = false; } catch { hint.hidden = false; }
  function firstStroke() {
    if (started) return;
    started = true;
    try { localStorage.setItem(WROTE_KEY, '1'); } catch {}
    hint.classList.add('is-gone');
    setTimeout(() => { hint.hidden = true; }, 600);
    save.hidden = false;
    document.dispatchEvent(new CustomEvent('window:wrote'));   // on phones the note folds away
  }

  /* --- The postcard: a 1080×1920 story picture ---
     The window (room picture + the snow as it is now + the fog with the
     writing) centred on night plum, the shop name and the date under it.
     Every image is from this site, so the canvas can be exported. */
  const maskImg = new Image();                        // alpha PNG: opaque only on the glass
  maskImg.src = 'assets/window-mask.png?v=17';
  // Today's real date (a ?day= preview shows the date of the day you're previewing)
  const date = isPreview ? dateOfDay(currentDay) : new Date();
  const dateText = formatShortDate(date);                                         // "5 December"
  const stampDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });  // "5 Dec"
  document.getElementById('stampPlace').textContent = `Paris · ${stampDate}`;
  const fileName = `librairie-de-noel-${dateText.toLowerCase().replace(/\s+/g, '-')}.png`;

  async function renderStory() {
    await Promise.all([
      document.fonts.load('92px Gloock'),
      document.fonts.load('italic 52px "Instrument Serif"'),
      document.fonts.load('38px "Homemade Apple"'),
      maskImg.decode().catch(() => {}),
    ]);
    const W = 1080, H = 1920;
    const out = sizedCanvas(W, H);
    const o = out.getContext('2d');
    o.fillStyle = plum;
    o.fillRect(0, 0, W, H);

    // The window: the glass plus a little of its frame around it
    const nx = base.naturalWidth / 100, ny = base.naturalHeight / 100;
    const gx = WINDOW_GLASS.x * nx, gy = WINDOW_GLASS.y * ny;
    const gw = WINDOW_GLASS.w * nx, gh = WINDOW_GLASS.h * ny;
    const frame = gw * 0.06;
    const sw = gw + frame * 2, sh = gh + frame * 2;
    const dw = 860, dh = dw * sh / sw, k = dw / sw;   // k: room pixels → story pixels
    const dx = (W - dw) / 2, dy = 200;                // clear of Instagram's top and bottom bars
    o.drawImage(base, gx - frame, gy - frame, sw, sh, dx, dy, dw, dh);

    // Snow + fog, cut to the glass like on the page
    render(performance.now());                        // make sure the fog shows the latest stroke
    const glass = sizedCanvas(gw * k, gh * k);
    const g = glass.getContext('2d');
    g.drawImage(snow, 0, 0, glass.width, glass.height);
    g.drawImage(canvas, 0, 0, glass.width, glass.height);
    if (maskImg.naturalWidth) {
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(maskImg, 0, 0, glass.width, glass.height);   // alpha PNG: keeps only the glass
    }
    o.drawImage(glass, dx + frame * k, dy + frame * k);

    // The shop name and the date
    o.textAlign = 'center';
    o.fillStyle = cream;
    o.font = '92px Gloock';
    o.fillText('Librairie de Noël', W / 2, dy + dh + 140);
    o.fillStyle = cream70;
    o.font = 'italic 52px "Instrument Serif"';
    o.fillText(dateText, W / 2, dy + dh + 215);

    // The stamp in the top-right corner, a little crooked, with a Paris postmark over it
    const stamp = makeStamp();
    const stampX = W - 56 - stamp.width, stampY = 70;
    o.save();
    o.translate(stampX + stamp.width / 2, stampY + stamp.height / 2);
    o.rotate(-4 * Math.PI / 180);
    o.drawImage(stamp, -stamp.width / 2, -stamp.height / 2);
    o.restore();

    // The postmark: cream where it lands on the dark card, ink where it lands on the stamp
    const pmX = stampX + 18, pmY = stampY + 168;
    drawPostmark(o, pmX, pmY, cream, 0.5);
    o.save();
    o.translate(stampX + stamp.width / 2, stampY + stamp.height / 2);
    o.rotate(-4 * Math.PI / 180);
    o.beginPath();
    o.rect(-stamp.width / 2 + 7, -stamp.height / 2 + 7, stamp.width - 14, stamp.height - 14);
    o.rotate(4 * Math.PI / 180);
    o.translate(-(stampX + stamp.width / 2), -(stampY + stamp.height / 2));
    o.clip();
    o.fillStyle = paper;                                  // hide the cream pass under the stamp...
    o.fillRect(0, 0, W, H);
    o.restore();
    o.save();                                             // ...then redraw the stamp and ink it
    o.translate(stampX + stamp.width / 2, stampY + stamp.height / 2);
    o.rotate(-4 * Math.PI / 180);
    o.drawImage(stamp, -stamp.width / 2, -stamp.height / 2);
    o.beginPath();
    o.rect(-stamp.width / 2 + 7, -stamp.height / 2 + 7, stamp.width - 14, stamp.height - 14);
    o.rotate(4 * Math.PI / 180);
    o.translate(-(stampX + stamp.width / 2), -(stampY + stamp.height / 2));
    o.clip();
    drawPostmark(o, pmX, pmY, ink, 0.62);
    o.restore();

    return new Promise(resolve => out.toBlob(resolve, 'image/png'));
  }

  // The postage stamp, drawn for the postcard: the same design as the button
  function makeStamp() {
    const w = 190, h = 206;
    const c = sizedCanvas(w, h);
    const s = c.getContext('2d');
    s.fillStyle = paper;
    s.fillRect(0, 0, w, h);

    // Perforations: punch little half-circles out of every edge
    s.globalCompositeOperation = 'destination-out';
    const hole = 6.5;
    const nx = Math.round(w / 19), ny = Math.round(h / 19);
    for (let i = 0; i < nx; i++) {
      const x = (i + 0.5) * w / nx;
      [0, h].forEach(y => { s.beginPath(); s.arc(x, y, hole, 0, Math.PI * 2); s.fill(); });
    }
    for (let i = 0; i < ny; i++) {
      const y = (i + 0.5) * h / ny;
      [0, w].forEach(x => { s.beginPath(); s.arc(x, y, hole, 0, Math.PI * 2); s.fill(); });
    }
    s.globalCompositeOperation = 'source-over';

    // The thin dark-red inner frame, the place and date, and "send it"
    s.strokeStyle = binding;
    s.lineWidth = 3;
    s.strokeRect(18, 18, w - 36, h - 36);
    s.textAlign = 'center';
    s.textBaseline = 'middle';
    s.fillStyle = binding;
    s.font = 'italic 30px "Instrument Serif"';
    s.fillText(`Paris · ${stampDate}`, w / 2, 72);
    s.fillStyle = ink;
    s.font = '34px "Homemade Apple"';
    s.fillText('send it', w / 2, 138);
    return c;
  }

  // A round "Paris" postmark in ink, with three wavy cancel lines
  function drawPostmark(o, cx, cy, colour, alpha) {
    o.save();
    o.translate(cx, cy);
    o.rotate(-0.14);
    o.globalAlpha = alpha;
    o.strokeStyle = o.fillStyle = colour;
    o.lineWidth = 4;
    o.beginPath(); o.arc(0, 0, 88, 0, Math.PI * 2); o.stroke();
    o.lineWidth = 2.5;
    o.beginPath(); o.arc(0, 0, 64, 0, Math.PI * 2); o.stroke();

    o.font = 'italic 28px "Instrument Serif"';
    textOnCircle(o, 'Paris', 76, -Math.PI / 2, true);
    textOnCircle(o, String(date.getFullYear()), 76, Math.PI / 2, false);
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.font = 'italic 34px "Instrument Serif"';
    o.fillText(stampDate, 0, 0);

    o.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      o.beginPath();
      for (let x = -320; x <= -98; x += 4) {
        const y = i * 26 + Math.sin(x / 13) * 6;
        if (x === -320) o.moveTo(x, y); else o.lineTo(x, y);
      }
      o.stroke();
    }
    o.restore();
  }

  // The picture is made just after each stroke, while the writing is clearest.
  // That way a phone can open the share sheet the moment the button is tapped.
  let ready = null, prepTimer = 0;
  function prepareImage() {
    clearTimeout(prepTimer);
    prepTimer = setTimeout(() => { ready = renderStory(); }, 300);
  }

  save.addEventListener('click', async () => {
    const blob = await (ready || renderStory());
    if (!blob) return;
    const file = new File([blob], fileName, { type: 'image/png' });

    // Phones: the share sheet, so it can go straight into a story
    if (coarse.matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return confirmSaved();
      } catch (err) {
        if (err.name === 'AbortError') return;      // they closed the share sheet
      }
    }
    // Everywhere else: a plain download
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    confirmSaved();
  });

  // A quiet "done": the handwritten line changes for a moment (and screen readers hear it)
  const line = document.getElementById('postcardLine');
  const status = document.getElementById('postcardStatus');
  function confirmSaved() {
    line.textContent = 'your postcard is ready';
    status.textContent = 'Postcard saved';
    setTimeout(() => {
      line.textContent = 'turn your window into a postcard';
      status.textContent = '';
    }, 2500);
  }
}

// Small canvas helpers

// Write text around a circle (centred on angle `centre`), upright on top or at the bottom
function textOnCircle(o, text, r, centre, onTop) {
  o.textAlign = 'center';
  o.textBaseline = 'middle';
  const chars = [...text];
  const widths = chars.map(ch => o.measureText(ch).width * 1.18);   // a little letter-spacing
  const total = widths.reduce((a, b) => a + b, 0) / r;              // in radians
  let a = onTop ? centre - total / 2 : centre + total / 2;
  chars.forEach((ch, i) => {
    const step = widths[i] / r;
    const mid = onTop ? a + step / 2 : a - step / 2;
    o.save();
    o.rotate(mid);
    o.translate(r, 0);
    o.rotate(onTop ? Math.PI / 2 : -Math.PI / 2);
    o.fillText(ch, 0, 0);
    o.restore();
    a = onTop ? a + step : a - step;
  });
}
function sizedCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
function copyCanvas(source) {
  const c = sizedCanvas(source.width, source.height);
  c.getContext('2d').drawImage(source, 0, 0);
  return c;
}
// "#f4ead8" + 0.3 → "rgba(244, 234, 216, 0.3)" (canvas gradients need the alpha inside the colour)
function rgbaFromHex(hex, alpha) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
// A 96×96 tile of faint light and dark specks
function makeGrain(lightHex) {
  const tile = sizedCanvas(96, 96);
  const t = tile.getContext('2d');
  const img = t.createImageData(96, 96);
  const n = parseInt(lightHex.replace('#', ''), 16);
  for (let i = 0; i < img.data.length; i += 4) {
    const light = Math.random() < 0.5;
    img.data[i] = light ? (n >> 16) & 255 : 0;
    img.data[i + 1] = light ? (n >> 8) & 255 : 0;
    img.data[i + 2] = light ? n & 255 : 0;
    img.data[i + 3] = Math.random() * (light ? 26 : 16);
  }
  t.putImageData(img, 0, 0);
  return tile;
}


/* ---------- 10c. The side table: the candle (from day 4) and the cup (from day 5) ----------
   Both are painted into the reading corner picture (corner.webp). Here we only add
   what moves: the candle's warm glow and the steam over the cup.
   From day 4 the candle can be blown out: a picture of the blown-out candle
   (candle-off.webp) fades in over the lit one, a thread of smoke rises from the
   wick, and a little handwritten line suggests making a wish. Click it again to
   light it. Positions are % of the scene, measured on corner.webp. */

const TABLE = {
  flame: { x: 83.11, y: 71.55 },    // the middle of the candle flame (its glow)
  wick: { x: 83.15, y: 71.6 },      // the wick: the button and the smoke start here
  cup: { x: 78.46, y: 71.7 },       // the rim of the cup (the steam starts here)
};
const WISH_LINE = 'Close your eyes & make a Christmas wish… then send it to Paris.';

function setupTable(currentDay) {
  if (currentDay < 2) return;                          // the table arrives with the reading corner
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');

  // Always on, from day 2: the candle flame glows and flickers, the cup steams
  const glow = addGlow({ x: TABLE.flame.x, y: TABLE.flame.y, size: 3.2, speed: 3.7, delay: 0 });
  glow.classList.add('light--candle');
  const steam = document.getElementById('steam');
  placeInScene(steam, TABLE.cup);
  steam.hidden = false;

  // Day 4 on: click the candle to blow it out, and again to light it
  if (currentDay >= 4) {
    const smoke = candleSmoke();
    const line = document.createElement('p');
    line.className = 'wish-line';
    line.textContent = WISH_LINE;
    line.setAttribute('role', 'status');               // read out once, when it appears
    placeInScene(line, { x: TABLE.wick.x, y: TABLE.wick.y + 6 });
    let lineTimer = 0;

    // A round button about 28px around the wick (56px across: easy to hit, even with a finger)
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'candle-spot';
    placeInScene(button, TABLE.wick);
    let lit = true;
    const label = () => button.setAttribute('aria-label', lit ? 'Blow out the candle' : 'Light the candle');
    label();

    // Hover (or keyboard focus): the flame's glow grows a little, while it's lit
    const hover = on => glow.classList.toggle('is-hover', on && lit);
    button.addEventListener('pointerenter', () => hover(true));
    button.addEventListener('pointerleave', () => hover(false));
    button.addEventListener('focus', () => hover(true));
    button.addEventListener('blur', () => hover(false));

    button.addEventListener('click', () => {
      lit = !lit;
      scene.classList.toggle('is-candle-out', !lit);   // shows candle-off.webp (style.css)
      glow.classList.toggle('is-off', !lit);
      glow.classList.remove('is-hover');
      clearTimeout(lineTimer);
      if (!lit) {
        smoke.puff();
        puffSound();
        line.textContent = WISH_LINE;
        line.classList.add('is-shown');
        lineTimer = setTimeout(() => line.classList.remove('is-shown'), 6000);
      } else {
        line.classList.remove('is-shown');
      }
      label();
    });
    glow.after(smoke.canvas);                          // over the candle, under the interface
    inner.append(line, button);
  }

  // Day 5 on: a hand over the cup makes the steam rise a little more
  if (currentDay >= 5) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'table-spot';
    button.setAttribute('aria-label', 'Hold your hand over the hot chocolate');
    placeInScene(button, { x: TABLE.cup.x, y: TABLE.cup.y + 1.6 });
    const strong = on => steam.classList.toggle('is-strong', on);
    button.addEventListener('pointerenter', () => strong(true));
    button.addEventListener('pointerleave', () => strong(false));
    button.addEventListener('focus', () => strong(true));
    button.addEventListener('blur', () => strong(false));
    let tapTimer = 0;                                  // phones have no hover: a tap = 3 seconds
    button.addEventListener('click', () => {
      strong(true);
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => { if (document.activeElement !== button) strong(false); }, 3000);
    });
    inner.append(button);
    if (currentDay >= 11) setupHotChocolate(button, steam);
  }
}

/* ---------- 10c+. The hot chocolate (from day 11) ----------
   The same button over the cup. 1st click: three marshmallows drop onto the rim, one
   by one, each with a tiny plop, then bob gently; the steam puffs up once. 2nd click:
   the recipe card. Later clicks: just the puff. For this visit only. */

// The cup's opening, an ellipse in % of the scene (measured by eye on the painted cup:
// its rim runs from x 77.4 to 79.8). The marshmallows are clipped to it, so they vanish into it.
const CUP_OPENING = { x: 78.59, y: 71.78, rx: 1.12, ry: 0.3 };
const CUP_DROP = 5;                                   // % of the scene above the opening where they fall from
const MARSHMALLOWS = [                                // where each lands: 0–1 across the opening
  { at: 0.34, rotate: -12 },
  { at: 0.55, rotate: 8 },
  { at: 0.72, rotate: -4 },
];

function marshmallowSVG(i) {
  const id = `mallow${i}`;
  return `<svg viewBox="0 0 20 18" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="0.9" y2="1">
      <stop offset="0" style="stop-color: var(--mallow)"/>
      <stop offset="1" style="stop-color: var(--mallow-shade)"/>
    </linearGradient>
  </defs>
  <path d="M2.5 7 Q 2.5 4.2, 5.4 4.2 H 15.2 Q 17.8 4.2, 17.8 6.8 V 13.6 Q 17.8 16.6, 14.8 16.6 H 5.4 Q 2.5 16.6, 2.5 13.6 Z" style="fill: url(#${id})"/>
  <path d="M3.2 6.6 Q 4 3, 7 3 H 15.6 Q 18.2 3.2, 17.4 6 Q 16.4 7.6, 13.6 7.6 H 6.2 Q 3.6 7.6, 3.2 6.6 Z" style="fill: var(--mallow)"/>
  <path d="M14.6 7.4 Q 17.2 7, 17.8 5.6 V 13.6 Q 17.8 16.4, 15 16.6 Q 15.6 12, 14.6 7.4 Z" style="fill: var(--mallow-shade)" opacity="0.55"/>
</svg>`;
}

function setupHotChocolate(button, steam) {
  const inner = document.querySelector('.scene__inner');
  const card = document.getElementById('recipeCard');
  let clicks = 0;                                       // odd: marshmallows, even: the recipe
  const label = () => button.setAttribute('aria-label', clicks % 2 === 0
    ? 'Drop marshmallows into the hot chocolate' : 'Read the hot chocolate recipe');
  label();

  // A box from a little above the cup down to the front of its opening, clipped to
  // "the air above the cup + the opening": below the rim, the marshmallows are gone
  const o = CUP_OPENING;
  const box = document.createElement('div');
  box.className = 'cup-drop';
  box.setAttribute('aria-hidden', 'true');
  placeInScene(box, { x: o.x - o.rx, y: o.y - CUP_DROP, w: o.rx * 2, h: CUP_DROP + o.ry });
  const surface = CUP_DROP / (CUP_DROP + o.ry);         // the opening's centre line, 0–1 down the box
  box.innerHTML = `<svg width="0" height="0" aria-hidden="true" focusable="false"><clipPath id="cupOpening" clipPathUnits="objectBoundingBox">
    <rect x="-1" y="0" width="3" height="${surface}"/>
    <ellipse cx="0.5" cy="${surface}" rx="0.5" ry="${1 - surface}"/>
  </clipPath></svg>`;
  box.style.setProperty('--surface', `${surface * 100}%`);
  steam.before(box);

  const mallows = MARSHMALLOWS.map((m, i) => {
    const el = document.createElement('span');
    el.className = 'marshmallow';
    el.innerHTML = marshmallowSVG(i);
    el.style.left = `${m.at * 100}%`;
    el.style.rotate = `${m.rotate}deg`;
    el.hidden = true;
    const ripple = document.createElement('span');
    ripple.className = 'cup-ripple';
    ripple.style.left = `${m.at * 100}%`;
    box.append(el, ripple);
    return { el, ripple };
  });

  // The steam puffs up once: fuller for a moment, then back
  function puff() {
    steam.classList.add('is-strong');
    if (!reduceMotion) {
      steam.animate([{ scale: '1' }, { scale: '1.25 1.4' }, { scale: '1' }],
        { duration: 1400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    setTimeout(() => { if (!button.matches(':hover, :focus-visible')) steam.classList.remove('is-strong'); }, 1600);
  }

  function plopSound() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.07);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.05, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  // Each one falls from just above the cup into it and is gone (the clip), then a
  // tiny ripple on the chocolate and a plop. After the third, the steam puffs up once.
  const FALL = 520, GAP = 420;
  function ripple(r) {
    r.animate([
      { opacity: 0.9, transform: 'translate(-50%, -50%) scale(0.3)' },
      { opacity: 0, transform: 'translate(-50%, -50%) scale(1.6)' },
    ], { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }
  function drop() {
    mallows.forEach(({ el, ripple: r }, i) => setTimeout(() => {
      if (!reduceMotion) {
        el.hidden = false;
        const fall = el.animate([
          { translate: '-50% -560%', easing: 'cubic-bezier(0.55, 0, 1, 0.45)' },     // a little above the cup
          { translate: '-50% -100%', offset: 0.8, easing: 'linear' },                  // at the surface
          { translate: '-50% 60%' },                                                    // under it: clipped away
        ], { duration: FALL });
        fall.onfinish = () => { el.hidden = true; };
      }
      setTimeout(() => { ripple(r); plopSound(); }, reduceMotion ? 0 : FALL * 0.8);
    }, i * GAP));
    setTimeout(puff, 2 * GAP + FALL + 200);
  }

  // The recipe card: left of the cup on desktop, centred under the title on phones
  let cardFrom = null;
  function openCard() {
    cardFrom = document.activeElement;
    card.hidden = false;
    const r = button.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left - 24 - w;
    const top = vw < 640 ? 96 : r.top - h / 2;
    card.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    card.style.top = `${clamp(top, 72, vh - h - 16)}px`;
    card.focus({ preventScroll: true });
  }
  function closeCard() {
    if (card.hidden) return;
    card.hidden = true;
    if (cardFrom && (card.contains(document.activeElement) || document.activeElement === card)) cardFrom.focus({ preventScroll: true });
  }
  document.getElementById('recipeClose').addEventListener('click', closeCard);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || e.target === button) return;
    closeCard();
  });

  button.addEventListener('click', () => {
    clicks++;
    if (clicks % 2 === 1) drop();
    else openCard();
    label();
  });
}

// The smoke of a blown-out candle: a thin grey thread that rises slowly, sways and
// fades (about 2.5s). Drawn on a small canvas above the wick, only while it moves.
function candleSmoke() {
  const canvas = document.createElement('canvas');
  canvas.className = 'candle-smoke';
  canvas.setAttribute('aria-hidden', 'true');
  placeInScene(canvas, { x: TABLE.wick.x - 3, y: TABLE.wick.y - 18, w: 6, h: 18 });
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, start = 0, frame = 0;
  const puffs = [];

  function draw(now) {
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, width, height);
    // a new puff every frame for the first 0.9s: together they make one thread
    if (t < 0.9) puffs.push({ born: t, phase: Math.random() * Math.PI * 2 });
    const unit = height / 100;
    let alive = false;
    for (const p of puffs) {
      const age = t - p.born;
      const life = 1.6;
      if (age > life) continue;
      alive = true;
      const k = age / life;                                    // 0 → 1 over its life
      const y = height - 2 - k * height * 0.92;                // rises to near the top
      const x = width / 2 + Math.sin(age * 2.4 + p.phase * 0.25 + p.born * 6) * k * width * 0.22;
      const r = (0.6 + k * 2.6) * unit;                        // thin at the wick, wider higher up
      ctx.fillStyle = `rgba(190, 184, 178, ${0.2 * (1 - k) * Math.min(1, age * 6)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (alive || t < 0.9) frame = requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, width, height);
  }

  return {
    canvas,
    puff() {
      if (reduceMotion) return;                                // no moving smoke
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cancelAnimationFrame(frame);
      puffs.length = 0;
      start = performance.now();
      frame = requestAnimationFrame(draw);
    },
  };
}


/* ---------- 10d. Hidden bookmarks (from day 2) ----------
   Four single books on the shelves hide a ribbon bookmark. Hover or focus:
   the ribbon slides up out of the book. Click (or tap): a small paper note
   with a Christmas classic. Spines measured on room-empty.webp, in % of the
   scene: x = the spine's centre, y = its top, h = its height. Chosen away from
   the window and from the objects that arrive later (tree, record player). */

const BOOKMARKS = [
  { x: 11.5, y: 46.4, h: 8.6,                     // left bookcase, lower shelf
    title: 'A Christmas Carol', by: 'Charles Dickens, 1843',
    text: '“I will honour Christmas in my heart, and try to keep it all the year.”' },
  { x: 17.95, y: 37.8, h: 7.3,                    // left bookcase, upper shelf
    title: 'Little Women', by: 'Louisa May Alcott, 1868',
    text: '“Christmas won’t be Christmas without any presents.”' },
  { x: 75.65, y: 39.6, h: 6.6, hint: true,        // right bookcase, upper shelf (its ribbon peeks out)
    title: 'The Gift of the Magi', by: 'O. Henry, 1905',
    text: 'A young couple in New York with almost no money on Christmas Eve. Each secretly sells the thing they treasure most, to buy a present for the other.' },
  { x: 73.9, y: 48.9, h: 6,                       // right bookcase, lower shelf
    title: 'The Nutcracker and the Mouse King', by: 'E.T.A. Hoffmann, 1816',
    text: 'On Christmas Eve a girl named Marie is given a wooden nutcracker. At midnight it comes alive and leads the toys into battle against the Mouse King.' },
];

// The ribbon: a thin strip with a forked (swallowtail) end at the top
const RIBBON_SVG = '<svg class="bookmark__ribbon" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 0 L4 3.2 L7 0 V14 H1 Z" fill="currentColor"/></svg>';

function setupBookmarks(currentDay) {
  if (currentDay < 2) return;
  const container = document.getElementById('bookmarks');
  const note = document.getElementById('bookmarkNote');
  const close = document.getElementById('bookmarkClose');
  let openedFrom = null;

  BOOKMARKS.forEach(book => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = book.hint ? 'bookmark bookmark--hint' : 'bookmark';
    button.setAttribute('aria-label', 'Open a hidden bookmark');
    button.setAttribute('aria-expanded', 'false');
    button.style.left = book.x + '%';
    button.style.top = book.y + '%';
    button.style.height = book.h + '%';
    button.innerHTML = `<span class="bookmark__slot">${RIBBON_SVG}</span>`;
    button.addEventListener('click', () => (openedFrom === button ? hide() : show(book, button)));
    container.append(button);
  });

  function show(book, button) {
    if (openedFrom) openedFrom.setAttribute('aria-expanded', 'false');
    openedFrom = button;
    button.setAttribute('aria-expanded', 'true');
    document.getElementById('bookmarkTitle').textContent = book.title;
    document.getElementById('bookmarkText').textContent = book.text;
    document.getElementById('bookmarkBy').textContent = book.by;
    note.hidden = false;
    place(button);
    note.focus({ preventScroll: true });
  }

  // Next to the book (on the side towards the middle of the room), kept on screen.
  // Phones: centred, under the title.
  function place(button) {
    const r = button.getBoundingClientRect();
    const w = note.offsetWidth, h = note.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    let left, top;
    if (vw < 640) {
      left = (vw - w) / 2;
      top = 96;                                        // clear of the title (and the tape)
    } else {
      left = r.left + r.width / 2 < vw / 2 ? r.right + 16 : r.left - 16 - w;
      top = r.top - 24;
    }
    note.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    note.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }

  // returnFocus: back to the book for keyboard users ("close", Esc), not after a click elsewhere
  function hide(returnFocus = true) {
    if (!openedFrom) return;
    note.hidden = true;
    openedFrom.setAttribute('aria-expanded', 'false');
    if (returnFocus) openedFrom.focus({ preventScroll: true });
    openedFrom = null;
  }

  close.addEventListener('click', () => hide());
  note.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  // A click anywhere else puts the bookmark back
  document.addEventListener('pointerdown', e => {
    if (openedFrom && !note.contains(e.target) && !e.target.closest('.bookmark')) hide(false);
  });
  window.addEventListener('resize', () => { if (openedFrom) place(openedFrom); });
  document.getElementById('stage').addEventListener('scroll', () => {
    if (openedFrom && window.innerWidth >= 640) place(openedFrom);
  }, { passive: true });
}


/* ---------- 10e. Fairy lights (from day 3) ----------
   Two strings of fairy lights along the top shelves. Each string is two pictures in
   the same place: the unlit bulbs (always there) and the lit ones on top, which
   fade out when switched off. Click (or tap) a bulb to switch them. The pictures
   are big and mostly transparent, so they never take clicks themselves (that would
   block the bookmarks and the window). Instead we read the unlit bulbs' alpha
   once, and check whether the pointer is within ~10px of a bulb.
   Keyboard and screen readers get a real (hidden) button.
   The lit bulbs come in groups (three per string, three on the garland from day 8)
   that twinkle on their own (style.css); the switch turns them all off and on. */

const BULB_RADIUS = 10;    // CSS px around the pointer
const BULB_ALPHA = 0.3;    // how opaque a pixel must be to count as a bulb
const GARLAND_BULB_ALPHA = 0.6;   // the garland's lit bulbs have soft halos: only their bright centres count

// Reads a picture's alpha at its natural size, once. Returns a test:
// "is there a pixel more opaque than minAlpha within radius CSS px of this point?"
// (radius 0 = just the pixel under the pointer)
function pixelReader(img, radius, minAlpha) {
  const w = img.naturalWidth, h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const o = canvas.getContext('2d', { willReadFrequently: true });
  o.drawImage(img, 0, 0);
  const data = o.getImageData(0, 0, w, h).data;
  const solid = new Uint8Array(w * h);
  for (let i = 0; i < solid.length; i++) solid[i] = data[i * 4 + 3] > minAlpha * 255;

  return (clientX, clientY) => {
    const r = img.getBoundingClientRect();
    const scale = w / r.width;                          // picture pixels per CSS pixel
    const cx = (clientX - r.left) * scale, cy = (clientY - r.top) * scale;
    const rad = radius * scale;
    if (rad < 1) {                                      // just the pixel under the pointer
      const x = Math.floor(cx), y = Math.floor(cy);
      return x >= 0 && y >= 0 && x < w && y < h && solid[y * w + x] === 1;
    }
    if (cx < -rad || cy < -rad || cx > w + rad || cy > h + rad) return false;
    for (let y = Math.max(0, Math.floor(cy - rad)); y <= Math.min(h - 1, cy + rad); y++) {
      for (let x = Math.max(0, Math.floor(cx - rad)); x <= Math.min(w - 1, cx + rad); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad && solid[y * w + x]) return true;
      }
    }
    return false;
  };
}

function setupFairyLights(currentDay) {
  if (currentDay < 3) return;
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');
  const unlit = ['lights-left-off', 'lights-right-off'].map(n => document.getElementById(`layer-${n}`));
  let on = true;

  // Every lit group blinks on its own clock (a 3.2s, b 4.1s, c 5.3s: style.css), each
  // from a random moment. A group that is arriving today starts after its arrival.
  const TWINKLE = { a: 3.2, b: 4.1, c: 5.3 };
  const groups = ['lights-left', 'lights-right', 'garland-glow', 'tree-glow'].flatMap(side =>
    ['a', 'b', 'c'].map(g => ({ g, img: document.getElementById(`layer-${side}-${g}`) })))
    .filter(x => x.img);
  groups.forEach(({ g, img }) => {
    img.classList.add('glow-group', `glow-group--${g}`);
    img.style.setProperty('--twinkle-delay', `${-Math.random() * TWINKLE[g]}s`);
    img.style.setProperty('--twinkle-wait', `${Math.random() * TWINKLE[g]}s`);
  });
  // The garland's bulbs can be clicked too (they sit over the steamy glass)
  const garlandBulbs = ['a', 'b', 'c'].map(g => document.getElementById(`layer-garland-glow-${g}`)).filter(Boolean);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden lights-switch';
  button.textContent = 'Toggle fairy lights';
  button.setAttribute('aria-pressed', 'true');        // pressed = on
  button.addEventListener('click', toggle);
  inner.append(button);

  function toggle() {
    on = !on;
    scene.classList.toggle('lights-off', !on);
    button.setAttribute('aria-pressed', String(on));
    clickSound();
  }

  let hit = () => false, hitGarland = () => false;
  Promise.all(unlit.map(img => img.decode())).then(() => {
    const readers = unlit.map(img => pixelReader(img, BULB_RADIUS, BULB_ALPHA));
    hit = (x, y) => readers.some(onBulb => onBulb(x, y));
  }).catch(() => { /* no clicks on the pictures: the button still works */ });
  Promise.all(garlandBulbs.map(img => img.decode())).then(() => {
    const readers = garlandBulbs.map(img => pixelReader(img, BULB_RADIUS, GARLAND_BULB_ALPHA));
    hitGarland = (x, y) => readers.some(onBulb => onBulb(x, y));
  }).catch(() => {});

  // Only clicks that didn't land on something of their own (the globe wins over the bulbs)
  const free = target => !target.closest('button, a, .fog, .note');
  const onLights = e => !onGlobe(e.clientX, e.clientY) && !onTree(e.clientX, e.clientY) && (
    (free(e.target) && hit(e.clientX, e.clientY)) ||
    (!e.target.closest('button, a, .note') && hitGarland(e.clientX, e.clientY)));
  inner.addEventListener('pointerdown', e => {                     // a garland bulb over the glass: not a wipe of the steam
    if (!e.target.closest('button, a, .note') && !onGlobe(e.clientX, e.clientY) && hitGarland(e.clientX, e.clientY)) e.stopPropagation();
  }, true);
  inner.addEventListener('click', e => {
    if (onLights(e)) toggle();
  });
  inner.addEventListener('pointermove', e => {
    inner.classList.toggle('is-over-lights', onLights(e));
  });
}


/* ---------- 10f. The armchair's velvets (from day 4) ----------
   Click (or tap) the armchair: the upholsterer's swatches, a little card of five
   velvets. Each velvet is its own painted picture of the chair, laid exactly over
   the green one and hidden (opacity 0) until chosen. Emerald = the original, no
   picture. The pictures are big and mostly transparent, so like the fairy lights
   they never take clicks: we read the alpha of one of them and check whether the
   click landed on the chair itself. Not saved: a refresh brings back the green. */

const VELVETS = [
  { name: 'emerald',       layer: null },              // the original chair
  { name: 'bordeaux',      layer: 'armchair-bordeaux' },
  { name: 'midnight blue', layer: 'armchair-midnight' },
  { name: 'mustard',       layer: 'armchair-mustard' },
  { name: 'plum',          layer: 'armchair-plum' },
];
const CHAIR_ALPHA = 0.3;

function setupArmchair(currentDay) {
  if (currentDay < 4) return;
  const inner = document.querySelector('.scene__inner');
  const card = document.getElementById('fabric');
  const list = document.getElementById('swatches');
  const nameText = document.getElementById('fabricName');
  const pics = VELVETS.filter(v => v.layer).map(v => document.getElementById(`layer-${v.layer}`));
  pics.forEach(img => img.classList.add('armchair-velvet'));

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden chair-switch';
  button.textContent = 'Choose a velvet for the armchair';
  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => (card.hidden ? open() : close()));
  inner.append(button);

  // Crossfade (400ms) with no green showing halfway. The pictures keep their order:
  // a velvet ABOVE the one on show fades in over it, then the old one goes;
  // a velvet BELOW it appears at once underneath, and the one on top fades away.
  let shown = null;
  const set = (img, on, instant) => {
    if (instant) img.style.transition = 'none';
    img.classList.toggle('is-shown', on);
    if (instant) { void img.offsetWidth; img.style.transition = ''; }
  };
  function wear(velvet) {
    const next = velvet.layer ? document.getElementById(`layer-${velvet.layer}`) : null;
    if (next === shown) return;
    const old = shown;
    shown = next;
    if (next && (!old || pics.indexOf(next) > pics.indexOf(old))) {
      set(next, true);
      if (old) setTimeout(() => { if (shown !== old) set(old, false, true); }, 400);
    } else {
      if (next) set(next, true, true);
      if (old) set(old, false);
    }
  }

  VELVETS.forEach((velvet, i) => {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.className = `swatch swatch--${velvet.name.split(' ')[0]}`;
    swatch.setAttribute('aria-label', `${velvet.name} velvet`);
    swatch.setAttribute('aria-pressed', String(i === 0));
    swatch.addEventListener('click', () => {
      wear(velvet);
      nameText.textContent = `${velvet.name} velvet`;
      list.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-pressed', String(b === swatch)));
    });
    list.append(swatch);
  });

  let openedAt = null;                                 // where the chair was clicked (for placing the card)
  function open(point) {
    openedAt = point || null;
    card.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    place();
    card.focus({ preventScroll: true });
  }
  function close(returnFocus = true) {
    if (card.hidden) return;
    card.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus && !openedAt) button.focus({ preventScroll: true });
  }
  document.getElementById('fabricClose').addEventListener('click', () => close());
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // Clicks on the chair itself (alpha > 0.3 on the bordeaux picture)
  let onChair = () => false;
  pics[0].decode().then(() => {
    onChair = pixelReader(pics[0], 0, CHAIR_ALPHA);
  }).catch(() => { /* no clicks on the picture: the hidden button still works */ });
  // (the book stack's button overlaps the chair's left edge: the chair's pixels win there)
  const free = target => !target.closest('button:not(.reads-spot), a, .fog, .note');
  // the velvet you can really see: not where the reader sits over it (day 21+, 10y)
  const onVelvet = e => free(e.target) && onChair(e.clientX, e.clientY) && !onReader(e.clientX, e.clientY);
  inner.addEventListener('click', e => {
    if (!onVelvet(e)) return;
    card.hidden ? open({ x: e.clientX, y: e.clientY }) : close(false);
  });
  inner.addEventListener('pointermove', e => {
    inner.classList.toggle('is-over-chair', onVelvet(e));
  });
  // A click anywhere else puts the swatches away (but not the click that opens them)
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || e.target === button) return;
    if (onVelvet(e)) return;
    close(false);
  });

  // Desktop: left of the armchair, level with its back. Phones: centred, under the title.
  function place() {
    const r = pics[0].getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left - 24 - w;
    const top = vw < 640 ? 96 : r.top;
    card.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    card.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  window.addEventListener('resize', () => { if (!card.hidden) place(); });
  return (x, y) => onChair(x, y);                      // "is this point on the chair?" (for the book stack)
}


/* ---------- 10g. A wish for Paris (from day 4) ----------
   A paper plane rests on the windowsill. Click it: a slip of paper to write a wish
   on. "fold & fly" folds the paper into the plane, which glides up to the window,
   goes through the glass and climbs over the rooftops (drawn inside the window's
   mask, behind the steam), until it's only a tiny warm star in the sky. Each wish
   adds a star, for this visit only. The wish is never sent or saved anywhere.
   After the candle is blown out, the plane glows softly to invite a click. */

const PLANE = { x: 43, y: 64.19, w: 3.2 };            // on the little book stack, a little in front of the left poinsettia (% of the scene)
const WINDOW_MIDDLE = { x: 50, y: 45 };                 // where it goes through the glass
// The folded plane, nose to the left: top wing, the fold underneath, the near wing's shade.
// The one resting on the books is tilted a little (style.css), over a soft
// contact shadow (only shown on the books, not in flight).
const PLANE_SVG = `<svg viewBox="0 0 40 24" aria-hidden="true" focusable="false">
  <ellipse class="plane__shadow" cx="20" cy="22.6" rx="14" ry="1.6"/>
  <ellipse class="plane__shadow" cx="20" cy="22.4" rx="9" ry="1"/>
  <g class="plane__body">
    <path class="plane__fold" d="M16 15 L38 2 L21 22 Z"/>
    <path class="plane__wing" d="M2 12 L38 2 L16 15 Z"/>
    <path class="plane__shade" d="M2 12 L16 15 L14 18.5 Z"/>
  </g>
</svg>`;

function setupWish(currentDay) {
  if (currentDay < 4) return;
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');
  const sky = document.getElementById('sky');
  const card = document.getElementById('wishCard');
  const text = document.getElementById('wishText');
  const status = document.getElementById('wishStatus');
  placeInScene(sky, WINDOW_GLASS);
  sky.hidden = false;

  // The plane on the sill (a real button)
  const plane = document.createElement('button');
  plane.type = 'button';
  plane.className = 'wish-plane';
  plane.setAttribute('aria-label', 'Write a wish for Paris');
  plane.setAttribute('aria-expanded', 'false');
  plane.innerHTML = PLANE_SVG;
  placeInScene(plane, PLANE);
  document.getElementById('layers').after(plane);     // in the room: under the lamp light and the shade
  plane.addEventListener('click', () => (card.hidden ? open() : close()));

  function open() {
    plane.classList.add('is-used');                    // it has been found: no more glowing invitation
    card.hidden = false;
    card.classList.remove('is-folding');
    plane.setAttribute('aria-expanded', 'true');
    place();
    text.focus({ preventScroll: true });
  }
  function close(returnFocus = true) {
    if (card.hidden) return;
    card.hidden = true;
    plane.setAttribute('aria-expanded', 'false');
    if (returnFocus) plane.focus({ preventScroll: true });
  }
  document.getElementById('wishClose').addEventListener('click', () => close());
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('pointerdown', e => {
    if (!card.hidden && !flying && !card.contains(e.target) && !plane.contains(e.target)) close(false);
  });

  // Desktop: to the right of the plane (so the window stays clear for the flight). Phones: centred.
  function place() {
    const r = plane.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.right + 24;
    const top = vw < 640 ? 96 : r.bottom - h;
    card.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    card.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  window.addEventListener('resize', () => { if (!card.hidden) place(); });

  // fold & fly
  let flying = false;
  document.getElementById('wishFly').addEventListener('click', async () => {
    if (flying) return;
    flying = true;
    const star = nextStar();
    if (reduceMotion) {                                 // no flight: the paper goes, the star appears
      card.hidden = true;
      addStar(star);
      done();
      return;
    }
    whooshSound();
    await foldCard();
    card.hidden = true;
    plane.classList.add('is-away');                    // the plane on the sill is the one that flies
    await flyInside();
    await flyOutside(star);
    done();
  });

  function done() {
    text.value = '';                                   // the wish is gone: nothing is kept
    plane.setAttribute('aria-expanded', 'false');
    plane.classList.remove('is-away');                 // a fresh sheet folded on the sill
    status.textContent = 'Your wish flew out over Paris. A new star is shining in the sky.';
    flying = false;
  }

  // 1. The paper folds into the plane: it closes up, turns, and shrinks onto the sill (0.8s)
  function foldCard() {
    const c = card.getBoundingClientRect();
    const p = plane.getBoundingClientRect();
    const dx = p.left + p.width / 2 - (c.left + c.width / 2);
    const dy = p.top + p.height / 2 - (c.top + c.height / 2);
    card.classList.add('is-folding');
    return card.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'perspective(600px) rotateX(55deg) scale(0.75, 0.5)', opacity: 1, offset: 0.35 },
      { transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) perspective(600px) rotateY(50deg) scale(0.3, 0.2) rotate(-12deg)`, opacity: 0.9, offset: 0.75 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.06) rotate(-20deg)`, opacity: 0 },
    ], { duration: 800, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).finished;
  }

  // A flying copy of the plane, in a box (the room or the sky) whose origin is (ox, oy) in scene %
  function flyer(parent, widthPercent) {
    const el = document.createElement('div');
    el.className = 'plane-flyer';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = PLANE_SVG;
    el.style.width = widthPercent + '%';
    parent.append(el);
    return el;
  }
  const sceneSize = () => ({ w: inner.offsetWidth, h: inner.offsetHeight });

  // 2. In the room: from the sill, a curve up and over to the middle of the glass (1.4s)
  function flyInside() {
    const { w, h } = sceneSize();
    const el = flyer(inner, PLANE.w);
    plane.after(el);
    const p0 = PLANE, c = { x: 61, y: 47 }, p1 = WINDOW_MIDDLE;   // a quadratic curve
    const frames = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      const x = u * u * p0.x + 2 * u * t * c.x + t * t * p1.x;
      const y = u * u * p0.y + 2 * u * t * c.y + t * t * p1.y;
      const tilt = 14 * Math.sin(Math.PI * t) - 6 * t;          // nose up on the climb, then level
      frames.push({ transform: `translate(${x / 100 * w}px, ${y / 100 * h}px) rotate(${tilt}deg) scale(${1 + 0.1 * t})` });
    }
    return el.animate(frames, { duration: 1400, easing: 'ease-in-out' }).finished.then(() => el.remove());
  }

  // 3. Outside: inside the window's mask, it climbs, wobbles and shrinks into a star (3s)
  function flyOutside(star) {
    const { w, h } = sceneSize();
    const gx = x => (x - WINDOW_GLASS.x) / 100 * w;              // scene % → px inside the sky box
    const gy = y => (y - WINDOW_GLASS.y) / 100 * h;
    const el = flyer(sky, PLANE.w / WINDOW_GLASS.w * 100);
    const frames = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const e = 1 - Math.pow(1 - t, 2);                           // slows down as it goes far
      const x = WINDOW_MIDDLE.x + (star.x - WINDOW_MIDDLE.x) * e + Math.sin(t * Math.PI * 3) * 1.2 * (1 - t);
      const y = WINDOW_MIDDLE.y + (star.y - WINDOW_MIDDLE.y) * e;
      const wobble = Math.sin(t * Math.PI * 4) * 7 * (1 - t);
      frames.push({
        transform: `translate(${gx(x)}px, ${gy(y)}px) rotate(${wobble - 4}deg) scale(${1.1 - 1.02 * e})`,
        opacity: t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15,
      });
    }
    const flight = el.animate(frames, { duration: 3000, easing: 'linear' }).finished;
    setTimeout(() => addStar(star), 2700);                        // the star lights as the plane fades
    return flight.then(() => el.remove());
  }

  // Stars: the first one high under the arch, the next ones scattered around it
  let count = 0;
  function nextStar() {
    count += 1;
    if (count === 1) return { x: 50, y: 15 };
    const angle = count * 2.4;                                    // spread them out (golden angle)
    const r = 1.6 + Math.min(count, 12) * 0.55;
    return { x: 50 + Math.cos(angle) * r * 1.4, y: 16 + Math.abs(Math.sin(angle)) * r * 1.6 };
  }
  function addStar(star) {
    const el = document.createElement('span');
    el.className = 'wish-star';
    el.style.left = (star.x - WINDOW_GLASS.x) / WINDOW_GLASS.w * 100 + '%';
    el.style.top = (star.y - WINDOW_GLASS.y) / WINDOW_GLASS.h * 100 + '%';
    el.style.setProperty('--twinkle', `${3.2 + Math.random() * 2.4}s`);
    el.style.setProperty('--twinkle-delay', `${-Math.random() * 4}s`);
    sky.append(el);
  }
}


/* ---------- 10h. Tonight's read (from day 5) ----------
   The stack of books on the floor, left of the armchair, is an invisible button.
   It opens a little card: two questions (the mood, and how long you'll stay up),
   and the bookseller pulls a book off the shelf for you. "another pick" gives the
   next book of the same mood. Nothing is saved or sent anywhere. */

const BOOK_STACK = { x: 53.22, y: 76.50, w: 5.40, h: 13.07 };   // % of the scene

const MOODS = [
  { mood: 'cozy',     answer: 'wrapped in a blanket' },
  { mood: 'dark',     answer: 'a candle and a mystery' },
  { mood: 'romance',  answer: 'a little heart flutter' },
  { mood: 'magical',  answer: 'snow and a bit of magic' },
];
const FEELS = [
  { feel: 'dreamy',   answer: 'slow and dreamy' },
  { feel: 'gripping', answer: 'can’t put it down' },
  { feel: 'light',    answer: 'light and funny' },
];
const LENGTHS = [
  { length: 'short',  answer: 'just a chapter or two' },
  { length: 'medium', answer: 'until the candle burns down' },
  { length: 'long',   answer: 'who needs sleep?' },
];

// mood → its three books, each tagged with how it reads (feel) and how long it is (length)
const BOOKS = {
  cozy: [
    { title: 'Before the Coffee Gets Cold', author: 'Toshikazu Kawaguchi', feel: 'dreamy', length: 'short', note: 'short enough to finish before your tea goes cold.' },
    { title: 'The Little Paris Bookshop', author: 'Nina George', feel: 'dreamy', length: 'medium', note: 'for anyone who believes a book can mend a heart.' },
    { title: 'The Bookshop on the Corner', author: 'Jenny Colgan', feel: 'light', length: 'long', note: 'a whole shop of second chances, best read under a blanket.' },
  ],
  dark: [
    { title: 'The Guest', author: 'Emma Cline', feel: 'dreamy', length: 'short', note: 'keep the lamp on; trust no one at the party.' },
    { title: 'The Silent Patient', author: 'Alex Michaelides', feel: 'gripping', length: 'medium', note: 'you’ll want to read the last page twice.' },
    { title: 'Therapy', author: 'Sebastian Fitzek', feel: 'gripping', length: 'long', note: 'start it early. you won’t stop where you planned.' },
  ],
  romance: [
    { title: 'In a Holidaze', author: 'Christina Lauren', feel: 'light', length: 'short', note: 'a snowed-in cabin and a second chance at Christmas.' },
    { title: 'The Holiday Swap', author: 'Maggie Knox', feel: 'light', length: 'medium', note: 'two sisters, two lives, one very merry mix-up.' },
    { title: 'One Day in December', author: 'Josie Silver', feel: 'dreamy', length: 'long', note: 'best read by candlelight with a warm mug in hand.' },
  ],
  magical: [
    { title: 'The Bear and the Nightingale', author: 'Katherine Arden', feel: 'gripping', length: 'short', note: 'a winter tale for the longest night of the year.' },
    { title: 'The Snow Child', author: 'Eowyn Ivey', feel: 'dreamy', length: 'medium', note: 'quiet as falling snow, and just as hard to forget.' },
    { title: 'The Night Circus', author: 'Erin Morgenstern', feel: 'dreamy', length: 'long', note: 'open it after dark, when the shop lights go low.' },
  ],
};

// The three books of a mood, best first. Score: +2 if it reads the way you like,
// +1 if its length is right, +0.5 if it's one step off. A tie goes to the right length.
const LENGTH_STEPS = ['short', 'medium', 'long'];
function rankBooks(mood, feel, length) {
  const want = LENGTH_STEPS.indexOf(length);
  return BOOKS[mood]
    .map((book, i) => {
      const away = Math.abs(LENGTH_STEPS.indexOf(book.length) - want);
      const score = (book.feel === feel ? 2 : 0) + (away === 0 ? 1 : away === 1 ? 0.5 : 0);
      return { book, score, rightLength: away === 0 ? 1 : 0, i };
    })
    .sort((a, b) => b.score - a.score || b.rightLength - a.rightLength || a.i - b.i)
    .map(entry => entry.book);
}

function setupReads(currentDay, onChair = () => false) {
  if (currentDay < 5) return;
  const inner = document.querySelector('.scene__inner');
  const card = document.getElementById('readsCard');
  const step = document.getElementById('readsStep');

  // The invisible button over the stack (its glow is drawn by style.css on hover / focus)
  const spot = document.createElement('button');
  spot.type = 'button';
  spot.className = 'reads-spot';
  spot.setAttribute('aria-label', 'Ask the bookseller what to read tonight');
  spot.setAttribute('aria-expanded', 'false');
  placeInScene(spot, BOOK_STACK);
  document.getElementById('bookmarks').before(spot);

  // Day 5 only: a little handwritten hint by the stack, until the first click
  let hint = null;
  if (currentDay === 5) {
    hint = document.createElement('p');
    hint.className = 'reads-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'can’t choose tonight’s read?';
    placeInScene(hint, { x: BOOK_STACK.x + BOOK_STACK.w / 2, y: BOOK_STACK.y - 1 });
    spot.after(hint);
  }

  // The quiz: the answers so far, the books in order, and which one is on show
  let answers = {}, ranked = [], pick = 0;

  function show(html, focusSelector) {
    step.innerHTML = html;
    if (!reduceMotion) {
      step.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    const target = step.querySelector(focusSelector);
    if (target && !card.hidden) target.focus({ preventScroll: true });
  }
  const choices = list => list.map((text, i) =>
    `<li><button class="reads__choice" type="button" data-i="${i}">${text}</button></li>`).join('');
  // Three little dots: which question this is
  const dots = n => `<p class="reads__dots" aria-label="question ${n} of 3">${
    [1, 2, 3].map(i => `<span class="${i <= n ? 'is-on' : ''}"></span>`).join('')}</p>`;

  const QUESTIONS = [
    { key: 'mood',   text: 'How does tonight feel?',        options: MOODS.map(m => m.answer),   value: i => MOODS[i].mood },
    { key: 'feel',   text: 'How do you like your stories?', options: FEELS.map(f => f.answer),   value: i => FEELS[i].feel },
    { key: 'length', text: 'How long will you stay up?',    options: LENGTHS.map(l => l.answer), value: i => LENGTHS[i].length },
  ];

  function intro() {
    answers = {};
    show(`<h2 class="note__title" id="readsTitle" tabindex="-1">tonight’s read</h2>
      <p class="note__text">Tell me three things and I’ll pull a book off the shelf for you.</p>
      <button class="reads__ask" type="button" data-go="ask">ask the bookseller</button>`, '#readsTitle');
  }
  function ask(n) {                                   // n = 0, 1, 2
    const q = QUESTIONS[n];
    show(`<h2 class="note__title" id="readsTitle">tonight’s read</h2>
      ${dots(n + 1)}
      <p class="reads__question" id="readsQ" tabindex="-1">${q.text}</p>
      <ul class="reads__choices" data-q="${n}" aria-labelledby="readsQ">${choices(q.options)}</ul>`, '#readsQ');
  }
  function result() {
    const book = ranked[pick];
    show(`<p class="reads__label">the bookseller suggests</p>
      <h2 class="reads__book" id="readsTitle" tabindex="-1">${book.title}</h2>
      <p class="reads__author">${book.author}</p>
      <p class="reads__note">${book.note}</p>
      <p class="reads__more">
        <button class="reads__link" type="button" data-go="another">another pick</button>
        <button class="reads__link" type="button" data-go="restart">start over</button>
      </p>`, '#readsTitle');
    pageSound();
  }

  step.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const list = button.closest('.reads__choices');
    if (list) {
      const n = +list.dataset.q;
      answers[QUESTIONS[n].key] = QUESTIONS[n].value(+button.dataset.i);
      if (n < 2) ask(n + 1);
      else {
        ranked = rankBooks(answers.mood, answers.feel, answers.length);
        pick = 0;
        result();
      }
    }
    else if (button.dataset.go === 'ask') ask(0);
    else if (button.dataset.go === 'another') { pick = (pick + 1) % ranked.length; result(); }
    else if (button.dataset.go === 'restart') { answers = {}; ranked = []; pick = 0; ask(0); }
  });

  function open() {
    if (hint) { hint.remove(); hint = null; }          // found: the hint has done its job
    card.hidden = false;
    spot.setAttribute('aria-expanded', 'true');
    if (!step.firstChild) intro();                     // the first time: the intro (it takes the focus)
    else step.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });   // back where you left off
  }
  function close() {
    if (card.hidden) return;
    card.hidden = true;
    spot.setAttribute('aria-expanded', 'false');
    spot.focus({ preventScroll: true });
  }
  // Its box overlaps the armchair's left edge: there, the chair takes the click (see 10f)
  spot.addEventListener('click', e => {
    if (e.detail && onChair(e.clientX, e.clientY)) return;
    card.hidden ? open() : close();
  });
  spot.addEventListener('pointermove', e => spot.classList.toggle('is-on-chair', onChair(e.clientX, e.clientY)));
  spot.addEventListener('pointerleave', () => spot.classList.remove('is-on-chair'));
  document.getElementById('readsClose').addEventListener('click', close);
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}


/* ---------- 10i. Life in the street, in light (from day 5) ----------
   Through the glass (in #street: masked to the glass, under the steam):
   - now and then a car passes: two soft headlights, or (1 in 3) red tail lights going away;
   - a few windows across the street slowly come on or go off.
   With reduced motion: no car, and the windows stay as they are. */

const CAR = { y: 63, from: 38, to: 63 };                  // % of the scene
// Real windows on the buildings across the street (centre, % of the scene), placed by eye
const STREET_WINDOWS = [
  { x: 52.4, y: 47.4 }, { x: 54.2, y: 47.4 },             // the middle house, top floor
  { x: 52.4, y: 51.0 }, { x: 54.1, y: 51.0 },             // the floor below
  { x: 47.4, y: 47.0 },                                   // the tall house on the left
];
const STREET_WINDOW_SIZE = { w: 0.6, h: 1.3 };

function setupStreetLife(currentDay) {
  if (currentDay < 5) return;
  const street = document.getElementById('street');
  placeInScene(street, WINDOW_GLASS);
  street.hidden = false;

  // From scene % to % of the glass box
  const gx = x => (x - WINDOW_GLASS.x) / WINDOW_GLASS.w * 100;
  const gy = y => (y - WINDOW_GLASS.y) / WINDOW_GLASS.h * 100;
  const random = (min, max) => min + Math.random() * (max - min);

  // The windows: a couple start lit
  const windows = STREET_WINDOWS.map((spot, i) => {
    const el = document.createElement('span');
    el.className = 'lit-window' + (i === 0 || i === 3 ? ' is-on' : '');
    el.style.left = gx(spot.x - STREET_WINDOW_SIZE.w / 2) + '%';
    el.style.top = gy(spot.y - STREET_WINDOW_SIZE.h / 2) + '%';
    el.style.width = (STREET_WINDOW_SIZE.w / WINDOW_GLASS.w * 100) + '%';
    el.style.height = (STREET_WINDOW_SIZE.h / WINDOW_GLASS.h * 100) + '%';
    street.append(el);
    return el;
  });
  if (reduceMotion) return;

  // One window at a time, every 20–40s (skipped while the tab is hidden)
  (function nextWindow() {
    setTimeout(() => {
      if (!document.hidden) windows[Math.floor(Math.random() * windows.length)].classList.toggle('is-on');
      nextWindow();
    }, random(20000, 40000));
  })();

  // A car every 14–22s, ~4s across, easing in and out, fading in and out at the ends
  function passCar() {
    const away = Math.random() < 1 / 3;
    const leftward = Math.random() < 0.5;
    const lane = document.createElement('div');
    lane.className = 'car__lane';
    lane.style.left = gx(CAR.from) + '%';
    lane.style.width = (gx(CAR.to) - gx(CAR.from)) + '%';
    lane.innerHTML = `<div class="car${away ? ' is-going-away' : ''}" style="top:${gy(CAR.y)}%">
      <span class="car__light"></span><span class="car__light"></span><span class="car__wash"></span></div>`;
    street.append(lane);
    const duration = random(3600, 4400);
    const [from, to] = leftward ? ['100%', '0%'] : ['0%', '100%'];
    lane.animate([{ transform: `translateX(${from})` }, { transform: `translateX(${to})` }],
      { duration, easing: 'ease-in-out' });
    lane.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
      { duration }).onfinish = () => lane.remove();
  }
  (function nextCar() {
    setTimeout(() => {
      if (!document.hidden) passCar();
      nextCar();
    }, random(14000, 22000));
  })();
}


/* ---------- 10j. The shop cat (from day 6) ----------
   Madeleine sleeps on the windowsill. One box (.cat-rig) holds her pictures:
   the cushion and cat (still), her body with one ear (.cat-rig__body: it breathes,
   style.css) and her tail resting on the cushion, on top. Now and then her tail
   flicks or her ear twitches. Click her (her own pixels, alpha > 0.3): a meow,
   a twitch and a flick, then, in turn: sleepy z's; a dream bubble; a little heart
   and a slip from the bookseller telling you who she is. */

const CAT_ALPHA = 0.3;
const CAT_HEAD = { x: 47.5, y: 65 };                      // where the z's start (% of the scene)
// The moving parts, in % of the scene, and the point each one turns around (% of itself)
const CAT_PARTS = {
  'cat-body': { x: 47.943, y: 64.534, w: 5.318, h: 4.451, v: 21 },                          // breathes (with the ear)
  'cat-tail': { x: 50.349, y: 66.759, w: 2.950, h: 2.364, origin: '90.8% 35.3%', v: 21 },   // the base of the tail
  'cat-ear':  { x: 49.068, y: 64.743, w: 0.815, h: 1.599, origin: '52.4% 82.6%', v: 21 },   // the base of the ear
};
const CAT_DREAM = { x: 48.5, y: 59 };                     // the dream bubble's centre (% of the scene)
// What she dreams of: tiny line sketches (24×24, ink strokes), in this order
const CAT_DREAMS = [
  // a fish
  `<path d="M3.5 12c3-4.6 9.5-4.6 13 0-3.5 4.6-10 4.6-13 0z"/><path d="M16.5 12l4-3.2v6.4z"/>
   <circle cx="7.6" cy="11.2" r=".7" class="dot"/><path d="M10.5 9.8c.8 1.4.8 3 0 4.4"/>`,
  // a croissant
  `<path d="M2.8 15.2c.6-4.8 4.6-8.4 9.2-8.4s8.6 3.6 9.2 8.4c-1.5-.8-3.2-.9-4.6-.2-.7-2.2-2.5-3.7-4.6-3.7s-3.9 1.5-4.6 3.7c-1.4-.7-3.1-.6-4.6.2z"/>
   <path d="M7.4 9.4l1.7 3.4M16.6 9.4l-1.7 3.4M12 6.8v4.6"/>`,
  // a bowl of milk
  `<path d="M3.5 12.5h17c-.3 4-3.9 7-8.5 7s-8.2-3-8.5-7z"/><path d="M5.5 12.5c2.2-1.1 10.8-1.1 13 0"/>
   <path d="M9.5 19.4h5"/><path d="M12 5.6c-1 1.4-1.2 2.6 0 3.3 1.2-.7 1-1.9 0-3.3z"/>`,
  // a ball of yarn
  `<circle cx="11" cy="12" r="6.5"/><path d="M5.6 9.2c3.4.6 7.6 3.6 9.6 8.4M4.8 13.4c3.2-.2 7 1.6 8.6 5M8.2 6.2c3 1.6 6 5.4 7 9.8"/>
   <path d="M17 14.6c2 .6 3.4 2.4 3 5"/>`,
];
const Z_SIZES = [11, 14, 18];                             // px when the scene is 1611px wide (a 1440×900 screen)

function setupCat(currentDay) {
  if (currentDay < 6) return;
  const inner = document.querySelector('.scene__inner');
  const img = document.getElementById('layer-cat');
  const slip = document.getElementById('catSlip');
  if (!img) return;

  // The rig: a box exactly where the cat picture was; the picture fills it, the parts sit inside
  const box = LAYERS.cat;
  const rig = document.createElement('div');
  rig.className = 'cat-rig';
  placeInScene(rig, box);
  if (img.classList.contains('is-new')) { img.classList.remove('is-new'); rig.classList.add('is-new'); }
  img.replaceWith(rig);
  img.classList.add('cat-rig__cat');
  img.removeAttribute('style');
  rig.append(img);
  // A part, placed in its parent's box (parent = the rig, or the body group)
  const fit = (el, p, parent) => {
    el.style.left = `${(p.x - parent.x) / parent.w * 100}%`;
    el.style.top = `${(p.y - parent.y) / parent.h * 100}%`;
    el.style.width = `${p.w / parent.w * 100}%`;
    el.style.height = `${p.h / parent.h * 100}%`;
  };
  const part = (name, into, parent) => {
    const p = CAT_PARTS[name];
    const el = document.createElement('img');
    el.className = 'cat-rig__part';
    el.id = `layer-${name}`;
    el.src = `assets/objects/${name}.webp?v=${p.v}`;
    el.alt = '';
    el.decoding = 'async';
    fit(el, p, parent);
    if (p.origin) el.style.transformOrigin = p.origin;
    into.append(el);
    return el;
  };
  // The body group (body + ear) breathes; the tail stays outside it, on top
  const bodyBox = CAT_PARTS['cat-body'];
  const body = document.createElement('div');
  body.className = 'cat-rig__body';
  fit(body, bodyBox, box);
  rig.append(body);
  part('cat-body', body, bodyBox).classList.add('cat-rig__body-img');
  const ear = part('cat-ear', body, bodyBox);
  const tail = part('cat-tail', rig, box);

  // Tail: a slow, lazy flick (the tip lifts), sometimes a smaller one after it.
  // Ear: a quick twitch, sometimes two. Never both at the very same moment.
  let tailBusyUntil = 0, earBusyUntil = 0;
  function flick(twice = Math.random() < 1 / 3, deg = 4, duration = 1400) {
    const frames = deg => [{ rotate: '0deg' }, { rotate: `${deg}deg` }, { rotate: '0deg' }];
    const first = tail.animate(frames(deg), { duration, easing: 'ease-in-out' });
    let ends = duration;
    if (twice) {
      first.onfinish = () => tail.animate(frames(2), { duration: 1000, easing: 'ease-in-out' });
      ends += 1000;
    }
    tailBusyUntil = performance.now() + ends;
  }
  function twitch(twice = Math.random() < 1 / 3) {
    const once = { duration: 370, easing: 'ease-out' };
    const frames = [{ rotate: '0deg' }, { rotate: '-10deg', offset: 120 / 370 }, { rotate: '0deg' }];
    const first = ear.animate(frames, once);
    if (twice) first.onfinish = () => ear.animate(frames, once);
    earBusyUntil = performance.now() + (twice ? 740 : 370);
  }
  const random = (min, max) => min + Math.random() * (max - min);
  // Each waits its turn: if the other one is moving, it goes a moment after it ends
  function every(min, max, run, otherBusyUntil) {
    setTimeout(function tryNow() {
      const wait = otherBusyUntil() - performance.now();
      if (wait > 0) return setTimeout(tryNow, wait + 300);
      if (!document.hidden) run();
      every(min, max, run, otherBusyUntil);
    }, random(min, max));
  }
  if (!reduceMotion) {
    every(6000, 12000, () => flick(), () => earBusyUntil);
    every(8000, 15000, () => twitch(), () => tailBusyUntil);
  }

  // Her meow (one at a time: a click while she's meowing is just a pet)
  const meow = new Audio('assets/meow.mp3');
  meow.preload = 'auto';
  meow.volume = 0.5;
  function meowOnce() {
    if (!sound.on || !meow.paused) return;
    meow.currentTime = 0;
    meow.play().catch(() => {});
  }

  let onCat = () => false;
  img.decode().then(() => { onCat = pixelReader(img, 0, CAT_ALPHA); }).catch(() => {});
  // The glass's steam lies over her: on her pixels, a click is a pet, not a wipe
  const free = target => !target.closest('button, a, .note');
  const over = e => free(e.target) && !onPlant(e.clientX, e.clientY) && onCat(e.clientX, e.clientY);   // the plants stand in front of her

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden cat-pet';
  button.textContent = 'Pet the shop cat';
  button.addEventListener('click', () => pet());
  inner.append(button);

  // Three pets, three different things, then it starts again:
  // 1 sleepy z's · 2 a dream bubble · 3 a double twitch, a big lazy flick, a heart and the slip
  let pets = 0;
  function pet() {
    meowOnce();
    pets = pets % 3 + 1;
    const third = pets === 3;
    if (!reduceMotion) {
      twitch(third);
      third ? flick(false, 6, 1800) : flick(false);
    }
    if (pets === 1) sleepyZs();
    if (pets === 2) dream();
    if (third) { heart(); openSlip(); }
  }

  // The dream bubble: three little circles rise from her head, then a cloud with a sketch
  // of what she's dreaming of (a different one each time, in this order)
  let dreams = 0;
  function dream() {
    const scale = inner.getBoundingClientRect().width / 1611;
    const sketch = CAT_DREAMS[dreams++ % CAT_DREAMS.length];
    const group = document.createElement('div');
    group.className = 'cat-dream';
    group.setAttribute('aria-hidden', 'true');
    inner.append(group);
    const appear = (el, delay, from, to = 1) => el.animate(reduceMotion
      ? [{ opacity: 0 }, { opacity: to }]
      : [{ opacity: 0, transform: `scale(${from})` }, { opacity: to, transform: 'scale(1)' }],
      { duration: 320, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' });
    // The circles, from her head upwards, growing
    [{ x: 47.95, y: 63.6, d: 4 }, { x: 48.15, y: 62.6, d: 6 }, { x: 48.35, y: 61.5, d: 8 }].forEach((c, i) => {
      const dot = document.createElement('span');
      dot.className = 'cat-dream__dot';
      placeInScene(dot, c);
      dot.style.width = dot.style.height = `${c.d * scale}px`;
      group.append(dot);
      appear(dot, i * 220, 0.4, 0.92);
    });
    // The cloud and the sketch inside it
    const cloud = document.createElement('div');
    cloud.className = 'cat-dream__cloud';
    placeInScene(cloud, CAT_DREAM);
    cloud.style.width = `${64 * scale}px`;
    cloud.innerHTML = `<svg class="cat-dream__shape" viewBox="0 0 64 44">
        <path d="M16 40C8 40 3 35 3 29c0-5 3.5-9 8.5-9.8C12 11 18 5 26 5c5.5 0 10 2.6 12.5 6.6 1.8-.9 3.8-1.4 6-1.4 7 0 12.5 5.2 12.8 11.8 3.4 1.3 5.7 4.4 5.7 8.2 0 5.3-4.4 9.8-9.8 9.8z"/></svg>
      <svg class="cat-dream__sketch" viewBox="0 0 24 24">${sketch}</svg>`;
    group.append(cloud);
    appear(cloud, 3 * 220 + 80, 0.6);
    // ~2.5s, then everything fades (and shrinks a little) together
    group.animate(reduceMotion
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: `translateY(${-6 * scale}px)` }],
      { duration: 600, delay: 3 * 220 + 400 + 2500, easing: 'ease-in', fill: 'forwards' })
      .onfinish = () => group.remove();
  }

  // Three z's, small to larger, drifting up and a little right from her head
  function sleepyZs() {
    const scale = inner.getBoundingClientRect().width / 1611;
    Z_SIZES.forEach((size, i) => {
      const z = document.createElement('span');
      z.className = 'cat-z';
      z.setAttribute('aria-hidden', 'true');
      z.textContent = 'z';
      z.style.fontSize = `${size * scale}px`;
      placeInScene(z, CAT_HEAD);
      inner.append(z);
      const up = (26 + i * 12) * scale, right = (6 + i * 7) * scale;
      const frames = reduceMotion
        ? [{ opacity: 0 }, { opacity: 0.6 }, { opacity: 0 }]
        : [{ opacity: 0, transform: 'translate(0, 0)' },
           { opacity: 0.6, offset: 0.3 },
           { opacity: 0, transform: `translate(${right}px, ${-up}px)` }];
      z.animate(frames, { duration: 1800, delay: i * 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' })
        .onfinish = () => z.remove();
    });
  }

  // A single small heart, floating up from her head
  function heart() {
    const scale = inner.getBoundingClientRect().width / 1611;
    const h = document.createElement('span');
    h.className = 'cat-z cat-heart';
    h.setAttribute('aria-hidden', 'true');
    h.textContent = '♡';
    h.style.fontSize = `${16 * scale}px`;
    placeInScene(h, CAT_HEAD);
    inner.append(h);
    const frames = reduceMotion
      ? [{ opacity: 0 }, { opacity: 0.6 }, { opacity: 0 }]
      : [{ opacity: 0, transform: 'translate(0, 0)' },
         { opacity: 0.6, offset: 0.3 },
         { opacity: 0, transform: `translate(${4 * scale}px, ${-44 * scale}px)` }];
    h.animate(frames, { duration: 2000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' })
      .onfinish = () => h.remove();
  }

  // The slip: above the cat on desktop, centred under the title on phones
  let slipFrom = null;
  function openSlip() {
    slipFrom = document.activeElement;
    slip.hidden = false;
    const r = img.getBoundingClientRect();
    const w = slip.offsetWidth, h = slip.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left + r.width / 2 - w / 2;
    const top = vw < 640 ? 96 : r.top - h - 16;
    slip.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    slip.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  function closeSlip() {
    if (slip.hidden) return;
    slip.hidden = true;
    if (slip.contains(document.activeElement) && slipFrom) slipFrom.focus({ preventScroll: true });
  }
  document.getElementById('catSlipClose').addEventListener('click', closeSlip);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSlip(); });
  document.addEventListener('pointerdown', e => {
    if (slip.hidden || slip.contains(e.target) || over(e)) return;
    closeSlip();
  });

  // Over her: the steam doesn't get the press, the cursor is a pointer, a click is a pet
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => inner.classList.toggle('is-over-cat', over(e)));
  inner.addEventListener('click', e => { if (over(e)) pet(); });
}


/* ---------- 10k. The record player (from day 7) ----------
   Click it (its own pixels, alpha > 0.3): the needle drops with a little crackle and
   the first record plays. Click again: it fades out and the next one starts (five,
   then back to the first). The ✕ beside it stops the music. While it plays, the
   record's label turns at 33 rpm, a soft sheen turns on the vinyl, tiny notes rise,
   and the wall lights and fairy lights breathe with it. Nothing downloads before
   the first click (preload "none"). The sound toggle and a hidden tab pause it. */

const PLAYER_ALPHA = 0.3;
const PLAYER_VOLUME = 0.45;
const PLAYER_TRACKS = [1, 2, 3, 4, 5].map(n => `assets/track${n}.mp3`);
const RPM_33 = 60000 / 33;                                // one turn, in ms
// In % of the scene: the vinyl (an ellipse: a circle seen at an angle), its label,
// where the notes rise from, and the ✕ that stops the music
const PLAYER_VINYL = { x: 11.92, y: 73.85, rx: 4.78, ry: 1.25 };
const PLAYER_LABEL = { x: 10.210, y: 73.199, w: 3.455, h: 0.862, v: 21 };
const PLAYER_NOTES = { x: 11.9, y: 72.5 };
const PLAYER_STOP = { x: 18.6, y: 63 };

function setupRecordPlayer(currentDay) {
  if (currentDay < 7) return;
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');
  const img = document.getElementById('layer-recordplayer');
  if (!img) return;
  // Once it has arrived, drop the arrival animation so the hover glow can show
  img.addEventListener('animationend', () => img.classList.remove('is-new'), { once: true });

  // A disc lying on the platter: a square box, squashed on Y into the ellipse, clipped
  // to it. What turns inside it (rotate) turns in perspective.
  function disc(className, cx, cy, w, h, child) {
    const el = document.createElement('div');
    el.className = `vinyl ${className}`;
    el.setAttribute('aria-hidden', 'true');
    el.style.left = `${cx}%`;
    el.style.top = `${cy}%`;
    el.style.width = `${w}%`;
    el.style.setProperty('--squash', (h / w) * (SCENE.height / SCENE.width));
    el.append(child);
    return el;
  }
  const label = document.createElement('img');
  label.src = `assets/objects/record-label.webp?v=${PLAYER_LABEL.v}`;
  label.alt = '';
  label.decoding = 'async';
  const sheen = document.createElement('span');
  const L = PLAYER_LABEL, V = PLAYER_VINYL;
  img.after(
    disc('vinyl--label', L.x + L.w / 2, L.y + L.h / 2, L.w, L.h, label),
    disc('vinyl--sheen', V.x, V.y, V.rx * 2, V.ry * 2, sheen),
  );

  // Turning: one endless 33 rpm turn each, whose speed (playbackRate) eases up and down
  const spins = reduceMotion ? [] : [label, sheen].map(el =>
    el.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: RPM_33, iterations: Infinity }));
  spins.forEach(a => { a.playbackRate = 0; });
  let speed = 0, speedRaf = 0;
  function spinTo(target, ms) {
    cancelAnimationFrame(speedRaf);
    const from = speed, t0 = performance.now();
    const ease = target > from ? p => 1 - (1 - p) ** 3 : p => (1 - Math.cos(Math.PI * p)) / 2;
    const step = now => {
      const p = Math.min(1, (now - t0) / ms);
      speed = from + (target - from) * ease(p);
      spins.forEach(a => { a.playbackRate = speed; });
      if (p < 1) speedRaf = requestAnimationFrame(step);
    };
    speedRaf = requestAnimationFrame(step);
  }

  // The ✕ that stops the music (the same one as on the cards)
  const stop = document.createElement('button');
  stop.type = 'button';
  stop.className = 'note__close player-stop';
  stop.setAttribute('aria-label', 'Stop the music');
  stop.textContent = '✕';
  stop.hidden = true;
  placeInScene(stop, PLAYER_STOP);
  inner.append(stop);
  stop.addEventListener('click', () => halt());

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden player-play';
  button.textContent = 'Play a record';
  button.addEventListener('click', () => press());
  inner.append(button);

  // The music itself
  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = PLAYER_VOLUME;
  let track = 0, playing = false, fadeRaf = 0, notesTimer = 0;
  const load = () => { audio.src = PLAYER_TRACKS[track]; };
  // Play only when the record is on, the sound is on and the tab is visible
  function syncAudio() {
    const want = playing && sound.on && !document.hidden && !phoneUp;
    if (want && audio.paused) {
      if (!audio.getAttribute('src')) load();
      audio.volume = PLAYER_VOLUME;
      audio.play().catch(() => {});
    } else if (!want && !audio.paused) audio.pause();
  }
  function fadeOut(done) {
    cancelAnimationFrame(fadeRaf);
    if (audio.paused) { done(); return; }
    const from = audio.volume, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / 600);
      audio.volume = from * (1 - p);
      if (p < 1) { fadeRaf = requestAnimationFrame(step); return; }
      audio.pause();
      audio.volume = PLAYER_VOLUME;
      done();
    };
    fadeRaf = requestAnimationFrame(step);
  }
  audio.addEventListener('ended', () => { track = (track + 1) % PLAYER_TRACKS.length; load(); syncAudio(); });
  document.addEventListener('visibilitychange', syncAudio);
  document.addEventListener('phone:line', syncAudio);       // it waits while someone is on the telephone (10q2)
  // The speaker toggle (top right) flips sound.on in its own click handler: check after it
  document.getElementById('soundToggle').addEventListener('click', () => setTimeout(syncAudio));

  function press() {
    if (!playing) begin();
    else fadeOut(() => { track = (track + 1) % PLAYER_TRACKS.length; load(); syncAudio(); });
  }
  function begin() {
    playing = true;
    scene.classList.add('is-music');
    stop.hidden = false;
    button.textContent = 'Play the next record';
    spinTo(1, 1000);
    if (!reduceMotion) { note(); notesTimer = setInterval(() => { if (!document.hidden) note(); }, 1500); }
    if (!sound.on) return;
    needleSound();
    // Start the record inside the click (so phones allow it), muted, and let it
    // really play once the needle has landed (~0.55s)
    if (!audio.getAttribute('src')) load();
    audio.muted = true;
    const t0 = performance.now();
    audio.play().then(() => {
      audio.pause();
      audio.muted = false;
      setTimeout(syncAudio, Math.max(0, 550 - (performance.now() - t0)));
    }).catch(() => { audio.muted = false; });
  }
  function halt() {
    if (!playing) return;
    playing = false;
    scene.classList.remove('is-music');
    if (stop.contains(document.activeElement)) button.focus({ preventScroll: true });
    stop.hidden = true;
    button.textContent = 'Play a record';
    spinTo(0, 1500);
    clearInterval(notesTimer);
    fadeOut(() => {});
  }

  // The needle landing: a short soft thump, then a little crackle and hiss (made, not a file)
  function needleSound() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime, rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.ceil(rate * 0.6), rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const s = i / rate;
      let v = (Math.random() * 2 - 1) * 0.18;                       // hiss
      if (s < 0.03) v += (Math.random() * 2 - 1) * (1 - s / 0.03);   // the needle touching down
      if (Math.random() < 0.0015) v += (Math.random() < 0.5 ? -1 : 1) * 0.8;   // crackles
      data[i] = v;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2200;
    filter.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    noise.connect(filter).connect(gain).connect(out);
    noise.start(t);
  }

  // A tiny note rising from the record and drifting up-left
  function note() {
    const scale = inner.getBoundingClientRect().width / 1611;
    const n = document.createElement('span');
    n.className = 'music-note';
    n.setAttribute('aria-hidden', 'true');
    n.textContent = Math.random() < 0.5 ? '♪' : '♫';
    n.style.fontSize = `${(13 + Math.random() * 5) * scale}px`;
    placeInScene(n, { x: PLAYER_NOTES.x + (Math.random() - 0.5) * 1.2, y: PLAYER_NOTES.y });
    inner.append(n);
    const up = (50 + Math.random() * 22) * scale, left = (10 + Math.random() * 16) * scale;
    n.animate([
      { opacity: 0, transform: 'translate(0, 0)' },
      { opacity: 0.55, offset: 0.25 },
      { opacity: 0, transform: `translate(${-left}px, ${-up}px)` },
    ], { duration: 3800, easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)', fill: 'both' }).onfinish = () => n.remove();
  }

  // Over it: the cursor is a pointer and it glows softly; a click is a press
  let onPlayer = () => false;
  img.decode().then(() => { onPlayer = pixelReader(img, 0, PLAYER_ALPHA); }).catch(() => {});
  const over = e => !e.target.closest('button, a, .note') && !onTree(e.clientX, e.clientY) && !onPhone(e.clientX, e.clientY) && onPlayer(e.clientX, e.clientY);   // the tree and the phone stand in front
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => {
    const on = over(e);
    inner.classList.toggle('is-over-player', on);
    img.classList.toggle('is-hover', on);
  });
  inner.addEventListener('pointerleave', () => { inner.classList.remove('is-over-player'); img.classList.remove('is-hover'); });
  inner.addEventListener('click', e => { if (over(e)) { e.stopPropagation(); press(); } });
}


/* ---------- 10l. The poinsettias (from day 7) ----------
   Two étoiles de Noël on the windowsill, in front of the cat. Hover one: just the
   pointer. Click one: it sways once, slowly, and a red bract comes loose, swirls
   down to the sill, rests and fades. The first time (once per visit), a slip says what the French call them. */

const PLANT_ALPHA = 0.3;
const SILL_Y = 68.8;                                      // where a falling leaf lands (% of the scene)
const STAR_SLIP_KEY = 'librairie-de-noel:star-slip';
// One bract: an elongated, pointed red oval, a little darker at its base,
// with a central vein and four faint pairs of side veins
const BRACT_SVG = `<svg viewBox="0 0 10 22" aria-hidden="true" focusable="false">
  <path class="bract__leaf" d="M5 .6C8.4 5 9 11.5 5 21.4 1 11.5 1.6 5 5 .6z"/>
  <path class="bract__base" d="M5 21.4C2.8 17.4 2.4 14.6 2.6 13.4Q5 14.8 7.4 13.4C7.6 14.6 7.2 17.4 5 21.4z"/>
  <path class="bract__vein" d="M5 3v17.6"/>
  <path class="bract__side" d="M5 7.2l2-1.6M5 7.2l-2-1.6M5 10.6l2.5-1.8M5 10.6l-2.5-1.8M5 14l2.4-1.6M5 14l-2.4-1.6M5 17.2l1.8-1.2M5 17.2l-1.8-1.2"/>
</svg>`;
let onReader = () => false;                               // the armchair asks this: someone may be sitting in it (day 21+)
let onPlant = () => false;                                // the cat asks this: the plants stand in front of her

function setupPoinsettias(currentDay) {
  if (currentDay < 7) return;
  const inner = document.querySelector('.scene__inner');
  const slip = document.getElementById('starSlip');
  const plants = ['poinsettia-left', 'poinsettia-right']
    .map(name => ({ name, img: document.getElementById(`layer-${name}`), hit: () => false, spots: [] }))
    .filter(p => p.img);

  // Each plant: its pixels (for the pointer) and the red spots of its upper leaves (where a leaf can come loose)
  plants.forEach(p => p.img.decode().then(() => {
    p.hit = pixelReader(p.img, 0, PLANT_ALPHA);
    const w = p.img.naturalWidth, h = p.img.naturalHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const o = canvas.getContext('2d');
    o.drawImage(p.img, 0, 0);
    const d = o.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h * 0.5; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const i = (y * w + x) * 4;
        if (d[i + 3] > 220 && d[i] > 110 && d[i] > d[i + 1] * 1.8 && d[i] > d[i + 2] * 1.5) p.spots.push([x / w, y / h]);
      }
    }
  }).catch(() => {}));
  const at = e => e.target.closest('button, a, .note') ? undefined : plants.find(p => p.hit(e.clientX, e.clientY));
  onPlant = (x, y) => plants.some(p => p.hit(x, y));

  // Hover: only the pointer cursor
  inner.addEventListener('pointermove', e => inner.classList.toggle('is-over-plant', !!at(e)));
  inner.addEventListener('pointerdown', e => { if (at(e)) e.stopPropagation(); }, true);
  inner.addEventListener('click', e => {
    const p = at(e);
    if (!p) return;
    e.stopPropagation();
    touch(p);
  });
  // For keyboards and screen readers: a real (hidden) button for each plant
  plants.forEach((p, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'visually-hidden';
    button.textContent = `Touch the ${i ? 'right' : 'left'} poinsettia`;
    button.addEventListener('click', () => touch(p));
    inner.append(button);
  });

  // Click: one slow, gentle sway around the bottom of the pot, and a leaf shakes loose
  // as it reaches the far side
  function touch(p) {
    if (reduceMotion) dropLeaf(p);
    else {
      p.img.animate([{ rotate: '0deg' }, { rotate: '0.4deg' }, { rotate: '0deg' }], { duration: 1600, easing: 'ease-in-out' });
      setTimeout(() => dropLeaf(p), 800);
    }
    let seen = false;
    try { seen = sessionStorage.getItem(STAR_SLIP_KEY) === '1'; sessionStorage.setItem(STAR_SLIP_KEY, '1'); } catch { /* fine */ }
    if (!seen && slip.hidden) openSlip(p);
  }

  // A bract comes loose from the upper leaves and swirls down to the sill
  function dropLeaf(p) {
    const box = LAYERS[p.name];
    const [sx, sy] = p.spots.length ? p.spots[Math.floor(Math.random() * p.spots.length)] : [0.5, 0.25];
    const x = box.x + sx * box.w, y = box.y + sy * box.h;
    const r = inner.getBoundingClientRect();
    const scale = r.width / 1611;
    const leaf = document.createElement('span');
    leaf.className = 'bract';
    leaf.setAttribute('aria-hidden', 'true');
    leaf.innerHTML = BRACT_SVG;
    leaf.style.width = `${10 * scale}px`;
    placeInScene(leaf, { x, y });
    inner.append(leaf);
    const side = Math.random() < 0.5 ? -1 : 1;
    const fall = (SILL_Y - y) / 100 * r.height - 5 * scale;      // it lands lying down: half its width above the sill
    const drift = side * (8 + Math.random() * 10) * scale;
    const turn = side * (270 + (Math.random() - 0.5) * 30);      // ends lying on its side
    const rest = `translate(${drift * 0.3}px, ${fall}px) rotate(${turn}deg)`;
    if (reduceMotion) {
      leaf.style.transform = rest;
      leaf.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'both' });
    } else {
      leaf.animate([
        { transform: 'translate(0, 0) rotate(0deg)' },
        { transform: `translate(${drift}px, ${fall * 0.3}px) rotate(${turn * 0.35}deg)`, offset: 0.3 },
        { transform: `translate(${-drift * 0.5}px, ${fall * 0.65}px) rotate(${turn * 0.7}deg)`, offset: 0.65 },
        { transform: rest },
      ], { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
    }
    leaf.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 2200 + 1500, fill: 'forwards' })
      .onfinish = () => leaf.remove();
  }

  // The slip: above the plant on desktop, centred under the title on phones
  let slipFrom = null;
  function openSlip(p) {
    slipFrom = document.activeElement;
    slip.hidden = false;
    const r = p.img.getBoundingClientRect();
    const w = slip.offsetWidth, h = slip.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left + r.width / 2 - w / 2;
    const top = vw < 640 ? 96 : r.top - h - 16;
    slip.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    slip.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  function closeSlip() {
    if (slip.hidden) return;
    slip.hidden = true;
    if (slip.contains(document.activeElement) && slipFrom) slipFrom.focus({ preventScroll: true });
  }
  document.getElementById('starSlipClose').addEventListener('click', closeSlip);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSlip(); });
  document.addEventListener('pointerdown', e => {
    if (slip.hidden || slip.contains(e.target) || at(e)) return;
    closeSlip();
  });
}


/* ---------- 10m. The globe (from day 8) ----------
   The big globe on the top-left shelf is part of the room picture. Click it (an
   ellipse over the sphere): a sprite of 24 frames is laid exactly over it and steps
   through two whole turns, fast then slower (~40 → 6 frames a second, ~2.2s), with
   a soft tick on each frame that fades as it slows. It stops on frame 0 (the globe
   as it is in the room), the sprite hides, and a postcard tells you a Christmas
   tradition from somewhere. The 12 places come in a shuffled order and don't repeat
   until all 12 have been shown (this visit only). */

const GLOBE = { x: 17.042, y: 13.282, w: 4.930, h: 12.517, v: 21 };   // the sprite's box (% of the scene)
const GLOBE_SPHERE = { cx: 54.9, cy: 43.9, rx: 41, ry: 34 };           // the sphere, in % of that box
const GLOBE_FRAMES = 24;
const GLOBE_TURNS = 2;                                    // whole turns, so it stops on frame 0
const GLOBE_SPIN_MS = 2200;
const GLOBE_FPS = { start: 40, end: 6 };
const GLOBE_BAG_KEY = 'librairie-de-noel:globe-bag';
const TRADITIONS = [
  { place: 'Iceland', greeting: 'Gleðileg jól', text: 'On Christmas Eve Icelanders give each other books and spend the night reading. They call it Jólabókaflóð, the Christmas book flood.' },
  { place: 'Japan', greeting: 'Merī Kurisumasu', text: 'Christmas Eve is a night for couples, and many families order a bucket of fried chicken for Christmas dinner.' },
  { place: 'Norway', greeting: 'God jul', text: 'On Christmas Eve, brooms are hidden away so that witches and mischievous spirits can’t fly off on them.' },
  { place: 'Catalonia', greeting: 'Bon Nadal', text: 'Children feed a smiling log called Caga Tió all December, then tap it with sticks on Christmas Eve until it “gives” sweets.' },
  { place: 'Ukraine', greeting: 'Veseloho Rizdva', text: 'Trees are hung with little spider-web ornaments, a sign of good luck from an old folk tale.' },
  { place: 'Italy', greeting: 'Buon Natale', text: 'On the night of 5 January, La Befana, a kind old witch on a broom, fills children’s stockings with sweets, or coal.' },
  { place: 'Sweden', greeting: 'God jul', text: 'At 3 pm on Christmas Eve, much of the country sits down to watch the same Disney cartoon special, Kalle Anka, a tradition that goes back decades.' },
  { place: 'Greece', greeting: 'Kalá Christoúgenna', text: 'Next to the tree, many homes light a little decorated boat, and old stories warn of the mischievous kallikántzari who visit for twelve days.' },
  { place: 'Mexico', greeting: 'Feliz Navidad', text: 'For nine nights before Christmas, Las Posadas fill the streets with candlelit processions, songs and piñatas.' },
  { place: 'Provence, France', greeting: 'Joyeux Noël', text: 'After the Christmas Eve supper, families set out thirteen desserts, from nougat to dried fruit.' },
  { place: 'Poland', greeting: 'Wesołych Świąt', text: 'At the Christmas Eve supper, an extra place is set at the table for an unexpected guest.' },
  { place: 'Venezuela', greeting: 'Feliz Navidad', text: 'In Caracas, people roller-skate to the early-morning Christmas masses in the days before Christmas.' },
];
let onGlobe = () => false;                                // the fairy lights ask this: the globe wins over a bulb

function setupGlobe(currentDay) {
  if (currentDay < 8) return;
  const inner = document.querySelector('.scene__inner');
  const card = document.getElementById('globeCard');

  // The sprite, exactly over the globe, hidden while idle
  const sprite = document.createElement('div');
  sprite.className = 'globe-spin';
  sprite.setAttribute('aria-hidden', 'true');
  placeInScene(sprite, GLOBE);
  const src = `assets/objects/globe-spin.webp?v=${GLOBE.v}`;
  sprite.style.backgroundImage = `url("${src}")`;
  const glow = document.createElement('div');
  glow.className = 'globe-glow';
  glow.setAttribute('aria-hidden', 'true');
  placeInScene(glow, {
    x: GLOBE.x + GLOBE.w * GLOBE_SPHERE.cx / 100,
    y: GLOBE.y + GLOBE.h * GLOBE_SPHERE.cy / 100,
    w: GLOBE.w * GLOBE_SPHERE.rx / 100 * 2 * 1.8,
  });
  document.getElementById('layers').prepend(glow, sprite);   // in the room, under everything that arrives later
  const ready = new Promise(resolve => {                   // load the strip now, so the first spin never flickers
    const pre = new Image();
    pre.onload = pre.onerror = resolve;
    pre.src = src;
  });

  // The sphere: an ellipse in the sprite's box
  onGlobe = (x, y) => {
    const r = sprite.getBoundingClientRect();
    const dx = (x - (r.left + r.width * GLOBE_SPHERE.cx / 100)) / (r.width * GLOBE_SPHERE.rx / 100);
    const dy = (y - (r.top + r.height * GLOBE_SPHERE.cy / 100)) / (r.height * GLOBE_SPHERE.ry / 100);
    return dx * dx + dy * dy <= 1;
  };
  const over = e => !e.target.closest('button, a, .note') && onGlobe(e.clientX, e.clientY);
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => {
    const on = over(e);
    inner.classList.toggle('is-over-globe', on);
    glow.classList.toggle('is-hover', on);
  });
  inner.addEventListener('pointerleave', () => { inner.classList.remove('is-over-globe'); glow.classList.remove('is-hover'); });
  inner.addEventListener('click', e => { if (over(e)) spin(); });

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden';
  button.textContent = 'Spin the globe';
  button.addEventListener('click', () => spin());
  inner.append(button);

  // The spin: the frame rate falls from 40 to 6 a second (ease-out). F(p) = frames done
  // at p (0 → 1), scaled so it lands exactly on GLOBE_TURNS whole turns.
  const total = GLOBE_FRAMES * GLOBE_TURNS;
  const seconds = GLOBE_SPIN_MS / 1000;
  const k = (GLOBE_FPS.start - GLOBE_FPS.end) / (total / seconds - GLOBE_FPS.end) - 1;   // the curve's shape
  const rate = p => GLOBE_FPS.end + (GLOBE_FPS.start - GLOBE_FPS.end) * (1 - p) ** k;
  const done = p => seconds * (GLOBE_FPS.end * p + (GLOBE_FPS.start - GLOBE_FPS.end) * (1 - (1 - p) ** (k + 1)) / (k + 1));
  const show = frame => { sprite.style.backgroundPositionX = `${frame / (GLOBE_FRAMES - 1) * 100}%`; };
  let spinning = false;
  async function spin() {
    if (spinning) return;
    if (reduceMotion) { postcard(); return; }
    spinning = true;
    closeCard();
    await ready;
    show(0);
    sprite.classList.add('is-spinning');
    const t0 = performance.now();
    let last = 0;
    await new Promise(resolve => {
      const step = now => {
        const p = Math.min(1, (now - t0) / GLOBE_SPIN_MS);
        const count = p < 1 ? Math.floor(done(p)) : total;
        if (count !== last) {
          last = count;
          show(count % GLOBE_FRAMES);
          tick(rate(p) / GLOBE_FPS.start);
        }
        if (p < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    sprite.classList.remove('is-spinning');               // frame 0 = the globe in the room: no jump
    spinning = false;
    postcard();
  }

  // A soft tick (made, not a file), quieter as the globe slows
  function tick(level) {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2400, t);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.012);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.004 + 0.016 * level, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.035);
  }

  // The places: a shuffled bag, refilled only once all 12 have been shown
  let lastPlace = -1;
  function nextPlace() {
    let bag = [];
    try { bag = JSON.parse(sessionStorage.getItem(GLOBE_BAG_KEY)) || []; } catch { /* fine */ }
    if (!Array.isArray(bag) || !bag.length) {
      bag = TRADITIONS.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag[0] === lastPlace) bag.push(bag.shift());    // a new round never starts with the last place
    }
    const index = bag.shift();
    lastPlace = index;
    try { sessionStorage.setItem(GLOBE_BAG_KEY, JSON.stringify(bag)); } catch { /* fine */ }
    return TRADITIONS[index] || TRADITIONS[0];
  }

  // The postcard: beside the globe on desktop, centred under the title on phones
  let cardFrom = null;
  function postcard() {
    const t = nextPlace();
    document.getElementById('globePlace').textContent = t.place;
    document.getElementById('globeGreeting').textContent = t.greeting;
    document.getElementById('globeText').textContent = t.text;
    cardFrom = document.activeElement;
    card.hidden = false;
    card.style.animation = 'none';                        // replay the fade-in for each new place
    void card.offsetWidth;
    card.style.animation = '';
    const r = sprite.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.right + 16;
    const top = vw < 640 ? 96 : r.top;
    card.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    card.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  function closeCard() {
    if (card.hidden) return;
    card.hidden = true;
    if (card.contains(document.activeElement) && cardFrom) cardFrom.focus({ preventScroll: true });
  }
  document.getElementById('globeClose').addEventListener('click', closeCard);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || over(e)) return;
    closeCard();
  });
}


/* ---------- 10n. The tree and its star (from day 9) ----------
   The tree arrives with its bulbs unlit and its star lying on the floor by the
   parcels, glowing softly. Drag the star (mouse or finger) up to the tree top:
   near its home a faint light shows where it goes; let go there and it snaps on
   with a little "ting", and the tree's lights come on from the top down. Let go
   anywhere else and it glides back to the floor. Not remembered: on every visit
   the tree starts unlit and the star waits on the floor again (the ornaments do
   stay, see 10o). From day 12 the star is simply on top and the tree lit. Keyboards: a hidden button does it all.
   On day 9 only, the parcels can be tried: they shake, jingle, and a slip says
   not yet. */

const TREE = { x: 19.546, y: 23.331, w: 26.320, h: 73.853 };   // % of the scene (= LAYERS['tree-base'])
const STAR = { x: 28.96, y: 16.3, w: 4.35, v: 22 };           // its home on the tree top (% of the scene)
const STAR_FLOOR = { x: 22.5, y: 75.0, rotate: -18 };            // where it waits: on the large left parcel (the cracker has the right one)
const STAR_FLOOR_PHONE = { x: 47.5, y: 73.2, rotate: -18 };      // phones: on the floor right of the receipt strip (clear of the cracker, which ends at 46.5)
const STAR_SNAP = 6;                                           // % of the scene width: close enough to drop it
try { localStorage.removeItem('librairie-de-noel:star-placed'); } catch { /* the star isn't remembered any more: clear the old key */ }
const GIFTS_ALPHA = 0.3;
let onTree = () => false;                                      // the record player and the bulbs behind ask this
let onCracker = () => false;                                   // the parcels under it ask this (day 14+)
let onPresentBox = () => false;                                // the gift from a link sits in front of the cracker (day 15+)

// A handwritten hint in the room, centred on something. On phones the panorama shows
// only part of the room: the hint slides sideways (--nudge) to stay on screen.
function keepHintOnScreen(hint) {
  const stage = document.getElementById('stage');
  const keepOnScreen = () => {
    if (!hint.isConnected) return;
    hint.style.setProperty('--nudge', '0px');
    const r = hint.getBoundingClientRect();
    const view = stage.getBoundingClientRect();
    const left = Math.max(view.left, 0) + 8, right = Math.min(view.right, window.innerWidth) - 8;
    const nudge = r.left < left ? left - r.left : r.right > right ? right - r.right : 0;
    hint.style.setProperty('--nudge', `${nudge}px`);
  };
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; keepOnScreen(); }); } };
  // It follows the room's own opening scroll (centring on the window), then stops as soon as
  // the visitor touches the room: from there it stays put in the room, with its star
  stage.addEventListener('scroll', queue, { passive: true });
  const stop = () => stage.removeEventListener('scroll', queue);
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(type =>
    stage.addEventListener(type, stop, { once: true, passive: true }));
  window.addEventListener('resize', queue);
  document.fonts.ready.then(queue);
  queue();
}

function setupTree(currentDay) {
  if (currentDay < 9) return;
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');
  const base = document.getElementById('layer-tree-base');
  const gifts = document.getElementById('layer-gifts');
  if (!base) return;
  const phone = window.matchMedia('(max-width: 639px)').matches;
  const STAR_REST = phone ? STAR_FLOOR_PHONE : STAR_FLOOR;

  // The lit bulbs go into one box over the tree, so the sweep can reveal them together
  const lights = document.createElement('div');
  lights.className = 'tree-lights';
  lights.setAttribute('aria-hidden', 'true');
  placeInScene(lights, TREE);
  const glows = ['a', 'b', 'c'].map(g => document.getElementById(`layer-tree-glow-${g}`)).filter(Boolean);
  base.after(lights);
  glows.forEach(img => {
    placeInScene(img, { x: 0, y: 0, w: 100, h: 100 });
    lights.append(img);
  });

  // The tree and its parcels stand in front of what is behind them
  let hitTree = () => false, hitGifts = () => false;
  base.decode().then(() => { hitTree = pixelReader(base, 0, 0.3); }).catch(() => {});
  if (gifts) gifts.decode().then(() => { hitGifts = pixelReader(gifts, 0, GIFTS_ALPHA); }).catch(() => {});
  onTree = (x, y) => hitTree(x, y) || hitGifts(x, y);

  // Has the star been placed already? Days 9–11: every visit it starts on the floor.
  // From day 12 it is simply on the tree, lit (on a phone there is enough to find already)
  let placed = currentDay >= 12;

  // The star: sized and placed at its home; on the floor it is moved with translate
  const star = document.createElement('img');
  star.className = 'tree-star';
  star.src = `assets/objects/star.webp?v=${STAR.v}`;
  star.alt = 'A golden filigree star for the top of the tree.';
  star.decoding = 'async';
  star.draggable = false;
  placeInScene(star, STAR);
  const starH = STAR.w * (420 / 373) * (SCENE.width / SCENE.height);   // its height in % of the scene (373×420 picture)
  const home = { x: STAR.x + STAR.w / 2, y: STAR.y + starH / 2 };     // its centre on the tree
  // move = offset from home in % of the scene; translate wants % of the star's own size
  const moveTo = (dx, dy) => { star.style.translate = `${dx / STAR.w * 100}% ${dy / starH * 100}%`; };
  const floor = { dx: STAR_REST.x - STAR.x, dy: STAR_REST.y - STAR.y };
  if (gifts) gifts.after(star); else lights.after(star);

  // Where it goes: a faint light at the tree top
  const halo = document.createElement('div');
  halo.className = 'star-halo';
  halo.setAttribute('aria-hidden', 'true');
  placeInScene(halo, { x: home.x, y: home.y, w: STAR.w * 2.6 });
  star.before(halo);

  // Every day: a handwritten hint right above the star, centred on it (it follows STAR_REST).
  // On phones the panorama shows only part of the room: the hint is nudged sideways once, so it
// starts on screen, then stays with the star as the room is panned.
  let hint = null;
  if (!placed) {
    hint = document.createElement('p');
    hint.className = 'star-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'the tree is waiting\nfor its star';   // two short lines
    placeInScene(hint, { x: STAR_REST.x + STAR.w / 2, y: STAR_REST.y - 1 });   // its bottom: ~1% above the star's top
    star.after(hint);
    keepHintOnScreen(hint);
  }

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden tree-star-place';
  button.textContent = 'Place the star on the tree';
  inner.append(button);

  moveTo(floor.dx, floor.dy);
  star.style.rotate = `${STAR_REST.rotate}deg`;
  star.classList.add('is-waiting');
  button.addEventListener('click', () => place());
  if (placed) {                                       // already up there: no drag, no ting, the tree lit
    star.classList.remove('is-waiting');
    star.classList.add('is-placed');
    star.style.rotate = '0deg';
    moveTo(0, 0);
    button.remove();
    lights.classList.add('is-lit', 'is-settled');
  }

  // --- Dragging ---
  let drag = null;
  star.addEventListener('pointerdown', e => {
    if (placed || e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();                              // not a wipe of the steam, not a pan
    try { star.setPointerCapture(e.pointerId); } catch { /* fine */ }
    const r = scene.getBoundingClientRect();
    const s = star.getBoundingClientRect();          // where it is now, even mid-glide (its centre doesn't care about the tilt)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, r,
             dx: (s.left + s.width / 2 - r.left) / r.width * 100 - home.x,
             dy: (s.top + s.height / 2 - r.top) / r.height * 100 - home.y,
             last: [e.clientX, e.clientY] };
    star.classList.add('is-dragging');               // no glide from here on
    showTreeTop();
    star.style.translate = `${drag.dx / STAR.w * 100}% ${drag.dy / starH * 100}%`;   // stop a glide where it is
    star.classList.remove('is-waiting');
    star.style.rotate = '0deg';
    if (hint) hint.classList.add('is-gone');
  });
  // Follow the pointer. Measured against the scene where it is now, so the star stays
  // under the finger even while the panorama glides (phones, below)
  function follow(clientX, clientY) {
    const r = scene.getBoundingClientRect();
    const dx = drag.dx + ((clientX - r.left) - (drag.x - drag.r.left)) / r.width * 100;
    const dy = drag.dy + ((clientY - r.top) - (drag.y - drag.r.top)) / r.height * 100;
    moveTo(dx, dy);
    halo.classList.toggle('is-near', near(dx, dy));
    drag.now = { dx, dy };
    drag.last = [clientX, clientY];
  }
  star.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    follow(e.clientX, e.clientY);
  });
  // On a phone the tree top can be off screen: when a drag starts, the panorama
  // glides once so the star and the tree top are both in view
  const stage = document.getElementById('stage');
  stage.addEventListener('scroll', () => { if (drag && drag.last) follow(...drag.last); });
  function showTreeTop() {
    if (stage.scrollWidth <= stage.clientWidth * 1.05) return;
    const r = scene.getBoundingClientRect();
    const s = star.getBoundingClientRect();
    const homeX = r.left + home.x / 100 * r.width;
    if (homeX > 24 && homeX < stage.clientWidth - 24) return;   // already in view
    const middle = (homeX + s.left + s.width / 2) / 2;
    stage.scrollTo({ left: stage.scrollLeft + middle - stage.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const now = drag.now || { dx: drag.dx, dy: drag.dy };
    drag = null;
    star.classList.remove('is-dragging');
    halo.classList.remove('is-near');
    if (e.type === 'pointerup' && near(now.dx, now.dy)) place(now);
    else back();
  };
  star.addEventListener('pointerup', drop);
  star.addEventListener('pointercancel', drop);

  // Near home? Distance between the star's centre and home, in % of the scene width
  function near(dx, dy) {
    const ratio = SCENE.height / SCENE.width;           // a % of the height, in widths
    return Math.hypot(dx, dy * ratio) < STAR_SNAP;
  }

  // Back to the floor (a glide; at once with reduced motion)
  function back() {
    star.style.rotate = `${STAR_REST.rotate}deg`;
    moveTo(floor.dx, floor.dy);
    star.classList.add('is-waiting');
    if (hint) hint.classList.remove('is-gone');
  }

  // On the tree: snap, a tiny bounce, a ting, then the lights from the top down
  function place(from = floor) {
    if (placed) return;
    placed = true;
    star.classList.remove('is-waiting');
    star.classList.add('is-placed');
    if (hint) hint.classList.add('is-gone');
    if (document.activeElement === button) document.getElementById('stage').focus({ preventScroll: true });   // keep the keyboard in the room
    button.remove();
    star.style.transition = 'none';                     // the snap below does the moving
    star.style.rotate = '0deg';
    moveTo(0, 0);
    if (!reduceMotion) {
      const fx = `${from.dx / STAR.w * 100}% ${from.dy / starH * 100}%`;
      star.animate([
        { translate: fx, scale: 1 },
        { translate: '0% 0%', scale: 1.08, offset: 0.6 },
        { translate: '0% 0%', scale: 0.97, offset: 0.8 },
        { translate: '0% 0%', scale: 1 },
      ], { duration: from === floor ? 700 : 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    tingSound();
    setTimeout(() => settle(), reduceMotion ? 150 : 380);
    scene.dispatchEvent(new CustomEvent('star-placed'));   // the presents' hint waits for this (10o)
  }

  // The tree lit (the fairy lights come on with it if they were off)
  function settle() {
    star.classList.add('is-placed');
    star.classList.remove('is-waiting');
    star.style.transition = 'none';
    star.style.rotate = '0deg';
    moveTo(0, 0);
    button.remove();
    const lightsSwitch = document.querySelector('.lights-switch');
    if (lightsSwitch && lightsSwitch.getAttribute('aria-pressed') === 'false') lightsSwitch.click();
    if (reduceMotion) {
      lights.classList.add('is-lit', 'is-settled');
      lights.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
      return;
    }
    requestAnimationFrame(() => lights.classList.add('is-lit'));
    lights.addEventListener('transitionend', () => lights.classList.add('is-settled'), { once: true });
  }

  // A soft "ting": two bell partials, fading slowly
  function tingSound() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    const t = ctx.currentTime;
    [[1568, 0.05], [2352, 0.025], [3136, 0.012]].forEach(([f, peak]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }

  // --- The parcels: day 9 a shake, a jingle and a slip (not yet); from day 10 they open (10o) ---
  if (!gifts) return;
  const over = e => !e.target.closest('button, a, .note, .tree-star, .ornament') && !onPhone(e.clientX, e.clientY) && !onCracker(e.clientX, e.clientY) && !onPresentBox(e.clientX, e.clientY) && hitGifts(e.clientX, e.clientY);
  inner.addEventListener('pointermove', e => inner.classList.toggle('is-over-gifts', over(e)));
  inner.addEventListener('click', e => { if (over(e)) tryGifts(); });

  const giftsButton = document.createElement('button');
  giftsButton.type = 'button';
  giftsButton.className = 'visually-hidden gifts-try';
  giftsButton.textContent = currentDay === 9 ? 'Peek at the parcels under the tree' : 'Open a present under the tree';
  giftsButton.addEventListener('click', () => tryGifts());
  inner.append(giftsButton);

  let shaking = null;
  function shakeGifts() {
    if (reduceMotion || shaking) return;
    gifts.style.transformOrigin = '50% 100%';
    shaking = gifts.animate([
      { rotate: '0deg' }, { rotate: '-1.5deg' }, { rotate: '1.5deg' },
      { rotate: '-1deg' }, { rotate: '0.6deg' }, { rotate: '0deg' },
    ], { duration: 500, easing: 'ease-in-out' });
    shaking.onfinish = () => { shaking = null; };
  }
  const workshop = currentDay >= 10 ? setupOrnaments(currentDay, { gifts, lights, star }) : null;
  function tryGifts() {
    shakeGifts();
    if (presentView.open) { presentView.open(); return; }    // a gift link is open: the parcels lead to it
    if (workshop) { workshop.openGift(); return; }
    jingleSound();
    openSlip();
  }
  if (workshop) return;                                // no "not yet" slip from day 10
  const slip = document.getElementById('giftSlip');

  // A soft jingle: a few little bells, close together
  function jingleSound() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    const t0 = ctx.currentTime;
    [2637, 3136, 2794, 3520, 2960].forEach((f, i) => {
      const t = t0 + i * 0.055 + Math.random() * 0.02;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.018, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  // The slip: above the parcels on desktop, centred under the title on phones
  let slipFrom = null;
  function openSlip() {
    slipFrom = document.activeElement;
    slip.hidden = false;
    const r = gifts.getBoundingClientRect();
    const w = slip.offsetWidth, h = slip.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left + r.width / 2 - w / 2;
    const top = vw < 640 ? 96 : r.top - h - 16;
    slip.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    slip.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  function closeSlip() {
    if (slip.hidden) return;
    slip.hidden = true;
    if (slip.contains(document.activeElement) && slipFrom) slipFrom.focus({ preventScroll: true });
  }
  document.getElementById('giftSlipClose').addEventListener('click', closeSlip);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSlip(); });
  document.addEventListener('pointerdown', e => {
    if (slip.hidden || slip.contains(e.target) || over(e)) return;
    closeSlip();
  });
}


/* ---------- 10o. The ornament workshop (from day 10) ----------
   Open a present under the tree: a shake, a soft pop, a few warm sparks, then the
   workshop card. Choose a shape, a colour and a pattern (a live preview shows it),
   then "hang it on the tree": the ornament floats by the presents, and you drag it
   onto one of the tree's 14 hooks (a free hook nearby glows). It snaps on and swings.
   Drag a hung ornament off the tree to take it down. Saved for the next visits. */

const ORNAMENT_KEY = 'librairie-de-noel:ornaments';
const ORNAMENT_W = 1.7;                                   // % of the scene width
const ORNAMENT_SNAP = 5;                                  // % of the scene width: close enough to a hook
let ornamentClink = () => {};                             // the hang sound, shared with the gift's tree (set in setupOrnaments)
const ORNAMENT_FLOAT = { x: 48.4, y: 75.5 };              // where a new one waits: on the floor, right of the presents (clear of the cracker)
const ORNAMENT_HOOKS = [                                  // where each loop hangs (% of the scene)
  [31.54, 33.47], [27.90, 39.55], [34.70, 40.42], [30.33, 46.94], [25.72, 53.03], [36.88, 52.16], [32.27, 57.37],
  [24.51, 63.02], [39.31, 61.28], [27.90, 70.41], [34.21, 70.41], [39.55, 73.02], [22.81, 77.36], [31.06, 77.36],
];
const ORNAMENT_SHAPES = ['ball', 'drop', 'star', 'bell', 'gingerbread', 'house', 'book', 'eiffel'];
const SHAPE_LABELS = { gingerbread: 'gingerbread man', house: 'little house', book: 'tiny book', eiffel: 'Eiffel Tower' };
const ORNAMENT_COLOURS = {                                // the glass, and the colour its pattern is drawn in
  red:   { glass: '--ornament-red',   label: 'deep red',     pattern: '--ornament-cream',       ink: 0.7 },
  cream: { glass: '--ornament-cream', label: 'pearl cream',  pattern: '--ornament-pattern-red', ink: 0.85 },
  plum:  { glass: '--ornament-plum',  label: 'plum velvet',  pattern: '--ornament-cream',       ink: 0.7 },
  gold:  { glass: '--ornament-gold',  label: 'antique gold', pattern: '--ornament-pattern-red', ink: 0.85 },
};
const ORNAMENT_PATTERNS = ['plain', 'stripes', 'dots', 'snowflake', 'fleur'];
const PATTERN_LABELS = { plain: 'plain', stripes: 'thin stripes', dots: 'dots', snowflake: 'snowflake', fleur: 'fleur-de-lis' };

// The saved ornaments: [{ hook, shape, colour, pattern }]. Kept small and separate,
// so other parts (the gift link) can read and write them too.
function getOrnaments() {
  try {
    const list = JSON.parse(localStorage.getItem(ORNAMENT_KEY) || '[]');
    return Array.isArray(list) ? list.filter(o => o && Number.isInteger(o.hook) && o.hook >= 0 && o.hook < ORNAMENT_HOOKS.length
      && ORNAMENT_SHAPES.includes(o.shape) && o.colour in ORNAMENT_COLOURS && ORNAMENT_PATTERNS.includes(o.pattern)) : [];
  } catch { return []; }
}
function setOrnaments(list) {
  try { localStorage.setItem(ORNAMENT_KEY, JSON.stringify(list.map(({ hook, shape, colour, pattern }) => ({ hook, shape, colour, pattern })))); }
  catch { /* no storage: they stay for this visit */ }
}

// One ornament as SVG markup. viewBox 40 × 74: thread 0–12, wire loop, brass cap, glass body.
// body: true = just the cap and the glass (for the small option buttons).
let ornamentCount = 0;
const ORNAMENT_BODIES = {
  ball: '<circle cx="20" cy="45" r="17"/>',
  drop: '<path d="M20 26 C 30 26, 36 36, 34 46 C 32 56, 24 63, 20 72 C 16 63, 8 56, 6 46 C 4 36, 10 26, 20 26 Z"/>',
  star: '<path d="M20 25 L 25.3 37.8 L 38.8 38.9 L 28.5 47.8 L 31.6 61 L 20 53.9 L 8.4 61 L 11.5 47.8 L 1.2 38.9 L 14.7 37.8 Z"/>',
  bell: '<path d="M20 26 C 11 26, 9.5 35, 9.5 45 C 9.5 53, 6.5 57, 3 61 L 37 61 C 33.5 57, 30.5 53, 30.5 45 C 30.5 35, 29 26, 20 26 Z"/>',
  // The novelties: one outline each, so the rim draws cleanly
  gingerbread: '<path d="M17 37 C 12 36, 12.6 24.6, 20 24.6 C 27.4 24.6, 28 36, 23 37 L 33 39 C 37.4 40, 37.4 45.4, 33 45.4 L 26 45.4 L 31 63 C 32.2 68.4, 26 69.6, 24.8 65.4 L 20 55.5 L 15.2 65.4 C 14 69.6, 7.8 68.4, 9 63 L 14 45.4 L 7 45.4 C 2.6 45.4, 2.6 40, 7 39 Z"/>',
  house: '<path d="M20 22.6 L 36.4 38.4 L 32 38.4 V 66 H 8 V 38.4 L 3.6 38.4 Z"/>',
  book: '<rect x="8" y="24" width="23" height="44.5" rx="1.6"/>',
  eiffel: '<path d="M20 21 L 21.2 31 L 23 31 L 23 33 L 22.4 33 L 24.6 47 L 27 47 L 27 49.5 L 26 49.5 L 32 70 L 26.5 70 C 25 61.5, 15 61.5, 13.5 70 L 8 70 L 14 49.5 L 13 49.5 L 13 47 L 15.4 47 L 17.6 33 L 17 33 L 17 31 L 18.8 31 Z"/>',
};
const ORNAMENT_CENTRE = { ball: 45, drop: 45, star: 45, bell: 46, gingerbread: 46, house: 52, book: 47, eiffel: 46 };
// Where a pattern may go (the walls of the house, the book's cover); the whole body otherwise
const ORNAMENT_PATTERN_AREA = {
  house: '<rect x="8" y="38.4" width="24" height="27.6"/>',
  book: '<rect x="8" y="28.4" width="23" height="40"/>',
};
// The small highlight for the novelties, kept inside the shape: [cx, cy, rx, ry]
const NOVELTY_SHINE = { gingerbread: [16.6, 29.4, 2, 2.8], house: [11.6, 43, 1.8, 3.8], book: [12, 37, 1.5, 6], eiffel: [18.7, 43, 0.7, 6] };
function noveltyDetails(shape, { pattern, colour }) {
  // Icing is cream (a warm white on the plain biscuit); on cream it would vanish, so it takes the deep red
  const icing = colour === 'cream' && !(shape === 'gingerbread' && pattern === 'plain') ? 'var(--ornament-pattern-red)' : 'var(--icing)';
  if (shape === 'gingerbread') {
    const zig = x => `M${x} 59.6 l1.3 1.6 l1.3 -1.6 l1.3 1.6`;
    return `<g fill="none" style="stroke: ${icing}" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round">
      <path d="M32 39.6 V 44.8 M8 39.6 V 44.8 ${zig(10.3)} ${zig(25.8)} M17.4 32.2 Q 20 34.8, 22.6 32.2"/>
    </g>
    <g style="fill: ${icing}"><circle cx="17.8" cy="29.6" r="0.8"/><circle cx="22.2" cy="29.6" r="0.8"/><circle cx="20" cy="43" r="1.1"/><circle cx="20" cy="48.4" r="1.1"/></g>`;
  }
  if (shape === 'house') {
    return `<path d="M20 22.6 L 36.4 38.4 L 3.6 38.4 Z" style="fill: color-mix(in srgb, var(--h-wall) 78%, var(--glass-deep))"/>
    <path d="M4.2 38.2 L 20 23.4 L 35.8 38.2" fill="none" style="stroke: ${icing}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M8.6 34.4 q 0.6 2.4, 1.2 0 M13.4 30 q 0.6 2.6, 1.2 0 M25.4 30 q 0.6 2.6, 1.2 0 M30.2 34.4 q 0.6 2.4, 1.2 0" fill="none" style="stroke: ${icing}" stroke-width="1.1" stroke-linecap="round"/>
    <circle cx="20" cy="45.4" r="3.1" style="fill: var(--window-light)" opacity="0.75"/>
    <path d="M20 42.3 V 48.5 M16.9 45.4 H 23.1" style="stroke: color-mix(in srgb, var(--h-wall) 50%, var(--glass-deep))" stroke-width="0.6"/>
    <path d="M16.6 66 V 57.4 A 3.4 3.4 0 0 1 23.4 57.4 V 66 Z" style="fill: color-mix(in srgb, var(--h-wall) 55%, var(--glass-deep))"/>`;
  }
  if (shape === 'book') {
    return `<path d="M31 25.6 H 33.2 Q 34 25.6, 34 26.4 V 67.6 Q 34 68.4, 33.2 68.4 H 31 Z" style="fill: var(--ornament-cream)"/>
    <path d="M31.6 28 V 66 M32.4 28 V 66 M33.2 28 V 66" style="stroke: var(--glass-rim)" stroke-width="0.25" opacity="0.7"/>
    <rect x="8" y="24" width="23" height="4.4" rx="1.4" style="fill: color-mix(in srgb, var(--h-wall) 60%, var(--glass-deep))"/>
    <path d="M8.4 26.2 H 30.6" style="stroke: var(--brass-light)" stroke-width="0.5" opacity="0.6"/>
    <path d="M31 25.6 H 33.2 Q 34 25.6, 34 26.4 V 67.6 Q 34 68.4, 33.2 68.4 H 31" fill="none" style="stroke: var(--glass-rim)" stroke-width="0.8"/>`;
  }
  if (shape === 'eiffel') {
    return `<path d="M17.2 34 L 22.4 44.6 M22.8 34 L 17.6 44.6 M15.2 50.4 L 24.2 59 M24.8 50.4 L 15.8 59 M18.8 26 L 21 30.4 M14 49.5 H 26 M15.6 47 H 24.4" fill="none" style="stroke: var(--icing)" stroke-width="0.4" opacity="0.4"/>`;
  }
  return '';
}
const FLEUR = 'M0 -7 C 2 -4.5, 2.4 -2.4, 0 0.6 C -2.4 -2.4, -2 -4.5, 0 -7 Z M0.6 1 C 2.4 -1.2, 5 -1.6, 5.6 0.6 C 6.2 2.6, 4 3.6, 2.8 2.4 C 3.8 2.2, 4 1, 3 0.8 C 2 0.7, 1.4 2, 1 3.4 Z M-0.6 1 C -2.4 -1.2, -5 -1.6, -5.6 0.6 C -6.2 2.6, -4 3.6, -2.8 2.4 C -3.8 2.2, -4 1, -3 0.8 C -2 0.7, -1.4 2, -1 3.4 Z M-3.2 3.6 H 3.2 V 4.8 H -3.2 Z M-0.9 4.8 H 0.9 L 0.5 7 H -0.5 Z';

function ornamentSVG({ shape, colour, pattern }, { body = false } = {}) {
  const id = `orn${++ornamentCount}`;
  const c = ORNAMENT_COLOURS[colour];
  const novelty = shape in NOVELTY_SHINE;
  // The plain gingerbread man is a biscuit; with a pattern he takes the chosen colour
  const glass = shape === 'gingerbread' && pattern === 'plain' ? 'var(--gingerbread)' : `var(${c.glass})`, ink = `var(${c.pattern})`;
  const cy = ORNAMENT_CENTRE[shape];
  let motif = '';
  if (shape === 'eiffel') {
    // patterns don't apply to the tower
  } else if (pattern === 'stripes') {
    for (let y = 26; y <= 72; y += 5) motif += `<rect x="0" y="${y}" width="40" height="1.3"/>`;
  } else if (pattern === 'dots') {
    for (let y = 28, row = 0; y <= 72; y += 6.5, row++) {
      for (let x = row % 2 ? 6 : 2.5; x <= 40; x += 7) motif += `<circle cx="${x}" cy="${y}" r="1.35"/>`;
    }
  } else if (pattern === 'snowflake') {
    let arms = '';
    for (let a = 0; a < 6; a++) arms += `<g transform="rotate(${a * 60})"><path d="M0 0 V -9 M0 -5.5 L -2.6 -8 M0 -5.5 L 2.6 -8 M0 -2.6 L -1.6 -4.2 M0 -2.6 L 1.6 -4.2"/></g>`;
    motif = `<g transform="translate(20 ${cy})" fill="none" stroke-width="1.1" stroke-linecap="round" style="stroke: ${ink}">${arms}</g>`;
  } else if (pattern === 'fleur') {
    motif = `<path transform="translate(20 ${cy}) scale(1.15)" d="${FLEUR}"/>`;
  }
  const bodyShape = ORNAMENT_BODIES[shape];
  const shine = NOVELTY_SHINE[shape];
  return `<svg viewBox="${body ? '0 16 40 58' : '0 0 40 74'}" aria-hidden="true" focusable="false" style="--h-wall: ${glass}">
  <defs>
    <radialGradient id="${id}g" cx="0.36" cy="0.3" r="0.78">
      <stop offset="0" style="stop-color: color-mix(in srgb, ${glass} 55%, white)"/>
      <stop offset="0.45" style="stop-color: ${glass}"/>
      <stop offset="1" style="stop-color: color-mix(in srgb, ${glass} 55%, var(--glass-deep))"/>
    </radialGradient>
    <radialGradient id="${id}h" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" style="stop-color: var(--glass-shine)"/>
      <stop offset="1" style="stop-color: white; stop-opacity: 0"/>
    </radialGradient>
    <radialGradient id="${id}w" cx="0.85" cy="0.55" r="0.6">
      <stop offset="0" style="stop-color: var(--window-light); stop-opacity: 0.15"/>
      <stop offset="1" style="stop-color: var(--window-light); stop-opacity: 0"/>
    </radialGradient>
    <linearGradient id="${id}b" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" style="stop-color: var(--brass-dark)"/>
      <stop offset="0.45" style="stop-color: var(--brass-light)"/>
      <stop offset="1" style="stop-color: var(--brass-dark)"/>
    </linearGradient>
    <clipPath id="${id}c">${bodyShape}</clipPath>
    <clipPath id="${id}p">${ORNAMENT_PATTERN_AREA[shape] || bodyShape}</clipPath>
  </defs>
  ${body ? '' : '<line x1="20" y1="0" x2="20" y2="13" style="stroke: var(--thread)" stroke-width="0.6"/>'}
  <ellipse cx="20" cy="16.4" rx="2.2" ry="2.6" fill="none" style="stroke: var(--brass-light)" stroke-width="0.9"/>
  <g style="fill: url(#${id}g)">${bodyShape}</g>
  <g clip-path="url(#${id}p)" style="fill: ${ink}" opacity="${c.ink}">${motif}</g>
  ${novelty ? noveltyDetails(shape, { pattern, colour }) : ''}
  <rect class="ornament__warm" x="0" y="22" width="40" height="52" clip-path="url(#${id}c)" style="fill: url(#${id}w)"/>
  <g fill="none" style="stroke: var(--glass-rim)" stroke-width="${novelty ? 0.9 : 1.2}">${bodyShape}</g>
  ${novelty
    ? `<ellipse cx="${shine[0]}" cy="${shine[1]}" rx="${shine[2]}" ry="${shine[3]}" clip-path="url(#${id}c)" style="fill: url(#${id}h)"/>`
    : `<ellipse cx="${shape === 'star' ? 16 : 14}" cy="${cy - (shape === 'star' ? 4 : 8)}" rx="3.2" ry="4.5" transform="rotate(-28 ${shape === 'star' ? 16 : 14} ${cy - 8})" style="fill: url(#${id}h)"/>`}
  <rect x="16.4" y="18.6" width="7.2" height="${shape === 'star' ? 7 : 7.6}" rx="1.2" style="fill: url(#${id}b)"/>
  <rect x="16.4" y="20.6" width="7.2" height="0.7" style="fill: var(--brass-dark)" opacity="0.6"/>
</svg>`;
}

function setupOrnaments(currentDay, { gifts, lights, star }) {
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');
  const stage = document.getElementById('stage');
  const card = document.getElementById('workshop');
  const maker = document.getElementById('workshopMaker');
  const full = document.getElementById('workshopFull');
  const preview = document.getElementById('workshopPreview');
  const hangButton = document.getElementById('workshopHang');

  // The ornaments sit over the tree's lights and under the star (and the presents)
  const layer = document.createElement('div');
  layer.className = 'ornaments';
  lights.after(layer);
  const hookGlow = document.createElement('div');
  hookGlow.className = 'hook-glow';
  hookGlow.setAttribute('aria-hidden', 'true');
  layer.append(hookGlow);

  ornamentClink = clinkSound;
  const hung = [];                                        // { el, hook, shape, colour, pattern }
  let floating = null;                                    // the new one, waiting by the presents
  const save = () => { if (!presentView.gift) setOrnaments(hung); };   // a gift's tree is never saved over the visitor's own
  const freeHooks = except => ORNAMENT_HOOKS.map((_, i) => i).filter(i => i === except || !hung.some(o => o.hook === i));

  // An ornament element at a point (its loop, in % of the scene)
  function make(o) {
    const el = document.createElement('div');
    el.className = 'ornament';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = ornamentSVG(o);
    el.firstElementChild.style.display = 'block';
    el.firstElementChild.style.width = '100%';
    el.firstElementChild.style.height = 'auto';
    layer.append(el);
    const item = { ...o, el };
    attachDrag(item);
    return item;
  }
  function putAt(item, x, y) {
    item.el.style.left = `${x}%`;
    item.el.style.top = `${y}%`;
    item.el.classList.toggle('is-warm-left', x > 31);   // the warm side faces the middle of the tree
  }

  // The ones already made (earlier visits), or the sender's while a gift is open
  function hangSaved() {
    shownOrnaments().forEach(o => {
      if (hung.some(h => h.hook === o.hook)) return;
      const item = make(o);
      putAt(item, ...ORNAMENT_HOOKS[o.hook]);
      hung.push(item);
    });
  }
  hangSaved();
  refreshOrnaments = () => {
    hung.splice(0).forEach(o => o.el.remove());
    hangSaved();
  };

  // --- Swinging: a damped pendulum around the hook ---
  function swing(item, size = 1) {
    if (reduceMotion || !item.el.isConnected) return;
    const a = 9 * size;
    item.el.getAnimations().forEach(an => { if (an.id === 'swing') an.cancel(); });
    const an = item.el.animate([
      { rotate: '0deg' }, { rotate: `${a}deg` }, { rotate: `${-a * 0.62}deg` },
      { rotate: `${a * 0.36}deg` }, { rotate: `${-a * 0.18}deg` }, { rotate: `${a * 0.07}deg` }, { rotate: '0deg' },
    ], { duration: 1500 * Math.max(0.7, Math.min(size + 0.3, 1)), easing: 'ease-in-out' });
    an.id = 'swing';
  }
  // Idle life: now and then one of them stirs
  if (!reduceMotion) {
    const idle = () => setTimeout(() => {
      const still = hung.filter(o => !o.dragging);
      if (still.length && !document.hidden) swing(still[Math.floor(Math.random() * still.length)], 0.22);
      idle();
    }, 8000 + Math.random() * 7000);
    idle();
  }

  // --- Dragging (a new one, or one already on the tree) ---
  const ratio = SCENE.height / SCENE.width;               // a % of the height, in widths
  function nearestHook(x, y, except) {
    let best = null, bestD = ORNAMENT_SNAP;
    freeHooks(except).forEach(i => {
      const [hx, hy] = ORNAMENT_HOOKS[i];
      const d = Math.hypot(x - hx, (y - hy) * ratio);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  function attachDrag(item) {
    const el = item.el;
    let drag = null;
    el.addEventListener('click', e => e.stopPropagation());   // its own: not the lights, not the presents
    el.addEventListener('pointerdown', e => {
      if (e.button > 0 || el.classList.contains('is-leaving')) return;
      e.preventDefault();
      e.stopPropagation();                                // not a wipe of the steam, not a pan
      try { el.setPointerCapture(e.pointerId); } catch { /* fine */ }
      const r = scene.getBoundingClientRect();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, r, moved: false,
               ox: parseFloat(el.style.left), oy: parseFloat(el.style.top), last: [e.clientX, e.clientY], target: null };
      item.drag = drag;
    });
    function follow(clientX, clientY) {
      const r = scene.getBoundingClientRect();
      const x = drag.ox + ((clientX - r.left) - (drag.x - drag.r.left)) / r.width * 100;
      const y = drag.oy + ((clientY - r.top) - (drag.y - drag.r.top)) / r.height * 100;
      putAt(item, x, y);
      drag.target = nearestHook(x, y, item.hook);
      hookGlow.classList.toggle('is-on', drag.target !== null);
      if (drag.target !== null) placeInScene(hookGlow, { x: ORNAMENT_HOOKS[drag.target][0], y: ORNAMENT_HOOKS[drag.target][1] });
      drag.last = [clientX, clientY];
    }
    item.follow = follow;
    el.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;   // a click, so far
        drag.moved = true;
        item.dragging = true;
        el.getAnimations().forEach(an => an.cancel());
        el.classList.remove('is-floating');
        el.classList.add('is-dragging');
        showTree(el);
      }
      follow(e.clientX, e.clientY);
    });
    const drop = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      item.drag = null;
      item.dragging = false;
      el.classList.remove('is-dragging');
      hookGlow.classList.remove('is-on');
      if (!d.moved) {                                     // a click: a gentle swing
        if (hung.includes(item)) swing(item, 0.6);
        return;
      }
      if (e.type === 'pointerup' && d.target !== null) hang(item, d.target);
      else if (hung.includes(item)) takeDown(item);
      else floatBack(item);
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
  }
  // While the panorama glides (phones), the dragged ornament stays under the finger
  stage.addEventListener('scroll', () => {
    [floating, ...hung].forEach(item => { if (item && item.drag && item.drag.moved) item.follow(...item.drag.last); });
  });
  // On a phone the tree can be off screen: when a drag starts, glide once to show it
  function showTree(el) {
    if (stage.scrollWidth <= stage.clientWidth * 1.05) return;
    const r = scene.getBoundingClientRect();
    const o = el.getBoundingClientRect();
    const treeX = r.left + 31 / 100 * r.width;            // the middle of the hooks
    if (treeX > stage.clientWidth * 0.3 && treeX < stage.clientWidth * 0.7) return;
    const middle = (treeX + o.left + o.width / 2) / 2;
    stage.scrollTo({ left: stage.scrollLeft + middle - stage.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function hang(item, hook) {
    item.hook = hook;
    putAt(item, ...ORNAMENT_HOOKS[hook]);
    item.el.classList.remove('is-floating');
    if (floating === item) floating = null;
    if (!hung.includes(item)) hung.push(item);
    save();
    clinkSound();
    swing(item, 1);
  }
  function takeDown(item) {
    hung.splice(hung.indexOf(item), 1);
    save();
    item.el.classList.add('is-leaving');
    setTimeout(() => item.el.remove(), reduceMotion ? 0 : 520);
  }
  function floatBack(item) {
    if (reduceMotion) { putAt(item, ORNAMENT_FLOAT.x, ORNAMENT_FLOAT.y); item.el.classList.add('is-floating'); return; }
    const from = { x: parseFloat(item.el.style.left), y: parseFloat(item.el.style.top) };
    putAt(item, ORNAMENT_FLOAT.x, ORNAMENT_FLOAT.y);
    const an = item.el.animate([
      { left: `${from.x}%`, top: `${from.y}%` },
      { left: `${ORNAMENT_FLOAT.x}%`, top: `${ORNAMENT_FLOAT.y}%` },
    ], { duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    an.onfinish = () => item.el.classList.add('is-floating');
  }

  // --- The workshop card ---
  const choice = { shape: 'ball', colour: 'red', pattern: 'plain' };
  const groups = {
    shape:   { el: document.getElementById('shapeOptions'),   values: ORNAMENT_SHAPES },
    colour:  { el: document.getElementById('colourOptions'),  values: Object.keys(ORNAMENT_COLOURS) },
    pattern: { el: document.getElementById('patternOptions'), values: ORNAMENT_PATTERNS },
  };
  Object.entries(groups).forEach(([kind, g]) => {
    g.buttons = g.values.map(value => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = kind === 'colour' ? `swatch swatch--${value}` : 'workshop__pick';
      b.setAttribute('aria-label', kind === 'colour' ? ORNAMENT_COLOURS[value].label : kind === 'pattern' ? PATTERN_LABELS[value] : SHAPE_LABELS[value] || value);
      b.addEventListener('click', () => { choice[kind] = value; render(); });
      g.el.append(b);
      return b;
    });
  });
  function render() {
    preview.innerHTML = ornamentSVG(choice, { body: true });
    Object.entries(groups).forEach(([kind, g]) => g.buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(choice[kind] === g.values[i]));
      if (kind === 'shape') b.innerHTML = ornamentSVG({ ...choice, shape: g.values[i], pattern: 'plain' }, { body: true });
      if (kind === 'pattern') {
        b.innerHTML = ornamentSVG({ ...choice, shape: 'ball', pattern: g.values[i] }, { body: true });
        b.disabled = choice.shape === 'eiffel';             // the tower has no pattern
      }
    }));
  }

  let cardFrom = null;
  function openCard() {
    cardFrom = document.activeElement;
    const isFull = hung.length >= ORNAMENT_HOOKS.length;
    maker.hidden = isFull;
    full.hidden = !isFull;
    render();
    card.hidden = false;
    (isFull ? document.getElementById('workshopClose') : hangButton).focus({ preventScroll: true });
  }
  function closeCard(restore = true) {
    if (card.hidden) return;
    card.hidden = true;
    if (restore && cardFrom && document.contains(cardFrom)) cardFrom.focus({ preventScroll: true });
  }
  document.getElementById('workshopClose').addEventListener('click', () => closeCard());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target)) return;
    closeCard();
  });

  // "hang it on the tree": a new ornament waits by the presents, to be dragged up.
  // From a keyboard (no pointer), it goes straight onto a free hook.
  hangButton.addEventListener('click', e => {
    const free = freeHooks();
    if (!free.length) return;
    closeCard(false);
    if (floating) { floating.el.remove(); floating = null; }
    const item = make({ ...choice, hook: -1 });
    if (e.detail === 0) {
      item.el.classList.add('is-arriving');
      hang(item, free[Math.floor(Math.random() * free.length)]);
      if (cardFrom && document.contains(cardFrom)) cardFrom.focus({ preventScroll: true });
      return;
    }
    putAt(item, ORNAMENT_FLOAT.x, ORNAMENT_FLOAT.y);
    item.el.classList.add('is-arriving', 'is-floating');
    floating = item;
  });

  // --- Opening a present: a pop, a few sparks, then the card ---
  let hint = null;
  if (currentDay === 10 && !hung.length) {
    hint = document.createElement('p');
    hint.className = 'gift-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'something’s inside…';
    placeInScene(hint, { x: 41.5, y: 80.2 });             // over the presents on the right, where the star waits
    // One hint at a time: it shows once the star is on the tree (and off the presents)
    scene.addEventListener('star-placed', () => {
      if (!hint || hint.classList.contains('is-gone')) return;
      setTimeout(() => { gifts.after(hint); keepHintOnScreen(hint); }, reduceMotion ? 0 : 1400);
    }, { once: true });
  }
  let opening = false;
  function openGift() {
    if (opening || !card.hidden) return;
    opening = true;
    if (hint) hint.classList.add('is-gone');
    popSound();
    sparks();
    setTimeout(() => { opening = false; openCard(); }, reduceMotion ? 0 : 520);
  }
  function sparks() {
    if (reduceMotion) return;
    const box = { x: parseFloat(gifts.style.left), y: parseFloat(gifts.style.top), w: parseFloat(gifts.style.width) };
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('span');
      s.className = 'gift-spark';
      placeInScene(s, { x: box.x + box.w * (0.45 + Math.random() * 0.5), y: box.y + 2 + Math.random() * 4 });
      gifts.after(s);
      const rise = 60 + Math.random() * 90, drift = (Math.random() - 0.5) * 40;
      s.animate([
        { transform: 'translate(0, 0) scale(0.6)', opacity: 0 },
        { transform: `translate(${drift * 0.3}px, ${-rise * 0.3}px) scale(1)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${drift}px, ${-rise}px) scale(0.4)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 500, delay: i * 50, easing: 'ease-out' }).onfinish = () => s.remove();
    }
  }

  // A soft "pop" (a paper lid lifting) and a tiny "clink" (glass on a branch)
  function popSound() {
    airSound({ duration: 0.12, from: 700, to: 260, peak: 0.08, attack: 0.008 });
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(160, t + 0.09);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.06, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.14);
  }
  function clinkSound() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime;
    [[3520, 0.022], [5280, 0.01]].forEach(([f, peak]) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  return { openGift };
}


/* ---------- 10p. The reading receipt (from day 11) ----------
   "your receipt" (the till strip by the note tab) opens a paper card with seven quick
   questions, one per step. Then the till prints the receipt.
   ONE renderer: the receipt is drawn once on a canvas (2×, from the data), and that same
   drawing goes into the 1080×1920 story picture. The card shows that story picture
   itself, so what you see is exactly what you save. The receipt slides out of a slot
   into the picture, in small steps, with a soft dot-matrix sound. The answers and the
   chosen background are kept (localStorage); reopening shows the receipt straight away. */

const RECEIPT_KEY = 'librairie-de-noel:receipt';
const RECEIPT_BG_KEY = 'librairie-de-noel:receipt-bg';
const RECEIPT_BGS = ['shop', 'plum', 'bordeaux', 'fir', 'midnight', 'cream'];   // story backgrounds ("shop" = the room, blurred)
function getReceiptBg() {
  try { const bg = localStorage.getItem(RECEIPT_BG_KEY); return RECEIPT_BGS.includes(bg) ? bg : 'shop'; }
  catch { return 'shop'; }
}
function setReceiptBg(bg) {
  try { localStorage.setItem(RECEIPT_BG_KEY, bg); } catch { /* fine: just this visit */ }
}
const RECEIPT_PLACES = ['in bed', 'on the train', 'in the bath', 'at a café', 'on the beach', 'under a blanket', 'in a queue'];
const RECEIPT_ERAS = ['romance', 'thriller', 'fantasy', 'classics', 'self-help', 'a bit of everything'];
const RECEIPT_PAID = ['late nights & coffee', '“just one more chapter”', 'cancelled plans', 'hot chocolate', 'stolen lunch breaks'];
const RECEIPT_STEPS = [
  { q: 'Who is this receipt for?', key: 'name', kind: 'text', max: 18, placeholder: 'first name (optional)' },
  { q: 'How many books did you read in 2026?', key: 'books', kind: 'number', min: 0 },
  { q: 'What was your reading era?', key: 'era', kind: 'choice', options: RECEIPT_ERAS },
  { q: 'Your favourite book of the year?', key: 'favourite', kind: 'text', max: 40, placeholder: 'title (optional)' },
  { q: 'The one you didn’t finish?', key: 'dnf', kind: 'dnf', max: 40, placeholder: 'title' },
  { q: 'Where did you read the most?', key: 'place', kind: 'choice', options: RECEIPT_PLACES },
  { q: 'Your 2027 reading goal?', key: 'goal', kind: 'number', min: 1 },
];
const receiptDefaults = () => ({ name: '', books: 12, era: '', favourite: '', dnf: '', finishedAll: false, place: '', goal: null });

function getReceipt() {
  try {
    const d = JSON.parse(localStorage.getItem(RECEIPT_KEY));
    if (!d || typeof d !== 'object' || !Number.isInteger(d.books) || !RECEIPT_PLACES.includes(d.place)) return null;
    if (!RECEIPT_ERAS.includes(d.era) || !Number.isInteger(d.goal)) return null;   // an older receipt: ask again
    if (typeof d.name !== 'string' || typeof d.favourite !== 'string' || typeof d.dnf !== 'string'
        || typeof d.paid !== 'string' || typeof d.printed !== 'string') return null;
    return d;
  } catch { return null; }
}
function setReceipt(d) {
  try { localStorage.setItem(RECEIPT_KEY, JSON.stringify(d)); } catch { /* fine: just this visit */ }
}

const upper = t => String(t).toLocaleUpperCase('fr-FR');
const enNumber = n => Number(n).toLocaleString('en-US');          // 1550 → "1,550"
const receiptPages = d => d.books * 310;
const receiptHours = d => Math.round(receiptPages(d) / 40);

// A small seeded random (mulberry32), so a receipt's grain, stamp and barcode are the
// same every time it is drawn
function receiptSeed(d) {
  let h = 2166136261;
  for (const ch of JSON.stringify([d.name, d.books, d.era, d.favourite, d.dnf, d.finishedAll, d.place, d.goal])) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h;
}
function seededRandom(seed) {
  let h = seed | 0;
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// A barcode from a hash of the answers: [x, width] bars on a 0–100 line
function receiptBars(d) {
  const random = seededRandom(receiptSeed(d));
  const bars = [];
  let x = 0;
  while (x < 96) {
    const w = 0.6 + Math.floor(random() * 3) * 0.6;
    bars.push([x, w]);
    x += w + 0.6 + Math.floor(random() * 2) * 0.6;
  }
  return bars;
}

// What a screen reader hears for the picture
function receiptSummary(d) {
  const dnf = d.finishedAll ? 'none, I finished them all' : d.dnf.trim() || 'none named';
  return [
    `Reading receipt 2026${d.name.trim() ? ` for ${d.name.trim()}` : ''}`,
    `${d.books} ${d.books === 1 ? 'book' : 'books'}, about ${enNumber(receiptPages(d))} pages and ${enNumber(receiptHours(d))} hours`,
    `reading era: ${d.era}`,
    `favourite: ${d.favourite.trim() || 'not named'}`,
    `did not finish: ${dnf}`,
    `read mostly ${d.place}`,
    `pre-order 2027: ${d.goal} ${d.goal === 1 ? 'book' : 'books'}`,
    `paid with ${d.paid}`,
  ].map(t => t.charAt(0).toUpperCase() + t.slice(1)).join('. ') + '.';
}

const RECEIPT_FONTS = ['24px "Courier Prime"', 'bold 24px "Courier Prime"', '80px Gloock'];
async function receiptFontsReady() {
  await document.fonts.ready;
  await Promise.all(RECEIPT_FONTS.map(f => document.fonts.load(f))).catch(() => {});
}

/* --- 1. The receipt, drawn once (story units: 900 wide; the canvas is 2×) --- */
const RECEIPT_W = 900;
function drawReceipt(d) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const PAPER = token('--receipt-paper'), INK = token('--ink'), STAMP = token('--stamp-red');
  const W = RECEIPT_W, PX = 64, L = PX, R = W - PX, CW = R - L;
  const TOOTH = 18, DEPTH = 9;                                   // the torn zigzag edges
  const mono = (size, bold) => `${bold ? 'bold ' : ''}${size}px "Courier Prime"`;
  const sign = size => `${size}px Gloock`;
  const probe = sizedCanvas(1, 1).getContext('2d');
  const width = (text, font, tracking = 0) => {
    probe.font = font;
    return probe.measureText(text).width + tracking * Math.max(0, [...text].length - 1);
  };
  const capHeight = font => { probe.font = font; return probe.measureText('H').actualBoundingBoxAscent; };
  const random = seededRandom(receiptSeed(d) ^ 0x5bd1e995);

  // Lay everything out first (to know the height), as a list of drawing steps
  const ops = [];
  let y = DEPTH + 44;
  // one line of text, its capitals centred in a line box of height lh
  const line = (text, font, lh, align = 'left', tracking = 0) => {
    const base = y + lh / 2 + capHeight(font) / 2;
    ops.push({ type: 'text', text, font, align, tracking, base });
    y += lh;
    return base;
  };
  const divider = (w = CW) => { ops.push({ type: 'rule', x: (W - w) / 2, w, y }); };

  // Header
  line('MY YEAR IN BOOKS', mono(24), 34, 'center', 24 * 0.2);
  y += 8;
  line('Reading Receipt', sign(80), 92, 'center');
  line('2026', sign(150), 150, 'center');
  y += 14; divider(); y += 16;
  line('LIBRAIRIE DE NOËL · RUE DES FLOCONS, PARIS', mono(20), 30, 'center');
  y += 10;
  line(upper(d.printed), mono(24), 36);
  if (d.name.trim()) line(`RECEIPT FOR: ${upper(d.name.trim())}`, mono(24), 36);
  line('SERVED BY: THE SHOP CAT', mono(24), 36);

  // Hero stats: books · pages · hours, in a thin box
  y += 18;
  const boxTop = y, boxH = 150, colW = CW / 3;
  ops.push({ type: 'box', x: L, y: boxTop, w: CW, h: boxH, cols: 3 });
  [[enNumber(d.books), 'BOOKS'], [enNumber(receiptPages(d)), 'PAGES'], [enNumber(receiptHours(d)), 'HOURS']].forEach(([n, label], i) => {
    let size = 64;
    while (size > 30 && width(n, sign(size)) > colW - 24) size -= 2;   // 113,150 still fits its column
    const cx = L + colW * i + colW / 2;
    ops.push({ type: 'text', text: n, font: sign(size), align: 'center', x: cx, base: boxTop + 26 + 64 / 2 + capHeight(sign(size)) / 2 });
    ops.push({ type: 'text', text: label, font: mono(18), align: 'center', tracking: 18 * 0.2, x: cx, base: boxTop + 104 + 13 + capHeight(mono(18)) / 2 });
  });
  y = boxTop + boxH + 18;

  // Items with dot leaders. The value always ends at the same right edge R; dots sit on
  // the character grid counted from R, so they line up from row to row.
  const row = (label, value, size, bold, lh) => {
    const font = mono(size, bold);
    const ch = width('M', font);
    const lw = width(label, font), vw = width(value, font);
    const x1 = L + lw + ch;                                       // a space after the label
    const fits = R - vw - ch - x1 >= ch * 3;                       // room for at least 3 dots
    const top = y;
    const base = line(label, font, lh);
    if (fits) {
      ops.push({ type: 'dots', font, from: x1, to: R - vw - ch, ch, base });
      ops.push({ type: 'text', text: value, font, align: 'right', x: R, base });
      return { top, bottom: y, labelEnd: L + lw, valueStart: R - vw };
    }
    ops.push({ type: 'dots', font, from: x1, to: R, ch, base });  // dots to the edge, the value below
    const cols = Math.floor(CW / ch);
    const words = value.split(' ');
    const rows = [];
    let current = '';
    words.forEach(word => {
      while (word.length > cols) { if (current) { rows.push(current); current = ''; } rows.push(word.slice(0, cols)); word = word.slice(cols); }
      if (!current) current = word;
      else if ((current + ' ' + word).length <= cols) current += ' ' + word;
      else { rows.push(current); current = word; }
    });
    if (current) rows.push(current);
    if (rows.length > 2) {                                        // max two lines, then "…"
      let last = rows[1];
      while (last.length > cols - 1) last = last.slice(0, -1);
      rows.length = 2;
      rows[1] = last.trimEnd() + '…';
    }
    rows.forEach(text => line(text, font, lh, 'right'));
    return { top, bottom: y, labelEnd: L + lw, valueStart: R - Math.max(...rows.map(t => width(t, font))) };
  };
  const era = d.era === 'a bit of everything' ? 'A BIT OF EVERYTHING' : `${upper(d.era)} ERA`;
  const dnf = d.finishedAll ? 'NONE. RESPECT.' : d.dnf.trim() ? upper(d.dnf.trim()) : '—';
  row('READING ERA', era, 28, false, 28 * 1.45);
  row('FAVOURITE', d.favourite.trim() ? upper(d.favourite.trim()) : '—', 28, false, 28 * 1.45);
  row('DID NOT FINISH', dnf, 28, false, 28 * 1.45);
  row('READ MOSTLY', upper(d.place), 28, false, 28 * 1.45);
  y += 10; divider(); y += 14;

  // Totals, and the red PAID stamp over the dots between them (never over a number)
  const books = `${d.books} ${d.books === 1 ? 'BOOK' : 'BOOKS'}`;
  const t1 = row('TOTAL', books, 34, true, 50);
  const t2 = row('PRE-ORDER 2027', `${d.goal} ${d.goal === 1 ? 'BOOK' : 'BOOKS'}`, 34, true, 50);
  const gapFrom = Math.max(t1.labelEnd, t2.labelEnd) + 18, gapTo = Math.min(t1.valueStart, t2.valueStart) - 18;
  const angle = -12 * Math.PI / 180;
  const stampFont = mono(50, true);
  let sw = width('PAID', stampFont, 50 * 0.16) + 60, sh = 86;
  const bbox = (w, h) => [w * Math.cos(-angle) + h * Math.sin(-angle), w * Math.sin(-angle) + h * Math.cos(-angle)];
  let [bw, bh] = bbox(sw, sh);
  const k = clamp((gapTo - gapFrom) / bw, 0.6, 1);                 // shrink only if the gap is ever too narrow
  sw *= k; sh *= k; [bw, bh] = bbox(sw, sh);
  const stamp = { type: 'stamp', w: sw, h: sh, k, angle, cx: gapTo - bw / 2, cy: (t1.top + t2.bottom) / 2 };
  ops.push(stamp);
  y = Math.max(y, stamp.cy + bh / 2) + 12;
  if (d.books === 0) line('2027 IS YOURS', mono(24, true), 36, 'center');
  if (d.books >= 52) line('★ A BOOK A WEEK CLUB', mono(24, true), 36, 'center');

  // Paid with, the barcode and its digits, the shop's goodbye, the credit
  y += 2;
  const paidFont = mono(24);
  const paidText = `PAID WITH: ${upper(d.paid)}`;
  line(paidText, paidFont, 36);
  y += 20;
  ops.push({ type: 'barcode', x: (W - 640) / 2, y, w: 640, h: 110 });
  y += 110 + 8;
  const pad4 = n => String(n).padStart(4, '0');
  line(`2026 ${pad4(d.books)} ${pad4(d.goal)} ${pad4(receiptPages(d))}`, mono(20), 30, 'center', 20 * 0.12);
  y += 16;
  line('MERCI · À L’ANNÉE PROCHAINE', mono(22), 34, 'center');
  line('librairiedenoel.netlify.app', mono(22), 34, 'center');
  y += 16; divider(200); y += 16;
  const creditTop = y;
  line('DESIGNED BY @EIRINIDESIGNS', mono(18), 28, 'center', 18 * 0.06);
  const creditW = width('DESIGNED BY @EIRINIDESIGNS', mono(18), 18 * 0.06);
  const credit = { x: W / 2 - creditW / 2 - 8, y: creditTop - 4, w: creditW + 16, h: 36 };
  const H = Math.ceil(y + 44 + DEPTH);

  // --- Draw (at 2×) ---
  const S = 2;
  const canvas = sizedCanvas(W * S, H * S);
  const o = canvas.getContext('2d');
  o.scale(S, S);
  // the paper, torn top and bottom
  o.beginPath();
  o.moveTo(0, DEPTH);
  for (let x = 0, i = 0; x < W; x += TOOTH / 2, i++) o.lineTo(Math.min(W, x + TOOTH / 2), i % 2 ? DEPTH : 0);
  o.lineTo(W, H - DEPTH);
  for (let x = W, i = 0; x > 0; x -= TOOTH / 2, i++) o.lineTo(Math.max(0, x - TOOTH / 2), i % 2 ? H - DEPTH : H);
  o.closePath();
  o.fillStyle = PAPER;
  o.fill();
  o.save();
  o.clip();
  // a very faint grain
  o.fillStyle = 'rgb(60 50 40 / 0.05)';
  for (let i = 0; i < W * H / 70; i++) o.fillRect(random() * W, random() * H, 0.9, 0.9);
  // two or three soft fold lines, ~4%: a light side and a dark side
  for (let i = 0; i < 3; i++) {
    const fy = H * (0.2 + 0.3 * i + random() * 0.12), tilt = (random() - 0.5) * 0.5;
    const nx = Math.sin(tilt), ny = Math.cos(tilt);               // across the fold
    const g = o.createLinearGradient(W / 2 - nx * 90, fy - ny * 90, W / 2 + nx * 90, fy + ny * 90);
    g.addColorStop(0, 'rgb(43 34 48 / 0)');
    g.addColorStop(0.46, 'rgb(43 34 48 / 0.035)');
    g.addColorStop(0.52, 'rgb(255 255 255 / 0.03)');
    g.addColorStop(1, 'rgb(255 255 255 / 0)');
    o.save();
    o.translate(W / 2, fy);
    o.rotate(-tilt);
    o.translate(-W / 2, -fy);
    o.fillStyle = g;
    o.fillRect(-W, fy - 90, W * 3, 180);
    o.restore();
  }
  o.restore();

  o.fillStyle = INK;
  o.strokeStyle = INK;
  o.textBaseline = 'alphabetic';
  const drawText = (text, x, base, align, tracking) => {
    if (!tracking) { o.textAlign = align; o.fillText(text, x, base); return; }
    const chars = [...text];
    const total = o.measureText(text).width + tracking * (chars.length - 1);
    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    o.textAlign = 'left';
    chars.forEach(c => { o.fillText(c, cx, base); cx += o.measureText(c).width + tracking; });
  };
  ops.forEach(op => {
    if (op.type === 'text') {
      o.font = op.font;
      const x = op.x != null ? op.x : op.align === 'center' ? W / 2 : op.align === 'right' ? R : L;
      drawText(op.text, x, op.base, op.align, op.tracking);
    } else if (op.type === 'dots') {
      o.font = op.font;
      o.textAlign = 'left';
      o.save();
      o.globalAlpha = 0.7;
      for (let x = op.to - op.ch; x >= op.from - 0.5; x -= op.ch) o.fillText('.', x, op.base);
      o.restore();
    } else if (op.type === 'rule') {
      // dashes that start and end exactly on the edges
      const dash = 10, n = Math.max(2, Math.round((op.w + 8) / 18)), gap = (op.w - n * dash) / (n - 1);
      o.save();
      o.globalAlpha = 0.75;
      for (let i = 0; i < n; i++) o.fillRect(op.x + i * (dash + gap), op.y - 1, dash, 2);
      o.restore();
    } else if (op.type === 'box') {
      o.lineWidth = 2;
      o.strokeRect(op.x + 1, op.y + 1, op.w - 2, op.h - 2);
      o.save();
      o.globalAlpha = 0.35;
      o.lineWidth = 1;
      for (let i = 1; i < op.cols; i++) {
        const x = Math.round(op.x + op.w / op.cols * i) + 0.5;
        o.beginPath(); o.moveTo(x, op.y + 22); o.lineTo(x, op.y + op.h - 22); o.stroke();
      }
      o.restore();
    } else if (op.type === 'barcode') {
      receiptBars(d).forEach(([x, w]) => o.fillRect(op.x + x / 100 * op.w, op.y, w / 100 * op.w, op.h));
    } else if (op.type === 'stamp') {
      // drawn on its own sheet, worn with tiny gaps (uneven ink), then pressed on with multiply
      const pad = 10, sc = sizedCanvas((op.w + pad * 2) * S, (op.h + pad * 2) * S);
      const s = sc.getContext('2d');
      s.scale(S, S);
      s.translate(pad, pad);
      s.strokeStyle = s.fillStyle = STAMP;
      const rr = (x, y, w, h, r) => { s.beginPath(); s.roundRect(x, y, w, h, r); s.stroke(); };
      s.lineWidth = 4 * op.k; rr(2, 2, op.w - 4, op.h - 4, 12 * op.k);
      s.lineWidth = 2 * op.k; rr(10 * op.k, 10 * op.k, op.w - 20 * op.k, op.h - 20 * op.k, 7 * op.k);
      s.font = mono(50 * op.k, true);
      s.textBaseline = 'middle';
      const tr = 50 * 0.16 * op.k, word = 'PAID';
      let tx = op.w / 2 - (s.measureText(word).width + tr * 3) / 2;
      s.textAlign = 'left';
      [...word].forEach(c => { s.fillText(c, tx, op.h / 2 + 2 * op.k); tx += s.measureText(c).width + tr; });
      s.setTransform(1, 0, 0, 1, 0, 0);
      s.globalCompositeOperation = 'destination-out';                 // the uneven ink
      for (let i = 0; i < sc.width * sc.height / 30; i++) {
        s.globalAlpha = 0.15 + random() * 0.6;
        s.fillRect(random() * sc.width, random() * sc.height, 1 + random() * 2.4, 1 + random() * 2.4);
      }
      for (let i = 0; i < 6; i++) {                                    // a few lighter patches
        s.globalAlpha = 0.18;
        s.beginPath();
        s.ellipse(random() * sc.width, random() * sc.height, 10 + random() * 26, 6 + random() * 14, random() * 3, 0, Math.PI * 2);
        s.fill();
      }
      o.save();
      o.globalAlpha = 0.8;
      o.globalCompositeOperation = 'multiply';
      o.translate(op.cx, op.cy);
      o.rotate(op.angle);
      o.drawImage(sc, -op.w / 2 - pad, -op.h / 2 - pad, op.w + pad * 2, op.h + pad * 2);
      o.restore();
    }
  });
  return { canvas, w: W, h: H, credit };
}

/* --- 2. The story: 1080×1920 --- */
const STORY_W = 1080, STORY_H = 1920;
const STORY_TILT = -1 * Math.PI / 180;
let roomImage = null;
function loadRoomImage() {
  if (!roomImage) {
    roomImage = new Promise(resolve => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => resolve(img));
      img.onerror = () => resolve(null);                               // the shop falls back to plain plum
      img.src = 'assets/room-full.webp';
    });
  }
  return roomImage;
}
const storyGrounds = new Map();                                        // one background per colour, made once
async function storyGround(bg) {
  if (storyGrounds.has(bg)) return storyGrounds.get(bg);
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const g = sizedCanvas(STORY_W, STORY_H);
  const c = g.getContext('2d');
  if (bg === 'shop') {
    const img = await loadRoomImage();
    c.fillStyle = token('--plum');
    c.fillRect(0, 0, STORY_W, STORY_H);
    if (img) {
      // cover 1080×1920, centred on the window; blurred ~28px (by filter, or by a soft
      // down-and-up scale where canvas filters aren't supported)
      const scale = Math.max(STORY_W / img.naturalWidth, STORY_H / img.naturalHeight) * 1.06;
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      const centre = (WINDOW_GLASS.x + WINDOW_GLASS.w / 2) / 100;
      const dx = clamp(STORY_W / 2 - dw * centre, STORY_W - dw, 0), dy = (STORY_H - dh) / 2;
      if ('filter' in CanvasRenderingContext2D.prototype) {
        c.filter = 'blur(28px)';
        c.drawImage(img, dx, dy, dw, dh);
        c.filter = 'none';
      } else {
        const small = sizedCanvas(STORY_W / 12, STORY_H / 12);
        const sctx = small.getContext('2d');
        sctx.imageSmoothingQuality = 'high';
        sctx.drawImage(img, dx / 12, dy / 12, dw / 12, dh / 12);
        const mid = sizedCanvas(STORY_W / 4, STORY_H / 4);
        const mctx = mid.getContext('2d');
        mctx.imageSmoothingQuality = 'high';
        mctx.drawImage(small, 0, 0, mid.width, mid.height);
        c.imageSmoothingQuality = 'high';
        c.drawImage(mid, 0, 0, STORY_W, STORY_H);
      }
    }
    c.globalAlpha = 0.45;
    c.fillStyle = token('--plum');                                     // #1a1220 at 45%
    c.fillRect(0, 0, STORY_W, STORY_H);
    c.globalAlpha = 1;
  } else if (bg === 'velvet') {                                         // the card table (day 18)
    paintVelvet(c, STORY_W, STORY_H);
  } else {
    const light = bg === 'cream';
    c.fillStyle = token(`--story-${bg}`);
    c.fillRect(0, 0, STORY_W, STORY_H);
    c.fillStyle = token(light ? '--ink' : '--cream');
    const random = seededRandom(1225);
    for (let i = 0; i < 140; i++) {                                    // soft snow
      c.globalAlpha = light ? 0.08 + random() * 0.14 : 0.08 + random() * 0.22;
      c.beginPath();
      c.arc(random() * STORY_W, random() * STORY_H, 1.5 + random() * 3.5, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  storyGrounds.set(bg, g);
  return g;
}
// Where the receipt goes: tilted −1°, as large as possible inside x 40–1040 and from
// y 200 down to where "print yours" still fits 36px under it and above y 1630
const STORY_TOP = 200, STORY_LINE = 1630, STORY_LINE_GAP = 36, STORY_LINE_H = 28;
function placeReceipt(r) {
  const cos = Math.cos(STORY_TILT), sin = Math.abs(Math.sin(STORY_TILT));
  const bw = r.w * cos + r.h * sin, bh = r.w * sin + r.h * cos;
  const room = STORY_LINE - STORY_LINE_H - STORY_LINE_GAP - STORY_TOP;
  const s = Math.min(1000 / bw, room / bh);
  const cx = STORY_W / 2, cy = STORY_TOP + room / 2;
  return { s, cx, cy, lowest: cy + bh * s / 2 };
}
function drawReceiptInto(c, r, at, shift = 0, light = false, k = 1) {   // k: the canvas's scale (shadows don't follow transforms)
  c.save();
  c.translate(at.cx, at.cy);
  c.rotate(STORY_TILT);
  c.scale(at.s, at.s);
  c.imageSmoothingQuality = 'high';
  const x = -r.w / 2, y = -r.h / 2 + shift;
  // a soft, real shadow: one wide, one tight
  c.shadowColor = light ? 'rgb(43 34 48 / 0.34)' : 'rgb(0 0 0 / 0.42)';
  c.shadowBlur = 70 * k;
  c.shadowOffsetY = 36 * k;
  c.drawImage(r.canvas, x, y, r.w, r.h);
  c.shadowColor = light ? 'rgb(43 34 48 / 0.3)' : 'rgb(0 0 0 / 0.38)';
  c.shadowBlur = 6 * k;
  c.shadowOffsetY = 3 * k;
  c.drawImage(r.canvas, x, y, r.w, r.h);
  c.restore();
}
// The story without the receipt (background + "print yours"), and with it, drawn at
// scale k (1 = the 1080×1920 file; the card and the full-size view use their own k, so
// they stay crisp at the screen's pixel density with the very same layout)
function paintStory(ground, r, bg, k = 1) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const at = placeReceipt(r);
  const light = bg === 'cream';
  const W = Math.round(STORY_W * k), H = Math.round(STORY_H * k);
  const under = sizedCanvas(W, H);
  const c = under.getContext('2d');
  c.imageSmoothingQuality = 'high';
  c.drawImage(ground, 0, 0, W, H);
  c.scale(k, k);
  c.fillStyle = token(light ? '--ink' : '--cream');
  c.font = '30px "Courier Prime"';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const text = 'print yours → librairiedenoel.netlify.app';
  const m = c.measureText(text);
  let base = at.lowest + STORY_LINE_GAP + m.actualBoundingBoxAscent;   // 36px under the receipt's lowest point
  base = Math.min(base, STORY_LINE - m.actualBoundingBoxDescent);      // and never below 1630
  c.fillText(text, STORY_W / 2, base);
  const story = sizedCanvas(W, H);
  const s = story.getContext('2d');
  s.drawImage(under, 0, 0);
  s.scale(k, k);
  drawReceiptInto(s, r, at, 0, light, k);
  return { under, story, at, light, ground, k };
}
async function composeStory(r, bg) {
  return paintStory(await storyGround(bg), r, bg, 1);
}
// The scale for a canvas shown `cssHeight` px tall: one canvas pixel per screen pixel
// (a height in steps of 16, so 9:16 stays exact), at most 1.5× the file
function storyScale(cssHeight) {
  const h = Math.round(cssHeight * (window.devicePixelRatio || 1) / 16) * 16;
  return clamp(h, 320, STORY_H * 1.5) / STORY_H;
}

// The full-size view of a story picture (the receipt, the blind date): as large as the
// screen allows, on a dark scrim. paint(k) returns the picture drawn at scale k.
const storyZoom = (() => {
  const zoom = document.getElementById('receiptZoom');
  const canvas = document.getElementById('receiptZoomCanvas');
  const closeButton = document.getElementById('receiptZoomClose');
  let paint = null, back = null;
  function fit() {
    if (zoom.hidden || !paint) return;
    const k = storyScale(canvas.clientHeight);
    canvas.width = Math.round(STORY_W * k);
    canvas.height = Math.round(STORY_H * k);
    canvas.getContext('2d').drawImage(paint(k), 0, 0);
  }
  function open(painter, from) {
    paint = painter;
    back = from;
    zoom.hidden = false;
    fit();
    closeButton.focus({ preventScroll: true });
  }
  function close() {
    if (zoom.hidden) return false;
    zoom.hidden = true;
    if (back) back.focus({ preventScroll: true });
    return true;
  }
  closeButton.addEventListener('click', close);
  zoom.addEventListener('click', e => { if (e.target === zoom) close(); });   // a tap on the dark around it
  zoom.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); closeButton.focus(); } });   // focus stays in it
  // Esc closes the full-size view first, and only it (the card under it stays open)
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && close()) e.stopImmediatePropagation(); }, true);
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  return { open, close, contains: el => zoom.contains(el) };
})();

function setupReceipt(currentDay) {
  if (currentDay < 11) return;
  const link = document.getElementById('receiptTab');
  const card = document.getElementById('receiptCard');
  const ask = document.getElementById('receiptAsk');
  const out = document.getElementById('receiptOut');
  const field = document.getElementById('receiptField');
  const question = document.getElementById('receiptQ');
  const count = document.getElementById('receiptCount');
  const progress = document.getElementById('receiptProgress');
  const back = document.getElementById('receiptBack');
  const next = document.getElementById('receiptNext');
  const view = document.getElementById('receiptCanvas');
  const viewCtx = view.getContext('2d');
  const wait = document.getElementById('receiptWait');
  const creditLink = document.getElementById('receiptCredit');
  const status = document.getElementById('receiptStatus');
  const saveButton = document.getElementById('receiptSave');
  const zoomOpen = document.getElementById('receiptZoomOpen');
  link.hidden = false;

  // A one-time cue when the strip is first in view: right away if the note is folded,
  // otherwise the first time the note is folded away (its tab shows up then)
  const noteTab = document.getElementById('noteTab');
  const cue = () => { if (!reduceMotion) link.classList.add('is-cued'); };
  requestAnimationFrame(() => {
    if (!noteTab.hidden) return cue();
    const watch = new MutationObserver(() => {
      if (noteTab.hidden) return;
      watch.disconnect();
      cue();
    });
    watch.observe(noteTab, { attributes: true, attributeFilter: ['hidden'] });
  });

  let answers = receiptDefaults();
  let step = 0;
  let saved = getReceipt();

  // --- The questions ---
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };
  function input(s) {
    const el = make('input', 'receipt-card__input');
    el.type = 'text';
    el.maxLength = s.max;
    el.placeholder = s.placeholder;
    el.autocomplete = 'off';
    el.value = answers[s.key];
    el.setAttribute('aria-labelledby', 'receiptQ');
    el.addEventListener('input', () => { answers[s.key] = el.value; check(); });
    return el;
  }
  function valid() {
    const s = RECEIPT_STEPS[step];
    if (s.kind === 'choice') return s.options.includes(answers[s.key]);
    return true;
  }
  const check = () => { next.disabled = !valid(); };

  function render() {
    const s = RECEIPT_STEPS[step];
    question.textContent = s.q;
    count.textContent = `${step + 1} of ${RECEIPT_STEPS.length}`;
    progress.style.width = `${(step + 1) / RECEIPT_STEPS.length * 100}%`;
    back.hidden = step === 0;
    next.textContent = step === RECEIPT_STEPS.length - 1 ? 'print it' : 'next';
    field.replaceChildren();
    let first = null;

    if (s.kind === 'text') {
      first = input(s);
      field.append(first);
    } else if (s.kind === 'number') {
      const max = 365;
      if (s.key === 'goal' && answers.goal == null) answers.goal = clamp(answers.books + 3, 1, max);   // this year + 3
      const row = make('div', 'receipt-card__stepper');
      const minus = make('button', 'receipt-card__step', '−');
      const plus = make('button', 'receipt-card__step', '+');
      minus.type = plus.type = 'button';
      minus.setAttribute('aria-label', 'One book fewer');
      plus.setAttribute('aria-label', 'One book more');
      const key = s.key, min = s.min;
      const num = make('input', 'receipt-card__input');
      num.type = 'number';
      num.inputMode = 'numeric';
      num.min = min;
      num.max = max;
      num.value = answers[key];
      num.setAttribute('aria-labelledby', 'receiptQ');
      const set = n => {
        answers[key] = clamp(Math.round(Number(n) || 0), min, max);
        num.value = answers[key];
        if (key === 'books') answers.goal = null;        // the goal follows a changed year (+3)
      };
      num.addEventListener('change', () => set(num.value));
      num.addEventListener('input', () => { if (num.value !== '') answers[key] = clamp(Math.round(Number(num.value) || 0), min, max); });
      minus.addEventListener('click', () => set(answers[key] - 1));
      plus.addEventListener('click', () => set(answers[key] + 1));
      row.append(minus, num, plus);
      field.append(row);
      first = num;
    } else if (s.kind === 'dnf') {
      const text = input(s);
      const chip = make('button', 'receipt-card__chip receipt-card__chip--solo', 'I finished them all');
      chip.type = 'button';
      const show = () => {
        chip.setAttribute('aria-pressed', String(answers.finishedAll));
        text.disabled = answers.finishedAll;
      };
      chip.addEventListener('click', () => { answers.finishedAll = !answers.finishedAll; show(); if (!answers.finishedAll) text.focus(); });
      show();
      field.append(text, chip);
      first = answers.finishedAll ? chip : text;
    } else if (s.kind === 'choice') {
      const group = make('div', 'receipt-card__chips');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-labelledby', 'receiptQ');
      const chips = s.options.map(option => {
        const chip = make('button', 'receipt-card__chip', option);
        chip.type = 'button';
        chip.addEventListener('click', () => {
          answers[s.key] = option;
          chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
          check();
        });
        chip.setAttribute('aria-pressed', String(answers[s.key] === option));
        return chip;
      });
      group.append(...chips);
      field.append(group);
      first = chips.find(c => c.getAttribute('aria-pressed') === 'true') || chips[0];
    }
    check();
    first.focus({ preventScroll: true });
  }

  ask.addEventListener('submit', e => {                 // "next", and Enter in a field
    e.preventDefault();
    if (!valid()) return;
    if (step < RECEIPT_STEPS.length - 1) { step++; render(); return; }
    print();
  });
  back.addEventListener('click', () => { if (step > 0) { step--; render(); } });

  // --- The story picture in the card ---
  let bg = getReceiptBg();
  let receipt = null;          // the drawn receipt (drawReceipt)
  let story = null;            // { under, story, at, light, ground, k } for the current background (k = 1: the file)
  let shown = null;            // the same, drawn at the card's own scale
  let printing = false;        // the print animation is running
  let blob = null;             // the PNG of the story, made ahead (so sharing stays inside the tap)
  let run = 0;                 // cancels an older drawing or animation
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  showBg();

  // The picture as tall as the screen allows, the whole card without scrolling (under
  // 900px the card ends 64px above the screen's bottom, clear of the Netlify badge);
  // the canvas gets one pixel per screen pixel
  const viewK = () => view.width / STORY_W;
  function fit() {
    if (card.hidden || out.hidden) return;
    const narrow = window.innerWidth < 900;
    const maxH = narrow ? window.innerHeight - 72 : window.innerHeight * 0.92;
    const cs = getComputedStyle(card);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - padX;
    for (let pass = 0; pass < 2; pass++) {                  // twice: the rows below may rewrap
      const chrome = card.scrollHeight - view.offsetHeight;
      const h = Math.floor(Math.max(200, Math.min(maxH - chrome, maxW * 16 / 9)));
      view.style.height = `${h}px`;
      view.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(view.offsetHeight);
    if (Math.abs(k - viewK()) < 1e-6) return;
    view.width = Math.round(STORY_W * k);
    view.height = Math.round(STORY_H * k);
    if (!story) return;
    shown = paintStory(story.ground, receipt, bg, k);
    if (!printing) viewCtx.drawImage(shown.story, 0, 0);
  }
  let fitting = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(fitting);
    fitting = requestAnimationFrame(fit);
  });

  function placeCredit() {
    const { at } = story;
    const c = receipt.credit;
    const px = c.x + c.w / 2 - receipt.w / 2, py = c.y + c.h / 2 - receipt.h / 2;   // from the receipt's centre
    const x = at.cx + (px * Math.cos(STORY_TILT) - py * Math.sin(STORY_TILT)) * at.s;
    const y = at.cy + (px * Math.sin(STORY_TILT) + py * Math.cos(STORY_TILT)) * at.s;
    creditLink.style.left = `${x / STORY_W * 100}%`;
    creditLink.style.top = `${y / STORY_H * 100}%`;
    creditLink.style.width = `${c.w * at.s / STORY_W * 100}%`;
    creditLink.style.height = `${c.h * at.s / STORY_H * 100}%`;
    creditLink.hidden = false;
  }
  const makeBlob = () => { blob = new Promise(resolve => story.story.toBlob(resolve, 'image/png')); };

  // A frame of the print: the receipt `p` (0–1) out of a slot at its top edge
  function printFrame(p, slot) {
    const { under, at, light, k } = shown;
    viewCtx.setTransform(1, 0, 0, 1, 0, 0);
    viewCtx.drawImage(under, 0, 0);
    viewCtx.save();
    viewCtx.setTransform(k, 0, 0, k, 0, 0);                 // story units from here on
    viewCtx.translate(at.cx, at.cy);
    viewCtx.rotate(STORY_TILT);
    viewCtx.scale(at.s, at.s);
    viewCtx.beginPath();
    viewCtx.rect(-receipt.w, -receipt.h / 2, receipt.w * 2, receipt.h * 2);   // nothing shows above the slot
    viewCtx.clip();
    viewCtx.setTransform(k, 0, 0, k, 0, 0);
    drawReceiptInto(viewCtx, receipt, at, -(1 - p) * receipt.h, light, k);
    viewCtx.restore();
    if (slot > 0) {                                         // the till's slot, a dark bar
      viewCtx.save();
      viewCtx.setTransform(k, 0, 0, k, 0, 0);
      viewCtx.translate(at.cx, at.cy);
      viewCtx.rotate(STORY_TILT);
      viewCtx.scale(at.s, at.s);
      viewCtx.globalAlpha = slot;
      viewCtx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
      viewCtx.beginPath();
      viewCtx.roundRect(-receipt.w / 2 - 34, -receipt.h / 2 - 12, receipt.w + 68, 22, 11);
      viewCtx.fill();
      viewCtx.restore();
    }
  }
  function animatePrint(token) {
    return new Promise(resolve => {
      const STEPS = 16, PRINT = 1600, FADE = 350;
      const start = performance.now();
      let last = -1;
      const tick = now => {
        if (token !== run) return resolve();
        const t = now - start;
        if (t < PRINT) {
          const k = Math.floor(t / PRINT * STEPS);
          if (k !== last) { last = k; printFrame((k + 1) / STEPS, 1); }
          requestAnimationFrame(tick);
        } else if (t < PRINT + FADE) {
          printFrame(1, 1 - (t - PRINT) / FADE);
          requestAnimationFrame(tick);
        } else resolve();
      };
      printFrame(1 / STEPS, 1);
      requestAnimationFrame(tick);
    });
  }

  async function showReceipt(d, animate) {
    const token = ++run;
    ask.hidden = true;
    out.hidden = false;
    card.classList.add('is-printed');
    card.removeAttribute('aria-labelledby');
    card.setAttribute('aria-label', 'Your reading receipt');
    creditLink.hidden = true;
    zoomOpen.hidden = true;
    wait.hidden = false;
    story = shown = null;
    view.setAttribute('aria-label', receiptSummary(d));
    status.textContent = 'Printing your reading receipt…';
    fit();
    viewCtx.clearRect(0, 0, view.width, view.height);
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
    await receiptFontsReady();
    if (bg === 'shop') await loadRoomImage();
    if (token !== run) return;
    receipt = drawReceipt(d);
    story = await composeStory(receipt, bg);
    if (token !== run) return;
    shown = paintStory(story.ground, receipt, bg, viewK());
    makeBlob();
    wait.hidden = true;
    if (animate && !reduceMotion) {
      printerSound();
      printing = true;
      await animatePrint(token);
      printing = false;
      if (token !== run) return;
    }
    viewCtx.setTransform(1, 0, 0, 1, 0, 0);
    viewCtx.drawImage(shown.story, 0, 0);
    placeCredit();
    zoomOpen.hidden = false;
    status.textContent = 'Your reading receipt is printed.';
  }
  function print() {
    const now = new Date();
    const date = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    saved = {
      ...answers,
      name: answers.name.trim().slice(0, 18),
      favourite: answers.favourite.slice(0, 40),
      dnf: answers.dnf.slice(0, 40),
      paid: RECEIPT_PAID[Math.floor(Math.random() * RECEIPT_PAID.length)],
      printed: `${date} · ${time}`,
    };
    setReceipt(saved);
    showReceipt(saved, true);
  }
  function ask1() {
    run++;
    answers = receiptDefaults();
    step = 0;
    out.hidden = true;
    ask.hidden = false;
    card.classList.remove('is-printed');
    card.removeAttribute('aria-label');
    card.setAttribute('aria-labelledby', 'receiptQ');
    view.style.width = view.style.height = '';
    printing = false;
    status.textContent = '';
    render();
  }
  document.getElementById('receiptAgain').addEventListener('click', ask1);

  // A new background: the same receipt, the picture made again, a 250ms cross-fade
  swatches.forEach(s => s.addEventListener('click', async () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    setReceiptBg(bg);
    showBg();
    if (!receipt || out.hidden) return;
    const token = ++run;
    const before = copyCanvas(view);
    story = await composeStory(receipt, bg);
    if (token !== run) return;
    shown = paintStory(story.ground, receipt, bg, viewK());
    makeBlob();
    placeCredit();
    wait.hidden = true;
    printing = false;
    zoomOpen.hidden = false;
    if (reduceMotion) { viewCtx.drawImage(shown.story, 0, 0); return; }
    const start = performance.now();
    const fade = now => {
      if (token !== run) return;
      const k = Math.min(1, (now - start) / 250);
      viewCtx.globalAlpha = 1;
      viewCtx.drawImage(before, 0, 0);
      viewCtx.globalAlpha = k;
      viewCtx.drawImage(shown.story, 0, 0);
      viewCtx.globalAlpha = 1;
      if (k < 1) requestAnimationFrame(fade);
    };
    requestAnimationFrame(fade);
  }));

  // A soft dot-matrix printer: little bursts of ticks, a line at a time (~1.6s)
  let noise = null;
  function printerSound() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    if (!noise) {
      noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.02), ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const t0 = ctx.currentTime + 0.02;
    for (let line = 0; line < 16; line++) {
      for (let dot = 0; dot < 7; dot++) {
        const t = t0 + line * 0.1 + dot * 0.011 + Math.random() * 0.003;
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const band = ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.value = 2400 + Math.random() * 900;
        band.Q.value = 2.2;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.045, t + 0.001);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.009);
        src.connect(band).connect(gain).connect(out);
        src.start(t);
        src.stop(t + 0.012);
      }
    }
  }

  // --- Save for your story: exactly the picture in the card ---
  saveButton.addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = 'reading-receipt-2026.png';
    const file = new File([png], name, { type: 'image/png' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        status.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status.textContent = 'Saved for your story.';
  });

  // --- The full-size view ---
  zoomOpen.addEventListener('click', () => {
    if (story) storyZoom.open(k => paintStory(story.ground, receipt, bg, k).story, zoomOpen);
  });

  // --- Open and close ---
  let openedFrom = null;
  function open() {
    openedFrom = document.activeElement;
    card.hidden = false;
    link.setAttribute('aria-expanded', 'true');
    if (saved) showReceipt(saved, false);               // printed before: straight to it, no animation
    else ask1();
  }
  function close() {
    if (card.hidden) return;
    run++;
    printing = false;
    card.hidden = true;
    link.setAttribute('aria-expanded', 'false');
    if (openedFrom && (card.contains(document.activeElement) || document.activeElement === card || document.activeElement === document.body)) {
      openedFrom.focus({ preventScroll: true });
    }
  }
  link.addEventListener('click', () => (card.hidden ? open() : close()));
  document.getElementById('receiptClose').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });   // the full-size view takes Esc first
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || link.contains(e.target) || storyZoom.contains(e.target)) return;
    close();
  });
}


/* ---------- 10q. The telephone (from day 12) ----------
   Days 12–18: not ringing yet; from day 19 it opens the carol line (10q2). Click it (its own pixels): the receiver lifts off its cradle, a soft
   dial tone hums, a slip says the line is quiet tonight; 2s later the receiver goes back
   down with a little clack. The Santa call (day 20) will build on this. */

const PHONE_ALPHA = 0.3;
let onPhone = () => false;                                 // the record player and the parcels behind ask this

function setupPhone(currentDay) {
  if (currentDay < 12) return;
  const inner = document.querySelector('.scene__inner');
  const base = document.getElementById('layer-phone-base');
  const receiver = document.getElementById('layer-phone-receiver');
  const slip = document.getElementById('phoneSlip');
  if (!base || !receiver) return;

  let hitBase = () => false, hitReceiver = () => false;
  base.decode().then(() => { hitBase = pixelReader(base, 0, PHONE_ALPHA); }).catch(() => {});
  receiver.decode().then(() => { hitReceiver = pixelReader(receiver, 0, PHONE_ALPHA); }).catch(() => {});
  onPhone = (x, y) => hitBase(x, y) || hitReceiver(x, y);
  const over = e => !e.target.closest('button, a, .note') && onPhone(e.clientX, e.clientY);

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden phone-pick';
  button.textContent = 'Pick up the telephone';
  button.addEventListener('click', () => pickUp());
  inner.append(button);

  // The receiver turns around its right end, where the cord is
  receiver.style.transformOrigin = '100% 50%';
  const up = 'translateY(-35%) rotate(-7deg)';
  let busy = false;
  // From day 19 the receiver stays up until they hang up
  const line = currentDay >= 19 ? setupCarolLine(base, lower) : null;
  let held = null;
  function lower() {
    const down = () => { receiver.style.transform = ''; clack(); busy = false; };
    if (reduceMotion || !held) { down(); return Promise.resolve(); }
    const drop = receiver.animate([{ transform: up }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(0.55, 0, 0.75, 0.2)', fill: 'forwards' });
    return drop.finished.catch(() => {}).then(() => { held.cancel(); drop.cancel(); held = null; down(); });
  }
  function raise() {
    busy = true;
    if (reduceMotion) receiver.style.transform = up;
    else held = receiver.animate([{ transform: 'none' }, { transform: up }], { duration: 350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
  }
  // Day 20: it rings by itself, and the first call answered is Santa's (10q3)
  const santa = currentDay === 20 ? setupSantaCall({ base, pickUp: again => pickUp(again), lower }) : null;
  function pickUp(santaAgain = false) {
    if (busy) return;                                     // one call at a time
    busy = true;
    if (line) {
      raise();
      if (santa && (santaAgain || santa.wants())) santa.answer(); else line.open();
      return;
    }
    dialTone();
    openSlip();
    if (reduceMotion) { busy = false; return; }
    const lift = receiver.animate([{ transform: 'none' }, { transform: up }],
      { duration: 350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    setTimeout(() => {
      const down = receiver.animate([{ transform: up }, { transform: 'none' }],
        { duration: 300, easing: 'cubic-bezier(0.55, 0, 0.75, 0.2)', fill: 'forwards' });
      down.onfinish = () => { lift.cancel(); down.cancel(); clack(); busy = false; };   // back to rest, nothing left behind
    }, 350 + 2000);
  }

  // A soft dial tone: 350 Hz + 440 Hz together, low, 1.4s, faded in and out
  function dialTone() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    const t = ctx.currentTime + 0.05;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.022, t + 0.12);
    gain.gain.setValueAtTime(0.022, t + 1.0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    gain.connect(out);
    [350, 440].forEach(f => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + 1.45);
    });
  }
  // The receiver back in its cradle: a short, filtered burst of noise
  function clack() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    const t = ctx.currentTime;
    const noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.05), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1400;
    band.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.value = 0.35;
    src.connect(band).connect(gain).connect(out);
    src.start(t);
  }

  // The slip: above the phone on desktop, centred under the title on phones
  let slipFrom = null;
  function openSlip() {
    slipFrom = document.activeElement;
    slip.hidden = false;
    const r = base.getBoundingClientRect();
    const w = slip.offsetWidth, h = slip.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left + r.width / 2 - w / 2;
    const top = vw < 640 ? 96 : r.top - h - 16;
    slip.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    slip.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  function closeSlip() {
    if (slip.hidden) return;
    slip.hidden = true;
    if (slip.contains(document.activeElement) && slipFrom) slipFrom.focus({ preventScroll: true });
  }
  document.getElementById('phoneSlipClose').addEventListener('click', closeSlip);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSlip(); });
  document.addEventListener('pointerdown', e => {
    if (slip.hidden || slip.contains(e.target) || over(e)) return;
    closeSlip();
  });

  // Over it: the steam and the record player behind don't get the press; pointer; a click picks up
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => inner.classList.toggle('is-over-phone', over(e)));
  inner.addEventListener('pointerleave', () => inner.classList.remove('is-over-phone'));
  inner.addEventListener('click', e => { if (over(e)) { e.stopPropagation(); pickUp(); } }, true);
}


/* ---------- 10q2. The carol line (from day 19) ----------
   The telephone works again. Lift the receiver: a dial tone, and the dial comes up close, in
   three layers (base, the wheel that turns, and the centre card with the finger stop on top).
   Drag a hole round to the stop and let go: the wheel runs back with its rrrr, one click per
   pulse. 1–5 ring through to a carol on a music box, made here note by note (no sound files);
   6–0 are busy. The numbers below come from assets/dial.json: % of the dial's picture, and
   angles in degrees (0 = 3 o'clock, positive = clockwise). */

const DIAL = {
  cx: 51.25, cy: 51.71, stop: 24.7, reach: 7.4,              // reach: how far from a hole's centre still counts as inside (%)
  digits: [                                                  // [digit, angle, x, y]
    [1, -34.7, 77.53, 33.52], [2, -62.8, 65.86, 23.29], [3, -89.9, 51.3, 19.75], [4, -116.9, 36.79, 23.21],
    [5, -144.2, 25.33, 33.01], [6, -171.8, 19.63, 47.15], [7, 160.4, 21.15, 62.42], [8, 132.8, 29.54, 75.15],
    [9, 105.8, 42.55, 82.46], [0, 78.7, 57.51, 83.05],
  ],
};
const DIAL_BACK = 300;                                       // the wheel runs back at 300° a second
const DIAL_ENOUGH = 0.85;                                    // this far round, the digit counts

// The five carols, all in the public domain: the melody alone, one bar between bars.
// A note is its name and octave, then its length in beats (none = 1); r is a rest.
const CAROLS = [
  { title: 'Silent Night', bpm: 118, tune: `
    G4:1.5 A4:.5 G4 | E4:3 | G4:1.5 A4:.5 G4 | E4:3 | D5:2 D5 | B4:3 | C5:2 C5 | G4:3 |
    A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 | A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 |
    D5:2 D5 | F5:1.5 D5:.5 B4 | C5:3 | E5:3 | C5:1.5 G4:.5 E4 | G4:1.5 F4:.5 D4 | C4:3` },
  { title: 'Jingle Bells', bpm: 204, tune: `
    G4 E5 D5 C5 | G4:3 G4:.5 G4:.5 | G4 E5 D5 C5 | A4:4 | A4 F5 E5 D5 | B4:4 | G5 G5 F5 D5 | E5:4 |
    G4 E5 D5 C5 | G4:4 | G4 E5 D5 C5 | A4:3 A4 | A4 F5 E5 D5 | G5 G5 G5 G5 | A5 G5 F5 D5 | C5:2 G5:2 |
    E5 E5 E5:2 | E5 E5 E5:2 | E5 G5 C5:1.5 D5:.5 | E5:4 | F5 F5 F5:1.5 F5:.5 | F5 E5 E5 E5:.5 E5:.5 | E5 D5 D5 E5 | D5:2 G5:2 |
    E5 E5 E5:2 | E5 E5 E5:2 | E5 G5 C5:1.5 D5:.5 | E5:4 | F5 F5 F5:1.5 F5:.5 | F5 E5 E5 E5:.5 E5:.5 | G5 G5 F5 D5 | C5:4` },
  { title: 'Deck the Halls', bpm: 120, tune: `
    C5:1.5 Bb4:.5 A4 G4 | F4 G4 A4 F4 | G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 | F4 E4 F4:2 |
    C5:1.5 Bb4:.5 A4 G4 | F4 G4 A4 F4 | G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 | F4 E4 F4:2 |
    G4:1.5 A4:.5 Bb4 G4 | A4:1.5 Bb4:.5 C5 G4 | A4:.5 B4:.5 C5 D5:.5 E5:.5 F5 | E5 D5 C5:2 |
    C5:1.5 Bb4:.5 A4 G4 | F4 G4 A4 F4 | D5:.5 D5:.5 D5:.5 D5:.5 C5:1.5 Bb4:.5 | A4 G4 F4:2` },
  { title: 'We Wish You a Merry Christmas', bpm: 136, tune: `
    D4 | G4 G4:.5 A4:.5 G4:.5 F#4:.5 | E4 E4 E4 | A4 A4:.5 B4:.5 A4:.5 G4:.5 | F#4 D4 D4 |
    B4 B4:.5 C5:.5 B4:.5 A4:.5 | G4 E4 D4:.5 D4:.5 | E4 A4 F#4 | G4:2 D4 |
    G4 G4 G4 | F#4:2 F#4 | G4 F#4 E4 | D4:2 A4 | B4 A4 G4 | D5 D4 D4:.5 D4:.5 | E4 A4 F#4 | G4:2 D4 |
    G4 G4:.5 A4:.5 G4:.5 F#4:.5 | E4 E4 E4 | A4 A4:.5 B4:.5 A4:.5 G4:.5 | F#4 D4 D4 |
    B4 B4:.5 C5:.5 B4:.5 A4:.5 | G4 E4 D4:.5 D4:.5 | E4 A4 F#4 | G4:2` },
  { title: 'O Christmas Tree', bpm: 92, tune: `
    C4:.5 | F4:.75 F4:.25 F4 G4 | A4:.75 A4:.25 A4:1.5 A4:.5 | G4:.5 A4:.5 Bb4 E4 | G4 F4 r:.5 C4:.5 |
    F4:.75 F4:.25 F4 G4 | A4:.75 A4:.25 A4:1.5 A4:.5 | G4:.5 A4:.5 Bb4 E4 | G4 F4 r:.5 C5:.5 |
    C5:.5 A4:.5 D5:1.5 C5:.5 | C5:.5 Bb4:.5 Bb4:1.5 Bb4:.5 | Bb4:.5 G4:.5 C5:1.5 Bb4:.5 | Bb4:.5 A4:.5 A4 r:.5 C4:.5 |
    F4:.75 F4:.25 F4 G4 | A4:.75 A4:.25 A4:1.5 A4:.5 | G4:.5 A4:.5 Bb4 E4 | G4 F4:2` },
];
// The tune as [{hz, at, length}], in seconds. A music box's comb is small and high: one octave up
function carolNotes({ bpm, tune }) {
  const steps = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let at = 0;
  const notes = [];
  tune.split(/[\s|]+/).filter(Boolean).forEach(token => {
    const [name, beats] = token.split(':');
    const length = (beats ? +beats : 1) * 60 / bpm;
    const n = name.match(/^([A-G])([#b]?)(\d)$/);
    if (n) {
      const midi = 12 * (+n[3] + 1) + steps[n[1]] + (n[2] === '#' ? 1 : n[2] === 'b' ? -1 : 0) + 12;
      notes.push({ hz: 440 * 2 ** ((midi - 69) / 12), at, length });
    }
    at += length;
  });
  return { notes, length: at };
}

// An open telephone line, 3 seconds to loop: a breath of hiss and a few soft pops
let crackle = null;
function lineCrackle() {
  if (crackle) return crackle;
  const rate = sound.ctx.sampleRate;
  crackle = sound.ctx.createBuffer(1, rate * 3, rate);
  const d = crackle.getChannelData(0);
  let pop = 0;
  for (let i = 0; i < d.length; i++) {
    if (Math.random() < 5 / rate) pop = 0.4 + Math.random() * 0.6;
    d[i] = (Math.random() * 2 - 1) * (0.07 + pop);
    pop *= 0.985;
  }
  return crackle;
}

let phoneUp = false;                                         // the record player keeps quiet while the receiver is up

// phone: the telephone's picture in the room; lower(): the receiver goes back down
function setupCarolLine(phone, lower) {
  const $ = id => document.getElementById(id);
  const line = $('carolLine'), dial = $('carolDial'), wheel = $('carolWheel'), slip = $('carolSlip');
  const status = $('carolStatus'), hang = $('carolHang'), muted = $('carolMuted'), air = $('carolAir');
  const rows = [...slip.querySelectorAll('.carol__row')];
  const maxOf = angle => (DIAL.stop - angle + 360) % 360;
  let state = 'down';                                        // down → ready → calling → playing (or busy) → ready
  let rot = 0, drag = null, spinning = false, run = 0, from = null, notesTimer = 0;

  // The digits, printed on the base (they show through the holes), and over each hole a real
  // button: a keyboard or a screen reader dials with it, a finger just starts its drag there
  DIAL.digits.forEach(([digit, , x, y]) => {
    const print = presentEl('span', 'carol__digit');
    print.textContent = digit;
    const hole = presentEl('button', 'carol__hole');
    hole.type = 'button';
    const carol = CAROLS[digit - 1];
    hole.setAttribute('aria-label', `Dial ${digit}${carol ? `, ${carol.title}` : ''}`);
    [print, hole].forEach(el => { el.style.left = `${x}%`; el.style.top = `${y}%`; });
    $('carolDigits').append(print);
    $('carolHoles').append(hole);
    hole.addEventListener('click', e => { if (e.detail === 0) dialByKey(digit); });   // 0 = not a mouse or a finger
  });

  const images = [...dial.querySelectorAll('img')];
  let loaded = null;
  const load = () => (loaded = loaded || Promise.all(images.map(img => { img.src = img.dataset.src; return img.decode().catch(() => {}); })));
  setTimeout(load, 4000);                                    // ready before the first call, after the room itself

  /* --- The sounds --- */
  // Everything on the line is kept here, so hanging up can cut it
  let lineNodes = [], toneNodes = [];
  function cut(nodes) {
    nodes.forEach(({ gain, sources }) => {
      const t = sound.ctx.currentTime;
      if (gain) { gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(0, t, 0.015); }
      sources.forEach(s => { s.onended = null; try { s.stop(t + 0.1); } catch { /* already over */ } });
    });
    nodes.length = 0;
  }
  // Two notes together, on and off as asked: every tone a telephone makes
  function tones(freqs, spans, peak, nodes) {
    const out = openSound();
    if (!out) return;
    const ctx = sound.ctx, t0 = ctx.currentTime, bus = ctx.createGain(), gain = ctx.createGain();
    gain.gain.value = 0;
    spans.forEach(([on, off]) => {
      gain.gain.setValueAtTime(0, t0 + on);
      gain.gain.linearRampToValueAtTime(peak, t0 + on + 0.015);
      gain.gain.setValueAtTime(peak, t0 + off);
      gain.gain.linearRampToValueAtTime(0, t0 + off + 0.02);
    });
    gain.connect(bus).connect(out);
    const sources = freqs.map(f => {
      const osc = ctx.createOscillator();
      osc.frequency.value = f;
      osc.connect(gain);
      osc.start(t0);
      osc.stop(t0 + spans[spans.length - 1][1] + 0.1);
      return osc;
    });
    nodes.push({ gain: bus, sources });
  }
  const dialTone = () => { cut(toneNodes); tones([350, 440], [[0.05, 12]], 0.014, toneNodes); };
  const stopTick = () => { presentNoise(0.03, x => (1 - x) ** 4, 'bandpass', 3400, 2.2, 0.3); presentNoise(0.05, x => (1 - x) ** 3, 'bandpass', 1500, 3, 0.16, 0.008); };
  const lineClick = (delay = 0) => presentNoise(0.025, x => (1 - x) ** 3, 'bandpass', 1900, 1, 0.22, delay);
  // The wheel running back: the governor's rrrr, then one soft click for each pulse
  function runBackSound(seconds, pulses) {
    presentNoise(seconds, (x) => (0.35 + 0.65 * Math.abs(Math.sin(Math.PI * x * seconds * 34))) * Math.min(1, x * 20, (1 - x) * 14), 'bandpass', 950, 1.1, 0.075);
    for (let i = 0; i < pulses; i++) presentNoise(0.02, x => (1 - x) ** 3, 'bandpass', 2100, 1.6, 0.2, seconds * (i + 0.5) / pulses);
    presentNoise(0.035, x => (1 - x) ** 3, 'bandpass', 1300, 1.4, 0.18, seconds);
  }
  // Do something at a moment of the sound's own clock (it waits when the tab is hidden)
  function after(seconds, act) {
    const mine = run, go = () => { if (mine === run) act(); };
    const out = openSound();
    if (!out) { setTimeout(go, seconds * 1000); return; }
    const ctx = sound.ctx, osc = ctx.createOscillator(), none = ctx.createGain();
    none.gain.value = 0;
    osc.connect(none).connect(out);
    osc.onended = go;
    osc.start();
    osc.stop(ctx.currentTime + seconds);
    lineNodes.push({ gain: null, sources: [osc] });
  }

  // The music box, heard through the receiver: 60% goes through a telephone's narrow band
  let room = null;
  function musicBox(carol, delay) {
    const { notes, length } = carolNotes(carol);
    const out = openSound();
    if (!out) return length;
    const ctx = sound.ctx, rate = ctx.sampleRate, start = ctx.currentTime + delay, sources = [];
    if (!room) {                                             // a small room: fading noise as the reverb's echo
      room = ctx.createBuffer(2, Math.round(rate * 1.1), rate);
      for (let c = 0; c < 2; c++) {
        const d = room.getChannelData(c);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
      }
    }
    const gain = ctx.createGain(), mix = ctx.createGain(), echo = ctx.createConvolver(), wet = ctx.createGain();
    const low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter(), phoneMix = ctx.createGain(), clean = ctx.createGain();
    echo.buffer = room;
    wet.gain.value = 0.22;
    low.type = 'highpass';  low.frequency.value = 300;
    high.type = 'lowpass';  high.frequency.value = 3400;
    phoneMix.gain.value = 0.6;
    clean.gain.value = 0.4;
    mix.connect(gain);
    mix.connect(echo).connect(wet).connect(gain);
    gain.connect(low).connect(high).connect(phoneMix).connect(out);
    gain.connect(clean).connect(out);
    notes.forEach(({ hz, at }) => {
      const t = start + at, detune = (Math.random() - 0.5) * 9;   // each tooth of the comb a hair off
      [[1, 0.17, 1.2], [3, 0.03, 0.45]].forEach(([times, peak, decay]) => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.frequency.value = hz * times;
        osc.detune.value = detune;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
        g.gain.exponentialRampToValueAtTime(peak / 1000, t + decay);
        osc.connect(g).connect(mix);
        osc.start(t);
        osc.stop(t + decay + 0.02);
        sources.push(osc);
      });
    });
    const hiss = ctx.createBufferSource(), hissGain = ctx.createGain();
    hiss.buffer = lineCrackle();
    hiss.loop = true;
    hissGain.gain.value = 0.035;
    hiss.connect(hissGain).connect(low);
    hiss.start(ctx.currentTime + Math.max(0, delay - 0.6));
    hiss.stop(start + length + 1.1);
    sources.push(hiss);
    lineNodes.push({ gain, sources }, { gain: hissGain, sources: [] });
    return length;
  }

  /* --- The slip --- */
  let said = '';
  function say(text = '') {
    said = text;
    const quiet = !sound.on && text !== 'busy';
    muted.hidden = !quiet;
    status.hidden = quiet;
    status.textContent = text === 'busy' ? 'the operator is on her break ☕ try 1–5' : text;
  }
  function setState(next, playing = null) {
    state = next;
    line.dataset.state = next;
    hang.hidden = next !== 'calling' && next !== 'playing';
    rows.forEach((row, i) => {
      row.classList.toggle('is-playing', i === playing);
      if (i === playing) row.setAttribute('aria-current', 'true'); else row.removeAttribute('aria-current');
    });
  }
  muted.addEventListener('click', () => {
    $('soundToggle').click();
    line.focus({ preventScroll: true });                     // the button has gone
  });
  $('soundToggle').addEventListener('click', () => { if (state !== 'down') say(said); });

  /* --- The call --- */
  function dropCall() {
    run++;
    if (sound.ctx) { cut(lineNodes); cut(toneNodes); }
    clearInterval(notesTimer);
    if (hang.contains(document.activeElement)) line.focus({ preventScroll: true });
  }
  function dialled(digit) {
    dropCall();
    const carol = CAROLS[digit - 1];
    if (!carol) {
      setState('busy');
      say('busy');
      tones([400], [0, 1, 2, 3].map(i => [0.25 + i * 0.75, 0.625 + i * 0.75]), 0.03, lineNodes);
      after(3.3, () => setState('ready'));
      return;
    }
    setState('calling');
    say('ringing…');
    // ring ring … ring ring, somebody picks up, the line crackles, and the box begins
    tones([400, 450], [[0.45, 0.85], [1.05, 1.45], [2.45, 2.85], [3.05, 3.45]], 0.03, lineNodes);
    after(3.95, () => {
      lineClick();
      const length = musicBox(carol, 0.75);
      after(0.75, () => {
        setState('playing', digit - 1);
        say(`on the line: ${carol.title.replace('O ', 'O\u00a0')}`);
        if (!reduceMotion) { floatNote(); notesTimer = setInterval(() => { if (!document.hidden) floatNote(); }, 620); }
      });
      after(0.75 + length + 0.9, () => {                     // the last note rings out; the line drops
        dropCall();
        lineClick();
        setState('ready');
        say();
        dialTone();
      });
    });
  }

  // A small gold note from the telephone in the room. On phones the dial covers it:
  // then they rise from behind the dial
  function phoneSpot() {
    const p = phone.getBoundingClientRect(), x = p.left + p.width / 2, y = p.top + p.height * 0.2;
    const covered = [dial, slip].some(el => { const r = el.getBoundingClientRect(); return x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 10; });
    return covered || x < 10 || x > innerWidth - 10 ? null : { x, y, r: p.width };
  }
  function floatNote() {
    const spot = phoneSpot(), d = dial.getBoundingClientRect();
    const x = spot ? spot.x + (Math.random() - 0.5) * spot.r * 0.7 : d.left + d.width * (0.2 + Math.random() * 0.6);
    const y = spot ? spot.y : d.top + d.height * 0.09;
    const n = presentEl('span', 'carol__note');
    n.textContent = Math.random() < 0.5 ? '♪' : '♫';
    n.style.cssText = `left:${x}px;top:${y}px;font-size:${17 + Math.random() * 8}px`;
    air.append(n);
    const up = spot ? 110 + Math.random() * 70 : 60 + Math.random() * 30, side = (Math.random() - 0.5) * 60;
    n.animate([
      { opacity: 0, transform: 'translate(-50%, 0) rotate(-8deg)' },
      { opacity: 0.95, offset: 0.2 },
      { opacity: 0.8, transform: `translate(calc(-50% + ${side}px), ${-up * 0.6}px) rotate(8deg)`, offset: 0.62 },
      { opacity: 0, transform: `translate(calc(-50% + ${side * 0.6}px), ${-up}px) rotate(-4deg)` },
    ], { duration: 3400, easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)', fill: 'both' }).onfinish = () => n.remove();
  }

  /* --- The wheel --- */
  const turnTo = deg => { rot = deg; wheel.style.transform = `rotate(${deg}deg)`; };
  function pointer(e) {                                      // where on the dial, in %, and at what angle round its centre
    const r = dial.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    return { x, y, angle: Math.atan2(y - DIAL.cy, x - DIAL.cx) * 180 / Math.PI };
  }
  const holeAt = ({ x, y }) => DIAL.digits.find(([, , hx, hy]) => Math.hypot(x - hx, y - hy) <= DIAL.reach);
  // Steadily back to rest; a counted digit sends its pulses (1 = one click … 0 = ten)
  function runBack(digit) {
    spinning = true;
    const counted = digit !== null, pulses = counted ? digit || 10 : 0, start = rot, t0 = performance.now(), mine = run;
    const seconds = Math.max(start / DIAL_BACK, pulses * 0.07, 0.02);
    if (start > 4 || counted) runBackSound(seconds, pulses);
    const step = now => {
      const p = reduceMotion ? 1 : Math.min(1, (now - t0) / 1000 / seconds);
      turnTo(start * (1 - Math.max(0, p)));
      if (p < 1) { requestAnimationFrame(step); return; }
      spinning = false;
      if (counted && mine === run && state !== 'down') dialled(digit);
    };
    requestAnimationFrame(step);
  }
  dial.addEventListener('pointerdown', e => {
    if (drag || spinning || e.button || !e.isPrimary) return;
    const at = pointer(e), hole = holeAt(at);
    if (!hole) return;
    drag = { id: e.pointerId, digit: hole[0], max: maxOf(hole[1]), angle: at.angle, turned: 0, peak: 0, atStop: false };
    try { dial.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    line.classList.add('is-dialling');
  });
  dial.addEventListener('pointermove', e => {
    if (!drag) { dial.classList.toggle('is-over-hole', !spinning && !!holeAt(pointer(e))); return; }
    if (e.pointerId !== drag.id) return;
    const { angle } = pointer(e);
    drag.turned += ((angle - drag.angle + 540) % 360) - 180;   // the short way round, added up
    drag.angle = angle;
    turnTo(clamp(drag.turned, 0, drag.max));
    if (rot > 3) { if (sound.ctx) cut(toneNodes); }          // the tone stops as soon as you dial
    drag.peak = Math.max(drag.peak, rot);
    if (rot >= drag.max && !drag.atStop) { drag.atStop = true; stopTick(); }
    else if (rot < drag.max - 8) drag.atStop = false;
  });
  function letGo(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { digit, max, peak } = drag;
    drag = null;
    line.classList.remove('is-dialling');
    const counts = e.type !== 'pointercancel' && peak >= max * DIAL_ENOUGH;
    if (!counts && (state === 'ready' || state === 'busy')) say('drag the hole round to the stop');
    runBack(counts ? digit : null);
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => dial.addEventListener(type, letGo));

  // From the keyboard: the whole dial by itself, round to the stop and back
  function dialByKey(digit) {
    if (drag || spinning || state === 'down') return;
    const max = maxOf(DIAL.digits.find(([d]) => d === digit)[1]);
    if (sound.ctx) cut(toneNodes);
    spinning = true;
    const mine = run, t0 = performance.now(), ms = reduceMotion ? 1 : 180 + max * 2.1;
    const step = now => {
      if (state === 'down') { spinning = false; turnTo(0); return; }
      const p = clamp((now - t0) / ms, 0, 1);
      if (!reduceMotion) turnTo(max * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2));
      if (p < 1) { requestAnimationFrame(step); return; }
      stopTick();
      setTimeout(() => runBack(mine === run ? digit : null), 90);
    };
    requestAnimationFrame(step);
  }

  /* --- Up and down --- */
  function light() {                                         // the room goes dark around the dial; the telephone stays lit
    const spot = phoneSpot();
    line.classList.toggle('has-spot', !!spot);
    if (!spot) return;
    line.style.setProperty('--spot-x', `${spot.x}px`);
    line.style.setProperty('--spot-y', `${spot.y + spot.r * 0.25}px`);
    line.style.setProperty('--spot-r', `${spot.r * 0.85}px`);
  }
  window.addEventListener('resize', () => { if (!line.hidden) requestAnimationFrame(light); });
  function open() {                                          // called as the receiver lifts
    from = document.activeElement;
    run++;
    phoneUp = true;
    document.dispatchEvent(new CustomEvent('phone:line'));
    dialTone();
    const mine = run;
    Promise.all([load(), new Promise(resolve => setTimeout(resolve, reduceMotion ? 0 : 480))]).then(() => {
      if (mine !== run) return;
      turnTo(0);
      line.hidden = false;
      document.body.classList.add('is-on-phone');            // the speaker switch comes above the dark
      line.scrollTop = 0;
      setState('ready');
      say();
      light();
      line.focus({ preventScroll: true });
    });
  }
  function close() {
    if (line.hidden) return;
    dropCall();
    setState('down');
    drag = null;
    line.classList.remove('is-dialling');
    line.hidden = true;
    document.body.classList.remove('is-on-phone');
    air.replaceChildren();
    phoneUp = false;
    if (from && from.isConnected && from !== document.body) from.focus({ preventScroll: true });
    lower().then(() => document.dispatchEvent(new CustomEvent('phone:line')));
  }
  hang.addEventListener('click', close);
  $('carolClose').addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (line.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {                                   // the focus stays with the telephone
      e.preventDefault();
      const items = [...line.querySelectorAll('button'), $('soundToggle')].filter(b => !b.closest('[hidden]'));
      const i = items.indexOf(document.activeElement);
      items[i < 0 ? (e.shiftKey ? items.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus({ preventScroll: true });
      return;
    }
    if (/^[0-9]$/.test(e.key) && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); dialByKey(+e.key); }
  });
  // Another tab, or the phone locked: the call waits, and goes on when they are back
  document.addEventListener('visibilitychange', () => {
    if (state === 'down' || !sound.ctx) return;
    (document.hidden ? sound.ctx.suspend() : sound.ctx.resume()).catch(() => {});
  });
  return { open };
}


/* ---------- 10q3. Santa calls (day 20) ----------
   Four seconds after the room is ready the telephone rings by itself: a bell, the receiver
   shaking on its cradle, a glow, a hint. Answer it and Santa speaks down the line
   (assets/santa-1…4.mp3, sent through an old telephone's narrow band), with captions on a
   strip of paper. The receiver goes down, his sleigh crosses the moon behind the glass and
   the snow, and then a telegram is delivered, to keep. It uses the letter of day 17, if
   they posted one. */

const SANTA_VOLUME = 0.6;                                    // his voice, against the other sounds of the shop
// What he says in each file, and the second each word starts at (set by the pauses in the recordings)
const SANTA_LINES = {
  1: { secs: 8.36, text: 'Ho... ho... ho! Hello there, little reader... it’s me. Calling all the way from the North Pole.',
    at: [0, 0.3, 0.64, 2.2, 2.6, 3.05, 3.45, 4.4, 4.65, 5.62, 6.2, 6.4, 6.52, 6.8, 7.05, 7.2, 7.9] },
  2: { secs: 6.11, text: 'I got your letter! A bit snowy... but I read every single word.',
    at: [0.04, 0.2, 0.45, 0.65, 1.9, 2.05, 2.4, 3.56, 3.72, 4.04, 4.72, 5.1, 5.55] },
  3: { secs: 4.6, text: 'Hmm... no letter from you this year? There’s still time, you know...',
    at: [0, 0.94, 1.12, 1.45, 1.65, 1.9, 2.1, 3, 3.35, 3.65, 4.05, 4.25] },
  4: { secs: 5.8, text: 'Now... the sleigh is leaving! Look out of the window... Merry Christmas!',
    at: [0, 0.74, 0.95, 1.3, 1.5, 2.66, 2.86, 3.05, 3.32, 3.5, 4.38, 4.85] },
};
const TELEGRAM_BG_KEY = 'librairie-de-noel:telegram-bg';
const MOON = { x: 0.575, y: 0.232, r: 0.108 };               // in the window's own box: shares of its width, height, width
const SLEIGH_VIEW = { w: 900, h: 200 };

// The sleigh, a silhouette: one reindeer drawn once and used four times, the reins, the sleigh.
// It takes its colour from "color"; the legs are groups of their own, so they can gallop
const SLEIGH_ART = (() => {
  const deer = `
    <path d="M43 86C38 72 50 61 70 61C92 61 106 67 120 60C133 53 139 42 146 33C151 26 160 24 167 28L183 38C187 41 186 46 180 46L166 47C160 53 157 64 151 76C146 88 137 95 122 95C104 97 94 90 78 95C62 101 47 99 43 86Z"/>
    <path d="M150 32L137 25L146 38ZM46 78C38 76 33 70 32 63C40 64 47 68 51 74Z"/>
    <g class="sleigh__fore"><path d="M118 82C132 80 144 86 158 90L183 75L186 78L160 97C146 99 130 98 118 92Z"/><path d="M112 84C128 86 140 100 147 108L132 125L135 128L152 109C147 96 138 84 126 80Z"/></g>
    <g class="sleigh__hind"><path d="M46 80C48 98 38 106 24 109L2 121L4 124L27 114C48 111 62 102 66 90Z"/><path d="M60 88C62 104 54 112 44 119L26 139L29 141L49 122C64 115 78 106 80 90Z"/></g>
    <path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M155 28C151 16 138 14 129 3M143 15C143 9 141 4 137 -1M150 20C155 14 156 7 154 0M161 26C159 15 167 9 169 -2M163 14C170 13 175 9 177 4"/>`;
  const herd = [[208, 32], [372, 25], [536, 19], [700, 14]]
    .map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="sleigh__deer" style="--n:${i}">${deer}</g></g>`).join('');
  const sleigh = `<g transform="translate(0 22)">
    <path d="M18 98C6 72 6 48 22 34C20 28 26 23 31 26C36 30 32 37 28 38C32 58 50 72 80 73L122 73C138 73 148 66 152 52L166 56C168 80 156 106 130 107L46 107C32 107 23 106 18 98Z"/>
    <path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" d="M159 62C164 44 149 30 161 20C172 12 186 22 180 33C176 40 167 37 169 30"/>
    <path d="M27 66C14 46 22 23 44 20C46 12 50 9 55 11C61 8 65 13 61 20C80 27 84 52 74 77Z"/>
    <path d="M85 78C83 54 93 42 108 42C122 43 128 58 126 78Z"/><circle cx="111" cy="34" r="9.5"/>
    <path d="M100 33C100 20 95 14 84 18C92 4 117 6 121 28ZM106 38C110 55 125 50 120 34Z"/><circle cx="83" cy="19" r="4.4"/>
    <g fill="none" stroke="currentColor" stroke-linecap="round"><path stroke-width="9" d="M112 54C119 62 128 62 137 58"/><path stroke-width="4.6" d="M2 122C10 131 30 132 60 132L150 131C184 130 198 112 186 100C181 95 174 99 176 105"/><path stroke-width="4" d="M52 106L46 131M122 106L128 131"/></g></g>`;
  const reins = '<path fill="none" stroke="currentColor" stroke-width="2" d="M140 80C200 92 270 98 340 92C420 104 460 98 504 86C580 98 630 92 668 80C740 92 790 86 836 74M140 80C190 84 250 80 338 100"/>';
  return `<g fill="currentColor">${sleigh}${herd}</g>${reins}`;
})();
const sleighSVG = (extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -2 ${SLEIGH_VIEW.w} ${SLEIGH_VIEW.h}" ${extra}>${SLEIGH_ART}</svg>`;

const GREEK = /[\u0370-\u03ff]/;                             // Courier Prime has no Greek: the stand-in is thinner, so it gets more ink
// What the telegram says, a sentence at a time
function telegramParts() {
  const letter = getSantaLetter();
  const from = letter ? letter.from.trim() : '', wish = letter ? letter.wish.trim() : '';
  const name = from && from.toLocaleUpperCase(GREEK.test(from) ? 'el' : 'en');   // Greek capitals carry no accents
  const dear = `DEAR ${name || 'READER'} — THIS IS SANTA.`;
  return {
    hasLetter: !!letter,
    to: name || 'A READER',
    text: letter
      ? [dear, 'YOUR LETTER REACHED THE NORTH POLE SAFELY.', ...(wish ? [`I READ YOUR WISH: “${wish}”${/[.!?…;]$/.test(wish) ? '' : '.'}`, 'IT IS ON MY LIST.'] : []), 'SLEEP WELL TONIGHT.', 'MERRY CHRISTMAS.']
      : [dear, 'I DIDN’T GET A LETTER FROM YOU THIS YEAR.', 'THERE IS STILL TIME.', 'MERRY CHRISTMAS.'],
  };
}
// The form's printed rows, and the North Pole's own postmark: a rubber stamp, worn where the ink didn't take
const TELEGRAM_FROM = 'SANTA CLAUS · NORTH POLE', TELEGRAM_PLACE = 'LIBRAIRIE DE NOËL, PARIS', TELEGRAM_DATE = '24 DEC 2026 · 23:59';
function telegramPostmark(color) {
  const S = 320, c = sizedCanvas(S, S), o = c.getContext('2d');
  o.translate(S / 2, S / 2);
  o.strokeStyle = o.fillStyle = color;
  [[152, 8], [140, 2.5], [88, 4]].forEach(([radius, w]) => { o.lineWidth = w; o.beginPath(); o.arc(0, 0, radius, 0, Math.PI * 2); o.stroke(); });
  o.font = 'bold 41px "Courier Prime"';
  textOnCircle(o, 'NORTH POLE', 111, -Math.PI / 2, true);
  o.font = 'bold 34px "Courier Prime"';
  textOnCircle(o, '★ ★ ★', 111, Math.PI / 2, false);
  o.textAlign = 'center';
  o.textBaseline = 'middle';
  o.font = 'bold 44px "Courier Prime"';
  o.fillText('24 DEC', 0, -16);
  o.fillText('2026', 0, 28);
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'destination-out';
  const random = seededRandom(2412);
  for (let i = 0; i < 2600; i++) { o.globalAlpha = 0.1 + random() * 0.5; o.fillRect(random() * S, random() * S, 1 + random() * 2.6, 1 + random() * 2.6); }
  for (let i = 0; i < 6; i++) {
    o.globalAlpha = 0.22;
    o.beginPath();
    o.ellipse(random() * S, random() * S, 14 + random() * 34, 8 + random() * 16, random() * 3, 0, Math.PI * 2);
    o.fill();
  }
  return c;
}
// The strips: each sentence starts on its own, and is broken where the paper ends (a word too long
// for a line is cut). "end" marks the strip that finishes a sentence
function telegramLines(parts, measure, max) {
  const lines = [];
  const add = (text, end = false) => lines.push({ text, end });
  parts.text.map(text => text.replace(/^I /, 'I\u00a0').replace('MERRY CHRISTMAS', 'MERRY\u00a0CHRISTMAS')).forEach(text => {   // an I never ends a strip
    let line = '';
    text.split(' ').forEach(word => {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= max) { line = next; return; }
      if (line) add(line);
      line = word;
      while (measure(line) > max) {
        const letters = [...line];
        let n = letters.length - 1;
        while (n > 1 && measure(letters.slice(0, n).join('')) > max) n--;
        add(letters.slice(0, n).join(''));
        line = letters.slice(n).join('');
      }
    });
    if (line) add(line, true);
  });
  return lines;
}

/* --- Sounds --- */
// The telephone's bell, a double ring: 0.4 on, 0.2 off, 0.4 on. Two tones a little apart (440
// and 480 Hz) with the gongs' brighter ones over them, struck 20 times a second, and after
// each ring the metal sings on for a moment. Returns a function that cuts it off at once
const BELL_VOLUME = 0.35;
function bellRing() {
  const out = soundOut();
  if (!out) return null;
  const ctx = sound.ctx, t0 = ctx.currentTime + 0.02, bus = ctx.createGain(), oscs = [];
  bus.gain.value = BELL_VOLUME;
  bus.connect(out);
  const tone = (f, level, to, from, until, type = 'sine') => {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = f;
    g.gain.value = level;
    osc.connect(g).connect(to);
    osc.start(from);
    osc.stop(until);
    oscs.push(osc);
    return g;
  };
  [0, 0.6].forEach(at => {
    const t = t0 + at, end = t + 0.4;
    const ring = ctx.createGain(), beat = ctx.createGain();
    ring.gain.setValueAtTime(0, t);
    ring.gain.linearRampToValueAtTime(1, t + 0.008);
    ring.gain.setValueAtTime(1, end);
    ring.gain.linearRampToValueAtTime(0, end + 0.03);
    beat.gain.value = 0.55;
    tone(20, 0.45, beat.gain, t, end + 0.05, 'triangle');              // the hammer
    beat.connect(ring).connect(bus);
    [[440, 0.42], [480, 0.42], [1174, 0.27], [1244, 0.22], [2390, 0.14], [2920, 0.09]].forEach(([f, g]) => tone(f, g, beat, t, end + 0.05));
    [[1174, 0.25, 0.7], [2390, 0.14, 0.5], [3510, 0.08, 0.35]].forEach(([f, g, long]) => {   // the metal, after the hammer
      const sing = tone(f, 0, bus, end, end + long);
      sing.gain.setValueAtTime(g, end);
      sing.gain.exponentialRampToValueAtTime(0.0002, end + long);
    });
  });
  return () => {
    const t = ctx.currentTime;
    bus.gain.setValueAtTime(BELL_VOLUME, t);
    bus.gain.linearRampToValueAtTime(0, t + 0.012);                     // at once, without a click
    oscs.forEach(o => { try { o.stop(t + 0.03); } catch { /* over */ } });
  };
}
// Sleigh bells: handfuls of tiny, very high, unrelated tones, four to the second
function sleighBells({ delay = 0, seconds, peak, from = 0, to = 0, fade = 0.6 }) {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx, t0 = ctx.currentTime + delay, gain = ctx.createGain(), far = ctx.createBiquadFilter();
  far.type = 'lowpass';
  far.frequency.setValueAtTime(11000, t0);
  far.frequency.setValueAtTime(11000, t0 + seconds * 0.55);
  far.frequency.exponentialRampToValueAtTime(2600, t0 + seconds);       // further away, duller
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(1.6, seconds * 0.3));
  gain.gain.setValueAtTime(peak, t0 + seconds * (1 - fade));
  gain.gain.exponentialRampToValueAtTime(0.0002, t0 + seconds);
  far.connect(gain);
  if (ctx.createStereoPanner) {
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(from, t0);
    pan.pan.linearRampToValueAtTime(to, t0 + seconds);
    gain.connect(pan).connect(out);
  } else gain.connect(out);
  for (let at = 0, i = 0; at < seconds; at += 0.23, i++) {
    const t = t0 + at + Math.random() * 0.02, loud = i % 2 ? 0.55 : 1;
    [3150, 3960, 4720, 5610, 6830, 8100].forEach(f => {
      const osc = ctx.createOscillator(), g = ctx.createGain(), long = 0.09 + Math.random() * 0.13;
      osc.frequency.value = f * (0.985 + Math.random() * 0.03);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(loud * (0.1 + Math.random() * 0.14), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + long);
      osc.connect(g).connect(far);
      osc.start(t);
      osc.stop(t + long + 0.02);
    });
  }
}

// phone: { base, pickUp(again), lower() } from setupPhone
function setupSantaCall(phone) {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), scene = $('scene'), inner = scene.querySelector('.scene__inner');
  const receiver = $('layer-phone-receiver');
  const gram = $('telegram'), strips = $('telegramStrips'), full = $('telegramFull'), signature = $('telegramSign');
  const call = $('santaCall'), words = $('callWords'), spoken = $('callLine');
  const skip = $('telegramSkip'), actions = $('telegramActions'), write = $('telegramWrite');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  let state = 'quiet';                                       // quiet → ringing → missed, or answered
  let run = 0, from = null, lifted = false, parts = null;

  /* --- It rings --- */
  const glow = presentEl('div', 'phone-glow');
  const box = LAYERS['phone-base'];
  placeInScene(glow, { x: box.x + box.w / 2, y: box.y + box.h / 2 });
  inner.querySelector('#glows').after(glow);
  const hint = presentEl('button', 'phone-hint');
  hint.type = 'button';
  hint.hidden = true;
  hint.setAttribute('aria-live', 'polite');
  $('stage').after(hint);
  // Above the telephone; on a phone, with the telephone off screen, at that edge of the screen
  function placeHint() {
    if (hint.hidden) return;
    const r = phone.base.getBoundingClientRect(), x = r.left + r.width / 2;
    const away = x < 24 ? 'left' : x > innerWidth - 24 ? 'right' : '';
    hint.dataset.away = away;
    hint.style.visibility = away && state === 'answered' ? 'hidden' : '';     // the way back to the telegram waits by the telephone
    const w = hint.offsetWidth;
    hint.style.left = `${clamp(x - w / 2, 14, innerWidth - w - 14)}px`;
    hint.style.top = `${r.top - hint.offsetHeight - r.height * 0.14}px`;
  }
  const showHint = (text, paper = false) => { hint.textContent = text; hint.classList.toggle('is-paper', paper); hint.hidden = false; placeHint(); };
  stage.addEventListener('scroll', () => requestAnimationFrame(placeHint), { passive: true });
  window.addEventListener('resize', () => requestAnimationFrame(placeHint));
  document.fonts.ready.then(placeHint);
  const glideTo = share => stage.scrollTo({ left: share * stage.scrollWidth - stage.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
  hint.addEventListener('click', () => {
    if (state === 'answered') reopen();
    else if (hint.dataset.away) glideTo((box.x + box.w / 2) / 100);
    else if (!silentTap) phone.pickUp();                     // "tap to hear" is not yet an answer
  });

  // Browsers keep a page silent until the first tap or key. That first one, anywhere, opens the
  // sound; if the telephone is ringing by then, it is heard from that moment. (On a touch screen
  // it is the finger coming up that counts, and a swipe may not: so we listen until it works.)
  let audioUnlocked = false, silentTap = false;
  const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  function unlocked() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    GESTURES.forEach(type => document.removeEventListener(type, unlock, true));
    if (state === 'ringing') { ringHint(); if (!answering) pulse(); }
  }
  let answering = false;                                     // the gesture is on the telephone itself: no need to ring first
  function unlock(e) {
    if (e) {
      const at = e.changedTouches ? e.changedTouches[0] : e;
      answering = !!at && at.clientX !== undefined && !(e.target.closest && e.target.closest('button, a, .note')) && onPhone(at.clientX, at.clientY);
    }
    if (!openSound()) return;
    if (sound.ctx.state === 'running') unlocked();
    else sound.ctx.resume().then(() => { if (sound.ctx.state === 'running') unlocked(); }).catch(() => {});
  }
  ['pointerdown', 'keydown'].forEach(type => document.addEventListener(type, () => { silentTap = sound.on && !audioUnlocked; }, true));
  GESTURES.forEach(type => document.addEventListener(type, unlock, true));
  if (navigator.userActivation && navigator.userActivation.hasBeenActive) unlock();

  // Nothing else in front: no card open, no parcel from a friend
  const free = () => !document.hidden && !document.body.classList.contains('is-present-view') && !document.querySelector('[role="dialog"]:not([hidden])');
  // An iPhone with its side switch on silent mutes web pages too, and doesn't tell us
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  function ringHint() {
    const silent = sound.on && !audioUnlocked, ios = sound.on && IOS;
    showHint(`the telephone is ringing…${silent ? ' tap to hear 🔔' : ''}${ios ? '\nturn your sound on 🔈' : ''}`, silent || ios);
  }
  let cutBell = null, pulseTimer = 0, glowTimer = 0;
  const still = () => receiver.getAnimations().forEach(a => { if (a.id === 'ring') a.cancel(); });
  function stopBell() {
    if (cutBell) cutBell();
    cutBell = null;
  }
  function stopRinging() {
    clearTimeout(pulseTimer);
    clearTimeout(glowTimer);
    stopBell();
    still();
    glow.classList.remove('is-on');
  }
  // One double ring, seen and heard together; the next one 3 seconds later
  function pulse() {
    stopRinging();
    pulseTimer = setTimeout(pulse, 3000);
    if (!free()) return;
    glow.classList.add('is-on');
    glowTimer = setTimeout(() => glow.classList.remove('is-on'), 1100);
    if (audioUnlocked) cutBell = bellRing();
    if (reduceMotion) return;
    const shake = Array.from({ length: 11 }, (_, n) => ({ transform: n === 0 || n === 10 ? 'none' : `translateY(${n % 2 ? -5 : -1}%) rotate(${n % 2 ? 1.3 : -1.1}deg)` }));
    [0, 600].forEach(delay => receiver.animate(shake, { duration: 400, delay, id: 'ring' }));
  }
  $('soundToggle').addEventListener('click', () => setTimeout(() => {     // once the toggle itself has switched
    if (state !== 'ringing') return;
    ringHint();
    if (sound.on) pulse(); else stopBell();
  }));
  async function ring() {
    await wait(4000);
    while (!free()) await wait(700);
    if (state !== 'quiet') return;
    state = 'ringing';
    ringHint();
    pulse();
    await wait(30000);
    if (state !== 'ringing') return;
    stopRinging();
    state = 'missed';
    showHint('someone tried to call. click the phone');
  }
  (document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => window.addEventListener('load', resolve, { once: true }))).then(ring);

  /* --- Santa's voice --- */
  const voices = {};
  function loadVoice(n) {                                    // only asked for once the telephone is answered
    if (!voices[n]) {
      voices[n] = fetch(`assets/santa-${n}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(data => new Promise((resolve, reject) => { openSound(); sound.ctx.decodeAudioData(data, resolve, reject); }))
        .catch(() => { delete voices[n]; return null; });
    }
    return voices[n];
  }
  let voice = null, hiss = null;
  function hushVoice() {
    [voice, hiss].forEach(v => {
      if (!v) return;
      const t = sound.ctx.currentTime;
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setTargetAtTime(0, t, 0.03);
      try { v.source.stop(t + 0.2); } catch { /* already over */ }
    });
    voice = hiss = null;
  }
  // The open line underneath: hiss and a few soft pops
  function openLine() {
    const out = openSound();
    if (!out || hiss) return;
    const ctx = sound.ctx, source = ctx.createBufferSource(), gain = ctx.createGain(), band = ctx.createBiquadFilter();
    source.buffer = lineCrackle();
    source.loop = true;
    band.type = 'bandpass';
    band.frequency.value = 1500;
    band.Q.value = 0.5;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.13, ctx.currentTime + 0.15);
    source.connect(band).connect(gain).connect(out);
    source.start();
    hiss = { source, gain };
  }
  // One of the four lines, down an old telephone: a narrow band, a carbon microphone's rough
  // edge, and a level that wavers a little. With the sound off it still runs, behind the closed
  // speaker, so switching it on in the middle of a word finds him there
  function speak(buffer) {
    const out = openSound();
    if (!buffer || !out) return;
    const ctx = sound.ctx, source = ctx.createBufferSource(), low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter();
    const rough = ctx.createWaveShaper(), flutter = ctx.createGain(), gain = ctx.createGain();
    source.buffer = buffer;
    low.type = 'highpass';  low.frequency.value = 300;
    high.type = 'lowpass';  high.frequency.value = 3400;
    rough.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(2.2 * (i / 512 - 1)) / Math.tanh(2.2));
    rough.oversample = '2x';
    const steps = Math.max(4, Math.round(buffer.duration * 9));
    let level = 1;
    flutter.gain.setValueCurveAtTime(Float32Array.from({ length: steps }, () => { level += (1 - level) * 0.35 + (Math.random() - 0.5) * 0.14; return level; }), ctx.currentTime, buffer.duration);
    gain.gain.value = SANTA_VOLUME;
    source.connect(low).connect(high).connect(rough).connect(flutter).connect(gain).connect(out);
    source.start();
    voice = { source, gain, from: ctx.currentTime };
  }
  // A line and its caption: the whole line is laid out at once and each word is inked as he
  // says it, by the recording's own clock (by the screen's, if there is no recording)
  async function sayLine(n) {
    const mine = run, { text, at, secs } = SANTA_LINES[n];
    const buffer = await Promise.race([loadVoice(n), wait(5000)]);
    if (mine !== run) return;
    const inks = text.split(' ').map(w => presentEl('span', 'call__word', w));
    words.replaceChildren(...inks.flatMap((el, i) => (i ? [' ', el] : [el])));
    spoken.textContent = text;
    voice = null;
    speak(buffer);
    await new Promise(done => {
      let t = 0, last = performance.now();
      const step = now => {
        if (mine !== run) return done();
        t += Math.min(0.1, Math.max(0, now - last) / 1000);
        last = now;
        if (voice && sound.ctx.state === 'running') t = sound.ctx.currentTime - voice.from;
        inks.forEach((el, i) => el.classList.toggle('is-on', t >= at[i]));
        if (t < secs) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }

  /* --- The telegram --- */
  const cells = [];                                          // every letter on the strips, in order (spaces left out)
  function layStrips() {
    const pen = document.createElement('canvas').getContext('2d');
    const cs = getComputedStyle(strips);
    pen.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const lines = telegramLines(parts, s => pen.measureText(s).width, strips.clientWidth - 26);
    $('telegramTo').textContent = parts.to;
    $('telegramTo').classList.toggle('is-greek', GREEK.test(parts.to));
    const random = seededRandom(2412);
    cells.length = 0;
    strips.replaceChildren(...lines.map(({ text, end }) => {
      const strip = presentEl('span', 'telegram__strip');
      strip.style.rotate = `${((random() - 0.5) * 1.1).toFixed(2)}deg`;
      strip.style.marginLeft = `${(random() * 7).toFixed(1)}px`;
      const letters = [...text];
      letters.forEach((ch, i) => {
        const el = presentEl('span', 'telegram__letter', ch);
        if (GREEK.test(ch)) el.classList.add('is-greek');
        strip.append(el);
        if (/\s/.test(ch)) return;
        cells.push({ el, strip, stop: end && i === letters.length - 1 });   // a breath after each sentence
      });
      return strip;
    }));
  }
  const inked = n => cells.slice(0, n).forEach(c => { c.el.classList.add('is-on'); c.strip.classList.add('is-on'); });
  let typed = 0;
  async function typeAll() {
    const mine = run;
    while (typed < cells.length) {
      const c = cells[typed++];
      cells[typed - 2]?.el.classList.remove('is-caret');
      if (!c.strip.classList.contains('is-on')) {
        c.strip.classList.add('is-on');
        if (gram.scrollHeight > gram.clientHeight) c.strip.scrollIntoView({ block: 'nearest', behavior: 'smooth' });   // on a low screen the paper follows the typing
      }
      c.el.classList.add('is-on', 'is-caret');
      presentNoise(0.018, x => (1 - x) ** 3, 'bandpass', 2500 + Math.random() * 900, 1.2, 0.1);
      if (c.stop) presentThump(0.045, 150, 70);
      await wait(c.stop ? 330 : 35);
      if (mine !== run) return;
    }
  }
  function setDone(done) {
    skip.hidden = done;
    actions.hidden = !done;
    if (!done) return;
    strips.querySelector('.is-caret')?.classList.remove('is-caret');
  }
  // It comes in from the side like something put through the door, then types itself out
  let delivered = false;
  async function deliver() {
    const mine = ++run;
    delivered = true;
    keepFlag(CALLED_KEY);                                  // for the scrapbook (10z)
    parts = telegramParts();
    typed = 0;
    full.textContent = '';
    signature.classList.remove('is-on');
    show();
    layStrips();
    write.hidden = parts.hasLetter;
    setDone(false);
    gram.scrollTop = 0;
    presentNoise(0.5, x => Math.sin(Math.PI * x) * (1 - x), 'bandpass', 2600, 0.7, 0.09);   // paper, sliding
    if (reduceMotion) { finish(); return; }
    gram.classList.add('is-delivered');
    await wait(1150);
    if (mine !== run) return;
    await typeAll();
    if (mine !== run) return;
    sign();
    await wait(900);
    if (mine === run) finish();
  }
  // Signed by hand, the last thing on the paper
  function sign() {
    strips.querySelector('.is-caret')?.classList.remove('is-caret');
    signature.classList.add('is-on');
    if (gram.scrollHeight > gram.clientHeight) signature.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function finish() {
    typed = cells.length;
    inked(typed);
    sign();
    setDone(true);
    full.textContent = `From Santa Claus, North Pole, to ${parts.to}, Librairie de Noël, Paris. ${parts.text.join(' ')} — Santa`;
    if (gram.contains(document.activeElement) || document.activeElement === document.body) $('telegramStory').focus({ preventScroll: true });
    if (gram.scrollHeight > gram.clientHeight) gram.scrollTo({ top: gram.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  skip.addEventListener('click', () => { run++; finish(); });

  function pick() { lifted = true; phoneUp = true; document.dispatchEvent(new CustomEvent('phone:line')); }
  async function putDown() {
    if (!lifted) return;
    lifted = false;
    phoneUp = false;
    await phone.lower();
    document.dispatchEvent(new CustomEvent('phone:line'));
  }
  /* --- The call --- */
  async function answer() {                                  // the receiver is already on its way up
    from = document.activeElement;
    state = 'answered';
    hint.hidden = true;
    stopRinging();
    const mine = ++run, lines = [1, getSantaLetter() ? 2 : 3, 4];
    pick();
    openSound();
    lines.forEach(loadVoice);
    openLine();
    sleighBells({ delay: 0.35, seconds: 1.9, peak: 0.05 });
    words.replaceChildren();
    spoken.textContent = '';
    call.hidden = false;
    call.focus({ preventScroll: true });
    await Promise.all([tarotFontsReady(), wait(1500)]);
    for (const n of lines) {
      if (mine !== run) return;
      await sayLine(n);
      if (mine === run) await wait(300);
    }
    if (mine === run) afterCall();
  }
  function endCall() {
    const held = call.contains(document.activeElement);
    run++;
    hushVoice();
    call.hidden = true;
    if (held && from && from.isConnected && from !== document.body && from !== hint) from.focus({ preventScroll: true });
    return putDown();
  }
  // The receiver down, the sleigh, and then the telegram (once nothing else is open in front)
  async function afterCall() {
    const down = endCall(), mine = run;
    await down;
    await wait(250);
    if (mine !== run) return;
    await fly();
    await wait(2200);                                        // "merry Christmas" has its moment first
    while (mine === run && !free()) await wait(500);
    if (mine === run) deliver();
  }
  $('callSkip').addEventListener('click', afterCall);
  $('callHang').addEventListener('click', () => { endCall(); showHint('Santa’s telegram'); });
  let stamped = false;
  function show() {
    gram.hidden = false;
    hint.hidden = true;
    if (!stamped) {
      stamped = true;
      tarotFontsReady().then(() => $('telegramPostmark').append(telegramPostmark(getComputedStyle(document.documentElement).getPropertyValue('--stamp-red').trim())));
    }
    document.body.classList.add('is-on-phone');              // the speaker switch stays in reach, as on the carol line
    gram.focus({ preventScroll: true });
  }
  // The telegram again, all of it (with today's letter, if they have written one since)
  function reopen() {
    from = document.activeElement;
    if (!delivered) { deliver(); return; }                   // they hung up on him: it still has to arrive
    gram.classList.remove('is-delivered');
    run++;
    parts = telegramParts();
    show();
    layStrips();
    write.hidden = parts.hasLetter;
    finish();
  }
  function close(focus = true) {
    if (gram.hidden) return;
    run++;
    gram.hidden = true;
    gram.classList.remove('is-delivered');
    document.body.classList.remove('is-on-phone');
    showHint('Santa’s telegram');
    if (focus && from && from.isConnected && from !== document.body && from !== hint) from.focus({ preventScroll: true });
  }
  $('telegramReplay').addEventListener('click', () => { close(false); phone.pickUp(true); });
  $('telegramClose').addEventListener('click', () => close());
  write.addEventListener('click', () => { close(false); $('santaTab').click(); });
  let laidAt = 0;
  window.addEventListener('resize', () => requestAnimationFrame(() => {
    if (gram.hidden || laidAt === strips.clientWidth) return;
    laidAt = strips.clientWidth;
    layStrips();
    inked(typed);
  }));
  document.addEventListener('keydown', e => {
    if (!call.hidden && e.key === 'Escape' && document.querySelectorAll('[role="dialog"]:not([hidden])').length === 1) { $('callHang').click(); return; }
    if (gram.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {
      e.preventDefault();
      const items = [...gram.querySelectorAll('button, a'), $('soundToggle')].filter(b => !b.closest('[hidden]'));
      const i = items.indexOf(document.activeElement);
      items[i < 0 ? (e.shiftKey ? items.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus({ preventScroll: true });
    }
  });
  document.addEventListener('visibilitychange', () => {      // another tab: he waits
    if (call.hidden || !sound.ctx) return;
    (document.hidden ? sound.ctx.suspend() : sound.ctx.resume()).catch(() => {});
  });

  /* --- The sleigh --- */
  const night = presentEl('div', 'sleigh-sky');
  night.setAttribute('aria-hidden', 'true');
  night.hidden = true;
  placeInScene(night, WINDOW_GLASS);
  night.innerHTML = `<div class="sleigh-moon"></div><canvas class="sleigh-dust"></canvas><div class="sleigh"><span class="sleigh__glow"></span>${sleighSVG('focusable="false"')}</div>`;
  $('snow').before(night);                                   // behind the falling snow, like everything out there
  const moon = night.querySelector('.sleigh-moon'), dust = night.querySelector('.sleigh-dust'), sleigh = night.querySelector('.sleigh');
  moon.style.left = `${MOON.x * 100}%`;
  moon.style.top = `${MOON.y * 100}%`;
  moon.style.width = `${MOON.r * 200}%`;
  const dusk = presentEl('div', 'room-dim room-dusk');
  inner.querySelector('.room-dim').after(dusk);
  const merry = presentEl('p', 'merry');
  merry.setAttribute('role', 'status');
  document.body.append(merry);
  // One soft gold spark, drawn once, stamped many times
  let spark = null;
  function goldSpark() {
    if (spark) return spark;
    spark = sizedCanvas(32, 32);
    const s = spark.getContext('2d'), g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
    const css = getComputedStyle(document.documentElement), token = name => css.getPropertyValue(name).trim();
    g.addColorStop(0, token('--headlight'));
    g.addColorStop(0.3, token('--gold'));
    g.addColorStop(1, `${token('--gold')}00`);               // gold all the way out: a plain "transparent" leaves a dark ring
    s.fillStyle = g;
    s.fillRect(0, 0, 32, 32);
    return spark;
  }
  function drawSparks(c, sparks, dt, unit) {
    c.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > p.life) { sparks.splice(i, 1); continue; }
      if (p.age < 0) continue;
      p.vx *= 1 - 0.9 * dt;
      p.vy += p.fall * unit * dt;
      p.x += (p.vx + Math.sin(p.age * 3 + p.seed) * 5 * unit) * dt;
      p.y += p.vy * dt;
      const a = Math.min(1, p.age * 9) * (1 - p.age / p.life) * (0.65 + 0.35 * Math.sin(p.age * 14 + p.seed));
      c.globalAlpha = Math.max(0, a);
      c.drawImage(goldSpark(), p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    c.globalAlpha = 1;
  }
  let flight = null, merryTimer = 0;
  const fly = () => flight || (flight = takeOff().finally(() => { flight = null; }));
  async function takeOff() {
    clearTimeout(merryTimer);
    merry.classList.remove('is-on');
    glideTo((WINDOW_GLASS.x + WINDOW_GLASS.w / 2) / 100);
    night.hidden = false;
    sleigh.style.visibility = 'hidden';
    void night.offsetWidth;                                  // so the moon fades in, not pops in
    scene.classList.add('is-sleigh');
    night.classList.add('has-moon');
    await wait(reduceMotion ? 700 : 1900);
    const seconds = reduceMotion ? 10 : 6.2;
    sleighBells({ seconds: seconds + 1.6, peak: 0.13, from: -0.85, to: 0.85, fade: 0.5 });
    await new Promise(done => {
      const w = night.offsetWidth, h = night.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1), unit = w / 340;
      dust.width = Math.round(w * dpr);
      dust.height = Math.round(h * dpr);
      const c = dust.getContext('2d'), sparks = [];
      const long = w * 0.6, tall = long * SLEIGH_VIEW.h / SLEIGH_VIEW.w;
      sleigh.style.width = `${long}px`;
      sleigh.style.visibility = '';
      const arc = x => MOON.y * h + h * 0.085 * ((x / w - MOON.x - 0.12) ** 2 - 0.0144);   // through the moon, highest just after it
      const start = performance.now();
      let last = start, owed = 0;
      const step = now => {
        const dt = Math.min(0.05, (now - last) / 1000), t = (now - start) / 1000, p = t / seconds;
        last = now;
        const x = -long / 2 + (w + long * 1.06) * p;
        const bob = reduceMotion ? 0 : Math.sin(t * 3.1) * 2.2 * unit;
        const y = arc(x) + bob, tilt = Math.atan2(arc(x + 1) - arc(x - 1), 2) + (reduceMotion ? 0 : Math.cos(t * 3.1) * 0.012);
        sleigh.style.transform = `translate(${x - long / 2}px, ${y - tall / 2}px) rotate(${tilt}rad)`;
        if (!reduceMotion) {
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
          c.globalCompositeOperation = 'source-over';
          c.clearRect(0, 0, w, h);
          if (p < 1) {
            owed += dt * 190;
            for (; owed >= 1; owed--) {                      // from the runners, a few from the hooves
              const along = Math.random() < 0.72 ? -0.5 + Math.random() * 0.18 : -0.3 + Math.random() * 0.75;
              sparks.push({
                x: x + along * long, y: y + tilt * along * long + tall * (0.1 + Math.random() * 0.32),
                vx: -(6 + Math.random() * 20) * unit, vy: (Math.random() * 8 - 2) * unit, fall: 7 + Math.random() * 9,
                r: (1.1 + Math.random() ** 2 * 3.6) * unit, age: 0, life: 1.1 + Math.random() * 1.7, seed: Math.random() * 7,
              });
            }
          }
          drawSparks(c, sparks, dt, unit);
        }
        if (p < 1 || sparks.length) requestAnimationFrame(step);
        if (p >= 1 && !done.called) { done.called = true; sleigh.style.visibility = 'hidden'; done(); }
      };
      requestAnimationFrame(step);
    });
    if (!reduceMotion) shopSparks();
    await wait(reduceMotion ? 200 : 700);
    scene.classList.remove('is-sleigh');                     // the lights come back; the moon stays up
    merry.textContent = 'merry Christmas ✨';
    merry.classList.add('is-on');
    merryTimer = setTimeout(() => merry.classList.remove('is-on'), 12000);
  }
  // A last handful comes down inside the shop
  function shopSparks() {
    const canvas = presentEl('canvas', 'shop-dust');
    canvas.setAttribute('aria-hidden', 'true');
    stage.after(canvas);
    const w = innerWidth, h = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1), unit = h / 700;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const c = canvas.getContext('2d');
    c.scale(dpr, dpr);
    const sparks = Array.from({ length: 44 }, () => ({
      x: Math.random() * w, y: h * (-0.02 + Math.random() * 0.4), vx: 0, vy: (18 + Math.random() * 30) * unit, fall: 9,
      r: (1.4 + Math.random() ** 2 * 4) * unit, age: -Math.random() * 1.6, life: 2.4 + Math.random() * 2.2, seed: Math.random() * 7,
    }));
    let last = performance.now();
    const step = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, w, h);
      drawSparks(c, sparks, dt, unit);
      if (sparks.length) requestAnimationFrame(step); else canvas.remove();
    };
    requestAnimationFrame(step);
  }

  /* --- The story picture (the same system as the others) --- */
  const card = $('telegramCard'), view = $('telegramCanvas'), viewCtx = view.getContext('2d');
  const waitNote = $('telegramWait'), zoomOpen = $('telegramZoomOpen');
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  let bg = 'shop', ground = null, art = null, blob = null, storyRun = 0;
  try { const b = localStorage.getItem(TELEGRAM_BG_KEY); if (RECEIPT_BGS.includes(b)) bg = b; } catch { /* private mode */ }
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  const paint = k => paintTelegramStory(ground, parts, art, bg, k);
  function fit() {
    if (card.hidden) return;
    const maxH = window.innerWidth < 900 ? window.innerHeight - 72 : window.innerHeight * 0.92;
    const cs = getComputedStyle(card);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - padX;
    for (let pass = 0; pass < 2; pass++) {
      const chrome = card.scrollHeight - view.offsetHeight;
      const h = Math.floor(Math.max(200, Math.min(maxH - chrome, maxW * 16 / 9)));
      view.style.height = `${h}px`;
      view.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(view.offsetHeight);
    if (Math.abs(k - view.width / STORY_W) < 1e-6) return;
    view.width = Math.round(STORY_W * k);
    view.height = Math.round(STORY_H * k);
    if (ground && art) viewCtx.drawImage(paint(k), 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  async function drawStory(fade) {
    const mine = ++storyRun;
    await tarotFontsReady();
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--sleigh-ink').trim();
    const [g, picture] = await Promise.all([storyGround(bg), svgImage(sleighSVG(`width="1800" height="400" color="${ink}"`))]);
    if (mine !== storyRun) return;
    ground = g;
    art = picture;
    const whole = paint(1);
    blob = new Promise(resolve => whole.toBlob(resolve, 'image/png'));
    const shown = paint(view.width / STORY_W);
    waitNote.hidden = true;
    zoomOpen.hidden = false;
    if (!fade || reduceMotion) { viewCtx.drawImage(shown, 0, 0); return; }
    const before = copyCanvas(view), start = performance.now();
    const stepFade = now => {
      if (mine !== storyRun) return;
      const a = Math.min(1, (now - start) / 250);
      viewCtx.globalAlpha = 1;
      viewCtx.drawImage(before, 0, 0);
      viewCtx.globalAlpha = a;
      viewCtx.drawImage(shown, 0, 0);
      viewCtx.globalAlpha = 1;
      if (a < 1) requestAnimationFrame(stepFade);
    };
    requestAnimationFrame(stepFade);
  }
  $('telegramStory').addEventListener('click', () => {
    close(false);
    card.hidden = false;
    ground = null;
    blob = null;
    waitNote.hidden = false;
    zoomOpen.hidden = true;
    viewCtx.clearRect(0, 0, view.width, view.height);
    showBg();
    fit();
    card.scrollTop = 0;
    drawStory(false);
    $('telegramSave').focus({ preventScroll: true });
  });
  function closeStory(back) {
    if (card.hidden) return;
    storyRun++;
    card.hidden = true;
    if (!back) { if (from && from.isConnected && from !== hint) from.focus({ preventScroll: true }); return; }
    reopen();
  }
  $('telegramBack').addEventListener('click', () => closeStory(true));
  $('telegramCardClose').addEventListener('click', () => closeStory(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) closeStory(false); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || storyZoom.contains(e.target)) return;
    closeStory(false);
  });
  swatches.forEach(s => s.addEventListener('click', () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    try { localStorage.setItem(TELEGRAM_BG_KEY, bg); } catch { /* fine: just this visit */ }
    showBg();
    drawStory(true);
  }));
  zoomOpen.addEventListener('click', () => { if (ground && art) storyZoom.open(paint, zoomOpen); });
  $('telegramSave').addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = 'santa-called-me.png', file = new File([png], name, { type: 'image/png' }), done = $('telegramStoryStatus');
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        done.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png), a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    done.textContent = 'Saved for your story.';
  });

  strips.closest('.telegram__paper').style.setProperty('--grain', `url(${makeGrain('#ffffff').toDataURL()})`);
  return { wants: () => state === 'ringing' || state === 'missed', answer };
}

// The picture: the moon and the sleigh in the top corner, the telegram large under them
function paintTelegramStory(ground, parts, sleigh, bg, k = 1) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const light = bg === 'cream';
  const c = sizedCanvas(Math.round(STORY_W * k), Math.round(STORY_H * k));
  const o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ground, 0, 0, c.width, c.height);
  o.scale(k, k);
  const tracked = (str, size, x0, y, tr, { align = 'center', weight = '' } = {}) => {
    o.font = `${weight} ${size}px "Courier Prime"`;
    o.textAlign = 'left';
    o.textBaseline = 'alphabetic';
    const w = [...str].reduce((sum, ch) => sum + o.measureText(ch).width + tr, -tr);
    let x = align === 'center' ? x0 - w / 2 : x0;
    [...str].forEach(ch => { o.fillText(ch, x, y); x += o.measureText(ch).width + tr; });
    return w;
  };

  // the telegram's size comes from its words: the largest type that fits its room
  const W = 900, PAD = 62, HEAD = 312, FOOT = 142;
  let size = 44, lines, lineH;                               // at 43 "DEAR READER — THIS IS SANTA." just fits one strip
  do {
    size -= 1;
    o.font = `${size}px "Courier Prime", "Courier New", monospace`;
    lines = telegramLines(parts, s => o.measureText(s).width, W - 2 * PAD - 44);
    lineH = Math.round(size * 1.86);
  } while (HEAD + FOOT + lines.length * lineH > 1000 && size > 26);
  const H = HEAD + FOOT + lines.length * lineH;
  const top = 548 + Math.max(0, (1000 - H) / 2) * 0.55, cy = top + H / 2;

  // the moon, then the sleigh across it
  const mx = 838, my = Math.min(452, top - 136), mr = 104, moonlight = token('--moon');
  const halo = o.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 2.5);
  halo.addColorStop(0, moonlight);
  halo.addColorStop(1, `${moonlight}00`);
  o.globalAlpha = light ? 0.9 : 0.3;
  o.fillStyle = halo;
  o.beginPath();
  o.arc(mx, my, mr * 2.5, 0, Math.PI * 2);
  o.fill();
  o.globalAlpha = 1;
  o.fillStyle = moonlight;
  if (light) { o.shadowColor = token('--gold'); o.shadowBlur = 40 * k; }
  o.beginPath();
  o.arc(mx, my, mr, 0, Math.PI * 2);
  o.fill();
  o.shadowBlur = 0;
  if (sleigh) {
    o.save();
    o.translate(mx - 118, my + 4);
    o.rotate(-0.07);
    if (!light) { o.shadowColor = moonlight; o.shadowBlur = 12 * k; }      // a thin rim of moonlight, so it reads on a dark ground
    o.drawImage(sleigh, -245, -245 * SLEIGH_VIEW.h / SLEIGH_VIEW.w, 490, 490 * SLEIGH_VIEW.h / SLEIGH_VIEW.w);
    o.restore();
  }

  o.fillStyle = token(light ? '--ink' : '--cream');
  tracked('SANTA CALLED ME TONIGHT · LIBRAIRIE DE NOËL', 24, STORY_W / 2, 292, 5);

  // the paper
  o.save();
  o.translate(STORY_W / 2, cy);
  o.rotate(-2.2 * Math.PI / 180);
  const x = -W / 2, y = -H / 2;
  [[60, 30, 0.45], [9, 4, 0.35]].forEach(([blur, dy, a]) => {
    o.shadowColor = `rgb(8 4 10 / ${light ? a * 0.6 : a})`;
    o.shadowBlur = blur * k;
    o.shadowOffsetY = dy * k;
    o.fillStyle = token('--telegram');
    o.fillRect(x, y, W, H);
  });
  o.shadowColor = 'transparent';
  o.fillStyle = o.createPattern(makeGrain('#ffffff'), 'repeat');
  o.fillRect(x, y, W, H);
  o.fillStyle = token('--ink');
  tracked('TÉLÉGRAMME', 46, 0, y + 92, 11, { weight: 'bold' });
  o.fillRect(x + PAD, y + 120, W - 2 * PAD, 3);
  o.fillRect(x + PAD, y + 127, W - 2 * PAD, 1.5);
  // the printed form: who it's from, who it's to
  [['FROM:', TELEGRAM_FROM], ['TO:', `${parts.to} · ${TELEGRAM_PLACE}`], ['DATE:', TELEGRAM_DATE]].forEach(([label, value], i) => {
    const base = y + 166 + i * 50, room = W - 2 * PAD - 100;
    o.globalAlpha = 0.7;
    tracked(label, 22, x + PAD, base, 2, { align: 'left' });
    o.globalAlpha = 1;
    let fs = 27;
    do { fs -= 1; o.font = `bold ${fs}px "Courier Prime"`; } while (o.measureText(value).width + [...value].length > room && fs > 15);
    tracked(value, fs, x + PAD + 100, base, 1, { align: 'left', weight: 'bold' });
    o.globalAlpha = 0.4;
    o.fillRect(x + PAD, base + 15, W - 2 * PAD, 1.5);
    o.globalAlpha = 1;
  });

  // the pasted strips
  const random = seededRandom(2412);
  lines.forEach(({ text: line }, i) => {
    o.save();
    o.font = `${size}px "Courier Prime", "Courier New", monospace`;
    const w = o.measureText(line).width + 32, h = size * 1.5;
    const sx = x + PAD + random() * 10, sy = y + HEAD + i * lineH;
    o.translate(sx + w / 2, sy + h / 2);
    o.rotate((random() - 0.5) * 0.014);
    o.shadowColor = 'rgb(60 40 16 / 0.34)';
    o.shadowBlur = 5 * k;
    o.shadowOffsetY = 2 * k;
    o.fillStyle = token('--telegram-strip');
    o.fillRect(-w / 2, -h / 2, w, h);
    o.shadowColor = 'transparent';
    o.fillStyle = token('--ink');
    o.textAlign = 'left';
    o.textBaseline = 'middle';
    o.fillText(line, -w / 2 + 16, size * 0.05);
    if (GREEK.test(line)) {
      o.strokeStyle = o.fillStyle;
      o.lineWidth = size * 0.045;
      [...line].forEach((ch, n, all) => { if (GREEK.test(ch)) o.strokeText(ch, -w / 2 + 16 + o.measureText(all.slice(0, n).join('')).width, size * 0.05); });
    }
    o.restore();
  });

  // signed by hand
  o.save();
  o.translate(x + W - PAD - 24, y + H - 58);
  o.rotate(-0.07);
  o.fillStyle = token('--ink');
  o.textAlign = 'right';
  o.textBaseline = 'alphabetic';
  o.font = 'italic 92px "Instrument Serif"';
  o.fillText('— Santa', 0, 0);
  o.restore();

  // the postmark, over the corner: what falls outside the paper isn't there
  o.save();
  o.beginPath();
  o.rect(x, y, W, H);
  o.clip();
  o.translate(x + 78, y + 58);
  o.rotate(-0.24);
  o.globalAlpha = 0.86;
  o.globalCompositeOperation = 'multiply';
  o.drawImage(telegramPostmark(token('--stamp-red')), -77, -77, 154, 154);
  o.restore();
  o.restore();

  o.fillStyle = token(light ? '--ink' : '--cream');
  o.textAlign = 'center';
  o.textBaseline = 'alphabetic';
  o.font = '30px "Courier Prime"';
  o.fillText('answer the call → librairiedenoel.netlify.app', STORY_W / 2, 1604);
  o.globalAlpha = 0.65;
  tracked('DESIGNED BY @EIRINIDESIGNS', 16, STORY_W / 2, 1646, 3);
  o.globalAlpha = 1;
  return c;
}


/* ---------- 10r. Now showing: guess the book behind the film (from day 12) ----------
   Under the side table, five old cinema tickets. Each film began as a book. A ticket's
   rows: the story (shown at once), then director · year and who's in it, each a tap
   away; pick the book from four. Guess after 1 row = 3 hearts, after 2 = 2, after 3 = 1. Right: a heart is punched
   through the stub. Wrong: the stub is stamped SOLD OUT. The five films and the answers'
   order come from the day, so everyone gets the same programme that day. The result is
   kept per day (no replay), and saved as a story picture: one big ticket, the hearts
   punched through it. */

// book, author, director · year, the story, starring
const NOW_SHOWING = [
  ['Little Women', 'Louisa May Alcott', 'Greta Gerwig · 2019', 'four sisters, one attic full of stories', 'Saoirse Ronan, Florence Pugh, Timothée Chalamet'],
  ['Pride and Prejudice', 'Jane Austen', 'Joe Wright · 2005', 'a sharp-tongued sister meets a man who seems far too proud', 'Keira Knightley, Matthew Macfadyen'],
  ['The Great Gatsby', 'F. Scott Fitzgerald', 'Baz Luhrmann · 2013', 'a mysterious millionaire throws the parties of the decade', 'Leonardo DiCaprio, Carey Mulligan, Tobey Maguire'],
  ['Harry Potter and the Philosopher’s Stone', 'J.K. Rowling', 'Chris Columbus · 2001', 'on his 11th birthday, a boy learns he’s a wizard', 'Daniel Radcliffe, Emma Watson, Rupert Grint'],
  ['The Hunger Games', 'Suzanne Collins', 'Gary Ross · 2012', 'a girl volunteers in her little sister’s place', 'Jennifer Lawrence, Josh Hutcherson'],
  ['Gone Girl', 'Gillian Flynn', 'David Fincher · 2014', 'a wife vanishes on their fifth anniversary', 'Ben Affleck, Rosamund Pike'],
  ['The Fellowship of the Ring', 'J.R.R. Tolkien', 'Peter Jackson · 2001', 'a small hero must destroy a very dangerous piece of jewellery', 'Elijah Wood, Ian McKellen, Viggo Mortensen'],
  ['The Devil Wears Prada', 'Lauren Weisberger', 'David Frankel · 2006', 'a new assistant at a fashion magazine, a terrifying boss', 'Meryl Streep, Anne Hathaway, Emily Blunt'],
  ['Twilight', 'Stephenie Meyer', 'Catherine Hardwicke · 2008', 'a new girl in a rainy town, a classmate who never eats', 'Kristen Stewart, Robert Pattinson'],
  ['The Fault in Our Stars', 'John Green', 'Josh Boone · 2014', 'two teenagers meet at a cancer support group', 'Shailene Woodley, Ansel Elgort'],
  ['Dune', 'Frank Herbert', 'Denis Villeneuve · 2021', 'a desert planet, giant worms and a very precious spice', 'Timothée Chalamet, Zendaya, Rebecca Ferguson'],
  ['Jurassic Park', 'Michael Crichton', 'Steven Spielberg · 1993', 'an island where the attractions are very much alive', 'Sam Neill, Laura Dern, Jeff Goldblum'],
  ['Forrest Gump', 'Winston Groom', 'Robert Zemeckis · 1994', 'a kind man keeps ending up in history’s biggest moments', 'Tom Hanks, Robin Wright'],
  ['The Notebook', 'Nicholas Sparks', 'Nick Cassavetes · 2004', 'an old man reads a love story aloud in a care home', 'Ryan Gosling, Rachel McAdams'],
  ['Crazy Rich Asians', 'Kevin Kwan', 'Jon M. Chu · 2018', 'she flies to Singapore to meet his family. they’re wealthy. very wealthy', 'Constance Wu, Henry Golding, Michelle Yeoh'],
  ['Life of Pi', 'Yann Martel', 'Ang Lee · 2012', 'a boy, a lifeboat and a Bengal tiger', 'Suraj Sharma, Irrfan Khan'],
  ['The Shining', 'Stephen King', 'Stanley Kubrick · 1980', 'a winter caretaker job at an empty mountain hotel', 'Jack Nicholson, Shelley Duvall'],
  ['Matilda', 'Roald Dahl', 'Danny DeVito · 1996', 'a brilliant little girl, awful parents, a kind teacher', 'Mara Wilson, Danny DeVito, Embeth Davidtz'],
  ['The Princess Diaries', 'Meg Cabot', 'Garry Marshall · 2001', 'an awkward teenager gets a very unexpected visit from her grandmother', 'Anne Hathaway, Julie Andrews'],
  ['Bridget Jones’s Diary', 'Helen Fielding', 'Sharon Maguire · 2001', 'a thirtysomething Londoner counts calories, cigarettes and bad dates', 'Renée Zellweger, Colin Firth, Hugh Grant'],
  ['Me Before You', 'Jojo Moyes', 'Thea Sharrock · 2016', 'a cheerful carer and the man she’s hired to look after', 'Emilia Clarke, Sam Claflin'],
  ['Call Me by Your Name', 'André Aciman', 'Luca Guadagnino · 2017', 'one summer in northern Italy, 1983', 'Timothée Chalamet, Armie Hammer'],
  ['Interview with the Vampire', 'Anne Rice', 'Neil Jordan · 1994', 'a 200-year-old man in New Orleans finally tells a reporter everything', 'Tom Cruise, Brad Pitt, Kirsten Dunst'],
  ['The Godfather', 'Mario Puzo', 'Francis Ford Coppola · 1972', 'a crime family in post-war New York', 'Marlon Brando, Al Pacino'],
  ['Charlie and the Chocolate Factory', 'Roald Dahl', 'Tim Burton · 2005', 'a poor boy, a lucky wrapper, a very strange tour', 'Johnny Depp, Freddie Highmore'],
  ['Les Misérables', 'Victor Hugo', 'Tom Hooper · 2012', 'a former prisoner, a relentless inspector, Paris in revolt', 'Hugh Jackman, Anne Hathaway, Russell Crowe'],
  ['A Christmas Carol', 'Charles Dickens', 'Brian Henson · 1992', 'a miser gets three visitors in one night', 'Michael Caine and the Muppets'],
  ['The Polar Express', 'Chris Van Allsburg', 'Robert Zemeckis · 2004', 'a train stops outside a boy’s house on Christmas Eve', 'Tom Hanks'],
  ['Emma', 'Jane Austen', 'Autumn de Wilde · 2020', 'a matchmaker who is sure she knows best', 'Anya Taylor-Joy, Johnny Flynn'],
  ['Where the Crawdads Sing', 'Delia Owens', 'Olivia Newman · 2022', 'a girl raised alone in the North Carolina marshes', 'Daisy Edgar-Jones'],
  ['The Perks of Being a Wallflower', 'Stephen Chbosky', 'Stephen Chbosky · 2012', 'a shy freshman writes letters to an anonymous friend', 'Logan Lerman, Emma Watson, Ezra Miller'],
  ['Mary Poppins', 'P.L. Travers', 'Robert Stevenson · 1964', 'a nanny arrives with the east wind', 'Julie Andrews, Dick Van Dyke'],
  ['Fight Club', 'Chuck Palahniuk', 'David Fincher · 1999', 'an insomniac office worker meets a soap salesman', 'Brad Pitt, Edward Norton'],
  ['The Silence of the Lambs', 'Thomas Harris', 'Jonathan Demme · 1991', 'an FBI trainee asks a brilliant, dangerous psychiatrist for help', 'Jodie Foster, Anthony Hopkins'],
  ['The Wonderful Wizard of Oz', 'L. Frank Baum', 'Victor Fleming · 1939', 'a farm girl and her dog are blown to a magical land', 'Judy Garland'],
].map(([title, author, director, story, starring]) => ({ title, author, rows: [story, director, starring] }));
const SHOW_ROWS = ['THE STORY', 'DIRECTED BY', 'STARRING'];   // the ticket's rows, top to bottom; the story is shown first
const SHOW_KEY = 'librairie-de-noel:now-showing';         // { [day]: { books: [titles], hearts: [0–3 ×5] } }
const SHOW_SPOT = { x: 77.9, y: 85.3, w: 4.6, h: 6.3 };   // the stack under the side table, % of the scene
const HEART_PATH = 'M12 21.2s-7.6-4.7-10.1-9.4C.3 8.4 2 4.3 5.9 3.9c2.5-.3 4.6.9 6.1 3.1 1.5-2.2 3.6-3.4 6.1-3.1 3.9.4 5.6 4.5 3.8 7.9-2.5 4.7-9.9 9.4-9.9 9.4z';

function shuffled(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// The day's five films: every 7 days the whole pool once, reshuffled each cycle;
// for each, 3 other titles, and the four answers in a shuffled order
function showSet(day) {
  const n = NOW_SHOWING.length, per = 5, daysPerCycle = Math.floor(n / per);
  const step = Math.max(0, day - 12);
  const cycle = Math.floor(step / daysPerCycle), slot = step % daysPerCycle;
  const order = shuffled(NOW_SHOWING.map((_, i) => i), seededRandom(1225 + cycle * 7919));
  const random = seededRandom(day * 104729 + 12);
  return order.slice(slot * per, slot * per + per).map(i => {
    const others = shuffled(NOW_SHOWING.map((_, j) => j).filter(j => j !== i), random).slice(0, 3);
    return { book: NOW_SHOWING[i], options: shuffled([i, ...others], random).map(j => NOW_SHOWING[j]) };
  });
}
function getShowResults() {
  try { return JSON.parse(localStorage.getItem(SHOW_KEY)) || {}; } catch { return {}; }
}
function getShowResult(day) {
  const r = getShowResults()[day];
  if (!r || !Array.isArray(r.hearts) || r.hearts.length !== 5 || !Array.isArray(r.books)) return null;
  if (r.books.join('|') !== showSet(day).map(s => s.book.title).join('|')) return null;   // another day's set
  if (!r.hearts.every(h => Number.isInteger(h) && h >= 0 && h <= 3)) return null;
  return r;
}
function setShowResult(day, r) {
  try {
    const all = getShowResults();
    all[day] = r;
    localStorage.setItem(SHOW_KEY, JSON.stringify(all));
  } catch { /* private mode: it just isn't kept */ }
}
const showScore = hearts => hearts.reduce((a, b) => a + b, 0);
function showLine(score) {
  return score >= 13 ? 'standing ovation. you’ve read the book AND seen the film.'
    : score >= 8 ? 'a solid matinée. a few twists you didn’t see coming.'
    : 'the credits rolled too soon. the books will wait for you.';
}
const showSerial = (day, round) => `Nº ${String(day).padStart(4, '0')}-${String(round).padStart(2, '0')}`;
function heartSVG(filled) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', filled ? 'heart is-filled' : 'heart');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', HEART_PATH);
  svg.append(path);
  return svg;
}

/* --- The story picture: 1080×1920, one big ticket --- */
const TICKET_W = 900, TICKET_H = 1150, TICKET_STUB = 150, TICKET_NOTCH = 22;
// The ticket's outline: rounded corners, a half-circle notch top and bottom at the stub line
function ticketPath(o, w, h, r, stub, notch) {
  o.beginPath();
  o.moveTo(r, 0);
  o.lineTo(stub - notch, 0);
  o.arc(stub, 0, notch, Math.PI, 0, true);
  o.lineTo(w - r, 0);
  o.arcTo(w, 0, w, r, r);
  o.lineTo(w, h - r);
  o.arcTo(w, h, w - r, h, r);
  o.lineTo(stub + notch, h);
  o.arc(stub, h, notch, 0, Math.PI, true);
  o.lineTo(r, h);
  o.arcTo(0, h, 0, h - r, r);
  o.lineTo(0, r);
  o.arcTo(0, 0, r, 0, r);
  o.closePath();
}
function tracked(o, text, x, y, spacing) {          // letter-spaced text, centred on x
  const chars = [...text];
  const widths = chars.map(ch => o.measureText(ch).width);
  let at = x - (widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)) / 2;
  const align = o.textAlign;
  o.textAlign = 'left';
  chars.forEach((ch, i) => { o.fillText(ch, at, y); at += widths[i] + spacing; });
  o.textAlign = align;
}
function fitFont(o, text, max, size, family, weight = '') {
  o.font = `${weight}${size}px ${family}`;
  while (o.measureText(text).width > max && size > 12) { size -= 1; o.font = `${weight}${size}px ${family}`; }
  return size;
}
// The ticket itself, holes and all, drawn flat (no shadow), at 2×
function ticketArt(res, token) {
  const W = TICKET_W, H = TICKET_H, S = 2, STUB = TICKET_STUB;
  const ink = token('--ticket-ink');
  const c = sizedCanvas(W * S, H * S);
  const o = c.getContext('2d');
  o.scale(S, S);
  ticketPath(o, W, H, 22, STUB, TICKET_NOTCH);
  o.fillStyle = token('--paper');
  o.fill();
  o.save();
  o.clip();
  const random = seededRandom(res.day * 977);
  for (let i = 0; i < 9000; i++) {                                 // fine grain
    o.fillStyle = random() < 0.5 ? `rgb(90 60 40 / ${0.03 + random() * 0.06})` : `rgb(255 255 250 / ${0.05 + random() * 0.08})`;
    o.fillRect(random() * W, random() * H, 1 + random(), 1 + random());
  }
  // a little age at the edges
  o.strokeStyle = 'rgb(120 90 60 / 0.12)';
  o.lineWidth = 18;
  ticketPath(o, W, H, 22, STUB, TICKET_NOTCH);
  o.stroke();
  o.restore();

  // the thin double border, and the stub's perforation
  o.strokeStyle = ink;
  o.lineWidth = 2;
  [[16, 16], [24, 24]].forEach(([x], k) => {
    o.globalAlpha = k ? 0.55 : 0.85;
    o.beginPath();
    o.roundRect(x, x, W - 2 * x, H - 2 * x, 10);
    o.stroke();
  });
  o.globalAlpha = 1;
  o.fillStyle = ink;
  for (let y = TICKET_NOTCH + 14; y < H - TICKET_NOTCH - 10; y += 14) {
    o.beginPath(); o.arc(STUB, y, 2.6, 0, Math.PI * 2); o.fill();
  }

  // the stub: ADMIT ONE and the serial, up the side
  o.save();
  o.translate(STUB / 2, H / 2);
  o.rotate(-Math.PI / 2);
  o.textAlign = 'center';
  o.textBaseline = 'middle';
  o.font = '50px Gloock';
  tracked(o, 'ADMIT ONE', 150, -10, 8);
  o.font = '22px "Courier Prime"';
  tracked(o, showSerial(res.day, 5), -300, 30, 3);
  o.restore();

  // the main side
  const cx = STUB + (W - STUB) / 2, inner = W - STUB - 100;
  o.fillStyle = ink;
  o.textAlign = 'center';
  o.textBaseline = 'alphabetic';
  o.font = 'bold 24px "Courier Prime"';
  tracked(o, 'CINÉMA DE NOËL · PARIS', cx, 104, 5);
  fitFont(o, `NOW SHOWING #${res.day}`, inner, 76, 'Gloock');
  o.fillText(`NOW SHOWING #${res.day}`, cx, 196);
  o.font = '24px "Courier Prime"';
  tracked(o, formatDate(dateOfDay(res.day)).toUpperCase() + ' 2026', cx, 244, 2);
  const rule = y => { o.fillRect(STUB + 50, y, W - STUB - 100, 2); o.fillRect(STUB + 50, y + 6, W - STUB - 100, 1); };
  rule(276);

  // the hearts: 5 rows of 3, earned ones punched through, the others printed outlines
  const HEART = 72, GX = 20, GY = 14, gx = STUB + 70, gy = 312;
  const heart = new Path2D(HEART_PATH);
  const at = (row, i) => [gx + i * (HEART + GX), gy + row * (HEART + GY)];
  res.hearts.forEach((h, row) => {
    for (let i = 0; i < 3; i++) {
      const [x, y] = at(row, i);
      o.save();
      o.translate(x, y);
      o.scale(HEART / 24, HEART / 24);
      if (i < h) {                                                  // the paper's torn edge around the hole
        o.fillStyle = 'rgb(140 110 80 / 0.45)';
        o.translate(12, 12); o.scale(1.07, 1.07); o.translate(-12, -12);
        o.fill(heart);
      } else {
        o.strokeStyle = ink;
        o.lineWidth = 1.1;
        o.stroke(heart);
      }
      o.restore();
    }
  });
  o.save();
  o.globalCompositeOperation = 'destination-out';
  res.hearts.forEach((h, row) => {
    for (let i = 0; i < h; i++) {
      const [x, y] = at(row, i);
      o.save();
      o.translate(x, y);
      o.scale(HEART / 24, HEART / 24);
      o.fill(heart);
      o.restore();
    }
  });
  o.restore();

  // the score, beside the hearts
  const sx = gx + 3 * HEART + 2 * GX + (W - 50 - (gx + 3 * HEART + 2 * GX)) / 2;
  const score = showScore(res.hearts);
  o.fillStyle = ink;
  o.textAlign = 'center';
  o.font = '150px Gloock';
  o.fillText(`${score}/15`, sx, 560);
  o.font = 'italic 34px "Instrument Serif"';
  const words = showLine(score).split(' ');
  const lines = [''];
  words.forEach(w => {
    const next = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
    if (o.measureText(next).width > 400) lines.push(w); else lines[lines.length - 1] = next;
  });
  lines.forEach((l, i) => o.fillText(l, sx, 630 + i * 42));
  rule(gy + 5 * HEART + 4 * GY + 26);

  // tonight's programme
  let y = gy + 5 * HEART + 4 * GY + 86;
  o.font = 'bold 22px "Courier Prime"';
  tracked(o, 'TONIGHT’S PROGRAMME', cx, y, 5);
  y += 50;
  res.books.forEach((title, i) => {
    const text = `${i + 1}. ${title}`;
    fitFont(o, text, inner, 26, '"Courier Prime"');
    o.fillText(text, cx, y + i * 40);
  });
  o.globalAlpha = 0.75;
  o.font = '16px "Courier Prime"';
  tracked(o, 'DESIGNED BY @EIRINIDESIGNS', cx, H - 48, 3);
  o.globalAlpha = 1;
  return c;
}
// The whole story at scale k (k = 1: the 1080×1920 file)
function paintShowStory(ground, res, bg, k = 1) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const light = bg === 'cream';
  const c = sizedCanvas(Math.round(STORY_W * k), Math.round(STORY_H * k));
  const o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ground, 0, 0, c.width, c.height);
  o.scale(k, k);
  const art = ticketArt(res, token);
  const top = 220;
  o.save();
  o.translate(STORY_W / 2, top + TICKET_H / 2);
  o.rotate(-2 * Math.PI / 180);
  // two shadows: a soft one far below, a close one at the edges (and inside the holes)
  o.shadowColor = light ? 'rgb(43 34 48 / 0.3)' : 'rgb(0 0 0 / 0.45)';
  o.shadowBlur = 60 * k;
  o.shadowOffsetY = 30 * k;
  o.drawImage(art, -TICKET_W / 2, -TICKET_H / 2, TICKET_W, TICKET_H);
  o.shadowColor = light ? 'rgb(43 34 48 / 0.35)' : 'rgb(0 0 0 / 0.5)';
  o.shadowBlur = 5 * k;
  o.shadowOffsetY = 3 * k;
  o.drawImage(art, -TICKET_W / 2, -TICKET_H / 2, TICKET_W, TICKET_H);
  o.restore();

  o.fillStyle = token(light ? '--ink' : '--cream');
  o.textAlign = 'center';
  o.textBaseline = 'alphabetic';
  o.font = '56px Gloock';
  const after = top + TICKET_H + 120;
  o.fillText('can you beat me?', STORY_W / 2, after);
  o.font = '30px "Courier Prime"';
  o.fillText('play yours → librairiedenoel.netlify.app', STORY_W / 2, Math.min(after + 62, 1620));
  return c;
}

function setupNowShowing(currentDay) {
  if (currentDay < 12) return;
  const inner = document.querySelector('.scene__inner');
  const $ = id => document.getElementById(id);
  const card = $('showCard');
  const views = { intro: $('showIntro'), round: $('showRound'), result: $('showResult'), story: $('showStoryView') };
  const status = $('showStatus');
  const set = showSet(currentDay);

  // The invisible button over the stack under the side table
  const spot = document.createElement('button');
  spot.type = 'button';
  spot.className = 'show-spot';
  spot.setAttribute('aria-label', 'Now showing: guess the book behind the film');
  spot.setAttribute('aria-expanded', 'false');
  spot.setAttribute('aria-controls', 'showCard');
  placeInScene(spot, SHOW_SPOT);
  inner.append(spot);
  let hint = null;
  if (currentDay === 12) {                                   // day 12: a hint, until it's opened
    hint = document.createElement('p');
    hint.className = 'show-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'the book behind the film?';
    placeInScene(hint, { x: SHOW_SPOT.x + SHOW_SPOT.w / 2, y: SHOW_SPOT.y - 0.6 });
    spot.after(hint);                                     // it stays by the books, even off screen on phones
    const lift = on => () => hint.classList.toggle('is-lifted', on);
    spot.addEventListener('pointerenter', lift(true));
    spot.addEventListener('pointerleave', lift(false));
    spot.addEventListener('focus', lift(true));
    spot.addEventListener('blur', lift(false));
  }
  const show = name => Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name; });

  // --- Sounds ---
  function playNoise(seconds, shape, filter, freq, q, peak, delay = 0) {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    const b = ctx.createBuffer(1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = b;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = peak;
    src.connect(f).connect(g).connect(out);
    src.start(ctx.currentTime + delay);
  }
  function tone(freqs, { peak = 0.03, decay = 0.9, gap = 0.12, slide = 0, delay = 0 } = {}) {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    freqs.forEach((f, i) => {
      const t = ctx.currentTime + 0.02 + delay + i * gap;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(f, t);
      if (slide) osc.frequency.exponentialRampToValueAtTime(f * slide, t + decay);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    });
  }
  // ka-chunk: the printing press, two short knocks
  const printSound = () => {
    playNoise(0.03, x => (1 - x) ** 3, 'bandpass', 2200, 1, 0.35);
    playNoise(0.06, x => (1 - x) ** 2, 'lowpass', 600, 0.8, 0.55, 0.07);
    tone([110], { peak: 0.05, decay: 0.09, delay: 0.07 });
  };
  const punchSound = () => { playNoise(0.025, x => (1 - x) ** 4, 'highpass', 3000, 0.7, 0.45); tone([1046.5, 1318.5], { peak: 0.025, decay: 0.8, gap: 0.13, delay: 0.12 }); };
  const stampSound = () => { tone([120], { peak: 0.12, decay: 0.28, slide: 0.6 }); playNoise(0.12, x => (1 - x) ** 2, 'lowpass', 300, 0.7, 0.35); };

  // --- One round ---
  const ticket = $('showTicket'), rows = [...ticket.querySelectorAll('.ticket__row')];
  const answers = $('showAnswers'), clueButton = $('showClue');
  const after = $('showAfter'), verdict = $('showVerdict'), roundHearts = $('showHearts'), next = $('showNext');
  const sold = $('showSold'), punchFlash = $('showPunch'), heading = $('showTitle');
  let round = 0, clues = 0, answered = false, hearts = [], shown = [];

  // A locked row: its label stays, the text is a covered bar with "tap to reveal" (a button)
  function lockRow(row, i) {
    row.classList.add('is-locked');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ticket__reveal';
    button.setAttribute('aria-label', `Reveal ${SHOW_ROWS[i].toLowerCase()}, costs a heart`);
    const bar = document.createElement('span');
    bar.className = 'ticket__bar';
    const label = document.createElement('span');
    label.className = 'ticket__tap';
    label.textContent = 'tap to reveal';
    button.append(bar, label);
    button.addEventListener('click', () => { if (!answered) revealRow(i); });
    row.querySelector('dd').replaceChildren(button);
  }
  // Any row can be revealed (each one costs a heart); "reveal next clue" takes the topmost
  function revealRow(i = shown.indexOf(false), quiet = false) {
    if (i < 0 || shown[i]) return;
    const row = rows[i], dd = row.querySelector('dd');
    const hadFocus = dd.contains(document.activeElement);
    shown[i] = true;
    dd.textContent = set[round].book.rows[i];
    row.classList.remove('is-locked');
    if (!quiet) {
      clues++;
      printSound();
      status.textContent = `${SHOW_ROWS[i].toLowerCase()}: ${dd.textContent}`;
    }
    dd.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
    clueButton.hidden = answered || clues >= 3;
    if (hadFocus) (clueButton.hidden ? heading : clueButton).focus({ preventScroll: true });
  }
  function startRound() {
    show('round');
    $('showCount').textContent = `film ${round + 1} of 5`;
    $('showSerial').textContent = showSerial(currentDay, round + 1);
    clues = 0;
    answered = false;
    ticket.classList.remove('is-punched');
    sold.hidden = true;
    shown = [false, false, false];
    rows.forEach(lockRow);
    answers.replaceChildren(...set[round].options.map((b, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'show-card__answer';
      button.textContent = `${b.title}, ${b.author}`;
      button.setAttribute('aria-keyshortcuts', String(i + 1));
      button.addEventListener('click', () => pick(i));
      return button;
    }));
    after.hidden = true;
    clueButton.hidden = false;
    revealRow(0);                                         // the story, to start
    heading.focus({ preventScroll: true });              // inside the card, but no answer looks chosen
  }
  function pick(i) {
    if (answered) return;
    answered = true;
    const s = set[round];
    const right = s.options[i] === s.book;
    const won = right ? 4 - clues : 0;
    hearts.push(won);
    [...answers.children].forEach((b, j) => {
      b.disabled = true;
      if (s.options[j] === s.book) {                      // the book, whether you picked it or not: ink-filled, tagged
        b.dataset.state = 'correct';
        const tag = document.createElement('span');
        tag.className = 'show-card__tag';
        tag.textContent = '♥ the book';
        b.append(tag);
      } else if (j === i) b.dataset.state = 'wrong';
    });
    clueButton.hidden = true;
    shown.forEach((done, r) => { if (!done) revealRow(r, true); });   // the rest of the ticket, free, once it's answered
    if (right) {
      punchSound();
      ticket.classList.add('is-punched');                 // the heart-shaped hole (a mask on the stub)
      if (!reduceMotion) {
        punchFlash.animate([{ opacity: 0.55, transform: 'scale(1.35)' }, { opacity: 0, transform: 'scale(1)' }],
          { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      }
    } else {
      stampSound();
      sold.hidden = false;
      sold.animate(reduceMotion
        ? [{ opacity: 0 }, { opacity: 0.85 }]
        : [{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 0.85, transform: 'scale(1)' }],
        { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    verdict.textContent = right ? 'it’s a match ♡' : 'not this time';
    roundHearts.replaceChildren(...[0, 1, 2].map(n => heartSVG(n < won)));
    roundHearts.setAttribute('aria-label', `${won} of 3 hearts`);
    if (!reduceMotion) {
      [...roundHearts.children].forEach((h, n) => h.animate(
        [{ transform: 'scale(0.4)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: 380, delay: 150 + n * 90, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }));
    }
    next.textContent = round === 4 ? 'see the programme →' : 'next film →';
    after.hidden = false;
    status.textContent = `${right ? 'It’s a match' : 'Not this time'}: ${s.book.title} by ${s.book.author}. ${won} of 3 hearts.`;
    next.focus({ preventScroll: true });
  }
  clueButton.addEventListener('click', () => { if (!answered && clues < 3) revealRow(); });   // the topmost locked row
  next.addEventListener('click', () => {
    if (!answered) return;
    round++;
    if (round < 5) return startRound();
    result = { day: currentDay, books: set.map(s => s.book.title), hearts };
    setShowResult(currentDay, result);
    showResult();
  });

  // --- The result ---
  let result = getShowResult(currentDay);
  function showResult() {
    show('result');
    card.classList.remove('is-printed');
    const score = showScore(result.hearts);
    $('showNo').textContent = `now showing #${currentDay}`;
    const grid = $('showGrid');
    grid.replaceChildren(...result.hearts.map(h => {
      const row = document.createElement('span');
      row.className = 'show-card__row';
      row.append(...[0, 1, 2].map(n => heartSVG(n < h)));
      return row;
    }));
    grid.setAttribute('aria-label', result.hearts.map((h, i) => `film ${i + 1}: ${h} of 3 hearts`).join(', '));
    $('showScore').textContent = `${score} / 15`;
    $('showLine').textContent = showLine(score);
    $('showBooks').replaceChildren(...result.books.map(title => {
      const li = document.createElement('li');
      li.textContent = title;
      return li;
    }));
    $('showTomorrow').hidden = currentDay >= TOTAL_DAYS;
    $('showSave').focus({ preventScroll: true });
  }

  // Copy result: the hearts as text, one group per film
  const copyButton = $('showCopy');
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {                // older iOS: a hidden field, selected by hand
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.append(field);
      const range = document.createRange();
      range.selectNodeContents(field);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      field.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      field.remove();
      ok ? resolve() : reject(new Error('copy'));
    });
  }
  let copied = 0;
  copyButton.addEventListener('click', () => {
    const score = showScore(result.hearts);
    const text = [
      `Librairie de Noël · now showing #${currentDay} 🎟️`,
      result.hearts.map(h => '♥'.repeat(h) + '♡'.repeat(3 - h)).join(' '),
      `${score}/15`,
      'librairiedenoel.netlify.app',
    ].join('\n');
    copyText(text).then(() => {
      copyButton.textContent = 'copied ✓';
      status.textContent = 'Result copied.';
      clearTimeout(copied);
      copied = setTimeout(() => { copyButton.textContent = 'copy result'; }, 2000);
    }).catch(() => { status.textContent = 'Couldn’t copy, sorry.'; });
  });

  // --- The story picture ---
  const view = $('showCanvas'), viewCtx = view.getContext('2d');
  const wait = $('showWait'), zoomOpen = $('showZoomOpen');
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  let bg = getReceiptBg(), ground = null, blob = null, run = 0;
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  showBg();
  const viewK = () => view.width / STORY_W;
  function fit() {
    if (card.hidden || views.story.hidden) return;
    const narrow = window.innerWidth < 900;
    const maxH = narrow ? window.innerHeight - 72 : window.innerHeight * 0.92;
    const cs = getComputedStyle(card);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - padX;
    for (let pass = 0; pass < 2; pass++) {
      const chrome = card.scrollHeight - view.offsetHeight;
      const h = Math.floor(Math.max(200, Math.min(maxH - chrome, maxW * 16 / 9)));
      view.style.height = `${h}px`;
      view.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(view.offsetHeight);
    if (Math.abs(k - viewK()) < 1e-6) return;
    view.width = Math.round(STORY_W * k);
    view.height = Math.round(STORY_H * k);
    if (ground) viewCtx.drawImage(paintShowStory(ground, result, bg, k), 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  async function draw(fade) {
    const token = ++run;
    await receiptFontsReady();
    if (bg === 'shop') await loadRoomImage();
    ground = await storyGround(bg);
    if (token !== run) return;
    const picture = paintShowStory(ground, result, bg, 1);
    blob = new Promise(resolve => picture.toBlob(resolve, 'image/png'));
    const shown = paintShowStory(ground, result, bg, viewK());
    wait.hidden = true;
    zoomOpen.hidden = false;
    if (!fade || reduceMotion) { viewCtx.drawImage(shown, 0, 0); return; }
    const before = copyCanvas(view), start = performance.now();
    const step = now => {
      if (token !== run) return;
      const a = Math.min(1, (now - start) / 250);
      viewCtx.globalAlpha = 1;
      viewCtx.drawImage(before, 0, 0);
      viewCtx.globalAlpha = a;
      viewCtx.drawImage(shown, 0, 0);
      viewCtx.globalAlpha = 1;
      if (a < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function showStory() {
    show('story');
    card.classList.add('is-printed');
    wait.hidden = false;
    zoomOpen.hidden = true;
    viewCtx.clearRect(0, 0, view.width, view.height);
    ground = null;
    fit();
    card.scrollTop = 0;
    draw(false);
    $('showSaveStory').focus({ preventScroll: true });
  }
  $('showSave').addEventListener('click', showStory);
  $('showBack').addEventListener('click', () => { run++; showResult(); });
  swatches.forEach(s => s.addEventListener('click', () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    setReceiptBg(bg);
    showBg();
    if (!views.story.hidden) draw(true);
  }));
  zoomOpen.addEventListener('click', () => {
    if (ground) storyZoom.open(k => paintShowStory(ground, result, bg, k), zoomOpen);
  });
  $('showSaveStory').addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = `now-showing-${currentDay}.png`;
    const file = new File([png], name, { type: 'image/png' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        status.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status.textContent = 'Saved for your story.';
  });

  // --- Keyboard: 1–4 pick an answer, Enter goes on to the next film ---
  card.addEventListener('keydown', e => {
    if (views.round.hidden) return;
    if (!answered && /^[1-4]$/.test(e.key)) { e.preventDefault(); pick(Number(e.key) - 1); }
    else if (answered && e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); next.click(); }
  });

  // --- Open and close ---
  $('showStart').addEventListener('click', () => { round = 0; hearts = []; startRound(); });
  let openedFrom = null, flickered = false;
  $('showIntroNo').textContent = `NOW SHOWING #${currentDay}`;
  function open() {
    openedFrom = document.activeElement;
    card.hidden = false;
    spot.setAttribute('aria-expanded', 'true');
    if (hint) hint.classList.add('is-gone');
    if (result) showResult();
    else if (views.round.hidden) {
      show('intro');
      card.classList.remove('is-printed');
      if (!flickered && !reduceMotion) { flickered = true; $('showIntroTicket').classList.add('is-flickering'); }   // once
      $('showStart').focus({ preventScroll: true });
    }
    else card.focus({ preventScroll: true });           // a round in progress: carry on where you were
  }
  function close() {
    if (card.hidden) return;
    run++;
    card.hidden = true;
    spot.setAttribute('aria-expanded', 'false');
    if (openedFrom && (card.contains(document.activeElement) || document.activeElement === card || document.activeElement === document.body)) {
      openedFrom.focus({ preventScroll: true });
    }
  }
  spot.addEventListener('click', () => (card.hidden ? open() : close()));
  $('showClose').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || spot.contains(e.target) || storyZoom.contains(e.target)) return;
    close();
  });
}


/* ---------- 10s. Lights out: a flashlight escape room (from day 13) ----------
   A flashlight lies on the books by the armchair. Click it: the shop's lights flicker
   twice and go out. In the dark, a warm beam follows the mouse (on phones, 70px above
   the finger). Four marks in invisible ink are hidden around the room, readable only in
   the beam: hold the light on one for 0.4s and it's copied into the notebook. The four
   marks open the bookseller's lockbox (three versions: digits read left to right,
   symbols with their numbers, or four letters). Inside: a letter, an old photograph and
   a slip of paper. The time is saved as a story picture: a polaroid of the dark shop. */

const FLASHLIGHT_ALPHA = 0.3;
// Where the marks can be (the centre of each, % of the scene), each on a surface
// Only in the middle of the room (x 30–70, y 30–88): never near an edge or under the notebook
const ESCAPE_SPOTS = [
  { x: 39.5, y: 45.0 },   // the left curtain, its lower fold
  { x: 60.0, y: 45.0 },   // the right curtain, its lower fold
  { x: 50.0, y: 55.5 },   // the window frame, bottom centre
  { x: 59.7, y: 51.6 },   // the street lamp outside, on the glass
  { x: 45.6, y: 66.0 },   // the left poinsettia's pot
  { x: 58.4, y: 66.4 },   // the right poinsettia's pot
  { x: 50.0, y: 69.8 },   // the cat's blanket
  { x: 44.0, y: 75.0 },   // the windowsill panel, left
  { x: 56.0, y: 75.0 },   // the windowsill panel, right
  { x: 66.0, y: 64.0 },   // the armchair's back
  { x: 66.0, y: 78.6 },   // the armchair's seat
  { x: 43.2, y: 80.4 },   // the gift tag on the right parcel
  { x: 55.8, y: 84.0 },   // the book stack under the flashlight
  { x: 36.5, y: 55.2 },   // a big ornament, right side of the tree
];
const ESCAPE_MIDDLE = { from: 30, to: 70 };   // the band of the room the marks live in (% of its width)
const ESCAPE_SYMBOLS = ['☾', '✦', '♥', '♣'];
const ESCAPE_WORD = ['N', 'O', 'Ë', 'L'];
const ESCAPE_LETTERS = [...'ABCDE', 'Ë', ...'FGHIJKLMNOPQRSTUVWXYZ'];
const ESCAPE_HINTS = {
  A: 'the shop reads left to right.',
  B: 'each symbol keeps its number.',
  C: 'the shop’s name, in one word.',
};
const ESCAPE_KEY = 'librairie-de-noel:lights-out';
function escapeStore() {
  try { return JSON.parse(localStorage.getItem(ESCAPE_KEY)) || {}; } catch { return {}; }
}
function escapeSave(data) {
  try { localStorage.setItem(ESCAPE_KEY, JSON.stringify(data)); } catch { /* private mode: no memory, no problem */ }
}
const mmss = ms => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// One play: the version, four marks on four random spots, and the lock's code
function escapePlan(version, usable = () => true) {
  const pool = ESCAPE_SPOTS.filter(usable);
  let spots, tries = 0;
  // left to right needs four clearly different columns (the cat's blanket and the window share one)
  do spots = shuffled(pool.length >= 4 && tries < 400 ? pool : ESCAPE_SPOTS).slice(0, 4);
  while (version === 'A' && tries++ < 800 && spots.some((s, i) => spots.some((t, j) => i < j && Math.abs(s.x - t.x) < 4)));
  const digits = shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map(String);
  const tilt = () => Math.random() * 10 - 5;
  let marks, code;
  if (version === 'A') {
    marks = spots.map((s, i) => ({ ...s, text: digits[i] }));
    code = marks.slice().sort((a, b) => a.x - b.x).map(m => m.text);
  } else if (version === 'B') {
    marks = spots.map((s, i) => ({ ...s, text: `${ESCAPE_SYMBOLS[i]}${digits[i]}` }));
    code = digits;                                          // in the lock's fixed order: ☾ ✦ ♥ ♣
  } else {
    marks = spots.map((s, i) => ({ ...s, text: ESCAPE_WORD[i] }));
    code = ESCAPE_WORD;
  }
  marks.forEach(m => { m.rot = tilt(); m.found = false; m.dwell = 0; });
  return { version, marks, code, letters: version === 'C' };
}

// The polaroid's photo: the shop in the dark, one warm beam on the flashlight's books
const POL_W = 860, POL_H = 1060, POL_PHOTO = 780;
function escapePhoto(room, torch, token) {
  const P = POL_PHOTO;
  const c = sizedCanvas(P, P);
  const o = c.getContext('2d');
  const dark = token('--dark-room');
  // the square crop: around the flashlight, inside the room
  const spotX = (LAYERS.flashlight.x + LAYERS.flashlight.w / 2) / 100 * SCENE.width;
  const spotY = (LAYERS.flashlight.y + LAYERS.flashlight.h / 2) / 100 * SCENE.height;
  const S = 1900;
  const sx = clamp(spotX - S / 2, 0, SCENE.width - S), sy = clamp(spotY - S * 0.62, 0, SCENE.height - S);
  const k = P / S;
  o.fillStyle = dark;
  o.fillRect(0, 0, P, P);
  if (room) o.drawImage(room, sx * room.naturalWidth / SCENE.width, sy * room.naturalHeight / SCENE.height,
    S * room.naturalWidth / SCENE.width, S * room.naturalHeight / SCENE.height, 0, 0, P, P);
  const L = LAYERS.flashlight;
  if (torch && torch.naturalWidth) {
    o.drawImage(torch, (L.x / 100 * SCENE.width - sx) * k, (L.y / 100 * SCENE.height - sy) * k, L.w / 100 * SCENE.width * k, L.h / 100 * SCENE.height * k);
  }
  const bx = (spotX - sx) * k, by = (spotY - sy) * k - 20, R = 240;
  // the dark, with the beam cut out of it
  const night = sizedCanvas(P, P), n = night.getContext('2d');
  n.fillStyle = rgbaFromHex(dark, 0.94);
  n.fillRect(0, 0, P, P);
  n.globalCompositeOperation = 'destination-out';
  const g = n.createRadialGradient(bx, by, 0, bx, by, R);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.6, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  n.fillStyle = g;
  n.fillRect(0, 0, P, P);
  o.drawImage(night, 0, 0);
  const warm = token('--beam-warm');
  const t = o.createRadialGradient(bx, by, 0, bx, by, R);
  t.addColorStop(0, rgbaFromHex(warm, 0.1));
  t.addColorStop(1, rgbaFromHex(warm, 0));
  o.fillStyle = t;
  o.fillRect(0, 0, P, P);
  // a little film grain
  const random = seededRandom(1313);
  for (let i = 0; i < 9000; i++) {
    o.fillStyle = random() < 0.5 ? 'rgba(255,240,220,0.07)' : 'rgba(0,0,0,0.12)';
    o.fillRect(random() * P, random() * P, 1.4, 1.4);
  }
  return c;
}

// A red-ink stamp, worn like the PAID one: two frames, the words, then uneven ink
function escapeStamp(lines, color, seed) {
  const pad = 10, W = 300, H = 170;
  const c = sizedCanvas(W + pad * 2, H + pad * 2);
  const s = c.getContext('2d');
  s.translate(pad, pad);
  s.strokeStyle = s.fillStyle = color;
  const rr = (x, y, w, h, r) => { s.beginPath(); s.roundRect(x, y, w, h, r); s.stroke(); };
  s.lineWidth = 5; rr(2, 2, W - 4, H - 4, 14);
  s.lineWidth = 2; rr(12, 12, W - 24, H - 24, 8);
  s.textAlign = 'left';
  s.textBaseline = 'middle';
  const tracked = (text, size, y, tr) => {
    s.font = `bold ${size}px "Courier Prime"`;
    const w = [...text].reduce((sum, ch) => sum + s.measureText(ch).width + tr, -tr);
    let x = W / 2 - w / 2;
    [...text].forEach(ch => { s.fillText(ch, x, y); x += s.measureText(ch).width + tr; });
  };
  tracked(lines[0], 32, 58, 6);
  tracked(lines[1], 60, 112, 4);
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'destination-out';
  const random = seededRandom(seed);
  for (let i = 0; i < c.width * c.height / 30; i++) {
    s.globalAlpha = 0.15 + random() * 0.6;
    s.fillRect(random() * c.width, random() * c.height, 1 + random() * 2.4, 1 + random() * 2.4);
  }
  for (let i = 0; i < 6; i++) {
    s.globalAlpha = 0.18;
    s.beginPath();
    s.ellipse(random() * c.width, random() * c.height, 10 + random() * 26, 6 + random() * 14, random() * 3, 0, Math.PI * 2);
    s.fill();
  }
  return c;
}

function escapePolaroid(res, photo, token) {
  const c = sizedCanvas(POL_W, POL_H);
  const o = c.getContext('2d');
  o.fillStyle = token('--polaroid');
  o.fillRect(0, 0, POL_W, POL_H);
  o.drawImage(photo, 40, 40, POL_PHOTO, POL_PHOTO);
  const ink = token('--receipt-ink');
  o.fillStyle = ink;
  o.textBaseline = 'alphabetic';
  o.textAlign = 'left';
  const tracked = (text, font, x, y, tr) => {
    o.font = font;
    [...text].forEach(ch => { o.fillText(ch, x, y); x += o.measureText(ch).width + tr; });
  };
  tracked(`LIGHTS OUT · ESCAPE #${res.day}`, 'bold 27px "Courier Prime"', 56, 898, 2);
  tracked(`VERSION ${res.version}`, '24px "Courier Prime"', 56, 940, 3);
  o.globalAlpha = 0.7;
  tracked('DESIGNED BY @EIRINIDESIGNS', '15px "Courier Prime"', 56, 1020, 2.4);
  o.globalAlpha = 1;
  // the stamp, pressed on a little crooked
  const stamp = escapeStamp(['ESCAPED', mmss(res.time)], token('--stamp-red'), 1300 + res.time % 997);
  o.save();
  o.globalAlpha = 0.85;
  o.globalCompositeOperation = 'multiply';
  o.translate(POL_W - 175, 935);
  o.rotate(-8 * Math.PI / 180);
  o.drawImage(stamp, -stamp.width / 2, -stamp.height / 2);
  o.restore();
  return c;
}

function paintEscapeStory(ground, res, photo, bg, k = 1) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const light = bg === 'cream';
  const c = sizedCanvas(Math.round(STORY_W * k), Math.round(STORY_H * k));
  const o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ground, 0, 0, c.width, c.height);
  o.scale(k, k);
  const art = escapePolaroid(res, photo, token);
  const top = 210;
  o.save();
  o.translate(STORY_W / 2, top + POL_H / 2);
  o.rotate(-2 * Math.PI / 180);
  o.shadowColor = light ? 'rgb(43 34 48 / 0.3)' : 'rgb(0 0 0 / 0.45)';
  o.shadowBlur = 60 * k;
  o.shadowOffsetY = 30 * k;
  o.drawImage(art, -POL_W / 2, -POL_H / 2, POL_W, POL_H);
  o.shadowColor = light ? 'rgb(43 34 48 / 0.35)' : 'rgb(0 0 0 / 0.5)';
  o.shadowBlur = 5 * k;
  o.shadowOffsetY = 3 * k;
  o.drawImage(art, -POL_W / 2, -POL_H / 2, POL_W, POL_H);
  o.restore();

  o.fillStyle = token(light ? '--ink' : '--cream');
  o.textAlign = 'center';
  o.textBaseline = 'alphabetic';
  o.font = '56px Gloock';
  const after = top + POL_H + 140;
  o.fillText('can you escape faster? 🔦', STORY_W / 2, after);
  o.font = '30px "Courier Prime"';
  o.fillText('play yours → librairiedenoel.netlify.app', STORY_W / 2, Math.min(after + 62, 1620));
  return c;
}

function setupLightsOut(currentDay) {
  if (currentDay < 13) return;
  const $ = id => document.getElementById(id);
  const inner = document.querySelector('.scene__inner');
  const scene = document.getElementById('scene');
  const stage = document.getElementById('stage');
  const calendar = document.querySelector('.calendar');
  const torch = $('layer-flashlight');
  if (!torch) return;
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();

  // --- The flashlight: alpha hit-test, pointer, a small lift; it goes before the window ---
  let hit = () => false;
  torch.decode().then(() => { hit = pixelReader(torch, 0, FLASHLIGHT_ALPHA); }).catch(() => {});
  const over = e => !e.target.closest('.note') && hit(e.clientX, e.clientY);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden flashlight-pick';
  button.textContent = 'Pick up the flashlight';
  button.addEventListener('click', () => lightsOut());
  inner.append(button);
  let hint = null;
  if (currentDay === 13) {                                   // day 13: a hint, until it's picked up
    hint = document.createElement('p');
    hint.className = 'show-hint flash-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'what’s this for?';
    placeInScene(hint, { x: LAYERS.flashlight.x + LAYERS.flashlight.w / 2, y: LAYERS.flashlight.y - 0.8 });
    inner.append(hint);
  }
  const hover = on => {
    torch.classList.toggle('is-hover', on);
    inner.classList.toggle('is-over-flashlight', on);
    if (hint) hint.classList.toggle('is-lifted', on);
  };
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => hover(over(e)));
  inner.addEventListener('pointerleave', () => hover(false));
  inner.addEventListener('click', e => { if (over(e)) { e.stopPropagation(); e.preventDefault(); hover(false); lightsOut(); } }, true);

  // --- Sounds (Web Audio, all soft) ---
  function noise(seconds, shape, type, freq, q, peak, delay = 0) {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    const b = ctx.createBuffer(1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = b;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = peak;
    src.connect(f).connect(g).connect(out);
    src.start(ctx.currentTime + delay);
  }
  function tone(freq, { peak = 0.03, decay = 0.3, slide = 0, type = 'sine', delay = 0 } = {}) {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    const t = ctx.currentTime + 0.02 + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(freq * slide, t + decay);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + decay + 0.05);
  }
  const buzz = delay => noise(0.08, x => (1 - x) ** 2, 'bandpass', 120, 2, 0.25, delay);
  // a soft power-down: a low hum sliding down, filtered
  function powerDown() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime + 0.02;
    const osc = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.9);
    f.type = 'lowpass';
    f.frequency.value = 520;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    osc.connect(f).connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 1);
    noise(0.03, x => (1 - x) ** 3, 'highpass', 1800, 0.7, 0.2);
  }
  // a pencil scribble: three quick strokes of paper noise
  const scribble = () => [0, 0.09, 0.2].forEach((d, i) => noise(0.07 + i * 0.02, x => Math.sin(Math.PI * x) ** 2, 'bandpass', 3200 + i * 500, 1.2, 0.3, d));
  const tick = () => noise(0.012, x => (1 - x) ** 4, 'highpass', 3800, 0.8, 0.3);
  const clunk = () => { tone(90, { peak: 0.1, decay: 0.22, slide: 0.7 }); noise(0.09, x => (1 - x) ** 2, 'lowpass', 260, 0.7, 0.4); };
  const unlock = () => { noise(0.02, x => (1 - x) ** 4, 'highpass', 2600, 0.7, 0.4); noise(0.03, x => (1 - x) ** 3, 'bandpass', 1500, 1, 0.4, 0.09); tone(880, { peak: 0.02, decay: 0.6, delay: 0.16 }); tone(1318.5, { peak: 0.018, decay: 0.7, delay: 0.26 }); };

  // --- The dark: one canvas over the whole room, with the beam cut out of it ---
  const canvas = $('dark'), o = canvas.getContext('2d');
  const book = $('escapeBook'), card = $('escapeCard');
  let plan = null, playing = false, raf = 0, startAt = 0, t0 = 0, stopAt = 0, lastFind = 0;
  let tx = 0, ty = 0, bx = 0, by = 0, aiming = false, dpr = 1;
  let glimStart = -1e9, glimMark = null, lastSecond = -1;
  const DARK = () => rgbaFromHex(token('--dark-room'), 0.94);
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  window.addEventListener('resize', () => { if (!canvas.hidden) size(); });
  const sceneBox = () => scene.getBoundingClientRect();
  const beamRadius = () => (window.innerWidth < 640 ? window.innerWidth * 0.22 : sceneBox().width * 0.11);
  const at = (m, r = sceneBox()) => [r.left + m.x / 100 * r.width, r.top + m.y / 100 * r.height];
  const debug = new URLSearchParams(location.search).get('escape-debug') === '1';   // every mark shown, for testing
  // Panning in the dark: the room's centre mid-screen, and never further than the middle band needs
  const roomW = () => sceneBox().width;
  const centreScroll = () => clamp(roomW() / 2 - stage.clientWidth / 2, 0, stage.scrollWidth - stage.clientWidth);
  function panRange() {
    const W = roomW(), vw = stage.clientWidth, max = stage.scrollWidth - stage.clientWidth;
    const lo = ESCAPE_MIDDLE.from / 100 * W - vw * 0.2, hi = ESCAPE_MIDDLE.to / 100 * W - vw * 0.8;
    return [clamp(lo, 0, max), clamp(hi, 0, max)];
  }
  // What sits over the room while it's dark: the notebook, the title, the badge corner
  function uiBoxes() {
    const boxes = [book.getBoundingClientRect()];
    document.querySelectorAll('.hud--top > *').forEach(el => boxes.push(el.getBoundingClientRect()));
    const vw = window.innerWidth, vh = window.innerHeight;
    boxes.push({ left: vw - 200, right: vw, top: vh - 64, bottom: vh });   // the Netlify badge
    return boxes;
  }

  // How dark, and how open the beam, t ms after the click
  const FLICKER = [[0, 0], [110, 0.6], [200, 0.05], [430, 0.72], [560, 0.08], [900, 0.15], [1250, 1]];
  function darkness(t) {
    if (reduceMotion) return Math.min(1, t / 600);
    for (let i = 1; i < FLICKER.length; i++) {
      const [ta, a] = FLICKER[i - 1], [tb, b] = FLICKER[i];
      if (t <= tb) return a + (b - a) * (t - ta) / (tb - ta);
    }
    return 1;
  }
  const outAt = () => (reduceMotion ? 600 : 1250);          // the moment it's fully dark (the timer starts)
  const beamOpen = t => clamp((t - outAt()) / 400, 0, 1);

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const t = now - startAt;
    bx += (tx - bx) * 0.25;
    by += (ty - by) * 0.25;
    // near an edge, the room slides along (there's no panning by hand in the dark)
    // Only where the screen is narrower than the middle band: within 15% of a side, a slow glide
    if (aiming && t > outAt()) {
      const vw = window.innerWidth, edge = vw * 0.15;
      const push = tx < edge ? -(edge - tx) / edge : tx > vw - edge ? (tx - (vw - edge)) / edge : 0;
      const [lo, hi] = panRange();
      if (push && lo <= hi) stage.scrollLeft = clamp(stage.scrollLeft + push * 4, lo, hi);
    }
    draw(t, now);
    if (playing && t > outAt()) find(now);
    if (playing && !stopAt) {
      const sec = Math.floor(Math.max(0, now - t0) / 1000);
      if (sec !== lastSecond) { lastSecond = sec; $('escapeTime').textContent = mmss(sec * 1000); }
    }
  }
  function draw(t, now) {
    const d = dpr, W = canvas.width, H = canvas.height;
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalCompositeOperation = 'source-over';
    o.globalAlpha = 1;
    o.clearRect(0, 0, W, H);
    o.globalAlpha = darkness(t);
    o.fillStyle = DARK();
    o.fillRect(0, 0, W, H);
    o.globalAlpha = 1;
    const open = beamOpen(t);
    if (!open) return;
    const R = beamRadius() * (0.35 + 0.65 * open);
    const g = o.createRadialGradient(bx * d, by * d, 0, bx * d, by * d, R * d);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.6, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    o.globalCompositeOperation = 'destination-out';
    o.globalAlpha = open;
    o.fillStyle = g;
    o.fillRect((bx - R) * d, (by - R) * d, R * 2 * d, R * 2 * d);
    o.globalCompositeOperation = 'source-over';
    const warm = token('--beam-warm');
    const w = o.createRadialGradient(bx * d, by * d, 0, bx * d, by * d, R * d);
    w.addColorStop(0, rgbaFromHex(warm, 0.06));
    w.addColorStop(1, rgbaFromHex(warm, 0));
    o.fillStyle = w;
    o.fillRect((bx - R) * d, (by - R) * d, R * 2 * d, R * 2 * d);
    o.globalAlpha = 1;
    // the marks: invisible ink, warm and faintly glowing, only inside the beam
    if (!plan) return;
    const box = sceneBox(), fs = box.height * 0.022;
    const ink = token('--invisible-ink');
    const pulse = glimMark ? Math.max(0, Math.sin(Math.PI * Math.min(1, (now - glimStart) / 1400))) : 0;
    o.font = `${fs * d}px "Homemade Apple", cursive`;
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    plan.marks.forEach(m => {
      const [x, y] = at(m, box);
      const dist = Math.hypot(x - bx, y - by);
      let a = debug ? 0.92 : clamp((R - dist) / (R * 0.4), 0, 1) * 0.92;
      if (m === glimMark && pulse) a = Math.max(a, pulse * 0.3 * clamp(1 - (dist - R) / R, 0, 1));
      if (a <= 0.01) return;
      o.save();
      o.globalAlpha = a;
      o.translate(x * d, y * d);
      o.rotate(m.rot * Math.PI / 180);
      o.shadowColor = rgbaFromHex(ink, 0.8);
      o.shadowBlur = 10 * d;
      o.fillStyle = ink;
      o.fillText(m.text, 0, 0);
      o.restore();
    });
  }

  // A mark is found when the beam's centre stays on it for 0.4s
  let lastFrame = 0;
  function find(now) {
    const dt = lastFrame ? Math.min(100, now - lastFrame) : 0;
    lastFrame = now;
    const box = sceneBox(), reach = Math.max(box.height * 0.022 * 1.6, 26);
    plan.marks.forEach(m => {
      if (m.found) return;
      const [x, y] = at(m, box);
      m.dwell = Math.hypot(x - bx, y - by) < reach ? m.dwell + dt : 0;
      if (m.dwell >= 400) {
        m.found = true;
        m.order = plan.marks.filter(n => n.found).length;
        lastFind = now;
        glimMark = null;
        scribble();
        updateBook(m);
      }
    });
    // stuck for 90s: the nearest unfound mark glimmers once every 8s
    if (now - lastFind > 90000 && now - glimStart > 8000) {
      const left = plan.marks.filter(m => !m.found);
      if (left.length) {
        glimMark = left.reduce((best, m) => {
          const [x, y] = at(m, box), [bxx, byy] = at(best, box);
          return Math.hypot(x - bx, y - by) < Math.hypot(bxx - bx, byy - by) ? m : best;
        });
        glimStart = now;
      }
    }
  }

  // --- Aiming: the mouse, or 70px above a finger; arrow keys too ---
  function aim(e) {
    tx = e.clientX;
    ty = e.clientY - (e.pointerType === 'mouse' ? 0 : 70);
    aiming = true;
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') try { canvas.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
    aim(e);
  });
  canvas.addEventListener('pointermove', aim);
  ['pointerup', 'pointercancel'].forEach(type => canvas.addEventListener(type, e => { if (e.pointerType !== 'mouse') aiming = false; }));
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') aiming = false; });
  canvas.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    tx = clamp(tx + step[0] * 28, 0, window.innerWidth);
    ty = clamp(ty + step[1] * 28, 0, window.innerHeight);
    aiming = tx < window.innerWidth * 0.14 || tx > window.innerWidth * 0.86;   // keys reach the edges too
  });

  // --- The notebook ---
  function updateBook() {
    const found = plan.marks.filter(m => m.found).sort((a, b) => a.order - b.order);
    $('escapeFound').textContent = `found ${found.length}/4`;
    const marks = $('escapeMarks');
    marks.replaceChildren(...[0, 1, 2, 3].map(i => {
      const span = document.createElement('span');
      span.className = found[i] ? 'escape-book__mark' : 'escape-book__mark is-empty';
      span.textContent = found[i] ? found[i].text : '·';
      return span;
    }));
    marks.setAttribute('aria-label', found.length ? `found: ${found.map(m => m.text).join(', ')}` : 'nothing found yet');
    const ready = found.length === 4;
    const lockOpen = $('escapeLockOpen');
    lockOpen.textContent = ready ? 'the lockbox ↓' : 'the lockbox';
    lockOpen.classList.toggle('is-ready', ready);
    if (ready) $('escapeStatus').textContent = 'All four found. The lockbox is ready.';
  }

  // --- Lights out ---
  let lastVersion = null, from = null;
  function pickVersion() {
    const forced = new URLSearchParams(location.search).get('escape');
    if (/^[ABC]$/.test(forced || '')) return forced;
    const last = lastVersion || escapeStore().last;
    const options = ['A', 'B', 'C'].filter(v => v !== last);
    return options[Math.floor(Math.random() * options.length)];
  }
  function lightsOut() {
    if (playing) return;
    from = document.activeElement;
    if (hint) hint.classList.add('is-gone');
    // close whatever card is open: the dark has no cards
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    // Phones: glide the room so its centre is mid-screen; then no mark may sit under the notebook,
    // the title or the badge corner, seen from there
    const centre = centreScroll();
    if (Math.abs(stage.scrollLeft - centre) > 1) stage.scrollTo({ left: centre, behavior: reduceMotion ? 'auto' : 'smooth' });
    book.classList.add('is-waiting');
    book.hidden = false;
    const covers = uiBoxes();
    const shift = stage.scrollLeft - centre;              // where the room will be once the glide ends
    const usable = s => {
      const r = sceneBox();
      const x = r.left + shift + s.x / 100 * r.width, y = r.top + s.y / 100 * r.height;
      return !covers.some(b => x > b.left - 28 && x < b.right + 28 && y > b.top - 28 && y < b.bottom + 28);
    };
    plan = escapePlan(pickVersion(), usable);
    if (debug) window.escapeDebug = () => plan;           // testing only (?escape-debug=1)
    lastVersion = plan.version;
    escapeSave({ ...escapeStore(), last: plan.version });
    playing = true;
    stopAt = 0;
    lastSecond = -1;
    lastFrame = 0;
    glimMark = null;
    card.hidden = true;
    size();
    canvas.classList.remove('is-fading');
    canvas.hidden = false;
    document.body.classList.add('is-lights-out');
    if (!reduceMotion) scene.classList.add('is-flickering');
    stage.inert = true;
    calendar.inert = true;
    const r = torch.getBoundingClientRect();
    bx = tx = r.left + r.width / 2;
    by = ty = r.top + r.height / 2 - (window.innerWidth < 640 ? 70 : 0);
    aiming = false;
    $('escapeHint').textContent = ESCAPE_HINTS[plan.version];
    $('escapeTime').textContent = '00:00';
    setupLock();
    updateBook();
    startAt = performance.now();
    t0 = startAt + outAt();
    lastFind = t0;
    if (!reduceMotion) { buzz(0.1); buzz(0.43); }
    setTimeout(() => {
      powerDown();
      scene.classList.remove('is-flickering');
      book.classList.remove('is-waiting');
      canvas.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 900);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }
  // The lights come back on: a warm 1.2s fade, then the room is the room again
  function lightsOn() {
    playing = false;
    aiming = false;
    book.hidden = true;
    canvas.classList.add('is-fading');
    setTimeout(() => {
      cancelAnimationFrame(raf);
      canvas.hidden = true;
      canvas.classList.remove('is-fading');
      document.body.classList.remove('is-lights-out');
      stage.inert = false;
      calendar.inert = false;
    }, 1200);
  }
  $('escapeQuit').addEventListener('click', () => {         // giving up: no result
    closeCard();
    lightsOn();
    setTimeout(() => button.focus({ preventScroll: true }), 1250);
  });

  // --- The lockbox: four dials (digits, or letters for the word) ---
  const dialsBox = $('lockDials'), lockbox = $('lockbox'), tip = $('lockTip');
  let dials = [];
  function setupLock() {
    const alphabet = plan.letters ? ESCAPE_LETTERS : '0123456789'.split('');
    lockbox.classList.remove('is-open', 'is-shaking');
    $('lockSymbols').hidden = plan.version !== 'B';
    $('lockSymbols').replaceChildren(...ESCAPE_SYMBOLS.map(s => { const span = document.createElement('span'); span.textContent = s; return span; }));
    tip.textContent = { A: 'four numbers, in the right order', B: 'one number for each symbol', C: 'four letters' }[plan.version];
    tip.classList.remove('is-wrong');
    $('lockTry').disabled = false;
    dials = [0, 1, 2, 3].map(i => makeDial(i, alphabet));
    dialsBox.replaceChildren(...dials.map(d => d.el));
  }
  function makeDial(i, alphabet) {
    let value = 0;
    const el = document.createElement('div');
    el.className = 'dial';
    const up = document.createElement('button');
    const down = document.createElement('button');
    [up, down].forEach((b, n) => {
      b.type = 'button';
      b.className = 'dial__step';
      b.tabIndex = -1;
      b.setAttribute('aria-hidden', 'true');
      b.textContent = n ? '▾' : '▴';
      b.addEventListener('click', () => turn(n ? 1 : -1));
    });
    const wheel = document.createElement('div');
    wheel.className = 'dial__wheel';
    wheel.tabIndex = 0;
    wheel.setAttribute('role', 'spinbutton');
    wheel.setAttribute('aria-label', plan.version === 'B' ? `dial ${i + 1}, ${['moon', 'star', 'heart', 'club'][i]}` : `dial ${i + 1}`);
    const cells = [document.createElement('span'), document.createElement('span'), document.createElement('span')];
    cells.forEach((c, n) => { c.className = ['dial__prev', 'dial__now', 'dial__next'][n]; c.setAttribute('aria-hidden', 'true'); });
    wheel.append(...cells);
    el.append(up, wheel, down);
    const N = alphabet.length;
    function render() {
      cells[0].textContent = alphabet[(value - 1 + N) % N];
      cells[1].textContent = alphabet[value];
      cells[2].textContent = alphabet[(value + 1) % N];
      wheel.setAttribute('aria-valuenow', String(value));
      wheel.setAttribute('aria-valuetext', alphabet[value]);
    }
    function turn(step) {
      value = (value + step + N) % N;
      render();
      tick();
      tip.classList.remove('is-wrong');
    }
    // the mouse wheel, a vertical drag (one step per 22px), the keys
    wheel.addEventListener('wheel', e => { e.preventDefault(); if (Math.abs(e.deltaY) > 2) turn(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    let dragY = null;
    wheel.addEventListener('pointerdown', e => { dragY = e.clientY; try { wheel.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ } });
    wheel.addEventListener('pointermove', e => {
      if (dragY === null) return;
      const steps = Math.trunc((dragY - e.clientY) / 22);
      if (steps) { dragY -= steps * 22; turn(steps > 0 ? 1 : -1); }
    });
    ['pointerup', 'pointercancel'].forEach(type => wheel.addEventListener(type, () => { dragY = null; }));
    wheel.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp') { e.preventDefault(); turn(-1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); turn(1); }
      else if (e.key === 'ArrowRight' && dials[i + 1]) { e.preventDefault(); dials[i + 1].wheel.focus(); }
      else if (e.key === 'ArrowLeft' && dials[i - 1]) { e.preventDefault(); dials[i - 1].wheel.focus(); }
      else if (e.key === 'Enter') { e.preventDefault(); tryCode(); }
      else if (e.key.length === 1) {                        // type it: the dial jumps there, then the next one
        const want = e.key.toUpperCase();
        const n = alphabet.indexOf(want);
        if (n < 0) return;
        e.preventDefault();
        value = n;
        render();
        tick();
        tip.classList.remove('is-wrong');
        if (dials[i + 1]) dials[i + 1].wheel.focus();
      }
    });
    render();
    return { el, wheel, get value() { return alphabet[value]; } };
  }
  function tryCode() {
    if (!playing || lockbox.classList.contains('is-open')) return;
    const typed = dials.map(d => d.value);
    const right = typed.every((v, i) => v === plan.code[i] || (plan.letters && plan.code[i] === 'Ë' && v === 'E'));
    if (!right) {
      clunk();
      tip.textContent = 'not quite. the lock won’t turn.';
      tip.classList.add('is-wrong');
      lockbox.classList.remove('is-shaking');
      void lockbox.offsetWidth;                             // restart the shake
      lockbox.classList.add('is-shaking');
      return;
    }
    // Open: the timer stops, the lid lifts, the lights come back on
    stopAt = performance.now();
    const time = stopAt - t0;
    $('escapeTime').textContent = mmss(time);
    unlock();
    lockbox.classList.remove('is-shaking');
    lockbox.classList.add('is-open');
    $('lockTry').disabled = true;
    tip.textContent = 'click.';
    const store = escapeStore();
    const best = (store.best || {})[plan.version];
    escapeSave({ ...store, best: { ...(store.best || {}), [plan.version]: best ? Math.min(best, time) : time } });
    result = { day: currentDay, version: plan.version, time, best: best || null };
    lightsOn();
    setTimeout(showInside, reduceMotion ? 300 : 1100);   // the lid lifts first, the lights come up
  }
  $('lockTry').addEventListener('click', tryCode);

  // Deckled (the photograph) and torn (the slip) edges, cut once
  function ragged(el, amp, n) {
    const r = () => (Math.random() * amp).toFixed(1);
    const at = i => (i / n * 100).toFixed(1);
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(`${at(i)}% ${r()}px`);
    for (let i = 1; i <= n; i++) pts.push(`calc(100% - ${r()}px) ${at(i)}%`);
    for (let i = n - 1; i >= 0; i--) pts.push(`${at(i)}% calc(100% - ${r()}px)`);
    for (let i = n - 1; i >= 1; i--) pts.push(`${r()}px ${at(i)}%`);
    el.style.clipPath = `polygon(${pts.join(', ')})`;
  }
  ragged(card.querySelector('.escape-photo__paper'), 1.6, 22);
  ragged(card.querySelector('.escape-slip__paper'), 3.2, 9);

  // --- The card: the lock, then what's inside, then the story picture ---
  const views = { lock: $('escapeLockView'), inside: $('escapeInside'), story: $('escapeStoryView') };
  const show = name => Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name; });
  let result = null, cardFrom = null;
  function openLock() {
    cardFrom = document.activeElement;
    show('lock');
    card.classList.remove('is-printed', 'is-inside');
    card.hidden = false;
    $('escapeLockOpen').setAttribute('aria-expanded', 'true');
    dials[0].wheel.focus({ preventScroll: true });
  }
  $('escapeLockOpen').addEventListener('click', openLock);
  function closeCard() {
    if (card.hidden) return;
    run++;
    card.hidden = true;
    $('escapeLockOpen').setAttribute('aria-expanded', 'false');
    if (playing) $('escapeLockOpen').focus({ preventScroll: true });
    else if (card.contains(document.activeElement) || document.activeElement === document.body) {
      (from && from.isConnected ? from : button).focus({ preventScroll: true });
    }
  }
  $('escapeClose').addEventListener('click', closeCard);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });

  function showInside() {
    show('inside');
    card.classList.remove('is-printed');
    card.classList.add('is-inside');
    card.hidden = false;
    $('escapeResult').textContent = `escaped in ${mmss(result.time)} · version ${result.version}`;
    const best = $('escapeBest');
    best.hidden = !result.best;
    if (result.best) best.textContent = result.time < result.best ? `a new best (was ${mmss(result.best)})` : `best: ${mmss(result.best)}`;
    card.scrollTop = 0;
    $('escapeSave').focus({ preventScroll: true });
  }
  $('escapeAgain').addEventListener('click', () => {
    card.hidden = true;
    setTimeout(lightsOut, 50);
  });

  // Copy result
  const copyButton = $('escapeCopy'), status = $('escapeStatus');
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.append(field);
      field.select();
      field.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      field.remove();
      ok ? resolve() : reject(new Error('copy'));
    });
  }
  let copied = 0;
  copyButton.addEventListener('click', () => {
    const text = [
      `Librairie de Noël · lights out #${result.day} 🔦`,
      `escaped in ${mmss(result.time)} (version ${result.version})`,
      'librairiedenoel.netlify.app',
    ].join('\n');
    copyText(text).then(() => {
      copyButton.textContent = 'copied ✓';
      status.textContent = 'Result copied.';
      clearTimeout(copied);
      copied = setTimeout(() => { copyButton.textContent = 'copy result'; }, 2000);
    }).catch(() => { status.textContent = 'Couldn’t copy, sorry.'; });
  });

  // The story picture (same system as the receipt and the ticket)
  const view = $('escapeCanvas'), viewCtx = view.getContext('2d');
  const wait = $('escapeWait'), zoomOpen = $('escapeZoomOpen');
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  let bg = getReceiptBg(), ground = null, photo = null, blob = null, run = 0;
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  const viewK = () => view.width / STORY_W;
  const paint = k => paintEscapeStory(ground, result, photo, bg, k);
  function fit() {
    if (card.hidden || views.story.hidden) return;
    const narrow = window.innerWidth < 900;
    const maxH = narrow ? window.innerHeight - 72 : window.innerHeight * 0.92;
    const cs = getComputedStyle(card);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - padX;
    for (let pass = 0; pass < 2; pass++) {
      const chrome = card.scrollHeight - view.offsetHeight;
      const h = Math.floor(Math.max(200, Math.min(maxH - chrome, maxW * 16 / 9)));
      view.style.height = `${h}px`;
      view.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(view.offsetHeight);
    if (Math.abs(k - viewK()) < 1e-6) return;
    view.width = Math.round(STORY_W * k);
    view.height = Math.round(STORY_H * k);
    if (ground && photo) viewCtx.drawImage(paint(k), 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  async function drawStory(fade) {
    const token2 = ++run;
    await receiptFontsReady();
    const room = await loadRoomImage();
    if (!photo) photo = escapePhoto(room, torch, token);
    ground = await storyGround(bg);
    if (token2 !== run) return;
    const picture = paint(1);
    blob = new Promise(resolve => picture.toBlob(resolve, 'image/png'));
    const shown = paint(viewK());
    wait.hidden = true;
    zoomOpen.hidden = false;
    if (!fade || reduceMotion) { viewCtx.drawImage(shown, 0, 0); return; }
    const before = copyCanvas(view), start = performance.now();
    const step = now => {
      if (token2 !== run) return;
      const a = Math.min(1, (now - start) / 250);
      viewCtx.globalAlpha = 1;
      viewCtx.drawImage(before, 0, 0);
      viewCtx.globalAlpha = a;
      viewCtx.drawImage(shown, 0, 0);
      viewCtx.globalAlpha = 1;
      if (a < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  $('escapeSave').addEventListener('click', () => {
    bg = getReceiptBg();
    showBg();
    show('story');
    card.classList.remove('is-inside');
    card.classList.add('is-printed');
    wait.hidden = false;
    zoomOpen.hidden = true;
    viewCtx.clearRect(0, 0, view.width, view.height);
    ground = null;
    fit();
    card.scrollTop = 0;
    drawStory(false);
    $('escapeSaveStory').focus({ preventScroll: true });
  });
  $('escapeBack').addEventListener('click', () => { run++; showInside(); });
  swatches.forEach(s => s.addEventListener('click', () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    setReceiptBg(bg);
    showBg();
    if (!views.story.hidden) drawStory(true);
  }));
  zoomOpen.addEventListener('click', () => { if (ground && photo) storyZoom.open(paint, zoomOpen); });
  $('escapeSaveStory').addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = `lights-out-${currentDay}.png`;
    const file = new File([png], name, { type: 'image/png' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        status.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status.textContent = 'Saved for your story.';
  });
}


/* ---------- 10t. A Christmas cracker (from day 14) ----------
   On the tall parcel right of the tree. Click it: a card with the cracker, big. Grab an
   end (or both, with two fingers) and pull: it stretches and trembles, and past 35% of its
   width it goes BANG. Confetti, torn ends, and three things fall out: a paper crown, a
   terrible joke and a reading fortune for 2027. One cracker a day (kept in localStorage);
   the result is saved as a story picture, a flat-lay of what came out of it. */

const CRACKER_LEFT = { x: 38.335, y: 77.990, w: 4.387, h: 4.172 };    // the two halves, % of the scene
const CRACKER_RIGHT = { x: 42.352, y: 77.225, w: 3.824, h: 3.894 };
const CRACKER_ALPHA = 0.3;
// The close-up (card and story): 1201 x 334, the left half 559 wide, the right 642, side by side
const CRACKER_CLOSEUP_SPLIT = 559 / 1201;
const CRACKER_SNAP = 0.35;                                // pulled this far apart (share of its width): bang
const CRACKER_KEY = 'librairie-de-noel:cracker';
const CROWN_COLOURS = ['bordeaux', 'gold', 'emerald', 'midnight', 'blush', 'cream'];
const CRACKER_JOKES = [
  ['why did the book join the police?', 'it wanted to go undercover.'],
  ['why was the maths book sad?', 'it had too many problems.'],
  ['what do you call a dinosaur that reads?', 'a thesaurus.'],
  ['why do books never get cold?', 'they all have jackets.'],
  ['why did the librarian slip?', 'she was in the non-friction section.'],
  ['what do elves read on holiday?', 'elf-help books.'],
  ['what’s a reindeer’s favourite novel?', 'Jingle Eyre.'],
  ['what’s a pirate’s favourite author?', 'Arrr-thur Conan Doyle.'],
];
const CRACKER_FORTUNES = [
  'a book you pick up by accident will change your whole year.',
  'you will finally finish the one on your nightstand.',
  'a stranger on a train will recommend your next favourite book.',
  '2027 is the year you stop apologising for rereading.',
  'a secondhand book will be hiding a note meant just for you.',
  'you will cry over a book in public. it will be worth it.',
  'one book will keep you up until 3am. no regrets.',
  'your TBR will grow. so will you.',
  'a library card will be your best purchase of the year. (it’s free.)',
  'you will lend a book and actually get it back. a true miracle.',
  'a rainy afternoon and a very thick novel are in your near future.',
  'you’ll read a whole book in one sitting and forget to eat.',
  'someone will ask what you’re reading. say yes to that conversation.',
  'a classic you’ve avoided for years will surprise you.',
  'a bookshop you’ve never visited will feel like home.',
  'you’ll find a new favourite author and read everything they wrote.',
  'a book will find you exactly when you need it.',
  'this year your bookmark will travel further than you do.',
  'you’ll start a book club. or at least a group chat about one book.',
  'a short book will change your mind about something big.',
];
function getCracker(day) {
  try {
    const r = JSON.parse(localStorage.getItem(CRACKER_KEY));
    if (r && r.day === day && CROWN_COLOURS.includes(r.crown) && CRACKER_JOKES[r.joke] && CRACKER_FORTUNES[r.fortune]) return r;
  } catch { /* nothing kept */ }
  return null;
}
function setCracker(r) {
  try { localStorage.setItem(CRACKER_KEY, JSON.stringify(r)); } catch { /* private mode */ }
}

// The crown: a zigzag band (5 points), in a 200×84 box; a fold down the middle
const CROWN_W = 200, CROWN_H = 84;
function crownPoints() {
  const pts = [[0, CROWN_H]];
  const n = 5, top = 6, valley = 40;
  for (let i = 0; i <= n * 2; i++) pts.push([i * CROWN_W / (n * 2), i % 2 ? valley : top]);
  pts.push([CROWN_W, CROWN_H]);
  return pts;
}
function crownSVG(colour) {
  const pts = crownPoints().map(p => p.join(',')).join(' ');
  const id = `tissue-${Math.random().toString(36).slice(2, 7)}`;
  return `<svg class="cracker-crown__svg" viewBox="0 0 ${CROWN_W} ${CROWN_H}" aria-hidden="true">
    <defs><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
    <polygon points="${pts}" fill="var(--crown-${colour})"/>
    <polygon points="${pts}" fill="var(--crown-${colour})" filter="url(#${id})"/>
    <rect x="0" y="${CROWN_H - 16}" width="${CROWN_W}" height="2" fill="rgb(0 0 0 / 0.14)"/>
    <rect x="${CROWN_W / 2 - 1}" y="6" width="2" height="${CROWN_H - 6}" fill="rgb(0 0 0 / 0.1)"/>
    <rect x="${CROWN_W / 2 + 1}" y="6" width="3" height="${CROWN_H - 6}" fill="rgb(255 255 255 / 0.12)"/>
  </svg>`;
}

// A jagged torn edge, as a clip-path polygon: the inner end of a half (side: 'right' or 'left')
function tornClip(side, teeth = 9, depth = 6) {
  const pts = [];
  const edge = i => `${(i / teeth * 100).toFixed(1)}%`;
  const bite = i => (i % 2 ? depth : depth * 0.25) + Math.random() * depth * 0.5;
  if (side === 'right') {
    pts.push('0 0');
    for (let i = 0; i <= teeth; i++) pts.push(`calc(100% - ${bite(i).toFixed(1)}px) ${edge(i)}`);
    pts.push('0 100%');
  } else {
    for (let i = 0; i <= teeth; i++) pts.push(`${bite(i).toFixed(1)}px ${edge(i)}`);
    pts.push('100% 100%', '100% 0');
  }
  return `polygon(${pts.join(', ')})`;
}

/* --- The story: a flat-lay of what came out of the cracker --- */
function wrapText(o, text, maxW) {
  const greedy = w => {
    const lines = [];
    let line = '';
    text.split(' ').forEach(word => {
      const next = line ? `${line} ${word}` : word;
      if (o.measureText(next).width > w && line) { lines.push(line); line = word; } else line = next;
    });
    if (line) lines.push(line);
    return lines;
  };
  // balanced: the narrowest width that still needs no more lines, so the lines come out even
  const n = greedy(maxW).length;
  let lo = maxW * 0.4, hi = maxW;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (greedy(mid).length > n) lo = mid; else hi = mid;
  }
  return greedy(hi);
}
// One half, its torn end jagged and lighter inside (drawn on its own small canvas)
function tornHalf(img, side, seed, token) {
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = sizedCanvas(W, H), o = c.getContext('2d');
  const random = seededRandom(seed);
  const teeth = 10, depth = W * 0.05;
  const jag = [];
  for (let i = 0; i <= teeth; i++) jag.push([(i % 2 ? depth : depth * 0.25) + random() * depth * 0.5, H * i / teeth]);
  o.beginPath();
  if (side === 'right') {
    o.moveTo(0, 0);
    jag.forEach(([d, y]) => o.lineTo(W - d, y));
    o.lineTo(0, H);
  } else {
    jag.forEach(([d, y], i) => (i ? o.lineTo(d, y) : o.moveTo(d, y)));
    o.lineTo(W, H);
    o.lineTo(W, 0);
  }
  o.closePath();
  o.save();
  o.clip();
  o.drawImage(img, 0, 0);
  // the paper inside, lighter, just along the tear
  o.globalCompositeOperation = 'source-atop';
  o.fillStyle = rgbaFromHex(token('--cracker-inside'), 0.85);
  o.beginPath();
  if (side === 'right') {
    o.moveTo(W, 0);
    jag.forEach(([d, y]) => o.lineTo(W - d - depth * 0.9, y));
    o.lineTo(W, H);
  } else {
    o.moveTo(0, 0);
    jag.forEach(([d, y]) => o.lineTo(d + depth * 0.9, y));
    o.lineTo(0, H);
  }
  o.closePath();
  o.globalAlpha = 0.55;
  o.fill();
  o.restore();
  return c;
}
function paintCrackerStory(ground, res, halves, bg, k = 1) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const light = bg === 'cream';
  const c = sizedCanvas(Math.round(STORY_W * k), Math.round(STORY_H * k));
  const o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ground, 0, 0, c.width, c.height);
  o.scale(k, k);
  const shade = light ? 'rgb(43 34 48 / 0.3)' : 'rgb(0 0 0 / 0.45)';
  const shadow = (blur, y, col = shade) => { o.shadowColor = col; o.shadowBlur = blur * k; o.shadowOffsetY = y * k; o.shadowOffsetX = 0; };
  const noShadow = () => { o.shadowColor = 'transparent'; o.shadowBlur = 0; o.shadowOffsetY = 0; };

  // Measure the fortune first: the whole flat-lay is centred on the story's height from it
  const fortune = CRACKER_FORTUNES[res.fortune], joke = CRACKER_JOKES[res.joke];
  const FW = 820, padX = 70, lineH = 64;
  o.font = '48px Gloock';
  const lines = wrapText(o, fortune, FW - padX * 2);
  const FH = 150 + lines.length * lineH + 70;
  const HALVES_H = 330, CROWN_GAP = 20, crownW = 360, crownH = crownW * CROWN_H / CROWN_W, JOKE_PEEK = 96, URL_GAP = 96;
  const total = HALVES_H + CROWN_GAP + crownH + 40 + FH + JOKE_PEEK + URL_GAP;
  const top = Math.max(200, (STORY_H - total) / 2);
  const halvesY = top + HALVES_H / 2, crownY = top + HALVES_H + CROWN_GAP + crownH / 2;
  const fy = crownY + crownH / 2 + 40;

  // a little confetti, under everything (fixed seed), around the flat-lay
  const random = seededRandom(1414);
  const colours = ['--crown-bordeaux', '--crown-gold', '--crown-cream', '--crown-emerald'].map(token);
  for (let i = 0; i < 54; i++) {
    const x = 60 + random() * 960, y = top - 60 + random() * (total + 40);
    if (x > 160 && x < 920 && y > fy - 20 && y < fy + FH + 20) continue;     // none under the fortune: it would be hidden anyway
    o.save();
    o.translate(x, y);
    o.rotate(random() * Math.PI);
    o.fillStyle = colours[i % colours.length];
    shadow(4, 2);
    o.fillRect(-7, -4, 14 + random() * 6, 8);
    o.restore();
  }
  noShadow();

  // 1. the halves, crossed in a loose V at the top, torn ends meeting low in the middle
  const [left, right] = halves;
  const drawHalf = (img, cx, cy, angle, w) => {
    const h = w * img.height / img.width;
    o.save();
    o.translate(cx, cy);
    o.rotate(angle);
    shadow(40, 26);
    o.drawImage(img, -w / 2, -h / 2, w, h);
    shadow(6, 4, light ? 'rgb(43 34 48 / 0.35)' : 'rgb(0 0 0 / 0.5)');
    o.drawImage(img, -w / 2, -h / 2, w, h);
    o.restore();
  };
  const halfW = 420;                                    // the close-up's halves: the right one is the longer (642 vs 559)
  drawHalf(left, 330, halvesY, 24 * Math.PI / 180, halfW);
  drawHalf(right, 762, halvesY + 6, -24 * Math.PI / 180, halfW * right.width / left.width);
  noShadow();

  // 2. the crown, lying open below them
  o.save();
  o.translate(540, crownY);
  o.rotate(3 * Math.PI / 180);
  o.translate(-crownW / 2, -crownH / 2);
  o.scale(crownW / CROWN_W, crownH / CROWN_H);
  const crown = new Path2D();
  crownPoints().forEach(([x, y], i) => (i ? crown.lineTo(x, y) : crown.moveTo(x, y)));
  crown.closePath();
  shadow(14 / (crownW / CROWN_W), 6 / (crownW / CROWN_W));
  o.fillStyle = token(`--crown-${res.crown}`);
  o.fill(crown);
  noShadow();
  o.fillStyle = 'rgb(0 0 0 / 0.12)';
  o.fillRect(CROWN_W / 2 - 1, 6, 2, CROWN_H - 6);
  o.fillRect(0, CROWN_H - 16, CROWN_W, 2);
  o.fillStyle = 'rgb(255 255 255 / 0.12)';
  o.fillRect(CROWN_W / 2 + 1, 6, 3, CROWN_H - 6);
  o.restore();

  // 3. the joke slip, tucked under the fortune: only its question shows
  const JW = 640, JH = 170, jy = fy + FH - JH + JOKE_PEEK;
  o.save();
  o.translate(540 + 60, jy + JH / 2);
  o.rotate(2.5 * Math.PI / 180);
  shadow(18, 8);
  o.fillStyle = token('--receipt-paper');
  o.fillRect(-JW / 2, -JH / 2, JW, JH);
  noShadow();
  o.fillStyle = token('--receipt-ink');
  o.font = '26px "Courier Prime"';
  o.textAlign = 'center';
  o.textBaseline = 'alphabetic';
  o.fillText(joke[0], 0, JH / 2 - 34);
  o.restore();

  // 4. the fortune: aged paper, a slight curl (darker shadows under its corners), −2°
  o.save();
  o.translate(540, fy + FH / 2);
  o.rotate(-2 * Math.PI / 180);
  o.translate(-FW / 2, -FH / 2);
  o.fillStyle = light ? 'rgb(43 34 48 / 0.28)' : 'rgb(0 0 0 / 0.42)';
  o.filter = `blur(${14 * k}px)`;
  o.beginPath();
  o.ellipse(40, FH - 6, 70, 22, 0, 0, Math.PI * 2);
  o.ellipse(FW - 40, FH - 6, 70, 22, 0, 0, Math.PI * 2);
  o.fill();
  o.filter = 'none';
  shadow(40, 18);
  o.fillStyle = token('--letter-paper');
  o.fillRect(0, 0, FW, FH);
  noShadow();
  const age = o.createRadialGradient(FW / 2, FH / 2, Math.min(FW, FH) * 0.35, FW / 2, FH / 2, FW * 0.62);
  age.addColorStop(0, 'rgba(120, 80, 30, 0)');
  age.addColorStop(1, 'rgba(120, 80, 30, 0.16)');
  o.fillStyle = age;
  o.fillRect(0, 0, FW, FH);
  o.fillStyle = token('--ink');
  o.textBaseline = 'alphabetic';
  const tracked = (text, size, y, tr, bold = false) => {
    o.font = `${bold ? 'bold ' : ''}${size}px "Courier Prime"`;
    o.textAlign = 'left';
    const w = [...text].reduce((sum, ch) => sum + o.measureText(ch).width + tr, -tr);
    let x = FW / 2 - w / 2;
    [...text].forEach(ch => { o.fillText(ch, x, y); x += o.measureText(ch).width + tr; });
  };
  tracked('MY 2027 READING FORTUNE', 26, 84, 5, true);
  o.font = '48px Gloock';
  o.textAlign = 'center';
  lines.forEach((l, i) => o.fillText(l, FW / 2, 150 + 34 + i * lineH));
  o.globalAlpha = 0.65;
  tracked('DESIGNED BY @EIRINIDESIGNS', 16, FH - 28, 3);
  o.globalAlpha = 1;
  o.restore();
  const urlY = Math.min(fy + FH + JOKE_PEEK + URL_GAP, 1660);

  o.fillStyle = token(light ? '--ink' : '--cream');
  o.textAlign = 'center';
  o.font = '30px "Courier Prime"';
  o.fillText('pull yours → librairiedenoel.netlify.app', STORY_W / 2, urlY);
  return c;
}

function setupCracker(currentDay) {
  if (currentDay < 14) return;
  const $ = id => document.getElementById(id);
  const inner = document.querySelector('.scene__inner');
  const toy = $('layer-cracker');
  const card = $('crackerCard');
  if (!toy || !card) return;
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();

  // --- In the room: alpha hit-test, pointer, a small lift; before the parcels and the window ---
  let hit = () => false;
  toy.decode().then(() => { hit = pixelReader(toy, 0, CRACKER_ALPHA); }).catch(() => {});
  onCracker = (x, y) => hit(x, y);
  const over = e => !e.target.closest('.note, .tree-star, .ornament') && !onPresentBox(e.clientX, e.clientY) && hit(e.clientX, e.clientY);
  const pick = document.createElement('button');
  pick.type = 'button';
  pick.className = 'visually-hidden cracker-pick';
  pick.textContent = 'Open the Christmas cracker';
  pick.setAttribute('aria-haspopup', 'dialog');
  pick.addEventListener('click', () => open());
  inner.append(pick);
  let hint = null;
  if (currentDay === 14) {
    hint = document.createElement('p');
    hint.className = 'show-hint cracker-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'pull me?';
    placeInScene(hint, { x: LAYERS.cracker.x + LAYERS.cracker.w / 2, y: LAYERS.cracker.y - 0.4 });
    inner.append(hint);
  }
  const hover = on => {
    toy.classList.toggle('is-hover', on);
    inner.classList.toggle('is-over-cracker', on);
    if (hint) hint.classList.toggle('is-lifted', on);
  };
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => hover(over(e)));
  inner.addEventListener('pointerleave', () => hover(false));
  inner.addEventListener('click', e => { if (over(e)) { e.stopPropagation(); e.preventDefault(); hover(false); open(); } }, true);

  // --- Sounds ---
  function noise(seconds, shape, type, freq, q, peak, delay = 0) {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx;
    const b = ctx.createBuffer(1, Math.max(1, Math.round(ctx.sampleRate * seconds)), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = b;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = peak;
    src.connect(f).connect(g).connect(out);
    src.start(ctx.currentTime + delay);
  }
  function thump(peak, delay = 0) {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime + 0.01 + delay;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.22);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 0.3);
  }
  // paper creaking as it stretches: short, rough, a little higher as it goes
  let lastCreak = 0;
  function creak(amount) {
    const now = performance.now();
    if (now - lastCreak < 90) return;
    lastCreak = now;
    noise(0.05, x => Math.sin(Math.PI * x) * (0.6 + 0.4 * Math.random()), 'bandpass', 900 + amount * 1800, 3, 0.12 + amount * 0.25);
  }
  function bang() {
    if (reduceMotion) { noise(0.06, x => (1 - x) ** 3, 'lowpass', 1400, 0.7, 0.25); thump(0.05); return; }
    noise(0.045, x => (1 - x) ** 2, 'highpass', 900, 0.7, 0.9);         // the snap
    thump(0.16);                                                         // the body of it
    [0.07, 0.13, 0.2, 0.29].forEach(d => noise(0.012, x => (1 - x) ** 3, 'highpass', 2600 + Math.random() * 2000, 0.8, 0.35, d));   // crackles
  }
  const tick = () => noise(0.014, x => (1 - x) ** 4, 'highpass', 3600, 0.8, 0.25);

  // --- The card ---
  const views = { pull: $('crackerPull'), result: $('crackerResult'), story: $('crackerStoryView') };
  const show = name => Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name; });
  const stage = $('crackerStage'), body = $('crackerToy');
  const halfL = $('crackerLeft'), halfR = $('crackerRight');
  const tip = $('crackerTip'), status = $('crackerStatus');
  // the card shows the hi-res close-up: its two halves meet at CRACKER_CLOSEUP_SPLIT (style.css lays them out)

  let result = getCracker(currentDay), from = null;
  function open() {
    from = document.activeElement;
    if (hint) hint.classList.add('is-gone');
    card.hidden = false;
    pick.setAttribute('aria-expanded', 'true');
    card.classList.remove('is-printed');
    if (result) showResult(false);
    else {
      show('pull');
      reset();
    }
    $('crackerTitle').focus({ preventScroll: true });
  }
  function close() {
    if (card.hidden) return;
    run++;
    card.hidden = true;
    pick.setAttribute('aria-expanded', 'false');
    stopConfetti();
    if (card.contains(document.activeElement) || document.activeElement === document.body) (from && from.isConnected ? from : pick).focus({ preventScroll: true });
  }
  $('crackerClose').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // --- Pulling ---
  let gap = 0, pulling = false, banged = false, raf = 0;
  const pointers = new Map();
  let startSpread = 0;
  const width = () => body.getBoundingClientRect().width;
  const restSpread = w => (w < 400 ? 0.035 : 0.14);        // phones: the close-up is 92% of the card, so the halves stay inside it
  function place(g, tremble = 0) {
    const ratio = g / width();
    const s = 1 + Math.min(ratio, CRACKER_SNAP) * 0.14;       // a slight stretch
    const jx = tremble ? (Math.random() * 2 - 1) * tremble : 0, jy = tremble ? (Math.random() * 2 - 1) * tremble : 0;
    halfL.style.transform = `translate(${-g / 2 + jx}px, ${jy}px) scaleX(${s})`;
    halfR.style.transform = `translate(${g / 2 - jx}px, ${-jy}px) scaleX(${s})`;
  }
  function reset() {
    banged = false;
    gap = 0;
    pointers.clear();
    body.classList.remove('is-open', 'is-springing');
    [halfL, halfR].forEach(el => { el.style.transform = ''; el.style.clipPath = ''; });
    tip.textContent = 'grab an end and pull ↔';
    $('crackerItems').replaceChildren();
  }
  const spread = () => {
    const xs = [...pointers.values()].map(p => p.x);
    return xs.length > 1 ? Math.abs(xs[0] - xs[1]) : 0;
  };
  stage.addEventListener('pointerdown', e => {
    if (banged) return;
    e.preventDefault();
    try { stage.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
    const r = body.getBoundingClientRect();
    const side = e.clientX < r.left + r.width / 2 ? -1 : 1;              // which end it holds
    pointers.set(e.pointerId, { x: e.clientX, start: e.clientX, side });
    if (pointers.size === 2) startSpread = spread() - gap;
    body.classList.remove('is-springing');
    pulling = true;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  });
  stage.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId);
    if (!p || banged) return;
    p.x = e.clientX;
  });
  function letGo(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size || banged) return;
    pulling = false;
    springBack();
  }
  ['pointerup', 'pointercancel'].forEach(t => stage.addEventListener(t, letGo));
  function currentGap() {
    if (pointers.size >= 2) return Math.max(0, spread() - startSpread);
    const [p] = pointers.values();
    return p ? Math.max(0, (p.x - p.start) * p.side * 2) : 0;           // one hand: the other end pulls back
  }
  function loop() {
    if (!pulling || banged) return;
    const g = currentGap();
    const ratio = g / width();
    if (g > gap + 2) creak(Math.min(1, ratio / CRACKER_SNAP));
    gap = g;
    if (ratio >= CRACKER_SNAP) { pop(); return; }
    place(gap, reduceMotion ? 0 : 3 * Math.min(1, ratio / CRACKER_SNAP));
    raf = requestAnimationFrame(loop);
  }
  function springBack() {
    if (!gap) return;
    body.classList.add('is-springing');
    gap = 0;
    place(0);
    tick();
  }
  // Keyboard (and anyone who'd rather not drag): Enter / Space pulls it for you
  stage.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && !banged) { e.preventDefault(); autoPull(); }
  });
  function autoPull() {
    const start = performance.now(), target = width() * CRACKER_SNAP;
    const step = now => {
      if (banged) return;
      const t = Math.min(1, (now - start) / 700);
      gap = target * t * t;
      creak(t);
      place(gap, reduceMotion ? 0 : 3 * t);
      if (t < 1) requestAnimationFrame(step); else pop();
    };
    requestAnimationFrame(step);
  }

  // --- Bang ---
  function pop() {
    banged = true;
    pulling = false;
    pointers.clear();
    bang();
    result = {
      day: currentDay,
      crown: CROWN_COLOURS[Math.floor(Math.random() * CROWN_COLOURS.length)],
      joke: Math.floor(Math.random() * CRACKER_JOKES.length),
      fortune: Math.floor(Math.random() * CRACKER_FORTUNES.length),
    };
    setCracker(result);
    tear(gap);
    if (!reduceMotion) confetti();
    status.textContent = 'Bang! A paper crown, a joke and your reading fortune fell out.';
    setTimeout(() => showResult(true), reduceMotion ? 150 : 420);
  }
  function tear(g) {
    const w = width();
    halfL.style.clipPath = tornClip('right');
    halfR.style.clipPath = tornClip('left');
    body.classList.remove('is-springing');
    body.classList.add('is-open');
    const apart = w * restSpread(w);                      // the same resting spread however hard it was pulled
    halfL.style.transform = `translate(${-apart}px, 4px) rotate(-12deg)`;
    halfR.style.transform = `translate(${apart}px, 4px) rotate(12deg)`;
  }

  // Confetti from the middle: little paper bits, gravity and flutter, ~1.4s
  const confettiCanvas = $('crackerConfetti'), cc = confettiCanvas.getContext('2d');
  let confettiRaf = 0;
  function stopConfetti() { cancelAnimationFrame(confettiRaf); cc.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); }
  function confetti() {
    const r = stage.getBoundingClientRect(), b = body.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = Math.round(r.width * dpr);
    confettiCanvas.height = Math.round(r.height * dpr);
    const ox = b.left - r.left + b.width * CRACKER_CLOSEUP_SPLIT, oy = b.top - r.top + b.height / 2;
    const colours = ['--crown-bordeaux', '--crown-gold', '--crown-cream', '--crown-emerald'].map(token);
    const bits = Array.from({ length: 70 }, (_, i) => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
      const v = 160 + Math.random() * 260;
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 4 + Math.random() * 4, h: 7 + Math.random() * 5,
        rot: Math.random() * 6, spin: (Math.random() - 0.5) * 14, phase: Math.random() * 6, c: colours[i % colours.length] };
    });
    const start = performance.now();
    let last = start;
    const frame = now => {
      const t = (now - start) / 1000, dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cc.setTransform(dpr, 0, 0, dpr, 0, 0);
      cc.clearRect(0, 0, r.width, r.height);
      const fade = Math.min(1, Math.max(0, (1.4 - t) / 0.4));
      bits.forEach(p => {
        p.vy += 520 * dt;                                   // gravity
        p.vx *= 0.985; p.vy *= 0.985;                      // air
        p.x += (p.vx + Math.sin(t * 9 + p.phase) * 40) * dt;   // flutter
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        cc.save();
        cc.globalAlpha = fade;
        cc.translate(p.x, p.y);
        cc.rotate(p.rot);
        cc.scale(1, Math.abs(Math.cos(t * 7 + p.phase)) * 0.8 + 0.2);   // turning over
        cc.fillStyle = p.c;
        cc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        cc.restore();
      });
      if (t < 1.4) confettiRaf = requestAnimationFrame(frame); else cc.clearRect(0, 0, r.width, r.height);
    };
    confettiRaf = requestAnimationFrame(frame);
  }

  // --- What fell out ---
  function buildItems() {
    const crown = document.createElement('div');
    crown.className = 'cracker-crown';
    crown.innerHTML = crownSVG(result.crown);
    crown.setAttribute('role', 'img');
    crown.setAttribute('aria-label', `a ${result.crown} paper crown`);
    const [q, a] = CRACKER_JOKES[result.joke];
    const joke = document.createElement('div');
    joke.className = 'cracker-joke';
    const question = document.createElement('p');
    question.className = 'cracker-joke__q';
    question.textContent = q;
    const reveal = document.createElement('button');
    reveal.type = 'button';
    reveal.className = 'cracker-joke__tap';
    reveal.textContent = 'tap for the answer';
    reveal.addEventListener('click', () => {
      const answer = document.createElement('p');
      answer.className = 'cracker-joke__a';
      answer.textContent = a;
      answer.tabIndex = -1;
      reveal.replaceWith(answer);
      answer.focus({ preventScroll: true });
    });
    joke.append(question, reveal);
    const fortune = document.createElement('div');
    fortune.className = 'cracker-fortune';
    fortune.innerHTML = '<p class="cracker-fortune__title">your 2027 reading fortune</p>';
    const line = document.createElement('p');
    line.className = 'cracker-fortune__text';
    line.textContent = CRACKER_FORTUNES[result.fortune];
    fortune.append(line);
    return [crown, joke, fortune];
  }
  function showResult(fresh) {
    show('result');
    card.classList.remove('is-printed');
    // the cracker, opened: on a reopen it's simply lying there in two
    views.result.prepend(stage);
    if (!fresh) {
      halfL.style.clipPath = tornClip('right');
      halfR.style.clipPath = tornClip('left');
      body.classList.add('is-open');
      const w = width() || 240;
      halfL.style.transform = `translate(${-w * restSpread(w)}px, 4px) rotate(-12deg)`;
      halfR.style.transform = `translate(${w * restSpread(w)}px, 4px) rotate(12deg)`;
      banged = true;
    }
    const items = buildItems();
    $('crackerItems').replaceChildren(...items);
    $('crackerTomorrow').hidden = fresh || currentDay >= TOTAL_DAYS;
    tip.textContent = '';
    if (fresh && !reduceMotion) {
      // they fall out of the right half, one after another
      const from = halfR.getBoundingClientRect();
      items.forEach((el, i) => {
        const to = el.getBoundingClientRect();
        const dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
        el.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(0.25) rotate(${i % 2 ? 14 : -14}deg)`, opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: 'none', opacity: 1 },
        ], { duration: 650, delay: i * 150, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
      });
    } else if (fresh) {
      items.forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'backwards' }));
    }
  }

  // --- Copy the fortune ---
  const copyButton = $('crackerCopy');
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.append(field);
      field.select();
      field.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      field.remove();
      ok ? resolve() : reject(new Error('copy'));
    });
  }
  let copied = 0;
  copyButton.addEventListener('click', () => {
    const text = [
      `Librairie de Noël · cracker #${currentDay} 🎉`,
      `my 2027 reading fortune: “${CRACKER_FORTUNES[result.fortune]}”`,
      'librairiedenoel.netlify.app',
    ].join('\n');
    copyText(text).then(() => {
      copyButton.textContent = 'copied ✓';
      status.textContent = 'Fortune copied.';
      clearTimeout(copied);
      copied = setTimeout(() => { copyButton.textContent = 'copy fortune'; }, 2000);
    }).catch(() => { status.textContent = 'Couldn’t copy, sorry.'; });
  });

  // --- The story picture (same system as the receipt, the ticket, the polaroid) ---
  const view = $('crackerCanvas'), viewCtx = view.getContext('2d');
  const wait = $('crackerWait'), zoomOpen = $('crackerZoomOpen');
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  let bg = getReceiptBg(), ground = null, halves = null, blob = null, run = 0;
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  const viewK = () => view.width / STORY_W;
  const paint = k => paintCrackerStory(ground, result, halves, bg, k);
  async function loadHalves() {
    if (halves) return halves;
    const [imgL, imgR] = [halfL, halfR].map(el => el.querySelector('img'));
    await Promise.all([imgL, imgR].map(img => (img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; }))));
    halves = [tornHalf(imgL, 'right', 21, token), tornHalf(imgR, 'left', 34, token)];
    return halves;
  }
  function fit() {
    if (card.hidden || views.story.hidden) return;
    const narrow = window.innerWidth < 900;
    const maxH = narrow ? window.innerHeight - 72 : window.innerHeight * 0.92;
    const cs = getComputedStyle(card);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - padX;
    for (let pass = 0; pass < 2; pass++) {
      const chrome = card.scrollHeight - view.offsetHeight;
      const h = Math.floor(Math.max(200, Math.min(maxH - chrome, maxW * 16 / 9)));
      view.style.height = `${h}px`;
      view.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(view.offsetHeight);
    if (Math.abs(k - viewK()) < 1e-6) return;
    view.width = Math.round(STORY_W * k);
    view.height = Math.round(STORY_H * k);
    if (ground && halves) viewCtx.drawImage(paint(k), 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  async function drawStory(fade) {
    const token2 = ++run;
    await receiptFontsReady();
    await document.fonts.load('48px Gloock').catch(() => {});
    if (bg === 'shop') await loadRoomImage();
    await loadHalves();
    ground = await storyGround(bg);
    if (token2 !== run) return;
    const picture = paint(1);
    blob = new Promise(resolve => picture.toBlob(resolve, 'image/png'));
    const shown = paint(viewK());
    wait.hidden = true;
    zoomOpen.hidden = false;
    if (!fade || reduceMotion) { viewCtx.drawImage(shown, 0, 0); return; }
    const before = copyCanvas(view), start = performance.now();
    const step = now => {
      if (token2 !== run) return;
      const a = Math.min(1, (now - start) / 250);
      viewCtx.globalAlpha = 1;
      viewCtx.drawImage(before, 0, 0);
      viewCtx.globalAlpha = a;
      viewCtx.drawImage(shown, 0, 0);
      viewCtx.globalAlpha = 1;
      if (a < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  $('crackerSave').addEventListener('click', () => {
    bg = getReceiptBg();
    showBg();
    show('story');
    card.classList.add('is-printed');
    wait.hidden = false;
    zoomOpen.hidden = true;
    viewCtx.clearRect(0, 0, view.width, view.height);
    ground = null;
    fit();
    card.scrollTop = 0;
    drawStory(false);
    $('crackerSaveStory').focus({ preventScroll: true });
  });
  $('crackerBack').addEventListener('click', () => { run++; showResult(false); $('crackerSave').focus({ preventScroll: true }); });
  swatches.forEach(s => s.addEventListener('click', () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    setReceiptBg(bg);
    showBg();
    if (!views.story.hidden) drawStory(true);
  }));
  zoomOpen.addEventListener('click', () => { if (ground && halves) storyZoom.open(paint, zoomOpen); });
  $('crackerSaveStory').addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = `cracker-${currentDay}.png`;
    const file = new File([png], name, { type: 'image/png' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        status.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status.textContent = 'Saved for your story.';
  });
}


/* ---------- 10v. Book spine poetry (from day 16) ----------
   A row of books on the left shelf, by the lamp, opens a card: a shelf of thirty spines.
   Tap or drag one down and it lies on your stack, spine out. Three to six books, read top
   to bottom, make a poem. The stack is kept for the next visit; the story shows it on a table. */

const SPINE_SPOT = { x: 16.6, y: 50.4, w: 4.8, h: 5.8 };   // the books lying by the lamp, lower left shelf (% of the scene; the row above has a bookmark)
const SPINE_KEY = 'librairie-de-noel:spine-poem';
const SPINE_MIN = 3, SPINE_MAX = 6;
const SPINE_TITLES = [
  'under the snow', 'a door left open', 'somewhere in Paris', 'someone waiting for you', 'the last letter',
  'before the lights go out', 'all the quiet hours', 'a winter like this', 'the stranger’s coat', 'notes in the margin',
  'the second chance', 'if you stay', 'a map of small things', 'after midnight', 'the house on the corner',
  'what the river knew', 'hot chocolate & other cures', 'one more chapter', 'the bells at nine', 'a room full of books',
  'where the snow falls softly', 'the night train', 'everything we kept', 'not yet goodbye', 'a little light',
  'the bookseller’s secret', 'dear stranger', 'home is a feeling', 'the year we found', 'and then it snowed',
];
// cloth colours (style.css tokens) and whether the type on them is ink (light cloth) or gold
const SPINE_COLOURS = [
  ['bordeaux', false], ['fir', false], ['midnight', false], ['mustard', true],
  ['plum', false], ['cream', true], ['kraft', true], ['ink', false],
];
const SPINE_FONTS = {                                     // [css family, card size px, canvas size, char width in em]
  gloock: ['var(--font-sign)', 11.5, 40, 0.58],
  serif:  ['var(--font-serif)', 15, 50, 0.43],
  mono:   ['var(--font-mono)', 11.5, 38, 0.6],
};
const SPINE_FONT_CANVAS = { gloock: 'Gloock', serif: '"Instrument Serif"', mono: '"Courier Prime"' };
// Each book, made once with a fixed seed: its cloth, type, length (fits its title), thickness and trim
const SPINES = (() => {
  const random = seededRandom(1620);
  const fonts = Object.keys(SPINE_FONTS);
  return SPINE_TITLES.map((title, i) => {
    const font = fonts[(i + Math.floor(i / 3)) % 3];
    const [, size, , em] = SPINE_FONTS[font];
    const [colour, light] = SPINE_COLOURS[(i * 3 + Math.floor(i / 8)) % SPINE_COLOURS.length];
    const length = Math.round(title.length * size * em + 48 + random() * 22);   // px on the card's shelf
    return {
      i, title, font, colour, light, length,
      thick: Math.round(30 + random() * 14),
      trim: i % 3 === 0 ? 'bands' : i % 5 === 1 ? 'ornament' : 'none',
      dx: Math.round((random() * 2 - 1) * 8),               // how it lies on a pile: ±8px, ±1.5°
      tilt: +((random() * 2 - 1) * 1.5).toFixed(2),
    };
  });
})();
const SPINE_LONGEST = Math.max(...SPINES.map(b => b.length));
const SPINE_SHORTEST = Math.min(...SPINES.map(b => b.length));

function getSpinePoem() {
  try {
    const list = JSON.parse(localStorage.getItem(SPINE_KEY) || '[]');
    return Array.isArray(list) ? [...new Set(list.filter(i => Number.isInteger(i) && i >= 0 && i < SPINES.length))].slice(0, SPINE_MAX) : [];
  } catch { return []; }
}
function setSpinePoem(list) {
  try { localStorage.setItem(SPINE_KEY, JSON.stringify(list)); } catch { /* private mode: just this visit */ }
}
const spineLines = list => list.map(i => SPINES[i].title);

/* --- The story: the stack on a dark wooden table, a warm light from the left --- */
function paintSpineStory(ground, list, bg, k = 1) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const light = bg === 'cream';
  const c = sizedCanvas(Math.round(STORY_W * k), Math.round(STORY_H * k));
  const o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ground, 0, 0, c.width, c.height);
  o.scale(k, k);

  // the table: its top edge, then its front, with a little grain
  const TABLE = 1480, EDGE = 26;
  o.fillStyle = token('--table-top');
  o.fillRect(0, TABLE, STORY_W, EDGE);
  o.fillStyle = token('--table-wood');
  o.fillRect(0, TABLE + EDGE, STORY_W, STORY_H - TABLE - EDGE);
  const grain = seededRandom(1616);
  o.strokeStyle = token('--table-top');
  o.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = TABLE + EDGE + 14 + grain() * (STORY_H - TABLE - EDGE - 20);
    o.globalAlpha = 0.12 + grain() * 0.18;
    o.beginPath();
    o.moveTo(0, y);
    o.bezierCurveTo(STORY_W * 0.3, y + (grain() - 0.5) * 14, STORY_W * 0.7, y + (grain() - 0.5) * 14, STORY_W, y + (grain() - 0.5) * 10);
    o.stroke();
  }
  o.globalAlpha = 1;
  o.fillStyle = 'rgb(255 236 200 / 0.16)';                 // the lit lip of the table
  o.fillRect(0, TABLE, STORY_W, 3);

  // the books, from the bottom up, each one shading the one under it
  const books = list.map(i => SPINES[i]);
  const thick = b => 108 + (b.thick - 30) * 2.4;
  const wide = b => 700 + (b.length - SPINE_SHORTEST) / Math.max(1, SPINE_LONGEST - SPINE_SHORTEST) * 150;   // ~780 on average
  let y = TABLE;
  const placed = [];
  for (let n = books.length - 1; n >= 0; n--) {
    const b = books[n], h = thick(b);
    placed[n] = { b, w: wide(b), h, cy: y - h / 2 };
    y -= h - 2;
  }
  const top = y;
  for (let n = books.length - 1; n >= 0; n--) {
    const { b, w, h, cy } = placed[n];
    o.save();
    o.translate(STORY_W / 2 + b.dx * 3, cy);
    o.rotate(b.tilt * 0.6 * Math.PI / 180);
    const x = -w / 2, yy = -h / 2;
    o.shadowColor = light ? 'rgb(43 34 48 / 0.35)' : 'rgb(0 0 0 / 0.5)';
    o.shadowBlur = 22 * k;
    o.shadowOffsetY = 10 * k;
    o.shadowOffsetX = 8 * k;
    o.fillStyle = token(`--spine-${b.colour}`);
    o.beginPath();
    o.roundRect(x, yy, w, h, 6);
    o.fill();
    o.shadowColor = 'transparent';
    // cloth: a lit top edge, a shaded bottom one
    o.fillStyle = 'rgb(255 240 215 / 0.14)';
    o.fillRect(x + 4, yy + 3, w - 8, 3);
    o.fillStyle = 'rgb(0 0 0 / 0.22)';
    o.fillRect(x + 4, yy + h - 7, w - 8, 5);
    const ink = token(b.light ? '--ink' : '--spine-gold');
    if (b.trim === 'bands') {
      o.fillStyle = ink;
      [x + 44, x + 54, x + w - 54, x + w - 44].forEach(bx => o.fillRect(bx, yy + 8, 3, h - 16));
    } else if (b.trim === 'ornament') {
      o.fillStyle = ink;
      [x + 50, x + w - 50].forEach(ox => {
        o.beginPath();
        o.moveTo(ox, -11); o.lineTo(ox + 8, 0); o.lineTo(ox, 11); o.lineTo(ox - 8, 0);
        o.closePath();
        o.fill();
      });
    }
    // the title, left to right, as large as fits between the trims
    const [, , size] = SPINE_FONTS[b.font];
    let fs = size * 1.15;
    const family = SPINE_FONT_CANVAS[b.font];
    const style = b.font === 'serif' ? 'italic ' : '';
    o.font = `${style}${fs}px ${family}`;
    const room = w - 160;
    while (o.measureText(b.title).width > room && fs > 24) { fs -= 1; o.font = `${style}${fs}px ${family}`; }
    o.fillStyle = ink;
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillText(b.title, 0, b.font === 'serif' ? 2 : 1);
    o.restore();
  }
  // a soft warm light from the left over the stack
  const lamp = o.createRadialGradient(80, top + (TABLE - top) * 0.45, 40, 80, top + (TABLE - top) * 0.45, 900);
  lamp.addColorStop(0, 'rgb(255 190 120 / 0.2)');
  lamp.addColorStop(1, 'rgb(255 190 120 / 0)');
  o.fillStyle = lamp;
  o.fillRect(0, 0, STORY_W, TABLE + EDGE);

  const tracked = (text, size, yy, tr, col) => {
    o.font = `${size}px "Courier Prime"`;
    o.fillStyle = col;
    o.textAlign = 'left';
    o.textBaseline = 'alphabetic';
    const w = [...text].reduce((sum, ch) => sum + o.measureText(ch).width + tr, -tr);
    let x = STORY_W / 2 - w / 2;
    [...text].forEach(ch => { o.fillText(ch, x, yy); x += o.measureText(ch).width + tr; });
  };
  const text = token(light ? '--ink' : '--cream');
  tracked('A BOOK SPINE POEM · LIBRAIRIE DE NOËL', 24, Math.max(230, top - 70), 5, text);
  // under the stack, on the table's front (light type on the dark wood, whatever the ground)
  o.textAlign = 'center';
  o.font = '30px "Courier Prime"';
  o.fillStyle = token('--cream');
  o.fillText('stack yours → librairiedenoel.netlify.app', STORY_W / 2, TABLE + EDGE + 86);
  o.globalAlpha = 0.6;
  tracked('DESIGNED BY @EIRINIDESIGNS', 16, TABLE + EDGE + 132, 3, token('--cream'));
  o.globalAlpha = 1;
  return c;
}

function setupSpinePoetry(currentDay) {
  if (currentDay < 16) return;
  const $ = id => document.getElementById(id);
  const inner = document.querySelector('.scene__inner');
  const card = $('spineCard');
  if (!card) return;
  const status = $('spineStatus');

  // --- In the room: a soft warm light on the books by the lamp ---
  const spot = document.createElement('button');
  spot.type = 'button';
  spot.className = 'show-spot spine-spot';
  spot.setAttribute('aria-label', 'Book spine poetry: stack books so their titles make a poem');
  spot.setAttribute('aria-haspopup', 'dialog');
  spot.setAttribute('aria-expanded', 'false');
  placeInScene(spot, SPINE_SPOT);
  inner.append(spot);
  let hint = null;
  if (currentDay === 16) {
    hint = document.createElement('p');
    hint.className = 'show-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'a poem in the shelves?';
    placeInScene(hint, { x: SPINE_SPOT.x + SPINE_SPOT.w / 2, y: SPINE_SPOT.y - 0.6 });
    spot.after(hint);                                     // it stays by the books, even off screen on phones
    const lift = on => () => hint.classList.toggle('is-lifted', on);
    spot.addEventListener('pointerenter', lift(true));
    spot.addEventListener('pointerleave', lift(false));
    spot.addEventListener('focus', lift(true));
    spot.addEventListener('blur', lift(false));
  }

  // --- Sounds: a book laid on the pile, a slide back onto the shelf ---
  const thump = () => {
    presentThump(0.09, 110, 46);
    presentNoise(0.05, x => (1 - x) ** 3, 'lowpass', 700, 0.7, 0.1);
  };
  const slide = () => presentNoise(0.12, x => Math.sin(Math.PI * x) * 0.8, 'bandpass', 2200, 0.8, 0.05);

  // --- The shelf ---
  const shelf = $('spineShelf'), stackEl = $('spineStack'), poem = $('spinePoem'), empty = $('spineEmpty');
  const spineEls = SPINES.map(b => {
    const el = presentEl('button', `spine spine--${b.font}`);
    el.type = 'button';
    el.dataset.i = b.i;
    el.style.setProperty('--cloth', `var(--spine-${b.colour})`);
    el.style.setProperty('--type', b.light ? 'var(--ink)' : 'var(--spine-gold)');
    el.style.setProperty('--len', `${b.length}px`);
    el.style.setProperty('--thick', `${b.thick}px`);
    el.dataset.trim = b.trim;
    el.append(presentEl('span', 'spine__title', b.title));
    el.setAttribute('aria-label', `Add “${b.title}” to the stack`);
    shelf.append(el);
    return el;
  });

  let stack = getSpinePoem();
  const bookEls = new Map();                              // index → the book lying on the pile
  function bookEl(i) {
    if (bookEls.has(i)) return bookEls.get(i);
    const b = SPINES[i];
    const el = presentEl('button', `stack-book spine--${b.font}`);
    el.type = 'button';
    el.setAttribute('role', 'listitem');
    el.dataset.i = i;
    el.dataset.trim = b.trim;
    el.style.setProperty('--cloth', `var(--spine-${b.colour})`);
    el.style.setProperty('--type', b.light ? 'var(--ink)' : 'var(--spine-gold)');
    el.style.setProperty('--w', `${62 + (b.length - SPINE_SHORTEST) / Math.max(1, SPINE_LONGEST - SPINE_SHORTEST) * 34}%`);
    el.style.setProperty('--thick', `${b.thick}px`);
    el.style.setProperty('--dx', `${b.dx}px`);
    el.style.setProperty('--tilt', `${b.tilt}deg`);
    el.append(presentEl('span', 'spine__title', b.title));
    if (b.trim === 'ornament') el.append(presentEl('i', 'spine__orn'), presentEl('i', 'spine__orn spine__orn--end'));
    attachStackDrag(el, i);
    bookEls.set(i, el);
    return el;
  }

  // draw everything from `stack`; books already on the pile glide to their new places (FLIP)
  function render({ flip = true, focus = null } = {}) {
    const before = new Map([...bookEls].map(([i, el]) => [i, el.isConnected ? el.getBoundingClientRect() : null]));
    [...bookEls.keys()].forEach(i => { if (!stack.includes(i)) { bookEls.get(i).remove(); bookEls.delete(i); } });
    // put them in order without moving a book that's in the hand (moving it would drop the pointer)
    const want = stack.map(bookEl);
    const have = [...stackEl.querySelectorAll('.stack-book')];
    if (want.length !== have.length || want.some((el, n) => el !== have[n])) {
      const held = want.find(el => el.classList.contains('is-dragging') && el.isConnected);
      if (!held) want.forEach(el => stackEl.append(el));
      else {
        const d = want.indexOf(held);
        want.slice(0, d).forEach(el => stackEl.insertBefore(el, held));
        let ref = held;
        want.slice(d + 1).forEach(el => { ref.after(el); ref = el; });
      }
    }
    empty.hidden = stack.length > 0;
    stack.forEach((i, n) => {
      const el = bookEls.get(i);
      el.setAttribute('aria-label', `“${SPINES[i].title}”, line ${n + 1} of ${stack.length}. Arrow keys move it, Enter puts it back on the shelf`);
      const was = before.get(i);
      if (!flip || reduceMotion || !was || el.classList.contains('is-dragging')) return;
      const now = el.getBoundingClientRect();
      const dy = was.top - now.top;
      if (Math.abs(dy) > 1) el.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
    const full = stack.length >= SPINE_MAX;
    spineEls.forEach((el, i) => {
      const out = stack.includes(i);
      el.classList.toggle('is-out', out);
      el.disabled = out;
      el.setAttribute('aria-disabled', String(full && !out));
    });
    poem.replaceChildren(...spineLines(stack).map(t => presentEl('p', 'spine-poem__line', t)));
    $('spineSave').disabled = stack.length < SPINE_MIN;
    $('spineCopy').disabled = stack.length < 1;
    setSpinePoem(stack);
    if (focus !== null && bookEls.has(focus)) bookEls.get(focus).focus({ preventScroll: true });
  }

  // a spine onto the top of the pile: it turns and slides in from where it stood
  function add(i, from = null) {
    if (stack.includes(i)) return;
    if (stack.length >= SPINE_MAX) { status.textContent = 'Six books at most: tap one on the stack to put it back.'; nudgeFull(); return; }
    const src = (from || spineEls[i]).getBoundingClientRect();
    stack = [i, ...stack];
    render();
    const el = bookEls.get(i);
    thump();
    status.textContent = `“${SPINES[i].title}” is on top of your stack.`;
    if (reduceMotion) return;
    const dst = el.getBoundingClientRect();
    el.animate([
      { translate: `${src.left + src.width / 2 - (dst.left + dst.width / 2)}px ${src.top + src.height / 2 - (dst.top + dst.height / 2)}px`, rotate: '-90deg', scale: '0.7', opacity: 0.6 },
      { translate: '0 -6px', rotate: 'var(--tilt)', scale: '1', opacity: 1, offset: 0.8 },
      { translate: '0 0', rotate: 'var(--tilt)', scale: '1', opacity: 1 },
    ], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', composite: 'replace' });
  }
  function back(i) {
    stack = stack.filter(n => n !== i);
    render();
    slide();
    status.textContent = `“${SPINES[i].title}” is back on the shelf.`;
    if (!reduceMotion) spineEls[i].animate([{ translate: '0 -14px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }
  function nudgeFull() {
    if (reduceMotion) return;
    stackEl.animate([{ translate: '0 0' }, { translate: '-4px 0' }, { translate: '4px 0' }, { translate: '0 0' }], { duration: 260 });
  }

  // shelf: a tap adds it; a drag downwards carries it to the stack (sideways swipes scroll the shelf)
  spineEls.forEach((el, i) => {
    let d = null;
    el.addEventListener('pointerdown', e => {
      if (el.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null };
      try { el.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }   // follow it off the spine
    });
    el.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.ghost) {
        if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) { if (Math.abs(dx) > 8) d = null; return; }
        d.ghost = el.cloneNode(true);
        d.ghost.classList.add('spine--ghost');
        const r = el.getBoundingClientRect();
        Object.assign(d.ghost.style, { left: `${r.left}px`, top: `${r.top}px` });
        document.body.append(d.ghost);
        el.classList.add('is-lifting');
      }
      d.ghost.style.translate = `${dx}px ${dy}px`;
      stackEl.classList.toggle('is-target', overStack(e.clientY));
    });
    const end = e => {
      if (!d || e.pointerId !== d.id) return;
      const was = d;
      d = null;
      stackEl.classList.remove('is-target');
      if (!was.ghost) return;                             // a tap: the click below adds it
      el.classList.remove('is-lifting');
      el.dataset.dragged = '1';
      const drop = e.type === 'pointerup' && overStack(e.clientY);
      if (drop) add(i, was.ghost);
      was.ghost.remove();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', () => {
      if (el.dataset.dragged) { delete el.dataset.dragged; return; }
      add(i);
    });
  });
  const overStack = y => { const r = stackEl.getBoundingClientRect(); return y > r.top - 20 && y < r.bottom + 40; };

  // the pile: drag to reorder; a tap puts the book back; arrows / Enter from the keyboard
  function attachStackDrag(el, i) {
    let d = null;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      d = { id: e.pointerId, y: e.clientY, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
    });
    el.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      const dy = e.clientY - d.y;
      if (!d.moved) {
        if (Math.abs(dy) < 6) return;
        d.moved = true;
        el.classList.add('is-dragging');
      }
      el.style.translate = `0 ${dy}px`;
      // where it would go: past the middle of a neighbour, it swaps
      const r = el.getBoundingClientRect(), mid = r.top + r.height / 2;
      const n = stack.indexOf(i);
      const swap = (j) => {
        const other = bookEls.get(stack[j]).getBoundingClientRect();
        const shift = other.top - r.top;
        stack.splice(n, 1);
        stack.splice(j, 0, i);
        d.y += j > n ? other.height + 0 : -other.height;
        render();
        el.style.translate = `0 ${e.clientY - d.y}px`;
        return shift;
      };
      if (n > 0) { const up = bookEls.get(stack[n - 1]).getBoundingClientRect(); if (mid < up.top + up.height / 2) swap(n - 1); }
      if (n < stack.length - 1) { const dn = bookEls.get(stack[n + 1]).getBoundingClientRect(); if (mid > dn.top + dn.height / 2) swap(n + 1); }
    });
    const end = e => {
      if (!d || e.pointerId !== d.id) return;
      const was = d;
      d = null;
      if (!was.moved) return;                             // a tap: the click puts it back
      el.dataset.dragged = '1';
      el.classList.remove('is-dragging');
      const off = parseFloat(el.style.translate.split(' ')[1]) || 0;
      el.style.translate = '';
      if (!reduceMotion && off) el.animate([{ translate: `0 ${off}px` }, { translate: '0 0' }], { duration: 200, easing: 'ease-out' });
      thump();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', () => {
      if (el.dataset.dragged) { delete el.dataset.dragged; return; }
      back(i);
    });
    el.addEventListener('keydown', e => {
      const n = stack.indexOf(i);
      if (e.key === 'ArrowUp' && n > 0) { e.preventDefault(); stack.splice(n, 1); stack.splice(n - 1, 0, i); render({ focus: i }); status.textContent = `Moved up: line ${n} of ${stack.length}.`; }
      else if (e.key === 'ArrowDown' && n < stack.length - 1) { e.preventDefault(); stack.splice(n, 1); stack.splice(n + 1, 0, i); render({ focus: i }); status.textContent = `Moved down: line ${n + 2} of ${stack.length}.`; }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); back(i); spineEls[i].focus({ preventScroll: true }); }
    });
  }

  // --- The buttons ---
  $('spineShuffle').addEventListener('click', () => {
    const pool = SPINES.map(b => b.i);
    for (let n = pool.length - 1; n > 0; n--) { const j = Math.floor(Math.random() * (n + 1)); [pool[n], pool[j]] = [pool[j], pool[n]]; }
    stack = pool.slice(0, 4);
    render({ flip: false });
    thump();
    if (!reduceMotion) stack.forEach((i, n) => bookEls.get(i).animate([{ translate: '0 -24px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 320, delay: (stack.length - 1 - n) * 70, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }));
    status.textContent = `A new poem: ${spineLines(stack).join(', ')}.`;
  });
  const copyButton = $('spineCopy');
  let copied = 0;
  copyButton.addEventListener('click', () => {
    const text = `${spineLines(stack).join('\n')}\n\na book spine poem · Librairie de Noël\nlibrairiedenoel.netlify.app`;
    const done = () => {
      copyButton.textContent = 'copied ✓';
      status.textContent = 'Poem copied.';
      clearTimeout(copied);
      copied = setTimeout(() => { copyButton.textContent = 'copy poem'; }, 2000);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => { status.textContent = 'Couldn’t copy, sorry.'; });
    else status.textContent = 'Couldn’t copy, sorry.';
  });

  // --- The card ---
  const views = { make: $('spineMake'), story: $('spineStoryView') };
  const show = name => Object.entries(views).forEach(([key, el]) => { el.hidden = key !== name; });
  let from = null;
  function open() {
    from = document.activeElement;
    if (hint) hint.classList.add('is-gone');
    card.hidden = false;
    spot.setAttribute('aria-expanded', 'true');
    card.classList.remove('is-printed');
    show('make');
    render({ flip: false });
    $('spineTitle').focus({ preventScroll: true });
  }
  function close() {
    if (card.hidden) return;
    run++;
    card.hidden = true;
    spot.setAttribute('aria-expanded', 'false');
    if (card.contains(document.activeElement) || document.activeElement === document.body) (from && from.isConnected ? from : spot).focus({ preventScroll: true });
  }
  spot.addEventListener('click', open);
  $('spineClose').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || spot.contains(e.target) || storyZoom.contains(e.target) || e.target.closest('.spine--ghost')) return;
    close();
  });

  // --- The story picture (the same system as the receipt and the cracker) ---
  const view = $('spineCanvas'), viewCtx = view.getContext('2d');
  const wait = $('spineWait'), zoomOpen = $('spineZoomOpen');
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  let bg = getReceiptBg(), ground = null, blob = null, run = 0, shownStack = [];
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  const viewK = () => view.width / STORY_W;
  const paint = k => paintSpineStory(ground, shownStack, bg, k);
  function fit() {
    if (card.hidden || views.story.hidden) return;
    const narrow = window.innerWidth < 900;
    const maxH = narrow ? window.innerHeight - 72 : window.innerHeight * 0.92;
    const cs = getComputedStyle(card);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - padX;
    for (let pass = 0; pass < 2; pass++) {
      const chrome = card.scrollHeight - view.offsetHeight;
      const h = Math.floor(Math.max(200, Math.min(maxH - chrome, maxW * 16 / 9)));
      view.style.height = `${h}px`;
      view.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(view.offsetHeight);
    if (Math.abs(k - viewK()) < 1e-6) return;
    view.width = Math.round(STORY_W * k);
    view.height = Math.round(STORY_H * k);
    if (ground) viewCtx.drawImage(paint(k), 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  async function drawStory(fade) {
    const token2 = ++run;
    await receiptFontsReady();
    await Promise.all(['40px Gloock', 'italic 50px "Instrument Serif"', '38px "Courier Prime"'].map(f => document.fonts.load(f).catch(() => {})));
    if (bg === 'shop') await loadRoomImage();
    ground = await storyGround(bg);
    if (token2 !== run) return;
    const picture = paint(1);
    blob = new Promise(resolve => picture.toBlob(resolve, 'image/png'));
    const shown = paint(viewK());
    wait.hidden = true;
    zoomOpen.hidden = false;
    if (!fade || reduceMotion) { viewCtx.drawImage(shown, 0, 0); return; }
    const before = copyCanvas(view), start = performance.now();
    const step = now => {
      if (token2 !== run) return;
      const a = Math.min(1, (now - start) / 250);
      viewCtx.globalAlpha = 1;
      viewCtx.drawImage(before, 0, 0);
      viewCtx.globalAlpha = a;
      viewCtx.drawImage(shown, 0, 0);
      viewCtx.globalAlpha = 1;
      if (a < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  $('spineSave').addEventListener('click', () => {
    if (stack.length < SPINE_MIN) return;
    shownStack = [...stack];
    bg = getReceiptBg();
    showBg();
    show('story');
    card.classList.add('is-printed');
    wait.hidden = false;
    zoomOpen.hidden = true;
    viewCtx.clearRect(0, 0, view.width, view.height);
    ground = null;
    fit();
    card.scrollTop = 0;
    drawStory(false);
    $('spineSaveStory').focus({ preventScroll: true });
  });
  $('spineBack').addEventListener('click', () => {
    run++;
    card.classList.remove('is-printed');
    show('make');
    render({ flip: false });
    $('spineSave').focus({ preventScroll: true });
  });
  swatches.forEach(s => s.addEventListener('click', () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    setReceiptBg(bg);
    showBg();
    if (!views.story.hidden) drawStory(true);
  }));
  zoomOpen.addEventListener('click', () => { if (ground) storyZoom.open(paint, zoomOpen); });
  $('spineSaveStory').addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = `book-spine-poem-${currentDay}.png`;
    const file = new File([png], name, { type: 'image/png' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        status.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status.textContent = 'Saved for your story.';
  });
}


/* ---------- 10w. A letter to Santa (from day 17) ----------
   A paper tab, "write to Santa" (with our envelope icon), opens a card in four steps:
   1. the old typewriter: type with the keyboard or tap its keys (assets/typewriter-keys.json
      says where each key sits); the paper rolls up as the lines come
   2. decorate it: the paper, stickers to drag, scale and turn, and a nice ↔ naughty stamp
   3. the envelope: the letter folds in three, slides into a cream envelope that closes and
      turns over; a stamp, and the North Pole postmark cancels it
   4. posting it: the snowy street outside, a red post box; drag the letter into its slot
   Then a story picture (the same system as the receipt), and the letter is kept (localStorage).
   Everything that is drawn (papers, stickers, stamps) is a small SVG, so the card and the
   story picture show exactly the same thing; text is drawn on canvas (web fonts). */
const SANTA_KEY = 'librairie-de-noel:santa-letter';
const SANTA_INTRO = 'Dear Santa,';
const SANTA_COLS = 34, SANTA_ROWS = 14, SANTA_BELL_COL = 30, SANTA_MAX_STICKERS = 12;
const SANTA_PAPERS = { cream: 'cream with holly', candy: 'candy cane', kraft: 'kraft', snow: 'snowy blue' };
const SANTA_STICKERS = { holly: 'holly', star: 'star', cane: 'candy cane', snowflake: 'snowflake', book: 'little book', gingerbread: 'gingerbread man', bow: 'bow', paw: 'cat paw', eiffel: 'Eiffel Tower', tree: 'tiny tree' };
const SANTA_NICE = ['VERY NICE', 'NICE', 'MOSTLY NICE', 'A LITTLE NAUGHTY', 'NAUGHTY (BUT CUTE)'];
const SANTA_NICE_LINES = [['VERY', 'NICE'], ['NICE'], ['MOSTLY', 'NICE'], ['A LITTLE', 'NAUGHTY'], ['NAUGHTY', '(BUT CUTE)']];
const SANTA_STAMPS = { tree: 'a tiny tree', snowflake: 'a snowflake', eiffel: 'the Eiffel Tower' };
const LETTER_W = 600, LETTER_H = 800;                                 // the letter's own units (3:4)
const LETTER_TEXT = { x: 66, y: 106, size: 24, lineH: 36, charW: 14.4 };   // the typing on it: 34 × 14
const LETTER_STAMP = { x: 470, y: 684, d: 190, r: -12 };              // the nice ↔ naughty stamp
const ENV_W = 700, ENV_H = 400;                                       // the envelope's units
const ENV_STAMP = { x: 556, y: 30, w: 104, h: 125, r: 3 };
const ENV_POSTMARK = { x: 392, y: 40, w: 360, h: 144 };               // its circle's left, the waves run right over the stamp
const ENV_TO = { x: 92, y: 250, size: 38, gap: 62 };
const POSTBOX_SLOT = { x: 50, y: 27.5, w: 40 };                       // % of postbox.webp

let santaTok = null;
function santaTokens() {
  if (santaTok) return santaTok;
  const css = getComputedStyle(document.documentElement);
  const v = n => css.getPropertyValue(n).trim();
  santaTok = {
    ink: v('--ink'), cream: v('--cream'), edge: v('--sticker-edge'), shadow: v('--plum'),
    holly: v('--holly'), hollyDark: v('--holly-dark'), berry: v('--bract'), berryDark: v('--bract-vein'),
    gold: v('--crown-gold'), goldLight: v('--brass-light'), ice: v('--santa-ice'),
    bordeaux: v('--crown-bordeaux'), bordeauxDark: v('--binding'), ginger: v('--gingerbread'), icing: v('--icing'),
    cat: v('--cat-ginger'), catPad: v('--cat-pad'), fir: v('--crown-emerald'), firDark: v('--story-fir'), trunk: v('--box-wood'),
    midnight: v('--crown-midnight'), blush: v('--crown-blush'), kraftDark: v('--wrap-kraft'),
    paper: { cream: v('--letter-cream'), candy: v('--receipt-paper'), kraft: v('--kraft-paper'), snow: v('--santa-blue') },
    candyRed: v('--candy-red'), envelope: v('--envelope'), envelopeInside: v('--envelope-inside'),
    stampRed: v('--stamp-red'), postmark: v('--postmark-ink'),
  };
  return santaTok;
}

// The ten stickers and the stamps' pictures, drawn in a 64-unit box round 0,0
function santaArt(name, t) {
  switch (name) {
    case 'holly': {
      const leaf = `<path fill="${t.holly}" d="M0 0 Q5 -3 8 -8 Q11 -4 15 -9 Q18 -4 22 -7 Q24 -2 28 0 Q24 2 22 7 Q18 4 15 9 Q11 4 8 8 Q5 3 0 0Z"/><path d="M2 0 H25" stroke="${t.hollyDark}" stroke-width="1.4" stroke-linecap="round"/>`;
      return `<g transform="translate(0 5)"><g transform="rotate(-155)">${leaf}</g><g transform="rotate(-25)">${leaf}</g><g transform="rotate(100) scale(0.78)">${leaf}</g>` +
        `<circle cx="-5" cy="-1" r="5.2" fill="${t.berry}"/><circle cx="5" cy="0" r="5.2" fill="${t.berry}"/><circle cx="0" cy="-8" r="5.2" fill="${t.berry}"/>` +
        `<g fill="${t.cream}" opacity="0.75"><circle cx="-6.6" cy="-2.6" r="1.4"/><circle cx="3.4" cy="-1.6" r="1.4"/><circle cx="-1.6" cy="-9.6" r="1.4"/></g></g>`;
    }
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 27;
        pts.push([Math.cos(a) * r, Math.sin(a) * r + 2]);
      }
      const p = pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
      let facets = '';
      for (let i = 0; i < 10; i += 2) {
        const [tx, ty] = pts[i], [ix, iy] = pts[(i + 9) % 10];
        facets += `<path d="M0 2 L${tx.toFixed(1)} ${ty.toFixed(1)} L${ix.toFixed(1)} ${iy.toFixed(1)}Z"/>`;
      }
      return `<path fill="${t.gold}" stroke="${t.gold}" stroke-width="2" stroke-linejoin="round" d="M${p}Z"/><g fill="${t.goldLight}">${facets}</g>`;
    }
    case 'cane': {
      const d = 'M6 27 V-9 A10 10 0 0 0 -14 -9 V-3';
      return `<g transform="rotate(14)"><path d="${d}" fill="none" stroke="${t.icing}" stroke-width="9" stroke-linecap="round"/>` +
        `<path d="${d}" fill="none" stroke="${t.candyRed}" stroke-width="9" stroke-dasharray="4.5 5.5"/></g>`;
    }
    case 'snowflake': {
      const arm = '<path d="M0 0 V-25 M0 -15 L-7 -21 M0 -15 L7 -21 M0 -8 L-5 -12 M0 -8 L5 -12"/>';
      return `<g fill="none" stroke="${t.ice}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${[0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">${arm}</g>`).join('')}</g><circle r="3.8" fill="${t.ice}"/>`;
    }
    case 'book':
      return `<g transform="rotate(-10)"><rect x="-15" y="-21" width="35" height="44" rx="3" fill="${t.icing}"/><path d="M-12 21.6 H18 M-12 19 H18" stroke="${t.kraftDark}" stroke-width="0.9"/>` +
        `<rect x="-19" y="-24" width="34" height="45" rx="3" fill="${t.bordeaux}"/><rect x="-19" y="-24" width="7" height="45" rx="2" fill="${t.bordeauxDark}"/>` +
        `<rect x="-7" y="-13" width="17" height="2.6" rx="1" fill="${t.gold}"/><rect x="-5" y="-8" width="13" height="2" rx="1" fill="${t.gold}"/><path d="M-12 -18.5 H13 M-12 15.5 H13" stroke="${t.gold}" stroke-width="1"/></g>`;
    case 'gingerbread':
      return `<g stroke="${t.ginger}" stroke-width="11" stroke-linecap="round"><path d="M-16 -4 H16 M0 -2 V8 M-1 8 L-9 21 M1 8 L9 21"/></g><ellipse cy="3" rx="10" ry="12" fill="${t.ginger}"/><circle cy="-17" r="10" fill="${t.ginger}"/>` +
        `<g fill="none" stroke="${t.icing}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-20 -7 l1.6 3 l1.6 -3 l1.6 3 M15 -7 l1.6 3 l1.6 -3 l1.6 3 M-14 18 l1.6 3 l1.6 -3 l1.6 3 M7.6 18 l1.6 3 l1.6 -3 l1.6 3 M-4 -13 Q0 -10 4 -13"/></g>` +
        `<circle cx="-3.6" cy="-19" r="1.6" fill="${t.ink}"/><circle cx="3.6" cy="-19" r="1.6" fill="${t.ink}"/><circle r="2.2" fill="${t.berry}"/><circle cy="7" r="2.2" fill="${t.berry}"/>`;
    case 'bow':
      return `<g transform="translate(0 -3)"><path fill="${t.berry}" d="M-2 3 L-13 25 L-7.5 22 L-4 27 L3 4Z"/><path fill="${t.berry}" d="M2 3 L13 25 L7.5 22 L4 27 L-3 4Z"/>` +
        `<path fill="${t.berry}" d="M0 0 C-7 -11 -26 -16 -26 -3 C-26 7 -9 5 0 0Z"/><path fill="${t.berry}" d="M0 0 C7 -11 26 -16 26 -3 C26 7 9 5 0 0Z"/>` +
        `<path fill="${t.berryDark}" d="M-1 0 C-6 -6 -17 -9 -18 -3 C-12 -5 -6 -3 -1 0Z"/><path fill="${t.berryDark}" d="M1 0 C6 -6 17 -9 18 -3 C12 -5 6 -3 1 0Z"/>` +
        `<rect x="-5.5" y="-6" width="11" height="11" rx="3.5" fill="${t.berry}"/><path d="M-3 -3.4 Q0 -5 3 -3.4" stroke="${t.cream}" stroke-opacity="0.6" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
    case 'paw':
      return `<g fill="${t.cat}"><ellipse cy="7" rx="20" ry="18"/><circle cx="-17" cy="-9" r="9"/><circle cx="-6" cy="-18" r="9"/><circle cx="6" cy="-18" r="9"/><circle cx="17" cy="-9" r="9"/></g>` +
        `<g fill="${t.catPad}"><path d="M0 2 C8 2 14 10 13 15 C12 20 6 19 0 18 C-6 19 -12 20 -13 15 C-14 10 -8 2 0 2Z"/><ellipse cx="-16" cy="-8" rx="4.2" ry="5.2" transform="rotate(-25 -16 -8)"/>` +
        `<ellipse cx="-6" cy="-16" rx="4.2" ry="5.4" transform="rotate(-8 -6 -16)"/><ellipse cx="6" cy="-16" rx="4.2" ry="5.4" transform="rotate(8 6 -16)"/><ellipse cx="16" cy="-8" rx="4.2" ry="5.2" transform="rotate(25 16 -8)"/></g>`;
    case 'eiffel':
      return `<path fill="${t.ink}" d="M-1.6 -29 H1.6 L2.6 -19 L5.5 -6 H7.5 V-3 H4.8 L9 9 H12 V12 H10.2 L18 29 H10 C8 21 4 18 0 18 C-4 18 -8 21 -10 29 H-18 L-10.2 12 H-12 V9 H-9 L-4.8 -3 H-7.5 V-6 H-5.5 L-2.6 -19Z"/>` +
        `<path d="M-6 -4.5 H6 M-10.5 10.5 H10.5 M-2.2 -19 H2.2" stroke="${t.goldLight}" stroke-width="1.2"/><circle cy="-30.5" r="2" fill="${t.gold}"/>`;
    case 'tree':
      return `<rect x="-3.5" y="20" width="7" height="8" rx="1" fill="${t.trunk}"/><path fill="${t.fir}" d="M0 -22 L13 -5 H7 L17 8 H10 L21 21 H-21 L-10 8 H-17 L-7 -5 H-13Z"/>` +
        `<path fill="${t.firDark}" opacity="0.5" d="M0 -22 L13 -5 H7 L17 8 H10 L21 21 H0Z"/>` +
        `<circle cx="-5" cy="-1" r="2.6" fill="${t.berry}"/><circle cx="6" cy="12" r="2.6" fill="${t.gold}"/><circle cx="-9" cy="15" r="2.6" fill="${t.gold}"/><circle cx="4" cy="2" r="2.2" fill="${t.icing}"/>` +
        `<path fill="${t.gold}" d="M0 -31 L2.2 -26.4 L7.2 -25.9 L3.4 -22.6 L4.5 -17.7 L0 -20.3 L-4.5 -17.7 L-3.4 -22.6 L-7.2 -25.9 L-2.2 -26.4Z"/>`;
  }
  return '';
}

// SVG ids must be unique in the page: a running number (or a fixed one for pictures)
let santaSvgId = 0;
const svgSize = size => (size ? ` width="${size[0]}" height="${size[1]}"` : '');
// A sticker: the picture with a die-cut paper edge and a soft shadow (one SVG filter)
function stickerSVG(name, t, size) {
  const id = `sk${++santaSvgId}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-36 -36 72 72"${svgSize(size)} aria-hidden="true" focusable="false"><defs>` +
    `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">` +
    '<feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="o"/>' +
    `<feFlood flood-color="${t.edge}" result="w"/><feComposite in="w" in2="o" operator="in" result="edge"/>` +
    '<feGaussianBlur in="o" stdDeviation="1.4" result="b"/><feOffset in="b" dy="1.2" result="s"/>' +
    `<feFlood flood-color="${t.shadow}" flood-opacity="0.3" result="sc"/><feComposite in="sc" in2="s" operator="in" result="sh"/>` +
    '<feMerge><feMergeNode in="sh"/><feMergeNode in="edge"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
    `<g filter="url(#${id})">${santaArt(name, t)}</g></svg>`;
}

// The four papers (600 × 800)
function paperSVG(kind, t, size) {
  const id = `pp${++santaSvgId}`;
  const random = seededRandom(1717);
  let extra = '';
  if (kind === 'cream') {
    extra = `<g transform="translate(546 62) rotate(24) scale(1.75)">${santaArt('holly', t)}</g>` +
      `<g transform="translate(492 34) rotate(-58) scale(1.05)" opacity="0.92">${santaArt('holly', t)}</g>`;
  } else if (kind === 'candy') {
    extra = `<defs><pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="13" height="26" fill="${t.candyRed}"/></pattern></defs>` +
      `<path fill="url(#${id})" fill-rule="evenodd" d="M0 0 H600 V800 H0Z M24 24 V776 H576 V24Z"/>` +
      `<rect x="31" y="31" width="538" height="738" fill="none" stroke="${t.candyRed}" stroke-width="1.5"/>`;
  } else if (kind === 'kraft') {
    for (let i = 0; i < 240; i++) {
      extra += `<circle cx="${(random() * 600).toFixed(1)}" cy="${(random() * 800).toFixed(1)}" r="${(0.5 + random() * 1.4).toFixed(2)}" fill="${random() < 0.55 ? t.kraftDark : t.cream}" opacity="${(0.25 + random() * 0.35).toFixed(2)}"/>`;
    }
  } else if (kind === 'snow') {
    for (let i = 0; i < 54; i++) {
      extra += `<circle cx="${(random() * 600).toFixed(1)}" cy="${(random() * 800).toFixed(1)}" r="${(1.4 + random() * 3.4).toFixed(2)}" fill="#fff" opacity="${(0.45 + random() * 0.45).toFixed(2)}"/>`;
    }
    const flake = santaArt('snowflake', { ...t, ice: '#fff' });
    for (let i = 0; i < 8; i++) {
      const x = 30 + random() * 540, y = 30 + random() * 740;
      extra += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(random() * 60)}) scale(${(0.35 + random() * 0.4).toFixed(2)})" opacity="0.75">${flake}</g>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" preserveAspectRatio="none"${svgSize(size)} aria-hidden="true" focusable="false">` +
    `<rect width="600" height="800" fill="${t.paper[kind]}"/>${extra}</svg>`;
}

// A postage stamp (100 × 120) with perforated edges
function stampSVG(kind, t, size) {
  const id = `st${++santaSvgId}`;
  let holes = '';
  for (let x = 4; x <= 97; x += 8.45) holes += `<circle cx="${x.toFixed(1)}" cy="0" r="3.1"/><circle cx="${x.toFixed(1)}" cy="120" r="3.1"/>`;
  for (let y = 4; y <= 117; y += 8.6) holes += `<circle cx="0" cy="${y.toFixed(1)}" r="3.1"/><circle cx="100" cy="${y.toFixed(1)}" r="3.1"/>`;
  const art = {
    tree: [t.midnight, `<g transform="translate(50 64) scale(1.3)">${santaArt('tree', t)}</g><g fill="${t.cream}" opacity="0.8"><circle cx="22" cy="24" r="1.6"/><circle cx="76" cy="30" r="1.3"/><circle cx="30" cy="48" r="1.1"/><circle cx="80" cy="58" r="1.5"/><circle cx="20" cy="80" r="1.2"/></g>`],
    snowflake: [t.bordeaux, `<g transform="translate(50 60) scale(1.15)">${santaArt('snowflake', { ...t, ice: t.cream })}</g>`],
    eiffel: [t.blush, `<circle cx="72" cy="30" r="9" fill="${t.cream}"/><g transform="translate(46 68) scale(1.2)">${santaArt('eiffel', t)}</g>`],
  }[kind];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 128"${svgSize(size)} aria-hidden="true" focusable="false"><defs><mask id="${id}"><rect x="-4" y="-4" width="108" height="128" fill="#fff"/><g fill="#000">${holes}</g></mask></defs>` +
    `<g mask="url(#${id})"><rect width="100" height="120" fill="${t.edge}"/><rect x="9" y="9" width="82" height="102" fill="${art[0]}"/>${art[1]}` +
    `<rect x="12.5" y="12.5" width="75" height="95" fill="none" stroke="${t.cream}" stroke-opacity="0.5" stroke-width="1"/></g></svg>`;
}

// An SVG as an image for the canvas (made once per SVG)
const santaImages = new Map();
function svgImage(svg) {
  if (!santaImages.has(svg)) {
    santaImages.set(svg, new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }));
  }
  return santaImages.get(svg);
}
// The pictures' SVGs for the canvas: one per name (the running number would make each new)
const flatArt = new Map();
function flatSVG(key, make) {
  if (!flatArt.has(key)) flatArt.set(key, make());
  return flatArt.get(key);
}

// The text, wrapped at 34 characters on whole words, as a typewriter would be: one line each
function santaLines(text) {
  const lines = [];
  text.split('\n').forEach(par => {
    let line = [];
    for (const ch of par) {
      if (line.length === SANTA_COLS) {
        if (ch === ' ') { lines.push(line.join('')); line = []; continue; }
        const cut = line.lastIndexOf(' ');
        if (cut > 0) { lines.push(line.slice(0, cut).join('')); line = line.slice(cut + 1); }
        else { lines.push(line.join('')); line = []; }
      }
      line.push(ch);
    }
    lines.push(line.join(''));
  });
  return lines;
}
// One typed line: each letter a little lighter or darker, a fraction off its place, some struck twice
function typeRow(o, row, i, x, y, size, charW, ink) {
  o.font = `${size}px "Courier Prime", "Courier New", monospace`;
  o.fillStyle = ink;
  o.textAlign = 'left';
  o.textBaseline = 'alphabetic';
  [...row].forEach((ch, j) => {
    if (ch === ' ') return;
    const r = seededRandom(i * 977 + j * 131 + ch.codePointAt(0) * 7 + 3);
    r();
    const a = 0.8 + r() * 0.2, dx = (r() - 0.5) * size * 0.055, dy = (r() - 0.5) * size * 0.055;
    o.globalAlpha = a;
    o.fillText(ch, x + j * charW + dx, y + dy);
    if (r() < 0.28) {
      o.globalAlpha = a * 0.3;
      o.fillText(ch, x + j * charW + dx + size * 0.025, y + dy + size * 0.012);
    }
  });
  o.globalAlpha = 1;
}
// Uneven ink: tiny specks rubbed out of the type (always the same ones)
function inkSpecks(o, w, h, unit) {
  const r = seededRandom(1712);
  o.save();
  o.globalCompositeOperation = 'destination-out';
  for (let i = 0, n = Math.round(w * h / (90 * unit * unit)); i < n; i++) {
    o.globalAlpha = 0.1 + r() * 0.22;
    const s = (0.6 + r() * 0.9) * unit;
    o.fillRect(r() * w, r() * h, s, s);
  }
  o.restore();
}
// The letter's typing, alone, at `scale` pixels per letter unit
function letterTextCanvas(text, scale, ink) {
  const c = sizedCanvas(LETTER_W * scale, LETTER_H * scale);
  const o = c.getContext('2d');
  o.scale(scale, scale);
  const m = LETTER_TEXT;
  santaLines(text).forEach((row, i) => typeRow(o, row, i, m.x, m.y + i * m.lineH, m.size, m.charW, ink));
  inkSpecks(o, LETTER_W, LETTER_H, 1.2);
  return c;
}

// The round nice ↔ naughty stamp, worn like the PAID one
function niceStamp(level, color) {
  const S = 340, c = sizedCanvas(S, S), s = c.getContext('2d');
  s.translate(S / 2, S / 2);
  s.strokeStyle = s.fillStyle = color;
  const ring = (r, w) => { s.lineWidth = w; s.beginPath(); s.arc(0, 0, r, 0, Math.PI * 2); s.stroke(); };
  ring(156, 7);
  ring(141, 2.5);
  ring(98, 2.5);
  s.font = 'bold 25px "Courier Prime"';
  textOnCircle(s, 'SANTA’S LIST', 120, -Math.PI / 2, true);
  textOnCircle(s, 'PÔLE NORD', 120, Math.PI / 2, false);
  s.font = '20px "Courier Prime"';
  s.textAlign = 'center';
  s.textBaseline = 'middle';
  s.fillText('★', -120, 1);
  s.fillText('★', 120, 1);
  const lines = SANTA_NICE_LINES[level];
  let size = lines.length > 1 ? 44 : 56;
  s.font = `bold ${size}px "Courier Prime"`;
  while (Math.max(...lines.map(l => s.measureText(l).width)) > 170 && size > 20) { size -= 1; s.font = `bold ${size}px "Courier Prime"`; }
  const gap = size * 1.02;
  lines.forEach((l, i) => s.fillText(l, 0, (i - (lines.length - 1) / 2) * gap + 2));
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'destination-out';
  const r = seededRandom(1700 + level);
  for (let i = 0; i < S * S / 28; i++) {
    s.globalAlpha = 0.15 + r() * 0.6;
    s.fillRect(r() * S, r() * S, 1 + r() * 2.4, 1 + r() * 2.4);
  }
  for (let i = 0; i < 6; i++) {
    s.globalAlpha = 0.18;
    s.beginPath();
    s.ellipse(r() * S, r() * S, 12 + r() * 30, 7 + r() * 16, r() * 3, 0, Math.PI * 2);
    s.fill();
  }
  return c;
}
// The postmark: a double ring with the place and the date, and five wavy lines to its right
function postmarkCanvas(date, color) {
  const W = ENV_POSTMARK.w * 2, H = ENV_POSTMARK.h * 2, R = 120, cx = R + 14, cy = H / 2;
  const c = sizedCanvas(W, H), s = c.getContext('2d');
  s.strokeStyle = s.fillStyle = color;
  s.lineWidth = 7;
  s.beginPath(); s.arc(cx, cy, R, 0, Math.PI * 2); s.stroke();
  s.lineWidth = 3;
  s.beginPath(); s.arc(cx, cy, R - 54, 0, Math.PI * 2); s.stroke();
  s.save();
  s.translate(cx, cy);
  s.font = 'bold 34px "Courier Prime"';
  textOnCircle(s, 'PÔLE NORD', R - 28, -Math.PI / 2, true);
  s.font = 'bold 30px "Courier Prime"';
  textOnCircle(s, '★ ★ ★', R - 28, Math.PI / 2, false);
  s.font = 'bold 30px "Courier Prime"';
  s.textAlign = 'center';
  s.textBaseline = 'middle';
  s.fillText(date, 0, 2);
  s.restore();
  s.lineWidth = 6;
  s.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const y = cy + (i - 2) * 30;
    s.beginPath();
    for (let x = cx + R + 16; x <= W - 8; x += 4) {
      const yy = y + Math.sin((x - cx) / 26) * 9;
      if (x === cx + R + 16) s.moveTo(x, yy); else s.lineTo(x, yy);
    }
    s.stroke();
  }
  s.globalCompositeOperation = 'destination-out';
  const r = seededRandom(2112);
  for (let i = 0; i < W * H / 40; i++) {
    s.globalAlpha = 0.15 + r() * 0.55;
    s.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3);
  }
  for (let i = 0; i < 8; i++) {
    s.globalAlpha = 0.22;
    s.beginPath();
    s.ellipse(r() * W, r() * H, 14 + r() * 40, 8 + r() * 18, r() * 3, 0, Math.PI * 2);
    s.fill();
  }
  return c;
}
function santaDate(d = new Date()) {
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

// The whole letter, flat: paper, typing, stamp and stickers (for the fold and the story)
async function letterCanvas(letter, width) {
  const t = santaTokens(), k = width / LETTER_W;
  const c = sizedCanvas(width, LETTER_H * k), o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  const paper = await svgImage(flatSVG(`paper-${letter.paper}`, () => paperSVG(letter.paper, t, [1200, 1600])));
  if (paper) o.drawImage(paper, 0, 0, c.width, c.height);
  else { o.fillStyle = t.paper[letter.paper]; o.fillRect(0, 0, c.width, c.height); }
  o.drawImage(letterTextCanvas(letter.text, k, t.ink), 0, 0);
  const st = LETTER_STAMP;
  o.save();
  o.translate(st.x * k, st.y * k);
  o.rotate(st.r * Math.PI / 180);
  o.globalAlpha = 0.88;
  o.globalCompositeOperation = 'multiply';
  o.drawImage(niceStamp(letter.nice, t.stampRed), -st.d * k / 2, -st.d * k / 2, st.d * k, st.d * k);
  o.restore();
  for (const s of letter.stickers) {
    const img = await svgImage(flatSVG(`sticker-${s.t}`, () => stickerSVG(s.t, t, [288, 288])));
    if (!img) continue;
    const size = s.s * LETTER_W * k;
    o.save();
    o.translate(s.x * c.width, s.y * c.height);
    o.rotate(s.r * Math.PI / 180);
    o.drawImage(img, -size / 2, -size / 2, size, size);
    o.restore();
  }
  return c;
}
// The envelope's front, flat: stamp, postmark and the address (for the story)
async function envelopeCanvas(letter, width) {
  const t = santaTokens(), k = width / ENV_W;
  const c = sizedCanvas(width, ENV_H * k), o = c.getContext('2d');
  o.scale(k, k);
  o.fillStyle = t.envelope;
  o.fillRect(0, 0, ENV_W, ENV_H);
  o.strokeStyle = 'rgb(0 0 0 / 0.08)';
  o.lineWidth = 2;
  o.strokeRect(1, 1, ENV_W - 2, ENV_H - 2);
  const stamp = await svgImage(flatSVG(`stamp-${letter.stamp}`, () => stampSVG(letter.stamp, t, [216, 256])));
  const s = ENV_STAMP;
  if (stamp) {
    o.save();
    o.translate(s.x + s.w / 2, s.y + s.h / 2);
    o.rotate(s.r * Math.PI / 180);
    o.shadowColor = 'rgb(20 10 20 / 0.25)';
    o.shadowBlur = 6 * k;
    o.shadowOffsetY = 2 * k;
    o.drawImage(stamp, -s.w / 2 * 1.08, -s.h / 2 * 1.067, s.w * 1.08, s.h * 1.067);
    o.restore();
  }
  o.save();
  o.globalAlpha = 0.82;
  o.globalCompositeOperation = 'multiply';
  o.drawImage(postmarkCanvas(letter.date, t.postmark), ENV_POSTMARK.x, ENV_POSTMARK.y, ENV_POSTMARK.w, ENV_POSTMARK.h);
  o.restore();
  o.fillStyle = t.ink;
  o.font = `${ENV_TO.size}px "Homemade Apple"`;
  o.textBaseline = 'alphabetic';
  o.fillText('Père Noël,', ENV_TO.x, ENV_TO.y);
  o.fillText('Pôle Nord', ENV_TO.x + 46, ENV_TO.y + ENV_TO.gap);
  if (letter.from) {                                   // the sender, small, bottom left (the letter covers the top in the story)
    o.font = '20px "Courier Prime"';
    o.globalAlpha = 0.8;
    o.fillText(`from: ${letter.from}`, 44, 372);
    o.globalAlpha = 1;
  }
  return c;
}

// The story picture: the letter, slightly turned, over the closed envelope, with holly and snow
function paintSantaStory(ground, a, bg, k = 1) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const light = bg === 'cream';
  const c = sizedCanvas(Math.round(STORY_W * k), Math.round(STORY_H * k));
  const o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ground, 0, 0, c.width, c.height);
  o.scale(k, k);
  const shadow = (blur, y) => {
    o.shadowColor = 'rgb(12 6 14 / 0.42)';
    o.shadowBlur = blur * k;
    o.shadowOffsetY = y * k;
  };
  const place = (img, cx, cy, w, h, deg, blur = 34, y = 16) => {
    o.save();
    o.translate(cx, cy);
    o.rotate(deg * Math.PI / 180);
    shadow(blur, y);
    o.drawImage(img, -w / 2, -h / 2, w, h);
    o.restore();
  };
  // a little snow under everything
  const r = seededRandom(1712);
  o.fillStyle = token(light ? '--santa-ice' : '--cream');
  for (let i = 0; i < 60; i++) {
    o.globalAlpha = 0.25 + r() * 0.5;
    o.beginPath();
    o.arc(r() * STORY_W, 300 + r() * 1360, 1.5 + r() * 3.5, 0, Math.PI * 2);
    o.fill();
  }
  o.globalAlpha = 1;
  [[960, 360, 60, 12], [985, 700, 44, -8], [120, 1440, 58, 20], [62, 1120, 40, 5], [1000, 1060, 36, 30]].forEach(([x, y, s, d]) => {
    if (a.flake) place(a.flake, x, y, s, s, d, 8, 3);
  });
  place(a.envelope, 640, 1398, 720, 720 * ENV_H / ENV_W, 5);
  place(a.letter, 500, 826, 780, 780 * LETTER_H / LETTER_W, -3, 40, 20);   // big enough to read the typing
  if (a.holly) place(a.holly, 140, 336, 170, 170, -24, 10, 5);

  const tracked = (text, size, yy, tr, col) => {
    o.font = `${size}px "Courier Prime"`;
    o.fillStyle = col;
    o.textAlign = 'left';
    o.textBaseline = 'alphabetic';
    const w = [...text].reduce((sum, ch) => sum + o.measureText(ch).width + tr, -tr);
    let x = STORY_W / 2 - w / 2;
    [...text].forEach(ch => { o.fillText(ch, x, yy); x += o.measureText(ch).width + tr; });
  };
  const text = token(light ? '--ink' : '--cream');
  tracked('MY LETTER TO SANTA · LIBRAIRIE DE NOËL', 24, 262, 5, text);
  o.textAlign = 'center';
  o.font = '30px "Courier Prime"';
  o.fillStyle = text;
  o.fillText('write yours → librairiedenoel.netlify.app', STORY_W / 2, 1662);
  o.globalAlpha = 0.6;
  tracked('DESIGNED BY @EIRINIDESIGNS', 16, 1706, 3, text);
  o.globalAlpha = 1;
  return c;
}

/* --- Sounds: the typewriter, the post box and the wind --- */
function twClack() {
  const f = 1800 + Math.random() * 1400;
  presentNoise(0.028, x => (1 - x) ** 3, 'highpass', f, 0.9, 0.28);
  presentThump(0.07, 240 + Math.random() * 120, 90);
  presentNoise(0.012, x => (1 - x) ** 2, 'bandpass', 3800 + Math.random() * 900, 4, 0.08, 0.018);
}
function twSpace() {
  presentThump(0.13, 120 + Math.random() * 20, 48);
  presentNoise(0.05, x => (1 - x) ** 3, 'lowpass', 700, 0.7, 0.12);
}
function twReturn() {
  presentNoise(0.38, x => Math.sin(Math.PI * x) * (0.6 + 0.4 * x), 'bandpass', 1500, 1.2, 0.09);
  for (let i = 0; i < 9; i++) presentNoise(0.012, x => (1 - x) ** 2, 'highpass', 2600 + i * 120, 1, 0.12, i * 0.036);
  presentThump(0.12, 150, 60, 0.38);
}
function twBell() {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx, t = ctx.currentTime + 0.01;
  [[2093, 0.1], [5240, 0.035], [3130, 0.02]].forEach(([f, peak]) => {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = f * (0.995 + Math.random() * 0.01);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 1.4);
  });
}
function twPaperOut() {
  presentNoise(0.7, x => Math.sin(Math.PI * x) ** 0.6 * (0.5 + 0.5 * x), 'bandpass', 2600, 0.8, 0.14);
  for (let i = 0; i < 16; i++) presentNoise(0.01, x => (1 - x) ** 2, 'highpass', 3000, 1, 0.07, i * 0.04);
}
function twJam() {
  presentThump(0.14, 90, 40);
  presentNoise(0.06, x => (1 - x) ** 2, 'lowpass', 500, 0.8, 0.12);
}
function postClunk() {
  presentThump(0.22, 110, 42);
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx, t = ctx.currentTime + 0.02;
  [[420, 0.05], [1130, 0.03], [1810, 0.018]].forEach(([f, peak]) => {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 0.5);
  });
  presentNoise(0.08, x => (1 - x) ** 2, 'bandpass', 900, 1, 0.1);
}
function sparkleChime() {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx;
  [1568, 2093, 2637, 3136, 2637, 3520].forEach((f, i) => {
    const t = ctx.currentTime + 0.05 + i * 0.09;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.035, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 1);
  });
}
// A soft wind under the snow: brown noise, its pitch slowly wandering
function windSound() {
  const out = soundOut();
  if (!out) return { stop() {} };
  const ctx = sound.ctx;
  const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource();
  src.buffer = b;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 480;
  f.Q.value = 0.6;
  const lfo = ctx.createOscillator(), depth = ctx.createGain();
  lfo.frequency.value = 0.11;
  depth.gain.value = 240;
  lfo.connect(depth).connect(f.frequency);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 1.6);
  src.connect(f).connect(g).connect(out);
  src.start();
  lfo.start();
  return {
    stop() {
      g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.35);
      setTimeout(() => { try { src.stop(); lfo.stop(); } catch { /* stopped */ } }, 1600);
    },
  };
}

// The street outside: one pane of the window glass (a snowy facade across the street, between
// the mullions, so no frame shows), cut from room-full.webp. CSS blurs and darkens it.
const STREET_PANE = { x: 0.24, y: 0.40, w: 0.17, h: 0.185 };      // of WINDOW_GLASS
let streetPicture = null;
function streetBackdrop() {
  if (!streetPicture) {
    streetPicture = loadRoomImage().then(room => {
      if (!room) return null;
      const g = WINDOW_GLASS, nw = room.naturalWidth, nh = room.naturalHeight, p = STREET_PANE;
      const sx = (g.x / 100 + p.x * g.w / 100) * nw, sy = (g.y / 100 + p.y * g.h / 100) * nh;
      const sw = p.w * g.w / 100 * nw, sh = p.h * g.h / 100 * nh;
      const c = sizedCanvas(Math.round(sw), Math.round(sh));
      c.getContext('2d').drawImage(room, sx, sy, sw, sh, 0, 0, c.width, c.height);
      return c;
    });
  }
  return streetPicture;
}

function getSantaLetter() {
  try {
    const d = JSON.parse(localStorage.getItem(SANTA_KEY) || 'null');
    if (!d || typeof d.text !== 'string') return null;
    return {
      text: d.text.slice(0, SANTA_COLS * SANTA_ROWS + SANTA_ROWS),
      paper: SANTA_PAPERS[d.paper] ? d.paper : 'cream',
      stickers: Array.isArray(d.stickers) ? d.stickers.filter(s => SANTA_STICKERS[s.t]).slice(0, SANTA_MAX_STICKERS)
        .map(s => ({ t: s.t, x: clamp(+s.x || 0.5, 0, 1), y: clamp(+s.y || 0.5, 0, 1), s: clamp(+s.s || 0.16, 0.08, 0.5), r: +s.r || 0 })) : [],
      nice: clamp(Math.round(+d.nice || 0), 0, 4),
      stamp: SANTA_STAMPS[d.stamp] ? d.stamp : 'tree',
      date: typeof d.date === 'string' ? d.date : santaDate(),
      posted: typeof d.posted === 'string' ? d.posted : '',
      from: typeof d.from === 'string' ? d.from.replace(/\s+/g, ' ').slice(0, 20) : '',
      wish: typeof d.wish === 'string' ? d.wish.replace(/\s+/g, ' ').slice(0, 60) : '',
    };
  } catch { return null; }
}
function setSantaLetter(letter) {
  try { localStorage.setItem(SANTA_KEY, JSON.stringify(letter)); } catch { /* private mode: it only lasts this visit */ }
}

function setupSantaLetter(currentDay) {
  const $ = id => document.getElementById(id);
  const card = $('santaCard');
  if (!card || currentDay < 17) return;
  const tab = $('santaTab');
  tab.hidden = false;
  {
    // the same one-time cue as the gift tag, once the note is folded away
    const noteTab = $('noteTab');
    const cue = () => { if (!reduceMotion) tab.classList.add('is-cued'); };
    requestAnimationFrame(() => {
      if (!noteTab.hidden) return cue();
      const watch = new MutationObserver(() => {
        if (noteTab.hidden) return;
        watch.disconnect();
        cue();
      });
      watch.observe(noteTab, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
  const t = santaTokens();
  const status = $('santaStatus');
  const steps = [...card.querySelectorAll('.santa-step')];
  const STEP_NAMES = ['type', 'decorate', 'envelope'];
  const TITLES = { type: 'Type your letter', decorate: 'Decorate it', envelope: 'Into the envelope' };
  const NEXT = { type: 'pull the paper out →', decorate: 'fold it up →', envelope: 'post it →' };
  const back = $('santaBack'), next = $('santaNext');
  const fine = window.matchMedia('(pointer: fine)');
  const blank = () => ({ text: '', paper: 'cream', stickers: [], nice: 1, stamp: 'tree', date: '', posted: '', from: '', wish: '' });
  let letter = blank();
  let step = 0, drafting = false, from = null;
  const anim = (el, frames, o) => el.animate(frames, { fill: 'forwards', easing: 'cubic-bezier(0.22, 1, 0.36, 1)', ...o }).finished.catch(() => {});
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  /* ---------- 1. The typewriter ---------- */
  const machine = $('santaTypewriter'), keysLayer = $('santaKeys'), input = $('santaInput');
  // the paper: re-made for every new letter (freshSheet), so nothing of the last one can stay on it
  let sheet = $('santaSheet'), sheetCanvas = $('santaTypeCanvas'), sheetCtx = sheetCanvas.getContext('2d'), caret = $('santaCaret');
  const keyEls = new Map();
  let keysReady = null, shiftOnce = false, capsLock = false, pulled = false, introRun = 0, intro = null;
  let shift = 0, shiftFrom = 0, shiftAt = 0, shiftFrame = 0, lastLines = 1;

  function loadKeys() {
    if (!keysReady) {
      keysReady = fetch('assets/typewriter-keys.json?v=1').then(r => r.json()).then(data => {
        data.keys.forEach(k => {
          const el = presentEl('span', 'tw-key');
          el.dataset.key = k.key;
          el.style.setProperty('--x', k.x);
          el.style.setProperty('--y', k.y);
          el.style.setProperty('--r', k.r);
          el.style.setProperty('--cap', Math.min(k.r * 0.8, 2.62).toFixed(2));
          const cap = presentEl('span', 'tw-key__cap');
          cap.append(presentEl('span', 'tw-key__label', k.key));
          el.append(cap);
          keysLayer.append(el);
          keyEls.set(k.key, el);
        });
        const s = data.space, el = presentEl('span', 'tw-key tw-key--space');
        el.dataset.key = ' ';
        el.style.setProperty('--x1', s.x1);
        el.style.setProperty('--y1', s.y1);
        el.style.setProperty('--x2', s.x2);
        el.style.setProperty('--y2', s.y2);
        el.append(presentEl('span', 'tw-key__cap'));
        keysLayer.append(el);
        keyEls.set(' ', el);
      }).catch(() => {});
    }
    return keysReady;
  }
  function pressKey(label) {
    const el = keyEls.get(label);
    if (!el) return;
    const down = reduceMotion ? 'brightness(0.86)' : 'brightness(0.86)';
    const move = reduceMotion ? '0 0' : '0 2px';
    el.firstChild.animate([
      { translate: '0 0', filter: 'brightness(1)' },
      { translate: move, filter: down, offset: 0.18 },
      { translate: move, filter: down, offset: 0.45, easing: 'cubic-bezier(0.3, 1.8, 0.6, 1)' },
      { translate: '0 0', filter: 'brightness(1)' },
    ], { duration: 200 });
  }
  const LETTER_KEYS = 'QWERTYUIOPASDFGHJKLZXCVBNM';
  function keyFor(ch) {
    if (ch === ' ') return ' ';
    if (ch === '\n') return '↵';
    const up = ch.toUpperCase();
    if (keyEls.has(up)) return up;
    if (keyEls.has(ch)) return ch;
    return LETTER_KEYS[Math.floor(Math.random() * LETTER_KEYS.length)];
  }
  const ownChars = () => (letter.text.startsWith(SANTA_INTRO) ? letter.text.slice(SANTA_INTRO.length) : letter.text).replace(/\s/g, '').length;

  function typeChar(ch, quiet = false) {
    if (step !== 0 || pulled) return;
    const before = santaLines(letter.text);
    const text = letter.text + ch;
    const after = santaLines(text);
    if (after.length > SANTA_ROWS) { jam(); return; }
    letter.text = text;
    pressKey(keyFor(ch));
    const row = [...after[after.length - 1]].length;
    if (!quiet) {
      if (ch === ' ') twSpace(); else if (ch !== '\n') twClack();
      if (after.length > before.length) {
        twReturn();
        if ([...before[before.length - 1]].length < SANTA_BELL_COL) twBell();
      } else if (row === SANTA_BELL_COL) twBell();
    }
    if (after.length !== before.length) roll(after.length - before.length);
    drawSheet();
    updateNext();
  }
  function backspace() {
    if (step !== 0 || pulled || !letter.text) return;
    const before = santaLines(letter.text).length;
    letter.text = [...letter.text].slice(0, -1).join('');
    pressKey('⌫');
    presentNoise(0.03, x => (1 - x) ** 3, 'highpass', 1500, 0.9, 0.16);
    const after = santaLines(letter.text).length;
    if (after !== before) roll(after - before);
    drawSheet();
    updateNext();
  }
  function jam() {
    twJam();
    status.textContent = 'The page is full.';
    if (!reduceMotion) sheet.animate([{ translate: '0 0' }, { translate: '-3px 0' }, { translate: '3px 0' }, { translate: '0 0' }], { duration: 220 });
  }
  // A new line: the paper rolls up one line (or down, when one is taken back)
  function roll(by) {
    if (reduceMotion) return;
    const m = sheetMetrics();
    shiftFrom = shift + by * m.lineH;
    shiftAt = performance.now();
    cancelAnimationFrame(shiftFrame);
    const tick = now => {
      const p = Math.min(1, (now - shiftAt) / 200);
      shift = shiftFrom * (1 - p) ** 3;
      drawSheet();
      if (p < 1) shiftFrame = requestAnimationFrame(tick);
      else shift = 0;
    };
    shiftFrame = requestAnimationFrame(tick);
  }
  function sheetMetrics() {
    const w = sheet.clientWidth, h = sheet.clientHeight;
    const charW = w * 0.88 / SANTA_COLS, size = charW / 0.6, lineH = size * 1.36;
    return { w, h, charW, size, lineH, x: w * 0.06, base: h - lineH * 0.42 };
  }
  let sheetRetry = 0;
  function drawSheet() {
    const m = sheetMetrics();
    if (!m.w) {                                       // not laid out yet: try again next frame
      cancelAnimationFrame(sheetRetry);
      if (!card.hidden && step === 0) sheetRetry = requestAnimationFrame(drawSheet);
      return;
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.round(m.w * dpr), ch = Math.round(m.h * dpr);
    if (sheetCanvas.width !== cw || sheetCanvas.height !== ch) { sheetCanvas.width = cw; sheetCanvas.height = ch; }
    const o = sheetCtx;
    o.setTransform(dpr, 0, 0, dpr, 0, 0);
    o.clearRect(0, 0, m.w, m.h);
    const lines = santaLines(letter.text), last = lines.length - 1;
    lines.forEach((row, i) => {
      const y = m.base - (last - i) * m.lineH + shift;
      if (y > -m.lineH && y < m.h + m.lineH) typeRow(o, row, i, m.x, y, m.size, m.charW, t.ink);
    });
    inkSpecks(o, m.w, m.h, 0.9);
    // the top of the sheet: the lines fade out as they roll up
    o.save();
    o.globalCompositeOperation = 'destination-out';
    const fade = o.createLinearGradient(0, 0, 0, m.h * 0.3);
    fade.addColorStop(0, 'rgb(0 0 0 / 1)');
    fade.addColorStop(1, 'rgb(0 0 0 / 0)');
    o.fillStyle = fade;
    o.fillRect(0, 0, m.w, m.h * 0.3);
    o.restore();
    const col = [...lines[last]].length;
    caret.style.left = `${m.x + Math.min(col, SANTA_COLS - 1) * m.charW}px`;
    caret.style.top = `${m.base + shift + m.size * 0.16}px`;
    caret.style.width = `${m.charW}px`;
    lastLines = lines.length;
  }
  const sheetWatch = new ResizeObserver(() => { if (!card.hidden && step === 0) drawSheet(); });
  sheetWatch.observe(sheet);
  // A new, empty sheet in the platen: a new element (no transform or animation left from
  // pulling the last letter out), with the line roll and every pending frame cleared
  function freshSheet() {
    cancelAnimationFrame(shiftFrame);
    cancelAnimationFrame(sheetRetry);
    shift = shiftFrom = 0;
    lastLines = 1;
    const old = sheet;
    old.getAnimations().forEach(a => a.cancel());
    sheetWatch.unobserve(old);
    const el = presentEl('div', 'typewriter__sheet');
    el.id = 'santaSheet';
    const c = document.createElement('canvas');
    c.className = 'typewriter__text';
    c.id = 'santaTypeCanvas';
    c.setAttribute('aria-hidden', 'true');
    const k = presentEl('span', 'typewriter__caret');
    k.id = 'santaCaret';
    k.setAttribute('aria-hidden', 'true');
    el.append(c, k);
    old.replaceWith(el);
    sheet = el;
    sheetCanvas = c;
    sheetCtx = c.getContext('2d');
    caret = k;
    sheetWatch.observe(el);
  }

  // "Dear Santa," types itself, then a new line, and the carriage waits
  let introTimer = 0;
  function stopIntro() {
    introRun++;
    intro = null;
    clearTimeout(introTimer);
  }
  function startIntro() {
    clearTimeout(introTimer);
    const run = ++introRun;
    const chars = [...SANTA_INTRO, '\n'];
    let i = 0;
    intro = { finish() { if (run !== introRun) return; introRun++; intro = null; while (i < chars.length) typeChar(chars[i++], true); } };
    const go = () => {
      if (run !== introRun) return;
      if (i >= chars.length) { intro = null; return; }
      typeChar(chars[i++]);
      introTimer = setTimeout(go, chars[i] === '\n' ? 260 : 75 + Math.random() * 70);
    };
    introTimer = setTimeout(go, 450);
  }
  const finishIntro = () => { if (intro) intro.finish(); };

  // Typing: the hidden textarea takes every key (desktop, phones, accents, Greek); it is
  // kept holding two "~" so that a delete on an empty field still reaches us
  const SENTINEL = '~~';
  const resetInput = () => {
    input.value = SENTINEL;
    try { input.setSelectionRange(SENTINEL.length, SENTINEL.length); } catch { /* not focused */ }
  };
  resetInput();
  let composing = false;
  function readInput() {
    const v = input.value;
    let added = '', removed = 0;
    if (v.startsWith(SENTINEL)) added = v.slice(SENTINEL.length);
    else if (SENTINEL.startsWith(v)) removed = SENTINEL.length - v.length;
    else added = v.replace(/^~+/, '');
    if (added || removed) finishIntro();
    for (let i = 0; i < removed; i++) backspace();
    for (const ch of added.replace(/\r/g, '')) typeChar(ch === '\t' ? ' ' : ch);
    resetInput();
  }
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; readInput(); });
  input.addEventListener('input', e => { if (!composing && !e.isComposing) readInput(); });
  input.addEventListener('focus', () => { machine.classList.add('is-focused'); resetInput(); });
  input.addEventListener('blur', () => machine.classList.remove('is-focused'));
  const focusInput = () => { if (fine.matches && document.activeElement !== input) input.focus({ preventScroll: true }); };

  // Keys pressed anywhere in the card (when the textarea isn't the one listening)
  document.addEventListener('keydown', e => {
    if (card.hidden || step !== 0 || pulled || !views.make || views.make.hidden) return;
    if (e.key === 'Shift') pressKey('⇧');
    if (e.key === 'CapsLock') pressKey('⇪');
    if (e.target === input || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Escape') return;
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    const onButton = e.target.closest && e.target.closest('button');
    if (e.key === 'Backspace') { e.preventDefault(); finishIntro(); backspace(); focusInput(); return; }
    if (e.key === 'Enter') { if (onButton) return; e.preventDefault(); finishIntro(); typeChar('\n'); focusInput(); return; }
    if ([...e.key].length !== 1 || (e.key === ' ' && onButton)) return;
    e.preventDefault();
    finishIntro();
    typeChar(e.key);
    focusInput();
  });
  // Tapping the keys (they keep the focus where it is: no phone keyboard pops up)
  keysLayer.addEventListener('pointerdown', e => {
    const el = e.target.closest('.tw-key');
    if (!el) return;
    e.preventDefault();
    finishIntro();
    const k = el.dataset.key;
    if (k === '⇧') { shiftOnce = !shiftOnce; el.classList.toggle('is-held', shiftOnce); pressKey(k); twClack(); return; }
    if (k === '⇪') { capsLock = !capsLock; el.classList.toggle('is-held', capsLock); pressKey(k); twClack(); return; }
    if (k === '⌫') { backspace(); return; }
    if (k === '↵') { typeChar('\n'); return; }
    let ch = k;
    if (/^[A-Z]$/.test(k)) {
      ch = capsLock !== shiftOnce ? k : k.toLowerCase();
      if (shiftOnce) { shiftOnce = false; keyEls.get('⇧').classList.remove('is-held'); }
    }
    typeChar(ch);
  });

  /* ---------- 2. Decorate ---------- */
  const letterEl = $('santaLetter');
  const paperBox = presentEl('div', 'santa-letter__paper');
  const textCanvas = document.createElement('canvas');
  textCanvas.className = 'santa-letter__text';
  const stampBox = presentEl('div', 'santa-letter__stamp');
  const stampCanvas = document.createElement('canvas');
  stampCanvas.width = stampCanvas.height = 340;
  stampBox.append(stampCanvas);
  const stickerLayer = presentEl('div', 'santa-letter__stickers');
  letterEl.append(paperBox, textCanvas, stampBox, stickerLayer);
  stampBox.style.left = `${(LETTER_STAMP.x - LETTER_STAMP.d / 2) / LETTER_W * 100}%`;
  stampBox.style.top = `${(LETTER_STAMP.y - LETTER_STAMP.d / 2) / LETTER_H * 100}%`;
  stampBox.style.width = `${LETTER_STAMP.d / LETTER_W * 100}%`;
  stampBox.style.rotate = `${LETTER_STAMP.r}deg`;

  function drawPaper() {
    paperBox.innerHTML = paperSVG(letter.paper, t);
    papers.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.paper === letter.paper)));
  }
  function drawLetterText() {
    const w = letterEl.clientWidth;
    if (!w) return;
    const scale = w / LETTER_W * Math.min(2, window.devicePixelRatio || 1);
    const c = letterTextCanvas(letter.text, scale, t.ink);
    textCanvas.width = c.width;
    textCanvas.height = c.height;
    textCanvas.getContext('2d').drawImage(c, 0, 0);
  }
  new ResizeObserver(() => { if (!card.hidden && step === 1) drawLetterText(); }).observe(letterEl);
  function drawStamp(thump) {
    const o = stampCanvas.getContext('2d');
    o.clearRect(0, 0, 340, 340);
    o.drawImage(niceStamp(letter.nice, t.stampRed), 0, 0);
    niceLabel.textContent = SANTA_NICE[letter.nice].toLowerCase();
    niceInput.value = String(letter.nice);
    niceInput.setAttribute('aria-valuetext', SANTA_NICE[letter.nice].toLowerCase());
    if (thump) {
      presentThump(0.1, 140, 60);
      presentNoise(0.05, x => (1 - x) ** 3, 'lowpass', 900, 0.7, 0.08);
      if (!reduceMotion) stampBox.animate([{ scale: '1.18', opacity: 0.4 }, { scale: '1', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  }

  // The papers
  const papers = Object.entries(SANTA_PAPERS).map(([key, label]) => {
    const b = presentEl('button', 'receipt-card__chip santa-chip', label);
    b.type = 'button';
    b.dataset.paper = key;
    b.style.setProperty('--swatch', t.paper[key]);
    b.addEventListener('click', () => { letter.paper = key; drawPaper(); pageSound(); });
    return b;
  });
  $('santaPapers').append(...papers);

  // Nice ↔ naughty
  const niceInput = $('santaNice'), niceLabel = $('santaNiceLabel');
  niceInput.addEventListener('input', () => {
    const v = clamp(Math.round(+niceInput.value), 0, 4);
    if (v === letter.nice) return;
    letter.nice = v;
    drawStamp(true);
  });

  // The stickers: a palette to drag from (or tap), then each one moves, scales and turns
  const palette = $('santaStickers'), count = $('santaStickerCount'), tools = $('santaSelected');
  const stickerEls = new Map();                            // sticker object → element
  let selected = null;
  // free places, round the typing (top strip, under the 14th line) and clear of the stamp
  const SPOTS = [[0.86, 0.045], [0.12, 0.91], [0.13, 0.045], [0.33, 0.92], [0.62, 0.045], [0.53, 0.92], [0.13, 0.8], [0.38, 0.045], [0.33, 0.8], [0.54, 0.8], [0.93, 0.42], [0.07, 0.5]];
  function freeSpot() {
    const spot = SPOTS.find(([x, y]) => letter.stickers.every(s => Math.hypot(s.x - x, (s.y - y) * 4 / 3) > 0.1)) || [0.3 + Math.random() * 0.4, 0.3 + Math.random() * 0.4];
    return { x: spot[0] + (Math.random() - 0.5) * 0.03, y: spot[1] + (Math.random() - 0.5) * 0.03 };
  }
  function stickSound() {
    presentNoise(0.06, x => Math.sin(Math.PI * x) * (1 - x), 'bandpass', 2400, 1, 0.08);
    presentThump(0.05, 200, 90);
  }
  function addSticker(kind, at) {
    if (letter.stickers.length >= SANTA_MAX_STICKERS) {
      status.textContent = 'Twelve stickers: that’s all a letter can hold.';
      return null;
    }
    const s = { t: kind, ...(at || freeSpot()), s: 0.16, r: Math.round((Math.random() - 0.5) * 30) };
    letter.stickers.push(s);
    const el = stickerEl(s);
    stickerLayer.append(el);
    select(s);
    stickSound();
    if (!reduceMotion) el.animate([{ scale: '1.25', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    updateStickers();
    status.textContent = `${SANTA_STICKERS[kind]} added.`;
    return el;
  }
  function removeSticker(s) {
    const el = stickerEls.get(s);
    letter.stickers = letter.stickers.filter(x => x !== s);
    stickerEls.delete(s);
    if (selected === s) select(null);
    if (el) {
      if (reduceMotion) el.remove();
      else el.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '0.6' }], { duration: 180 }).finished.then(() => el.remove(), () => el.remove());
    }
    presentNoise(0.08, x => Math.sin(Math.PI * x), 'bandpass', 3000, 1, 0.06);
    updateStickers();
    status.textContent = `${SANTA_STICKERS[s.t]} removed.`;
  }
  function updateStickers() {
    const full = letter.stickers.length >= SANTA_MAX_STICKERS;
    count.textContent = `${letter.stickers.length} / ${SANTA_MAX_STICKERS}`;
    [...palette.children].forEach(b => b.setAttribute('aria-disabled', String(full)));
  }
  function select(s) {
    selected = s;
    stickerEls.forEach((el, x) => el.classList.toggle('is-selected', x === s));
    tools.hidden = !s;
    if (s) {
      const el = stickerEls.get(s);
      if (el && el !== stickerLayer.lastElementChild) stickerLayer.append(el);   // on top
      $('santaSelectedName').textContent = SANTA_STICKERS[s.t];
    }
  }
  const placeSticker = (el, s) => {
    el.style.left = `${s.x * 100}%`;
    el.style.top = `${s.y * 100}%`;
    el.style.width = `${s.s * 100}%`;
    el.style.rotate = `${s.r}deg`;
  };
  function stickerEl(s) {
    const el = presentEl('button', 'santa-sticker');
    el.type = 'button';
    el.setAttribute('aria-label', `${SANTA_STICKERS[s.t]}: arrow keys move it, plus and minus resize it, R turns it, Delete removes it`);
    el.innerHTML = stickerSVG(s.t, t);
    const grow = presentEl('span', 'santa-sticker__scale');
    const turn = presentEl('span', 'santa-sticker__turn');
    el.append(grow, turn);
    placeSticker(el, s);
    stickerEls.set(s, el);
    const pointers = new Map();
    let d = null;
    const centre = () => {
      const r = letterEl.getBoundingClientRect();
      return { r, x: r.left + s.x * r.width, y: r.top + s.y * r.height };
    };
    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      el.focus({ preventScroll: true });
      try { el.setPointerCapture(e.pointerId); } catch { /* fine */ }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      select(s);
      const c = centre();
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        d = { mode: 'pinch', dist: Math.hypot(b.x - a.x, b.y - a.y), angle: Math.atan2(b.y - a.y, b.x - a.x), s: s.s, r: s.r, moved: true };
        return;
      }
      const handle = e.target.closest('.santa-sticker__scale, .santa-sticker__turn');
      d = {
        mode: handle ? (handle === grow ? 'scale' : 'turn') : 'move',
        x: e.clientX, y: e.clientY, gx: e.clientX - c.x, gy: e.clientY - c.y,
        dist: Math.hypot(e.clientX - c.x, e.clientY - c.y), angle: Math.atan2(e.clientY - c.y, e.clientX - c.x),
        s: s.s, r: s.r, moved: false,
      };
    });
    el.addEventListener('pointermove', e => {
      if (!d || !pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const c = centre();
      if (d.mode === 'pinch') {
        if (pointers.size < 2) return;
        const [a, b] = [...pointers.values()];
        s.s = clamp(d.s * Math.hypot(b.x - a.x, b.y - a.y) / d.dist, 0.08, 0.5);
        s.r = d.r + (Math.atan2(b.y - a.y, b.x - a.x) - d.angle) * 180 / Math.PI;
      } else if (d.mode === 'move') {
        if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 3) return;
        d.moved = true;
        s.x = clamp((e.clientX - d.gx - c.r.left) / c.r.width, 0.02, 0.98);
        s.y = clamp((e.clientY - d.gy - c.r.top) / c.r.height, 0.02, 0.98);
      } else if (d.mode === 'scale') {
        d.moved = true;
        s.s = clamp(d.s * Math.hypot(e.clientX - c.x, e.clientY - c.y) / d.dist, 0.08, 0.5);
      } else {
        d.moved = true;
        s.r = d.r + (Math.atan2(e.clientY - c.y, e.clientX - c.x) - d.angle) * 180 / Math.PI;
      }
      s.r = Math.round(((s.r % 360) + 540) % 360 - 180);
      placeSticker(el, s);
    });
    const up = e => {
      pointers.delete(e.pointerId);
      if (!d) return;
      if (pointers.size === 1 && d.mode === 'pinch') {   // one finger left: carry on moving
        const [p] = [...pointers.values()], c = centre();
        d = { mode: 'move', x: p.x, y: p.y, gx: p.x - c.x, gy: p.y - c.y, moved: true, s: s.s, r: s.r };
        return;
      }
      if (pointers.size === 0) {
        if (d.moved) stickSound();
        d = null;
      }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', e => {
      const step = e.shiftKey ? 0.05 : 0.01;
      let used = true;
      if (e.key === 'ArrowLeft') s.x = clamp(s.x - step, 0.02, 0.98);
      else if (e.key === 'ArrowRight') s.x = clamp(s.x + step, 0.02, 0.98);
      else if (e.key === 'ArrowUp') s.y = clamp(s.y - step, 0.02, 0.98);
      else if (e.key === 'ArrowDown') s.y = clamp(s.y + step, 0.02, 0.98);
      else if (e.key === '+' || e.key === '=') s.s = clamp(s.s * 1.12, 0.08, 0.5);
      else if (e.key === '-' || e.key === '_') s.s = clamp(s.s / 1.12, 0.08, 0.5);
      else if (e.key === 'r') s.r = Math.round(((s.r + 15 + 540) % 360) - 180);
      else if (e.key === 'R') s.r = Math.round(((s.r - 15 + 540) % 360) - 180);
      else if (e.key === 'Delete' || e.key === 'Backspace') { removeSticker(s); palette.querySelector('button')?.focus({ preventScroll: true }); }
      else used = false;
      if (used) { e.preventDefault(); placeSticker(el, s); }
    });
    el.addEventListener('focus', () => select(s));
    return el;
  }
  // a tap on the paper itself puts the selection away
  letterEl.addEventListener('pointerdown', e => { if (!e.target.closest('.santa-sticker')) select(null); });
  $('santaRemove').addEventListener('click', () => { if (selected) removeSticker(selected); });

  Object.entries(SANTA_STICKERS).forEach(([kind, label]) => {
    const b = presentEl('button', 'santa-palette__item');
    b.type = 'button';
    b.setAttribute('aria-label', `Add a ${label} sticker`);
    b.innerHTML = stickerSVG(kind, t);
    let d = null;
    b.addEventListener('pointerdown', e => {
      if (letter.stickers.length >= SANTA_MAX_STICKERS) return;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null };
      try { b.setPointerCapture(e.pointerId); } catch { /* fine */ }
    });
    b.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      if (!d.ghost) {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
        const size = letterEl.getBoundingClientRect().width * 0.16;
        d.ghost = presentEl('div', 'santa-sticker-ghost');
        d.ghost.innerHTML = stickerSVG(kind, t);
        d.ghost.style.width = d.ghost.style.height = `${size}px`;
        document.body.append(d.ghost);
      }
      d.ghost.style.left = `${e.clientX}px`;
      d.ghost.style.top = `${e.clientY}px`;
      const r = letterEl.getBoundingClientRect();
      letterEl.classList.toggle('is-target', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom);
    });
    const end = e => {
      if (!d || e.pointerId !== d.id) return;
      const was = d;
      d = null;
      letterEl.classList.remove('is-target');
      if (!was.ghost) return;
      was.ghost.remove();
      b.dataset.dragged = '1';
      if (e.type === 'pointercancel') return;
      const r = letterEl.getBoundingClientRect();
      if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) {
        addSticker(kind, { x: clamp((e.clientX - r.left) / r.width, 0.02, 0.98), y: clamp((e.clientY - r.top) / r.height, 0.02, 0.98) });
      }
    };
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
    b.addEventListener('click', () => {
      if (b.dataset.dragged) { delete b.dataset.dragged; return; }
      addSticker(kind);
    });
    palette.append(b);
  });

  function buildDecorate() {
    stickerLayer.replaceChildren();
    stickerEls.clear();
    letter.stickers.forEach(s => stickerLayer.append(stickerEl(s)));
    select(null);
    drawPaper();
    drawStamp(false);
    updateStickers();
    requestAnimationFrame(drawLetterText);
  }

  /* ---------- 3. The envelope ---------- */
  const foldStage = $('santaFold');
  const stampButtons = Object.entries(SANTA_STAMPS).map(([kind, label]) => {
    const b = presentEl('button', 'santa-stamp-pick');
    b.type = 'button';
    b.dataset.stamp = kind;
    b.setAttribute('aria-label', `Stamp: ${label}`);
    b.innerHTML = stampSVG(kind, t);
    b.addEventListener('click', () => {
      if (letter.stamp === kind) return;
      letter.stamp = kind;
      showStampChoice();
      if (!front) return;
      if (signShown) turnOver().then(() => stampFront(true)); else stampFront(true);
    });
    return b;
  });
  $('santaStamps').append(...stampButtons);
  const showStampChoice = () => stampButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stamp === letter.stamp)));
  let front = null, sealed = false, foldRun = 0;

  // The envelope's front: the address, a stamp, and the postmark over it
  function envelopeFront(l) {
    const el = presentEl('div', 'santa-env-front');
    const stamp = presentEl('div', 'santa-env-front__stamp');
    stamp.innerHTML = stampSVG(l.stamp, t);
    const mark = postmarkCanvas(l.date, t.postmark);
    mark.className = 'santa-env-front__postmark';
    const to = presentEl('p', 'santa-env-front__to');
    to.append(presentEl('span', '', 'Père Noël,'), presentEl('span', '', 'Pôle Nord'));
    el.append(to, stamp, mark);
    if (l.from) el.append(presentEl('p', 'santa-env-front__from', `from: ${l.from}`));
    return el;
  }
  async function stampFront(again) {
    if (!front) return;
    const old = front.querySelector('.santa-env-front__stamp');
    const stamp = presentEl('div', 'santa-env-front__stamp');
    stamp.innerHTML = stampSVG(letter.stamp, t);
    old.replaceWith(stamp);
    const mark = front.querySelector('.santa-env-front__postmark');
    if (reduceMotion) { mark.style.opacity = ''; presentThump(0.1, 150, 60); return; }
    mark.style.opacity = '0';
    const run = foldRun;
    await anim(stamp, [{ scale: '1.5', translate: '0 -14px', opacity: 0 }, { scale: '1', translate: '0 0', opacity: 1 }], { duration: 280 });
    if (run !== foldRun) return;
    presentNoise(0.05, x => Math.sin(Math.PI * x), 'bandpass', 2200, 1, 0.07);
    await wait(again ? 120 : 260);
    if (run !== foldRun) return;
    mark.style.opacity = '';
    presentThump(0.16, 150, 55);
    presentNoise(0.07, x => (1 - x) ** 3, 'lowpass', 1100, 0.7, 0.12);
    await anim(mark, [{ scale: '1.12', opacity: 0.2 }, { scale: '1', opacity: 0.82 }], { duration: 200 });
  }
  // The back of the envelope: "from" and a one-line wish, typed (the key sounds, no machine)
  const sign = $('santaSign'), fromField = $('santaFrom'), wishField = $('santaWish'), turnButton = $('santaTurn');
  let signShown = false, turning = false;
  const oneLine = v => v.replace(/[\r\n]+/g, ' ');
  [[fromField, 'from', 20], [wishField, 'wish', 60]].forEach(([field, key, max]) => {
    let before = field.value;
    field.addEventListener('input', () => {
      const v = oneLine(field.value).slice(0, max);
      if (v !== field.value) field.value = v;
      if (v.length < before.length) presentNoise(0.03, x => (1 - x) ** 3, 'highpass', 1500, 0.9, 0.16);
      else if (v.endsWith(' ')) twSpace();
      else if (v !== before) twClack();
      if (v.length === max && before.length < max) twBell();
      before = v;
      letter[key] = v.trim();
      if (front) {
        const old = front.querySelector('.santa-env-front__from');
        if (old) old.remove();
        if (letter.from) front.append(presentEl('p', 'santa-env-front__from', `from: ${letter.from}`));
      }
    });
    field.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (field === fromField) wishField.focus({ preventScroll: true });
      else field.blur();
    });
  });
  // the envelope turns over: front (stamp, address) ↔ back (from, wish)
  async function turnOver() {
    const env = foldStage.querySelector('.santa-env');
    if (!env || !front || turning) return;
    turning = true;
    pageSound();
    const swap = () => {
      signShown = !signShown;
      sign.hidden = !signShown;
      front.hidden = signShown;
      turnButton.textContent = signShown ? 'turn it back ↻' : 'turn it over to sign it ↻';
    };
    if (reduceMotion) swap();
    else {
      await anim(env, [{ scale: '1 1' }, { scale: '0 1' }], { duration: 200, easing: 'cubic-bezier(0.5, 0, 1, 1)' });
      swap();
      await anim(env, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 240, easing: 'cubic-bezier(0, 0, 0.4, 1)' });
    }
    turning = false;
    if (signShown) fromField.focus({ preventScroll: true });
  }
  turnButton.addEventListener('click', turnOver);

  async function buildEnvelope() {
    const run = ++foldRun;
    sealed = false;
    updateNext();
    showStampChoice();
    letter.date = santaDate();
    foldStage.replaceChildren();
    foldStage.classList.remove('is-done', 'is-front');
    signShown = false;
    sign.hidden = true;
    turnButton.hidden = true;
    turnButton.textContent = 'turn it over to sign it ↻';
    fromField.value = letter.from;
    wishField.value = letter.wish;
    const stageW = foldStage.clientWidth || 320;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const flat = await letterCanvas(letter, Math.round(stageW * 0.62 * dpr));
    if (run !== foldRun) return;

    // the letter in three panels (each with a plain back)
    const fold = presentEl('div', 'santa-fold__letter');
    const panels = [0, 1, 2].map(i => {
      const p = presentEl('div', `santa-fold__panel santa-fold__panel--${i}`);
      const face = document.createElement('canvas');
      face.className = 'santa-fold__face';
      face.width = flat.width;
      face.height = Math.round(flat.height / 3);
      face.getContext('2d').drawImage(flat, 0, -i * flat.height / 3);
      const backFace = presentEl('div', 'santa-fold__back');
      backFace.style.background = t.paper[letter.paper];
      p.append(face, backFace);
      fold.append(p);
      return p;
    });
    // the envelope: its back (the inside, the letter going in, the pocket, the flap) and its front
    const env = presentEl('div', 'santa-env');
    const backSide = presentEl('div', 'santa-env__back');
    const inside = presentEl('div', 'santa-env__inside');
    const packet = presentEl('div', 'santa-env__letter');
    packet.style.background = t.paper[letter.paper];
    const pocket = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    pocket.setAttribute('class', 'santa-env__pocket');
    pocket.setAttribute('viewBox', `0 0 ${ENV_W} ${ENV_H}`);
    pocket.setAttribute('preserveAspectRatio', 'none');
    pocket.innerHTML = `<path fill="${t.envelope}" d="M0 0 L350 222 L700 0 V400 H0Z"/><path fill="none" stroke="rgb(0 0 0 / 0.1)" stroke-width="2" d="M0 400 L318 196 M700 400 L382 196 M0 0 L350 222 L700 0"/>`;
    const flap = presentEl('div', 'santa-env__flap');
    flap.append(presentEl('div', 'santa-env__flap-out'), presentEl('div', 'santa-env__flap-in'));
    backSide.append(inside, packet, pocket, flap);
    front = envelopeFront(letter);
    front.hidden = true;
    backSide.setAttribute('aria-hidden', 'true');
    env.append(backSide, front, sign);
    foldStage.append(env, fold);

    const done = () => {
      foldStage.classList.add('is-done', 'is-front');
      fold.remove();
      backSide.hidden = true;
      front.hidden = false;
      env.style.opacity = '1';
      sealed = true;
      updateNext();
      turnButton.hidden = false;
      status.textContent = 'Sealed and stamped. Ready to post.';
    };
    if (reduceMotion) {
      env.style.opacity = '0';
      done();
      front.querySelector('.santa-env-front__postmark').style.opacity = '';
      await anim(env, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      return;
    }
    const ease = 'cubic-bezier(0.45, 0, 0.2, 1)';
    await wait(350);
    if (run !== foldRun) return;
    pageSound();
    await anim(panels[2], [{ transform: 'rotateX(0deg)' }, { transform: 'translateZ(1px) rotateX(180deg)' }], { duration: 560, easing: ease });
    if (run !== foldRun) return;
    pageSound();
    await anim(panels[0], [{ transform: 'rotateX(0deg)' }, { transform: 'translateZ(2px) rotateX(-180deg)' }], { duration: 560, easing: ease });
    if (run !== foldRun) return;
    // the folded letter goes to the open envelope
    const fr = fold.getBoundingClientRect(), pr = packet.getBoundingClientRect();
    const midY = fr.top + fr.height / 2, scale = pr.width / fr.width;
    const to = { x: pr.left + pr.width / 2 - (fr.left + fr.width / 2), y: pr.top - pr.height * 0.85 + pr.height / 2 - midY };
    anim(env, [{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }], { duration: 420 });
    await anim(fold, [{ translate: '0 0', scale: '1' }, { translate: `${to.x}px ${to.y}px`, scale: String(scale) }], { duration: 520, easing: ease });
    if (run !== foldRun) return;
    fold.remove();
    packet.style.visibility = 'visible';
    presentNoise(0.3, x => Math.sin(Math.PI * x), 'bandpass', 1800, 0.8, 0.07);
    await anim(packet, [{ translate: '0 -85%' }, { translate: '0 0' }], { duration: 460, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' });
    if (run !== foldRun) return;
    pageSound();
    await anim(flap, [{ transform: 'translateZ(-1px) rotateX(180deg)' }, { transform: 'translateZ(1px) rotateX(0deg)' }], { duration: 480, easing: ease });
    if (run !== foldRun) return;
    await wait(200);
    // it turns over: the address side
    await anim(env, [{ scale: '1 1' }, { scale: '0 1' }], { duration: 220, easing: 'cubic-bezier(0.5, 0, 1, 1)' });
    if (run !== foldRun) return;
    backSide.hidden = true;
    front.hidden = false;
    foldStage.classList.add('is-front');            // edge-on, it moves to the middle unseen
    front.querySelector('.santa-env-front__stamp').style.opacity = '0';
    front.querySelector('.santa-env-front__postmark').style.opacity = '0';
    await anim(env, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 260, easing: 'cubic-bezier(0, 0, 0.4, 1)' });
    if (run !== foldRun) return;
    front.querySelector('.santa-env-front__stamp').style.opacity = '';
    await stampFront(false);
    if (run !== foldRun) return;
    done();
  }

  /* ---------- The steps ---------- */
  const progress = $('santaProgress'), countEl = $('santaCount'), title = $('santaStepTitle');
  // Nothing typed yet: the paper wiggles in the platen and a little note asks for a few words
  const nudgeEl = $('santaNudge');
  let nudgeTimer = 0;
  function nudge() {
    presentNoise(0.12, x => Math.sin(Math.PI * x), 'bandpass', 2400, 0.9, 0.06);
    if (!reduceMotion) {
      sheet.animate([{ rotate: '0deg' }, { rotate: '-0.9deg' }, { rotate: '0.7deg' }, { rotate: '-0.3deg' }, { rotate: '0deg' }], { duration: 420, easing: 'ease-out' });
    }
    status.textContent = 'Write Santa a few words first.';
    nudgeEl.parentElement.classList.add('is-nudged');
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => nudgeEl.parentElement.classList.remove('is-nudged'), 3000);
    focusInput();
  }
  // a card closed while "Dear Santa," was still typing itself: start it again
  function resumeIntro() {
    if (step !== 0 || pulled || intro) return;
    if (!(SANTA_INTRO + '\n').startsWith(letter.text) || letter.text === SANTA_INTRO + '\n') return;
    letter.text = '';
    drawSheet();
    loadKeys().then(() => { if (!card.hidden && step === 0 && !letter.text) startIntro(); });
  }

  function updateNext() {
    const name = STEP_NAMES[step];
    next.textContent = NEXT[name];
    next.disabled = name === 'envelope' ? !sealed : false;   // the paper can always come out
  }
  function goTo(n, { focus = true } = {}) {
    step = n;
    const name = STEP_NAMES[n];
    steps.forEach(s => { s.hidden = s.dataset.step !== name; });
    progress.style.width = `${(n + 1) / 4 * 100}%`;
    countEl.textContent = `${n + 1} of 4`;
    title.textContent = TITLES[name];
    back.hidden = n === 0;
    card.dataset.step = name;
    if (name === 'type') {
      foldRun++;
      pulled = false;
      sheet.getAnimations().forEach(a => a.cancel());
      loadKeys();
      requestAnimationFrame(drawSheet);
      if (focus) { if (fine.matches) input.focus({ preventScroll: true }); else title.focus({ preventScroll: true }); }
    } else if (name === 'decorate') {
      foldRun++;
      buildDecorate();
      if (focus) title.focus({ preventScroll: true });
    } else {
      buildEnvelope();
      if (focus) title.focus({ preventScroll: true });
    }
    updateNext();
    card.scrollTop = 0;
  }
  next.addEventListener('click', async () => {
    const name = STEP_NAMES[step];
    if (name === 'type') {
      finishIntro();
      if (pulled) return;
      if (ownChars() === 0) { nudge(); return; }
      pulled = true;
      input.blur();
      twPaperOut();
      next.disabled = true;
      await anim(sheet, reduceMotion ? [{ opacity: 1 }, { opacity: 0 }] : [{ translate: '0 0', opacity: 1 }, { translate: '0 -115%', opacity: 1, offset: 0.8 }, { translate: '0 -130%', opacity: 0 }], { duration: reduceMotion ? 250 : 700, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' });
      goTo(1);
    } else if (name === 'decorate') {
      select(null);
      goTo(2);
    } else if (sealed) {
      openStreet();
    }
  });
  back.addEventListener('click', () => { if (step > 0) goTo(step - 1); });

  /* ---------- The card ---------- */
  const views = { make: $('santaMake'), posted: $('santaPosted'), story: $('santaStoryView') };
  const showView = name => Object.entries(views).forEach(([key, el]) => { el.hidden = key !== name; });
  // "write another" (and the first letter): every step from a clean state
  function startNew() {
    // typing: the intro and its timers, the paper, the keys, the hidden field
    stopIntro();
    pulled = false;
    clearTimeout(nudgeTimer);
    nudgeEl.parentElement.classList.remove('is-nudged');
    letter = blank();
    drafting = true;
    shiftOnce = capsLock = false;
    composing = false;
    keyEls.forEach(el => { el.classList.remove('is-held'); el.firstChild.getAnimations().forEach(a => a.cancel()); });
    resetInput();
    freshSheet();
    // decorate: no stickers, the first paper, the stamp back to "nice"
    stickerLayer.replaceChildren();
    stickerEls.clear();
    selected = null;
    tools.hidden = true;
    // envelope: the fold stopped, the stage empty, the back unsigned
    foldRun++;
    foldStage.replaceChildren();
    foldStage.classList.remove('is-done', 'is-front');
    front = null;
    sealed = false;
    signShown = turning = false;
    sign.hidden = true;
    turnButton.hidden = true;
    fromField.value = wishField.value = '';
    // the street and the story
    posting = posted = false;
    envHolder.replaceChildren();
    streetEnv = null;
    storyRun++;
    assets = null;
    status.textContent = '';
    showView('make');
    card.classList.remove('is-printed');
    goTo(0);
    loadKeys().then(() => { if (!card.hidden && step === 0 && !letter.text) startIntro(); });
  }
  async function showPosted(saved) {
    showView('posted');
    card.classList.remove('is-printed');
    const [d, m, y] = saved.posted.split('.').map(Number);
    $('santaPostedDate').textContent = `posted on ${formatShortDate(new Date(y, m - 1, d))}, on its way to the North Pole`;
    const box = $('santaPostedLetter');
    box.replaceChildren();
    $('santaPostedTitle').focus({ preventScroll: true });
    await receiptFontsReady();
    const w = Math.round(Math.min(260, box.clientWidth || 260) * Math.min(2, window.devicePixelRatio || 1));
    const c = await letterCanvas(saved, w);
    c.className = 'santa-posted__canvas';
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', `Your letter to Santa: ${saved.text.replace(/\n/g, ' ')}`);
    box.replaceChildren(c);
  }
  async function open() {
    from = document.activeElement;
    card.hidden = false;
    tab.setAttribute('aria-expanded', 'true');
    await receiptFontsReady();
    await document.fonts.load('38px "Homemade Apple"').catch(() => {});
    const saved = getSantaLetter();
    if (drafting) { showView('make'); goTo(step); resumeIntro(); }
    else if (saved && saved.posted) showPosted(saved);
    else startNew();
  }
  function close() {
    if (card.hidden) return;
    stopIntro();
    foldRun++;
    storyRun++;
    card.hidden = true;
    input.blur();
    tab.setAttribute('aria-expanded', 'false');
    if (card.contains(document.activeElement) || document.activeElement === document.body) (from && from.isConnected ? from : tab).focus({ preventScroll: true });
  }
  tab.addEventListener('click', () => (card.hidden ? open() : close()));
  $('santaClose').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && street.hidden) close(); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || !street.hidden || card.contains(e.target) || tab.contains(e.target) || storyZoom.contains(e.target) || e.target.closest('.santa-sticker-ghost')) return;
    close();
  });
  $('santaAnother').addEventListener('click', startNew);
  $('santaPostedStory').addEventListener('click', () => { const saved = getSantaLetter(); if (saved) showStory(saved); });

  /* ---------- 4. Posting it: the snowy street ---------- */
  const street = $('santaStreet');
  const sky = $('santaStreetSky'), snowBack = $('santaSnowBack'), snowFront = $('santaSnowFront'), fx = $('santaFx');
  const boxWrap = $('santaBox'), boxImg = boxWrap.querySelector('img');
  const envHolder = $('santaStreetEnvelope'), hint = $('santaStreetHint'), postButton = $('santaPostIt'), doneBox = $('santaStreetDone');
  const slotGlow = $('santaSlotGlow');
  let snowFrame = 0, wind = null, posting = false, posted = false, flakes = [], puffs = [], sparks = [], comet = null, parallax = { x: 0, tx: 0 };
  function sizeCanvases() {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    [snowBack, snowFront, fx].forEach(c => { c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr); c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
    drawSky();
  }
  async function drawSky() {
    const pic = await streetBackdrop();
    const w = sky.clientWidth, h = sky.clientHeight;
    sky.width = Math.round(w / 2);
    sky.height = Math.round(h / 2);
    const o = sky.getContext('2d');
    o.fillStyle = t.midnight;
    o.fillRect(0, 0, sky.width, sky.height);
    if (!pic) return;
    const k = Math.max(sky.width / pic.width, sky.height / pic.height);
    o.drawImage(pic, (sky.width - pic.width * k) / 2, (sky.height - pic.height * k) / 2, pic.width * k, pic.height * k);
  }
  function makeFlakes() {
    const few = reduceMotion ? 0.35 : 1, slow = reduceMotion ? 0.4 : 1;
    const layers = [
      { n: 140, r: [0.6, 1.3], v: [22, 38], a: [0.35, 0.6], drift: 0.5, par: 5, front: false },
      { n: 80, r: [1.3, 2.4], v: [45, 75], a: [0.5, 0.8], drift: 0.8, par: 12, front: false },
      { n: 30, r: [2.6, 4.6], v: [95, 140], a: [0.65, 0.95], drift: 1.2, par: 26, front: true },
    ];
    flakes = [];
    layers.forEach(l => {
      for (let i = 0; i < Math.round(l.n * few); i++) {
        flakes.push({
          l, x: Math.random() * innerWidth, y: Math.random() * innerHeight,
          r: l.r[0] + Math.random() * (l.r[1] - l.r[0]), v: (l.v[0] + Math.random() * (l.v[1] - l.v[0])) * slow,
          a: l.a[0] + Math.random() * (l.a[1] - l.a[0]), ph: Math.random() * Math.PI * 2,
        });
      }
    });
  }
  let lastT = 0;
  function snowTick(now) {
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000);
    lastT = now;
    const time = now / 1000;
    const gust = (reduceMotion ? 8 : 24) + Math.sin(time * 0.31) * (reduceMotion ? 4 : 14);
    parallax.x += (parallax.tx - parallax.x) * 0.06;
    const ob = snowBack.getContext('2d'), of = snowFront.getContext('2d'), ox = fx.getContext('2d');
    ob.clearRect(0, 0, innerWidth, innerHeight);
    of.clearRect(0, 0, innerWidth, innerHeight);
    ox.clearRect(0, 0, innerWidth, innerHeight);
    ob.fillStyle = of.fillStyle = t.cream;
    for (const f of flakes) {
      f.y += f.v * dt;
      f.x += (gust * f.l.drift + Math.sin(f.ph + time * 1.3) * 10 * f.l.drift) * dt;
      if (f.y > innerHeight + 6) { f.y = -6; f.x = Math.random() * innerWidth; }
      if (f.x > innerWidth + 10) f.x = -10;
      const o = f.l.front ? of : ob;
      o.globalAlpha = f.a;
      o.beginPath();
      o.arc(f.x + parallax.x * f.l.par, f.y, f.r, 0, Math.PI * 2);
      o.fill();
    }
    // the puff of snow off the box's cap
    puffs = puffs.filter(p => (p.life -= dt) > 0);
    for (const p of puffs) {
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      of.globalAlpha = Math.min(1, p.life * 1.4) * 0.9;
      of.beginPath();
      of.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      of.fill();
    }
    // golden sparkles, then the shooting star
    sparks = sparks.filter(p => (p.life -= dt) > 0);
    for (const p of sparks) {
      p.x += (p.vx + Math.sin(time * 4 + p.ph) * 12) * dt;
      p.y += p.vy * dt;
      p.vy *= 0.995;
      const a = Math.min(1, p.life / p.max * 2) * (0.6 + 0.4 * Math.sin(time * 18 + p.ph));
      ox.globalAlpha = Math.max(0, a);
      ox.fillStyle = p.hot ? t.cream : t.gold;
      ox.beginPath();
      ox.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ox.fill();
      ox.globalAlpha = Math.max(0, a) * 0.25;
      ox.beginPath();
      ox.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
      ox.fill();
    }
    if (comet) {
      const p = Math.min(1, (now - comet.at) / comet.ms);
      const e = 1 - (1 - p) ** 2;
      const x = comet.x0 + (comet.x1 - comet.x0) * e, y = comet.y0 + (comet.y1 - comet.y0) * e;
      comet.trail.push([x, y]);
      if (comet.trail.length > 26) comet.trail.shift();
      const fade = p < 0.8 ? 1 : (1 - p) / 0.2;
      ox.lineCap = 'round';
      for (let i = 1; i < comet.trail.length; i++) {
        const k = i / comet.trail.length;
        ox.globalAlpha = k * 0.7 * fade;
        ox.strokeStyle = t.gold;
        ox.lineWidth = 1 + k * 3;
        ox.beginPath();
        ox.moveTo(...comet.trail[i - 1]);
        ox.lineTo(...comet.trail[i]);
        ox.stroke();
      }
      ox.globalAlpha = fade;
      ox.fillStyle = t.cream;
      ox.beginPath();
      ox.arc(x, y, 3.2, 0, Math.PI * 2);
      ox.fill();
      ox.globalAlpha = fade * 0.3;
      ox.fillStyle = t.gold;
      ox.beginPath();
      ox.arc(x, y, 12, 0, Math.PI * 2);
      ox.fill();
      if (p >= 1) comet = null;
    }
    ob.globalAlpha = of.globalAlpha = ox.globalAlpha = 1;
    snowFrame = requestAnimationFrame(snowTick);
  }
  const slotPoint = () => {
    const r = boxImg.getBoundingClientRect();
    return { x: r.left + r.width * POSTBOX_SLOT.x / 100, y: r.top + r.height * POSTBOX_SLOT.y / 100, w: r.width * POSTBOX_SLOT.w / 100, box: r };
  };
  let streetEnv = null, rest = { x: 0, y: 0 };
  function placeSlotGlow() {
    const s = slotPoint();
    slotGlow.style.left = `${s.x}px`;
    slotGlow.style.top = `${s.y}px`;
    slotGlow.style.width = `${s.w * 1.5}px`;
  }
  function openStreet() {
    street.hidden = false;
    posting = posted = false;
    doneBox.hidden = true;
    hint.hidden = false;
    postButton.hidden = false;
    envHolder.replaceChildren();
    streetEnv = presentEl('button', 'santa-street__env');
    streetEnv.type = 'button';
    streetEnv.setAttribute('aria-label', 'Your letter. Drag it into the post box’s slot, or press Enter to post it');
    streetEnv.append(envelopeFront(letter));
    envHolder.append(streetEnv);
    sizeCanvases();
    makeFlakes();
    lastT = 0;
    cancelAnimationFrame(snowFrame);
    snowFrame = requestAnimationFrame(snowTick);
    wind = windSound();
    requestAnimationFrame(placeSlotGlow);
    if (!reduceMotion) {
      street.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
      streetEnv.animate([{ translate: '0 60px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 700, delay: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
    }
    streetEnv.focus({ preventScroll: true });
    wireEnvelope();
  }
  function closeStreet(toCard = true) {
    if (street.hidden) return;
    cancelAnimationFrame(snowFrame);
    if (wind) wind.stop();
    wind = null;
    sparks = [];
    puffs = [];
    comet = null;
    street.hidden = true;
    if (!toCard) close();
    else if (posted) close();
    else next.focus({ preventScroll: true });
  }
  function wireEnvelope() {
    const el = streetEnv;
    let d = null;
    el.addEventListener('pointerdown', e => {
      if (posting) return;
      e.preventDefault();
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch { /* fine */ }
      el.classList.add('is-held');
    });
    el.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 4) return;
      d.moved = true;
      el.style.translate = `${dx}px ${dy}px`;
      const s = slotPoint(), r = el.getBoundingClientRect();
      const near = Math.abs(r.left + r.width / 2 - s.x) < s.w && Math.abs(r.top + r.height / 2 - s.y) < s.box.height * 0.14;
      slotGlow.classList.toggle('is-on', near);
    });
    const end = e => {
      if (!d || e.pointerId !== d.id) return;
      const was = d;
      d = null;
      el.classList.remove('is-held');
      slotGlow.classList.remove('is-on');
      if (!was.moved) return;
      el.dataset.dragged = '1';
      const s = slotPoint(), r = el.getBoundingClientRect();
      const near = Math.abs(r.left + r.width / 2 - s.x) < s.w && Math.abs(r.top + r.height / 2 - s.y) < s.box.height * 0.14;
      if (near && e.type !== 'pointercancel') { post(); return; }
      const from = el.style.translate || '0px 0px';
      el.style.translate = '';
      if (!reduceMotion) el.animate([{ translate: from }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', () => {
      if (el.dataset.dragged) { delete el.dataset.dragged; return; }
      post();
    });
  }
  postButton.addEventListener('click', () => post());
  street.addEventListener('pointermove', e => { if (!reduceMotion) parallax.tx = (e.clientX / innerWidth - 0.5) * -1; });
  window.addEventListener('resize', () => { if (!street.hidden) { sizeCanvases(); placeSlotGlow(); } });

  async function post() {
    if (posting || !streetEnv) return;
    posting = true;
    hint.hidden = true;
    postButton.hidden = true;
    const el = streetEnv;
    const s = slotPoint(), r = el.getBoundingClientRect();
    const [tx, ty] = (el.style.translate || '0px 0px').split(' ').map(v => parseFloat(v) || 0);
    const dx = tx + s.x - (r.left + r.width / 2), dy = ty + s.y - (r.top + r.height / 2);
    const k = s.w / r.width;
    if (reduceMotion) {
      postClunk();
      await anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
    } else {
      await anim(el, [{ translate: `${tx}px ${ty}px`, scale: '1', rotate: getComputedStyle(el).rotate }, { translate: `${dx}px ${dy}px`, scale: String(k), rotate: '0deg' }], { duration: 480, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' });
      postClunk();
      anim(el, [{ translate: `${dx}px ${dy}px`, scale: `${k} ${k}`, opacity: 1 }, { translate: `${dx}px ${dy - 4}px`, scale: `${k * 0.94} ${k * 0.04}`, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(0.6, 0, 0.9, 0.6)' });
      boxWrap.animate([
        { rotate: '0deg', translate: '0 0' }, { rotate: '-0.7deg', translate: '-1px 0' }, { rotate: '0.6deg', translate: '1px 0' },
        { rotate: '-0.35deg', translate: '0 0' }, { rotate: '0.15deg' }, { rotate: '0deg' },
      ], { duration: 520, delay: 60, easing: 'ease-out' });
    }
    // a puff of snow off its cap
    const cap = s.box;
    for (let i = 0; i < (reduceMotion ? 12 : 46); i++) {
      puffs.push({
        x: cap.left + cap.width * (0.15 + Math.random() * 0.7), y: cap.top + cap.height * 0.03,
        vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 50, r: 0.8 + Math.random() * 2.2, life: 0.9 + Math.random() * 0.8,
      });
    }
    posted = true;
    drafting = false;
    letter.posted = santaDate();
    setSantaLetter(letter);
    status.textContent = 'Your letter is posted.';
    await wait(reduceMotion ? 300 : 520);
    if (street.hidden) return;
    // golden sparkles rise from the slot into the sky, and one becomes a shooting star
    sparkleChime();
    for (let i = 0; i < (reduceMotion ? 14 : 44); i++) {
      const max = 1.2 + Math.random() * 1.2;
      sparks.push({
        x: s.x + (Math.random() - 0.5) * s.w, y: s.y - 4, vx: (Math.random() - 0.5) * 40, vy: -(110 + Math.random() * 200) * (reduceMotion ? 0.5 : 1),
        r: 0.8 + Math.random() * 1.8, life: max, max, ph: Math.random() * 6, hot: Math.random() < 0.3,
      });
    }
    await wait(reduceMotion ? 600 : 1100);
    if (street.hidden) return;
    if (!reduceMotion) {
      comet = { at: performance.now(), ms: 1400, x0: s.x, y0: Math.max(40, s.box.top - 60), x1: innerWidth + 40, y1: 30, trail: [] };
      if (s.x > innerWidth * 0.6) { comet.x1 = -40; }
      whooshSound();
      await wait(900);
      if (street.hidden) return;
    }
    doneBox.hidden = false;
    if (!reduceMotion) doneBox.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    $('santaStreetStory').focus({ preventScroll: true });
  }
  $('santaStreetClose').addEventListener('click', () => closeStreet(true));
  $('santaStreetHome').addEventListener('click', () => closeStreet(false));
  $('santaStreetStory').addEventListener('click', () => {
    const saved = getSantaLetter() || letter;
    closeStreet(true);
    card.hidden = false;
    showStory(saved);
  });
  document.addEventListener('keydown', e => {
    if (street.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeStreet(true); }
    if (e.key === 'Tab') {                                  // keep the focus in the street
      const items = [...street.querySelectorAll('button')].filter(b => !b.closest('[hidden]') && b.offsetParent);
      if (!items.length) return;
      const i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus({ preventScroll: true });
    }
  });

  /* ---------- The story picture (the same system as the receipt and the poem) ---------- */
  const view = $('santaCanvas'), viewCtx = view.getContext('2d');
  const waitNote = $('santaWait'), zoomOpen = $('santaZoomOpen');
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  let bg = getReceiptBg(), ground = null, blob = null, storyRun = 0, assets = null;
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  const viewK = () => view.width / STORY_W;
  const paint = k => paintSantaStory(ground, assets, bg, k);
  function fit() {
    if (card.hidden || views.story.hidden) return;
    const narrow = window.innerWidth < 900;
    const maxH = narrow ? window.innerHeight - 72 : window.innerHeight * 0.92;
    const cs = getComputedStyle(card);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - padX;
    for (let pass = 0; pass < 2; pass++) {
      const chrome = card.scrollHeight - view.offsetHeight;
      const h = Math.floor(Math.max(200, Math.min(maxH - chrome, maxW * 16 / 9)));
      view.style.height = `${h}px`;
      view.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(view.offsetHeight);
    if (Math.abs(k - viewK()) < 1e-6) return;
    view.width = Math.round(STORY_W * k);
    view.height = Math.round(STORY_H * k);
    if (ground && assets) viewCtx.drawImage(paint(k), 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  async function drawStory(saved, fade) {
    const run = ++storyRun;
    await receiptFontsReady();
    await Promise.all(['38px "Homemade Apple"', '24px "Courier Prime"', 'bold 30px "Courier Prime"'].map(f => document.fonts.load(f).catch(() => {})));
    if (bg === 'shop') await loadRoomImage();
    ground = await storyGround(bg);
    if (!assets) {
      const [l, e, holly, flake] = await Promise.all([
        letterCanvas(saved, 1200), envelopeCanvas(saved, 1100),
        svgImage(flatSVG('sticker-holly', () => stickerSVG('holly', t, [288, 288]))),
        svgImage(flatSVG('sticker-snowflake', () => stickerSVG('snowflake', t, [288, 288]))),
      ]);
      assets = { letter: l, envelope: e, holly, flake };
    }
    if (run !== storyRun) return;
    const picture = paint(1);
    blob = new Promise(resolve => picture.toBlob(resolve, 'image/png'));
    const shown = paint(viewK());
    waitNote.hidden = true;
    zoomOpen.hidden = false;
    if (!fade || reduceMotion) { viewCtx.drawImage(shown, 0, 0); return; }
    const before = copyCanvas(view), start = performance.now();
    const stepFade = now => {
      if (run !== storyRun) return;
      const a = Math.min(1, (now - start) / 250);
      viewCtx.globalAlpha = 1;
      viewCtx.drawImage(before, 0, 0);
      viewCtx.globalAlpha = a;
      viewCtx.drawImage(shown, 0, 0);
      viewCtx.globalAlpha = 1;
      if (a < 1) requestAnimationFrame(stepFade);
    };
    requestAnimationFrame(stepFade);
  }
  let storyLetter = null;
  function showStory(saved) {
    storyLetter = saved;
    assets = null;
    bg = getReceiptBg();
    showBg();
    showView('story');
    tab.setAttribute('aria-expanded', 'true');
    card.classList.add('is-printed');
    waitNote.hidden = false;
    zoomOpen.hidden = true;
    viewCtx.clearRect(0, 0, view.width, view.height);
    ground = null;
    fit();
    card.scrollTop = 0;
    drawStory(saved, false);
    $('santaSaveStory').focus({ preventScroll: true });
  }
  $('santaStoryBack').addEventListener('click', () => {
    storyRun++;
    card.classList.remove('is-printed');
    const saved = getSantaLetter();
    if (saved && saved.posted) showPosted(saved); else { showView('make'); goTo(step); }
  });
  swatches.forEach(s => s.addEventListener('click', () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    setReceiptBg(bg);
    showBg();
    if (!views.story.hidden && storyLetter) drawStory(storyLetter, true);
  }));
  zoomOpen.addEventListener('click', () => { if (ground && assets) storyZoom.open(paint, zoomOpen); });
  $('santaSaveStory').addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = `letter-to-santa-${currentDay}.png`;
    const file = new File([png], name, { type: 'image/png' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        status.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status.textContent = 'Saved for your story.';
  });
}


/* ---------- 10x. Three cards for 2027 (from day 18) ----------
   A paper tab, "draw your cards", opens a red velvet table: shuffle the deck, three cards are
   dealt (the book, the place, the one you'll meet), turn them over in any order. One reading
   a day. Every card front is drawn on a canvas over card-front.webp, so the table and the
   story picture show exactly the same card. */
const TAROT_KEY = 'librairie-de-noel:cards-2027';
const TAROT_BG_KEY = 'librairie-de-noel:cards-bg';          // its own choice: velvet unless changed here
const TAROT_BACK = 'assets/objects/card-back.webp', TAROT_FRONT = 'assets/objects/card-front.webp';
const TAROT_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const TAROT_DECKS = [                                       // [title, meaning, emblem]
  { name: 'the book', cards: [
    ['The slow burn', 'a love story that takes its time', 'candle'],
    ['The locked room', 'a mystery you won’t put down', 'key'],
    ['The old friend', 'a classic you finally fall for', 'quill'],
    ['The doorway', 'a fantasy that swallows whole weekends', 'door'],
    ['The mirror', 'a memoir that sounds like you', 'mirror'],
    ['The storm', 'a book that breaks your heart, kindly', 'rain'],
    ['The small hours', 'a thriller read long past midnight', 'moon'],
    ['The cottage', 'a cozy one, warm as tea', 'teacup'],
    ['The map', 'a journey across the world', 'compass'],
    ['The crown', 'a saga of kings and secrets', 'crown'],
    ['The seed', 'a slim book that changes your mind', 'sprout'],
    ['The star', 'the one you’ll press into everyone’s hands', 'star'],
  ] },
  { name: 'the place', cards: [
    ['The night train', 'somewhere between two cities', 'lantern'],
    ['The bath', 'until the water goes cold', 'bubbles'],
    ['The window seat', 'rain tapping on the glass', 'window'],
    ['The park bench', 'under a tree in early spring', 'leaf'],
    ['The seaside', 'salt on the pages', 'shell'],
    ['The library', 'a quiet corner with a green lamp', 'desklamp'],
    ['The café', 'a coffee you forgot to drink', 'coffee'],
    ['The blanket fort', 'the oldest reading room there is', 'tent'],
    ['The airport', 'a delay you’ll be grateful for', 'plane'],
    ['The bed at 2 a.m.', 'just one more chapter', 'pillow'],
    ['The balcony', 'a summer evening that stays light', 'sun'],
    ['The bookshop floor', 'reading the first page where you shouldn’t sit', 'books'],
  ] },
  { name: 'the one you’ll meet', cards: [
    ['The stranger with a secret', 'someone who arrives at the worst moment', 'eye'],
    ['The loyal friend', 'the one who stays', 'heart'],
    ['The charming villain', 'you’ll hate how much you like them', 'rose'],
    ['The old mentor', 'a voice you’ll carry for years', 'hourglass'],
    ['The rival', 'enemies, until suddenly not', 'swords'],
    ['The ghost', 'gone, but never quite', 'flame'],
    ['The dreamer', 'head in the clouds, heart in the right place', 'cloud'],
    ['The thief', 'steals the plot and your heart', 'mask'],
    ['The lost heir', 'doesn’t know who they are yet', 'ring'],
    ['The witch in the woods', 'wiser than everyone in the village', 'mushroom'],
    ['The cat who knows', 'has seen everything, says nothing', 'cat'],
    ['The one who waits', 'at the end of the story, still there', 'oillamp'],
  ] },
];

// The emblems: line engravings in a 100-unit box. [the outline, the fine hatch lines, solid ink]
const tarotEmblems = (() => {
  const P = (r, a, x = 50, y = 50) => `${(x + r * Math.cos(a * Math.PI / 180)).toFixed(2)} ${(y + r * Math.sin(a * Math.PI / 180)).toFixed(2)}`;
  const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const ellipse = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
  const arc = (x, y, r, a, b) => `M${P(r, a, x, y)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${P(r, b, x, y)}`;
  const rays = (x, y, r1, r2, from, to, n) => Array.from({ length: n }, (_, i) => {
    const a = from + (to - from) * (n > 1 ? i / (n - 1) : 0);
    return `M${P(r1, a, x, y)}L${P(i % 2 ? r1 + (r2 - r1) * 0.55 : r2, a, x, y)}`;
  }).join('');
  const spark = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r * 0.72} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r * 0.72} ${y}Q${x} ${y} ${x} ${y - r}Z`;
  const poly = pts => `M${pts.join('L')}Z`;
  const bubble = (x, y, r) => [circle(x, y, r), r > 6 ? arc(x, y, r * 0.72, 190, 250) + arc(x, y, r * 0.8, 10, 80) + (r > 11 ? arc(x, y, r * 0.64, 20, 70) : '') : ''];
  const bubbles = [[40, 60, 22], [68, 38, 13.5], [68, 74, 9], [36, 24, 9], [85, 58, 5], [56, 16, 5], [17, 36, 4], [83, 19, 3.5], [86, 82, 2.5]].map(b => bubble(...b));
  const book = (x, y, w, h) => `M${x + w} ${y}H${x}C${x - 5} ${y} ${x - 5} ${y + h} ${x} ${y + h}H${x + w}M${x + w - 3} ${y}C${x + w - 6} ${y + h * 0.3} ${x + w - 6} ${y + h * 0.7} ${x + w - 3} ${y + h}`;
  const fan = Array.from({ length: 9 }, (_, i) => -162 + i * 18);              // the shell's ribs
  const starPts = Array.from({ length: 10 }, (_, i) => P(i % 2 ? 15.5 : 36, -90 + i * 36, 50, 52));

  return {
    candle: ['M42 82V45C42 41.5 58 41.5 58 45V82C58 85 42 85 42 82ZM42 47C44 54 46 54 47 49C49 46 51 60 53 53C54 48 57 52 58 47M50 42.5V36M50 37C41 31 45 22 50 12C55 22 59 31 50 37ZM42 78.3A26 6.5 0 1 0 58 78.3M24 85C27 94 73 94 76 85M75.6 82A6.5 6.5 0 1 1 74 88',
      `M53.6 62V81M55.8 58V81M51.4 68V82M30 86C36 89.6 46 90.4 52 90.4M50 34.5C47.5 31 48.5 28 50 24${rays(50, 25, 17, 24, -200, 20, 11)}`],
    key: [`${circle(50, 18, 9)}${circle(37.5, 33, 9)}${circle(62.5, 33, 9)}${circle(50, 18, 4.6)}${circle(37.5, 33, 4.6)}${circle(62.5, 33, 4.6)}M43 43.5H57V47.5H43ZM47 47.5V88C47 91.5 53 91.5 53 88V47.5M53 68H67V75H62V78.5H67V86H53`,
      'M51 50V88M49.4 50V88M57 70V84M59.6 70V84M64.4 70V73M64.4 80.5V84M45 32L50 27.5L55 32', circle(50, 30.5, 1.8)],
    quill: ['M22 92C36 66 56 40 84 10M84 10C60 11 40 27 36.5 48L40.5 47L34.5 58C34 63 34 66 34.6 71M84 10C87 28 80 42 70 49L69.5 45L63 55C55 61 46 65 37.5 66.6M22 92L25 80.5M22 92L30.5 84',
      'M74 21L60 20M68 28L51 28M62 35.5L44 38M56 43L40 47.5M50 51L36 57M44.5 59L35 65M75 20.5L83 22M69 27L80 32M63 34.5L74 41.5M57 42L66 50M51 50L58 56.5M45.5 58L49 62.5M14 95C28 90 40 98 54 94C62 92 70 93 78 95'],
    door: ['M25 88V44C25 25 37 12 50 12C63 12 75 25 75 44V88M32 88V45C32 30 41 20.5 50 20.5C59 20.5 68 30 68 45V88M50 20.5V88M19 88H81L86 94H14ZM32 48H42C45 48 45 51.5 42 51.5H32M68 48H58C55 48 55 51.5 58 51.5H68M32 74H42C45 74 45 77.5 42 77.5H32M68 74H58C55 74 55 77.5 58 77.5H68',
      `M38 27V46M44 22.5V46M38 53V72M44 53V72M38 79V87M44 79V87M56 22.5V46M62 27V46M56 53V72M62 53V72M56 79V87M62 79V87M25 56H32M25 68H32M25 80H32M68 56H75M68 68H75M68 80H75M27 34L33.4 37M73 34L66.6 37M34 21.5L38.6 27M66 21.5L61.4 27M46.5 12.4L47.4 20.6M53.5 12.4L52.6 20.6${circle(46.8, 62, 2)}${circle(53.2, 62, 2)}`],
    mirror: [`${ellipse(50, 37, 23, 27)}${ellipse(50, 37, 18, 22)}M45.5 63.6C47 69 44.5 73 45.5 80C46 86 54 86 54.5 80C55.5 73 53 69 54.5 63.6M44 68.5H56${circle(50, 89.5, 3.4)}M42 11.8C42 5 48 7 50 3.5C52 7 58 5 58 11.8`,
      'M39 44L55 21M42.5 48L60 23M49 50.5L63.5 30M56 50.5L65.5 37M29.5 30L33 31.5M28 38H32M30 47L33.6 45.4M70.5 30L67 31.5M72 38H68M70 47L66.4 45.4M48 72V81M50 72V82M52 72V81'],
    rain: ['M29 52C14 53 12 36 26 34C25 19 45 13 52 25C63 16 79 25 75 38C89 39 87 52 74 52ZM36 45C31 44 30 38 36 37M52 25C56 28 57 31 56 35',
      'M34 48.5H72M44 45H69M54 41.5H65M31 60L26 74M42 60L35 80M53 60L48 74M64 60L57 80M75 60L70 74M30 80L27.5 87M50 80L46 91M66 82L63 90', ''],
    moon: [`M64 10C38 12 21 32 23 54C25 76 45 91 70 86C53 80 41 67 41 48C41 31 50 18 64 10Z${spark(72, 36, 11)}${spark(59, 58, 6.5)}`,
      `M31 38C28 52 32 68 44 79M34.5 33C31 48 34 64 48 77M38 28C34 42 36 60 50 74M28 47C28 58 32 68 38 75${spark(83, 60, 4.5)}${spark(60, 28, 3)}`, circle(72, 58, 0.9) + circle(84, 42, 0.9) + circle(66, 72, 0.9)],
    teacup: ['M23 46C23 66 32 76 47 76C62 76 71 66 71 46M23 46A24 5 0 1 0 71 46A24 5 0 1 0 23 46ZM70.6 50C85 46 87 65 66.5 65.5M70 54C78 52 79 61 68 61.5M36 75V79H58V75M14 80H80C74 88 62 90 47 90C32 90 20 88 14 80Z',
      'M65.5 54C65 62 61.5 68 56 72M62 56C61 63 58.5 67.5 53 72M58.5 57.5C57.5 63 55 68 50 72M30 57C34 61 38 57 42 60M32 64C36 67 39 63 43 66M28 46.6C34 48.6 60 48.6 66 46.6M26 84H68M36 36C30 29 41 25 36 15M47 36C41 28 52 23 47 11M58 36C52 29 63 25 58 15'],
    compass: [`${circle(50, 56, 35)}${circle(50, 56, 29.5)}${circle(50, 11, 5.5)}M46 16.4V21.3M54 16.4V21.3M50 32L54.6 51.4L74 56L54.6 60.6L50 80L45.4 60.6L26 56L45.4 51.4ZM56.6 49.4L63 43L58 52.2M56.6 62.6L63 69L58 59.8M43.4 62.6L37 69L42 59.8M43.4 49.4L37 43L42 52.2`,
      `M50 32V80M26 56H74M51.5 40V54M53 46V55M50 57.5H66M48.5 72V58M47 66V57M50 54.5H34${rays(50, 56, 30.5, 34, 0, 345, 24)}`, circle(50, 56, 1.6)],
    crown: [`M21 73L14 36L33 55L50 24L67 55L86 36L79 73ZM21 73C35 78 65 78 79 73V83C65 88 35 88 21 83Z${circle(13.5, 31.5, 4)}${circle(50, 18.5, 5)}${circle(86.5, 31.5, 4)}M50 48L55 57L50 66L45 57Z`,
      `M25.5 72L21 50M29.5 73L26 55M33.5 74L31.5 60M74.5 72L79 50M70.5 73L74 55M66.5 74L68.5 60M47.5 57H52.5M50 48V66${ellipse(35, 81, 2.6, 2)}${ellipse(50, 82, 3.4, 2.4)}${ellipse(65, 81, 2.6, 2)}${rays(50, 18.5, 9, 14, -160, -20, 7)}`],
    sprout: ['M50 82C51 66 48.5 56 50 40M50 55C36 56 23 45 21 27C38 27 50 38 50 55ZM50 44C49 28 60 15 80 14C81 32 68 45 50 44ZM22 83C32 75 68 75 78 83',
      'M50 55C42 45 32 35 25 30.5M50 44C58 33 68 23 76 18M42 47L40.5 38M36 41L34 33.5M44 50L35 50M38 44L29 43.5M57 35L58 25M63.5 28.5L65 20.5M58.5 33.5L68 35M65 27L74 28.5M16 88H32M40 88H46M56 88H64M70 88H84M50 82C49 90 42 90 38 96M50 82C51 90 58 91 63 96M50 82V97M28 92.5H34M68 92.5H76'],
    star: [`${poly(starPts)}`,
      `${starPts.map(p => `M50 52L${p}`).join('')}${rays(50, 52, 24, 38, -54, 234, 5)}M52 47L55 34M54 46L57 40M59 51L72 46.5M59 48L66 45M55 58L64 71M52.5 60L58.5 69M46 60L36 73M44 57L37 66M42 50L27 44M44 47L35 43`],
    lantern: ['M35 25C35 3 65 3 65 25M39 25C41 17 59 17 61 25M34 25H66V31H34ZM37 31C29 42 29 60 37 70M63 31C71 42 71 60 63 70M33 70H67V76H33ZM28 76H72V84H28ZM50 64C42 58 46 50 50 40C54 50 58 58 50 64ZM50 64V70M45 70V66H55V70',
      `M31.6 44H68.4M31.6 57H68.4M37 80H63M66 38C70 47 70 55 66 64M63.5 36C67 46 67 56 63.5 66M46 9.5H54M50 60C48 57 49 54 50 50${rays(50, 50, 27, 37, -24, 24, 5)}${rays(50, 50, 27, 37, 156, 204, 5)}`],
    bubbles: [bubbles.map(b => b[0]).join(''), bubbles.map(b => b[1]).join('')],
    window: ['M25 12H75V76H25ZM31 18H69V70H31ZM50 18V70M31 43H69M18 76H82V82H18ZM25 95C21 95 21 84 25 84C32 82.4 41 82.4 47 84C50.6 84 50.6 95 47 95C41 96.6 32 96.6 25 95ZM53 95C49.4 95 49.4 84 53 84C59 82.4 68 82.4 75 84C79 84 79 95 75 95C68 96.6 59 96.6 53 95Z',
      'M40 21L36 31M46.5 23L42 34M38 34L35.5 40M59 21L55 31M65.5 24L61 35M57 34L54.5 40M39 46L35 56M46.5 48L42 60M38 60L35.5 66M58 46L54 57M65.5 48L61 60M57 60L54.5 66M26 87C29 88 30 89 31 91M46 87C43 88 42 89 41 91M54 87C57 88 58 89 59 91M74 87C71 88 70 89 69 91'],
    leaf: ['M60 9C80 30 80 56 43 76C17 47 32 20 60 9ZM60 9C56 36 50 58 30 93',
      'M56.6 28L46 21M54.4 38L37 28M51 49L30 39M47 60L30 52M57.4 27L68.5 23.5M55.4 37L71.6 34M52 48L72 46.6M48 59L65 58.6M61 30.4L70 28.4M59 41L71.6 39.4M56 52.6L69.6 52M51 63L60 63'],
    shell: [`M${P(48, fan[0], 50, 78)}${fan.slice(1).map((a, i) => `Q${P(56, a - 9, 50, 78)} ${P(48, a, 50, 78)}`).join('')}L58 80L64 90H36L42 80L${P(48, fan[0], 50, 78)}`,
      `${fan.slice(1, -1).map(a => `M${P(8, a, 50, 78)}L${P(47, a, 50, 78)}`).join('')}${arc(50, 78, 37, -160, -20)}${arc(50, 78, 27, -158, -22)}${arc(50, 78, 17, -156, -24)}M42 84H58M40 87H60`],
    desklamp: [`M17 42C19 24 33 17 50 17C67 17 81 24 83 42ZM22 42V46H78V42M47.5 46V72M52.5 46V72M33 82C33 74 42 72 50 72C58 72 67 74 67 82M28 82H72V89H28Z${circle(50, 13, 3)}`,
      `M76 39C74 30 68 25 60 22M71 39C69.5 32 65 27 58 23.5M66 39C64.5 33 61 28.5 55 25M24 39C25.5 33 29 28.5 34 26M50 48V70M64 46V56${circle(64, 58.4, 1.8)}M34 50L30 60M42 50L40 60M25 50L19 59M75 50L81 59M34 85.5H66M60 77C62 78 63 79.5 63.4 81`],
    coffee: [`${circle(45, 54, 37)}${circle(45, 54, 24)}${circle(45, 54, 20)}M66.4 43.4C73 35.6 82 42 77 50C75 53 72.4 54 69 53.8M67.9 47C72 43 76 45.6 73.4 49C72.4 50.4 70.8 50.8 69 50.6M45 68C32 58.5 32 47.5 39 46.4C42.6 46 45 49 45 51C45 49 47.4 46 51 46.4C58 47.5 58 58.5 45 68Z`,
      `${arc(45, 54, 33, 20, 130)}${arc(45, 54, 30, 30, 118)}${arc(45, 54, 27, 40, 106)}${arc(45, 54, 33, 190, 250)}${arc(45, 54, 17.6, 200, 262)}M45 64C38 58.5 37.6 52.5 40 51.6M45 60C42 57.6 41.4 55.4 42.6 55`],
    tent: ['M50 24L13 82H87ZM50 24V9L66 14L50 19M50 36C47 56 41 72 33 82M50 36C53 56 59 72 67 82M50 77C46 73 42 73 38.6 74.6V84C42 82.4 46 82.4 50 86C54 82.4 58 82.4 61.4 84V74.6C58 73 54 73 50 77ZM50 77V86',
      `M46 38L24 78M44.6 48L30 80M42 60L33.6 77M54 38L76 78M55.4 48L70 80M58 60L66.4 77M8 86H34M66 86H92M41.6 77.4L47 79M41.6 80L47 81.6M58.4 77.4L53 79M58.4 80L53 81.6${spark(22, 34, 5)}${spark(80, 32, 6)}${spark(30, 18, 3.4)}`, circle(50, 24, 1.4)],
    plane: ['M10 48L90 14L62 76L42 58ZM90 14L42 58L44 82L53.4 67.8M90 14L53.4 67.8',
      'M80 19.6L24 47.6M74 24.6L31 50.6M82 27L58.6 69M79 36L61 72M44 76L48 63M8 92C16 84 24 96 32 88C37 83 36 78 42 86M58 86C64 92 72 92 78 86M20 30C24 27 28 27 31 30M66 8C69 6 72 6 74 8'],
    pillow: [`M18 60C11 53 16 47 24 52C40 47 60 47 76 52C84 47 89 53 82 60C86 68 86 76 82 83C89 91 84 97 76 91C60 96 40 96 24 91C16 97 11 91 18 83C14 76 14 68 18 60ZM56 6C39 8 32 21 36 32C40 43 54 46 64 38C52 38 46 31 46 22C46 14 50 9 56 6Z${spark(72, 20, 8)}`,
      `M24 58C30 60 33 63 34 67M23 62C27 63 29.6 65.4 30 69M76 58C70 60 67 63 66 67M77 62C73 63 70.4 65.4 70 69M25 86C30 84 33 81 34 77M75 86C70 84 67 81 66 77M41 73C46 78 54 78 59 73M44 69C48 72 52 72 56 69M38.6 20C36.6 27 39 34 46 38M42 15C39 23 41 31 49 37${spark(22, 30, 5.5)}${spark(82, 38, 3.4)}`],
    sun: [`${circle(50, 50, 18)}${Array.from({ length: 8 }, (_, i) => `M${P(21, i * 45 - 8)}L${P(41, i * 45)}L${P(21, i * 45 + 8)}`).join('')}${Array.from({ length: 8 }, (_, i) => `M${P(22, i * 45 + 22.5)}Q${P(29, i * 45 + 14)} ${P(33, i * 45 + 22.5)}T${P(43, i * 45 + 22.5)}`).join('')}M40.6 48C42.6 50.4 45.6 50.4 47 48M53 48C54.4 50.4 57.4 50.4 59.4 48M43 57C46 61.4 54 61.4 57 57`,
      `${Array.from({ length: 8 }, (_, i) => `M${P(21.5, i * 45)}L${P(37, i * 45)}M${P(21.5, i * 45 + 4)}L${P(31, i * 45 + 2.4)}`).join('')}M40 44.6C42 43 45 43 47 44.4M53 44.4C55 43 58 43 60 44.6M50 48L48.6 54H51M62.6 55C61 60 57.6 63 53.6 64.6M64.6 53C63.6 58 61 61.6 58 63.8`],
    books: [`${book(20, 72, 62, 16)}${book(26, 58, 50, 14)}${book(17, 43, 56, 15)}M52 43C46 36 36 34 28 36V20C36 18 46 20 52 27C58 20 68 18 76 20V36C68 34 58 36 52 43ZM52 27V43M12 88H90`,
      'M27 72V88M30 72V88M69 72V88M34 58V72M66 58V72M24 43V58M27 43V58M61 43V58M44 80H58M44 65H56M36 50.5H50M33 24.6C38 24 43 25.6 47.6 29M33 28.6C38 28 43 29.6 47.6 33M33 32.4C38 31.8 43 33.4 47.6 36.8M71 24.6C66 24 61 25.6 56.4 29M71 28.6C66 28 61 29.6 56.4 33M71 32.4C66 31.8 61 33.4 56.4 36.8'],
    eye: [`M8 52C26 26 74 26 92 52C74 76 26 76 8 52ZM12 44C30 18 70 18 88 44${circle(50, 51, 16)}${circle(50, 51, 7)}`,
      `${rays(50, 51, 8.6, 15, 0, 337.5, 16)}${rays(50, 56, 38, 50, -146, -34, 11)}${rays(50, 46, 29, 37, 48, 132, 7)}M16 53C20 49 25 45.6 30 43.6M17 55C22 60 27 63 33 65M84 53C80 49 75 45.6 70 43.6M83 55C78 60 73 63 67 65`, `${circle(50, 51, 4.6)}`],
    heart: ['M50 88C18 66 10 47 17 33C25 19 44 21 50 37C56 21 75 19 83 33C90 47 82 66 50 88ZM50 80C25 62 18 47 23 37C29 27 43 30 50 47',
      `M78 40C80 50 74 60 63 70M74 38C76 48 70 58 58 69M70 36.6C72 46 66 56 54 67M66 36.6C67 45 62 53 53 62M61 38.6C62 44 58 50 53 55M27 44C27 48 29 52 32 56${rays(50, 37, 17, 29, -112, -68, 5)}`],
    rose: ['M50 31C45 27 51 21 56 26C61 33 49 40 42 33C35 23 48 11 60 17C72 25 65 43 50 45C33 46 28 27 38 16M33 24C22 37 34 55 50 54C67 55 78 38 67 23M50 54C53 68 47 80 50 96M51.4 62L58.6 58.6L51 67.6M49 77L41.4 73.6L48.6 82.6M50.6 73C60 61 74 61 81 67C72 78 60 79 50.6 73ZM49 87C40 78 27 77 19 83C27 93 40 94 49 87ZM41 52C38 57 34 59 30 59C32 55 33 52 35 49M59 52C62 57 66 59 70 59C68 55 67 52 65 49',
      'M50.6 73C60 70 70 68 77 67.6M60 70L62 65M66 68.6L69 64.4M61 70L65 74.6M67.6 68.6L71 72M49 87C40 85 30 83 23 83.4M40 85L38 80.6M33 84L30.6 80.6M39 85L35 89.6M36 40C40 46 46 49 52 49.6M39 38.6C42 43 46 45.6 50 46.6M64 34C62.6 40 58 46 52 49.6M68 32C67 40 62 47 55 51M46 21C50 17.6 54 18 57 20'],
    hourglass: ['M27 9H73V16H27ZM27 84H73V91H27ZM35 16C35 38 47.4 43 47.4 50C47.4 57 35 62 35 84M65 16C65 38 52.6 43 52.6 50C52.6 57 65 62 65 84M29.6 16V84M70.4 16V84M38 31C44 34 56 34 62 31M37 82C42 68 58 68 63 82',
      'M40 34.6L60 34.6M42 37.6H58M44.4 40.6H55.6M46.6 43.6H53.4M50 48V70M44 76H56M41.4 79H58.6M47 73H53M32 12.5H68M32 87.5H68M38 20C38 24 38.8 27 40 29.6M61.6 78C61 72 59 67 57 64M28 26H31.4M28 74H31.4M69 26H72M69 74H72'],
    swords: ['S'],                                     // two of the same sword, one passing behind (below)
    flame: ['M50 85C26 80 21 57 36 41C44 32 49 22 45 6C64 18 81 42 76 63C73 77 64 84 50 85ZM50 79C38 74 37 61 46 52C51 47 53 41 51 35C62 45 68 59 63 69C60.6 75 56 78 50 79ZM50 79V94',
      `M71 52C73 62 69 72 62 78M67 47C71 59 68 69 62 75.6M32 54C27 63 29 72 36 78M36 50C31 59 32 68 38 75M55 26C61 33 65 39 67.6 44.6M52 72C48 69 48 63 52 58M56 70C54 66 54.6 62 55.6 58M42 95H58M22 30C16 36 24 40 18 47M82 26C88 32 80 36 86 43${spark(26, 18, 4.4)}${spark(74, 14, 4)}`],
    cloud: [`M27 56C11 57 9 38 24 36C22 19 44 11 53 25C65 14 83 24 78 40C93 41 91 56 77 56ZM37 48C30 47 30 38 38 38C44 38 44 46 39 45M53 25C58 29 59 34 57 39${spark(32, 74, 7)}${spark(51, 86, 8)}${spark(70, 73, 7)}`,
      `M34 52.4H74M50 48.6H70M60 45H69M32 56V66M51 56V77M70 56V65${spark(42, 68, 2.4)}${spark(61, 69, 2.4)}`],
    mask: ['M9 38C24 26 40 31 50 39C60 31 76 26 91 38C94 56 83 72 69 70C58 68 55 57 50 57C45 57 42 68 31 70C17 72 6 56 9 38ZM21 48C28 40 40 43 43 53C35 60 25 58 21 48ZM79 48C72 40 60 43 57 53C65 60 75 58 79 48ZM50 39C46 32 47 26 50 18C53 26 54 32 50 39Z',
      `M42 34C38 29 38 25 40 20C44 25 46 29 47 34M58 34C62 29 62 25 60 20C56 25 54 29 53 34M10 44C1 54 9 64 2 76M12 50C6 60 13 68 8 80M90 44C99 54 91 64 98 76M88 50C94 60 87 68 92 80M16 56C19 61 23 64.6 28 66M20 57C23 61 27 63 32 63.6M84 56C81 61 77 64.6 72 66M80 57C77 61 73 63 68 63.6M16 40C22 36 29 35 36 37M84 40C78 36 71 35 64 37M47 45H53M47.6 48.4H52.4M48.4 51.8H51.6`],
    ring: [`${circle(50, 66, 27)}${circle(50, 66, 21.5)}M35 11H65L75 23L50 42L25 23ZM25 23H75M35 11L41 23L50 42L59 23L65 11M41 23L50 11L59 23M41 40L38 35M59 40L62 35`,
      `${arc(50, 66, 24.2, 15, 100)}${arc(50, 66, 24.2, 175, 235)}M62 25L52 38M66 25L55 36.4M70 25L60 33M61 13L68 21M31 25L44 34.6${rays(50, 23, 31, 41, -164, -128, 3)}${rays(50, 23, 31, 41, -52, -16, 3)}`],
    mushroom: [`M12 49C13 24 34 11 50 11C66 11 87 24 88 49C76 57 24 57 12 49ZM41 55C42 68 40 78 34 87C44 93 56 93 66 87C60 78 58 68 59 55M39.6 64C46 70 54 70 60.4 64${ellipse(36, 30, 6, 5)}${ellipse(60, 25, 5, 4)}${ellipse(71, 42, 5, 4)}${ellipse(25, 44, 3.6, 3)}${ellipse(50, 43, 4.4, 3.6)}M72 78C73 68 88 68 90 78ZM78 78C78 84 78 87 76 90M84 78C84 84 84 87 86 90`,
      'M24 54L40 58M32 55L41.4 61M68 55L58.6 61M76 54L60 58M40 55.4L43 62M50 55.6V67M46 55.6L46.6 66M54 55.6L53.4 66M60 55.4L57 62M55 72C55 80 57 85 60 89M52 72C52 80 53 86 55 90M80 30C83 35 84.6 40 84.6 45M76 27C79 31 81 35 81.6 38M10 91C16 88 22 90 28 91M20 91L17 82M23 91L25 80M26 91L31 84'],
    cat: ['M37 36L34 12L45 22C48 21 52 21 55 22L66 12L63 36C64 45 58 51 50 51C42 51 36 45 37 36ZM42 49C30 60 25 76 30 92H70C75 76 70 60 58 49M69 91C88 94 94 76 84 65C78 59 70 65 75 71C78 74 82 71 80 68M44 92V74M56 92V74M44 92C41 88 37 88 35 92M56 92C59 88 63 88 65 92M41 35C43 31.6 47 32 48.4 35.6C46 38 43 38 41 35ZM59 35C57 31.6 53 32 51.6 35.6C54 38 57 38 59 35ZM48.4 41H51.6L50 43ZM50 43C49.6 45.6 47.6 46.4 46 45.4M50 43C50.4 45.6 52.4 46.4 54 45.4',
      'M41 41L25 38M41 43L26 45M59 41L75 38M59 43L74 45M37.6 18L42 24.4M62.4 18L58 24.4M47 24V28.6M50 23.4V29M53 24V28.6M34 66C32 73 32 80 33 87M37 63C35 71 35 80 36 86M66 66C68 73 68 80 67 87M63 63C65 71 65 80 64 86M45 57L48 61M50 57V62M55 57L52 61M84 72C88 77 86 84 80 86.6', 'M44.6 32.6V37M55.4 32.6V37'],
    oillamp: ['M42 48C31 40 39 28 43 21V7H57V21C61 28 69 40 58 48ZM39 48H61V54H39ZM29 64C29 54 71 54 71 64C71 74 59 75 55 79H45C41 75 29 74 29 64ZM45 79C46 86 34 85 32 92H68C66 85 54 86 55 79M50 46C43.6 41 47 35 50 27C53 35 56.4 41 50 46Z',
      `M61 51H67${circle(69.4, 51, 2.2)}M30 65C38 69 62 69 70 65M62 59.6C66 62 66 67 60 70M58 58.6C61.6 62 61 67 56 71M50 43C48.6 40.6 49 38 50 35M43 12H57M45 51H55M38 88.6H62M59 27C62 32 62.6 37 60 42${rays(50, 34, 24, 33, -34, 34, 5)}${rays(50, 34, 24, 33, 146, 214, 5)}`],
  };
})();
function tarotEmblemSVG(name, ink, px) {
  const fine = d => (d ? `<path d="${d}" stroke-width="0.85" opacity="0.8"/>` : '');
  let body;
  if (name === 'swords') {
    const sword = '<path d="M46.4 60V13L50 4L53.6 13V60ZM36 58C39 65 61 65 64 58C61 60.6 39 60.6 36 58ZM47.6 63.6V79M52.4 63.6V79M46.4 79H53.6"/><circle cx="50" cy="83" r="3.8"/><path d="M50 12V58M47.6 67L52.4 65M47.6 70.4L52.4 68.4M47.6 73.8L52.4 71.8M47.6 77.2L52.4 75.2M52 20V56" stroke-width="0.85" opacity="0.8"/>';
    // the sword behind stops at the blade in front of it
    body = `<mask id="m"><rect width="100" height="100" fill="#fff"/><path d="M45.4 0H54.6V60H45.4Z" fill="#000" transform="rotate(42 50 48)"/></mask>
      <g mask="url(#m)"><g transform="rotate(-42 50 48)">${sword}</g></g><g transform="rotate(42 50 48)">${sword}</g>`;
    body = `<g transform="translate(-15 -11) scale(1.3)" stroke-width="1.23">${body}</g>`;
  } else {
    const [line, hatch, solid] = tarotEmblems[name];
    body = `<path d="${line}"/>${fine(hatch)}${solid ? `<path d="${solid}" fill="${ink}"/>` : ''}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 100 100" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

// One card front, drawn `width` px wide (all the places are % of the card)
const tarotImages = {};
function tarotImage(src) {
  if (!tarotImages[src]) {
    tarotImages[src] = new Promise(resolve => {
      const img = new Image();
      img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => resolve(img));
      img.onerror = () => { delete tarotImages[src]; resolve(null); };
      img.src = src;
    });
  }
  return tarotImages[src];
}
async function tarotFontsReady() {
  await receiptFontsReady();
  await Promise.all(['40px Gloock', 'italic 40px "Instrument Serif"', '24px "Courier Prime"'].map(f => document.fonts.load(f, 'Aé’').catch(() => {})));
}
async function tarotFront(deck, index, width) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const [title, meaning, emblem] = TAROT_DECKS[deck].cards[index];
  const [paper, art] = await Promise.all([
    tarotImage(TAROT_FRONT), svgImage(flatSVG(`tarot-${emblem}`, () => tarotEmblemSVG(emblem, token('--tarot-gold'), 700))), tarotFontsReady(),
  ]);
  const W = Math.round(width), H = Math.round(width * 1.5);
  const c = sizedCanvas(W, H);
  const o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  if (paper) o.drawImage(paper, 0, 0, W, H);
  else { o.fillStyle = token('--paper'); o.fillRect(0, 0, W, H); }
  if (art) { const s = W * 0.42; o.drawImage(art, W / 2 - s / 2, H * 0.4 - s / 2, s, s); }

  o.textAlign = 'center';
  o.textBaseline = 'alphabetic';
  const wide = text => o.measureText(text).width;
  // lines centred on y by the height of their capitals (or of the x-height letters)
  const middle = (lines, y, lineH, sample) => {
    const m = o.measureText(sample);
    const top = y - (lines.length - 1) * lineH / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    lines.forEach((line, i) => o.fillText(line, W / 2, top + i * lineH));
  };
  // the most even way to break a text in two
  const halves = text => {
    const words = text.split(' ');
    let best = [text], score = Infinity;
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const w = Math.max(...pair.map(wide));
      if (w < score) { score = w; best = pair; }
    }
    return best;
  };
  // one line if it fits at a good size, else two, as large as they go
  const fit = (text, font, [most, single, least], maxW) => {
    for (let s = most; s >= single; s -= 0.001) { o.font = font(s * W); if (wide(text) <= maxW) return { size: s * W, lines: [text] }; }
    for (let s = most; ; s -= 0.001) {
      o.font = font(s * W);
      const lines = halves(text);
      if (s <= least || Math.max(...lines.map(wide)) <= maxW) return { size: s * W, lines };
    }
  };

  // the numeral, inside its circle
  o.fillStyle = token('--tarot-numeral');
  let n = 0.07;
  o.font = `${n * W}px Gloock`;
  while (n > 0.03 && wide(TAROT_NUMERALS[index]) > W * 0.112) { n -= 0.001; o.font = `${n * W}px Gloock`; }
  middle([TAROT_NUMERALS[index]], H * 0.103, 0, 'X');

  o.fillStyle = token('--tarot-ink');
  const t = fit(title.toUpperCase(), s => `${s}px Gloock`, [0.082, 0.068, 0.05], W * 0.64);
  middle(t.lines, H * 0.64, t.size * 1.12, 'H');

  o.fillStyle = token('--tarot-ink-soft');
  const m = fit(meaning, s => `italic ${s}px "Instrument Serif"`, [0.062, 0.058, 0.045], W * 0.62);
  middle(m.lines, H * 0.77, m.size * 1.12, 'x');

  // the deck's name on the banner, tracked
  o.fillStyle = token('--tarot-numeral');
  o.textAlign = 'left';
  const name = [...TAROT_DECKS[deck].name.toUpperCase()];
  let b = 0.032;
  const nameW = s => { o.font = `${s * W}px "Courier Prime"`; return name.reduce((sum, ch) => sum + wide(ch) + s * W * 0.14, -s * W * 0.14); };
  while (b > 0.02 && nameW(b) > W * 0.34) b -= 0.0005;
  let x = W / 2 - nameW(b) / 2;
  const base = H * 0.913 + o.measureText('H').actualBoundingBoxAscent / 2;
  name.forEach(ch => { o.fillText(ch, x, base); x += wide(ch) + b * W * 0.14; });
  return c;
}

/* --- The velvet: a tile of short fibres, for the table (CSS) and the story --- */
let velvetTile = null;
function tarotVelvetTile() {
  if (velvetTile) return velvetTile;
  const S = 256, c = sizedCanvas(S, S), o = c.getContext('2d');
  const r = seededRandom(2027);
  for (let i = 0; i < 9000; i++) {
    const x = r() * S, y = r() * S, len = 1.5 + r() * 3.5, lean = (r() - 0.5) * 1.6;
    o.strokeStyle = r() < 0.5 ? `rgb(255 170 170 / ${0.02 + r() * 0.07})` : `rgb(12 0 4 / ${0.05 + r() * 0.16})`;
    o.lineWidth = 0.7;
    o.beginPath();
    for (const [dx, dy] of [[0, 0], [0, -S]]) { o.moveTo(x + dx, y + dy); o.lineTo(x + dx + lean, y + dy + len); }   // wraps at the bottom
    o.stroke();
  }
  velvetTile = c;
  return c;
}
// The same table as a picture: the light from the top left, the fibres, the candle, dark edges
function paintVelvet(c, w, h) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  c.fillStyle = token('--tarot-velvet');
  c.fillRect(0, 0, w, h);
  const glow = (x, y, rad, col, a, end = 0) => {
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, rgbaFromHex(col, a));
    g.addColorStop(1, rgbaFromHex(col, end));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  };
  glow(w * 0.2, h * 0.12, h * 0.62, token('--tarot-velvet-light'), 0.72);
  glow(w, h, h * 0.34, token('--tarot-candle'), 0.2);
  c.fillStyle = c.createPattern(tarotVelvetTile(), 'repeat');
  c.fillRect(0, 0, w, h);
  const v = c.createRadialGradient(w * 0.46, h * 0.44, h * 0.24, w / 2, h / 2, h * 0.66);
  v.addColorStop(0, rgbaFromHex(token('--tarot-velvet-dark'), 0));
  v.addColorStop(1, rgbaFromHex(token('--tarot-velvet-dark'), 0.86));
  c.fillStyle = v;
  c.fillRect(0, 0, w, h);
}

function tarotSentence([a, b, c]) {
  const low = (deck, i) => TAROT_DECKS[deck].cards[i][0].toLowerCase();
  return `In 2027, ${low(0, a)} finds you in ${low(1, b)}, and you meet ${low(2, c)}.`;
}

/* --- The story picture: the three cards in a gentle fan --- */
function paintTarotStory(ground, fronts, sentence, bg, k = 1) {
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const light = bg === 'cream';
  const c = sizedCanvas(Math.round(STORY_W * k), Math.round(STORY_H * k));
  const o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ground, 0, 0, c.width, c.height);
  o.scale(k, k);
  const place = (img, cx, cy, w, deg) => {
    const h = w * 1.5;
    o.save();
    o.translate(cx, cy);
    o.rotate(deg * Math.PI / 180);
    // cut to the card's rounded corners first, so the shadow follows them
    const cut = sizedCanvas(w * k, h * k), p = cut.getContext('2d');
    p.imageSmoothingQuality = 'high';
    p.beginPath();
    p.roundRect(0, 0, cut.width, cut.height, cut.width * 0.025);
    p.clip();
    p.drawImage(img, 0, 0, cut.width, cut.height);
    // one wide shadow on the cloth, one tight at the edge
    [[60, 34, 0.5], [10, 5, 0.42]].forEach(([blur, y, a]) => {
      o.shadowColor = `rgb(10 2 5 / ${light ? a * 0.6 : a})`;
      o.shadowBlur = blur * k;
      o.shadowOffsetY = y * k;
      o.drawImage(cut, -w / 2, -h / 2, w, h);
    });
    o.restore();
  };
  // wide enough apart that the middle card covers only the others' frames, never their words
  place(fronts[0], 229, 806, 334, -6);
  place(fronts[2], 851, 806, 334, 6);
  place(fronts[1], 540, 782, 368, 0);

  const text = token(light ? '--ink' : '--cream');
  const tracked = (str, size, y, tr) => {
    o.font = `${size}px "Courier Prime"`;
    o.fillStyle = text;
    o.textAlign = 'left';
    o.textBaseline = 'alphabetic';
    const w = [...str].reduce((sum, ch) => sum + o.measureText(ch).width + tr, -tr);
    let x = STORY_W / 2 - w / 2;
    [...str].forEach(ch => { o.fillText(ch, x, y); x += o.measureText(ch).width + tr; });
  };
  tracked('MY 2027 READING SPREAD · LIBRAIRIE DE NOËL', 24, 300, 5);

  // the sentence: the fewest lines, as even as they go
  o.fillStyle = text;
  o.textAlign = 'center';
  o.font = 'italic 60px "Instrument Serif"';
  const words = sentence.split(' ');
  const wrap = max => {
    const lines = [''];
    words.forEach(w => {
      const next = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
      if (o.measureText(next).width > max && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = next;
    });
    return lines;
  };
  let max = 860;
  const least = wrap(max).length;
  while (max > 300 && wrap(max - 10).length === least && wrap(max - 10).every(l => o.measureText(l).width <= max)) max -= 10;
  const lines = wrap(max), lineH = 72;
  lines.forEach((line, i) => o.fillText(line, STORY_W / 2, 1316 - (lines.length - 1) * lineH / 2 + i * lineH));

  o.font = '30px "Courier Prime"';
  o.fillText('draw yours → librairiedenoel.netlify.app', STORY_W / 2, 1600);
  o.globalAlpha = 0.65;
  tracked('DESIGNED BY @EIRINIDESIGNS', 16, 1644, 3);
  o.globalAlpha = 1;
  return c;
}

/* --- Sounds: cards on cloth --- */
const cardTick = (peak = 0.12, delay = 0) => presentNoise(0.022, x => (1 - x) ** 3, 'bandpass', 2300 + Math.random() * 900, 1.1, peak, delay);
const cardSlide = (delay = 0) => { presentNoise(0.2, x => Math.sin(Math.PI * x) * (1 - x * 0.6), 'bandpass', 2600, 0.8, 0.09, delay); presentThump(0.05, 130, 60, delay + 0.15); };
const cardTurn = () => { presentNoise(0.16, x => Math.sin(Math.PI * x), 'bandpass', 1900, 0.9, 0.08); cardTick(0.1, 0.5); };
function cardChime(step) {                                  // each card a little higher than the last
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx, root = [784, 880, 1047][step] || 784;
  [1, 1.5, 2, 3].forEach((n, i) => {
    const t = ctx.currentTime + 0.02 + i * 0.07;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = root * n;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.045 / (i + 1), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 1.6);
  });
}

// Today's reading: {when, cards: [book, place, person], open: [true, …]}, or null.
// "when" holds the date and the shop's day, so a ?day= preview gets its own
const tarotToday = currentDay => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}/${currentDay}`; };
let tarotKept = null;                                       // private mode: it lasts this visit
function getReading(currentDay) {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(TAROT_KEY) || 'null'); } catch { /* private mode, or not ours */ }
  d = d || tarotKept;
  if (!d || d.when !== tarotToday(currentDay) || !Array.isArray(d.cards) || d.cards.length !== 3) return null;
  if (!d.cards.every(i => Number.isInteger(i) && i >= 0 && i < 12)) return null;
  return { when: d.when, cards: d.cards, open: [0, 1, 2].map(i => !!(d.open && d.open[i])) };
}
function setReading(reading) {
  tarotKept = reading;
  try { localStorage.setItem(TAROT_KEY, JSON.stringify(reading)); } catch { /* private mode */ }
}

function setupTarot(currentDay) {
  const $ = id => document.getElementById(id);
  const table = $('tarot'), tab = $('cardsTab');
  if (!table || currentDay < 18) return;
  tab.hidden = false;
  {
    // the same one-time cue as the other tabs, once the note is folded away
    const noteTab = $('noteTab');
    const cue = () => { if (!reduceMotion) tab.classList.add('is-cued'); };
    requestAnimationFrame(() => {
      if (!noteTab.hidden) return cue();
      const watch = new MutationObserver(() => { if (!noteTab.hidden) { watch.disconnect(); cue(); } });
      watch.observe(noteTab, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
  const row = $('tarotRow'), deckButton = $('tarotDeck'), hint = $('tarotHint'), spoken = $('tarotSpoken');
  const result = $('tarotResult'), line = $('tarotLine'), status = $('tarotStatus');
  const large = $('tarotLarge'), card = $('tarotCard');
  const cards = [...table.querySelectorAll('.tarot__card')];
  const ghosts = $('tarotGhosts');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  let reading = null, busy = false, run = 0, from = null;
  const allOpen = () => reading && reading.open.every(Boolean);
  const nameOf = i => { const [title, meaning] = TAROT_DECKS[i].cards[reading.cards[i]]; return `${TAROT_DECKS[i].name}: ${title}, ${meaning}`; };

  // the rest of the deck, under the three: only seen while it is shuffled
  for (let i = 0; i < 8; i++) ghosts.append(presentEl('span', 'tarot__ghost'));
  table.style.setProperty('--velvet-tile', `url(${tarotVelvetTile().toDataURL()})`);

  // The pictures are only fetched when they are about to be needed
  let ready = null;
  function preload() {
    if (!ready) {
      ready = Promise.all([tarotImage(TAROT_BACK), tarotImage(TAROT_FRONT), tarotFontsReady()]);
      table.style.setProperty('--card-back', `url("${TAROT_BACK}")`);
    }
    return ready;
  }
  ['pointerenter', 'focus', 'pointerdown'].forEach(type => tab.addEventListener(type, preload, { once: true }));

  // The fronts, drawn at twice the screen's own pixels: they are shown tilted
  let frontW = 0;
  async function drawFronts() {
    if (!reading) return;
    const w = Math.min(1000, Math.round(cards[0].offsetWidth * 2 * Math.min(2, window.devicePixelRatio || 1)));
    if (!w || w === frontW) return;
    frontW = w;
    const mine = reading;
    const fronts = await Promise.all(mine.cards.map((index, deck) => tarotFront(deck, index, w)));
    if (mine !== reading || w !== frontW) return;
    fronts.forEach((c, i) => {
      c.setAttribute('aria-hidden', 'true');
      cards[i].querySelector('.tarot__front').replaceChildren(c, presentEl('span', 'tarot__shine'));
    });
  }
  window.addEventListener('resize', () => { if (!table.hidden) requestAnimationFrame(drawFronts); });

  function label(i) {
    cards[i].setAttribute('aria-label', reading && reading.open[i] ? `${nameOf(i)}. See it large` : `${TAROT_DECKS[i].name}: a card, face down. Turn it over`);
  }
  function setState(state) {
    table.dataset.state = state;                             // stack → dealt → done
    const stack = state === 'stack';
    deckButton.hidden = !stack;
    cards.forEach((c, i) => {
      c.disabled = stack;
      c.classList.toggle('is-open', !stack && reading.open[i]);
      label(i);
    });
    hint.hidden = state !== 'dealt';
    result.hidden = state !== 'done';
    if (state === 'done') line.textContent = tarotSentence(reading.cards);
  }

  // --- Shuffle: the deck splits in two, the halves riffle into each other, and square up ---
  async function shuffle() {
    if (busy || table.dataset.state !== 'stack') return;
    busy = true;
    const mine = ++run;
    reading = { when: tarotToday(currentDay), cards: [0, 1, 2].map(() => Math.floor(Math.random() * 12)), open: [false, false, false] };
    frontW = 0;
    const drawn = drawFronts();
    if (!reduceMotion) {
      deckButton.classList.add('is-busy');
      const deck = [...ghosts.children, cards[0], cards[2], cards[1]];      // from the bottom up
      const w = cards[1].offsetWidth * parseFloat(getComputedStyle(cards[1]).scale || 1);
      cardSlide();
      const ms = 1250;
      const moves = deck.map((el, i) => {
        const side = i % 2 ? 1 : -1, rest = getComputedStyle(el);
        const home = el.classList.contains('tarot__card') ? [parseFloat(rest.translate) || 0, parseFloat(rest.rotate) || 0] : [0, 0];
        if (el.classList.contains('tarot__card')) home[0] = -(+el.dataset.n) * slotStep();
        const own = el.classList.contains('tarot__card') ? 1 : 1 / (parseFloat(getComputedStyle(ghosts).scale) || 1);   // the ghosts' box is scaled as a whole
        const at = (x, y, r) => ({ translate: `${home[0] + x * own}px ${y * own}px`, rotate: `${r}deg` });
        const back = 0.36 + i * 0.042;
        el.style.zIndex = i + 1;
        return el.animate([
          { ...at(0, 0, home[1]), offset: 0, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' },
          { ...at(side * w * 0.56, -i * 1.4, side * 7), offset: 0.26 },
          { ...at(side * w * 0.56, -i * 1.4, side * 7), offset: back - 0.02, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' },
          { ...at(side * w * 0.05, -4 - i * 0.6, side * 2.4), offset: Math.min(0.9, back + 0.1) },
          { ...at(side * w * 0.035, -2, side * 1.6), offset: 0.91, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' },
          { ...at(0, 0, home[1]), offset: 1 },
        ], { duration: ms });
      });
      deck.forEach((el, i) => cardTick(0.1 + Math.random() * 0.05, (0.4 + i * 0.042) * ms / 1000));
      presentThump(0.07, 150, 60, 1.16);
      await Promise.all(moves.map(m => m.finished.catch(() => {})));
      if (mine !== run) return;
      await wait(160);
    }
    await drawn;
    if (mine !== run) return;
    await deal(mine);
  }
  const slotStep = () => cards[1].closest('.tarot__slot').offsetLeft - cards[0].closest('.tarot__slot').offsetLeft;

  // --- Deal: from the deck to the three places ---
  async function deal(mine) {
    setReading(reading);                                     // today's cards are drawn
    const before = cards.map(c => ({ x: -(+c.dataset.n) * slotStep(), scale: getComputedStyle(c).scale, rotate: getComputedStyle(c).rotate }));
    deckButton.classList.remove('is-busy');
    setState('dealt');
    status.textContent = 'Three cards are on the table, face down. Turn them over in any order.';
    if (!reduceMotion) {
      const moves = [0, 1, 2].map((i, n) => {
        const c = cards[i], end = getComputedStyle(c), b = before[i];
        c.style.zIndex = String(4 - n);
        cardSlide(0.05 + n * 0.19);
        return c.animate([
          { translate: `${b.x}px 0px`, rotate: b.rotate, scale: b.scale },
          { translate: `${b.x * 0.45}px -26px`, rotate: `${(+c.dataset.n) * 9}deg`, scale: '1.06', offset: 0.5 },
          { translate: end.translate === 'none' ? '0px 0px' : end.translate, rotate: end.rotate, scale: '1' },
        ], { duration: 560, delay: n * 190, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
      });
      [...row.querySelectorAll('.tarot__label'), hint].forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 640, fill: 'backwards' }));
      await Promise.all(moves.map(m => m.finished.catch(() => {})));
      if (mine !== run) return;
    }
    cards.forEach(c => { c.style.zIndex = ''; });
    busy = false;
    if (!row.contains(document.activeElement)) cards[0].focus({ preventScroll: true });
  }

  // --- Turn a card over ---
  async function turn(i) {
    if (!reading || table.dataset.state === 'stack') return;  // (a card can be turned while the others still land)
    if (reading.open[i]) { openLarge(i); return; }
    const mine = run;
    reading.open[i] = true;
    setReading(reading);
    const step = reading.open.filter(Boolean).length - 1;
    const c = cards[i];
    c.classList.add('is-open');
    label(i);
    status.textContent = `${nameOf(i)}.`;
    cardTurn();
    if (!reduceMotion) {
      c.querySelector('.tarot__lift').animate([{ translate: '0 0', scale: '1' }, { translate: '0 -14px', scale: '1.05', offset: 0.45 }, { translate: '0 0', scale: '1' }], { duration: 700, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
      const shine = c.querySelector('.tarot__shine');
      if (shine) shine.animate([{ translate: '-130% 0', opacity: 1 }, { translate: '130% 0', opacity: 1 }], { duration: 900, delay: 480, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' });
    }
    setTimeout(() => cardChime(step), reduceMotion ? 100 : 560);
    if (!allOpen()) return;
    await wait(reduceMotion ? 300 : 1300);
    if (mine !== run || table.hidden || !allOpen()) return;
    const held = document.activeElement;
    setState('done');
    spoken.hidden = true;
    status.textContent = line.textContent;
    if (!reduceMotion) {
      line.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      $('tarotActions').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 700, fill: 'backwards' });
    }
    if (held && held !== document.body && large.hidden) $('tarotStory').focus({ preventScroll: true });
  }
  cards.forEach((c, i) => c.addEventListener('click', () => turn(i)));
  deckButton.addEventListener('click', shuffle);

  // --- A turned card, large (its small line is hard to read on a phone) ---
  let largeFrom = null;
  async function openLarge(i) {
    largeFrom = cards[i];
    const w = Math.min(innerWidth * 0.82, (innerHeight - 120) / 1.5, 480);
    const c = await tarotFront(i, reading.cards[i], w * Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)));
    c.style.width = `${Math.round(w)}px`;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', nameOf(i));
    large.querySelector('.tarot__large-card').replaceChildren(c);
    large.hidden = false;
    if (!reduceMotion) c.animate([{ scale: '0.86', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    cardSlide();
    $('tarotLargeClose').focus({ preventScroll: true });
  }
  function closeLarge() {
    if (large.hidden) return false;
    large.hidden = true;
    if (largeFrom) largeFrom.focus({ preventScroll: true });
    return true;
  }
  large.addEventListener('click', closeLarge);

  // --- The table ---
  async function open() {
    if (!table.hidden) return;
    if (!table.contains(document.activeElement) && !card.contains(document.activeElement)) from = document.activeElement;
    const mine = ++run;
    busy = false;
    await preload();
    if (mine !== run) return;
    reading = getReading(currentDay);
    cards.forEach(c => { c.style.zIndex = ''; });
    deckButton.classList.remove('is-busy');
    table.hidden = false;
    tab.setAttribute('aria-expanded', 'true');
    frontW = 0;
    spoken.hidden = !allOpen();
    if (!reading) {
      setState('stack');
      if (reduceMotion) { shuffle(); return; }              // no shuffle: the cards are already dealt
      deckButton.focus({ preventScroll: true });
      return;
    }
    table.classList.add('is-still');                         // already open: nothing turns again
    setState(allOpen() ? 'done' : 'dealt');
    await drawFronts();
    requestAnimationFrame(() => table.classList.remove('is-still'));
    if (mine !== run) return;
    (allOpen() ? $('tarotStory') : cards[reading.open.indexOf(false)]).focus({ preventScroll: true });
  }
  function close() {
    if (table.hidden) return;
    run++;
    busy = false;
    large.hidden = true;
    [...cards, ...ghosts.children].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    table.hidden = true;
    tab.setAttribute('aria-expanded', 'false');
    (from && from.isConnected && from.offsetParent ? from : tab).focus({ preventScroll: true });
  }
  tab.addEventListener('click', open);
  $('tarotClose').addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (table.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); if (!closeLarge()) close(); }
    if (e.key === 'Tab') {                                   // the focus stays at the table
      e.preventDefault();
      const scope = large.hidden ? table : large;
      const items = [...scope.querySelectorAll('button')].filter(b => !b.disabled && !b.closest('[hidden]'));
      const i = items.indexOf(document.activeElement);
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus({ preventScroll: true });
    }
  });

  // --- Copy ---
  const copyButton = $('tarotCopy');
  let copied = 0;
  copyButton.addEventListener('click', () => {
    const title = i => TAROT_DECKS[i].cards[reading.cards[i]][0].toLowerCase();
    const text = `my 2027 reading spread 🔮\nthe book: ${title(0)} · the place: ${title(1)} · who I'll meet: ${title(2)}\nlibrairiedenoel.netlify.app`;
    const done = () => {
      copyButton.textContent = 'copied ✓';
      status.textContent = 'Reading copied.';
      clearTimeout(copied);
      copied = setTimeout(() => { copyButton.textContent = 'copy reading'; }, 2000);
    };
    const byHand = () => {                                   // older in-app browsers
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.append(field);
      field.select();
      field.setSelectionRange(0, text.length);
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* below */ }
      field.remove();
      copyButton.focus({ preventScroll: true });
      if (ok) done(); else status.textContent = 'Couldn’t copy, sorry.';
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, byHand);
    else byHand();
  });

  // --- The story picture (the same system as the others; velvet comes first) ---
  const view = $('tarotCanvas'), viewCtx = view.getContext('2d');
  const waitNote = $('tarotWait'), zoomOpen = $('tarotZoomOpen');
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  const BGS = ['velvet', ...RECEIPT_BGS];
  let bg = 'velvet', ground = null, blob = null, storyRun = 0, fronts = null;
  try { const b = localStorage.getItem(TAROT_BG_KEY); if (BGS.includes(b)) bg = b; } catch { /* private mode */ }
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  const paint = k => paintTarotStory(ground, fronts, tarotSentence(reading.cards), bg, k);
  function fit() {
    if (card.hidden) return;
    const maxH = window.innerWidth < 900 ? window.innerHeight - 72 : window.innerHeight * 0.92;
    const cs = getComputedStyle(card);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - padX;
    for (let pass = 0; pass < 2; pass++) {
      const chrome = card.scrollHeight - view.offsetHeight;
      const h = Math.floor(Math.max(200, Math.min(maxH - chrome, maxW * 16 / 9)));
      view.style.height = `${h}px`;
      view.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(view.offsetHeight);
    if (Math.abs(k - view.width / STORY_W) < 1e-6) return;
    view.width = Math.round(STORY_W * k);
    view.height = Math.round(STORY_H * k);
    if (ground && fronts) viewCtx.drawImage(paint(k), 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  async function drawStory(fade) {
    const mine = ++storyRun;
    await preload();
    const g = await storyGround(bg);
    if (!fronts) fronts = await Promise.all(reading.cards.map((index, deck) => tarotFront(deck, index, 832)));
    if (mine !== storyRun) return;
    ground = g;
    const picture = paint(1);
    blob = new Promise(resolve => picture.toBlob(resolve, 'image/png'));
    const shown = paint(view.width / STORY_W);
    waitNote.hidden = true;
    zoomOpen.hidden = false;
    if (!fade || reduceMotion) { viewCtx.drawImage(shown, 0, 0); return; }
    const before = copyCanvas(view), start = performance.now();
    const stepFade = now => {
      if (mine !== storyRun) return;
      const a = Math.min(1, (now - start) / 250);
      viewCtx.globalAlpha = 1;
      viewCtx.drawImage(before, 0, 0);
      viewCtx.globalAlpha = a;
      viewCtx.drawImage(shown, 0, 0);
      viewCtx.globalAlpha = 1;
      if (a < 1) requestAnimationFrame(stepFade);
    };
    requestAnimationFrame(stepFade);
  }
  $('tarotStory').addEventListener('click', () => {
    const back = from;
    close();
    from = back;
    card.hidden = false;
    tab.setAttribute('aria-expanded', 'true');
    fronts = null;
    ground = null;
    blob = null;
    waitNote.hidden = false;
    zoomOpen.hidden = true;
    viewCtx.clearRect(0, 0, view.width, view.height);
    showBg();
    fit();
    card.scrollTop = 0;
    drawStory(false);
    $('tarotSave').focus({ preventScroll: true });
  });
  function closeStory(toTable) {
    if (card.hidden) return;
    storyRun++;
    card.hidden = true;
    tab.setAttribute('aria-expanded', 'false');
    if (toTable) open();
    else (from && from.isConnected && from.offsetParent ? from : tab).focus({ preventScroll: true });
  }
  $('tarotBack').addEventListener('click', () => closeStory(true));
  $('tarotCardClose').addEventListener('click', () => closeStory(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) closeStory(false); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || tab.contains(e.target) || storyZoom.contains(e.target)) return;
    closeStory(false);
  });
  swatches.forEach(s => s.addEventListener('click', () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    try { localStorage.setItem(TAROT_BG_KEY, bg); } catch { /* fine: just this visit */ }
    showBg();
    drawStory(true);
  }));
  zoomOpen.addEventListener('click', () => { if (ground && fronts) storyZoom.open(paint, zoomOpen); });
  $('tarotSave').addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = 'my-2027-reading-spread.png';
    const file = new File([png], name, { type: 'image/png' });
    const storyStatus = $('tarotStoryStatus');
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        storyStatus.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    storyStatus.textContent = 'Saved for your story.';
  });
}


/* ---------- 10u. Send a gift (from day 15) ----------
   A paper tab, "send a gift" (with our bow icon): pick a book, wrap it, write a letter, seal it, and get a
   link. There is no server: everything travels inside the link itself (?gift=…), as a small
   JSON, deflated when the browser can, then base64url. Whoever opens the link sees the
   sender's tree (their ornaments, the star on top) and a glowing parcel under it. Their own
   tree is never touched: it comes back as soon as they go on to explore the shop. */

const PRESENT_BOOKS = [                     // [title, author, cover token, light cover (ink type)]
  ['Little Women', 'Louisa May Alcott', 1],
  ['Pride and Prejudice', 'Jane Austen', 2],
  ['A Christmas Carol', 'Charles Dickens', 3],
  ['Jane Eyre', 'Charlotte Brontë', 4],
  ['Emma', 'Jane Austen', 5, true],
  ['Anne of Green Gables', 'L.M. Montgomery', 6, true],
  ['The Secret Garden', 'Frances Hodgson Burnett', 7],
  ['Persuasion', 'Jane Austen', 8],
  ['Wuthering Heights', 'Emily Brontë', 9],
  ['Les Misérables', 'Victor Hugo', 10],
  ['The Night Before Christmas', 'Clement C. Moore', 11],
  ['The Wind in the Willows', 'Kenneth Grahame', 12, true],
];
const PRESENT_CUSTOM_COVERS = [1, 2, 3, 4, 5, 6];         // a written-in title may take one of these six
const PRESENT_COVER_LABELS = ['bordeaux', 'navy', 'fir green', 'plum', 'caramel', 'sage'];
const PRESENT_WRAPS = { kraft: 'kraft paper and twine', bordeaux: 'bordeaux paper, gold ribbon', fir: 'fir green paper, red ribbon' };
const PRESENT_PAPERS = { cream: 'cream', aged: 'aged', blush: 'blush' };
const PRESENT_SEALS = { bordeaux: 'bordeaux', gold: 'gold', green: 'green' };
const PRESENT_LIMITS = { name: 20, msg: 400, title: 40 };
const PRESENT_SHARE_TEXT = 'I left you a gift under the tree in a little Paris bookshop 🎁';
const PRESENT_SPOT = { x: 44.274, y: 82.510, w: 6.949, h: 12.483 };   // the gift box on the rug, between the parcels and the book stack
// The wrapping decides the picture (all three are the same box, drawn the same size)
const PRESENT_BOX_SRC = {
  kraft: 'assets/objects/giftbox-kraft.webp',
  bordeaux: 'assets/objects/giftbox-bordeaux.webp',
  fir: 'assets/objects/giftbox-green.webp',
};
// In the cards the box is shown large: the hi-res close-ups (the scene pictures stay on the rug)
const PRESENT_BOX_CLOSEUP = {
  kraft: 'assets/objects/giftbox-closeup-kraft.webp',
  bordeaux: 'assets/objects/giftbox-closeup-bordeaux.webp',
  fir: 'assets/objects/giftbox-closeup-green.webp',
};
const PRESENT_BOX_CLOSEUP_SIZE = [745, 793];
const PRESENT_TAG_NAME_MAX = 8;                         // longer names: the tag says "for you" (the banner has the full name)
const PRESENT_BOX_ALPHA = 0.3;

// What the open link holds (null: no gift, or not yet read)
const presentView = { gift: null, pending: new URLSearchParams(location.search).has('gift'), focus: null };
// Our bow icon (index.html, #icon-bow) for text that is written by the script; the emoji stays only in what is shared
function bowIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'bow-icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#icon-bow');
  svg.append(use);
  return svg;
}
// The tree shows the sender's ornaments while a gift is open; the visitor's own stay saved
function shownOrnaments() { return presentView.gift ? presentView.gift.tree : getOrnaments(); }
let refreshOrnaments = () => {};                        // set by the tree (10q) once it is up

/* --- The link --- */
const toBase64url = bytes => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromBase64url = text => {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('not base64url');
  const s = atob(text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4));
  return Uint8Array.from(s, ch => ch.charCodeAt(0));
};
async function streamBytes(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}
async function encodePresent(gift) {
  const bytes = new TextEncoder().encode(JSON.stringify(gift));
  if ('CompressionStream' in window) {
    try { return `z${toBase64url(await streamBytes(bytes, new CompressionStream('deflate-raw')))}`; }
    catch { /* fall through to plain */ }
  }
  return `p${toBase64url(bytes)}`;
}
async function decodePresent(param) {
  if (!param || param.length > 12000) return null;
  try {
    let bytes = fromBase64url(param.slice(1));
    if (param[0] === 'z') {
      if (!('DecompressionStream' in window)) return null;
      bytes = await streamBytes(bytes, new DecompressionStream('deflate-raw'));
    } else if (param[0] !== 'p') return null;
    if (bytes.length > 20000) return null;
    return checkPresent(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch { return null; }
}
// Only what we know: lengths cut, names checked against the lists, every hook once
function checkPresent(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return null;
  const text = (value, max) => (typeof value === 'string' ? [...value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')].slice(0, max).join('').trim() : '');
  const pick = (value, list, fallback) => (typeof value === 'string' && Object.hasOwn(list, value) ? value : fallback);
  let book = null;
  const b = raw.book;
  if (b && Number.isInteger(b.i) && b.i >= 0 && b.i < PRESENT_BOOKS.length) book = { i: b.i };
  else if (b && typeof b === 'object') {
    const t = text(b.t, PRESENT_LIMITS.title);
    if (t) book = { t, a: text(b.a, PRESENT_LIMITS.title), c: Number.isInteger(b.c) && b.c >= 0 && b.c < PRESENT_CUSTOM_COVERS.length ? b.c : 0 };
  }
  if (!book) return null;
  const tree = [];
  if (Array.isArray(raw.tree)) {
    raw.tree.slice(0, ORNAMENT_HOOKS.length).forEach(o => {
      if (o && Number.isInteger(o.hook) && o.hook >= 0 && o.hook < ORNAMENT_HOOKS.length && !tree.some(t => t.hook === o.hook)
        && ORNAMENT_SHAPES.includes(o.shape) && Object.hasOwn(ORNAMENT_COLOURS, o.colour) && ORNAMENT_PATTERNS.includes(o.pattern)) {
        tree.push({ hook: o.hook, shape: o.shape, colour: o.colour, pattern: o.pattern });
      }
    });
  }
  return {
    v: 1,
    to: text(raw.to, PRESENT_LIMITS.name),
    from: text(raw.from, PRESENT_LIMITS.name),
    msg: text(raw.msg, PRESENT_LIMITS.msg),
    book,
    wrap: pick(raw.wrap, PRESENT_WRAPS, 'kraft'),
    paper: pick(raw.paper, PRESENT_PAPERS, 'cream'),
    seal: pick(raw.seal, PRESENT_SEALS, 'bordeaux'),
    tree,
    star: raw.star !== false,
  };
}
function presentLink(code) {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('gift', code);
  return url.href;
}

/* --- The pieces, drawn in HTML/CSS (all text goes in with textContent) --- */
function presentEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}
function presentBook(book) {
  if ('i' in book) {
    const [t, a, cover, light] = PRESENT_BOOKS[book.i];
    return { t, a, cover, light: !!light };
  }
  const cover = PRESENT_CUSTOM_COVERS[book.c];
  return { t: book.t, a: book.a, cover, light: PRESENT_BOOKS[cover - 1][3] === true };
}
// A cover in the house style: the colour, a thin gold frame, the title, the author, an ornament, the imprint
function coverEl(book) {
  const b = presentBook(book);
  const el = presentEl('div', `present-cover${b.light ? ' is-light' : ''}`);
  el.style.setProperty('--cover', `var(--cover-${b.cover})`);
  const frame = presentEl('div', 'present-cover__frame');
  frame.append(
    presentEl('span', 'present-cover__title', b.t || 'untitled'),
    presentEl('span', 'present-cover__orn', '❦'),
    presentEl('span', 'present-cover__author', b.a),
    presentEl('span', 'present-cover__imprint', 'Librairie de Noël · Éditions'),
  );
  frame.lastChild.setAttribute('aria-hidden', 'true');
  frame.children[1].setAttribute('aria-hidden', 'true');
  el.append(frame);
  return el;
}
// The gift box: the same picture in two halves (so the paper can tear down the middle), and
// the tag's handwriting, written along the kraft tag that hangs on its right side
function boxEl({ wrap, to }, { envelope = null, closeup = false } = {}) {
  const el = presentEl('div', closeup ? 'present-box present-box--closeup' : 'present-box');
  el.dataset.wrap = wrap;
  const set = closeup ? PRESENT_BOX_CLOSEUP : PRESENT_BOX_SRC;
  const [w, h] = closeup ? PRESENT_BOX_CLOSEUP_SIZE : [358, 359];
  ['l', 'r'].forEach(side => {
    const half = presentEl('span', `present-box__half present-box__half--${side}`);
    const img = presentEl('img', 'present-box__img');
    img.src = set[wrap] || set.kraft;
    img.alt = '';
    img.width = w;
    img.height = h;
    img.draggable = false;
    half.append(img);
    el.append(half);
  });
  if (envelope) el.append(envelope);
  const tag = presentEl('span', 'present-box__tag');
  tag.append(presentEl('span', 'present-box__tag-text'));
  el.append(tag);
  setBoxTag(el, to);
  return el;
}
// "for <name>" on the tag; a long name becomes "for you" (the banner has it in full), none yet: "for ___"
function setBoxTag(box, to) {
  const short = to && [...to].length <= PRESENT_TAG_NAME_MAX;
  box.querySelector('.present-box__tag-text').textContent = to ? `for ${short ? to : 'you'}` : 'for ___';
}
// An envelope: inside, a letter slot, the pocket, the flap (it turns in 3D) and the wax seal
function envelopeEl({ seal }, { sealTag = 'span' } = {}) {
  const el = presentEl('div', 'present-envelope');
  el.dataset.seal = seal;
  el.append(presentEl('span', 'present-envelope__back'), presentEl('div', 'present-envelope__slot'), presentEl('span', 'present-envelope__front'));
  const flap = presentEl('span', 'present-envelope__flap');
  el.append(flap);
  const wax = presentEl(sealTag, 'present-seal');
  wax.append(presentEl('i', 'present-seal__half present-seal__half--l'), presentEl('i', 'present-seal__half present-seal__half--r'), presentEl('b', 'present-seal__mark', 'N'));
  el.append(wax);
  return el;
}
function letterEl({ to, msg, from, paper }) {
  const el = presentEl('div', 'present-letter');
  el.dataset.paper = paper;
  el.append(
    presentEl('p', 'present-letter__dear', `Dear ${to || '…'},`),
    presentEl('p', 'present-letter__msg', msg),
    presentEl('p', 'present-letter__love', 'love,'),
    presentEl('p', 'present-letter__from', from),
  );
  return el;
}

/* --- Sounds: paper and wax --- */
function presentNoise(seconds, shape, type, freq, q, peak, delay = 0) {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx;
  const b = ctx.createBuffer(1, Math.max(1, Math.round(ctx.sampleRate * seconds)), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length);
  const src = ctx.createBufferSource();
  src.buffer = b;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = peak;
  src.connect(f).connect(g).connect(out);
  src.start(ctx.currentTime + delay);
}
function presentThump(peak, from = 140, to = 60, delay = 0) {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx, t = ctx.currentTime + 0.01 + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + 0.12);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.2);
}
// Wrapping paper ripping: a rough, uneven noise that runs a little higher as it goes
function ripSound() {
  for (let i = 0; i < 7; i++) {
    presentNoise(0.05 + Math.random() * 0.04, x => Math.sin(Math.PI * x) * (0.4 + 0.6 * Math.random()), 'bandpass', 1400 + i * 260, 1.6, 0.18, i * 0.045);
  }
}
const pressSound = () => { presentThump(0.08, 120, 50); presentNoise(0.05, x => (1 - x) ** 3, 'lowpass', 900, 0.7, 0.06); };
const crackSound = () => { presentNoise(0.025, x => (1 - x) ** 4, 'highpass', 2200, 0.8, 0.4); presentThump(0.06, 300, 120, 0.01); presentNoise(0.015, x => (1 - x) ** 3, 'highpass', 4000, 0.8, 0.2, 0.06); };

/* --- Sending: the card in five steps --- */
let openPresentCard = () => {};

function setupPresentSender(currentDay) {
  const $ = id => document.getElementById(id);
  const card = $('presentCard');
  if (!card) return;
  const tab = $('presentTab');
  const status = $('presentStatus');
  const steps = [...card.querySelectorAll('.present-step')];
  const titles = { book: 'Choose a book', wrap: 'Wrap it', tree: 'Decorate their tree', letter: 'Write a letter', seal: 'Seal it', send: 'Send it' };
  const back = $('presentBack'), next = $('presentNext');

  if (currentDay >= 15) {
    tab.hidden = false;
    // The same one-time cue as the receipt strip, once the note is folded away
    const noteTab = $('noteTab');
    const cue = () => { if (!reduceMotion) tab.classList.add('is-cued'); };
    requestAnimationFrame(() => {
      if (!noteTab.hidden) return cue();
      const watch = new MutationObserver(() => {
        if (noteTab.hidden) return;
        watch.disconnect();
        cue();
      });
      watch.observe(noteTab, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  const gift = { to: '', from: '', msg: '', book: { i: 0 }, wrap: 'kraft', paper: 'cream', seal: 'bordeaux', tree: [] };
  const custom = { t: '', a: '', c: 0 };
  let step = 0, from = null, sealRun = 0;

  // 1. The books: twelve covers and a thirteenth to write in
  const grid = $('presentBooks');
  const tiles = PRESENT_BOOKS.map(([t, a], i) => {
    const b = presentEl('button', 'present-book');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(i === 0));
    b.setAttribute('aria-label', `${t}, by ${a}`);
    b.append(coverEl({ i }));
    b.addEventListener('click', () => chooseBook({ i }));
    return b;
  });
  const own = presentEl('button', 'present-book present-book--own');
  own.type = 'button';
  own.setAttribute('aria-pressed', 'false');
  own.setAttribute('aria-label', 'Write any title');
  const ownBlank = presentEl('span', 'present-book__blank', 'write any title');
  own.append(ownBlank);
  own.addEventListener('click', () => chooseBook(custom));
  grid.append(...tiles, own);
  const customBox = $('presentCustom');
  const titleField = $('presentTitle'), authorField = $('presentAuthor');
  const colours = $('presentColours');
  PRESENT_CUSTOM_COVERS.forEach((cover, c) => {
    const s = presentEl('button', 'present-swatch');
    s.type = 'button';
    s.style.setProperty('--swatch', `var(--cover-${cover})`);
    s.setAttribute('aria-label', PRESENT_COVER_LABELS[c]);
    s.setAttribute('aria-pressed', String(c === 0));
    s.addEventListener('click', () => { custom.c = c; drawOwn(); });
    colours.append(s);
  });
  function drawOwn() {
    [...colours.children].forEach((s, c) => s.setAttribute('aria-pressed', String(c === custom.c)));
    own.replaceChildren(custom.t ? coverEl(custom) : ownBlank);
    if (gift.book === custom) refreshNext();
  }
  titleField.addEventListener('input', () => { custom.t = titleField.value.trim(); drawOwn(); });
  authorField.addEventListener('input', () => { custom.a = authorField.value.trim(); drawOwn(); });
  function chooseBook(book) {
    gift.book = book;
    tiles.forEach((b, i) => b.setAttribute('aria-pressed', String(book.i === i)));
    own.setAttribute('aria-pressed', String(book === custom));
    customBox.hidden = book !== custom;
    if (book === custom && !custom.t) titleField.focus({ preventScroll: false });
    refreshNext();
  }

  // 2. The wrapping: on a parcel, with its tag
  const wrapScene = $('presentWrapScene');
  const drawParcel = () => wrapScene.replaceChildren(boxEl(gift, { closeup: true }));
  const chips = (holder, list, key, after) => {
    Object.entries(list).forEach(([value, label]) => {
      const c = presentEl('button', 'receipt-card__chip present-chip', label);
      c.type = 'button';
      c.dataset.value = value;
      c.setAttribute('aria-pressed', String(gift[key] === value));
      c.addEventListener('click', () => {
        gift[key] = value;
        [...holder.children].forEach(x => x.setAttribute('aria-pressed', String(x === c)));
        after();
      });
      holder.append(c);
    });
  };
  chips($('presentWraps'), PRESENT_WRAPS, 'wrap', drawParcel);

  // 3. The letter: written straight onto the paper
  const letter = $('presentLetter');
  const toField = $('presentTo'), msgField = $('presentMsg'), fromField = $('presentFrom'), counter = $('presentCounter');
  const sealDot = $('presentSealDot');
  chips($('presentPapers'), PRESENT_PAPERS, 'paper', () => { letter.dataset.paper = gift.paper; });
  chips($('presentSeals'), PRESENT_SEALS, 'seal', () => { sealDot.dataset.seal = gift.seal; });
  const grow = () => { msgField.style.height = 'auto'; msgField.style.height = `${msgField.scrollHeight}px`; };
  toField.addEventListener('input', () => {
    gift.to = toField.value.trim();
    const shown = wrapScene.querySelector('.present-box');   // the "Wrap it" box, if they go back to it
    if (shown) setBoxTag(shown, gift.to);
  });
  fromField.addEventListener('input', () => { gift.from = fromField.value.trim(); });
  msgField.addEventListener('input', () => {
    gift.msg = msgField.value.trim();
    counter.textContent = `${msgField.value.length} / ${PRESENT_LIMITS.msg}`;
    grow();
  });

  // 4. Sealing: the letter folds into its envelope, the wax goes on, it is tucked under the ribbon
  const sealing = $('presentSealing');
  function seal() {
    const run = ++sealRun;
    const env = envelopeEl(gift);
    const tucked = envelopeEl(gift);
    tucked.classList.add('is-tucked');
    const parcel = boxEl(gift, { envelope: tucked, closeup: true });
    const big = presentEl('div', 'present-sealing__envelope');
    const paper = letterEl(gift);
    paper.classList.add('is-mini');
    env.querySelector('.present-envelope__slot').append(paper);
    big.append(env);
    sealing.replaceChildren(parcel, big);
    const flap = env.querySelector('.present-envelope__flap');
    const wax = env.querySelector('.present-seal');
    const after = (ms, fn) => setTimeout(() => { if (run === sealRun && !card.hidden) fn(); }, ms);
    if (reduceMotion) {
      env.classList.add('is-closed');
      after(300, () => {
        big.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
        tucked.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' });
        pressSound();
        status.textContent = 'Sealed and tucked under the ribbon.';
      });
      return;
    }
    env.classList.add('is-open');
    after(250, () => {
      paper.animate([
        { transform: 'translateY(-62%) scaleY(1)' },
        { transform: 'translateY(-30%) scaleY(0.66)', offset: 0.5 },
        { transform: 'translateY(4%) scaleY(0.34)' },
      ], { duration: 560, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' });
    });
    after(730, () => {
      env.classList.replace('is-open', 'is-sealing');      // the flap comes over the letter now
      flap.animate([{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0deg)' }],
        { duration: 420, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'forwards' });
    });
    after(1150, () => {
      wax.animate([
        { transform: 'translate(-50%, -50%) translateY(-24px) scale(1.8)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(0.92)', opacity: 1, offset: 0.8 },
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      ], { duration: 320, easing: 'cubic-bezier(0.55, 0, 1, 0.45)', fill: 'forwards' });
    });
    after(1400, pressSound);
    after(1900, () => {
      // fly to the tucked one (same shape, smaller, turned), then swap
      const a = env.getBoundingClientRect(), b = tucked.getBoundingClientRect();
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const s = b.width / a.width;
      big.animate([
        { transform: 'none' },
        { transform: `translate(${dx}px, ${dy}px) rotate(-8deg) scale(${s})` },
      ], { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }).onfinish = () => {
        if (run !== sealRun) return;
        tucked.style.opacity = '1';
        big.style.visibility = 'hidden';
        const note = presentEl('p', 'present-sealing__done', 'sealed, and tucked under the ribbon.');
        sealing.append(note);
        note.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
        presentNoise(0.06, x => Math.sin(Math.PI * x), 'bandpass', 1800, 1.2, 0.08);
        status.textContent = 'Sealed and tucked under the ribbon.';
      };
    });
  }

  // 2b. Their tree (optional): a crop of the tree with its 14 hooks. Choose an ornament,
  // tap a hook to hang it, tap it again to take it off. This set lives in the gift only:
  // it never touches the sender's own ornaments (localStorage).
  const treeBox = $('presentTree');
  const CROP = { x: 21.5, y: 14, w: 20, h: 70 };               // the part of the scene shown (%): the star, the hooks, the lowest ornaments
  const inCrop = (x, y) => [(x - CROP.x) / CROP.w * 100, (y - CROP.y) / CROP.h * 100];
  const placeInCrop = (el, box) => {
    const [l, t] = inCrop(box.x, box.y);
    el.style.left = `${l}%`;
    el.style.top = `${t}%`;
    el.style.width = `${box.w / CROP.w * 100}%`;
    if (box.h !== undefined) el.style.height = `${box.h / CROP.h * 100}%`;
  };
  treeBox.style.aspectRatio = `${CROP.w * SCENE.width} / ${CROP.h * SCENE.height}`;
  ['tree-base', 'tree-glow-a', 'tree-glow-b', 'tree-glow-c'].forEach(name => {
    const img = presentEl('img', 'present-tree__layer');
    img.src = `assets/objects/${name}.webp?v=${LAYERS[name].v}`;
    img.alt = '';
    img.decoding = 'async';
    placeInCrop(img, TREE);
    treeBox.append(img);
  });
  const treeStar = presentEl('img', 'present-tree__layer');
  treeStar.src = `assets/objects/star.webp?v=${STAR.v}`;
  treeStar.alt = '';
  placeInCrop(treeStar, STAR);
  treeBox.append(treeStar);

  const ornChoice = { shape: 'ball', colour: 'red', pattern: 'plain' };
  const ornName = o => `${ORNAMENT_COLOURS[o.colour].label} ${SHAPE_LABELS[o.shape] || o.shape}`;
  const hookEls = ORNAMENT_HOOKS.map(([x, y], i) => {
    const b = presentEl('button', 'present-tree__hook');
    b.type = 'button';
    const [l, t] = inCrop(x, y);
    b.style.left = `${l}%`;
    b.style.top = `${t}%`;
    b.addEventListener('click', () => (gift.tree.some(o => o.hook === i) ? unhangGift(i) : hangGift(i)));
    treeBox.append(b);
    return b;
  });
  function labelHook(i) {
    const o = gift.tree.find(t => t.hook === i);
    hookEls[i].setAttribute('aria-label', o ? `Take the ${ornName(o)} off hook ${i + 1}` : `Hang the ${ornName(ornChoice)} on hook ${i + 1}`);
  }
  function ornOn(i, o, arriving) {
    const b = hookEls[i];
    b.querySelectorAll('.present-tree__orn').forEach(el => el.remove());
    const el = presentEl('span', 'present-tree__orn');
    el.innerHTML = ornamentSVG(o);
    el.classList.toggle('is-warm-left', ORNAMENT_HOOKS[i][0] > 31);
    b.append(el);
    b.classList.add('is-hung');
    if (!arriving || reduceMotion) return;
    // the same little drop and swing as on the room's tree
    el.animate([{ translate: '-50% -30%', opacity: 0 }, { translate: '-50% 0', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    el.animate([
      { rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-5.6deg' }, { rotate: '3.2deg' }, { rotate: '-1.6deg' }, { rotate: '0.6deg' }, { rotate: '0deg' },
    ], { duration: 1500, delay: 120, easing: 'ease-in-out' });
  }
  function hangGift(i) {
    const o = { hook: i, ...ornChoice };
    gift.tree.push(o);
    ornOn(i, o, true);
    ornamentClink();
    labelHook(i);
    treeChanged(`${ornName(o)} hung on the tree.`);
  }
  function unhangGift(i) {
    const o = gift.tree.find(t => t.hook === i);
    gift.tree = gift.tree.filter(t => t !== o);
    const b = hookEls[i];
    b.classList.remove('is-hung');
    b.querySelectorAll('.present-tree__orn').forEach(el => {
      if (reduceMotion) return el.remove();
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out' }).onfinish = () => el.remove();
    });
    labelHook(i);
    treeChanged(`${ornName(o)} taken off.`);
  }
  function setGiftTree(list) {
    gift.tree = list.map(({ hook, shape, colour, pattern }) => ({ hook, shape, colour, pattern }));
    hookEls.forEach((b, i) => {
      b.classList.remove('is-hung');
      b.querySelectorAll('.present-tree__orn').forEach(el => el.remove());
      const o = gift.tree.find(t => t.hook === i);
      if (o) ornOn(i, o, false);
      labelHook(i);
    });
  }
  function treeChanged(message) {
    if (message) status.textContent = message;
    $('presentTreeClear').disabled = !gift.tree.length;
    if (steps[step].dataset.step === 'tree') next.textContent = gift.tree.length ? 'next' : 'skip';
  }
  $('presentTreeCopy').addEventListener('click', () => {
    setGiftTree(getOrnaments());
    treeChanged(`Your tree, copied: ${gift.tree.length} ornament${gift.tree.length === 1 ? '' : 's'}.`);
  });
  $('presentTreeClear').addEventListener('click', () => { setGiftTree([]); treeChanged('The tree is bare again, with its star.'); });

  // the ornament workshop's own controls: shape, colour, pattern
  const ornGroups = {
    shape:   { el: $('presentShapes'),     values: ORNAMENT_SHAPES },
    colour:  { el: $('presentOrnColours'), values: Object.keys(ORNAMENT_COLOURS) },
    pattern: { el: $('presentPatterns'),   values: ORNAMENT_PATTERNS },
  };
  Object.entries(ornGroups).forEach(([kind, g]) => {
    g.buttons = g.values.map(value => {
      const b = presentEl('button', kind === 'colour' ? `swatch swatch--${value}` : 'workshop__pick');
      b.type = 'button';
      b.setAttribute('aria-label', kind === 'colour' ? ORNAMENT_COLOURS[value].label : kind === 'pattern' ? PATTERN_LABELS[value] : SHAPE_LABELS[value] || value);
      b.addEventListener('click', () => { ornChoice[kind] = value; renderOrnPicks(); });
      g.el.append(b);
      return b;
    });
  });
  function renderOrnPicks() {
    Object.entries(ornGroups).forEach(([kind, g]) => g.buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(ornChoice[kind] === g.values[i]));
      if (kind === 'shape') b.innerHTML = ornamentSVG({ ...ornChoice, shape: g.values[i], pattern: 'plain' }, { body: true });
      if (kind === 'pattern') {
        b.innerHTML = ornamentSVG({ ...ornChoice, shape: 'ball', pattern: g.values[i] }, { body: true });
        b.disabled = ornChoice.shape === 'eiffel';           // the tower has no pattern
      }
    }));
    hookEls.forEach((_, i) => labelHook(i));
  }
  renderOrnPicks();
  setGiftTree([]);

  // 5. The link
  const linkField = $('presentLink');
  let link = '';
  async function makeLink() {
    linkField.value = 'wrapping…';
    const payload = {
      v: 1, to: gift.to, from: gift.from, msg: gift.msg,
      book: gift.book === custom ? { t: custom.t, a: custom.a, c: custom.c } : { i: gift.book.i },
      wrap: gift.wrap, paper: gift.paper, seal: gift.seal,
      tree: gift.tree.map(({ hook, shape, colour, pattern }) => ({ hook, shape, colour, pattern })), star: true,
    };
    link = presentLink(await encodePresent(payload));
    linkField.value = link;
  }
  $('presentShare').addEventListener('click', async () => {
    if (!link) return;
    if (navigator.share) {
      try { await navigator.share({ text: PRESENT_SHARE_TEXT, url: link }); status.textContent = 'Shared.'; keepFlag(GIFT_SENT_KEY); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    copyLink();
  });
  const copyButton = $('presentCopy');
  let copied = 0;
  function copyLink() {
    if (!link) return;
    const done = () => {
      copyButton.textContent = 'copied ✓';
      status.textContent = 'Link copied.';
      keepFlag(GIFT_SENT_KEY);                             // for the scrapbook (10z)
      clearTimeout(copied);
      copied = setTimeout(() => { copyButton.textContent = 'copy link'; }, 2000);
    };
    const fallback = () => {
      // older iOS: select the field itself, then copy
      linkField.focus();
      linkField.setSelectionRange(0, link.length);
      try { if (document.execCommand('copy')) return done(); } catch { /* below */ }
      status.textContent = 'Select the link and copy it.';
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(link).then(done, fallback);
    else fallback();
  }
  copyButton.addEventListener('click', copyLink);
  linkField.addEventListener('focus', () => linkField.select());

  // --- Moving between steps ---
  const valid = () => (gift.book === custom ? !!custom.t : true);
  function refreshNext() { next.disabled = !valid(); }
  function show(n, focusTitle = true) {
    step = n;
    const name = steps[n].dataset.step;
    steps.forEach((s, i) => { s.hidden = i !== n; });
    $('presentCount').textContent = `${n + 1} of ${steps.length}`;
    $('presentProgress').style.width = `${(n + 1) / steps.length * 100}%`;
    $('presentStepTitle').textContent = titles[name];
    back.hidden = n === 0;
    next.hidden = name === 'send';
    next.textContent = name === 'seal' ? 'get the link' : name === 'letter' ? 'seal it' : name === 'tree' && !gift.tree.length ? 'skip' : 'next';
    if (name === 'tree') { $('presentTreeCopy').disabled = !getOrnaments().length; $('presentTreeClear').disabled = !gift.tree.length; }
    refreshNext();
    if (name === 'wrap') drawParcel();
    if (name === 'letter') { letter.dataset.paper = gift.paper; sealDot.dataset.seal = gift.seal; requestAnimationFrame(grow); }
    if (name === 'seal') seal();
    else sealRun++;
    if (name === 'send') makeLink();
    card.scrollTop = 0;
    if (focusTitle) $('presentStepTitle').focus({ preventScroll: true });
  }
  next.addEventListener('click', () => { if (valid() && step < steps.length - 1) show(step + 1); });
  back.addEventListener('click', () => { if (step > 0) show(step - 1); });

  function open({ to = null } = {}) {
    from = document.activeElement;
    card.hidden = false;
    tab.setAttribute('aria-expanded', 'true');
    if (to !== null) {
      gift.to = to.slice(0, PRESENT_LIMITS.name);
      toField.value = gift.to;
      const shown = wrapScene.querySelector('.present-box');
      if (shown) setBoxTag(shown, gift.to);
    }
    show(0);
  }
  function close() {
    if (card.hidden) return;
    sealRun++;
    card.hidden = true;
    tab.setAttribute('aria-expanded', 'false');
    if (card.contains(document.activeElement) || document.activeElement === document.body) (from && from.isConnected && !from.closest('[hidden]') ? from : tab).focus({ preventScroll: true });
  }
  openPresentCard = open;
  tab.addEventListener('click', () => (card.hidden ? open() : close()));
  $('presentClose').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* --- The parcel invites a click: it drops onto the rug, then now and then wiggles as if
   something inside wants out (a little hop, from its bottom centre). After the second wiggle
   a handwritten "open me ♡" points at it. Hover/focus: the wiggle waits and the box lifts.
   A click stops it all for good. Less motion: no drop, no wiggle, a soft glow pulse instead. */
function inviteClick(spot, box) {
  const shadow = presentEl('span', 'present-spot__shadow');
  box.before(shadow);
  let stopped = false, hovering = false, wiggles = 0, timer = 0;
  const hint = presentEl('p', 'gift-hint present-hint');
  hint.setAttribute('aria-hidden', 'true');
  hint.innerHTML = 'open me ♡<svg class="present-hint__arrow" viewBox="0 0 40 34" aria-hidden="true" focusable="false"><path d="M30 3 C 34 14, 26 24, 10 29 M10 29 l 8 -6 M10 29 l 9 2"/></svg>';
  placeInScene(hint, { x: PRESENT_SPOT.x + PRESENT_SPOT.w * 0.95, y: PRESENT_SPOT.y - 1.4 });   // up and to the right; the arrow curls down-left to the bow
  const showHint = () => {
    if (stopped || hint.isConnected) return;
    spot.after(hint);
    keepHintOnScreen(hint);
  };
  const later = (ms, fn) => { clearTimeout(timer); timer = setTimeout(() => { if (!stopped) fn(); }, ms); };

  if (reduceMotion) {
    spot.classList.add('is-calling');                     // the glow breathes, nothing moves
    later(3000, showHint);
    return { stop, hover() {} };
  }

  const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
  function drop() {
    box.animate([
      { translate: '0 -6%', scale: '1 1', opacity: 0, offset: 0 },
      { translate: '0 0', scale: '1 1', opacity: 1, offset: 0.55, easing: 'ease-out' },
      { scale: '1.03 0.94', offset: 0.72 },
      { translate: '0 0', scale: '1 1', opacity: 1, offset: 1 },
    ], { duration: 600, easing: 'ease-in' });
    shadow.animate([
      { scale: '0.6', opacity: 0, offset: 0 },
      { scale: '1', opacity: 1, offset: 0.55 },
      { scale: '1.06 1', offset: 0.72 },
      { scale: '1', opacity: 1, offset: 1 },
    ], { duration: 600, easing: 'ease-in' });
    presentThump(0.05, 110, 48, 0.32);                    // a tiny thud as it lands
    later(600 + 1200, wiggle);
  }
  function wiggle() {
    if (hovering) return later(3500, wiggle);
    wiggles++;
    box.animate([
      { rotate: '0deg', translate: '0 0' },
      { rotate: '-4deg', translate: '0 -1.5%', offset: 0.15 },
      { rotate: '4deg', translate: '0 -3%', offset: 0.35 },
      { rotate: '-3deg', translate: '0 -1%', offset: 0.55 },
      { rotate: '2deg', translate: '0 0', offset: 0.75 },
      { rotate: '0deg', translate: '0 0' },
    ], { duration: 700, easing: 'ease-in-out', id: 'wiggle' });
    shadow.animate([
      { scale: '1' }, { scale: '0.9 0.85', offset: 0.35 }, { scale: '1', offset: 0.75 }, { scale: '1' },
    ], { duration: 700, easing: 'ease-in-out', id: 'wiggle' });
    if (wiggles === 1) {                                  // a soft rustle of paper, the first time only
      for (let i = 0; i < 4; i++) presentNoise(0.06 + Math.random() * 0.04, x => Math.sin(Math.PI * x) * (0.4 + 0.6 * Math.random()), 'bandpass', 2600 + i * 300, 1.2, 0.05, i * 0.1);
    }
    if (wiggles === 2) setTimeout(showHint, 800);
    later(3500, wiggle);
  }
  later(800, drop);

  function stop() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    [box, shadow].forEach(el => el.getAnimations().forEach(an => an.cancel()));
    spot.classList.remove('is-calling');
    if (hint.isConnected) { hint.classList.add('is-gone'); setTimeout(() => hint.remove(), 700); }
  }
  return {
    stop,
    hover(on) {                                           // the wiggle waits while the box is pointed at
      hovering = on;
      if (on) [box, shadow].forEach(el => el.getAnimations().forEach(an => { if (an.id === 'wiggle') an.cancel(); }));
    },
  };
}

/* --- Receiving: the sender's tree, a glowing parcel, the card --- */
async function setupPresentReceiver(currentDay) {
  if (!presentView.pending) return;
  const $ = id => document.getElementById(id);
  const param = new URLSearchParams(location.search).get('gift');
  const gift = await decodePresent(param);
  const root = document.documentElement;
  const dropParam = () => {
    const url = new URL(location.href);
    url.searchParams.delete('gift');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  };
  presentView.pending = false;
  if (!gift) {                                          // a broken or cut link: just the shop
    root.classList.remove('is-present-loading');
    dropParam();
    return;
  }
  presentView.gift = gift;
  document.body.classList.add('is-present-view');
  refreshOrnaments();
  root.classList.remove('is-present-loading');

  // The parcel, glowing in front of the presents
  const inner = document.querySelector('.scene__inner');
  const spot = presentEl('button', 'present-spot');
  spot.type = 'button';
  spot.setAttribute('aria-haspopup', 'dialog');
  spot.setAttribute('aria-label', gift.from ? `Open the gift from ${gift.from}` : 'Open the gift under the tree');
  placeInScene(spot, PRESENT_SPOT);
  const box = boxEl(gift);
  spot.append(presentEl('span', 'present-spot__glow'), box);
  const presents = document.getElementById('layer-cracker') || document.getElementById('layer-gifts');
  if (presents) presents.after(spot); else inner.append(spot);
  // phones: open the room with the parcel in view, a little right of centre (clear of the calendar)
  presentView.focus = (PRESENT_SPOT.x + PRESENT_SPOT.w / 2) / 100;

  const banner = $('presentBanner');
  $('presentBannerText').textContent = `${gift.from || 'someone'} left you something under the tree `;
  $('presentBannerText').append(bowIcon());
  banner.hidden = false;

  // --- The card ---
  const card = $('presentOpen');
  const stage = $('presentOpenStage');
  const status = $('presentOpenStatus');
  let from = null, opened = false, run = 0;
  const later = (ms, fn) => { const r = run; setTimeout(() => { if (r === run && !card.hidden) fn(); }, ms); };
  const cover = coverEl(gift.book);
  const book = presentEl('div', 'present-open__book');
  const sparkles = presentEl('span', 'present-open__sparkles');
  for (let i = 0; i < 5; i++) sparkles.append(presentEl('i'));
  sparkles.setAttribute('aria-hidden', 'true');
  const b = presentBook(gift.book);
  book.setAttribute('role', 'img');
  book.setAttribute('aria-label', `${b.t}${b.a ? `, by ${b.a}` : ''}`);
  book.append(cover, sparkles);
  const wrapped = boxEl(gift, { closeup: true });
  wrapped.classList.add('is-big');
  const envelope = envelopeEl(gift, { sealTag: 'button' });
  const waxButton = envelope.querySelector('.present-seal');
  waxButton.type = 'button';
  waxButton.setAttribute('aria-label', 'Break the seal');
  const envBox = presentEl('div', 'present-open__envelope');
  envBox.append(envelope, presentEl('p', 'present-open__hint', 'break the seal'));
  const letter = letterEl(gift);
  letter.classList.add('present-open__letter');
  const after = $('presentOpenAfter');

  function reset() {
    run++;
    envBox.remove();
    letter.remove();
    stage.replaceChildren(book, wrapped);
    stage.classList.add('is-wrapped');                  // the book waits inside the box
    [book, wrapped, envBox, letter, ...wrapped.children].forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.style.cssText = ''; });
    cover.getAnimations().forEach(a => a.cancel());       // (its colour lives in its style: keep it)
    cover.classList.remove('is-lifted');
    envelope.className = 'present-envelope';
    envelope.querySelector('.present-envelope__slot').replaceChildren();
    waxButton.disabled = false;
    waxButton.classList.remove('is-cracked');
    after.hidden = true;
  }
  function unwrap() {
    ripSound();
    const [l, r, ...rest] = wrapped.children;
    l.style.clipPath = tornClip('right', 10, 7);
    r.style.clipPath = tornClip('left', 10, 7);
    const fly = (el, x, deg) => el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}%, 18%) rotate(${deg}deg)`, opacity: 0 }],
      { duration: reduceMotion ? 250 : 650, easing: 'cubic-bezier(0.3, 0, 0.6, 1)', fill: 'forwards' });
    if (reduceMotion) wrapped.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
    else {
      fly(l, -70, -14);
      fly(r, 70, 14);
      rest.forEach(el => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(40%)' }], { duration: 400, easing: 'ease-in', fill: 'forwards' }));
    }
    later(reduceMotion ? 300 : 520, () => {
      wrapped.style.visibility = 'hidden';
      stage.classList.remove('is-wrapped');
      book.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduceMotion ? 200 : 300, easing: 'ease-out' });
      if (!reduceMotion) {
        cover.animate([{ transform: 'none' }, { transform: 'translateY(-8px)' }], { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
        cover.classList.add('is-lifted');
        [...sparkles.children].forEach((s, i) => s.animate([
          { opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.4 }, { opacity: 0, transform: 'scale(0.6) translateY(-10px)' },
        ], { duration: 900, delay: 80 + i * 90, easing: 'ease-out', fill: 'backwards' }));
        presentNoise(0.3, x => (1 - x) ** 2 * 0.5, 'highpass', 6000, 0.7, 0.05);
      }
      status.textContent = `${b.t}${b.a ? `, by ${b.a}` : ''}. And an envelope, sealed.`;
    });
    later(reduceMotion ? 400 : 1100, () => {
      stage.after(envBox);
      envBox.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
        { duration: reduceMotion ? 200 : 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
  }
  function openLetter() {
    if (waxButton.disabled) return;
    waxButton.disabled = true;
    crackSound();
    waxButton.classList.add('is-cracked');
    const inside = letterEl(gift);
    inside.classList.add('is-mini');
    envelope.querySelector('.present-envelope__slot').append(inside);
    if (reduceMotion) {
      envelope.classList.add('is-open');
      envBox.replaceWith(letter);
      letter.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
      return done();
    }
    envelope.classList.add('is-opening');
    envelope.querySelector('.present-envelope__flap').animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }],
      { duration: 450, delay: 150, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'both' })
      .onfinish = () => envelope.classList.add('is-open');  // now behind the letter, which slides out
    inside.animate([{ transform: 'translateY(4%) scaleY(0.34)' }, { transform: 'translateY(-70%) scaleY(0.34)' }],
      { duration: 500, delay: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    later(1150, () => {
      envBox.replaceWith(letter);
      // it unfolds from the top, a third at a time
      letter.animate([
        { transform: 'scaleY(0.34)', opacity: 0.6 },
        { transform: 'scaleY(0.67)', opacity: 1, offset: 0.45 },
        { transform: 'scaleY(1)', opacity: 1 },
      ], { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' });
      presentNoise(0.18, x => Math.sin(Math.PI * x) * 0.7, 'bandpass', 2400, 1.4, 0.08);
      done();
    });
  }
  function done() {
    opened = true;
    after.hidden = false;
    status.textContent = `A letter${gift.from ? ` from ${gift.from}` : ''}.`;
  }
  waxButton.addEventListener('click', openLetter);

  function openCard() {
    invite.stop();
    from = document.activeElement;
    card.hidden = false;
    spot.setAttribute('aria-expanded', 'true');
    reset();
    if (opened) {                                       // already unwrapped: as it was left
      wrapped.style.visibility = 'hidden';
      stage.classList.remove('is-wrapped');
      cover.classList.add('is-lifted');
      stage.after(letter);
      after.hidden = false;
    } else later(reduceMotion ? 150 : 650, unwrap);
    $('presentOpenTitle').focus({ preventScroll: true });
  }
  function closeCard() {
    if (card.hidden) return;
    run++;
    card.hidden = true;
    spot.setAttribute('aria-expanded', 'false');
    if (card.contains(document.activeElement) || document.activeElement === document.body) (from && from.isConnected ? from : spot).focus({ preventScroll: true });
  }
  presentView.open = openCard;
  const invite = inviteClick(spot, box);
  spot.addEventListener('focus', () => { if (spot.matches(':focus-visible')) { spot.classList.add('is-hover'); invite.hover(true); } });
  spot.addEventListener('blur', () => { spot.classList.remove('is-hover'); invite.hover(false); });
  spot.addEventListener('click', e => { e.stopPropagation(); openCard(); });   // keyboard (the pointer goes through the picture)
  // The pointer: only the box's own pixels count (alpha hit-test), like the cracker
  let hitBox = () => false;
  const boxImg = box.querySelector('img');
  boxImg.decode().then(() => { if (spot.isConnected) hitBox = pixelReader(boxImg, 0, PRESENT_BOX_ALPHA); }).catch(() => {});
  onPresentBox = (x, y) => spot.isConnected && hitBox(x, y);
  const overBox = e => !e.target.closest('.note, .tree-star, .ornament, .present-banner') && onPresentBox(e.clientX, e.clientY);
  const hoverBox = on => { spot.classList.toggle('is-hover', on); inner.classList.toggle('is-over-present', on); invite.hover(on); };
  inner.addEventListener('pointerdown', e => { if (overBox(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => hoverBox(overBox(e)));
  inner.addEventListener('pointerleave', () => hoverBox(false));
  inner.addEventListener('click', e => { if (overBox(e)) { e.stopPropagation(); e.preventDefault(); hoverBox(false); openCard(); } }, true);
  banner.addEventListener('click', openCard);
  $('presentOpenClose').addEventListener('click', closeCard);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });

  $('presentBackOne').addEventListener('click', () => {
    closeCard();
    openPresentCard({ to: gift.from });
  });
  $('presentExplore').addEventListener('click', () => {
    closeCard();
    dropParam();
    presentView.gift = null;
    presentView.open = null;
    document.body.classList.remove('is-present-view');
    refreshOrnaments();                                 // their own tree again
    invite.stop();
    spot.remove();
    hoverBox(false);
    banner.hidden = true;
    $('presentTab').focus({ preventScroll: true });
  });
}

/* ---------- 10y. The reader (day 21) ----------
   Someone is reading in the armchair at last. Her picture and, over it, the same book and hands
   again (reader-book.webp): the page that turns goes between the two, so it comes up from behind
   the cover. Both sit in one box that breathes. Only the book takes clicks (its own pixels). */

// In the book picture's own pixels (327 × 216): the top of the spine, down the spine, and the
// right and left leaf from there. A page is these leaves turned round the spine in real 3D
const READER_PAGE = { spine: [98, 59], down: [52, 70], right: [97, -20], left: [-57, -52], open: 25 };
const READER_HINT_KEY = 'librairie-de-noel:reader-hint';

function setupReader(currentDay, after) {
  if (currentDay < 21) return;
  const inner = document.querySelector('.scene__inner');
  const reader = document.getElementById('layer-reader'), book = document.getElementById('layer-reader-book');
  if (!reader || !book) return;
  const R = LAYERS.reader, B = LAYERS['reader-book'];

  // One box for all of it, where her picture was
  const box = presentEl('div', 'reader');
  placeInScene(box, R);
  reader.before(box);
  // Both pictures first, or for a moment there is a book in the air with no reader
  const arriving = reader.classList.contains('is-new');
  box.hidden = true;
  Promise.all([reader, book].map(img => img.decode().catch(() => {}))).then(() => {
    if (arriving) box.classList.add('is-new');
    box.hidden = false;
  });
  [reader, book].forEach(img => img.classList.remove('is-new'));
  const inside = b => ({ x: (b.x - R.x) / R.w * 100, y: (b.y - R.y) / R.h * 100, w: b.w / R.w * 100, h: b.h / R.h * 100 });
  placeInScene(reader, inside(R));
  placeInScene(book, inside(B));
  const leaf = presentEl('div', 'reader__leaf');
  leaf.setAttribute('aria-hidden', 'true');
  placeInScene(leaf, { x: inside(B).x, y: inside(B).y });
  const page = presentEl('div', 'reader__page');
  page.append(presentEl('span', 'reader__page-edge'));       // the outer half, bent a little: the page's curve
  leaf.append(page);
  box.append(reader, leaf, book);
  // the leaf is drawn in the book picture's pixels, then scaled with the room
  new ResizeObserver(() => { leaf.style.scale = book.offsetWidth / 327; }).observe(book);

  const P = READER_PAGE, W = 100, H = 70;
  const cos = Math.cos(P.open * Math.PI / 180), sin = Math.sin(P.open * Math.PI / 180);
  const flat = [0, 1].map(i => (P.right[i] - P.left[i]) / 2 / cos / W);       // across the open book
  const up = [0, 1].map(i => (P.right[i] + P.left[i]) / 2 / sin / W);         // straight up from it
  const base = `matrix3d(${flat[0]},${flat[1]},0,0, ${P.down[0] / H},${P.down[1] / H},0,0, ${up[0]},${up[1]},1,0, ${P.spine[0]},${P.spine[1]},0,1)`;
  page.style.transform = `${base} rotateY(${-P.open}deg)`;

  let last = -1000;
  function turnPage() {
    const now = performance.now();
    if (now - last < 700) return;                            // one page at a time
    last = now;
    pageSound();
    if (reduceMotion) {                                      // no turn: the page only flickers
      page.style.transform = `${base} rotateY(${-P.open - 12}deg)`;
      page.animate([{ opacity: 0 }, { opacity: 0.7 }, { opacity: 0 }], { duration: 260 });
      return;
    }
    const turn = deg => `${base} rotateY(${-deg}deg)`;
    page.animate([
      { transform: turn(P.open), opacity: 0 },
      { transform: turn(P.open + 12), opacity: 1, offset: 0.12 },
      { transform: turn(168 - P.open), opacity: 1, offset: 0.9 },
      { transform: turn(180 - P.open), opacity: 0 },
    ], { duration: 500, easing: 'cubic-bezier(0.45, 0.05, 0.4, 1)' });
    // the bend: it trails behind the hand, then falls flat
    page.firstChild.animate([
      { transform: 'rotateY(0deg)' }, { transform: 'rotateY(34deg)', offset: 0.4 }, { transform: 'rotateY(16deg)', offset: 0.75 }, { transform: 'rotateY(0deg)' },
    ], { duration: 500, easing: 'ease-in-out' });
  }

  const button = presentEl('button', 'visually-hidden reader-page', 'Turn a page of her book');
  button.type = 'button';
  button.addEventListener('click', turnPage);
  inner.append(button);

  // The book's own pixels, before the steam on the window, the armchair and everything behind
  let onBook = () => false;
  book.decode().then(() => { onBook = pixelReader(book, 3, 0.3); }).catch(() => {});
  reader.decode().then(() => { onReader = pixelReader(reader, 0, 40 / 255); }).catch(() => {});
  const free = e => !e.target.closest('.note, button:not(.reads-spot)');
  const over = e => free(e) && onBook(e.clientX, e.clientY);
  const onHer = e => free(e) && !over(e) && onReader(e.clientX, e.clientY);   // the rest of her: no hand, no click for what is behind

  // Once, on Christmas Day: a whisper over her
  let whispered = after;
  try { whispered = whispered || localStorage.getItem(READER_HINT_KEY) === '1'; } catch { /* private mode: once a visit */ }
  function whisper() {
    if (whispered) return;
    whispered = true;
    try { localStorage.setItem(READER_HINT_KEY, '1'); } catch { /* fine */ }
    const hint = presentEl('p', 'star-hint reader-hint', 'shh… she’s at\nthe best part');
    placeInScene(hint, { x: R.x + R.w * 0.62, y: R.y - 0.6 });
    inner.append(hint);
    keepHintOnScreen(hint);
    setTimeout(() => hint.classList.add('is-gone'), 4200);
    setTimeout(() => hint.remove(), 5000);
  }
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => {
    inner.classList.toggle('is-over-reader', over(e));
    const her = onHer(e);
    inner.classList.toggle('is-on-reader', her);
    if (her || over(e)) whisper();
  });
  inner.addEventListener('pointerleave', () => inner.classList.remove('is-over-reader', 'is-on-reader'));
  inner.addEventListener('click', e => {
    const book = over(e);
    if (!book && !onHer(e)) return;
    e.stopPropagation();                                     // hers: the armchair and the book stack don't get it
    whisper();
    if (book) turnPage();
  }, true);
}


/* ---------- 10z. Your season at the bookshop (day 21) ----------
   A scrapbook page made of what this visitor did: a polaroid of their own shop, and one small
   keepsake for each thing they kept (all of it read from their own localStorage). The page is
   drawn on a canvas, by the same code in the card and in the story picture; only the places
   change (seasonLayout). Under it, the bookseller's last note, and for its first reading the
   shop lights up, the snow thickens and a music box plays. */

const VISITS_KEY = 'librairie-de-noel:visits';               // the days they came, [1, 4, 5…]
const CALLED_KEY = 'librairie-de-noel:santa-called';
const GIFT_SENT_KEY = 'librairie-de-noel:gift-sent';
const SEASON_BG_KEY = 'librairie-de-noel:season-bg';
const SEASON_SEEN_KEY = 'librairie-de-noel:season-seen';      // it has opened by itself once
const THANKED_KEY = 'librairie-de-noel:thanked';
const SEASON_URL = 'librairiedenoel.netlify.app';
const keepFlag = key => { try { localStorage.setItem(key, '1'); } catch { /* private mode */ } };
const hasFlag = key => { try { return localStorage.getItem(key) === '1'; } catch { return false; } };
const readSaved = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };

/* --- The nights they came --- */
// Before the visits were written down: the days that left something behind
function daysWithTraces(currentDay) {
  const days = new Set();
  const dated = (d, m, y) => days.add(Math.round((Date.UTC(y, m - 1, d) - Date.UTC(START.year, START.month - 1, START.day)) / 86400000) + 1);
  const folded = readSaved(FOLDED_KEY);
  if (Array.isArray(folded)) folded.forEach(d => days.add(d));
  [TORN_KEY, TODAY_SEEN_KEY].forEach(key => days.add(readSaved(key)));
  Object.keys(getShowResults()).forEach(d => days.add(Number(d)));
  const cracker = readSaved(CRACKER_KEY), cards = readSaved(TAROT_KEY), letter = getSantaLetter(), receipt = getReceipt();
  if (cracker) days.add(cracker.day);
  if (cards && typeof cards.when === 'string') days.add(Number(cards.when.split('/')[1]));
  const posted = letter && letter.posted.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (posted) dated(+posted[1], +posted[2], +posted[3]);
  // these have no date: the day they first appeared
  if (receipt) days.add(11);
  if (getOrnaments().length) days.add(10);
  if (escapeBest()) days.add(13);
  if (getSpinePoem().length) days.add(16);
  return [...days].filter(d => Number.isInteger(d) && d >= 1 && d <= currentDay);
}
function savedVisits() {
  const list = readSaved(VISITS_KEY);
  return Array.isArray(list) ? list.filter(d => Number.isInteger(d) && d >= 1 && d <= TOTAL_DAYS) : null;
}
// Called before anything else of today is saved. A ?day= preview isn't a visit
function recordVisit(currentDay, isPreview, after) {
  if (isPreview) return;
  const days = new Set(savedVisits() || daysWithTraces(currentDay));
  if (!after) days.add(currentDay);
  try { localStorage.setItem(VISITS_KEY, JSON.stringify([...days].sort((a, b) => a - b))); } catch { /* private mode */ }
}
function nightsVisited(currentDay) {
  return new Set([...(savedVisits() || daysWithTraces(currentDay)), currentDay]).size;
}
function escapeBest() {
  const times = Object.values(escapeStore().best || {}).filter(t => Number.isFinite(t) && t > 0);
  return times.length ? Math.min(...times) : 0;
}

/* --- The polaroid: the room as it is now --- */
// 5:4 at the room's full height: the widest cut that holds the tree and the armchair, both whole
const SEASON_VIEW = { x: 13.6, w: 100 * SCENE.height * 1.25 / SCENE.width };
async function seasonPhoto(W, token) {
  const H = W * 0.8, k = H / SCENE.height, left = SEASON_VIEW.x / 100 * SCENE.width * k;
  const c = sizedCanvas(W, H), o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  const X = x => x / 100 * SCENE.width * k - left, Y = y => y / 100 * SCENE.height * k, S = w => w / 100 * SCENE.width * k;
  const put = (img, b) => { if (img && img.naturalWidth) o.drawImage(img, X(b.x), Y(b.y), S(b.w), b.h === undefined ? S(b.w) * img.naturalHeight / img.naturalWidth : Y(b.h)); };
  const ready = img => (img ? img.decode().catch(() => {}).then(() => img) : null);
  const glow = (x, y, size, power) => {
    const g = o.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), S(size) / 2);
    [[0, '--lamp-core'], [0.3, '--lamp-mid'], [0.55, '--lamp-edge']].forEach(([at, name]) => g.addColorStop(at, token(name)));
    g.addColorStop(0.7, 'rgb(255 150 70 / 0)');
    o.save();
    o.globalCompositeOperation = 'screen';
    o.globalAlpha = power;
    o.fillStyle = g;
    o.fillRect(X(x) - S(size) / 2, Y(y) - S(size) / 2, S(size), S(size));
    o.restore();
  };

  put(await ready(document.querySelector('.scene__base')), { x: 0, y: 0, w: 100, h: 100 });
  // a little snow behind the glass
  const mask = await tarotImage('assets/window-mask.png?v=17');
  if (mask) {
    const w = S(WINDOW_GLASS.w), h = Y(WINDOW_GLASS.h), sky = sizedCanvas(w, h), s = sky.getContext('2d'), random = seededRandom(2512);
    s.fillStyle = token('--cream');
    for (let i = 0; i < 150; i++) {
      s.globalAlpha = 0.25 + random() * 0.6;
      s.beginPath();
      s.arc(random() * w, random() * h, (0.5 + random() * 1.5) * W / 1000, 0, Math.PI * 2);
      s.fill();
    }
    s.globalAlpha = 1;
    s.globalCompositeOperation = 'destination-in';
    s.drawImage(mask, 0, 0, w, h);
    o.drawImage(sky, X(WINDOW_GLASS.x), Y(WINDOW_GLASS.y));
  }
  // then every layer, from the back to the front, as it is now (the lights are always on)
  const star = await ready(document.querySelector('.tree-star'));
  for (const [name, b] of Object.entries(LAYERS)) {
    const img = document.getElementById(`layer-${name}`);
    if (!img) continue;
    const css = getComputedStyle(img), asItIs = /^armchair-|^candle-off/.test(name);
    if (asItIs ? !img.classList.contains('is-shown') && +css.opacity < 0.5 : css.display === 'none') continue;
    await ready(img);
    put(img, b);
    if (name === 'gifts') {                                  // the star and the ornaments, over the tree
      put(star, { x: STAR.x, y: STAR.y, w: STAR.w });
      for (const orn of getOrnaments()) {
        const pic = await ornamentImage(orn, token), [x, y] = ORNAMENT_HOOKS[orn.hook];
        put(pic, { x: x - ORNAMENT_W / 2, y, w: ORNAMENT_W });
      }
    }
  }
  GLOWS.forEach(g => glow(g.x, g.y, g.size, 0.9));
  glow(LAYERS.corner.glow.x, LAYERS.corner.glow.y, LAYERS.corner.glow.size, 0.9);

  // the room's own grading (style.css, .scene), a warm film and its grain
  const film = sizedCanvas(W, H), f = film.getContext('2d');
  if ('filter' in f) f.filter = 'brightness(1.16) contrast(1.05) saturate(1.16)';
  f.drawImage(c, 0, 0);
  if ('filter' in f) f.filter = 'none';
  f.globalCompositeOperation = 'soft-light';
  f.fillStyle = rgbaFromHex(token('--beam-warm'), 0.22);
  f.fillRect(0, 0, W, H);
  f.globalCompositeOperation = 'source-over';
  const random = seededRandom(2112);
  for (let i = 0; i < 26000; i++) {
    f.fillStyle = random() < 0.5 ? 'rgba(255,236,206,0.06)' : 'rgba(20,8,4,0.09)';
    f.fillRect(random() * W, random() * H, 1.5, 1.5);
  }
  return film;
}
// An ornament as a picture: its colours are CSS variables, which an <img> can't see
function ornamentImage(orn, token) {
  return svgImage(flatSVG(`orn-${orn.shape}-${orn.colour}-${orn.pattern}`, () =>
    ornamentSVG(orn).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="444" ')
      .replace(/var\((--[\w-]+)\)/g, (all, name) => (name === '--h-wall' ? all : token(name)))));
}

/* --- The keepsakes: each one a small drawing in its own units, w × h --- */
function seasonKeepsakes(token) {
  const ink = token('--ink'), red = token('--stamp-red'), list = [];
  const add = (name, says, w, h, draw, more = {}) => list.push({ name, says, w, h, draw, ...more });
  const mono = (size, bold = true) => `${bold ? 'bold ' : ''}${size}px "Courier Prime"`;
  const say = (o, text, x, y, font, { color = ink, max = 0, align = 'center', family = '', size = 0, weight = '' } = {}) => {
    if (max) fitFont(o, text, max, size, family, weight); else o.font = font;
    o.fillStyle = color;
    o.textAlign = align;
    o.textBaseline = 'alphabetic';
    o.fillText(text, x, y);
  };
  const paper = (o, w, h, color, r = 2) => { o.fillStyle = color; o.beginPath(); o.roundRect(0, 0, w, h, r); o.fill(); };

  const receipt = getReceipt();
  if (receipt) {
    add('receipt', `the reading receipt, ${receipt.books} ${receipt.books === 1 ? 'book' : 'books'}`, 216, 236, (o, w, h) => {
      o.fillStyle = token('--receipt-paper');
      o.beginPath();
      o.moveTo(0, 7);
      for (let i = 0; i <= 18; i++) o.lineTo(i * w / 18, i % 2 ? 0 : 7);
      for (let i = 18; i >= 0; i--) o.lineTo(i * w / 18, i % 2 ? h : h - 7);
      o.fill();
      const dark = token('--receipt-ink');
      say(o, 'READING RECEIPT', w / 2, 46, mono(20), { color: dark });
      say(o, '- - - - - - - - -', w / 2, 68, mono(18, false), { color: dark });
      say(o, 'TOTAL', w / 2, 98, mono(22), { color: dark });
      say(o, String(receipt.books), w / 2, 156, '', { color: dark, max: 180, size: 62, family: 'Gloock' });
      say(o, receipt.books === 1 ? 'book' : 'books', w / 2, 182, mono(22), { color: dark });
      o.fillStyle = dark;
      receiptBars(receipt).forEach(([x, bw]) => o.fillRect(30 + x * 1.56, 196, bw * 1.56, 22));
    });
  }

  const shows = Object.values(getShowResults()).filter(r => r && Array.isArray(r.hearts) && r.hearts.length === 5 && r.hearts.every(h => Number.isInteger(h) && h >= 0 && h <= 3));
  if (shows.length) {
    const score = Math.max(...shows.map(r => showScore(r.hearts)));
    add('ticket', `a cinema ticket, best score ${score} out of 15`, 300, 168, (o, w, h) => {
      const card = token('--ticket-ink');
      ticketPath(o, w, h, 8, 52, 9);
      o.fillStyle = token('--ticket-paper');
      o.fill();
      o.strokeStyle = card;
      o.lineWidth = 1.5;
      o.strokeRect(62, 10, w - 72, h - 20);
      o.setLineDash([3, 5]);
      o.beginPath(); o.moveTo(52, 14); o.lineTo(52, h - 14); o.stroke();
      o.setLineDash([]);
      o.save();
      o.translate(35, h / 2);
      o.rotate(-Math.PI / 2);
      say(o, 'ADMIT ONE', 0, 0, mono(19), { color: card });
      o.restore();
      say(o, 'NOW SHOWING', 176, 48, '27px Gloock', { color: card });
      say(o, `${score}/15`, 176, 108, '56px Gloock', { color: card });
      const heart = new Path2D(HEART_PATH), full = Math.round(score / 3);
      for (let i = 0; i < 5; i++) {
        o.save();
        o.translate(102 + i * 30, 122);
        o.fillStyle = o.strokeStyle = card;
        o.lineWidth = 1.6;
        if (i < full) o.fill(heart); else o.stroke(heart);
        o.restore();
      }
    });
  }

  const best = escapeBest();
  if (best) {
    add('escape', `lights out, best escape ${mmss(best)}`, 204, 238, (o, w, h, art) => {
      paper(o, w, h, token('--polaroid'));
      if (art) o.drawImage(art, 12, 12, 180, 146);
      say(o, 'LIGHTS OUT', w / 2, 184, mono(20));
      o.save();
      o.translate(w / 2, 210);
      o.rotate(-0.05);
      say(o, `ESCAPED ${mmss(best)}`, 0, 8, mono(21), { color: red });
      o.restore();
    }, { art: async () => {
      const torch = document.getElementById('layer-flashlight'), full = escapePhoto(document.querySelector('.scene__base'), torch, token);
      const cut = sizedCanvas(540, 438);
      cut.getContext('2d').drawImage(full, 0, POL_PHOTO * 0.17, POL_PHOTO, POL_PHOTO * 146 / 180, 0, 0, 540, 438);
      return cut;
    } });
  }

  const cracker = readSaved(CRACKER_KEY), fortune = cracker && CRACKER_FORTUNES[cracker.fortune];
  if (fortune) {
    add('fortune', `a cracker fortune: ${fortune}`, 312, 152, (o, w, h) => {
      paper(o, w, h, token('--cracker-inside'));
      const crown = CROWN_COLOURS.includes(cracker.crown) ? cracker.crown : 'bordeaux';
      o.save();
      o.translate(16, 13);                                   // in the corner, clear of the tape
      o.scale(0.26, 0.26);
      o.fillStyle = token(`--crown-${crown}`);
      o.beginPath();
      crownPoints().forEach(([x, y]) => o.lineTo(x, y));
      o.fill();
      o.restore();
      let size = 25, lines;
      do { size--; o.font = `italic ${size}px "Instrument Serif"`; lines = wrapText(o, fortune, w - 34); } while (lines.length > 4 || lines.length * size * 1.1 > h - 50);
      const top = 44 + (h - 54 - lines.length * size * 1.1) / 2 + size * 0.85;
      lines.forEach((l, i) => say(o, l, w / 2, top + i * size * 1.1, o.font));
    });
  }

  if (hasFlag(CALLED_KEY)) {
    add('telegram', 'a telegram: Santa called', 290, 172, (o, w, h) => {
      paper(o, w, h, token('--telegram'));
      say(o, 'TÉLÉGRAMME', w / 2, 40, mono(25));
      o.fillStyle = ink;
      o.fillRect(20, 52, w - 40, 2);
      o.fillRect(20, 57, w - 40, 1);
      o.save();
      o.translate(w / 2, 96);
      o.rotate(-0.02);
      o.shadowColor = token('--strip-shadow');
      o.shadowBlur = 4;
      o.fillStyle = token('--telegram-strip');
      o.fillRect(-122, -21, 244, 40);
      o.shadowColor = 'transparent';
      say(o, 'SANTA CALLED', -14, 7, mono(25));
      o.strokeStyle = red;
      o.lineWidth = 3.4;
      o.lineCap = o.lineJoin = 'round';
      o.beginPath(); o.moveTo(90, -1); o.lineTo(97, 8); o.lineTo(111, -13); o.stroke();
      o.restore();
      say(o, '— Santa', w - 24, 152, 'italic 34px "Instrument Serif"', { align: 'right' });
    });
  }

  const letter = getSantaLetter();
  if (letter) {
    add('letter', `your letter to Santa${letter.from ? `, from ${letter.from}` : ''}`, 296, 176, (o, w, h, art) => {
      if (art) o.drawImage(art, 0, 0, w, h); else paper(o, w, h, token('--envelope'));
      if (letter.from) say(o, `from ${letter.from}`, 18, h - 16, '', { max: 250, size: 24, family: '"Homemade Apple"', align: 'left' });
    }, { art: async () => {                                  // the real envelope's stamp and postmark, a larger address
      const t = santaTokens(), c = sizedCanvas(888, 528), o = c.getContext('2d');
      o.scale(3, 3);
      o.fillStyle = t.envelope;
      o.fillRect(0, 0, 296, 176);
      const stamp = await svgImage(flatSVG(`stamp-${letter.stamp}`, () => stampSVG(letter.stamp, t, [216, 256])));
      if (stamp) o.drawImage(stamp, 226, 12, 56, 66);
      o.save();
      o.globalAlpha = 0.6;
      o.globalCompositeOperation = 'multiply';
      o.drawImage(postmarkCanvas(letter.date, t.postmark), 128, 14, 165, 66);
      o.restore();
      o.fillStyle = t.ink;
      o.font = '25px "Homemade Apple"';
      o.fillText('Père Noël,', 24, letter.from ? 62 : 82);
      o.fillText('Pôle Nord', 44, letter.from ? 104 : 126);
      return c;
    } });
  }

  if (hasFlag(GIFT_SENT_KEY)) {
    add('gift', 'you sent a gift', 292, 132, (o, w, h) => {
      o.fillStyle = token('--kraft-paper');
      o.beginPath();
      o.moveTo(34, 0); o.lineTo(w - 6, 0); o.quadraticCurveTo(w, 0, w, 6); o.lineTo(w, h - 6); o.quadraticCurveTo(w, h, w - 6, h);
      o.lineTo(34, h); o.lineTo(0, h - 38); o.lineTo(0, 38); o.closePath();
      o.fill();
      o.fillStyle = token('--album');
      o.beginPath(); o.arc(24, h / 2, 8, 0, Math.PI * 2); o.fill();
      o.strokeStyle = ink;
      o.lineWidth = 1.6;
      o.stroke();
      say(o, 'you sent', 156, 56, '27px "Homemade Apple"');
      say(o, 'a gift', 140, 102, '27px "Homemade Apple"');
      o.save();
      o.translate(198, 78);
      o.scale(1.1, 1.1);
      o.strokeStyle = red;
      o.lineWidth = 2;
      o.stroke(new Path2D(HEART_PATH));
      o.restore();
    });
  }

  const hung = getOrnaments();
  if (hung.length) {
    add('ornaments', `${hung.length} ${hung.length === 1 ? 'ornament' : 'ornaments'} on the tree`, 236, 226, (o, w, h, art) => {
      paper(o, w, h, token('--letter-cream'));
      o.strokeStyle = token('--holly');
      o.lineWidth = 3;
      o.lineCap = 'round';
      const random = seededRandom(1010);
      o.beginPath(); o.moveTo(18, 32); o.quadraticCurveTo(w / 2, 14, w - 18, 34); o.stroke();
      o.lineWidth = 2;
      for (let i = 0; i < 46; i++) {                         // a sprig of the tree
        const t = i / 45, x = 18 + t * (w - 36), y = 32 - Math.sin(Math.PI * t) * 9, side = i % 2 ? 1 : -1;
        o.beginPath(); o.moveTo(x, y); o.lineTo(x + 9, y + side * (9 + random() * 6)); o.stroke();
      }
      const n = art.length;
      art.forEach((img, i) => { if (img) o.drawImage(img, w / 2 + (i - (n - 1) / 2) * 68 - 31, 26 + (i % 2) * 6, 62, 62 * 74 / 40); });
      say(o, String(hung.length), w / 2, 178, '40px Gloock');
      say(o, `${hung.length === 1 ? 'ornament' : 'ornaments'} on the tree`, w / 2, 206, 'italic 23px "Instrument Serif"');
    }, { art: () => {
      const kinds = [...new Map(hung.map(x => [`${x.shape}${x.colour}${x.pattern}`, x])).values()];
      return Promise.all(kinds.slice(0, 3).map(x => ornamentImage(x, token)));
    } });
  }

  const cards = readSaved(TAROT_KEY);
  if (cards && Array.isArray(cards.cards) && cards.cards.length === 3 && Array.isArray(cards.open) && cards.open.every(Boolean)
    && cards.cards.every(i => Number.isInteger(i) && i >= 0 && i < 12)) {
    const titles = cards.cards.map((i, deck) => TAROT_DECKS[deck].cards[i][0]);
    add('cards', `three cards for 2027: ${titles.join(', ')}`, 420, 216, (o) => {
      titles.forEach((title, i) => {
        o.save();
        o.translate(72 + i * 138, 110 + (i === 1 ? -5 : 3));
        o.rotate((i - 1) * 0.045);
        o.shadowColor = token('--strip-shadow');
        o.shadowBlur = 8;
        o.fillStyle = token('--paper');
        o.beginPath(); o.roundRect(-64, -96, 128, 192, 7); o.fill();
        o.shadowColor = 'transparent';
        o.strokeStyle = token('--tarot-gold');
        o.lineWidth = 2; o.strokeRect(-56, -88, 112, 176);
        o.lineWidth = 1; o.strokeRect(-52, -84, 104, 168);
        say(o, TAROT_NUMERALS[cards.cards[i]], 0, -56, '19px Gloock', { color: token('--tarot-numeral') });
        let size = 27, lines;
        do { size--; o.font = `${size}px Gloock`; lines = wrapText(o, title, 96); } while (size > 15 && (lines.length > 5 || lines.some(l => o.measureText(l).width > 96)));
        const top = 8 - (lines.length - 1) * size * 0.56 + size * 0.3;
        lines.forEach((l, n) => say(o, l, 0, top + n * size * 1.12, o.font, { color: token('--tarot-ink') }));
        o.restore();
      });
    }, { wide: true });
  }

  const poem = getSpinePoem();
  if (poem.length >= SPINE_MIN) {
    const books = poem.map(i => SPINES[i]), row = 39;
    add('poem', `a poem in book spines: ${spineLines(poem).join(' / ')}`, 420, books.length * row + 8, (o, w) => {
      books.forEach((b, i) => {
        const bw = 330 + (b.length - SPINE_SHORTEST) / Math.max(1, SPINE_LONGEST - SPINE_SHORTEST) * 70;
        o.save();
        o.translate(w / 2 + b.dx, 4 + row * (i + 0.5));
        o.rotate(b.tilt * 0.5 * Math.PI / 180);
        o.fillStyle = token(`--spine-${b.colour}`);
        o.beginPath(); o.roundRect(-bw / 2, -row / 2, bw, row, 3); o.fill();
        o.fillStyle = 'rgb(255 240 215 / 0.16)';
        o.fillRect(-bw / 2 + 2, -row / 2 + 1, bw - 4, 1.6);
        o.fillStyle = 'rgb(0 0 0 / 0.24)';
        o.fillRect(-bw / 2 + 2, row / 2 - 3, bw - 4, 3);
        const color = token(b.light ? '--ink' : '--cream');
        o.fillStyle = color;
        [-bw / 2 + 12, bw / 2 - 14].forEach(x => o.fillRect(x, -row / 2 + 4, 2, row - 9));
        say(o, b.title, 0, 7, '', { max: bw - 50, size: b.font === 'serif' ? 28 : 21, family: SPINE_FONT_CANVAS[b.font], weight: b.font === 'serif' ? 'italic ' : '', color });
        o.restore();
      });
    }, { wide: true });
  }
  return list;
}

/* --- The page: where everything goes --- */
const SEASON_ORDER = ['receipt', 'ornaments', 'letter', 'ticket', 'telegram', 'escape', 'fortune', 'gift'];
const SEASON_TILTS = [-3.2, 2.4, 2.8, -2, 3.4, -2.8, 1.8, -3, 2.2, -1.6, 2.6, -2.2];
// narrow: a tall page of two columns, for a phone. Otherwise a page 1000 wide: the polaroid with
// two keepsakes beside it, then rows of three; the cards and the poem want more room than the rest
function seasonLayout(pieces, narrow) {
  const W = narrow ? 560 : 1000, edge = narrow ? 18 : 34, gap = narrow ? 26 : 34;
  const small = pieces.filter(p => !p.wide).sort((a, b) => SEASON_ORDER.indexOf(a.name) - SEASON_ORDER.indexOf(b.name));
  const wide = pieces.filter(p => p.wide);
  const items = [];
  const place = (piece, cx, cy, s) => { const i = items.length; items.push({ piece, cx, cy, s, tilt: SEASON_TILTS[i % 12], tape: i % 3 }); };
  const beside = narrow ? [] : small.splice(0, 2);
  const pw = narrow ? 510 : beside.length ? 580 : 760;
  const ph = pw * (0.92 * 0.8 + 0.04 + 0.135);
  const polaroid = { w: pw, h: ph, cx: beside.length ? 40 + pw / 2 : W / 2, cy: 46 + ph / 2, tilt: beside.length ? -1.8 : -1.2 };
  if (beside.length) {
    const room = W - (60 + pw) - edge, cx = 60 + pw + room / 2 + 4;
    beside.forEach((p, i) => place(p, cx + (i ? 6 : -6), polaroid.cy + (beside.length === 1 ? 0 : (i ? 1 : -1) * 142), Math.min(room / p.w, (beside.length === 1 ? 330 : 256) / p.h, 1.4)));
  }
  let y = 46 + ph + gap + 14;
  // the rows
  const rows = [], per = narrow ? 2 : 3;
  while (small.length >= per) rows.push(small.splice(0, per));
  if (narrow) { if (small.length) rows.push(small); wide.forEach(p => rows.push([p])); }
  else if (small.length === 2 && wide.length === 2) rows.push([small[0], wide[0]], [wide[1], small[1]]);
  else if (small.length || wide.length) rows.push([...small, ...wide]);
  const weigh = p => (p.wide ? 1.5 : 1);
  rows.forEach((row, r) => {
    const total = Math.max(row.reduce((sum, p) => sum + weigh(p), 0), narrow ? 1.4 : 2.4), room = W - 2 * edge;
    const cells = row.map(p => { const w = room * weigh(p) / total; return { p, w, s: Math.min((w - 24) / p.w, (narrow ? 250 : 270) / p.h * (p.wide ? 1.15 : 1), 1.35) }; });
    const h = Math.max(...cells.map(c => c.p.h * c.s));
    let x = W / 2 - cells.reduce((sum, c) => sum + c.w, 0) / 2;
    cells.forEach((c, i) => { place(c.p, x + c.w / 2, y + h / 2 + ((i + r) % 2 ? 7 : -5), c.s); x += c.w; });
    y += h + gap;
  });
  return { W, H: Math.round(y + (narrow ? 88 : 66)), items, polaroid, foot: y };
}

// Everything the page needs, made once per opening
async function gatherSeason(currentDay) {
  await tarotFontsReady();
  await document.fonts.load('27px "Homemade Apple"').catch(() => {});
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();
  const pieces = seasonKeepsakes(token), K = 2.4;
  await Promise.all(pieces.map(async p => {
    const art = p.art ? await Promise.resolve(p.art()).catch(() => null) : null;
    p.canvas = sizedCanvas(Math.ceil((p.w + 16) * K), Math.ceil((p.h + 16) * K));
    const o = p.canvas.getContext('2d');
    o.scale(K, K);
    o.translate(8, 8);
    p.draw(o, p.w, p.h, art);
  }));
  const nights = nightsVisited(currentDay), n = pieces.length;
  const holly = await svgImage(flatSVG('season-holly', () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-34 -34 68 68" width="408" height="408">${santaArt('holly', { ...santaTokens(), holly: token('--dried-leaf'), hollyDark: token('--dried-leaf-dark'), berry: token('--stamp-red') })}</svg>`));
  return { token, pieces, nights, holly, photo: await seasonPhoto(1300, token),
    stats: `${nights} ${nights === 1 ? 'night' : 'nights'} visited · ${n} ${n === 1 ? 'keepsake' : 'keepsakes'} collected` };
}

// The page itself, R canvas pixels to a unit
function paintSeason(season, narrow, R) {
  const { token, pieces, photo, holly } = season, at = seasonLayout(pieces, narrow), { W, H } = at;
  const c = sizedCanvas(Math.round(W * R), Math.round(H * R)), o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.scale(R, R);
  // aged paper: its grain, a few old spots, darker edges, the album's punched margin line
  o.fillStyle = token('--album');
  o.fillRect(0, 0, W, H);
  o.fillStyle = o.createPattern(makeGrain('#ffffff'), 'repeat');
  o.fillRect(0, 0, W, H);
  const random = seededRandom(1925);
  o.fillStyle = token('--album-age');
  for (let i = 0; i < 46; i++) {
    o.globalAlpha = 0.05 + random() * 0.13;
    o.beginPath(); o.arc(random() * W, random() * H, 1 + random() * 4, 0, Math.PI * 2); o.fill();
  }
  o.strokeStyle = token('--album-age');
  [60, 34, 14].forEach(w => { o.globalAlpha = 0.07; o.lineWidth = w; o.strokeRect(0, 0, W, H); });
  o.globalAlpha = 0.3;
  o.lineWidth = 1;
  o.strokeRect(11, 11, W - 22, H - 22);
  o.globalAlpha = 1;

  const lay = (cx, cy, tilt, draw) => { o.save(); o.translate(cx, cy); o.rotate(tilt * Math.PI / 180); draw(); o.restore(); };
  const shadow = (blur, dy) => { o.shadowColor = token('--paper-shadow'); o.shadowBlur = blur * R; o.shadowOffsetY = dy * R; };
  // a sprig pressed in a corner, half under the polaroid
  if (holly) lay(narrow ? W - 46 : 64, narrow ? 46 : at.polaroid.cy + at.polaroid.h / 2 + 24, narrow ? 24 : -152, () => { o.globalAlpha = 0.9; shadow(3, 1); o.drawImage(holly, -58, -58, 116, 116); });

  // the polaroid, held by four photo corners
  const p = at.polaroid, m = p.w * 0.04;
  lay(p.cx, p.cy, p.tilt, () => {
    const x = -p.w / 2, y = -p.h / 2;
    shadow(16, 6);
    o.fillStyle = token('--polaroid');
    o.fillRect(x, y, p.w, p.h);
    o.shadowColor = 'transparent';
    o.drawImage(photo, x + m, y + m, p.w - 2 * m, (p.w - 2 * m) * 0.8);
    o.fillStyle = token('--ink');
    o.textAlign = 'center';
    o.textBaseline = 'alphabetic';
    fitFont(o, 'my bookshop, Christmas 2026', p.w * 0.84, Math.round(p.w * 0.053), '"Homemade Apple"');
    o.fillText('my bookshop, Christmas 2026', 0, y + p.h - p.w * 0.048);
    o.fillStyle = token('--album-corner');
    const s = p.w * 0.075;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => {
      const cx = a * (p.w / 2 + 4), cy = b * (p.h / 2 + 4);
      o.beginPath(); o.moveTo(cx, cy); o.lineTo(cx - a * s, cy); o.lineTo(cx, cy - b * s); o.fill();
    });
  });

  // the keepsakes, each under its strip of washi tape
  at.items.forEach(({ piece, cx, cy, s, tilt, tape }) => lay(cx, cy, tilt, () => {
    const w = piece.canvas.width / 2.4 * s, h = piece.canvas.height / 2.4 * s;
    shadow(9, 4);
    o.drawImage(piece.canvas, -w / 2, -h / 2, w, h);
    o.shadowColor = 'transparent';
    o.translate(0, -piece.h * s / 2 + 1);
    o.rotate((tape - 1) * 0.07 - tilt * 0.012);
    const tw = 74, th = 21;
    o.globalAlpha = 0.86;
    o.fillStyle = token(`--washi-${tape + 1}`);
    o.beginPath();                                           // torn ends
    for (let i = 0; i <= 4; i++) o.lineTo(-tw / 2 + (i % 2) * 3, -th / 2 + i * th / 4);
    for (let i = 4; i >= 0; i--) o.lineTo(tw / 2 - (i % 2) * 3, -th / 2 + i * th / 4);
    o.fill();
    o.save();
    o.clip();
    o.globalAlpha = 0.3;
    o.fillStyle = o.strokeStyle = token('--cream');
    o.lineWidth = 3;
    for (let x = -tw / 2; x < tw / 2 + 20; x += 11) {
      if (tape === 1) { o.beginPath(); o.arc(x + 4, x % 2 ? 4 : -4, 2, 0, Math.PI * 2); o.fill(); }
      else { o.beginPath(); o.moveTo(x, th / 2); o.lineTo(x + (tape ? 0 : 12), -th / 2); o.stroke(); }
    }
    o.restore();
  }));

  o.fillStyle = token('--ink');
  o.textAlign = 'center';
  o.textBaseline = 'alphabetic';
  if (!pieces.length) {                                      // nobody has touched anything yet
    fitFont(o, 'the shop is still here: start exploring ✦', W * 0.84, 30, '"Homemade Apple"');
    o.fillText('the shop is still here: start exploring ✦', W / 2, at.foot + 22);
  } else if (narrow) {
    o.font = '24px "Courier Prime"';
    season.stats.split(' · ').forEach((line, i) => o.fillText(line, W / 2, at.foot + 16 + i * 30));
  } else {
    o.font = '25px "Courier Prime"';
    o.fillText(season.stats, W / 2, at.foot + 22);
  }
  return c;
}

function paintSeasonStory(ground, season, bg, k = 1) {
  const { token } = season, light = bg === 'cream';
  const c = sizedCanvas(Math.round(STORY_W * k), Math.round(STORY_H * k)), o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ground, 0, 0, c.width, c.height);
  o.scale(k, k);
  const TOP = 282, ROOM = 1262, at = seasonLayout(season.pieces, false);
  const s = Math.min(980 / at.W, ROOM / at.H), w = at.W * s, h = at.H * s, cy = TOP + ROOM / 2;
  o.save();
  o.translate(STORY_W / 2, cy);
  o.rotate(-0.8 * Math.PI / 180);
  const page = paintSeason(season, false, s * k);
  [[60, 30, 0.45], [9, 4, 0.35]].forEach(([blur, dy, a]) => {
    o.shadowColor = `rgb(8 4 10 / ${light ? a * 0.6 : a})`;
    o.shadowBlur = blur * k;
    o.shadowOffsetY = dy * k;
    o.drawImage(page, -w / 2, -h / 2, w, h);
  });
  o.restore();
  o.fillStyle = token(light ? '--ink' : '--cream');
  o.textBaseline = 'alphabetic';
  o.font = '26px "Courier Prime"';
  tracked(o, 'MY SEASON AT LIBRAIRIE DE NOËL · 2026', STORY_W / 2, Math.max(236, cy - h / 2 - 56), 5);
  o.textAlign = 'center';
  o.font = '30px "Courier Prime"';
  o.fillText(`visit the bookshop → ${SEASON_URL}`, STORY_W / 2, 1604);
  o.globalAlpha = 0.65;
  o.font = '16px "Courier Prime"';
  tracked(o, 'DESIGNED BY @EIRINIDESIGNS', STORY_W / 2, 1646, 3);
  o.globalAlpha = 1;
  return c;
}

/* --- Silent Night, on a music box somewhere in the shop. Returns what stops it --- */
function shopMusicBox() {
  const { notes, length } = carolNotes({ ...CAROLS[0], bpm: 104 }), ctx = sound.ctx, start = ctx.currentTime + 0.3;
  const out = ctx.createGain(), soft = ctx.createBiquadFilter(), sources = [];
  out.gain.value = 0.55;
  soft.type = 'lowpass';
  soft.frequency.value = 4200;
  soft.connect(out).connect(sound.master);
  notes.forEach(({ hz, at }) => [[1, 0.13, 1.7], [3, 0.018, 0.5]].forEach(([times, peak, decay]) => {
    const osc = ctx.createOscillator(), g = ctx.createGain(), t = start + at;
    osc.frequency.value = hz * times;
    osc.detune.value = (Math.random() - 0.5) * 8;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(g).connect(soft);
    osc.start(t);
    osc.stop(t + decay + 0.02);
    sources.push(osc);
  }));
  return { length, stop() {
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    sources.forEach(s => { try { s.stop(ctx.currentTime + 0.6); } catch { /* already over */ } });
  } };
}

function setupSeason(currentDay, after) {
  const $ = id => document.getElementById(id);
  const album = $('season'), tab = $('seasonTab');
  if (!album || currentDay < 21) return;
  tab.hidden = false;
  document.querySelector('.calendar').classList.add('has-season');
  const scene = $('scene'), view = $('seasonPage'), status = $('seasonStatus'), thanks = $('seasonThanks');
  const buttons = [$('seasonStory'), $('seasonCopy')];
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  let season = null, from = null, run = 0, drawn = '';

  /* --- The album --- */
  function draw() {
    if (!season || album.hidden) return;
    const narrow = window.innerWidth < 640, css = view.clientWidth, R = css * Math.min(3, window.devicePixelRatio || 1) / (narrow ? 560 : 1000);
    if (!css || drawn === `${narrow}/${css}`) return;
    drawn = `${narrow}/${css}`;
    const page = paintSeason(season, narrow, R);
    view.width = page.width;
    view.height = page.height;
    view.getContext('2d').drawImage(page, 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(draw));
  async function open() {
    if (!album.hidden) return;
    const mine = ++run;
    from = document.activeElement;
    if (!after) keepFlag(SEASON_SEEN_KEY);
    album.hidden = false;
    album.scrollTop = 0;
    album.classList.add('is-waiting');
    tab.setAttribute('aria-expanded', 'true');
    buttons.forEach(b => { b.disabled = true; });
    album.focus({ preventScroll: true });
    const fresh = await gatherSeason(currentDay);             // read again each time: they may have done more
    if (mine !== run) return;
    season = fresh;
    drawn = '';
    draw();
    view.setAttribute('aria-label', `A scrapbook page. A polaroid: my bookshop, Christmas 2026. ${season.pieces.length ? `Around it: ${season.pieces.map(p => p.says).join('; ')}. ${season.stats}.` : 'The shop is still here: start exploring.'}`);
    album.classList.remove('is-waiting');
    buttons.forEach(b => { b.disabled = false; });
    pageSound();
    watch.observe(thanks);
  }
  function close(focus = true) {
    if (album.hidden) return;
    run++;
    album.hidden = true;
    watch.disconnect();
    tab.setAttribute('aria-expanded', 'false');
    if (focus) (from && from.isConnected && from !== document.body && !from.closest('[hidden]') ? from : tab).focus({ preventScroll: true });
  }
  tab.addEventListener('click', open);
  $('seasonClose').addEventListener('click', () => close());
  album.addEventListener('click', e => { if (e.target === album || e.target.classList.contains('season__inner')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  /* --- The first time the bookseller's note is read, on Christmas Day --- */
  const watch = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting) || after || hasFlag(THANKED_KEY)) return;
    keepFlag(THANKED_KEY);
    watch.disconnect();
    scene.classList.add('is-merry');
    album.classList.add('is-merry');                          // the dark round the album lifts, so the room is seen
    thickenSnow(10);
    setTimeout(() => { scene.classList.remove('is-merry'); album.classList.remove('is-merry'); }, 11000);
    playOnce();
  }, { root: album, threshold: 0.55 });
  // The music box: only if the sound is on and the shop is quiet. A browser may still be waiting
  // for a first tap (the album opens by itself): then it starts with that tap
  let box = null;
  const quiet = () => sound.on && !phoneUp && !scene.classList.contains('is-music') && !document.hidden;
  async function playOnce() {
    if (!quiet() || !openSound()) return;
    await Promise.race([sound.ctx.resume().catch(() => {}), wait(250)]);
    if (sound.ctx.state !== 'running') {
      document.addEventListener('pointerup', () => { if (!album.hidden) playOnce(); }, { once: true });
      return;
    }
    if (box || !quiet()) return;
    box = shopMusicBox();
    // a record or the telephone comes first
    const hush = () => { if (box && (phoneUp || scene.classList.contains('is-music'))) box.stop(); };
    const listen = new MutationObserver(hush);
    listen.observe(scene, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('phone:line', hush);
    setTimeout(() => listen.disconnect(), (box.length + 3) * 1000);
  }

  /* --- Copy --- */
  let copied = 0;
  $('seasonCopy').addEventListener('click', () => {
    const n = season.pieces.length, text = `my 21 nights at Librairie de Noël ✦ ${n ? `${n} ${n === 1 ? 'keepsake' : 'keepsakes'} · ` : ''}${SEASON_URL}`;
    const done = () => {
      $('seasonCopy').textContent = 'copied ✓';
      status.textContent = 'Copied.';
      clearTimeout(copied);
      copied = setTimeout(() => { $('seasonCopy').textContent = 'copy'; }, 2000);
    };
    const byHand = () => {
      const field = presentEl('textarea', 'visually-hidden');
      field.value = text;
      album.append(field);
      field.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* below */ }
      field.remove();
      $('seasonCopy').focus({ preventScroll: true });
      if (ok) done(); else status.textContent = 'Couldn’t copy, sorry.';
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, byHand); else byHand();
  });

  /* --- The story picture (the same system as the others) --- */
  const card = $('seasonCard'), canvas = $('seasonCanvas'), canvasCtx = canvas.getContext('2d');
  const waitNote = $('seasonWait'), zoomOpen = $('seasonZoomOpen');
  const swatches = [...card.querySelectorAll('.receipt-swatch')];
  let bg = 'shop', ground = null, blob = null, storyRun = 0;
  try { const b = localStorage.getItem(SEASON_BG_KEY); if (RECEIPT_BGS.includes(b)) bg = b; } catch { /* private mode */ }
  const showBg = () => swatches.forEach(s => s.setAttribute('aria-pressed', String(s.dataset.bg === bg)));
  const paint = k => paintSeasonStory(ground, season, bg, k);
  function fit() {
    if (card.hidden) return;
    const maxH = window.innerWidth < 900 ? window.innerHeight - 72 : window.innerHeight * 0.92, cs = getComputedStyle(card);
    const maxW = Math.min(window.innerWidth - 24, window.innerWidth < 640 ? Infinity : 720) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    for (let pass = 0; pass < 2; pass++) {
      const h = Math.floor(Math.max(200, Math.min(maxH - (card.scrollHeight - canvas.offsetHeight), maxW * 16 / 9)));
      canvas.style.height = `${h}px`;
      canvas.style.width = `${Math.round(h * 9 / 16)}px`;
    }
    const k = storyScale(canvas.offsetHeight);
    if (Math.abs(k - canvas.width / STORY_W) < 1e-6) return;
    canvas.width = Math.round(STORY_W * k);
    canvas.height = Math.round(STORY_H * k);
    if (ground) canvasCtx.drawImage(paint(k), 0, 0);
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));
  async function drawStory() {
    const mine = ++storyRun, g = await storyGround(bg);
    if (mine !== storyRun) return;
    ground = g;
    const whole = paint(1);
    blob = new Promise(resolve => whole.toBlob(resolve, 'image/png'));
    canvasCtx.drawImage(paint(canvas.width / STORY_W), 0, 0);
    waitNote.hidden = true;
    zoomOpen.hidden = false;
  }
  $('seasonStory').addEventListener('click', () => {
    close(false);
    card.hidden = false;
    ground = null;
    blob = null;
    waitNote.hidden = false;
    zoomOpen.hidden = true;
    status.textContent = '';
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
    showBg();
    fit();
    card.scrollTop = 0;
    drawStory();
    $('seasonSave').focus({ preventScroll: true });
  });
  function closeStory(back) {
    if (card.hidden) return;
    storyRun++;
    card.hidden = true;
    if (back) open(); else tab.focus({ preventScroll: true });
  }
  $('seasonBack').addEventListener('click', () => closeStory(true));
  $('seasonCardClose').addEventListener('click', () => closeStory(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeStory(false); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || storyZoom.contains(e.target)) return;
    closeStory(false);
  });
  swatches.forEach(s => s.addEventListener('click', () => {
    if (bg === s.dataset.bg) return;
    bg = s.dataset.bg;
    try { localStorage.setItem(SEASON_BG_KEY, bg); } catch { /* fine: just this visit */ }
    showBg();
    drawStory();
  }));
  zoomOpen.addEventListener('click', () => { if (ground) storyZoom.open(paint, zoomOpen); });
  $('seasonSave').addEventListener('click', async () => {
    const png = await blob;
    if (!png) return;
    const name = 'my-season-at-librairie-de-noel.png', file = new File([png], name, { type: 'image/png' }), done = $('seasonStoryStatus');
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        done.textContent = 'Saved for your story.';
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(png), a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    done.textContent = 'Saved for your story.';
  });

  /* --- On Christmas Day it opens by itself, once --- */
  if (after || hasFlag(SEASON_SEEN_KEY)) return;
  const free = () => !document.hidden && !document.body.classList.contains('is-present-view') && !document.body.classList.contains('is-lights-out') && !document.querySelector('[role="dialog"]:not([hidden])');
  (async () => {
    if (document.readyState !== 'complete') await new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
    await wait(3000);
    while (!free()) await wait(800);
    if (!hasFlag(SEASON_SEEN_KEY)) open();
  })();
}


/* ---------- 11. Start ---------- */

const { day: currentDay, isPreview, after } = getCurrentDay();   // after = the days after Christmas
recordVisit(currentDay, isPreview, after);
if (presentView.pending) document.documentElement.classList.add('is-present-loading');   // no flash of the visitor's own tree

// Light every lamp; keep the two sconces' lights so their switches can reach them
const sconceLights = {};
GLOWS.forEach(glow => {
  const light = addGlow(glow);
  if (glow.sconce) { sconceLights[glow.sconce] = light; light.classList.add('light--sconce'); }
});
buildLayers(currentDay, after);
buildInterface(currentDay, isPreview);
setupSnow(currentDay === 1);       // on Day 1 the snow itself is the new thing
setupFog(currentDay, isPreview);   // every day: write on the steamy window
setupTable(currentDay);            // the candle (day 4+) and the cup (day 5+)
setupBookmarks(currentDay);        // four hidden bookmarks (day 2+)
setupFairyLights(currentDay);      // touch a bulb to switch the fairy lights (day 3+)
const onChair = setupArmchair(currentDay);   // the upholsterer's velvet swatches (day 4+)
setupWish(currentDay);             // a paper plane to send a wish over Paris (day 4+)
setupReads(currentDay, onChair);   // tonight's read: the book stack's quiz (day 5+)
setupStreetLife(currentDay);       // a car passing, windows across the street (day 5+)
setupCat(currentDay);              // Madeleine, the shop cat: pet her (day 6+)
setupRecordPlayer(currentDay);     // drop the needle: five records (day 7+)
setupPoinsettias(currentDay);      // two étoiles de Noël on the sill (day 7+)
setupGlobe(currentDay);            // spin the globe: a Christmas tradition (day 8+)
setupTree(currentDay);             // the tree waits for its star; parcels not to peek at (day 9+)
setupReceipt(currentDay);          // print your reading receipt (day 11+)
setupPhone(currentDay);            // the telephone: not ringing yet (day 12+), the carol line (day 19+), Santa calls (day 20)
setupNowShowing(currentDay);       // now showing: guess the book behind the film (day 12+)
setupLightsOut(currentDay);        // lights out: a flashlight escape room (day 13+)
setupCracker(currentDay);          // a Christmas cracker to pull (day 14+)
setupPresentSender(currentDay);    // send a gift: a book and a letter, by link (day 15+)
setupSpinePoetry(currentDay);      // book spine poetry: stack books into a poem (day 16+)
setupSantaLetter(currentDay);      // a letter to Santa: typewriter, stickers, envelope, post box (day 17+)
setupTarot(currentDay);            // three cards for 2027: shuffle, deal, turn (day 18+)
setupReader(currentDay, after);     // someone is reading in the armchair (day 21)
setupSeason(currentDay, after);     // your season at the bookshop: the scrapbook, the thank-you (day 21)
setupPresentReceiver(currentDay);  // …and opening one (?gift=…, any day)
setupSoundToggle();
buildCalendar(currentDay, after);
setupNote(currentDay, after);
setupTodayTab(currentDay);         // phones: the slips fold under one "today" tab
setupSconces(sconceLights);
setupPanorama();

// On phones the open note sits just above the calendar. The calendar's height
// depends on the font and the countdown, so we measure it and hand it to CSS.
// (We measure the pad + countdown only: the tab beside the pad doesn't add height.)
const calendar = document.querySelector('.calendar');
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--calendar-h', `${Math.ceil(calendar.offsetHeight)}px`);
}).observe(calendar);
