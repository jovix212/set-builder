import * as L from './lib.js';

// ---------- storage ----------
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('sb.' + k);
      return v ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    localStorage.setItem('sb.' + k, JSON.stringify(v));
  },
};
let songs = store.get('songs', null);
let sets = store.get('sets', []);
let settings = Object.assign({ theme: 'dark', repeats: 'compact', secondLang: true }, store.get('settings', {}));
const saveSongs = () => store.set('songs', songs);
const saveSets = () => store.set('sets', sets);
const saveSettings = () => store.set('settings', settings);

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const today = () => new Date().toISOString().slice(0, 10);

if (!songs) {
  songs = [
    {
      id: uid(),
      title: 'Amazing Grace',
      aka: ['奇异恩典'],
      artist: 'John Newton (public domain)',
      key: 'G',
      tempo: '72',
      ccli: '22025',
      source: 'Public domain hymn, sample song',
      sourceDate: today(),
      body: `{c: Intro}
[G] [C] [G] [D]

{c: Verse 1}
A[G]mazing [G7]grace how [C]sweet the [G]sound
That [G]saved a wretch like [D]me
I [G]once was [G7]lost but [C]now am [G]found
Was [Em]blind but [D]now I [G]see

{c: Verse 2}
'Twas [G]grace that [G7]taught my [C]heart to [G]fear
And [G]grace my fears re[D]lieved
How [G]precious [G7]did that [C]grace ap[G]pear
The [Em]hour I [D]first be[G]lieved

{c: Verse 3}
When [G]we've been [G7]there ten [C]thousand [G]years
Bright [G]shining as the [D]sun
We've [G]no less [G7]days to [C]sing God's [G]praise
Than [Em]when we'd [D]first be[G]gun`,
    },
  ];
  saveSongs();
}

// ---------- version ----------
// Versioning (Jx's rule): 0.0X for a new feature Jx asks for; fixes and refinements to it are 0.0X.Y.
const APP_VERSION = '0.06.4';
const CHANGELOG = [
  {
    v: '0.06.4', date: '2026-12-21', title: 'Share links open on every iPad and iPhone',
    items: [
      ['fixed', 'Some share links said "damaged or incomplete" on an iPad or iPhone with older software, because it could not unpack them. The app now unpacks them by itself, so they open on every device.'],
      ['improved', 'A share link that works past today shows its date too, not only the time.'],
    ],
  },
  {
    v: '0.06.3', date: '2026-12-09', title: 'Tab bar at the same height everywhere',
    items: [
      ['fixed', 'In the Home Screen app the tab bar sat higher on Sets and Songs than on Settings. It now sits at the same spot, just above the bottom of the screen, on every tab.'],
    ],
  },
  {
    v: '0.06.2', date: '2026-12-09', title: 'Bubbly, swipeable tab bar',
    items: [
      ['improved', 'Press the tab bar and the glass bubble swells and wobbles, like iOS.'],
      ['improved', 'Swipe left or right along the tab bar: the bubble follows your finger and snaps to the nearest tab when you let go.'],
      ['improved', 'Switching tabs slides the bubble across with a little bounce.'],
    ],
  },
  {
    v: '0.06.1', date: '2026-12-09', title: 'Real glass',
    items: [
      ['improved', 'The tab bar and the set screen\'s bottom bar look like iOS liquid glass: clear and blurred over the page, with a bright rim, a soft shine and a floating shadow.'],
    ],
  },
  {
    v: '0.06', date: '2026-12-09', title: 'Glass tab bar',
    items: [
      ['improved', 'Sets, Songs and Settings moved from the top to a floating glass tab bar at the bottom centre, easy to reach with your thumb.'],
      ['improved', 'The PDF / Go on stage bar on a set uses the same glass look. Use ‹ Sets at the top to go back from a set.'],
      ['improved', 'In landscape the tab bar is slimmer, with the icon beside the label.'],
    ],
  },
  {
    v: '0.05.1', date: '2026-12-09', title: 'Updates arrive reliably',
    items: [
      ['fixed', 'The app checks for a new version every time you open it or switch back to it. One reopen is enough.'],
      ['new', 'If a new version arrives while you are using the app, a bar at the top says "New version ready · Tap to update". It never appears or reloads on stage.'],
      ['new', 'Settings has a "Check for updates" link next to the version number.'],
      ['fixed', 'An update can no longer mix old and new files.'],
    ],
  },
  {
    v: '0.05', date: '2026-12-09', title: 'Share to another device',
    items: [
      ['new', 'Share one set (with its songs) by link. The link works for 5, 15 or 30 minutes.'],
      ['new', 'Receive in Settings: paste the link, check the list, tap Import. Nothing on the device is removed.'],
      ['new', 'Opening a share link in Safari explains how to bring it into the Home Screen app.'],
      ['removed', 'iCloud backup download and restore.'],
    ],
  },
  {
    v: '0.04', date: '2026-12-09', title: 'Stage buttons and cleaner chords',
    items: [
      ['new', 'Round buttons at the bottom of the stage: ✕ exit, − key down, + key up.'],
      ['new', 'The header shows how far you transposed on stage, like +2.'],
      ['improved', 'Chords look like a printed chart: B♭, F♯m⁷, Gsus⁴, D/F♯.'],
      ['fixed', 'Intro and bar lines such as | G / / / | D | sit on one tidy row instead of looking scrambled.'],
      ['removed', 'The hidden middle-tap menu (replaced by the buttons).'],
    ],
  },
  {
    v: '0.03', date: '2026-12-09', title: 'Cleaner charts, full screen',
    items: [
      ['fixed', 'Lines are never cut or wrapped. Every line keeps the break from the original chart.'],
      ['fixed', 'Sections played again are shown in full, not shortened to the first line.'],
      ['fixed', 'Chords like B5 or C2 are no longer mistaken for section names. Songs already saved are fixed too.'],
      ['improved', 'Landscape uses the whole screen: songs flow across columns and page sideways with the pedal or a tap.'],
      ['improved', 'Song screen is just title, key and chart.'],
      ['removed', 'ChordPro download and the extra song details (artist, tempo, CCLI and others).'],
      ['new', 'Version number and this changelog in Settings.'],
    ],
  },
  {
    v: '0.02', date: '2026-12-09', title: 'Song-first and phone-friendly',
    items: [
      ['new', 'Add songs to a set from your songs, or paste a new chart from a chord website.'],
      ['new', "Leader's flow is optional for each song. No flow plays the chart as written."],
      ['new', 'Key − / + on every song and on stage.'],
      ['improved', 'Pasted charts drop site clutter, turn Capo into the real key and read Chinese key lines.'],
      ['improved', 'Every screen redesigned for phones. Long songs scroll on a phone.'],
    ],
  },
  {
    v: '0.01', date: '2026-12-09', title: 'First version',
    items: [
      ['new', "Reads the leader's flow (repeats, Hold / Drop / Build cues, 1654 number chords, key changes)."],
      ['new', 'Transposes to the service key and shows one song per page with English and Chinese lines.'],
      ['new', 'Works offline after installing to the Home Screen. Pedal, tap and swipe to turn pages.'],
      ['new', 'PDF of the whole set as a backup.'],
    ],
  },
];

// ---------- helpers ----------
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const songById = (id) => songs.find((s) => s.id === id);
const setById = (id) => sets.find((s) => s.id === id);
const KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MINOR_KEYS = KEYS.map((k) => L.keyFromIndex(L.parseKey(k).index, true).name);
function keyOptions(selected, placeholder = 'Key') {
  const sel = L.parseKey(selected);
  const name = sel ? sel.name : '';
  return (
    `<option value="">${placeholder}</option>` +
    `<optgroup label="Major">${KEYS.map((k) => `<option value="${k}" ${k === name ? 'selected' : ''}>${keyText(k)}</option>`).join('')}</optgroup>` +
    `<optgroup label="Minor">${MINOR_KEYS.map((k) => `<option value="${k}" ${k === name ? 'selected' : ''}>${keyText(k)}</option>`).join('')}</optgroup>`
  );
}
function shiftKey(key, semis) {
  const k = L.parseKey(key);
  if (!k) return key;
  return L.keyFromIndex(k.index + semis, k.minor).name;
}
function keyStepper(cls, key) {
  return `<div class="stepper ${cls}">
    <button class="icon kdown" aria-label="Key down">−</button>
    <select class="kpick" aria-label="Key">${keyOptions(key)}</select>
    <button class="icon kup" aria-label="Key up">+</button>
  </div>`;
}
function wireStepper(el, get, set) {
  $('.kdown', el).onclick = () => { if (get()) set(shiftKey(get(), -1)); };
  $('.kup', el).onclick = () => { if (get()) set(shiftKey(get(), 1)); };
  $('.kpick', el).onchange = (e) => set(e.target.value);
}
function sortedSongs() {
  return [...songs].sort((a, b) => a.title.localeCompare(b.title));
}
function applyTheme() {
  document.documentElement.dataset.theme = settings.theme;
}
function confirmInline(btn, text) {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = '1';
  const old = btn.textContent;
  btn.textContent = text;
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = old; }, 2500);
  return false;
}
const flowItems = (text) => (text || '').split('\n').flatMap(L.parseFlowLine);

// Run again once web/system fonts have loaded (widths change when a fallback font swaps in).
function afterFonts(fn) {
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(fn));
  setTimeout(fn, 400);
}

// Chord display: B♭, F♯m⁷ style. Accidentals and extensions in superscript; "m" stays normal.
const ACC = (a) => (a === 'b' ? '♭' : a === '#' ? '♯' : '');
function fmtNote(n) {
  return esc(n[0]) + (n[1] ? `<sup class="acc">${ACC(n[1])}</sup>` : '');
}
function fmtChord(chord) {
  const c = L.parseChord(chord);
  if (!c) return esc(chord);
  let q = c.quality, minor = '';
  const mm = /^(m(?!aj)|min|mi(?!n))/.exec(q);
  if (mm) { minor = 'm'; q = q.slice(mm[0].length); }
  const ext = q ? `<sup class="ext">${esc(q.replace(/#/g, '♯').replace(/b(?=\d)/g, '♭'))}</sup>` : '';
  return fmtNote(c.root) + minor + ext + (c.bass ? '/' + fmtNote(c.bass) : '');
}
function fmtKey(k) {
  const p = L.parseKey(k);
  if (!p) return esc(k || '');
  return fmtNote(p.name.replace(/m$/, '')) + (p.minor ? 'm' : '');
}
const keyText = (k) => (k || '').replace(/^([A-G])b/, '$1♭').replace(/^([A-G])#/, '$1♯');

// ---------- router ----------
const app = $('#app');
window.addEventListener('hashchange', route);
function go(h) {
  if (location.hash === h) route();
  else location.hash = h;
}
function route() {
  stopStage();
  cleanupEmpty();
  applyTheme();
  window.scrollTo(0, 0);
  const [view, a, b] = location.hash.replace(/^#\/?/, '').split('/');
  if (view === 'library') return viewLibrary();
  if (view === 'song') return viewSong(a, b);
  if (view === 'set') return viewSet(a);
  if (view === 'add') return viewAdd(a);
  if (view === 'stage') return viewStage(a, +b || 0);
  if (view === 'print') return viewPrint(a);
  if (view === 'settings') return viewSettings();
  if (view === 'changelog') return viewChangelog();
  if (view === 'share') return viewShare(a, b);
  if (view === 'receive') return viewReceive(a);
  return viewHome();
}

// Floating glass tab bar at the bottom. Hidden on stage and on screens that have their own bottom bar.
const TAB_ICONS = {
  sets: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1.2"/><circle cx="4" cy="12" r="1.2"/><circle cx="4" cy="18" r="1.2"/>',
  library: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
};
function nav(active) {
  const tab = (id, href, label) => `<a href="${href}" draggable="false" class="${active === id ? 'on' : ''}"${active === id ? ' aria-current="page"' : ''}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICONS[id]}</svg><span>${label}</span></a>`;
  return `<nav class="tabbar" aria-label="Main"><i class="blob" aria-hidden="true"></i>
    ${tab('sets', '#/', 'Sets')}
    ${tab('library', '#/library', 'Songs')}
    ${tab('settings', '#/settings', 'Settings')}
  </nav>`;
}

// Glass bubble physics. One spring state lives across page changes, so the bubble slides
// from the old tab to the new one. Press: the bubble swells and wobbles. Drag: it follows
// your finger (stretching with speed), and on release it snaps to the nearest tab.
const bubble = { x: null, v: 0, s: 1, sv: 0, tx: 0, ts: 1, w: 0, el: null, bar: null, raf: 0, last: 0 };
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
function tabSlots(bar) {
  return [...bar.querySelectorAll('a')].map((a) => ({ a, x: a.offsetLeft, w: a.offsetWidth }));
}
function bubbleTick(t) {
  const b = bubble;
  const dt = Math.min(0.032, (t - (b.last || t)) / 1000) || 0.016;
  b.last = t;
  if (calmMotion.matches) { b.x = b.tx; b.v = 0; b.s = b.ts; b.sv = 0; }
  else {
    const kx = b.dragging ? 900 : 380, cx = b.dragging ? 38 : 22; // slightly bouncy slide
    b.v += (kx * (b.tx - b.x) - cx * b.v) * dt; b.x += b.v * dt;
    const ks = 520, cs = 11; // wobbly scale
    b.sv += (ks * (b.ts - b.s) - cs * b.sv) * dt; b.s += b.sv * dt;
  }
  if (b.el) {
    const stretch = Math.min(0.28, Math.abs(b.v) / 2600); // jelly: stretch along the motion
    const sx = b.s * (1 + stretch), sy = b.s * (1 - stretch * 0.6) + (b.s - b.ts) * -0.35; // wobble squashes the other way
    b.el.style.width = b.w + 'px';
    b.el.style.transform = `translateX(${b.x.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
  }
  const moving = Math.abs(b.tx - b.x) > 0.3 || Math.abs(b.v) > 2 || Math.abs(b.ts - b.s) > 0.002 || Math.abs(b.sv) > 0.02;
  b.raf = moving || b.dragging ? requestAnimationFrame(bubbleTick) : 0;
  if (!b.raf) b.last = 0;
}
function kickBubble() { if (!bubble.raf) bubble.raf = requestAnimationFrame(bubbleTick); }
function initTabbar(bar) {
  const b = bubble;
  b.bar = bar; b.el = $('.blob', bar);
  const place = () => {
    const slots = tabSlots(bar);
    const on = slots.find((t) => t.a.classList.contains('on')) || slots[0];
    b.w = on.w; b.tx = on.x;
    if (b.x === null) b.x = on.x;
    kickBubble();
  };
  place();
  bar.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const slots = tabSlots(bar);
    const r = bar.getBoundingClientRect();
    const minX = slots[0].x, maxX = slots[slots.length - 1].x;
    const nearest = (x) => slots.reduce((best, t) => (Math.abs(t.x - x) < Math.abs(best.x - x) ? t : best));
    const follow = (cx) => {
      let x = cx - r.left - b.w / 2;
      if (x < minX) x = minX - Math.sqrt(minX - x) * 2; // rubber band past the ends
      if (x > maxX) x = maxX + Math.sqrt(x - maxX) * 2;
      b.tx = x;
      const hot = nearest(x);
      slots.forEach((t) => t.a.classList.toggle('hot', t === hot));
    };
    b.dragging = true; b.ts = 1.32; b.sv += 3; // swell with a little kick
    bar.classList.add('dragging');
    bar.setPointerCapture(e.pointerId);
    follow(e.clientX);
    kickBubble();
    const move = (ev) => follow(ev.clientX);
    const end = (ev) => {
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', end);
      bar.removeEventListener('pointercancel', end);
      b.dragging = false; b.ts = 1; b.sv -= 4; // let go: settles with a wobble
      bar.classList.remove('dragging');
      slots.forEach((t) => t.a.classList.remove('hot'));
      const target = ev.type === 'pointercancel' ? slots.find((t) => t.a.classList.contains('on')) : nearest(b.tx);
      b.tx = target.x;
      kickBubble();
      if (target && !target.a.classList.contains('on')) {
        if (navigator.vibrate) navigator.vibrate(8);
        location.hash = target.a.getAttribute('href');
      }
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  });
  bar.addEventListener('dragstart', (e) => e.preventDefault());
  // the pointer handler does the navigation; keep links working for keyboards
  bar.addEventListener('click', (e) => { if (e.detail > 0) e.preventDefault(); });
}
new MutationObserver(() => {
  const bar = $('.tabbar', app);
  if (bar && bar !== bubble.bar) initTabbar(bar);
  if (!bar) bubble.bar = bubble.el = null;
}).observe(document.getElementById('app'), { childList: true });
addEventListener('resize', () => { if (bubble.bar) { const on = tabSlots(bubble.bar).find((t) => t.a.classList.contains('on')); if (on) { bubble.w = on.w; bubble.tx = bubble.x = on.x; kickBubble(); } } });

// ---------- home: sets ----------
function viewHome() {
  const list = [...sets].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  app.innerHTML = `${nav('sets')}
  <main class="page">
    <div class="pagehead"><h1>Sets</h1><button class="primary" id="new">＋ New set</button></div>
    ${list.length ? '' : '<p class="muted">No sets yet. Make one for the next service, then add the songs.</p>'}
    <ul class="list">${list
      .map(
        (s) => `<li><a class="item" href="#/set/${s.id}">
          <span class="item-main"><b>${esc(s.name || 'Untitled set')}</b><span class="muted">${esc(s.date || '')} · ${s.songs.length} song${s.songs.length === 1 ? '' : 's'}</span></span>
          <span class="chev">›</span></a></li>`
      )
      .join('')}</ul>
  </main>`;
  $('#new').onclick = () => {
    const s = { id: uid(), name: 'Sunday service', date: nextSunday(), songs: [] };
    sets.push(s);
    saveSets();
    go('#/set/' + s.id);
  };
}
function nextSunday() {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return d.toISOString().slice(0, 10);
}

// ---------- set ----------
const openFlow = new Set(); // "setId:index" of flow editors left open
function viewSet(id) {
  const set = setById(id);
  if (!set) return go('#/');
  app.innerHTML = `${nav('sets')}
  <main class="page with-actionbar">
    <a class="back" href="#/">‹ Sets</a>
    <input class="title-input" id="name" value="${esc(set.name)}" aria-label="Set name" placeholder="Set name">
    <input type="date" id="date" value="${esc(set.date || '')}" aria-label="Date">
    <ol class="songs">${set.songs.map((it, i) => songCard(set, it, i)).join('')}</ol>
    ${set.songs.length ? '' : '<p class="muted">No songs yet. Add the first one.</p>'}
    <a class="button wide addsong" href="#/add/${set.id}">＋ Add song</a>
    <div class="row between"><a class="button" href="#/share/set/${set.id}">Share this set</a><button class="link danger" id="del">Delete this set</button></div>
  </main>
  <div class="actionbar">
    <a class="button" href="#/print/${set.id}">PDF</a>
    <a class="button primary grow" href="#/stage/${set.id}/${set.songs.length ? 1 : 0}">Go on stage ▶</a>
  </div>`;

  $('#name').oninput = (e) => { set.name = e.target.value; saveSets(); };
  $('#date').onchange = (e) => { set.date = e.target.value; saveSets(); };
  $('#del').onclick = (e) => {
    if (!confirmInline(e.target, 'Tap again to delete the set')) return;
    sets = sets.filter((s) => s !== set);
    saveSets();
    go('#/');
  };

  app.querySelectorAll('.songcard').forEach((card) => {
    const i = +card.dataset.i;
    const it = set.songs[i];
    const song = songById(it.songId);
    const rerender = () => { saveSets(); const y = window.scrollY; viewSet(id); window.scrollTo(0, y); };
    wireStepper($('.stepper', card), () => it.key || (song && song.key), (k) => { it.key = k; rerender(); });
    $('.up', card).onclick = () => { if (i > 0) { set.songs.splice(i - 1, 0, set.songs.splice(i, 1)[0]); rerender(); } };
    $('.down', card).onclick = () => { if (i < set.songs.length - 1) { set.songs.splice(i + 1, 0, set.songs.splice(i, 1)[0]); rerender(); } };
    $('.rm', card).onclick = (e) => { if (!confirmInline(e.target, '✓?')) return; set.songs.splice(i, 1); rerender(); };
    $('.flowtoggle', card).onclick = () => {
      const k = id + ':' + i;
      openFlow.has(k) ? openFlow.delete(k) : openFlow.add(k);
      rerender();
      if (openFlow.has(k)) $(`.songcard[data-i="${i}"] .flow`)?.focus();
    };
    const ta = $('.flow', card);
    if (ta) {
      ta.oninput = () => { it.flowText = ta.value; saveSets(); };
      ta.onchange = () => rerender();
      $('.clearflow', card).onclick = () => { it.flowText = ''; openFlow.delete(id + ':' + i); rerender(); };
    }
    card.querySelectorAll('[data-note]').forEach((b) => {
      b.onclick = () => {
        const lines = it.flowText.split('\n');
        lines[+b.dataset.note] = 'Note: ' + lines[+b.dataset.note].trim();
        it.flowText = lines.join('\n');
        rerender();
      };
    });
  });
}

function songCard(set, it, i) {
  const song = songById(it.songId);
  const key = it.key || (song && song.key) || '';
  const hasFlow = !!(it.flowText || '').trim();
  const isOpen = openFlow.has(set.id + ':' + i);
  const warnings = [];
  let strip = '';
  if (song) {
    const lines = (it.flowText || '').split('\n');
    const items = [];
    lines.forEach((ln, idx) => {
      for (const x of L.parseFlowLine(ln)) {
        items.push(x);
        if (x.kind === 'unknown') warnings.push(`<li>Not sure what <q>${esc(x.text)}</q> means. <button class="small" data-note="${idx}">Show it as a note</button></li>`);
      }
    });
    const blocks = L.resolveFlow(song, hasFlow ? items : null, key);
    strip = L.flowStrip(blocks).map((t) => `<span class="chip">${esc(t)}</span>`).join('');
    for (const b of blocks) if (b.kind === 'section' && b.missing) warnings.push(`<li>${esc(b.label)} isn't in the chart. <a href="#/song/${song.id}/${set.id}">Edit the song</a></li>`);
  }
  return `<li class="card songcard" data-i="${i}">
    <div class="sc-head">
      <span class="num">${i + 1}</span>
      <a class="sc-title" href="${song ? `#/song/${song.id}/${set.id}` : '#'}">
        <b>${esc(song ? song.title : 'Missing song')}</b>
        <span class="muted">${esc(song && song.aka && song.aka.length ? song.aka[0] : song && song.artist ? song.artist : '')}</span>
      </a>
      <span class="sc-move">
        <button class="icon up" aria-label="Move up">↑</button><button class="icon down" aria-label="Move down">↓</button><button class="icon rm" aria-label="Remove from set">✕</button>
      </span>
    </div>
    <div class="sc-row">
      ${keyStepper('', key)}
      ${song && song.key && song.key !== key ? `<span class="muted small">orig ${esc(song.key)}</span>` : ''}
    </div>
    <div class="sc-flow">
      <div class="flowlabel"><span class="muted small">${hasFlow ? "Leader's flow" : 'Chart order'}</span>
        <button class="link flowtoggle">${isOpen ? 'Done' : hasFlow ? 'Edit flow' : "＋ Paste leader's flow"}</button></div>
      <div class="strip">${strip}</div>
      ${isOpen ? `<textarea class="flow" rows="${Math.min(20, Math.max(5, (it.flowText || '').split('\n').length + 1))}" placeholder="Paste the flow for this song, e.g.&#10;Intro&#10;Verse 1&#10;Chorus x 2&#10;Bridge Hold D&#10;F# Raise to B key">${esc(it.flowText || '')}</textarea>
        <div class="row"><span class="muted small grow">Leave empty to play the chart as written.</span>${hasFlow ? '<button class="small clearflow">Clear flow</button>' : ''}</div>` : ''}
    </div>
    ${warnings.length ? `<ul class="warn">${warnings.join('')}</ul>` : ''}
  </li>`;
}

// ---------- add a song to a set ----------
function viewAdd(setId) {
  const set = setById(setId);
  if (!set) return go('#/');
  app.innerHTML = `${nav('sets')}
  <main class="page">
    <a class="back" href="#/set/${set.id}">‹ ${esc(set.name || 'Set')}</a>
    <h1>Add a song</h1>
    <button class="primary wide" id="newpaste">＋ New song: paste chords from a website</button>
    <input id="q" type="search" placeholder="Or search your songs" autocomplete="off">
    <ul class="list" id="list"></ul>
  </main>`;
  const draw = () => {
    const q = L.normTitle($('#q').value);
    const list = sortedSongs().filter((s) => !q || L.normTitle([s.title, ...(s.aka || []), s.artist || ''].join(' ')).includes(q));
    $('#list').innerHTML = list.length
      ? list
          .map((s) => `<li><button class="item" data-id="${s.id}"><span class="item-main"><b>${esc(s.title)}</b><span class="muted">${esc([...(s.aka || []), s.artist].filter(Boolean).join(' · '))}</span></span><span class="keybadge">${esc(s.key || '')}</span><span class="chev">＋</span></button></li>`)
          .join('')
      : `<li class="muted">No songs match. Use "New song" above to paste its chart.</li>`;
    $('#list').querySelectorAll('[data-id]').forEach((b) => {
      b.onclick = () => {
        const s = songById(b.dataset.id);
        set.songs.push({ songId: s.id, key: s.key || '', flowText: '' });
        saveSets();
        go('#/set/' + set.id);
      };
    });
  };
  $('#q').oninput = draw;
  draw();
  $('#newpaste').onclick = () => {
    const s = { id: uid(), title: '', aka: [], key: '', body: '', sourceDate: today() };
    songs.push(s);
    saveSongs();
    set.songs.push({ songId: s.id, key: '', flowText: '', fresh: true });
    saveSets();
    go(`#/song/${s.id}/${set.id}`);
  };
}

// ---------- library ----------
function viewLibrary() {
  app.innerHTML = `${nav('library')}
  <main class="page">
    <div class="pagehead"><h1>Songs</h1><button class="primary" id="new">＋ New song</button></div>
    <input id="q" type="search" placeholder="Search English or Chinese title, or artist" autocomplete="off">
    <ul class="list" id="list"></ul>
  </main>`;
  const draw = () => {
    const q = L.normTitle($('#q').value);
    $('#list').innerHTML = sortedSongs()
      .filter((s) => !q || L.normTitle([s.title, ...(s.aka || []), s.artist || ''].join(' ')).includes(q))
      .map((s) => `<li><a class="item" href="#/song/${s.id}"><span class="item-main"><b>${esc(s.title || 'Untitled')}</b><span class="muted">${esc([...(s.aka || []), s.artist].filter(Boolean).join(' · '))}</span></span><span class="keybadge">${esc(s.key || '')}</span><span class="chev">›</span></a></li>`)
      .join('');
  };
  $('#q').oninput = draw;
  draw();
  $('#new').onclick = () => {
    const s = { id: uid(), title: '', aka: [], key: '', body: '', sourceDate: today() };
    songs.push(s);
    saveSongs();
    go('#/song/' + s.id);
  };
}

// ---------- song ----------
function viewSong(id, setId) {
  const song = songById(id);
  if (!song) return go(setId ? '#/set/' + setId : '#/library');
  const set = setId ? setById(setId) : null;
  const setItem = set ? set.songs.find((x) => x.songId === song.id) : null;
  let previewKey = (setItem && setItem.key) || song.key;
  let showPaste = !song.body;
  const back = set ? `#/set/${set.id}` : '#/library';

  app.innerHTML = `${nav(set ? 'sets' : 'library')}
  <main class="page">
    <div class="row between"><a class="back" href="${back}">‹ ${esc(set ? set.name || 'Set' : 'Songs')}</a><span class="muted small" id="saved"></span></div>
    <div class="titlerow">
      <input class="title-input" id="title" value="${esc(song.title)}" placeholder="Song title">
      <label class="keyfield"><span class="muted small">Original key</span><select id="key">${keyOptions(song.key)}</select></label>
    </div>
    <section class="card" id="paste" ${showPaste ? '' : 'hidden'}>
      <h2>Paste chords &amp; lyrics</h2>
      <p class="muted small">Open the version you want on a chord website, select the whole chart, copy, and paste it here. Ads, tuning lines and links are removed. If the site says Capo, the chords are moved up so you play in the real key. Chinese lines under English lines (or the other way round) are kept as the second language.</p>
      <textarea id="import" rows="10" placeholder="Paste here"></textarea>
      <input id="srcurl" type="url" inputmode="url" placeholder="Link to that page (so you remember the source)" value="${esc(/^https?:/.test(song.source || '') ? song.source : '')}">
      <div class="row"><button class="primary grow" id="convert">Use this chart</button>${song.body ? '<button id="cancelpaste">Cancel</button>' : ''}</div>
    </section>
    <p class="found" id="found"></p>
    <section id="previewwrap" ${song.body ? '' : 'hidden'}>
      <div class="row between wrap">
        <b>Preview</b>
        <div class="row">${keyStepper('pstep', previewKey)}</div>
      </div>
      <div class="preview" id="preview"></div>
      <button class="link" id="repaste">Paste a different version</button>
    </section>
    <details class="card" id="raw">
      <summary><b>Edit chart text</b> <span class="muted small">fix a chord or a lyric</span></summary>
      <p class="muted small">[G] is a chord, placed just before the word it falls on. {c: Chorus} starts a section. A line starting with &gt; is the second-language line.</p>
      <textarea id="body" rows="18" spellcheck="false">${esc(song.body || '')}</textarea>
    </details>
    <button class="link danger" id="del">Delete this song</button>
  </main>
  ${set ? `<div class="actionbar"><a class="button primary grow" href="${back}">Done</a></div>` : ''}`;
  if (set) $('main').classList.add('with-actionbar');

  const save = () => {
    song.title = $('#title').value.trim();
    const newKey = $('#key').value;
    if (newKey !== song.key) {
      if (setItem && (!setItem.key || setItem.key === song.key)) setItem.key = newKey;
      if (!previewKey || previewKey === song.key) previewKey = newKey;
      song.key = newKey;
      if (set) saveSets();
    }
    song.body = $('#body').value;
    saveSongs();
    $('#saved').textContent = 'Saved ✓';
    preview();
  };
  const preview = () => {
    $('#previewwrap').hidden = !song.body;
    if (!song.body) return;
    const blocks = L.resolveFlow(song, null, previewKey || song.key);
    const pv = $('#preview');
    pv.innerHTML = `<div class="pinner">${renderBlocks(blocks, { repeats: 'full' })}</div>`;
    // shrink the text so the longest line fits: lines are never cut
    const fitPreview = () => {
      const inner = pv.firstElementChild;
      if (!inner) return;
      inner.style.fontSize = '17px';
      let widest = 0;
      inner.querySelectorAll('.ln').forEach((e) => { widest = Math.max(widest, e.offsetWidth); });
      const avail = inner.clientWidth;
      if (widest > avail) inner.style.fontSize = Math.max(9, Math.floor((17 * avail) / widest)) + 'px';
    };
    fitPreview();
    afterFonts(fitPreview);
    $('.pstep .kpick').innerHTML = keyOptions(previewKey || song.key);
  };
  $('#title').oninput = save;
  $('#body').oninput = save;
  $('#key').onchange = save;
  wireStepper($('.pstep'), () => previewKey || song.key, (k) => {
    previewKey = k;
    if (setItem) { setItem.key = k; saveSets(); }
    preview();
  });
  const setPaste = (on) => { showPaste = on; $('#paste').hidden = !on; $('#previewwrap').hidden = on || !song.body; };
  $('#repaste').onclick = () => { setPaste(true); $('#import').focus(); };
  if ($('#cancelpaste')) $('#cancelpaste').onclick = () => setPaste(false);
  $('#convert').onclick = () => {
    const text = $('#import').value;
    if (!text.trim()) return;
    const { meta, body } = L.importChart(text);
    if (!body.trim()) { $('#found').textContent = "Couldn't find chords or lyrics in that text."; return; }
    if (meta.title && !$('#title').value.trim()) $('#title').value = meta.title;
    if (meta.key) $('#key').innerHTML = keyOptions(meta.key);
    const url = $('#srcurl').value.trim() || meta.source || '';
    if (url) { song.source = url; song.sourceDate = today(); }
    $('#body').value = body;
    $('#import').value = '';
    if (!$('#title').value.trim()) $('#title').value = 'New song';
    const bits = [`${meta.sections || 0} section${meta.sections === 1 ? '' : 's'}`];
    if (meta.key) bits.push(`key ${meta.key}${meta.keyGuessed ? ' (guessed from the first chord, change it next to the title if wrong)' : ''}`);
    if (meta.capo) bits.push(`capo ${meta.capo}, so chords were moved up ${meta.capo} semitone${meta.capo > 1 ? 's' : ''}`);
    $('#found').textContent = 'Found ' + bits.join(', ') + '.';
    if (setItem) setItem.key = meta.key || setItem.key;
    previewKey = (setItem && setItem.key) || meta.key || previewKey;
    save();
    setPaste(false);
  };
  $('#del').onclick = (e) => {
    if (!confirmInline(e.target, 'Tap again to delete the song')) return;
    songs = songs.filter((s) => s !== song);
    for (const st of sets) st.songs = st.songs.filter((x) => x.songId !== song.id);
    saveSongs();
    saveSets();
    go(back);
  };
  // a brand-new song from "Add song": leave it out of the set if nothing was pasted
  if (setItem && setItem.fresh) {
    delete setItem.fresh;
    saveSets();
  }
  preview();
}

// ---------- rendering ----------
function renderLine(ln, semis, flats, opts) {
  if (ln.kind === 'blank') return '<div class="gap"></div>';
  if (ln.kind === 'comment') return `<div class="cue">${esc(ln.text)}</div>`;
  if (ln.kind === 'tr') return opts.secondLang === false ? '' : `<div class="tr">${esc(ln.text)}</div>`;
  if (ln.kind === 'chords') {
    // chords with bar symbols (| / x2) on one row, evenly spaced
    const parts = [];
    for (const sg of ln.segs) {
      if (sg.chord) parts.push(`<span class="c">${fmtChord(L.transposeChord(sg.chord, semis, flats))}</span>`);
      for (const tok of (sg.text || '').trim().split(/\s+/).filter(Boolean)) parts.push(`<span class="sym">${esc(tok)}</span>`);
    }
    return `<div class="ln chords-only">${parts.join('')}</div>`;
  }
  const has = ln.segs.some((s) => s.chord);
  if (!has) return `<div class="ln"><span class="t">${esc(ln.segs.map((s) => s.text).join(''))}</span></div>`;
  return `<div class="ln has">${ln.segs
    .map((s) => `<span class="sg"><span class="c">${s.chord ? fmtChord(L.transposeChord(s.chord, semis, flats)) : ''}</span><span class="t">${esc(s.text) || (s.chord ? '&nbsp;' : '')}</span></span>`)
    .join('')}</div>`;
}

function renderBlocks(blocks, opts = {}) {
  const repeats = 'full'; // sections are always shown in full
  const secondLang = opts.secondLang ?? settings.secondLang;
  return blocks
    .map((b) => {
      if (b.kind === 'note') return `<div class="blk note ${b.unknown ? 'unk' : ''}">${esc(b.text)}</div>`;
      if (b.kind === 'keychange')
        return `<div class="blk keychange">↑ Key ${fmtKey(b.key)}${b.leadIn.length ? ` <span class="lead">via ${b.leadIn.map(fmtChord).join(' ')}</span>` : ''}${b.cues.map((c) => ` <span class="cuechip">${esc(c)}</span>`).join('')}</div>`;
      if (b.kind === 'bar') {
        const chords = b.chords.map((cs, i) => `<span class="prog"><span class="c">${cs.map(fmtChord).join(' ')}</span> <span class="nums">${esc(b.progressions[i].split('').join(' '))}</span></span>`).join(' <span class="muted">/</span> ');
        return `<div class="blk bar">${b.label ? `<span class="lbl">${esc(b.label)}</span> ` : ''}${b.cues.map((c) => `<span class="cuechip">${esc(c)}</span>`).join(' ')} ${chords}${b.mult > 1 ? ` <span class="mult">×${b.mult}</span>` : ''}${b.note ? ` <span class="noteinline">(${esc(b.note)})</span>` : ''}</div>`;
      }
      // section
      const head = `<div class="lbl">${esc(b.label)}${b.mult > 1 ? ` <span class="mult">×${b.mult}</span>` : ''}${b.key && b.repeatOf == null && b.keyChanged ? '' : ''}${b.cues.map((c) => ` <span class="cuechip">${esc(c)}</span>`).join('')}${b.note ? ` <span class="noteinline">(${esc(b.note)})</span>` : ''}</div>`;
      if (b.missing) return `<div class="blk missing">${head}<div class="muted">Not in this chart</div></div>`;
      if (b.repeatOf != null && repeats === 'compact') {
        const sum = L.chordSummary(b.section, b.semis, b.flats);
        const first = b.section.lines.find((l) => l.kind === 'lyric');
        const firstText = first ? first.segs.map((s) => s.text).join('').trim() : '';
        return `<div class="blk repeat">${head}<div class="sum">${sum.map((r) => `<span class="c">${esc(r)}</span>`).join('<span class="sep"> | </span>')}</div>${firstText ? `<div class="first">${esc(firstText)}…</div>` : ''}</div>`;
      }
      return `<div class="blk">${head}${b.section.lines.map((ln) => renderLine(ln, b.semis, b.flats, { secondLang })).join('')}</div>`;
    })
    .join('');
}

// Widest chart line at 20px. Lines never wrap, so a column must be at least this wide (scaled).
function widestLine(inner) {
  const cc = inner.style.columnCount, fs = inner.style.fontSize;
  inner.style.columnCount = 1;
  inner.style.fontSize = '20px';
  let m = 0;
  inner.querySelectorAll('.ln').forEach((e) => { m = Math.max(m, e.offsetWidth); });
  inner.style.columnCount = cc;
  inner.style.fontSize = fs;
  return m;
}

// Fit a song into the box: columns + the largest font where nothing overflows and no line is cut.
function fitBox(box, maxCols) {
  const inner = box.firstElementChild;
  const w20 = widestLine(inner);
  const W = box.clientWidth;
  let best = { size: 0, cols: 1 };
  for (let cols = 1; cols <= maxCols; cols++) {
    inner.style.columnCount = cols;
    let lo = 9, hi = 34, ok = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      inner.style.fontSize = mid + 'px';
      const colW = (W - (cols - 1) * 2 * mid) / cols; // column-gap is 2em
      const fits = (w20 * mid) / 20 <= colW + 1 && inner.scrollHeight <= box.clientHeight + 1 && inner.scrollWidth <= W + 1;
      if (fits) { ok = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (ok > best.size + 1 || (ok > best.size && cols < best.cols)) best = { size: ok, cols };
  }
  inner.style.columnCount = best.cols;
  inner.style.fontSize = (best.size || 9) + 'px';
  return { ...best, w20 };
}

// When a song can't fit one screen at a readable size:
// portrait scrolls down in one column; landscape fills the screen with columns and pages sideways.
function layoutStage(box, minSize, readSize) {
  const inner = box.firstElementChild;
  box.classList.remove('hscroll', 'scroll', 'wrap');
  inner.style.width = '';
  const landscape = window.innerWidth > window.innerHeight;
  const best = fitBox(box, landscape ? 4 : 2);
  if (best.size >= minSize) return 'fit';
  const W = box.clientWidth;
  if (landscape) {
    const f = Math.max(11, Math.min(readSize, Math.floor((20 * W) / best.w20)));
    const lineW = (best.w20 * f) / 20;
    const gap = 2 * f;
    const cols = Math.max(1, Math.floor((W + gap) / (Math.max(lineW, 240) + gap)));
    // one wide column: grow the text to use the width
    const fw = cols === 1 ? Math.max(f, Math.min(22, Math.floor((20 * W) / best.w20))) : f;
    box.classList.add('hscroll');
    inner.style.fontSize = fw + 'px';
    inner.style.columnCount = cols;
    inner.style.width = W + 'px';
    return 'h';
  }
  let f = Math.min(readSize, Math.floor((20 * W) / best.w20));
  box.classList.add('scroll');
  if (f < 11) { f = 13; box.classList.add('wrap'); }
  inner.style.columnCount = 1;
  inner.style.fontSize = f + 'px';
  return 'v';
}

function stageButtons(withKey) {
  return `<div class="ctrls">
    <button class="rb" data-act="exit" aria-label="Exit">✕</button>
    ${withKey ? '<button class="rb" data-act="down" aria-label="Key down">−</button><button class="rb" data-act="up" aria-label="Key up">+</button>' : ''}
  </div>`;
}

function songPage(set, i, opts = {}) {
  const it = set.songs[i];
  const song = songById(it.songId);
  const total = set.songs.length;
  const next = set.songs[i + 1];
  const nextSong = next && songById(next.songId);
  if (!song) return `<section class="spage"><header><div class="ttl">${esc(it.titleHint || 'Song not chosen')}</div><div class="pos">${i + 1}/${total}</div></header><div class="fit"><div class="inner"><pre>${esc(it.flowText)}</pre></div></div></section>`;
  const key = it.key || song.key;
  const items = (it.flowText || '').split('\n').flatMap(L.parseFlowLine);
  const blocks = L.resolveFlow(song, items, key);
  const strip = L.flowStrip(blocks).map((t) => `<span class="chip">${t.startsWith('↑') ? '↑' + fmtKey(t.slice(1)) : esc(t)}</span>`).join('<span class="arrow">›</span>');
  const sh = opts.shift || 0;
  const meta = [`Key ${fmtKey(key)}${sh ? ` <span class="shift">${sh > 0 ? '+' : '−'}${Math.abs(sh)}</span>` : ''}`, song.key && song.key !== key ? `orig ${fmtKey(song.key)}` : '', song.tempo ? `${esc(song.tempo)} bpm` : ''].filter(Boolean).join(' · ');
  return `<section class="spage">
    <header>
      <div class="ttl">${esc(song.title)}${song.aka && song.aka.length ? ` <span class="aka">${esc(song.aka[0])}</span>` : ''}</div>
      <div class="meta">${meta}</div>
      <div class="pos">${i + 1}/${total}</div>
    </header>
    <div class="flowstrip">${strip}</div>
    <div class="fit"><div class="inner">${renderBlocks(blocks, opts)}</div></div>
    <footer><span class="fl">${song.source ? esc(shortSource(song.source)) : ''}</span>${opts.controls ? stageButtons(true) : ''}<span class="fr"><span class="more"></span>${nextSong ? `Next: <b>${esc(nextSong.title)}</b> (${fmtKey(next.key || nextSong.key)})` : 'End of set'}</span></footer>
  </section>`;
}
function shortSource(s) {
  try {
    return new URL(s).hostname.replace(/^www\./, '');
  } catch {
    return s.length > 40 ? s.slice(0, 40) + '…' : s;
  }
}

function overviewPage(set, opts = {}) {
  return `<section class="spage overview">
    <header><div class="ttl">${esc(set.name)}</div><div class="meta">${esc(set.date || '')}</div><div class="pos">Set</div></header>
    <div class="fit"><div class="inner"><ol class="setlist">${set.songs
      .map((it) => {
        const s = songById(it.songId);
        const items = (it.flowText || '').split('\n').flatMap(L.parseFlowLine);
        const strip = s ? L.flowStrip(L.resolveFlow(s, items, it.key || s.key)).join(' ') : '';
        return `<li><b>${esc(s ? s.title : it.titleHint || '?')}</b> <span class="keybadge">${fmtKey(it.key || (s && s.key) || '')}</span><div class="muted">${esc(strip)}</div></li>`;
      })
      .join('')}</ol></div></div>
    <footer><span class="fl">Tap the right side or swipe for the first song</span>${opts.controls ? stageButtons(false) : ''}<span class="fr"></span></footer>
  </section>`;
}


// ---------- stage ----------
let stageCleanup = null;
let wakeLock = null;
function stopStage() {
  if (stageCleanup) stageCleanup();
  stageCleanup = null;
  document.body.classList.remove('on-stage');
}
async function keepAwake() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible') wakeLock = await navigator.wakeLock.request('screen');
  } catch {}
}
const isPhone = () => Math.min(window.innerWidth, window.innerHeight) < 600;

function viewStage(id, page) {
  const set = setById(id);
  if (!set) return go('#/');
  document.body.classList.add('on-stage');
  const total = set.songs.length + 1; // page 0 = overview
  page = Math.max(0, Math.min(page, total - 1));
  let scrollMode = 'fit';
  // key each song had when the stage opened, to show "+2" after transposing live
  const baseKeys = set.songs.map((it) => it.key || (songById(it.songId) || {}).key || '');
  const keyShift = (i) => {
    const a = L.parseKey(baseKeys[i]), b = L.parseKey(set.songs[i].key);
    if (!a || !b) return 0;
    let d = (((b.index - a.index) % 12) + 12) % 12;
    return d > 6 ? d - 12 : d;
  };
  const draw = () => {
    const shift = page > 0 ? keyShift(page - 1) : 0;
    app.innerHTML = `<div class="stage">${page === 0 ? overviewPage(set, { controls: true }) : songPage(set, page - 1, { controls: true, shift })}</div>`;
    const box = $('.fit', app);
    const doLayout = () => (scrollMode = box ? layoutStage(box, isPhone() ? 14 : 12, isPhone() ? 17 : 20) : 'fit');
    doLayout();
    // fonts (Chinese especially) can arrive a moment later and change line widths: lay out again
    afterFonts(() => { if (box.isConnected) { doLayout(); box.dispatchEvent(new Event('scroll')); } });
    if (box && scrollMode !== 'fit') {
      const more = $('.more', app);
      const upd = () => {
        const atEnd = scrollMode === 'h' ? box.scrollLeft >= box.scrollWidth - box.clientWidth - 4 : box.scrollTop >= box.scrollHeight - box.clientHeight - 4;
        more.textContent = atEnd ? '' : scrollMode === 'h' ? 'more →' : 'more ↓';
      };
      box.addEventListener('scroll', upd, { passive: true });
      upd();
    }
    app.querySelectorAll('.rb').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const act = b.dataset.act;
        if (act === 'exit') return go('#/set/' + set.id);
        const it = set.songs[page - 1];
        const so = songById(it.songId);
        it.key = shiftKey(it.key || (so && so.key), act === 'up' ? 1 : -1);
        saveSets();
        draw();
      };
    });
    $('.stage').onclick = (e) => {
      if (e.target.closest('a,button,select')) return;
      const x = e.clientX / window.innerWidth;
      if (x < 0.35) step(-1);
      else if (x > 0.65) step(1);
    };
  };
  const show = (p) => {
    const np = Math.max(0, Math.min(p, total - 1));
    if (np === page) return;
    page = np;
    history.replaceState(null, '', `#/stage/${set.id}/${page}`);
    draw();
  };
  const next = () => show(page + 1);
  const prev = () => show(page - 1);
  // Pedal, arrows and taps page through a long song first, then move to the next song.
  const step = (dir) => {
    const box = $('.fit', app);
    if (box && scrollMode === 'v') {
      const max = box.scrollHeight - box.clientHeight;
      if (dir > 0 && box.scrollTop < max - 4) return box.scrollBy({ top: box.clientHeight * 0.85, behavior: 'smooth' });
      if (dir < 0 && box.scrollTop > 4) return box.scrollBy({ top: -box.clientHeight * 0.85, behavior: 'smooth' });
    }
    if (box && scrollMode === 'h') {
      const pageW = box.clientWidth + 2 * parseFloat(box.firstElementChild.style.fontSize);
      const max = box.scrollWidth - box.clientWidth;
      if (dir > 0 && box.scrollLeft < max - 4) return box.scrollTo({ left: Math.min(max, Math.round(box.scrollLeft / pageW + 1) * pageW), behavior: 'smooth' });
      if (dir < 0 && box.scrollLeft > 4) return box.scrollTo({ left: Math.max(0, Math.round(box.scrollLeft / pageW - 1) * pageW), behavior: 'smooth' });
    }
    dir > 0 ? next() : prev();
  };
  const onKey = (e) => {
    if (['ArrowDown', 'ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); step(1); }
    else if (['ArrowUp', 'ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === 'Escape') go('#/set/' + set.id);
  };
  let sx = null, sy = null;
  const ts = (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
  const te = (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (scrollMode !== 'h' && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
    sx = null;
  };
  let rt;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(draw, 150); };
  const onVis = () => { if (document.visibilityState === 'visible') keepAwake(); };
  window.addEventListener('keydown', onKey);
  window.addEventListener('touchstart', ts, { passive: true });
  window.addEventListener('touchend', te);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVis);
  keepAwake();
  stageCleanup = () => {
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('touchstart', ts);
    window.removeEventListener('touchend', te);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    if (wakeLock) wakeLock.release().catch(() => {});
    wakeLock = null;
  };
  draw();
}

// ---------- print / PDF ----------
function viewPrint(id) {
  const set = setById(id);
  if (!set) return go('#/');
  document.body.classList.add('on-stage');
  app.innerHTML = `<div class="printbar noprint row wrap"><a class="button" href="#/set/${set.id}">← Back</a>
    <button class="primary" id="p">Print / Save as PDF</button>
    <span class="muted">On iPad: Print, then pinch out on the preview and Share → Save to Files.</span></div>
    <div class="printset" data-theme="light">${overviewPage(set)}${set.songs.map((_, i) => songPage(set, i)).join('')}</div>`;
  document.documentElement.dataset.theme = 'light';
  app.querySelectorAll('.spage .fit').forEach((b) => fitBox(b, 3));
  $('#p').onclick = () => window.print();
}

// ---------- settings + backup ----------
function viewSettings() {
  app.innerHTML = `${nav('settings')}
  <main class="page">
    <h1>Settings</h1>
    <div class="card">
      <label class="row"><input type="checkbox" id="dark" ${settings.theme === 'dark' ? 'checked' : ''}> Dark stage theme</label>
      <label class="row"><input type="checkbox" id="lang2" ${settings.secondLang ? 'checked' : ''}> Show the second-language lines</label>
    </div>
    <div class="card">
      <h2>Move to another device</h2>
      <p class="muted">Your songs and sets are saved on this device only. To send a set to your iPad or another phone, open the set and tap <b>Share this set</b>. One set per link, with its songs.</p>
      <div class="row"><input id="rcv" type="url" inputmode="url" placeholder="Paste a share link here to receive" autocomplete="off"><button id="receive">Receive</button></div>
      <p id="rmsg" class="warntext"></p>
    </div>
    <div class="card">
      <h2>On stage</h2>
      <p class="muted">Tap the right side of the screen (or swipe left) for the next song and the left side for the previous one. The round buttons at the bottom are ✕ exit, − key down and + key up; the header shows how far you moved, like +2. A long song pages first, then moves on. The screen stays awake while on stage.</p>
    </div>
    <p class="version muted">Set Builder <span class="vnum">v${APP_VERSION}</span> · <a href="#/changelog">What's new</a></p>
    <p class="version-msg"><button class="link" id="chkupd">Check for updates</button><span id="updmsg" class="muted small"></span></p>
  </main>`;
  $('#chkupd').onclick = async () => {
    const msg = $('#updmsg');
    if (!('serviceWorker' in navigator)) { msg.textContent = 'Updates are not available here.'; return; }
    msg.textContent = 'Checking…';
    reloadAsked = true; // if a new version arrives now, load it straight away
    try {
      const r = await checkForUpdate();
      msg.textContent = r === 'found' ? 'New version found. Loading it…' : r === 'latest' ? `You have the latest version (v${APP_VERSION}).` : 'Could not check right now.';
      if (r !== 'found') reloadAsked = false;
    } catch { msg.textContent = 'No connection. Try again when you are online.'; }
  };
  $('#dark').onchange = (e) => { settings.theme = e.target.checked ? 'dark' : 'light'; saveSettings(); applyTheme(); };
  $('#lang2').onchange = (e) => { settings.secondLang = e.target.checked; saveSettings(); };
  const doReceive = () => {
    const code = L.shareCodeFrom($('#rcv').value);
    if (!code) { $('#rmsg').textContent = "That doesn't look like a Set Builder share link."; return; }
    go('#/receive/' + code);
  };
  $('#receive').onclick = doReceive;
  $('#rcv').onkeydown = (e) => { if (e.key === 'Enter') doReceive(); };
}

// ---------- share link ----------
const isStandalone = () => window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const fmtTime = (ms) => {
  const d = new Date(ms);
  const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toDateString() === new Date().toDateString() ? t : `${d.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${t}`;
};

function viewShare(scope, id) {
  const set = scope === 'set' ? setById(id) : null;
  if (!set) return go('#/'); // one set per share
  const shareSongs = set ? songs.filter((s) => set.songs.some((x) => x.songId === s.id)) : songs;
  const shareSets = set ? [set] : sets;
  let mins = 15;
  const back = set ? '#/set/' + set.id : '#/settings';
  app.innerHTML = `${nav(set ? 'sets' : 'settings')}
  <main class="page">
    <a class="back" href="${back}">‹ ${set ? esc(set.name || 'Set') : 'Settings'}</a>
    <h1>${set ? `Share “${esc(set.name || 'Set')}”` : 'Share all songs &amp; sets'}</h1>
    <p class="muted">${shareSongs.length} song${shareSongs.length === 1 ? '' : 's'}${set ? '' : ` and ${shareSets.length} set${shareSets.length === 1 ? '' : 's'}`}. The songs travel inside the link itself, so nothing is uploaded.</p>
    <div class="card">
      <h2>Link works for</h2>
      <div class="seg" id="seg">${[5, 15, 30].map((m) => `<button data-m="${m}" class="${m === mins ? 'on' : ''}">${m} min</button>`).join('')}</div>
      <button class="primary wide" id="make">Share link</button>
      <div id="result" hidden>
        <p class="ok" id="okmsg"></p>
        <button class="wide" id="copy">Copy link</button>
        <input id="linkbox" readonly hidden aria-label="Share link">
      </div>
    </div>
    <div class="card">
      <h2>On the other device</h2>
      <ol class="steps">
        <li>Open <b>Set Builder</b> from the Home Screen.</li>
        <li>Go to <b>Settings</b>, paste the link into <b>Receive</b>.</li>
        <li>Check the list and tap <b>Import</b>. Songs already there are updated; nothing else is removed.</li>
      </ol>
    </div>
  </main>`;
  let url = '';
  app.querySelectorAll('#seg button').forEach((b) => (b.onclick = () => {
    mins = +b.dataset.m;
    app.querySelectorAll('#seg button').forEach((x) => x.classList.toggle('on', x === b));
    $('#result').hidden = true;
  }));
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); $('#copy').textContent = 'Copied ✓'; }
    catch { const lb = $('#linkbox'); lb.hidden = false; lb.value = url; lb.focus(); lb.select(); $('#copy').textContent = 'Select the link below and copy it'; }
  };
  $('#copy').onclick = copy;
  $('#make').onclick = async () => {
    const exp = Date.now() + mins * 60000;
    const code = await L.encodeShare({ v: 1, exp, songs: shareSongs, sets: shareSets });
    url = location.href.split('#')[0] + '#/receive/' + code;
    $('#result').hidden = false;
    $('#okmsg').textContent = `Link ready. It works until ${fmtTime(exp)}.`;
    $('#copy').textContent = 'Copy link';
    if (navigator.share) {
      try { await navigator.share({ title: 'Set Builder songs', url }); } catch {}
    } else copy();
  };
}

async function viewReceive(code) {
  app.innerHTML = `${nav('settings')}<main class="page"><h1>Receive songs</h1><p class="muted">Opening the link…</p></main>`;
  const main = $('main');
  let data;
  try {
    data = await L.decodeShare(code);
    if (!data || !Array.isArray(data.songs) || !Array.isArray(data.sets)) throw new Error('bad');
  } catch {
    main.innerHTML = `<h1>Receive songs</h1><p class="warntext">This link is damaged or incomplete. Ask for a new one, and copy the whole link.</p><a class="button" href="#/settings">Back to Settings</a>`;
    return;
  }
  if (Date.now() > data.exp) {
    main.innerHTML = `<h1>Link expired</h1><p class="muted">This link stopped working at ${fmtTime(data.exp)}. Make a new one on the other device.</p><a class="button" href="#/settings">Back to Settings</a>`;
    return;
  }
  // iPhone/iPad: Safari and the Home Screen app keep separate songs
  const inBrowser = isIOS() && !isStandalone();
  const existing = new Set(songs.map((s) => s.id));
  const updates = data.songs.filter((s) => existing.has(s.id)).length;
  main.innerHTML = `
    <h1>Receive songs</h1>
    ${inBrowser ? `<div class="card notice">
      <b>You opened this in Safari.</b>
      <p>Your songs live in the Set Builder app on your Home Screen, which keeps its own copy. Copy the link, open the app, go to Settings and paste it into Receive.</p>
      <button class="primary wide" id="copylink">Copy link</button>
    </div>` : ''}
    <p class="muted">${data.songs.length} song${data.songs.length === 1 ? '' : 's'}${data.sets.length ? ` and ${data.sets.length} set${data.sets.length === 1 ? '' : 's'}` : ''}. Link works until ${fmtTime(data.exp)}.${updates ? ` ${updates} of these songs are already here and will be updated.` : ''}</p>
    <ul class="list">${data.sets.map((st) => `<li><div class="item"><span class="item-main"><b>${esc(st.name || 'Set')}</b><span class="muted">Set · ${esc(st.date || '')} · ${st.songs.length} songs</span></span></div></li>`).join('')}
    ${data.songs.map((so) => `<li><div class="item"><span class="item-main"><b>${esc(so.title || 'Untitled')}</b><span class="muted">${existing.has(so.id) ? 'Update' : 'New'}</span></span><span class="keybadge">${fmtKey(so.key || '')}</span></div></li>`).join('')}</ul>
    <button class="${inBrowser ? '' : 'primary '}wide" id="import">${inBrowser ? 'Import into Safari instead' : 'Import'}</button>
    <a class="button wide" href="#/settings" style="margin-top:10px">Cancel</a>`;
  if ($('#copylink')) $('#copylink').onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); $('#copylink').textContent = 'Copied ✓ Now open the app'; }
    catch { $('#copylink').textContent = 'Copy the link from the address bar instead'; }
  };
  $('#import').onclick = () => {
    if (Date.now() > data.exp) return viewReceive(code);
    const byId = new Map(songs.map((s) => [s.id, s]));
    for (const s of data.songs) byId.set(s.id, s);
    songs = [...byId.values()];
    const setIds = new Map(sets.map((s) => [s.id, s]));
    for (const s of data.sets) setIds.set(s.id, s);
    sets = [...setIds.values()];
    saveSongs();
    saveSets();
    main.innerHTML = `<h1>Imported ✓</h1><p class="muted">${data.songs.length} song${data.songs.length === 1 ? '' : 's'}${data.sets.length ? ` and ${data.sets.length} set${data.sets.length === 1 ? '' : 's'}` : ''} are on this device now.</p>
      <a class="button primary wide" href="${data.sets.length === 1 ? '#/set/' + data.sets[0].id : '#/'}">${data.sets.length === 1 ? 'Open the set' : 'Go to Sets'}</a>`;
    history.replaceState(null, '', '#/receive-done');
  };
}

// Fixes and refinements (0.06.1, 0.06.2) are shown inside their feature release (0.06).
function releaseGroups() {
  const groups = [];
  for (const r of CHANGELOG) {
    const minor = r.v.split('.').slice(0, 2).join('.');
    let g = groups.find((x) => x.v === minor);
    if (!g) groups.push((g = { v: minor, title: r.title, date: r.date, entries: [] }));
    if (r.v === minor) g.title = r.title;
    g.entries.push(r);
  }
  return groups;
}
const fmtDate = (d) => new Date(d + 'T00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
function viewChangelog() {
  const label = { new: 'New', improved: 'Better', fixed: 'Fixed', removed: 'Removed' };
  app.innerHTML = `${nav('settings')}
  <main class="page">
    <a class="back" href="#/settings">‹ Settings</a>
    <h1>What's new</h1>
    <p class="muted">You're on <b class="keybadge">v${APP_VERSION}</b></p>
    <ol class="changelog">${releaseGroups().map((g, i) => `
      <li class="rel ${i === 0 ? 'latest' : ''}">
        <div class="rel-head"><span class="vbadge">v${g.v}</span><span class="rel-title">${esc(g.title)}</span><span class="rel-date">${fmtDate(g.date)}</span></div>
        <div class="card">${g.entries.map((r) => `${g.entries.length > 1 ? `<div class="patch"><span class="pv">v${r.v}</span>${r.v === g.v ? 'First release' : esc(r.title)}</div>` : ''}${r.items.map(([t, text]) => `<div class="chg"><span class="tag ${t}">${label[t]}</span><span>${esc(text)}</span></div>`).join('')}`).join('')}</div>
      </li>`).join('')}
    </ol>
  </main>`;
}



// ---------- start ----------
// Drop songs that were started but never got a title or chart.
function cleanupEmpty() {
  const empty = new Set(songs.filter((s) => !s.title && !(s.body || '').trim()).map((s) => s.id));
  const cur = location.hash.split('/');
  if (cur[1] === 'song') empty.delete(cur[2]);
  if (!empty.size) return;
  songs = songs.filter((s) => !empty.has(s.id));
  for (const st of sets) st.songs = st.songs.filter((x) => !empty.has(x.songId));
  saveSongs();
  saveSets();
}
// ---------- Home Screen app: keep bottom bars at the same height on every screen ----------
function fitScreenHeight() {
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  document.documentElement.classList.toggle('standalone', standalone);
  if (!standalone) return;
  const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
  const h = innerWidth > innerHeight ? short : long;
  document.documentElement.style.setProperty('--screen-h', Math.max(h, innerHeight) + 'px');
}
fitScreenHeight();
addEventListener('resize', fitScreenHeight);
addEventListener('orientationchange', () => setTimeout(fitScreenHeight, 300));

// ---------- updates ----------
// The app asks for a new version every time it is opened or brought back to the front.
// If one arrives within a few seconds of opening, it reloads straight away (one reopen is enough).
// Later, or while on stage, it shows a bar instead: tap it to reload. Never reloads mid-song.
let updateReady = false;
let lastOpen = Date.now();
let reloadAsked = false; // set by Settings → Check for updates
function showUpdateBar() {
  if (!updateReady || document.body.classList.contains('on-stage') || document.getElementById('updatebar')) return;
  const bar = document.createElement('button');
  bar.id = 'updatebar';
  bar.className = 'updatebar';
  bar.textContent = 'New version ready · Tap to update';
  bar.onclick = () => location.reload();
  document.body.appendChild(bar);
}
async function checkForUpdate() {
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return 'none';
  await reg.update();
  return reg.installing || reg.waiting || updateReady ? 'found' : 'latest';
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  let hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) { hadController = true; return; } // first install: nothing to reload
    if (updateReady) return;
    updateReady = true;
    const justOpened = reloadAsked || Date.now() - lastOpen < 8000;
    const editing = /^#\/(add|song|receive)\b/.test(location.hash);
    if (justOpened && !editing && !document.body.classList.contains('on-stage')) location.reload();
    else showUpdateBar();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    lastOpen = Date.now();
    checkForUpdate().catch(() => {});
  });
  window.addEventListener('hashchange', showUpdateBar);
}
route();

// test hook
window.__sb = { L, get songs() { return songs; }, get sets() { return sets; } };
