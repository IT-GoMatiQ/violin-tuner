// Tunes and music logic for the Five-String Violin app.

// Tunes. Notes are scale degrees of the major scale on `t` (1-7, with , for an octave down and ' for an octave up,
// # or b to alter), or note names like F#4, or z for a rest. ":n" is the length in beats (default 1).
// `abc` tunes use ABC letters where each letter is half a beat and `sig` lists the sharps.
var SONGS = [
  { id: "twinkle", cat: "Starters", title: "Twinkle, Twinkle, Little Star", key: "D", t: "D4", bpm: 100, meter: 4, pickup: 0, p: [
    "1 1 5 5 6 6 5:2", "4 4 3 3 2 2 1:2", "5 5 4 4 3 3 2:2", "5 5 4 4 3 3 2:2", "1 1 5 5 6 6 5:2", "4 4 3 3 2 2 1:2"] },
  { id: "rhody", cat: "Starters", title: "Go Tell Aunt Rhody", key: "D", t: "D4", bpm: 100, meter: 4, pickup: 0, p: [
    "3:2 3 2 1:2 1:2", "2:2 2 4 3 2 1:2", "5:2 5 4 3:2 3:2", "2 1 2 3 1:4"] },

  { id: "cabbage", cat: "Fiddle and folk", title: "Boil 'Em Cabbage Down", key: "A", t: "A4", bpm: 120, meter: 4, pickup: 0, p: [
    "3 3 3 3 4 4 4 4", "3 3 3 3 2:4", "3 3 3 3 4 4 4 4", "3 3 2 2 1:4"] },
  { id: "susanna", cat: "Fiddle and folk", title: "Oh! Susanna", key: "D", t: "D4", bpm: 120, meter: 4, pickup: 1, p: [
    "1:.5 2:.5 3 5 5:1.5 6:.5 5 3 1:1.5 2:.5 3 3 2 1 2:3",
    "1:.5 2:.5 3 5 5:1.5 6:.5 5 3 1:1.5 2:.5 3 3 2 2 1:4",
    "4:2 4:2 6 6:2 6 5 5 3 1 2:3",
    "1:.5 2:.5 3 5 5:1.5 6:.5 5 3 1:1.5 2:.5 3 3 2 2 1:3"] },
  { id: "skip", cat: "Fiddle and folk", title: "Skip to My Lou", key: "D", t: "D4", bpm: 120, meter: 4, pickup: 0, p: [
    "3:2 1:2 3 3:.5 3:.5 5:2", "2:2 7,:2 2 2:.5 2:.5 4:2", "3:2 1:2 3 3:.5 3:.5 5:2", "2 3:.5 4:.5 3 2 1:2 1:2"] },
  { id: "yankee", cat: "Fiddle and folk", title: "Yankee Doodle", key: "G", t: "G4", bpm: 120, meter: 4, pickup: 0, p: [
    "1 1 2 3 1 3 2 5,", "1 1 2 3 1:2 7,:2", "1 1 2 3 4 3 2 1", "7, 5, 6, 7, 1:2 1:2",
    "6,:1.5 7,:.5 6, 5, 6, 7, 1:2", "5,:1.5 6,:.5 5, 4, 3,:2 5,:2", "6,:1.5 7,:.5 6, 5, 6, 7, 1 6,", "5, 1 7, 2 1:2 1:2"] },
  { id: "sailor", cat: "Fiddle and folk", title: "Drunken Sailor", key: "E dorian", t: "E4", bpm: 120, meter: 4, pickup: 0, p: [
    "5 5:.5 5:.5 5 5:.5 5:.5 5 1 b3 5", "4 4:.5 4:.5 4 4:.5 4:.5 4 b7, 2 4",
    "5 5:.5 5:.5 5 5:.5 5:.5 5 6 b7 1'", "b7 5 4 2 1:2 1:2",
    "5:2 5:1.5 5:.5 5 1 b3 5", "4:2 4:1.5 4:.5 4 b7, 2 4", "5:2 5:1.5 5:.5 5 6 b7 1'", "b7 5 4 2 1:2 1:2"] },
  { id: "clementine", cat: "Fiddle and folk", title: "Oh My Darling, Clementine", key: "G", t: "G4", bpm: 110, meter: 3, pickup: 1, p: [
    "1:.75 1:.25 1 5, 3:.75 3:.25 3 1 1:.75 3:.25 5 5 4:.75 3:.25 2:2",
    "2:.75 3:.25 4 4 3:.75 2:.25 3 1 1:.75 3:.25 2 5, 7,:.75 2:.25 1:2"] },
  { id: "auld", cat: "Fiddle and folk", title: "Auld Lang Syne", key: "G", t: "G4", bpm: 90, meter: 4, pickup: 1, p: [
    "5, 1:1.5 1:.5 1 3 2:1.5 1:.5 2 3 1:1.5 1:.5 3 5 6:3",
    "6 5:1.5 3:.5 3 1 2:1.5 1:.5 2 3 1:1.5 6,:.5 6, 5, 1:3",
    "6 5:1.5 3:.5 3 1 2:1.5 1:.5 2 6 5:1.5 3:.5 3 5 6:3",
    "1' 5:1.5 3:.5 3 1 2:1.5 1:.5 2 3 1:1.5 6,:.5 6, 5, 1:3"] },
  { id: "greensleeves", cat: "Fiddle and folk", title: "Greensleeves", key: "E minor", t: "E4", bpm: 100, meter: 3, pickup: 0.5, p: [
    "E4:.5 G4 A4:.5 B4:.75 C#5:.25 B4:.5 A4 F#4:.5 D4:.75 E4:.25 F#4:.5 G4 E4:.5 E4:.75 D#4:.25 E4:.5 F#4 D#4:.5 B3",
    "E4:.5 G4 A4:.5 B4:.75 C#5:.25 B4:.5 A4 F#4:.5 D4:.75 E4:.25 F#4:.5 G4:.75 F#4:.25 E4:.5 D#4:.75 C#4:.25 D#4:.5 E4:1.5 E4:1.5",
    "D5:1.5 D5:.75 C#5:.25 B4:.5 A4 F#4:.5 D4:.75 E4:.25 F#4:.5 G4 E4:.5 E4:.75 D#4:.25 E4:.5 F#4 D#4:.5 B3:1.5",
    "D5:1.5 D5:.75 C#5:.25 B4:.5 A4 F#4:.5 D4:.75 E4:.25 F#4:.5 G4:.75 F#4:.25 E4:.5 D#4:.75 C#4:.25 D#4:.5 E4:1.5 E4:1.5"] },
  { id: "kesh", cat: "Fiddle and folk", title: "The Kesh Jig", key: "G", bpm: 170, meter: 3, pickup: 0, sig: ["F"], abc: [
    "G3 GAB A3 ABd edd gdd edB dBA", "G3 GAB A3 ABd edd gdB AGF G3",
    "B3 dBd ege dBG B3 dBG ABA AGA", "B3 dBd ege dBd gfg aga bgf g3"] },
  { id: "swallowtail", cat: "Fiddle and folk", title: "Swallowtail Jig", key: "E dorian", bpm: 170, meter: 3, pickup: 0, sig: ["F", "C"], abc: [
    "GEE BEE GEE BAG FDD ADD dcd AGF", "GEE BEE GEG B2c dcd AGF GEE E3",
    "Bcd e2f e2f edB Bcd e2f edB d3", "Bcd e2f e2f edB dcd AGF GEE E3"] },
  { id: "washerwoman", cat: "Fiddle and folk", title: "The Irish Washerwoman", key: "G", bpm: 170, meter: 3, pickup: 0.5, sig: ["F"], abc: [
    "d BGG DGG BGG dcB cAA EAA cAA edc", "BGG DGG BGG dcB cBc Adc BGG G2",
    "d gdg gdg gdg bag fdf fdf fdf agf", "egg dgg cgg Bgg cBc Adc BGG G2"] },

  { id: "oldjoe", cat: "Fiddle and folk", title: "Old Joe Clark", key: "A mixolydian", bpm: 190, meter: 4, pickup: 1, sig: ["F", "C"], abc: [
    "A2 e3 f g2 f2 e2 d2 c2 d2 e3 f g2 f2 e6", "A2 e3 f g2 f2 e2 d2 c2 B2 A2 c2 B2 G2 A6",
    "E2 A3 A A2 A2 e2 d2 c4 A3 A c2 A2 B8", "A3 A A2 A2 e2 d2 c2 B2 A2 c2 B2 G2 A6"] },
  { id: "angeline", cat: "Fiddle and folk", title: "Angeline the Baker", key: "D", t: "D4", bpm: 100, meter: 2, pickup: 0.5, p: [
    "D5:.25 B4:.25 A4:.5 B4:.5 D5:.75 A4:.25 B4:.5 D5 D5:.25 B4:.25 A4:.5 B4:.5 D5:.25 B4:.25 A4:.5 B4:1.5",
    "D5:.25 B4:.25 A4:.5 B4:.5 D5:.75 E5:.25 F#5:.5 E5:.5 D5:.75 E5:.25 F#5:.5 E5:.5 D5:.5 B4:.5 A4:.75 B4:.25 A4:.5",
    "F#5:.25 G5:.25 A5:.5 F#5:.5 E5:.5 D5:.25 E5:.25 F#5:.5 E5:.5 D5:.5 F#5:.25 G5:.25 A5:.5 F#5:.5 E5:.5 D5:.5 B4:.75 B4:.25 B4:.5",
    "F#5:.25 G5:.25 A5:.5 F#5:.5 E5:.5 D5:.25 E5:.25 F#5:.5 E5:.5 D5:.5 D5:.25 E5:.25 F#5:.5 E5:.5 D5:.5 B4:.5 A4:.75 B4:.25 A4:.5"] },
  { id: "soldier", cat: "Fiddle and folk", title: "Soldier's Joy", key: "D", bpm: 200, meter: 4, pickup: 0, sig: ["F", "C"], abc: [
    "AFDF AFDF A2 d2 d2 cB AFDF AFDF G2 E2 E2 FG", "AFDF AFDF A2 d2 d2 de fafd egec d2 d2 d4",
    "f2 f2 fagf edcd efge f2 f2 fagf edcB A2 de", "f2 f2 fagf edcd efge fafd egec d2 d2 d4"] },
  { id: "stanne", cat: "Fiddle and folk", title: "St. Anne's Reel", key: "D", bpm: 200, meter: 4, pickup: 0, sig: ["F", "C"], abc: [
    "fedf edcB A2 FA DAFA B2 GB EBGB A2 FA DAFA", "fedf edcB A2 FA DAFA Beed cABc eddc d3 e",
    "f3 g fedc Bggf g3 f edcB ABcd eaag a3 g", "f3 g fedc Bggf g3 f edcB ABcd eddc d4"] },

  { id: "grace", cat: "Hymns and gospel", title: "Amazing Grace", key: "G", t: "G4", bpm: 80, meter: 3, pickup: 1, p: [
    "5, 1:2 3:.5 1:.5 3:2 2 1:2 6, 5,:2", "5, 1:2 3:.5 1:.5 3:2 2 5:5",
    "3 5:1.5 3:.5 5:.5 3:.5 1:2 5, 6,:1.5 1:.5 1:.5 6,:.5 5,:2", "5, 1:2 3:.5 1:.5 3:2 2 1:5"] },
  { id: "doxology", cat: "Hymns and gospel", title: "Doxology (Old Hundredth)", key: "G", t: "G4", bpm: 90, meter: 4, pickup: 2, p: [
    "1:2 1 7, 6, 5, 1:2 2:2 3:2", "3:2 3 3 2 1 4:2 3:2 2:2", "1:2 2 3 2 1 6,:2 7,:2 1:2", "5:2 3 1 2 4 3:2 2:2 1:2"] },
  { id: "jesusloves", cat: "Hymns and gospel", title: "Jesus Loves Me", key: "D", t: "D4", bpm: 100, meter: 4, pickup: 0, p: [
    "5 3 3 2 3 5 5:2", "6 6 1' 6 6 5 5:2", "5 3 3 2 3 5 5:2", "6 6 5 1 3 2 1:2",
    "5:2 3 5 6 1':3", "5:2 3 1 3 2:3", "5:2 3 5 6 1':2 6", "5 1 3 2 1:4"] },
  { id: "joyful", cat: "Hymns and gospel", title: "Joyful, Joyful (Ode to Joy)", key: "D", t: "D4", bpm: 110, meter: 4, pickup: 0, p: [
    "3 3 4 5 5 4 3 2 1 1 2 3 3:1.5 2:.5 2:2", "3 3 4 5 5 4 3 2 1 1 2 3 2:1.5 1:.5 1:2",
    "2 2 3 1 2 3:.5 4:.5 3 1 2 3:.5 4:.5 3 2 1 2 5,:2", "3 3 4 5 5 4 3 2 1 1 2 3 2:1.5 1:.5 1:2"] },
  { id: "saints", cat: "Hymns and gospel", title: "When the Saints Go Marching In", key: "G", t: "G4", bpm: 130, meter: 4, pickup: 0, p: [
    "z 1 3 4 5:4", "z 1 3 4 5:4", "z 1 3 4 5:2 3:2 1:2 3:2 2:4", "z 3 3 2 1:3 1 3:2 5:2 5 5 4:4", "3 4 5:2 3:2 1:2 2:2 1:4"] },
  { id: "michael", cat: "Hymns and gospel", title: "Michael, Row the Boat Ashore", key: "D", t: "D4", bpm: 110, meter: 4, pickup: 2, p: [
    "1 3 5:1.5 3:.5 5 6 5:2", "3 5 6:4 5:2", "3 5 5:1.5 3:.5 4 3 2:2", "1 2 3:2 2:2 1:2"] },

  { id: "silent", cat: "Christmas", title: "Silent Night", key: "D", t: "D4", bpm: 80, meter: 3, pickup: 0, p: [
    "5:1.5 6:.5 5 3:3 5:1.5 6:.5 5 3:3", "2':2 2' 7:3 1':2 1' 5:3",
    "6:2 6 1':1.5 7:.5 6 5:1.5 6:.5 5 3:3", "6:2 6 1':1.5 7:.5 6 5:1.5 6:.5 5 3:3",
    "2':2 2' 4':1.5 2':.5 7 1':3 3':3", "1' 5 3 5:1.5 4:.5 2 1:3"] },
  { id: "joyworld", cat: "Christmas", title: "Joy to the World", key: "D", t: "D4", bpm: 100, meter: 2, pickup: 0, p: [
    "1' 7:.75 6:.25 5:1.5 4:.5 3 2 1:1.5", "5:.5 6:1.5 6:.5 7:1.5 7:.5 1':1.5",
    "1':.5 1':.5 7:.5 6:.5 5:.5 5:.75 4:.25 3:.5", "1':.5 1':.5 7:.5 6:.5 5:.5 5:.75 4:.25 3:.5",
    "3:.5 3:.5 3:.5 3:.5 3:.25 4:.25 5:1.5", "4:.25 3:.25 2:.5 2:.5 2:.5 2:.25 3:.25 4:1.5",
    "3:.25 2:.25 1:.5 1':1 6:.5 5:.75 4:.25 3:.5 4:.5 3 2 1:2"] },
  { id: "noel", cat: "Christmas", title: "The First Noel", key: "D", t: "D4", bpm: 100, meter: 3, pickup: 1, p: [
    "3:.5 2:.5 1:1.5 2:.5 3:.5 4:.5 5:2 6:.5 7:.5 1' 7 6 5:2", "6:.5 7:.5 1' 7 6 5 6 7 1' 5 4 3:2",
    "3:.5 2:.5 1:1.5 2:.5 3:.5 4:.5 5:2 6:.5 7:.5 1' 7 6 5:2", "6:.5 7:.5 1' 7 6 5 6 7 1' 5 4 3:2",
    "3:.5 2:.5 1:1.5 2:.5 3:.5 4:.5 5:2 1':.5 7:.5 6:2 6 5:3", "1' 7 6 5 6 7 1' 5 4 3:2"] },
  { id: "angels", cat: "Christmas", title: "Angels We Have Heard on High", key: "G", t: "G4", bpm: 110, meter: 4, pickup: 0, p: [
    "3 3 3 5 5:1.5 4:.5 3:2", "3 2 3 5 3:1.5 2:.5 1:2", "3 3 3 5 5:1.5 4:.5 3:2", "3 2 3 5 3:1.5 2:.5 1:2",
    "5:2 6:.5 5:.5 4:.5 3:.5 4:2 5:.5 4:.5 3:.5 2:.5 3:2 4:.5 3:.5 2:.5 1:.5", "2:1.5 5,:.5 5,:2 1 2 3 4 3:2 2:2",
    "5:2 6:.5 5:.5 4:.5 3:.5 4:2 5:.5 4:.5 3:.5 2:.5 3:2 4:.5 3:.5 2:.5 1:.5", "2:1.5 5,:.5 5,:2 1 2 3 4 3:2 2:2 1:4"] },
  { id: "jingle", cat: "Christmas", title: "Jingle Bells", key: "G", t: "G4", bpm: 140, meter: 4, pickup: 0, p: [
    "3 3 3:2 3 3 3:2 3 5 1:1.5 2:.5 3:4", "4 4 4:1.5 4:.5 4 3 3 3:.5 3:.5 3 2 2 3 2:2 5:2",
    "3 3 3:2 3 3 3:2 3 5 1:1.5 2:.5 3:4", "4 4 4:1.5 4:.5 4 3 3 3:.5 3:.5 5 5 4 2 1:4"] },

  { id: "lullaby", cat: "Classical", title: "Brahms' Lullaby", key: "D", t: "D4", bpm: 80, meter: 3, pickup: 1, p: [
    "3:.5 3:.5 5:2 3:.5 3:.5 5:2 3:.5 5:.5 1' 7:1.5 6:.5 6 5", "2:.5 3:.5 4 2 2:.5 3:.5 4:2 2:.5 4:.5 7:.5 6:.5 5 7 1':2",
    "1:.5 1:.5 1':2 6:.5 4:.5 5:2 3:.5 1:.5 4 5 6 5:2", "1:.5 1:.5 1':2 6:.5 4:.5 5:2 3:.5 1:.5 4 3 2 1:2"] },
  { id: "minuet", cat: "Classical", title: "Minuet in G (Petzold)", key: "G", t: "G4", bpm: 110, meter: 3, pickup: 0, p: [
    "D5 G4:.5 A4:.5 B4:.5 C5:.5 D5 G4 G4", "E5 C5:.5 D5:.5 E5:.5 F#5:.5 G5 G4 G4",
    "C5 D5:.5 C5:.5 B4:.5 A4:.5 B4 C5:.5 B4:.5 A4:.5 G4:.5", "F#4 G4:.5 A4:.5 B4:.5 G4:.5 A4:3",
    "D5 G4:.5 A4:.5 B4:.5 C5:.5 D5 G4 G4", "E5 C5:.5 D5:.5 E5:.5 F#5:.5 G5 G4 G4",
    "C5 D5:.5 C5:.5 B4:.5 A4:.5 B4 C5:.5 B4:.5 A4:.5 G4:.5", "A4 B4:.5 A4:.5 G4:.5 F#4:.5 G4:3"] },
  { id: "largo", cat: "Classical", title: "Largo from the New World Symphony", key: "D", t: "D4", bpm: 60, meter: 4, pickup: 0, p: [
    "3:1.5 5:.5 5:2 3:1.5 2:.5 1:2", "2:1.5 3:.5 5:1.5 3:.5 2:4", "3:1.5 5:.5 5:2 3:1.5 2:.5 1:2", "2 3 2:1.5 1:.5 1:4"] }
];

var LEVEL = { twinkle: 1, rhody: 1, cabbage: 1, susanna: 1, skip: 1, yankee: 1, sailor: 2, clementine: 1, auld: 2, greensleeves: 2,
  kesh: 3, swallowtail: 3, washerwoman: 3, oldjoe: 2, angeline: 2, soldier: 3, stanne: 3, grace: 1, doxology: 1, jesusloves: 1,
  joyful: 1, saints: 1, michael: 1, silent: 2, joyworld: 2, noel: 2, angels: 2, jingle: 1, lullaby: 2, minuet: 2, largo: 1 };
var JIGS = { kesh: 1, swallowtail: 1, washerwoman: 1, greensleeves: 1 };
SONGS.forEach(function (s) { s.lvl = LEVEL[s.id] || 2; if (JIGS[s.id]) s.jig = true; });

var LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
var MAJOR = [0, 2, 4, 5, 7, 9, 11];
var PITCH = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
function nameToMidi(s) {
  var m = /^([A-G])([#b]?)(\d)$/.exec(s);
  if (!m) throw new Error("bad note " + s);
  return LETTER[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (+m[3] + 1);
}
// Returns [{ midi (null for a rest), dur (beats), phrase }]
function parseSong(song) {
  var out = [];
  if (song.raw) {
    var t = 0, per = (song.meter || 4) * 4;
    song.raw.forEach(function (r) { out.push({ midi: r[0], dur: r[1], phrase: Math.floor((t + 1e-6) / per) }); t += r[1]; });
    return out;
  }
  if (song.abc) {
    song.abc.forEach(function (line, ph) {
      var re = /([A-Ga-g])([,']*)(\d*)/g, m;
      while ((m = re.exec(line))) {
        var up = m[1].toUpperCase();
        var midi = 60 + LETTER[up] + (m[1] !== up ? 12 : 0) + (song.sig.indexOf(up) >= 0 ? 1 : 0);
        for (var k = 0; k < m[2].length; k++) midi += m[2][k] === "'" ? 12 : -12;
        out.push({ midi: midi, dur: (m[3] ? +m[3] : 1) * 0.5, phrase: ph });
      }
    });
    return out;
  }
  var tonic = nameToMidi(song.t);
  song.p.forEach(function (line, ph) {
    line.split(/\s+/).forEach(function (tok) {
      if (!tok) return;
      var parts = tok.split(":"), body = parts[0], dur = parts[1] ? parseFloat(parts[1]) : 1, midi;
      if (body === "z") midi = null;
      else if (/^[A-G]/.test(body)) midi = nameToMidi(body);
      else {
        var m = /^([#b]?)([1-7])([,']*)$/.exec(body);
        if (!m) throw new Error("bad token " + tok + " in " + song.id);
        midi = tonic + MAJOR[+m[2] - 1] + (m[1] === "#" ? 1 : m[1] === "b" ? -1 : 0);
        for (var k = 0; k < m[3].length; k++) midi += m[3][k] === "'" ? 12 : -12;
      }
      if (!(dur > 0)) throw new Error("bad length " + tok + " in " + song.id);
      out.push({ midi: midi, dur: dur, phrase: ph });
    });
  });
  return out;
}

// ----- Five-string fingering, first position -----
var OPEN = [48, 55, 62, 69, 76], OPEN_NAME = ["C", "G", "D", "A", "E"];
var FINGER_NUM = [0, 1, 1, 2, 2, 3, 3, 4];           // semitones above the open string -> finger
var FINGER_TAG = ["open", "low 1", "1", "low 2", "2", "3", "high 3", "4"];
function fingerOf(midi) {       // { string 0-4, off semitones, finger 0-4, tag }
  var s = 0;
  for (var i = 0; i < OPEN.length; i++) if (OPEN[i] <= midi) s = i;
  var off = midi - OPEN[s];
  if (off < 0) return null;
  if (off > 7) return { string: s, off: off, finger: 4, tag: "shift up" };
  return { string: s, off: off, finger: FINGER_NUM[off], tag: FINGER_TAG[off] };
}

// ----- Key and chords for the backing guitar -----
function keyOf(song, notes) {
  if (song.key && song.key !== "?") {
    var m = /^([A-G])([#b]?)\s*(\w*)/.exec(song.key);
    if (m) return { pc: (LETTER[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? 11 : 0)) % 12, mode: m[3] || "major" };
  }
  var best = 0, bestScore = -1, last = null;
  notes.forEach(function (n) { if (n.midi !== null) last = n.midi; });
  for (var pc = 0; pc < 12; pc++) {
    var sc = 0;
    notes.forEach(function (n) { if (n.midi !== null && MAJOR.indexOf(((n.midi - pc) % 12 + 12) % 12) >= 0) sc += n.dur; });
    if (last !== null && last % 12 === pc) sc += 2;
    if (sc > bestScore) { bestScore = sc; best = pc; }
  }
  return { pc: best, mode: "major" };
}
var CHORDS = {
  major: [[0, 0], [5, 0], [7, 0], [9, 1], [2, 1]],
  minor: [[0, 1], [10, 0], [3, 0], [7, 0], [5, 1]],
  dorian: [[0, 1], [10, 0], [5, 0], [3, 0], [7, 1]],
  mixolydian: [[0, 0], [10, 0], [5, 0], [7, 1]]
};
// One chord per bar: the chord whose notes cover the most of that bar's melody.
function harmonize(song, notes) {
  var key = keyOf(song, notes), set = CHORDS[key.mode] || CHORDS.major;
  var meter = song.meter || 4, pickup = song.pickup || 0, total = 0;
  notes.forEach(function (n) { total += n.dur; });
  var bars = [], t = 0, idx = 0;
  for (var start = pickup; start < total - 1e-6; start += meter) bars.push({ start: start, len: Math.min(meter, total - start), w: set.map(function () { return 0; }) });
  notes.forEach(function (n) {
    if (n.midi !== null) {
      var a = t, b = t + n.dur;
      bars.forEach(function (bar) {
        var ov = Math.min(b, bar.start + bar.len) - Math.max(a, bar.start);
        if (ov <= 0) return;
        var strong = Math.abs(a - bar.start) < 1e-6 ? 1.6 : 1;
        set.forEach(function (c, ci) {
          var iv = ((n.midi - key.pc - c[0]) % 12 + 12) % 12;
          var tone = iv === 0 || iv === 7 || iv === (c[1] ? 3 : 4);
          bar.w[ci] += ov * strong * (tone ? 1 : -0.6);
        });
      });
    }
    t += n.dur;
  });
  return bars.map(function (bar, bi) {
    var best = 0, bs = -Infinity;
    bar.w.forEach(function (w, ci) {
      var s = w + (ci === 0 ? 0.2 : ci < 3 ? 0.05 : 0) * bar.len;
      if (s > bs) { bs = s; best = ci; }
    });
    if (bi === 0 || bi === bars.length - 1) best = 0;
    return { start: bar.start, len: bar.len, root: (key.pc + set[best][0]) % 12, minor: !!set[best][1] };
  });
}

// ----- Importing your own tunes -----
function fitRange(list) {          // list of [midi|null, dur]; folds notes into C3..B5
  var lo = Infinity, hi = -Infinity;
  list.forEach(function (r) { if (r[0] !== null) { lo = Math.min(lo, r[0]); hi = Math.max(hi, r[0]); } });
  var shift = 0;
  while (hi + shift > 83) shift -= 12;
  while (lo + shift < 48 && hi + shift + 12 <= 83) shift += 12;
  return list.map(function (r) {
    if (r[0] === null) return r;
    var m = r[0] + shift;
    while (m < 48) m += 12;
    while (m > 83) m -= 12;
    return [m, r[1]];
  });
}
function tidy(list) {              // merge neighbouring rests, drop zero lengths, round to 1/48 beat
  var out = [];
  list.forEach(function (r) {
    var d = Math.round(r[1] * 48) / 48;
    if (!(d > 0)) return;
    var last = out[out.length - 1];
    if (r[0] === null && last && last[0] === null) last[1] += d; else out.push([r[0], d]);
  });
  while (out.length && out[0][0] === null) out.shift();
  while (out.length && out[out.length - 1][0] === null) out.pop();
  return out;
}
function parseMidiFile(buf) {
  var d = new DataView(buf), p = 0;
  function str(n) { var s = ""; for (var i = 0; i < n; i++) s += String.fromCharCode(d.getUint8(p++)); return s; }
  function vlq() { var v = 0, b; do { b = d.getUint8(p++); v = (v << 7) | (b & 127); } while (b & 128); return v; }
  if (str(4) !== "MThd") throw new Error("This is not a MIDI file.");
  var hl = d.getUint32(p); p += 4;
  var ntr = d.getUint16(p + 2), div = d.getUint16(p + 4); p += hl;
  if (div & 0x8000) throw new Error("This MIDI file uses a timing format the app cannot read.");
  var tempo = 0, num = 4, den = 4, tracks = [];
  for (var t = 0; t < ntr && p < d.byteLength; t++) {
    if (str(4) !== "MTrk") throw new Error("This MIDI file is damaged.");
    var len = d.getUint32(p); p += 4;
    var end = p + len, tick = 0, run = 0, notes = [], open = {};
    while (p < end) {
      tick += vlq();
      var st = d.getUint8(p);
      if (st & 0x80) p++; else st = run;
      if (st === 0xFF) {
        var type = d.getUint8(p++), l = vlq();
        if (type === 0x51 && !tempo) tempo = (d.getUint8(p) << 16) | (d.getUint8(p + 1) << 8) | d.getUint8(p + 2);
        if (type === 0x58) { num = d.getUint8(p); den = 1 << d.getUint8(p + 1); }
        p += l;
      } else if (st === 0xF0 || st === 0xF7) { p += vlq(); }
      else {
        run = st;
        var hi = st & 0xF0, ch = st & 0x0F, a = d.getUint8(p++), b = 0;
        if (hi !== 0xC0 && hi !== 0xD0) b = d.getUint8(p++);
        if (hi === 0x90 && b > 0 && ch !== 9) open[a] = tick;
        else if ((hi === 0x80 || hi === 0x90) && open[a] !== undefined) { notes.push({ m: a, s: open[a] / div, e: tick / div }); delete open[a]; }
      }
    }
    p = end; tracks.push(notes);
  }
  var tr = tracks.sort(function (x, y) { return y.length - x.length; })[0];
  if (!tr || !tr.length) throw new Error("No notes were found in this MIDI file.");
  tr.sort(function (x, y) { return x.s - y.s || y.m - x.m; });
  var mono = [];
  tr.forEach(function (n) {
    var last = mono[mono.length - 1];
    if (last && n.s - last.s < 0.04) return;          // same moment: keep the highest note
    if (last && last.e > n.s) last.e = n.s;
    mono.push({ m: n.m, s: n.s, e: n.e });
  });
  var list = [], t0 = mono[0].s;
  mono.forEach(function (n, i) {
    var next = i + 1 < mono.length ? mono[i + 1].s : n.e, gap = next - n.e;
    if (gap > 0.2) { list.push([n.m, n.e - n.s]); list.push([null, gap]); }
    else list.push([n.m, next - n.s]);
  });
  return { raw: tidy(fitRange(list)), bpm: Math.round(60000000 / (tempo || 500000)), meter: num * 4 / den };
}
function parseMusicXml(text, DP) {
  var doc = new DP().parseFromString(text, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("This file is not readable MusicXML. Compressed .mxl files are not supported; export as .musicxml.");
  var part = doc.querySelector("part");
  if (!part) throw new Error("No music was found in this file.");
  var div = 1, bpm = 0, meter = 4, voice0 = null, list = [], STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function txt(el, sel) { var x = el.querySelector(sel); return x ? x.textContent.trim() : null; }
  Array.prototype.forEach.call(part.querySelectorAll("measure"), function (ms) {
    Array.prototype.forEach.call(ms.children, function (el) {
      if (el.tagName === "attributes") {
        if (txt(el, "divisions")) div = +txt(el, "divisions");
        if (txt(el, "time beats")) meter = +txt(el, "time beats") * 4 / (+txt(el, "time beat-type") || 4);
      } else if (el.tagName === "direction" || el.tagName === "sound") {
        var s = el.tagName === "sound" ? el : el.querySelector("sound");
        if (s && s.getAttribute("tempo") && !bpm) bpm = Math.round(+s.getAttribute("tempo"));
      } else if (el.tagName === "note") {
        if (el.querySelector("grace") || el.querySelector("chord")) return;
        var st = txt(el, "staff"); if (st && st !== "1") return;
        var v = txt(el, "voice") || "1";
        if (voice0 === null) voice0 = v;
        if (v !== voice0) return;
        var dur = (+txt(el, "duration") || 0) / div;
        if (el.querySelector("rest")) { list.push([null, dur]); return; }
        var midi = STEP[txt(el, "pitch step")] + (+txt(el, "pitch alter") || 0) + 12 * (+txt(el, "pitch octave") + 1);
        var stop = false;
        Array.prototype.forEach.call(el.querySelectorAll("tie"), function (ti) { if (ti.getAttribute("type") === "stop") stop = true; });
        var last = list[list.length - 1];
        if (stop && last && last[0] === midi) last[1] += dur; else list.push([midi, dur]);
      }
    });
  });
  if (!list.some(function (r) { return r[0] !== null; })) throw new Error("No notes were found in this file.");
  return { raw: tidy(fitRange(list)), bpm: bpm || 100, meter: meter, title: txt(doc, "work-title") || txt(doc, "movement-title") };
}
if (typeof module !== "undefined") module.exports = { SONGS: SONGS, parseSong: parseSong, fingerOf: fingerOf, harmonize: harmonize, keyOf: keyOf, parseMidiFile: parseMidiFile, PITCH: PITCH, tidy: tidy, fitRange: fitRange };
