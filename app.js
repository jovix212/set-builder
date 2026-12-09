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
    `<optgroup label="Major">${KEYS.map((k) => `<option ${k === name ? 'selected' : ''}>${k}</option>`).join('')}</optgroup>` +
    `<optgroup label="Minor">${MINOR_KEYS.map((k) => `<option ${k === name ? 'selected' : ''}>${k}</option>`).join('')}</optgroup>`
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
  return viewHome();
}

function nav(active) {
  return `<nav class="top">
    <a href="#/" class="${active === 'sets' ? 'on' : ''}">Sets</a>
    <a href="#/library" class="${active === 'library' ? 'on' : ''}">Songs</a>
    <a href="#/settings" class="${active === 'settings' ? 'on' : ''}">Settings</a>
  </nav>`;
}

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
    <button class="link danger" id="del">Delete this set</button>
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
    <input class="title-input" id="title" value="${esc(song.title)}" placeholder="Song title">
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
    <details class="card" id="details">
      <summary><b>Song details</b> <span class="muted small">key, other titles, source</span></summary>
      <div class="grid">
        <label>Original key<select id="key">${keyOptions(song.key)}</select></label>
        <label>Other titles (e.g. Chinese), comma separated<input id="aka" value="${esc((song.aka || []).join(', '))}"></label>
        <label>Writers / artist<input id="artist" value="${esc(song.artist || '')}"></label>
        <label>Tempo (bpm)<input id="tempo" inputmode="numeric" value="${esc(song.tempo || '')}"></label>
        <label>CCLI number<input id="ccli" inputmode="numeric" value="${esc(song.ccli || '')}"></label>
        <label class="wide">Source (link or where it came from)<input id="source" value="${esc(song.source || '')}"></label>
        <label>Source date<input id="sourceDate" type="date" value="${esc(song.sourceDate || '')}"></label>
      </div>
    </details>
    <details class="card" id="raw">
      <summary><b>Edit chart text</b> <span class="muted small">fix a chord or a lyric</span></summary>
      <p class="muted small">[G] is a chord, placed just before the word it falls on. {c: Chorus} starts a section. A line starting with &gt; is the second-language line.</p>
      <textarea id="body" rows="18" spellcheck="false">${esc(song.body || '')}</textarea>
    </details>
    <div class="row wrap"><button id="export">Download .chordpro file</button></div>
    <button class="link danger" id="del">Delete this song</button>
  </main>
  ${set ? `<div class="actionbar"><a class="button primary grow" href="${back}">Done</a></div>` : ''}`;
  if (set) $('main').classList.add('with-actionbar');

  const fields = ['title', 'artist', 'tempo', 'ccli', 'source', 'sourceDate'];
  const save = () => {
    for (const f of fields) song[f] = $('#' + f).value.trim();
    song.aka = $('#aka').value.split(/[,，、]/).map((x) => x.trim()).filter(Boolean);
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
    $('#preview').innerHTML = renderBlocks(blocks, { repeats: 'full' });
    $('.pstep .kpick').innerHTML = keyOptions(previewKey || song.key);
  };
  ['title', 'artist', 'tempo', 'ccli', 'source', 'sourceDate', 'aka'].forEach((f) => ($('#' + f).oninput = save));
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
    if (meta.artist && !$('#artist').value.trim()) $('#artist').value = meta.artist;
    if (meta.tempo && !$('#tempo').value.trim()) $('#tempo').value = meta.tempo;
    if (meta.ccli && !$('#ccli').value.trim()) $('#ccli').value = meta.ccli;
    const url = $('#srcurl').value.trim() || meta.source || '';
    if (url) { $('#source').value = url; $('#sourceDate').value = today(); }
    $('#body').value = body;
    $('#import').value = '';
    if (!$('#title').value.trim()) $('#title').value = 'New song';
    const bits = [`${meta.sections || 0} section${meta.sections === 1 ? '' : 's'}`];
    if (meta.key) bits.push(`key ${meta.key}${meta.keyGuessed ? ' (guessed from the first chord, check it in Song details)' : ''}`);
    if (meta.capo) bits.push(`capo ${meta.capo}, so chords were moved up ${meta.capo} semitone${meta.capo > 1 ? 's' : ''}`);
    $('#found').textContent = 'Found ' + bits.join(', ') + '.';
    if (setItem) setItem.key = meta.key || setItem.key;
    previewKey = (setItem && setItem.key) || meta.key || previewKey;
    save();
    setPaste(false);
  };
  $('#export').onclick = () => download(`${song.title || 'song'}.chordpro`, L.songToChordPro(song), 'text/plain');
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
  if (ln.kind === 'chords')
    return `<div class="ln chords-only">${ln.segs
      .filter((s) => s.chord)
      .map((s) => `<span class="c">${esc(L.transposeChord(s.chord, semis, flats))}</span>`)
      .join('')}</div>`;
  const has = ln.segs.some((s) => s.chord);
  if (!has) return `<div class="ln"><span class="t">${esc(ln.segs.map((s) => s.text).join(''))}</span></div>`;
  return `<div class="ln has">${ln.segs
    .map((s) => `<span class="sg"><span class="c">${s.chord ? esc(L.transposeChord(s.chord, semis, flats)) : ''}</span><span class="t">${esc(s.text) || (s.chord ? '&nbsp;' : '')}</span></span>`)
    .join('')}</div>`;
}

function renderBlocks(blocks, opts = {}) {
  const repeats = opts.repeats || settings.repeats;
  const secondLang = opts.secondLang ?? settings.secondLang;
  return blocks
    .map((b) => {
      if (b.kind === 'note') return `<div class="blk note ${b.unknown ? 'unk' : ''}">${esc(b.text)}</div>`;
      if (b.kind === 'keychange')
        return `<div class="blk keychange">↑ Key ${esc(b.key)}${b.leadIn.length ? ` <span class="lead">via ${b.leadIn.map(esc).join(' ')}</span>` : ''}${b.cues.map((c) => ` <span class="cuechip">${esc(c)}</span>`).join('')}</div>`;
      if (b.kind === 'bar') {
        const chords = b.chords.map((cs, i) => `<span class="prog"><span class="c">${cs.map(esc).join(' ')}</span> <span class="nums">${esc(b.progressions[i].split('').join(' '))}</span></span>`).join(' <span class="muted">/</span> ');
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

// Fit content into a box: choose columns + font size so nothing overflows.
function fitBox(box, maxCols) {
  const inner = box.firstElementChild;
  let best = { size: 9, cols: maxCols };
  for (let cols = 1; cols <= maxCols; cols++) {
    inner.style.columnCount = cols;
    let lo = 9, hi = 34, ok = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      inner.style.fontSize = mid + 'px';
      const fits = inner.scrollHeight <= box.clientHeight + 1 && inner.scrollWidth <= box.clientWidth + 1;
      if (fits) { ok = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (ok > best.size + 1 || (ok > best.size && cols < best.cols) || (best.size === 9 && ok >= 9 && cols === 1)) best = { size: ok, cols };
  }
  inner.style.columnCount = best.cols;
  inner.style.fontSize = best.size + 'px';
  return best;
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
  const strip = L.flowStrip(blocks).map((t) => `<span class="chip">${esc(t)}</span>`).join('<span class="arrow">›</span>');
  const meta = [`Key ${esc(key)}`, song.key && song.key !== key ? `orig ${esc(song.key)}` : '', song.tempo ? `${esc(song.tempo)} bpm` : ''].filter(Boolean).join(' · ');
  return `<section class="spage">
    <header>
      <div class="ttl">${esc(song.title)}${song.aka && song.aka.length ? ` <span class="aka">${esc(song.aka[0])}</span>` : ''}</div>
      <div class="meta">${meta}</div>
      <div class="pos">${i + 1}/${total}</div>
    </header>
    <div class="flowstrip">${strip}</div>
    <div class="fit"><div class="inner">${renderBlocks(blocks, opts)}</div></div>
    <footer><span>${song.ccli ? 'CCLI ' + esc(song.ccli) : ''}${song.source ? ' · ' + esc(shortSource(song.source)) : ''}</span><span>${nextSong ? `Next: <b>${esc(nextSong.title)}</b> (${esc(next.key || nextSong.key)})` : 'End of set'}</span></footer>
  </section>`;
}
function shortSource(s) {
  try {
    return new URL(s).hostname.replace(/^www\./, '');
  } catch {
    return s.length > 40 ? s.slice(0, 40) + '…' : s;
  }
}

function overviewPage(set) {
  return `<section class="spage overview">
    <header><div class="ttl">${esc(set.name)}</div><div class="meta">${esc(set.date || '')}</div><div class="pos">Set</div></header>
    <div class="fit"><div class="inner"><ol class="setlist">${set.songs
      .map((it) => {
        const s = songById(it.songId);
        const items = (it.flowText || '').split('\n').flatMap(L.parseFlowLine);
        const strip = s ? L.flowStrip(L.resolveFlow(s, items, it.key || s.key)).join(' ') : '';
        return `<li><b>${esc(s ? s.title : it.titleHint || '?')}</b> <span class="keybadge">${esc(it.key || (s && s.key) || '')}</span><div class="muted">${esc(strip)}</div></li>`;
      })
      .join('')}</ol></div></div>
    <footer><span>Pedal or tap the right side for the first song</span><span></span></footer>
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
  let scrollMode = false;
  const draw = () => {
    app.innerHTML = `<div class="stage">${page === 0 ? overviewPage(set) : songPage(set, page - 1)}
      <div class="toolbar hidden">
        <a class="button" href="#/set/${set.id}">✕ Exit</a>
        ${page > 0 ? `<button id="kdown">Key −</button><button id="kup">Key +</button>` : ''}
        <button id="theme">${settings.theme === 'dark' ? 'Light' : 'Dark'}</button>
        <button id="rep">${settings.repeats === 'compact' ? 'Full repeats' : 'Short repeats'}</button>
      </div></div>`;
    const box = $('.fit', app);
    scrollMode = false;
    if (box) {
      const landscape = window.innerWidth > window.innerHeight;
      const best = fitBox(box, landscape ? 3 : 2);
      // Too small to read (usually a phone): one column at a readable size, scroll within the song.
      if (best.size < (isPhone() ? 15 : 12)) {
        scrollMode = true;
        box.classList.add('scroll');
        const inner = box.firstElementChild;
        inner.style.columnCount = 1;
        inner.style.fontSize = (isPhone() ? 17 : 16) + 'px';
      }
    }
    const tb = $('.toolbar');
    tb.onclick = (e) => e.stopPropagation();
    if ($('#kup', tb)) {
      const it = set.songs[page - 1];
      const s = songById(it.songId);
      const change = (n) => { it.key = shiftKey(it.key || (s && s.key), n); saveSets(); draw(); $('.toolbar').classList.remove('hidden'); };
      $('#kup', tb).onclick = () => change(1);
      $('#kdown', tb).onclick = () => change(-1);
    }
    $('#theme', tb).onclick = () => { settings.theme = settings.theme === 'dark' ? 'light' : 'dark'; saveSettings(); applyTheme(); draw(); $('.toolbar').classList.remove('hidden'); };
    $('#rep', tb).onclick = () => { settings.repeats = settings.repeats === 'compact' ? 'full' : 'compact'; saveSettings(); draw(); $('.toolbar').classList.remove('hidden'); };
    $('.stage').onclick = (e) => {
      if (e.target.closest('a,button,select')) return;
      const x = e.clientX / window.innerWidth;
      if (x < 0.28) prev();
      else if (x > 0.72) next();
      else $('.toolbar').classList.toggle('hidden');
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
  // In scroll mode, down/page-down scroll first and only move to the next song at the bottom.
  const scrollOr = (dir) => {
    const box = $('.fit.scroll', app);
    if (box) {
      const max = box.scrollHeight - box.clientHeight;
      if (dir > 0 && box.scrollTop < max - 4) return box.scrollBy({ top: box.clientHeight * 0.85, behavior: 'smooth' });
      if (dir < 0 && box.scrollTop > 4) return box.scrollBy({ top: -box.clientHeight * 0.85, behavior: 'smooth' });
    }
    dir > 0 ? next() : prev();
  };
  const onKey = (e) => {
    if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); scrollOr(1); }
    else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); scrollOr(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Escape') go('#/set/' + set.id);
  };
  let sx = null, sy = null;
  const ts = (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
  const te = (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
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
      <label class="row"><input type="checkbox" id="compact" ${settings.repeats === 'compact' ? 'checked' : ''}> Short repeats (a section played again shows its chords and first line only)</label>
      <label class="row"><input type="checkbox" id="lang2" ${settings.secondLang ? 'checked' : ''}> Show the second-language lines</label>
    </div>
    <div class="card">
      <h2>Backup</h2>
      <p class="muted">Songs and sets are saved only on this iPad. Download a backup to Files or iCloud Drive every few weeks.</p>
      <div class="row wrap"><button class="primary" id="backup">Download backup</button>
      <label class="button">Restore from backup<input type="file" id="restore" accept=".json,application/json" hidden></label></div>
      <p id="msg" class="muted"></p>
    </div>
    <div class="card">
      <h2>On stage</h2>
      <p class="muted">Tap the right side of the screen (or swipe left) for the next song, the left side for the previous one, and the middle for Exit, Key −/+ and theme. On a phone, a long song scrolls; a pedal or the down arrow scrolls first, then moves to the next song. The screen stays awake while on stage.</p>
    </div>
  </main>`;
  $('#dark').onchange = (e) => { settings.theme = e.target.checked ? 'dark' : 'light'; saveSettings(); applyTheme(); };
  $('#compact').onchange = (e) => { settings.repeats = e.target.checked ? 'compact' : 'full'; saveSettings(); };
  $('#lang2').onchange = (e) => { settings.secondLang = e.target.checked; saveSettings(); };
  $('#backup').onclick = () => download(`set-builder-backup-${today()}.json`, JSON.stringify({ app: 'set-builder', version: 1, songs, sets, settings }, null, 1), 'application/json');
  $('#restore').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!Array.isArray(data.songs) || !Array.isArray(data.sets)) throw new Error('not a backup');
      const byId = new Map(songs.map((s) => [s.id, s]));
      for (const s of data.songs) byId.set(s.id, s);
      songs = [...byId.values()];
      const setIds = new Map(sets.map((s) => [s.id, s]));
      for (const s of data.sets) setIds.set(s.id, s);
      sets = [...setIds.values()];
      saveSongs();
      saveSets();
      $('#msg').textContent = `Restored ${data.songs.length} songs and ${data.sets.length} sets.`;
    } catch (err) {
      $('#msg').textContent = 'That file is not a Set Builder backup.';
    }
  };
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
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
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
  // A new version took over: reload to use it, but never in the middle of playing.
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded || document.body.classList.contains('on-stage')) return;
    reloaded = true;
    location.reload();
  });
}
route();

// test hook
window.__sb = { L, get songs() { return songs; }, get sets() { return sets; } };
