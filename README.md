# Set Builder

A small iPad web app for playing keys at church. Paste the worship leader's flow message,
and it shows each song in that flow, in the service key, one page per song, with
English and Chinese lines. Works offline once installed. Songs and sets are stored
only on the device (browser storage); nothing is uploaded.

## Install on iPad
1. Open the app's link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it from the Home Screen once while online so it caches itself for offline use.

## Weekly use
1. **Sets → New set**, then **Add song**: pick one of your songs, or **New song** and paste the
   chords and lyrics copied from the version you chose on a chord website (add its link as the source).
   Site clutter is removed, a Capo is converted to the real key, and Chinese lines become the second language.
2. Set the key with **− / +**. Transpose any time, even on stage (tap the middle, Key −/+).
3. If the leader sent a flow for a song, tap **Paste leader's flow** on that song. No flow means the chart plays as written.
4. **Go on stage**. Next song: pedal, right arrow, tap the right side or swipe left. On a phone, long songs scroll.
5. **PDF** makes a PDF of the whole set.
6. **Move to another device:** open a set and tap Share this set (one set per link). The data is inside the link (after `#`), so nothing is uploaded. The link stops importing after 5, 15 or 30 minutes; this is checked by the app.

## Writing charts (ChordPro)
```
{c: Verse 1}
[D]Hear the sound of [A]rain
> 听见雨声落下
```
- `[D]` is a chord placed before the syllable it falls on.
- `{c: Chorus}` (or a line like `Chorus`, `[Verse 2]`, `副歌`) starts a section.
- A line starting with `>` is the second-language line, shown smaller under the line above.
- Or paste a chords-over-lyrics chart from a website into **Paste a chart from a website**.

## Flow messages it understands
`Verse 1`, `V1`, `Repeat Verse`, `Pre chorus`, `Pre-C`, `Chorus1`, `Chorus x 4`, `Bridge(×4)`,
`Refrain×2`, `Interlude`, `Instrumental`, `Free worship`, compact `V1 C V2 C B C`,
band cues (`Hold D`, `Drop`, `Build`, `Wash`, `Slow Down`), number progressions
(`1654`, `541 4 Times`, written out as chords in the current key), and key changes
(`F#  Raise to B key`). Anything else is shown as a note and flagged during prep.

## Files
- `lib.js` chart parsing, transposition and flow reading (no DOM; tested in `test/run.mjs`)
- `app.js` screens; `style.css`; `sw.js` offline cache; `manifest.webmanifest`
- Run tests: `node test/run.mjs`

Versioning: bump the minor number (0.0X) only for a new feature Jx asks for; fixes and refinements to it get a patch number (0.0X.Y). When you change any app file, bump `APP_VERSION` and add a `CHANGELOG` entry in `app.js`, update `CHANGELOG.md`, and set the same version in `sw.js` so devices pick up the update. The app checks for a new `sw.js` on every open and every return to the front; an update found within 8 seconds of opening reloads at once, otherwise a "Tap to update" bar shows (never on stage).
