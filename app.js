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
function keyOptions(selected) {
  const sel = L.parseKey(selected);
  const name = sel ? sel.name : '';
  return (
    `<option value="">Key…</option>` +
    KEYS.map((k) => `<option ${k === name ? 'selected' : ''}>${k}</option>`).join('') +
    MINOR_KEYS.map((k) => `<option ${k === name ? 'selected' : ''}>${k}</option>`).join('')
  );
}
function shiftKey(key, semis) {
  const k = L.parseKey(key);
  if (!k) return key;
  return L.keyFromIndex(k.index + semis, k.minor).name;
}
function sortedSongs() {
  return [...songs].sort((a, b) => a.title.localeCompare(b.title));
}
function findSongByTitle(title) {
  const n = L.normTitle(title || '');
  if (!n) return null;
  return songs.find((s) => [s.title, ...(s.aka || [])].some((t) => L.normTitle(t) === n)) || null;
}
function applyTheme() {
  document.documentElement.dataset.theme = settings.theme;
}

// ---------- router ----------
const app = $('#app');
window.addEventListener('hashchange', route);
function go(h) {
  location.hash = h;
}
function route() {
  stopStage();
  applyTheme();
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const [view, a, b] = parts;
  if (view === 'library') return viewLibrary();
  if (view === 'song') return viewSong(a, b);
  if (view === 'set') return viewSet(a);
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
    <div class="row between"><h1>Sets</h1><button class="primary" id="new">New set</button></div>
    ${list.length ? '' : '<p class="muted">No sets yet. Start one, then paste the flow your worship leader sent.</p>'}
    <ul class="cards">${list
      .map(
        (s) => `<li class="card row between">
        <a href="#/set/${s.id}"><b>${esc(s.name || 'Untitled set')}</b><br><span class="muted">${esc(s.date || '')} · ${s.songs.length} songs</span></a>
        <a class="button primary" href="#/stage/${s.id}/0">Stage ▶</a></li>`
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

// ---------- set builder ----------
function viewSet(id) {
  const set = setById(id);
  if (!set) return go('#/');
  const songOpts = (sel) =>
    `<option value="">Choose a song…</option>` +
    sortedSongs()
      .map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.title)}${s.aka && s.aka.length ? ' · ' + esc(s.aka[0]) : ''}</option>`)
      .join('');

  app.innerHTML = `${nav('sets')}
  <main class="page">
    <div class="row between wrap">
      <input class="title-input" id="name" value="${esc(set.name)}" aria-label="Set name">
      <input type="date" id="date" value="${esc(set.date || '')}">
    </div>
    <details class="card paste" ${set.songs.length ? '' : 'open'}>
      <summary><b>Paste the leader's message</b></summary>
      <p class="muted">Paste it exactly as sent. Song titles that are in your library start a new song; otherwise each paste becomes one song you can pick below.</p>
      <textarea id="msg" rows="8" placeholder="Intro&#10;Verse 1&#10;Pre chorus&#10;Chorus x 4&#10;Bridge Hold D&#10;F#  Raise to B key"></textarea>
      <div class="row"><button class="primary" id="read">Read message</button></div>
    </details>
    <ol class="songs">${set.songs.map((it, i) => setSongCard(set, it, i, songOpts)).join('')}</ol>
    <div class="row wrap">
      <button id="add">Add a song</button>
      <a class="button primary big" href="#/stage/${set.id}/0">Go on stage ▶</a>
      <a class="button" href="#/print/${set.id}">PDF / print</a>
      <button class="danger" id="del">Delete set</button>
    </div>
  </main>`;

  $('#name').oninput = (e) => { set.name = e.target.value; saveSets(); };
  $('#date').onchange = (e) => { set.date = e.target.value; saveSets(); };
  $('#add').onclick = () => { set.songs.push({ songId: '', key: '', flowText: '' }); saveSets(); viewSet(id); };
  $('#del').onclick = () => {
    if (!confirmInline($('#del'), 'Tap again to delete')) return;
    sets = sets.filter((s) => s !== set);
    saveSets();
    go('#/');
  };
  $('#read').onclick = () => {
    const text = $('#msg').value;
    if (!text.trim()) return;
    const parsed = L.parseFlowMessage(text, songs);
    for (const p of parsed) {
      const song = (p.songId && songById(p.songId)) || findSongByTitle(p.title);
      set.songs.push({
        songId: song ? song.id : '',
        titleHint: song ? '' : p.title,
        key: p.key || (song ? song.key : ''),
        flowText: p.items.map((i) => i.raw).join('\n'),
      });
    }
    saveSets();
    viewSet(id);
  };

  app.querySelectorAll('[data-i]').forEach((card) => {
    const i = +card.dataset.i;
    const it = set.songs[i];
    const rerender = () => { saveSets(); viewSet(id); };
    $('.pick', card).onchange = (e) => {
      it.songId = e.target.value;
      const s = songById(it.songId);
      if (s && !it.key) it.key = s.key;
      rerender();
    };
    $('.key', card).onchange = (e) => { it.key = e.target.value; rerender(); };
    $('.flow', card).onchange = (e) => { it.flowText = e.target.value; rerender(); };
    $('.up', card).onclick = () => { if (i > 0) { set.songs.splice(i - 1, 0, set.songs.splice(i, 1)[0]); rerender(); } };
    $('.down', card).onclick = () => { if (i < set.songs.length - 1) { set.songs.splice(i + 1, 0, set.songs.splice(i, 1)[0]); rerender(); } };
    $('.rm', card).onclick = (e) => { if (!confirmInline(e.target, 'Tap again')) return; set.songs.splice(i, 1); rerender(); };
    const nw = $('.newsong', card);
    if (nw) nw.onclick = () => {
      const s = { id: uid(), title: it.titleHint || 'New song', aka: [], key: it.key || '', body: '', sourceDate: today() };
      songs.push(s);
      saveSongs();
      it.songId = s.id;
      saveSets();
      go(`#/song/${s.id}/${set.id}`);
    };
    card.querySelectorAll('[data-split]').forEach((b) => {
      b.onclick = () => {
        const lines = it.flowText.split('\n');
        const at = +b.dataset.split;
        const title = lines[at].trim();
        const rest = lines.slice(at + 1).join('\n');
        it.flowText = lines.slice(0, at).join('\n');
        const song = findSongByTitle(title);
        set.songs.splice(i + 1, 0, { songId: song ? song.id : '', titleHint: song ? '' : title, key: song ? song.key : '', flowText: rest });
        rerender();
      };
    });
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

function setSongCard(set, it, i, songOpts) {
  const song = songById(it.songId);
  const lines = (it.flowText || '').split('\n');
  const items = [];
  const warnings = [];
  lines.forEach((ln, idx) => {
    for (const x of L.parseFlowLine(ln)) {
      items.push(x);
      if (x.kind === 'unknown')
        warnings.push(`<li>Didn't understand <q>${esc(x.text)}</q>
          <button class="small" data-split="${idx}">New song starts here</button>
          <button class="small" data-note="${idx}">Keep as a note</button></li>`);
    }
  });
  let strip = '';
  if (song) {
    const blocks = L.resolveFlow(song, items, it.key || song.key);
    strip = L.flowStrip(blocks).map((t) => `<span class="chip">${esc(t)}</span>`).join('');
    for (const b of blocks) if (b.kind === 'section' && b.missing) warnings.push(`<li>${esc(b.label)} isn't in this chart yet. <a href="#/song/${song.id}/${set.id}">Edit the song</a></li>`);
  } else {
    warnings.unshift(`<li>${it.titleHint ? `<q>${esc(it.titleHint)}</q> isn't in your songs yet.` : 'Choose which song this is.'} <button class="small newsong">Add it as a new song</button></li>`);
  }
  return `<li class="card songcard" data-i="${i}">
    <div class="row wrap">
      <span class="num">${i + 1}</span>
      <select class="pick">${songOpts(it.songId)}</select>
      <select class="key">${keyOptions(it.key || (song && song.key))}</select>
      ${song && song.key ? `<span class="muted">orig ${esc(song.key)}</span>` : ''}
      <span class="spacer"></span>
      <button class="small up" aria-label="Move up">↑</button><button class="small down" aria-label="Move down">↓</button><button class="small rm" aria-label="Remove">✕</button>
    </div>
    ${strip ? `<div class="strip">${strip}</div>` : ''}
    <textarea class="flow" rows="${Math.min(26, Math.max(3, lines.length + 1))}" placeholder="Flow from the leader, one part per line">${esc(it.flowText || '')}</textarea>
    ${warnings.length ? `<ul class="warn">${warnings.join('')}</ul>` : ''}
  </li>`;
}

function confirmInline(btn, text) {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = '1';
  const old = btn.textContent;
  btn.textContent = text;
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = old; }, 2500);
  return false;
}

// ---------- library ----------
function viewLibrary() {
  app.innerHTML = `${nav('library')}
  <main class="page">
    <div class="row between"><h1>Songs</h1><button class="primary" id="new">New song</button></div>
    <input id="q" type="search" placeholder="Search title, Chinese title or artist">
    <ul class="cards" id="list"></ul>
  </main>`;
  const draw = () => {
    const q = L.normTitle($('#q').value);
    $('#list').innerHTML = sortedSongs()
      .filter((s) => !q || L.normTitle([s.title, ...(s.aka || []), s.artist || ''].join(' ')).includes(q))
      .map((s) => `<li class="card"><a href="#/song/${s.id}"><b>${esc(s.title)}</b>${s.aka && s.aka.length ? ' · ' + esc(s.aka.join(', ')) : ''}<br>
        <span class="muted">${esc(s.artist || '')}${s.key ? ' · Key ' + esc(s.key) : ''}${s.ccli ? ' · CCLI ' + esc(s.ccli) : ''}</span></a></li>`)
      .join('');
  };
  $('#q').oninput = draw;
  draw();
  $('#new').onclick = () => {
    const s = { id: uid(), title: 'New song', aka: [], key: '', body: '', sourceDate: today() };
    songs.push(s);
    saveSongs();
    go('#/song/' + s.id);
  };
}

// ---------- song editor ----------
function viewSong(id, backSet) {
  const song = songById(id);
  if (!song) return go('#/library');
  let previewKey = song.key;
  app.innerHTML = `${nav('library')}
  <main class="page">
    <div class="row between wrap">
      <a href="${backSet ? '#/set/' + backSet : '#/library'}">← Back</a>
      <span class="muted" id="saved"></span>
    </div>
    <div class="grid">
      <label>Title<input id="title" value="${esc(song.title)}"></label>
      <label>Other titles (e.g. Chinese), comma separated<input id="aka" value="${esc((song.aka || []).join(', '))}"></label>
      <label>Writers / artist<input id="artist" value="${esc(song.artist || '')}"></label>
      <label>Original key<select id="key">${keyOptions(song.key)}</select></label>
      <label>Tempo (bpm)<input id="tempo" inputmode="numeric" value="${esc(song.tempo || '')}"></label>
      <label>CCLI number<input id="ccli" inputmode="numeric" value="${esc(song.ccli || '')}"></label>
      <label class="wide">Source (link or where the chart came from)<input id="source" value="${esc(song.source || '')}"></label>
      <label>Source date<input id="sourceDate" type="date" value="${esc(song.sourceDate || '')}"></label>
    </div>
    <details class="card paste" ${song.body ? '' : 'open'}>
      <summary><b>Paste a chart from a website</b></summary>
      <p class="muted">Paste chords-over-lyrics text or ChordPro. Section names like Verse 1, Chorus, Bridge, 主歌, 副歌 are picked up. A Chinese line under an English line (or the other way round) becomes the second-language line.</p>
      <textarea id="import" rows="8"></textarea>
      <div class="row"><button class="primary" id="convert">Convert and replace chart</button><button id="append">Convert and add to the end</button></div>
    </details>
    <div class="editor">
      <div>
        <div class="row between"><b>Chart (ChordPro)</b><span class="muted small">[G] = chord · {c: Chorus} = section · &gt; line = second language</span></div>
        <textarea id="body" rows="24" spellcheck="false">${esc(song.body || '')}</textarea>
      </div>
      <div>
        <div class="row between"><b>Preview</b><select id="pkey">${keyOptions(previewKey)}</select></div>
        <div class="preview stage-like" id="preview"></div>
      </div>
    </div>
    <div class="row wrap"><button id="export">Download .chordpro file</button><button class="danger" id="del">Delete song</button></div>
  </main>`;
  const fields = ['title', 'artist', 'tempo', 'ccli', 'source', 'sourceDate'];
  const save = () => {
    for (const f of fields) song[f] = $('#' + f).value.trim();
    song.aka = $('#aka').value.split(/[,，]/).map((x) => x.trim()).filter(Boolean);
    song.key = $('#key').value;
    song.body = $('#body').value;
    saveSongs();
    $('#saved').textContent = 'Saved';
    preview();
  };
  const preview = () => {
    const blocks = L.resolveFlow(song, null, previewKey || song.key);
    $('#preview').innerHTML = renderBlocks(blocks, { repeats: 'full' });
  };
  app.querySelectorAll('input, select#key, textarea#body').forEach((el) => (el.oninput = save));
  $('#key').onchange = save;
  $('#pkey').onchange = (e) => { previewKey = e.target.value; preview(); };
  const convert = (append) => {
    const { meta, body } = L.importChart($('#import').value);
    if (meta.title && (!song.title || song.title === 'New song')) $('#title').value = meta.title;
    if (meta.key && !song.key) $('#key').innerHTML = keyOptions(meta.key);
    if (meta.artist && !song.artist) $('#artist').value = meta.artist;
    if (meta.tempo && !song.tempo) $('#tempo').value = meta.tempo;
    if (meta.ccli && !song.ccli) $('#ccli').value = meta.ccli;
    if (meta.source && !song.source) $('#source').value = meta.source;
    $('#body').value = append && $('#body').value.trim() ? $('#body').value.trim() + '\n\n' + body : body;
    $('#import').value = '';
    save();
  };
  $('#convert').onclick = () => convert(false);
  $('#append').onclick = () => convert(true);
  $('#export').onclick = () => download(`${song.title || 'song'}.chordpro`, L.songToChordPro(song), 'text/plain');
  $('#del').onclick = (e) => {
    if (!confirmInline(e.target, 'Tap again to delete')) return;
    songs = songs.filter((s) => s !== song);
    saveSongs();
    go(backSet ? '#/set/' + backSet : '#/library');
  };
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

function viewStage(id, page) {
  const set = setById(id);
  if (!set) return go('#/');
  document.body.classList.add('on-stage');
  const total = set.songs.length + 1; // page 0 = overview
  page = Math.max(0, Math.min(page, total - 1));
  const draw = () => {
    app.innerHTML = `<div class="stage">${page === 0 ? overviewPage(set) : songPage(set, page - 1)}
      <div class="tap left" aria-label="Previous"></div><div class="tap right" aria-label="Next"></div><div class="tap mid"></div>
      <div class="toolbar hidden">
        <a class="button" href="#/set/${set.id}">✕ Exit</a>
        ${page > 0 ? `<button id="kdown">Key −</button><button id="kup">Key +</button>` : ''}
        <button id="theme">${settings.theme === 'dark' ? 'Light' : 'Dark'}</button>
        <button id="rep">${settings.repeats === 'compact' ? 'Full repeats' : 'Short repeats'}</button>
        <span class="muted">${page}/${total - 1}</span>
      </div></div>`;
    const box = $('.fit', app);
    if (box) fitBox(box, window.innerWidth > window.innerHeight ? 3 : 2);
    $('.tap.left').onclick = prev;
    $('.tap.right').onclick = next;
    $('.tap.mid').onclick = () => $('.toolbar').classList.toggle('hidden');
    const tb = $('.toolbar');
    if ($('#kup', tb)) {
      const it = set.songs[page - 1];
      const s = songById(it.songId);
      $('#kup', tb).onclick = () => { it.key = shiftKey(it.key || (s && s.key), 1); saveSets(); draw(); $('.toolbar').classList.remove('hidden'); };
      $('#kdown', tb).onclick = () => { it.key = shiftKey(it.key || (s && s.key), -1); saveSets(); draw(); $('.toolbar').classList.remove('hidden'); };
    }
    $('#theme', tb).onclick = () => { settings.theme = settings.theme === 'dark' ? 'light' : 'dark'; saveSettings(); applyTheme(); draw(); };
    $('#rep', tb).onclick = () => { settings.repeats = settings.repeats === 'compact' ? 'full' : 'compact'; saveSettings(); draw(); };
  };
  const show = (p) => {
    page = Math.max(0, Math.min(p, total - 1));
    history.replaceState(null, '', `#/stage/${set.id}/${page}`);
    draw();
  };
  const next = () => show(page + 1);
  const prev = () => show(page - 1);
  const onKey = (e) => {
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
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
  const onResize = () => draw();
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
      <p class="muted">Next song: right arrow, down arrow, Page Down, space, a pedal, a tap on the right side, or a swipe left. Previous: the opposite. Tap the middle for Exit, key change and theme. The screen stays awake while on stage.</p>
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
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
route();

// test hook
window.__sb = { L, get songs() { return songs; }, get sets() { return sets; }, saveSets, saveSongs, setData(s, t) { songs = s; sets = t; saveSongs(); saveSets(); } };
