# Handoff: rebuild the Five String play screen in 3D

Read `CLAUDE.md` first for what the project is, how the files fit together and how it has been tested.
This document is the work order for the next piece of work.

## The situation

- Live site: https://it-gomatiq.github.io/violin-tuner/ (GitHub Pages, repo root of `main`, public repo
  `IT-GoMatiQ/violin-tuner`). Pushing to `main` publishes within about a minute.
- The owner uses it on an iPhone in Safari and holds a five-string violin (C G D A E).
- The app works end to end: library of 31 tunes, sampled violin and guitar, three play modes, tuner, file import.
- The owner rejected the look of the play screen. Their words: it looks like "a toddler drawing with crayons" and is
  "5% of what I want". They expect the visual quality of a commercial 3D game and an app people would pay for.
- Three.js 0.170 is vendored under `vendor/three/` (module build, bloom passes, RoomEnvironment). Nothing uses it yet.

## What the owner showed as the target

A frame from a violin play-along video, landscape, in three panels:

1. Left, the largest panel: a dark wooden highway in strong perspective. The violin strings run from the far
   distance toward the viewer. Circular tokens carrying finger numbers (0, 1, 2, 3) travel down a string toward a
   ring at the near end of that string. Each string has its own colour. A sustained note shows as a coloured line
   trailing behind its token.
2. Right: a photo-real violin neck seen from the front, scroll and pegs at the top, strings running down, white tape
   markers across the fingerboard, and round numbered markers ("1", "#2") sitting on the string at the exact spot
   where the finger goes.
3. Bottom, full width: a line of real sheet music (treble clef, key signature, notes with stems and flags), finger
   numbers printed above each note in the colour of its string, and a shaded cursor on the current note.

Ask the owner to paste that screenshot into the session so you can see it. It is not in the repo because it is a
frame from someone else's video.

Match that structure. Exceed it in finish: lighting, materials, depth, motion and typography should look like a
shipped game, not a diagram.

## Scope of this work

Replace the drawing of the play screen only. Keep the audio engine, microphone, scoring, modes, library, tuner and
import as they are unless something blocks the new screen.

### 1. Highway (WebGL)

- Five strings in perspective, C G D A E left to right, colours from `LANE` in `app.js`.
- Notes are tokens with the finger number on the face, positioned along their string by time. `G.pos` is the current
  position in beats; each note has `t` (start beat), `dur`, `f.string`, `f.finger`, `f.tag`, and `res` once scored.
- Long notes get a trail whose length matches `dur`.
- Hit rings at the near end. A hit pulses the ring and bursts in the result colour (perfect, flat or sharp, missed).
- Bar lines cross the board. Distance fades into fog.
- Show the live pitch from `G.live` (cents flat or sharp) at the hit line.
- Bloom on emissive elements, capped device pixel ratio, 60 fps on an iPhone.

### 2. Violin neck (WebGL, modelled, not a photo)

- Model a five-string neck: scroll, pegbox with five pegs, nut, ebony fingerboard with a curved top that widens toward
  the body, varnished maple neck, five strings of different gauges, white finger tapes at 2, 4, 5 and 7 semitones.
- Physically based materials with an environment map, a key light and soft shadows.
- Finger positions must be geometrically true: distance from the nut is `L * (1 - 2^(-s/12))` for `s` semitones.
- Marker for the current note on its string at its spot, with the finger number; a quieter marker for the next note;
  an open string shows a marker at the nut.
- The owner earlier asked to see how the fingers are held. If you add a hand, it has to look good. A crude hand is
  worse than clean markers. Use a proper rigged or sculpted hand model with a licence that allows it, or leave it out
  and say so.

### 3. Sheet music strip (2D canvas is fine)

- Treble clef, key signature from the tune's key, bar lines, noteheads, stems, flags or beams, dots, ledger lines,
  accidentals where the key signature does not cover the note.
- Finger numbers above the notes in string colours.
- Scrolls with the tune; the current note is highlighted.

### 4. Layout

- Landscape: highway left, neck right, sheet music along the bottom, as in the reference.
- Portrait: the same three panels arranged to fit, with the highway largest.
- Keep the existing top bar (close, title, score, streak) and bottom buttons, restyled if needed.
- Keep the current 2D `draw()` in `app.js` as a fallback when WebGL or module loading fails.

## Constraints

- Static site, no build step. ES modules and an import map are fine (iOS Safari 16.4 and later).
- Everything must be served from the repo. No runtime calls to other hosts.
- The microphone needs https or localhost. Test locally with `python3 -m http.server`.
- Only use assets (models, textures, fonts, samples) whose licence allows redistribution in a public repo, and record
  each source and licence in `README.md`.
- Do not add copyrighted melodies. Built-in tunes must be traditional or published before 1931. Newer songs go through
  the import feature.

## Definition of done

1. On a phone-sized viewport in both orientations, all three panels render and stay in sync in all three modes
   (`listen`, `practice`, `play`).
2. You have looked at real screenshots of the running screen and iterated until it holds up next to the reference.
   Show the owner a screenshot before publishing.
3. Practice mode still passes the fake-microphone test described in `CLAUDE.md`.
4. No console errors. The 2D fallback still works when WebGL is disabled.
5. Pushed to `main`, and the live URL shows the new screen.

## After that, in the owner's priority order

1. More tunes: well-known fiddle standards, hymns and gospel, intermediate pieces. Verify each melody against a
   reliable source for traditional tunes rather than writing from memory.
2. Better chords for the guitar backing, or hand-written chords per tune.
3. A route to the App Store (needs a Mac, Xcode and an Apple developer account).
