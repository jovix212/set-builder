# Set Builder

A small iPad web app for playing keys at church. Paste the worship leader's flow message,
and it shows each song in that flow, in the service key, one page per song, with
English and Chinese lines. Works offline once installed. Songs and sets are stored
only on the iPad (browser storage); nothing is uploaded.

## Install on iPad
1. Open the app's link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it from the Home Screen once while online so it caches itself for offline use.

## Weekly use
1. **Sets → New set**, paste the leader's message, tap **Read message**.
2. For each song, pick it from your songs (or **Add it as a new song**) and choose the key.
3. Fix anything listed in orange (lines it didn't understand, sections missing from the chart).
4. **Go on stage**. Next song: pedal, right arrow, space, tap the right side or swipe left.
   Tap the middle for Exit, Key −/+, theme.
5. **PDF / print** makes a backup PDF of the whole set.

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

When you change any app file, bump `VERSION` in `sw.js` so iPads pick up the update.
