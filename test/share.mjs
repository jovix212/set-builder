import * as L from '../lib.js';
const songs = Array.from({ length: 40 }, (_, i) => ({ id: 's' + i, title: 'Song ' + i, aka: ['歌' + i], key: 'G', body: '{c: Verse 1}\n[G]Amazing [C]grace how sweet the [D]sound\n> 奇异恩典 何等甘甜\n'.repeat(8) }));
const payload = { v: 1, exp: Date.now() + 5 * 60000, songs, sets: [{ id: 'x', name: 'Sunday', songs: [{ songId: 's1', key: 'A', flowText: 'V1\nC x 2' }] }] };
const code = await L.encodeShare(payload);
const url = 'https://jovix212.github.io/set-builder/#/receive/' + code;
console.log('json bytes', JSON.stringify(payload).length, 'link chars', url.length);
const back = await L.decodeShare(L.shareCodeFrom('here: ' + url + ' thanks'));
console.log('roundtrip ok', JSON.stringify(back) === JSON.stringify(payload));
