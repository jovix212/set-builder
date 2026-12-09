import * as L from '../lib.js';
import { MSG1, MSG2 } from './examples.mjs';
let fail = 0;
const eq = (a, b, msg) => { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) { fail++; console.log('FAIL', msg, '\n  got ', A, '\n  want', B); } };
const brief = (it) => it.kind === 'section' ? `S:${it.type}${it.num ?? ''}${it.mult>1?'x'+it.mult:''}${it.repeatLast?'(rep)':''}${it.cues.length?'['+it.cues.join('|')+']':''}${it.note?'('+it.note+')':''}`
  : it.kind === 'bar' ? `BAR:${it.label||''}${it.progressions.join('/')}${it.mult>1?'x'+it.mult:''}[${it.cues.join('|')}]`
  : it.kind === 'keychange' ? `KEY:${it.key}<${it.leadIn.join(',')}>[${it.cues.join('|')}]` : `${it.kind.toUpperCase()}:${it.text}`;

// chords
eq(L.transposeChord('G/B', 2, false), 'A/C#', 'slash chord');
eq(L.transposeChord('Bbmaj7', 2, false), 'Cmaj7', 'maj7');
eq(L.transposeChord('F#m7', -1, true), 'Fm7', 'flats');
eq(L.isChordLine('G   D/F#   Em7  Csus2'), true, 'chord line');
eq(L.isChordLine('Amazing grace how sweet'), false, 'lyric not chord line');
eq(L.isChordLine('| G / / / | D | x2'), true, 'bar chord line');
eq(L.numbersToChords('1654', 'D'), ['D','Bm','A','G'], '1654 in D');
eq(L.numbersToChords('541', 'D'), ['A','G','D'], '541 in D');
eq(L.numbersToChords('3654', 'D'), ['F#m','Bm','A','G'], '3654 in D');
eq(L.numbersToChords('1564', 'Bb'), ['Bb','F','Gm','Eb'], 'flat key');
eq(L.semitonesBetween('G', 'B'), 4, 'semis');

// flow lines
const lines1 = MSG1.split('\n').flatMap(L.parseFlowLine).map(brief);
console.log(lines1.join('\n'));
const lines2 = MSG2.split('\n').flatMap(L.parseFlowLine).map(brief);
console.log('---'); console.log(lines2.join('\n'));
eq(L.parseFlowLine('V1 C V2 C B C').map(brief), ['S:verse1','S:chorus','S:verse2','S:chorus','S:bridge','S:chorus'], 'compact');
eq(L.parseFlowLine('Verse 2 x 3').map(brief), ['S:verse2x3'], 'verse 2 x 3');
eq(L.parseFlowLine('Build up a bit').map(brief)[0].startsWith('KEY'), false, 'not key change');
// chords that look like section names
eq(L.isHeaderLine('B5'), false, 'B5 is a chord');
eq(L.isHeaderLine('C2'), false, 'C2 is a chord');
eq(L.isHeaderLine('B5  E  F#'), false, 'chord line with B5');
eq(L.isHeaderLine('C1'), true, 'C1 is chorus 1');
eq(L.isHeaderLine('V1'), true, 'V1 is verse 1');
eq(L.isHeaderLine('Bridge'), true, 'Bridge');
{ const r = L.importChart('Verse 1\nE        B5\nSome words here\n\nB5\n\nChorus\nA   E\nMore words');
  eq(L.parseBody(r.body).map((x) => x.type), ['verse', 'chorus'], 'B5 not a section'); }
eq(L.parseBody('{c: Verse 1}\n[E]Hi\n{c: B5}\n{c: Chorus}\n[A]Yo').map((x) => x.type + ':' + x.lines.map((l) => l.kind).join(',')), ['verse:lyric,chords', 'chorus:lyric'], 'old {c: B5} becomes chords');
console.log(fail ? `${fail} failed` : 'all passed');
process.exit(fail ? 1 : 0);
