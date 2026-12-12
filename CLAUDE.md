# Five String: project notes for Claude

A practice app for a five-string violin (C G D A E), hosted on GitHub Pages at
https://it-gomatiq.github.io/violin-tuner/ (repo `IT-GoMatiQ/violin-tuner`, branch `main`, Pages serves the repo root).
Pushing to `main` publishes the site. It is a static site: no build step, no framework.

## Who it is for

The owner played violin for years and plays well by ear. They do not want traditional lessons. They want a
"Guitar Hero for violin" that feels like a paid, professional iOS app, with a real violin sound, fingering shown on a
realistic violin, and a large library of known fiddle tunes, hymns and worship songs.

## Files

- `index.html`: all markup and CSS. Screens: library, tune, play, results, tuner, more.
- `app.js`: audio engine (sampled violin and guitar), microphone, the three play modes, 2D canvas drawing, tuner, import.
- `songs.js`: the tune library, the tune parser, fingering, automatic chords, MIDI and MusicXML import. Also loads in Node.
- `detect.js`: pitch detector (normalised autocorrelation around an expected pitch). Also loads in Node.
- `snd/`: trimmed mono mp3 samples (violin `v*.mp3`, guitar `g*.mp3`) from tonejs-instruments, samples CC BY 3.0.
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: installable, offline-capable web app.
- `vendor/three/`: Three.js 0.170 (module build plus bloom and environment add-ons), vendored but NOT yet used.

## How it works

- Tunes are written as scale degrees, note names or a small ABC subset (see the comment at the top of `songs.js`).
  One beat is a quarter note. `parseSong` returns `[{ midi, dur, phrase }]`.
- Play modes in `app.js`: `listen` (plays the violin and backing), `practice` (waits for each note), `play` (scored on
  pitch and timing against the clock). Game state is the object `G`; position `G.pos` is in beats.
- The microphone only works on https or localhost. Pitch detection is told which note to expect and searches within
  about a major third of it, so it cannot identify arbitrary notes.
- When the mic is live, guitar backing is muted unless the user sets "I'm wearing headphones".

## Testing that has worked

- `node` can `require('./songs.js')` and `require('./detect.js')` to check bar lengths, ranges and the detector.
- Headless Chrome through Playwright, served with `python3 -m http.server`, with
  `--use-fake-device-for-media-stream --use-file-for-fake-audio-capture=<wav>` to feed a synthesised violin to the mic.
  Practice mode followed a 7-note phrase and reported the 8-cent offset that was fed in.
- Nothing has been tested on a real iPhone or with a real violin by Claude. The owner tests on an iPhone in Safari.

## Known weak points

- Melodies were written from memory, with four fiddle tunes cross-checked against traditional settings. Wrong notes
  are possible; the owner will report them by ear.
- Guitar chords come from a simple one-chord-per-bar harmoniser and are sometimes wrong.
- Scored mode is unreliable for fast tunes at full tempo.
- The MusicXML importer has not been run against real files. Compressed `.mxl` is not supported.

## What the owner asked for next (not started beyond vendoring Three.js)

The owner said the current 2D graphics look childish and sent a reference frame from a violin play-along video.
Rebuild the play screen to match that structure at a much higher visual standard:

1. A 3D highway in perspective (WebGL, Three.js): five strings receding into the distance, numbered note tokens
   travelling toward hit rings at the front, sustain trails for long notes, glow, hit effects.
2. A realistic 3D violin neck beside it (scroll, pegbox, pegs, nut, ebony fingerboard, strings, finger tapes) with
   numbered markers at the true finger positions for the current and next note.
3. A strip of real sheet music along the bottom with finger numbers above the notes and a moving cursor.
4. Layout as in the reference: highway left, neck right, sheet music underneath. It should also work in landscape.

Keep the existing 2D drawing as a fallback if WebGL or module loading fails.

Other standing requests:

- Many more tunes: well-known fiddle standards, hymns, and intermediate pieces. Only music that is free to use may be
  built in. "Over the Rainbow" (published 1939) and modern worship songs are under copyright, so they are handled by
  the file import, not preloaded.
- The owner wants it to feel like a native iOS app. A real App Store build needs a Mac, Xcode and an Apple developer
  account; the web app could be wrapped later.

## Conventions

- Plain ES5-style JavaScript in `app.js`, `songs.js` and `detect.js`, no bundler.
- Dark single-theme design; the five string colours (C violet, G blue, D green, A amber, E pink) carry meaning
  everywhere.
- The GitHub account is a work account. The repo is public.
