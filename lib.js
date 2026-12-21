// Set Builder core: chords, transposition, chart import, ChordPro parsing,
// leader flow parsing and flow resolution. Pure functions, no DOM.

// ---------- Notes and keys ----------
const NOTE_INDEX = {
  C: 0, 'B#': 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11,
};
const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const MAJOR_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MAJOR_FLAT = [false, true, false, true, false, true, false, false, true, false, true, false];
const MINOR_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
const MINOR_FLAT = [true, false, true, true, false, true, false, true, false, false, true, false];

function normAcc(s) {
  return s.replace(/♯/g, '#').replace(/♭/g, 'b');
}

// "Bb", "f#m", "C#min" -> {index, minor, name, flats}
export function parseKey(raw) {
  if (!raw) return null;
  const m = /^\s*([A-Ga-g])([#b♯♭]?)\s*(m|min|minor)?\s*$/.exec(String(raw));
  if (!m) return null;
  const root = m[1].toUpperCase() + normAcc(m[2] || '');
  const index = NOTE_INDEX[root];
  if (index === undefined) return null;
  const minor = !!m[3];
  return keyFromIndex(index, minor);
}

export function keyFromIndex(index, minor = false) {
  const i = ((index % 12) + 12) % 12;
  const root = minor ? MINOR_NAMES[i] : MAJOR_NAMES[i];
  return { index: i, minor, name: root + (minor ? 'm' : ''), flats: minor ? MINOR_FLAT[i] : MAJOR_FLAT[i] };
}

export function semitonesBetween(fromKey, toKey) {
  const a = parseKey(fromKey);
  const b = parseKey(toKey);
  if (!a || !b) return 0;
  let d = (b.index - a.index) % 12;
  if (d < 0) d += 12;
  return d;
}

// ---------- Chords ----------
const QUALITY_RE = /^(?:maj|min|mi|ma|m|M|dim|aug|sus|add|no|omit|alt|[0-9]|[#b♯♭+\-°ø()^Δ])*$/;
const CHORD_RE = /^([A-G])([#b♯♭]?)([^/]*)(?:\/([A-G])([#b♯♭]?))?$/;

export function parseChord(token) {
  const m = CHORD_RE.exec(token);
  if (!m) return null;
  if (!QUALITY_RE.test(m[3])) return null;
  return { root: m[1] + normAcc(m[2]), quality: m[3], bass: m[4] ? m[4] + normAcc(m[5]) : null };
}

export function isChord(token) {
  return !!parseChord(token);
}

function shiftNote(note, semis, flats) {
  const i = NOTE_INDEX[note];
  if (i === undefined) return note;
  const j = (((i + semis) % 12) + 12) % 12;
  return (flats ? FLAT : SHARP)[j];
}

export function transposeChord(chord, semis, flats) {
  const c = parseChord(chord);
  if (!c) return chord;
  if (!semis) {
    // still normalise spelling to the target key's preference
    semis = 0;
  }
  let out = shiftNote(c.root, semis, flats) + c.quality;
  if (c.bass) out += '/' + shiftNote(c.bass, semis, flats);
  return out;
}

// Nashville numbers: "1654" in key D -> ["D","Bm","A","G"]
const SCALE = [0, 2, 4, 5, 7, 9, 11];
const DEGREE_QUALITY = ['', 'm', 'm', '', '', 'm', 'dim'];
export function numbersToChords(numbers, keyName) {
  const key = parseKey(keyName);
  if (!key) return null;
  const out = [];
  const re = /([b#]?)([1-7])(m)?/g;
  let m;
  while ((m = re.exec(numbers))) {
    const idx = key.index + SCALE[+m[2] - 1] + (m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0);
    const name = (key.flats ? FLAT : SHARP)[((idx % 12) + 12) % 12];
    const q = m[3] ? 'm' : m[1] ? '' : DEGREE_QUALITY[+m[2] - 1];
    out.push(name + q);
  }
  return out;
}

// ---------- Section names ----------
// Canonical types and the words that mean them.
const SECTION_SYNONYMS = [
  ['prechorus', ['pre chorus', 'prechorus', 'pre-chorus', 'pre-c', 'pre c', 'prec', 'pc', '导歌', '導歌', '预副歌', '預副歌', '前副歌']],
  ['postchorus', ['post chorus', 'postchorus', 'post-chorus']],
  ['chorus', ['chorus', 'ch', 'c', '副歌']],
  ['verse', ['verse', 'vs', 'v', '主歌']],
  ['bridge', ['bridge', 'br', 'b', '桥段', '橋段']],
  ['intro', ['intro', 'i', '前奏']],
  ['interlude', ['interlude', 'turnaround', 'int', '间奏', '間奏']],
  ['instrumental', ['instrumental', 'inst', 'solo']],
  ['refrain', ['refrain', 'r']],
  ['tag', ['tag', 't']],
  ['vamp', ['vamp']],
  ['outro', ['outro', 'ending', 'end', 'o', '尾奏', '结尾', '結尾']],
  ['free', ['free worship', 'spontaneous', 'free']],
];
export const SECTION_LABEL = {
  intro: 'Intro', verse: 'Verse', prechorus: 'Pre-Chorus', chorus: 'Chorus', postchorus: 'Post-Chorus',
  bridge: 'Bridge', interlude: 'Interlude', instrumental: 'Instrumental', refrain: 'Refrain', tag: 'Tag',
  vamp: 'Vamp', outro: 'Outro', free: 'Free worship', section: 'Section',
};
export const SECTION_ABBR = {
  intro: 'I', verse: 'V', prechorus: 'PC', chorus: 'C', postchorus: 'PoC', bridge: 'B', interlude: 'Int',
  instrumental: 'Inst', refrain: 'R', tag: 'T', vamp: 'Vamp', outro: 'O', free: 'Free', section: '§',
};

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Long words only (used to find a section anywhere inside a sentence).
const LONG_WORDS = [];
for (const [type, words] of SECTION_SYNONYMS) {
  for (const w of words) {
    if (w.length >= 3 || /[^\x00-\x7f]/.test(w)) LONG_WORDS.push([type, w]);
  }
}
LONG_WORDS.sort((a, b) => b[1].length - a[1].length);
const LONG_RE = new RegExp(
  '(^|[^a-z])(' + LONG_WORDS.map(([, w]) => escapeRe(w).replace(/[ -]/g, '[\\s-]*')).join('|') + ')\\s*(\\d+)?(?![a-z])',
  'i'
);

function typeForWord(word) {
  const w = word.toLowerCase().replace(/[\s-]+/g, ' ').trim();
  for (const [type, words] of SECTION_SYNONYMS) {
    for (const x of words) if (x.replace(/-/g, ' ') === w) return type;
  }
  // tolerate "pre chorus" written as "prechorus", "pre-chorus", etc.
  const squashed = w.replace(/ /g, '');
  for (const [type, words] of SECTION_SYNONYMS) {
    for (const x of words) if (x.replace(/[\s-]/g, '') === squashed) return type;
  }
  return null;
}

// Find the first section name inside text. Returns {type, num, start, end} or null.
export function findSection(text) {
  const m = LONG_RE.exec(text);
  if (!m) return null;
  const type = typeForWord(m[2]);
  if (!type) return null;
  const start = m.index + m[1].length;
  return { type, num: m[3] ? +m[3] : null, start, end: m.index + m[0].length };
}

// Short abbreviation token such as V1, C, PC2, B, Pre-C -> {type, num}
const ABBR_RE = /^(pre-?c|pc|poc|int|inst|v|c|b|i|t|r|o)(\d+)?$/i;
export function parseAbbrToken(tok) {
  const m = ABBR_RE.exec(tok);
  if (!m) return null;
  const type = typeForWord(m[1].toLowerCase().replace('-', ' ').replace('prec', 'pre c').replace('pre c', 'pre c'));
  if (!type) return null;
  return { type, num: m[2] ? +m[2] : null };
}

// Section header line in a chart: "[Verse 1]", "Verse 1:", "CHORUS", "副歌", "{c: Bridge}"
export function parseSectionHeader(line) {
  let s = line.trim();
  if (!s) return null;
  const dir = /^\{\s*(?:c|comment|ci|comment_italic|cb|comment_box)\s*:\s*(.*?)\s*\}$/i.exec(s);
  if (dir) s = dir[1];
  s = s.replace(/^\[(.*)\]$/, '$1').replace(/^\((.*)\)$/, '$1').replace(/[:：]\s*$/, '').trim();
  if (!s || s.length > 40) return null;
  const sec = findSection(s);
  let type, num, rest;
  if (sec && sec.start === 0) {
    type = sec.type;
    num = sec.num;
    rest = s.slice(sec.end).trim();
  } else {
    const ab = parseAbbrToken(s.split(/\s+/)[0]);
    if (!ab || !/^[A-Za-z-]+\d*$/.test(s.split(/\s+/)[0]) || s.split(/\s+/)[0].length > 5) return null;
    // single-letter abbreviations only when they are the whole line plus optional number
    if (!/^(?:pre-?c|pc|v|c|b|i|t|r|o)\d*$/i.test(s.split(/\s+/)[0])) return null;
    type = ab.type;
    num = ab.num;
    rest = s.split(/\s+/).slice(1).join(' ');
    if (/^[A-G]$/.test(s)) return null; // a lone chord name, not a header
    // "B5", "C2", "B7" are chords (power chord, sus2...). Only B1/C1/B3/C3 style are read as Bridge 1 / Chorus 3.
    const first = s.split(/\s+/)[0];
    if (/^[A-G]/.test(first) && isChord(first) && !/^[A-G](1|3)$/.test(first)) return null;
    if (isChordLine(s) && !/^[A-G](1|3)$/.test(s)) return null;
  }
  // anything left must be a repeat marker or short note in brackets
  const note = rest.replace(/^[-–:]\s*/, '').trim();
  if (note && !/^(\(.*\)|x\s*\d+|\d+\s*x|×\s*\d+|repeat.*)$/i.test(note)) {
    // "Chorus" followed by words is probably a lyric line, unless it is the chords of an intro
    return { type, num, label: s, inlineChords: isChordLine(note) ? note : null, notChordsRest: isChordLine(note) ? null : note };
  }
  return { type, num, label: s, inlineChords: null, note: note || null };
}

// ---------- Chart import (chords-over-lyrics text -> ChordPro) ----------
const CHORDLINE_IGNORE = /^(\||\|\||\/|-|–|\.|\.\.\.|x\d+|\(x\d+\)|\d+x|\(\d+x\)|×\d+|n\.?c\.?|\(|\)|:\||\|:|%)$/i;

export function isChordLine(line) {
  const toks = line.trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return false;
  let chords = 0;
  for (let t of toks) {
    if (CHORDLINE_IGNORE.test(t)) continue;
    t = t.replace(/^[|(\[]+|[|)\],]+$/g, '');
    if (!t || CHORDLINE_IGNORE.test(t)) continue;
    // "G-D" or "G/" fragments
    const parts = t.split(/-(?=[A-G])/);
    if (!parts.every((p) => isChord(p.replace(/\/+$/, '')))) return false;
    chords++;
  }
  return chords > 0;
}

const CJK_RE = /[　-〿㐀-䶿一-鿿豈-﫿＀-￯]/;
export function hasCJK(s) {
  return CJK_RE.test(s);
}
function charWidth(ch) {
  return CJK_RE.test(ch) ? 2 : 1;
}

// Merge a chord line above a lyric line into ChordPro inline chords.
export function mergeChordLine(chordLine, lyric) {
  const chords = [];
  const re = /\S+/g;
  let m;
  while ((m = re.exec(chordLine))) {
    const tok = m[0];
    if (CHORDLINE_IGNORE.test(tok)) continue;
    chords.push({ col: m.index, chord: tok.replace(/^[|(\[]+|[|)\],]+$/g, '') });
  }
  const chars = Array.from(lyric);
  // map display column -> char index
  const colToIdx = [];
  let col = 0;
  chars.forEach((ch, i) => {
    const w = charWidth(ch);
    for (let k = 0; k < w; k++) colToIdx[col + k] = i;
    col += w;
  });
  const lyricWidth = col;
  const inserts = new Map();
  for (const c of chords) {
    let idx;
    if (c.col >= lyricWidth) {
      idx = chars.length + Math.ceil((c.col - lyricWidth) / 1);
    } else {
      idx = colToIdx[c.col];
    }
    if (!inserts.has(idx)) inserts.set(idx, []);
    inserts.get(idx).push(c.chord);
  }
  const maxIdx = Math.max(chars.length, ...inserts.keys());
  let out = '';
  for (let i = 0; i <= maxIdx; i++) {
    if (inserts.has(i)) out += inserts.get(i).map((c) => `[${c}]`).join('');
    if (i < chars.length) out += chars[i];
    else if (i < maxIdx) out += ' ';
  }
  return out.replace(/\s+$/, '');
}

const META_LINE_RE = /^\s*(title|key|original key|artist|author|writer|writers|words and music|tempo|bpm|time|ccli(?: song)?(?: #| number)?|capo|copyright|source|原调|原調|调|調|选调|選調|演唱|作词|作詞|作曲|词曲|詞曲|拍速|速度|节拍|節拍)\s*[:：]?\s*(.+)$/i;
const JUNK_RE = [
  /^(tuning|difficulty|strumming|tabbed by|tab by|transcribed by|chords? by|submitted by|rating|views?|print|ultimate[- ]guitar|chordify|last edit|edit|add to playlist|report bad tab|font|autoscroll|transpose|simplify|chords used|chord diagrams?|show more|hide|share|download|advertisement|sponsored)\b/i,
  /https?:\/\/|www\./i,
  /^page\s*\d+(\s*\/\s*\d+)?$/i,
  /^[eBGDAEbgda]\|[-0-9|hpbr\/\\~x ]+\|?$/, // guitar tab staff
  /^x\s*\d*$/i,
  /^[-=_*~]{3,}$/,
  /^©|^copyright\b/i,
  /^\d+\s*(views|likes)$/i,
];
const META_CHECK = (line) => {
  const m = META_LINE_RE.exec(line);
  if (!m) return null;
  // "Key" with no separator only counts when followed by a key name, e.g. "Key G"
  const word = m[1].toLowerCase();
  if (!/[:：]/.test(line.slice(0, line.indexOf(m[2]))) && !/^(capo|key|原调|原調)/i.test(word)) return null;
  if (/^(capo|key)$/i.test(word) && !/[:：]/.test(line) && !/^[A-G#b0-9]/.test(m[2])) return null;
  return m;
};

// Convert pasted text (chords-over-lyrics, ChordPro, or a mix) into ChordPro body + metadata.
// meta: {title, artist, key, keyGuessed, tempo, ccli, source, capo, sections}
export function importChart(text) {
  const meta = {};
  const lines = text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/ /g, ' ').split('\n');
  const out = [];
  let lastLyricCJK = null; // script of the last chorded lyric line
  let lastWasLyric = false;
  let seenContent = false;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].replace(/\s+$/, '');
    const line = raw.trim();
    if (!line) {
      out.push('');
      lastWasLyric = false;
      continue;
    }
    if (JUNK_RE.some((re) => re.test(line))) continue;
    const mm = META_CHECK(line);
    if (mm && !isChordLine(line)) {
      const k = mm[1].toLowerCase();
      const v = mm[2].trim();
      if (/^(key|original key|原调|原調|调|調|选调|選調)$/.test(k)) {
        const km = v.match(/[A-G][#b♯♭]?m?(?![a-z])/);
        if (km) meta.key = km[0];
      } else if (/^(tempo|bpm|拍速|速度)$/.test(k)) meta.tempo = (v.match(/\d+/) || [v])[0];
      else if (k === 'title') meta.title = v;
      else if (k.startsWith('ccli')) meta.ccli = v.replace(/[^0-9]/g, '');
      else if (k === 'source') meta.source = v;
      else if (k === 'capo') {
        const n = v.match(/\d+/);
        if (n) meta.capo = +n[0];
      } else if (/^(artist|author|writer|writers|words and music|演唱|作词|作詞|作曲|词曲|詞曲)$/.test(k)) meta.artist = meta.artist ? meta.artist + ', ' + v : v;
      continue;
    }
    if (/^\{.*\}$/.test(line)) {
      const d = /^\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}$/i.exec(line);
      if (d) {
        const k = d[1].toLowerCase();
        const v = d[2] || '';
        if (k === 'title' || k === 't') { meta.title = v; continue; }
        if (k === 'key') { meta.key = v; continue; }
        if (k === 'artist' || k === 'subtitle' || k === 'st') { meta.artist = v; continue; }
        if (k === 'tempo') { meta.tempo = v; continue; }
        if (k === 'ccli') { meta.ccli = v; continue; }
        if (k === 'source') { meta.source = v; continue; }
        if (k === 'capo') { meta.capo = +v || 0; continue; }
      }
      out.push(line);
      lastWasLyric = false;
      continue;
    }
    const hdr = parseSectionHeader(line);
    if (hdr && !hdr.notChordsRest) {
      const label = hdr.inlineChords ? line.slice(0, line.indexOf(hdr.inlineChords)).replace(/[:：\-–\s]+$/, '') : line.replace(/^\[(.*)\]$/, '$1').replace(/[:：]\s*$/, '');
      out.push(`{c: ${label.trim()}}`);
      if (hdr.inlineChords) out.push(chordOnlyToPro(hdr.inlineChords));
      lastWasLyric = false;
      seenContent = true;
      continue;
    }
    if (isChordLine(line)) {
      const next = (lines[i + 1] || '').replace(/\s+$/, '');
      const nextTrim = next.trim();
      if (nextTrim && !isChordLine(nextTrim) && !isHeaderLine(nextTrim) && !META_CHECK(nextTrim) && !/^\{.*\}$/.test(nextTrim) && !JUNK_RE.some((re) => re.test(nextTrim))) {
        // align on raw columns (keep leading spaces of both lines)
        const lead = Math.min(leadingSpaces(raw), leadingSpaces(next));
        out.push(mergeChordLine(raw.slice(lead), next.slice(lead)));
        lastLyricCJK = hasCJK(next);
        lastWasLyric = true;
        i++;
      } else {
        out.push(chordOnlyToPro(line));
        lastWasLyric = false;
      }
      seenContent = true;
      continue;
    }
    if (/\[[^\]]+\]/.test(line)) {
      // already ChordPro inline chords
      out.push(line);
      lastLyricCJK = hasCJK(line.replace(/\[[^\]]*\]/g, ''));
      lastWasLyric = true;
      seenContent = true;
      continue;
    }
    // A short first line before any chords is usually the song title, e.g. "Way Maker Chords by Sinach"
    if (!seenContent && !meta.title && line.length < 80) {
      const t = line.replace(/\s*[|｜]\s*.*$/, '');
      const by = /\s+(?:chords?|tabs?|lyrics|和弦|歌词|歌詞|吉他谱|吉他譜)?\s*(?:by|-|–|—)\s+(.+)$/i.exec(t);
      meta.title = t.replace(/\s+(?:chords?|tabs?|lyrics|and chords|和弦|歌词|歌詞|吉他谱|吉他譜)(\s.*)?$/i, '').replace(/\s+(?:by|-|–|—)\s+.+$/i, '').trim();
      if (by && !meta.artist) meta.artist = by[1].trim();
      continue;
    }
    // plain lyric line: translation if it follows a chorded line in the other script
    if (lastWasLyric && lastLyricCJK !== null && hasCJK(line) !== lastLyricCJK) {
      out.push('> ' + line);
      lastWasLyric = false;
      continue;
    }
    out.push(line);
    lastWasLyric = false;
    seenContent = true;
  }
  // collapse 3+ blank lines
  let body = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  // Capo: chord shapes are written lower than they sound. Move them up so keys play in the real key.
  if (meta.capo) {
    const target = meta.key ? parseKey(meta.key) : null;
    body = transposeBody(body, meta.capo, target ? target.flats : false);
    if (!meta.key) meta.keyFromCapo = true;
  }
  if (!meta.key) {
    const g = guessKey(body);
    if (g) { meta.key = g; meta.keyGuessed = true; }
  }
  meta.sections = parseBody(body).filter((s) => s.type !== 'section').length;
  return { meta, body };
}

export function transposeBody(body, semis, flats) {
  return body.replace(/\[([^\]]+)\]/g, (m, c) => (isChord(c) ? `[${transposeChord(c, semis, flats)}]` : m));
}

// First chord of the song is a good guess for its key.
export function guessKey(body) {
  const m = /\[([^\]]+)\]/.exec(body);
  if (!m) return null;
  const c = parseChord(m[1]);
  if (!c) return null;
  const minor = /^m(?!aj)/.test(c.quality);
  const k = parseKey(c.root + (minor ? 'm' : ''));
  return k ? k.name : null;
}

function leadingSpaces(s) {
  return s.length - s.replace(/^\s+/, '').length;
}

function chordOnlyToPro(line) {
  return line
    .trim()
    .split(/\s+/)
    .map((t) => {
      const clean = t.replace(/^[|(\[]+|[|)\],]+$/g, '');
      if (clean && isChord(clean)) return t.replace(clean, `[${clean}]`);
      return t;
    })
    .join(' ');
}

// ---------- ChordPro body -> sections ----------
// Section: {type, num, label, lines:[{kind:'lyric'|'chords'|'tr'|'comment', segs?, text?}]}
export function parseLine(text) {
  const segs = [];
  const re = /\[([^\]]*)\]/g;
  let last = 0;
  let m;
  let pending = null;
  while ((m = re.exec(text))) {
    const before = text.slice(last, m.index);
    if (pending !== null || before) segs.push({ chord: pending, text: before });
    pending = m[1];
    last = m.index + m[0].length;
  }
  const tail = text.slice(last);
  if (pending !== null || tail) segs.push({ chord: pending, text: tail });
  const hasChords = segs.some((s) => s.chord);
  const lyricText = segs.map((s) => s.text).join('');
  if (hasChords && !lyricText.trim()) return { kind: 'chords', segs };
  // bar lines like "| [G] / / / | [D] |" or "|| [G] | [D] ||": chords and bar symbols on one row
  if (hasChords && /^[\s|/\\:.\-–—x×0-9()%]*$/i.test(lyricText)) return { kind: 'chords', segs, bars: true };
  if (!hasChords) return { kind: 'lyric', segs: [{ chord: null, text }] };
  return { kind: 'lyric', segs };
}

export function parseBody(body) {
  const sections = [];
  let cur = null;
  const start = (type, num, label) => {
    cur = { type, num, label, lines: [] };
    sections.push(cur);
  };
  const lines = (body || '').replace(/\r\n?/g, '\n').split('\n');
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    const t = line.trim();
    const env = /^\{\s*(start_of_|so)([a-z]+)?\s*(?::\s*(.*?))?\s*\}$/i.exec(t);
    if (env) {
      const kind = (env[2] || '').toLowerCase();
      const map = { verse: 'verse', v: 'verse', chorus: 'chorus', c: 'chorus', bridge: 'bridge', b: 'bridge' };
      const label = env[3] || SECTION_LABEL[map[kind] || 'section'];
      const h = parseSectionHeader(label);
      start(h ? h.type : map[kind] || 'section', h ? h.num : null, label);
      continue;
    }
    if (/^\{\s*(end_of_|eo)[a-z]*\s*\}$/i.test(t)) continue;
    if (/^\{.*\}$/.test(t)) {
      const h = parseSectionHeader(t);
      if (h && !h.notChordsRest) {
        start(h.type, h.num, t.replace(/^\{\s*[a-z_]+\s*:\s*/i, '').replace(/\}$/, '').trim());
        if (h.inlineChords) cur.lines.push(parseLine(chordOnlyToPro(h.inlineChords)));
        continue;
      }
      const c = /^\{\s*(?:c|comment|ci|cb)\s*:\s*(.*?)\s*\}$/i.exec(t);
      if (c) {
        if (!cur) start('section', null, '');
        // older imports saved chord lines like "B5" as {c: B5}: show them as chords again
        if (isChordLine(c[1])) cur.lines.push(parseLine(chordOnlyToPro(c[1])));
        else cur.lines.push({ kind: 'comment', text: c[1] });
      }
      continue; // other directives ignored
    }
    if (!t) {
      if (cur && cur.lines.length && cur.lines[cur.lines.length - 1].kind !== 'blank') cur.lines.push({ kind: 'blank' });
      continue;
    }
    const plainHdr = !/\[[^\]]+\]/.test(t.replace(/^\[(.*)\]$/, '')) ? parseSectionHeader(t) : null;
    if (plainHdr && !plainHdr.notChordsRest && !t.startsWith('>')) {
      start(plainHdr.type, plainHdr.num, t.replace(/^\[(.*)\]$/, '$1').replace(/[:：]\s*$/, ''));
      continue;
    }
    if (!cur) start('section', null, '');
    if (t.startsWith('>')) {
      cur.lines.push({ kind: 'tr', text: t.replace(/^>\s?/, '') });
      continue;
    }
    cur.lines.push(parseLine(line));
  }
  for (const s of sections) {
    while (s.lines.length && s.lines[s.lines.length - 1].kind === 'blank') s.lines.pop();
  }
  // number repeated unnumbered sections? keep as is; matching uses order.
  return sections.filter((s) => s.lines.length || s.label);
}

// ---------- Leader flow parsing ----------
const CUE_WORDS = [
  'slow down', 'speed up', 'half time', 'double time', 'keys only', 'piano only', 'no drums', 'band out', 'all in',
  'a cappella', 'acapella', 'acappella', 'build', 'drop', 'hold', 'wash', 'soft', 'quiet', 'big', 'stop', 'break',
  'swell', 'pad', 'fade', 'fade out', 'tacet', 'unison', 'loud', 'down', 'ritard', 'rit', 'end', 'ending on',
];

const KEYCHANGE_RE = /\b(?:raise|raised|modulate|modulation|key\s*change|change\s*key|lift|go\s*up|up|step\s*up)\b\s*(?:to\s+)?(?:key\s*(?:of\s*)?)?([A-G][#b♯♭]?)(?:\s*key)?(?![a-z#])/i;
const KEYCHANGE_RE2 = /\bkey\s*(?:change\s*)?(?:to|of|:)?\s*([A-G][#b♯♭]?m?)\b/i;
// "x 4" / "(x4)" first, then "4x", then "4 times" -- order matters ("Verse 2 x 3")
const MULT_RES = [
  /\(?\s*[x×]\s*(\d+)\s*\)?(?![0-9])/i,
  /\(?\s*\b(\d+)\s*[x×]\s*\)?(?![a-z0-9])/i,
  /\(?\s*\b(\d+)\s*times?\b\s*\)?/i,
];
const PROG_RE = /(?:^|[\s(])((?:[b#]?[1-7]m?){2,})(?=$|[\s)/,])/g;

// One flow line -> item
// item: {kind:'section', type, num, mult, cues[], note, raw, repeatLast}
//     | {kind:'bar', label, cues[], progressions:[string], mult, raw}
//     | {kind:'keychange', key, leadIn, cues[], raw}
//     | {kind:'header', text, raw}  (e.g. "PRAISE")
//     | {kind:'unknown', text, raw}
export function parseFlowLine(rawLine) {
  const raw = rawLine.trim();
  let s = raw.replace(/^[-•*·]\s*/, '').replace(/×/g, 'x').trim();
  if (!s) return [];

  // a line in quotes, or starting with "Note:", is kept as a note for the player
  const q = /^(?:["“'‘](.*)["”'’]|note\s*[:：]\s*(.*))$/i.exec(s);
  if (q) return [{ kind: 'note', text: (q[1] ?? q[2]).trim(), raw }];

  // compact form: "V1 C V2 C B C" or "V1-C-V2"
  const compactToks = s.split(/[\s,>→\-–]+/).filter(Boolean);
  if (compactToks.length >= 2 && compactToks.every((t) => /^(pre-?c|pc|int|inst|v|c|b|i|t|r|o)\d*(x\d+)?$/i.test(t))) {
    return compactToks.map((t) => {
      const m = /^(.*?)(?:x(\d+))?$/i.exec(t);
      const ab = parseAbbrToken(m[1]);
      return { kind: 'section', type: ab.type, num: ab.num, mult: m[2] ? +m[2] : 1, cues: [], note: null, raw: t };
    });
  }

  // all-caps one-word set headers like PRAISE / WORSHIP
  if (/^[A-Z][A-Z &/]{2,}$/.test(s) && !findSection(s) && !parseAbbrToken(s)) {
    return [{ kind: 'header', text: s, raw }];
  }

  // multiplier
  let mult = 1;
  for (const re of MULT_RES) {
    const mm = re.exec(s);
    if (mm) {
      mult = +mm[1];
      s = (s.slice(0, mm.index) + ' ' + s.slice(mm.index + mm[0].length)).replace(/\s+/g, ' ').trim();
      break;
    }
  }

  // bracket note, e.g. Chorus2(i won't be quiet)
  let note = null;
  const pn = /\(([^)]*)\)/.exec(s);
  if (pn) {
    note = pn[1].trim();
    s = (s.slice(0, pn.index) + ' ' + s.slice(pn.index + pn[0].length)).replace(/\s+/g, ' ').trim();
  }

  // number progressions
  const progressions = [];
  let pm;
  PROG_RE.lastIndex = 0;
  while ((pm = PROG_RE.exec(s))) progressions.push(pm[1]);
  let rest = s;
  for (const p of progressions) rest = rest.replace(p, ' ');
  rest = rest.replace(/\s*\/\s*/g, ' ').replace(/\s+/g, ' ').trim();

  // key change
  let kc = KEYCHANGE_RE.exec(rest) || (/\braise|modulat|key change|change key\b/i.test(rest) ? KEYCHANGE_RE2.exec(rest) : null);
  if (kc && !/^[A-G]/.test(kc[1])) kc = null; // "up a bit" is not a key change
  if (kc) {
    const key = kc[1][0].toUpperCase() + normAcc(kc[1].slice(1));
    const before = rest.slice(0, kc.index).trim();
    const after = rest.slice(kc.index + kc[0].length).trim();
    const leadIn = before.split(/\s+/).filter((t) => isChord(t));
    const cueText = [before.split(/\s+/).filter((t) => t && !isChord(t)).join(' '), after].filter(Boolean).join(' ');
    return [{ kind: 'keychange', key, leadIn, cues: cueText ? [cueText] : [], note, raw }];
  }

  const sec = findSection(rest);
  const precededByTo = sec && /\bto\s*$/i.test(rest.slice(0, sec.start));
  if (sec && !progressions.length && !precededByTo) {
    const before = rest.slice(0, sec.start).trim();
    const after = rest.slice(sec.end).trim();
    let repeatLast = false;
    const cues = [];
    let b = before;
    if (/\brepeat\b/i.test(b)) {
      repeatLast = true;
      b = b.replace(/\brepeat\b/i, '').trim();
    }
    if (b) cues.push(b);
    if (after) cues.push(after);
    return [{ kind: 'section', type: sec.type, num: sec.num, mult, cues, note, raw, repeatLast }];
  }

  if (progressions.length || precededByTo || looksLikeCue(rest)) {
    let label = null;
    if (sec && !precededByTo && sec.start === 0) {
      label = SECTION_LABEL[sec.type];
      rest = rest.slice(sec.end).trim();
    }
    return [{ kind: 'bar', label, cues: rest ? [rest] : [], progressions, mult, note, raw }];
  }

  // a line that is just a compact single abbreviation like "C" or "V1"
  const ab = parseAbbrToken(rest);
  if (ab && /^(pre-?c|pc|v\d*|c\d*|b\d*|i|t|r|o)$/i.test(rest)) {
    return [{ kind: 'section', type: ab.type, num: ab.num, mult, cues: [], note, raw }];
  }

  return [{ kind: 'unknown', text: raw, raw }];
}

function looksLikeCue(text) {
  const t = text.toLowerCase();
  if (!t) return false;
  const words = t.split(/\s+/);
  // every word must be a cue word, a chord name, a number, or a filler word
  const fillers = new Set(['to', 'and', 'then', 'on', 'the', 'bar', 'bars', 'beat', 'beats', 'last', 'line', 'key', 'into', 'with', 'only', 'all', 'in', 'out', 'more', 'a', 'little']);
  let cueHits = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const two = w + ' ' + (words[i + 1] || '');
    if (CUE_WORDS.includes(two)) { cueHits++; i++; continue; }
    if (CUE_WORDS.includes(w)) { cueHits++; continue; }
    if (isChord(text.split(/\s+/)[i])) continue;
    if (/^\d+$/.test(w) || fillers.has(w)) continue;
    return false;
  }
  return cueHits > 0;
}

// Split a whole pasted message into songs. Library titles help find song starts.
// Returns [{title, key, lines:[items], unknownTitle}]
export function parseFlowMessage(text, library = []) {
  const titles = [];
  for (const song of library) {
    for (const t of [song.title, ...(song.aka || [])]) if (t) titles.push({ id: song.id, norm: normTitle(t) });
  }
  const songs = [];
  let cur = null;
  const newSong = (title, songId, key) => {
    cur = { title: title || '', songId: songId || null, key: key || null, items: [], header: null };
    songs.push(cur);
  };
  let pendingHeader = null;
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  for (const line of lines) {
    if (!line.trim()) continue;
    // "1. Way Maker (E) V1 C V2 C B C" or "Way Maker - Key E"
    const head = /^\s*(?:\d+[.)]\s*)?(.+?)\s*(?:[-–:]\s*)?(?:\(\s*(?:key\s*(?:of\s*)?)?([A-G][#b♯♭]?m?)\s*\)|\bkey\s*(?:of\s*|:\s*)?([A-G][#b♯♭]?m?)\b)\s*[:\-–]?\s*(.*)$/i.exec(line);
    const match = matchTitle(line, titles);
    if (match) {
      newSong(match.text, match.id, head ? head[2] || head[3] : null);
      if (pendingHeader) { cur.header = pendingHeader; pendingHeader = null; }
      const remainder = line.slice(match.end).replace(/^\s*(?:[-–:]\s*)?(?:\(\s*(?:key\s*(?:of\s*)?)?[A-G][#b♯♭]?m?\s*\)|key\s*(?:of\s*|:\s*)?[A-G][#b♯♭]?m?\b)?\s*[:\-–]?\s*/i, '');
      if (remainder.trim()) cur.items.push(...parseFlowLine(remainder));
      continue;
    }
    if (head && /^\s*\d+[.)]/.test(line)) {
      newSong(head[1], null, head[2] || head[3]);
      if (pendingHeader) { cur.header = pendingHeader; pendingHeader = null; }
      if (head[4] && head[4].trim()) cur.items.push(...parseFlowLine(head[4]));
      continue;
    }
    const items = parseFlowLine(line);
    if (items.length === 1 && items[0].kind === 'header') {
      pendingHeader = items[0].text;
      cur = null; // next content starts a new song
      continue;
    }
    if (!cur) {
      // A first line that isn't flow is probably the song title.
      if (items.length === 1 && items[0].kind === 'unknown') {
        newSong(items[0].text, null, null);
        if (pendingHeader) { cur.header = pendingHeader; pendingHeader = null; }
        continue;
      }
      newSong('', null, null);
      if (pendingHeader) { cur.header = pendingHeader; pendingHeader = null; }
    }
    // An unknown line after some sections might be the next song's title. Flag it; the UI lets the user split.
    for (const it of items) {
      if (it.kind === 'unknown') it.maybeTitle = cur.items.length > 0;
    }
    cur.items.push(...items);
  }
  return songs;
}

export function normTitle(t) {
  return t
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9㐀-鿿]+/g, ' ')
    .trim();
}

function matchTitle(line, titles) {
  const n = normTitle(line.replace(/^\s*\d+[.)]\s*/, ''));
  let best = null;
  for (const t of titles) {
    if (!t.norm) continue;
    if (n === t.norm || n.startsWith(t.norm + ' ')) {
      if (!best || t.norm.length > best.norm.length) best = t;
    }
  }
  if (!best) return null;
  // find end position in original line (approximate by word count)
  const words = best.norm.split(' ').length;
  const re = new RegExp('^\\s*(?:\\d+[.)]\\s*)?' + Array(words).fill("[^\\s]+").join('\\s+'));
  const m = re.exec(line);
  return { id: best.id, text: m ? m[0].replace(/^\s*\d+[.)]\s*/, '').trim() : line.trim(), end: m ? m[0].length : line.length };
}

// Turn a flow back into text (for editing in the set builder)
export function flowItemsToText(items) {
  return items.map((it) => it.raw).join('\n');
}

// ---------- Resolve a flow against a song ----------
// Returns blocks for rendering:
// {kind:'section', label, abbr, section, mult, cues, note, key, semis, repeatOf, missing}
// {kind:'bar', label, cues, chords:[[...]], progressions, mult, key}
// {kind:'keychange', key, leadIn:[chords], cues}
// {kind:'note', text}
export function resolveFlow(song, items, serviceKey, opts = {}) {
  const sections = parseBody(song.body || '');
  const origKey = song.key || serviceKey || 'C';
  let curKey = serviceKey || origKey;
  const blocks = [];
  const seen = new Map();
  let lastOfType = {};
  const useItems = items && items.length ? items : sections.map((s) => ({ kind: 'section', type: s.type, num: s.num, mult: 1, cues: [], note: null, raw: s.label, _direct: s }));
  for (const it of useItems) {
    if (it.kind === 'header') continue;
    if (it.kind === 'unknown' || it.kind === 'note') {
      blocks.push({ kind: 'note', text: it.text, unknown: it.kind === 'unknown' });
      continue;
    }
    if (it.kind === 'keychange') {
      const k = parseKey(it.key);
      const kn = k ? k.name : it.key;
      const flats = k ? k.flats : false;
      blocks.push({
        kind: 'keychange',
        key: kn,
        leadIn: it.leadIn.map((c) => transposeChord(c, 0, flats)),
        cues: it.cues,
        note: it.note,
      });
      curKey = kn;
      continue;
    }
    if (it.kind === 'bar') {
      blocks.push({
        kind: 'bar',
        label: it.label,
        cues: it.cues,
        note: it.note,
        progressions: it.progressions,
        chords: it.progressions.map((p) => numbersToChords(p, curKey) || []),
        mult: it.mult,
        key: curKey,
      });
      continue;
    }
    // section
    let num = it.num;
    if (it.repeatLast && lastOfType[it.type] !== undefined && num == null) num = lastOfType[it.type];
    const sec = it._direct || findSongSection(sections, it.type, num);
    if (num != null) lastOfType[it.type] = num;
    else if (sec && sec.num != null) lastOfType[it.type] = sec.num;
    const keyInfo = parseKey(curKey);
    const semis = semitonesBetween(origKey, curKey);
    const id = sec ? sections.indexOf(sec) + '@' + curKey : null;
    const label = sec ? sec.label || SECTION_LABEL[it.type] : SECTION_LABEL[it.type] + (num ? ' ' + num : '');
    const abbr = SECTION_ABBR[it.type] + (num != null ? num : sec && sec.num != null ? sec.num : '');
    const block = {
      kind: 'section',
      type: it.type,
      label,
      abbr,
      section: sec || null,
      missing: !sec,
      mult: it.mult || 1,
      cues: it.cues || [],
      note: it.note || null,
      key: curKey,
      semis,
      flats: keyInfo ? keyInfo.flats : false,
      repeatOf: null,
    };
    // collapse back-to-back identical sections into one with a bigger multiplier
    const prev = blocks[blocks.length - 1];
    if (prev && prev.kind === 'section' && sec && prev.section === sec && prev.key === curKey && !block.cues.length && !block.note) {
      prev.mult += block.mult;
      continue;
    }
    if (id && seen.has(id)) block.repeatOf = seen.get(id);
    else if (id) seen.set(id, blocks.length);
    blocks.push(block);
  }
  return blocks;
}

function findSongSection(sections, type, num) {
  const ofType = sections.filter((s) => s.type === type);
  if (!ofType.length) {
    // close relatives
    const alt = { refrain: 'chorus', tag: 'outro', instrumental: 'interlude', interlude: 'instrumental', outro: 'tag' }[type];
    if (alt) return findSongSection(sections, alt, num);
    return null;
  }
  if (num == null) return ofType[0];
  const exact = ofType.find((s) => s.num === num);
  if (exact) return exact;
  // unnumbered sections in order: Verse, Verse, Verse
  if (ofType.every((s) => s.num == null) && ofType[num - 1]) return ofType[num - 1];
  if (ofType.length === 1 && ofType[0].num == null) return ofType[0];
  return null;
}

// Short flow strip like "I → V1 → PC → C×4 → B"
export function flowStrip(blocks) {
  return blocks
    .map((b) => {
      if (b.kind === 'section') return b.abbr + (b.mult > 1 ? '×' + b.mult : '');
      if (b.kind === 'bar') {
        let t = b.label ? SECTION_ABBR[Object.keys(SECTION_LABEL).find((k) => SECTION_LABEL[k] === b.label)] || b.label : '';
        if (!t) t = '♪ ' + ((b.cues[0] || '').split(/\s+/).slice(0, 2).join(' ') || b.progressions.join(' '));
        return t.trim() + (b.mult > 1 ? '×' + b.mult : '');
      }
      if (b.kind === 'keychange') return '↑' + b.key;
      return null;
    })
    .filter(Boolean);
}

// Chord summary of a section (for compact repeats): unique chords per line, joined
export function chordSummary(section, semis, flats) {
  const rows = [];
  for (const ln of section.lines) {
    if (ln.kind !== 'lyric' && ln.kind !== 'chords') continue;
    const chords = ln.segs.filter((s) => s.chord).map((s) => transposeChord(s.chord, semis, flats));
    if (chords.length) rows.push(chords.join(' '));
  }
  return rows;
}

// ---------- Song text export ----------
export function songToChordPro(song) {
  const head = [];
  if (song.title) head.push(`{title: ${song.title}}`);
  if (song.artist) head.push(`{artist: ${song.artist}}`);
  if (song.key) head.push(`{key: ${song.key}}`);
  if (song.tempo) head.push(`{tempo: ${song.tempo}}`);
  if (song.ccli) head.push(`{ccli: ${song.ccli}}`);
  if (song.source) head.push(`{source: ${song.source}}`);
  return head.join('\n') + '\n\n' + (song.body || '');
}

export function isHeaderLine(line) {
  const h = parseSectionHeader(line);
  return !!(h && !h.notChordsRest);
}

// ---------- share links ----------
// The data travels inside the link itself (after the #), so nothing is uploaded anywhere.
// Payload: {v:1, exp:<ms epoch>, songs:[...], sets:[...]}
function b64urlFromBytes(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function bytesFromB64url(s) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pipeBytes(bytes, stream) {
  const res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await res.arrayBuffer());
}
export async function encodeShare(payload) {
  const json = new TextEncoder().encode(JSON.stringify(payload));
  if (typeof CompressionStream !== 'undefined') {
    try {
      return 'z' + b64urlFromBytes(await pipeBytes(json, new CompressionStream('deflate-raw')));
    } catch {}
  }
  return 'j' + b64urlFromBytes(json);
}
// Plain-JS raw DEFLATE decoder, used when the browser has no DecompressionStream
// (iPadOS/iOS before 16.4) or its decoder fails, so compressed links open on every device.
const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CL_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function huffTable(lengths) {
  const counts = new Uint16Array(16);
  for (const l of lengths) counts[l]++;
  counts[0] = 0;
  const offs = new Uint16Array(16);
  for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + counts[i - 1];
  const symbols = new Uint16Array(lengths.length);
  for (let i = 0; i < lengths.length; i++) if (lengths[i]) symbols[offs[lengths[i]]++] = i;
  return { counts, symbols };
}
export function inflateRaw(input) {
  let pos = 0, bit = 0, out = new Uint8Array(Math.max(1024, input.length * 4)), n = 0;
  const need = (k) => {
    if (n + k > out.length) { const b = new Uint8Array(Math.max(out.length * 2, n + k)); b.set(out); out = b; }
  };
  const bits = (k) => {
    let v = 0;
    for (let i = 0; i < k; i++) {
      if (pos >= input.length) throw new Error('truncated');
      v |= ((input[pos] >> bit) & 1) << i;
      if (++bit === 8) { bit = 0; pos++; }
    }
    return v;
  };
  const decode = (t) => {
    let code = 0, first = 0, index = 0;
    for (let len = 1; len < 16; len++) {
      code |= bits(1);
      const count = t.counts[len];
      if (code - first < count) return t.symbols[index + code - first];
      index += count; first = (first + count) << 1; code <<= 1;
    }
    throw new Error('bad code');
  };
  let fixedL = null, fixedD = null, final = 0;
  while (!final) {
    final = bits(1);
    const type = bits(2);
    if (type === 0) {
      if (bit) { bit = 0; pos++; }
      if (pos + 4 > input.length) throw new Error('truncated');
      const len = input[pos] | (input[pos + 1] << 8);
      pos += 4;
      if (pos + len > input.length) throw new Error('truncated');
      need(len); out.set(input.subarray(pos, pos + len), n); n += len; pos += len;
      continue;
    }
    let lt, dt;
    if (type === 1) {
      if (!fixedL) {
        const l = new Uint8Array(288);
        l.fill(8, 0, 144); l.fill(9, 144, 256); l.fill(7, 256, 280); l.fill(8, 280, 288);
        fixedL = huffTable(l); fixedD = huffTable(new Uint8Array(30).fill(5));
      }
      lt = fixedL; dt = fixedD;
    } else if (type === 2) {
      const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
      const cl = new Uint8Array(19);
      for (let i = 0; i < hclen; i++) cl[CL_ORDER[i]] = bits(3);
      const ct = huffTable(cl);
      const lens = new Uint8Array(hlit + hdist);
      for (let i = 0; i < hlit + hdist; ) {
        const sym = decode(ct);
        if (sym < 16) lens[i++] = sym;
        else {
          let rep, val = 0;
          if (sym === 16) { if (!i) throw new Error('bad'); val = lens[i - 1]; rep = 3 + bits(2); }
          else if (sym === 17) rep = 3 + bits(3);
          else rep = 11 + bits(7);
          if (i + rep > lens.length) throw new Error('bad');
          lens.fill(val, i, i + rep); i += rep;
        }
      }
      lt = huffTable(lens.subarray(0, hlit)); dt = huffTable(lens.subarray(hlit));
    } else throw new Error('bad block');
    for (;;) {
      const sym = decode(lt);
      if (sym < 256) { need(1); out[n++] = sym; continue; }
      if (sym === 256) break;
      const li = sym - 257;
      if (li >= 29) throw new Error('bad length');
      const len = LEN_BASE[li] + bits(LEN_EXTRA[li]);
      const di = decode(dt);
      if (di >= 30) throw new Error('bad distance');
      const dist = DIST_BASE[di] + bits(DIST_EXTRA[di]);
      if (dist > n) throw new Error('bad distance');
      need(len);
      for (let i = 0; i < len; i++, n++) out[n] = out[n - dist];
    }
  }
  return out.slice(0, n);
}

export async function decodeShare(code) {
  const c = (code || '').trim();
  const kind = c[0];
  const bytes = bytesFromB64url(c.slice(1));
  let json;
  if (kind === 'z') {
    json = null;
    if (typeof DecompressionStream !== 'undefined') {
      try { json = await pipeBytes(bytes, new DecompressionStream('deflate-raw')); } catch {}
    }
    if (!json) json = inflateRaw(bytes);
  }
  else if (kind === 'j') json = bytes;
  else throw new Error('not a share code');
  return JSON.parse(new TextDecoder().decode(json));
}
// Pull the share code out of a pasted link or text.
export function shareCodeFrom(text) {
  const m = /#\/receive\/([zj][A-Za-z0-9_-]+)/.exec(text || '') || /^\s*([zj][A-Za-z0-9_-]{20,})\s*$/.exec(text || '');
  return m ? m[1] : null;
}
