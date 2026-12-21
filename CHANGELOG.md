# Changelog

Feature releases are 0.0X; fixes and refinements to that feature are 0.0X.Y and listed under it.

## v0.06 · 9 Dec 2026 · Glass tab bar

### v0.06.4 · 21 Dec 2026 · Share links open on every iPad and iPhone
- **Fixed:** some share links said "damaged or incomplete" on an iPad or iPhone with older software (before iOS 16.4), because it could not unpack them. The app now unpacks them itself.
- **Better:** a share link that works past today shows its date as well as the time.

### v0.06.3 · Tab bar at the same height everywhere
- **Fixed:** in the Home Screen app the tab bar sat higher on short pages (Sets, Songs) than on Settings; it now sits at the same spot on every tab.

### v0.06.2 · Bubbly, swipeable tab bar
- **Better:** pressing the tab bar swells the glass bubble with a springy wobble.
- **Better:** swipe left/right along the tab bar; the bubble follows your finger and snaps to the nearest tab.
- **Better:** switching tabs slides the bubble across with a little bounce (calmer if Reduce Motion is on).

### v0.06.1 · Real glass
- **Better:** tab bar and set-screen bottom bar redone as liquid glass: clearer blur over the page, bright rim, soft shine, floating shadow.

### v0.06 · First release
- **Better:** Sets / Songs / Settings moved to a floating frosted-glass tab bar at the bottom centre.
- **Better:** the set screen's PDF / Go on stage bar uses the same glass look (the tab bar hides there; use ‹ Sets to go back).
- **Better:** slimmer tab bar in landscape, icon beside label. Hidden on stage.

## v0.05 · 9 Dec 2026 · Share to another device

### v0.05.1 · Updates arrive reliably
- **Fixed:** the app checks for a new version every time it is opened or brought back to the front; one reopen is enough.
- **New:** if an update arrives while you're using the app, a "New version ready · Tap to update" bar appears (never on stage).
- **New:** "Check for updates" in Settings under the version number.
- **Fixed:** an update can no longer mix old and new files.

### v0.05 · First release
- **New:** share one set (with its songs) by link; the link works for 5, 15 or 30 minutes.
- **New:** Receive in Settings: paste the link, check the list, Import (merges, removes nothing).
- **New:** a share link opened in Safari explains how to bring it into the Home Screen app.
- **Removed:** iCloud backup download and restore.

## v0.04 · 9 Dec 2026 · Stage buttons and cleaner chords
- **New:** round buttons on stage: ✕ exit, − key down, + key up.
- **New:** header shows how far you transposed on stage (e.g. +2).
- **Better:** chord typography: B♭, F♯m⁷, Gsus⁴, D/F♯.
- **Fixed:** intro/bar lines like | G / / / | D | render on one tidy row.
- **Removed:** hidden middle-tap menu.

## v0.03 · 9 Dec 2026 · Cleaner charts, full screen
- **Fixed:** lines are never cut or wrapped; every line keeps the original chart's break.
- **Fixed:** sections played again are shown in full.
- **Fixed:** chords like B5 or C2 are no longer read as section names (saved songs are fixed too).
- **Better:** landscape uses the whole screen; songs flow across columns and page sideways.
- **Better:** song screen is just title, key and chart.
- **Removed:** ChordPro download and extra song details.
- **New:** version number and changelog in Settings.

## v0.02 · 9 Dec 2026 · Song-first and phone-friendly
- **New:** add songs from your library or by pasting a chart from a chord website.
- **New:** leader's flow is optional per song.
- **New:** key − / + on every song and on stage.
- **Better:** pasted charts drop site clutter, convert Capo, read Chinese key lines.
- **Better:** every screen redesigned for phones; long songs scroll on a phone.

## v0.01 · 9 Dec 2026 · First version
- **New:** reads the leader's flow (repeats, cues, number chords, key changes).
- **New:** transposes and shows one song per page with English and Chinese lines.
- **New:** works offline from the Home Screen; pedal, tap and swipe to turn pages.
- **New:** PDF backup of the whole set.
