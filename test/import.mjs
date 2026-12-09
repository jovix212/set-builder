import * as L from '../lib.js';
const web = `Title: Light Of Morning
Key: D

Intro: D  A  Bm  G

Verse 1
D              A
Light of morning on the hill
Bm             G
晨光照耀在山岗
D        A        G
Every heart is waiting still

Chorus
G       D/F#     Em    A
Lift your eyes, the dawn is near
G         A        D
抬头仰望 黎明将至

副歌 2
G    A    D
新的歌声`;
const r = L.importChart(web);
console.log(JSON.stringify(r.meta));
console.log(r.body);
console.log('----');
for (const s of L.parseBody(r.body)) console.log(s.type, s.num, '|', s.label, '|', s.lines.map(l=>l.kind).join(','));
