(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var LANE = ["#a78bfa", "#60a5fa", "#4fd08b", "#f2a93b", "#f472b6"];     // C G D A E
  var GAUGE = [3.4, 2.8, 2.2, 1.7, 1.3];
  var KEYNAME = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
  var LEVELNAME = ["", "Easy", "Medium", "Advanced"];

  var prefs = { ref: 440, pure: false, sel: 3, speed: 70, loop: false, backing: true, click: true, phones: false, best: {}, imports: [] };
  try {
    var saved = JSON.parse(localStorage.getItem("violin5-v2") || "null");
    if (saved) Object.keys(prefs).forEach(function (k) { if (saved[k] !== undefined && saved[k] !== null) prefs[k] = saved[k]; });
    if (!(prefs.ref >= 415 && prefs.ref <= 446)) prefs.ref = 440;
    if (!(prefs.sel >= 0 && prefs.sel < 5)) prefs.sel = 3;
    if (!(prefs.speed >= 30 && prefs.speed <= 120)) prefs.speed = 70;
    if (typeof prefs.best !== "object") prefs.best = {};
    if (!Array.isArray(prefs.imports)) prefs.imports = [];
  } catch (e) {}
  function save() { try { localStorage.setItem("violin5-v2", JSON.stringify(prefs)); } catch (e) {} }
  function allSongs() { return SONGS.concat(prefs.imports); }
  function starText(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }

  // ======================= Audio =======================
  var ctx = null, master = null, melBus = null, backBus = null, buffers = {}, loading = null, live = [];
  var VS = [["G3", 55], ["A3", 57], ["C4", 60], ["E4", 64], ["G4", 67], ["A4", 69], ["C5", 72], ["E5", 76], ["G5", 79], ["A5", 81], ["C6", 84]];
  var GS = [["E2", 40], ["G2", 43], ["As2", 46], ["Cs3", 49], ["E3", 52], ["G3", 55], ["As3", 58], ["Cs4", 61], ["E4", 64]];

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error("This browser cannot play audio.");
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.95; master.connect(ctx.destination);
      melBus = ctx.createGain(); melBus.gain.value = 1; melBus.connect(master);
      backBus = ctx.createGain(); backBus.gain.value = 0.55; backBus.connect(master);
      try {                                   // a little room sound on the violin
        var len = Math.floor(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, len, ctx.sampleRate);
        for (var ch = 0; ch < 2; ch++) {
          var d = ir.getChannelData(ch);
          for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
        }
        var conv = ctx.createConvolver(); conv.buffer = ir;
        var send = ctx.createGain(); send.gain.value = 0.2;
        melBus.connect(send); send.connect(conv); conv.connect(master);
      } catch (e) {}
    }
    if (ctx.state !== "running") { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
  }
  function decode(ab) { return new Promise(function (res, rej) { ctx.decodeAudioData(ab, res, rej); }); }
  function loadSamples() {
    ensureCtx();
    if (loading) return loading;
    var jobs = VS.map(function (v) { return ["snd/v" + v[0] + ".mp3", "v" + v[1]]; })
      .concat(GS.map(function (g) { return ["snd/g" + g[0] + ".mp3", "g" + g[1]]; }))
      .map(function (j) {
        return fetch(j[0]).then(function (r) { if (!r.ok) throw new Error("load"); return r.arrayBuffer(); })
          .then(decode).then(function (b) { buffers[j[1]] = b; });
      });
    loading = Promise.all(jobs).catch(function () {
      loading = null;
      throw new Error("Could not load the instrument sounds. Check your connection and try again.");
    });
    return loading;
  }
  function nearest(list, midi) {
    var best = list[0];
    list.forEach(function (s) { if (Math.abs(s[1] - midi) < Math.abs(best[1] - midi)) best = s; });
    return best;
  }
  function track(src) {
    live.push(src);
    src.onended = function () { var k = live.indexOf(src); if (k >= 0) live.splice(k, 1); };
  }
  function violin(midi, when, len, vol) {
    var s = nearest(VS, midi), buf = buffers["v" + s[1]];
    if (!buf) return;
    var src = ctx.createBufferSource(), g = ctx.createGain(), a = Math.min(0.05, len * 0.3);
    src.buffer = buf;
    src.playbackRate.value = Math.pow(2, (midi - s[1]) / 12) * prefs.ref / 440;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + a);
    g.gain.setValueAtTime(vol, when + Math.max(a, len - 0.02));
    g.gain.linearRampToValueAtTime(0, when + len + 0.12);
    src.connect(g); g.connect(melBus);
    src.start(when, 0.015); src.stop(when + len + 0.16);
    track(src);
  }
  function guitar(midi, when, vol) {
    var s = nearest(GS, midi), buf = buffers["g" + s[1]];
    if (!buf) return;
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf;
    src.playbackRate.value = Math.pow(2, (midi - s[1]) / 12) * prefs.ref / 440;
    g.gain.setValueAtTime(vol, when);
    g.gain.setValueAtTime(vol, when + 1.6);
    g.gain.linearRampToValueAtTime(0, when + 2.2);
    src.connect(g); g.connect(backBus);
    src.start(when); src.stop(when + 2.25);
    track(src);
  }
  function tick(when, accent) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = accent ? 1568 : 1047;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(accent ? 0.5 : 0.32, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
    o.connect(g); g.connect(master);
    o.start(when); o.stop(when + 0.09);
    track(o);
  }
  function hush() { live.slice().forEach(function (s) { try { s.stop(); } catch (e) {} }); live = []; }
  function freqOf(midi) { return prefs.ref * Math.pow(2, (midi - 69) / 12); }

  // ======================= Microphone =======================
  var mic = { stream: null, source: null, hp: null, lp: null, an: null, buf: null }, lastBand = 0;
  function micStart() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return Promise.reject(new Error("The microphone is not available here. Open this page in Safari from its web address."));
    }
    try { ensureCtx(); } catch (e) { return Promise.reject(e); }
    if (mic.stream) return Promise.resolve();
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then(function (ms) {
        mic.stream = ms;
        mic.source = ctx.createMediaStreamSource(ms);
        mic.hp = ctx.createBiquadFilter(); mic.hp.type = "highpass"; mic.hp.frequency.value = 90;
        mic.lp = ctx.createBiquadFilter(); mic.lp.type = "lowpass"; mic.lp.frequency.value = 4000;
        mic.an = ctx.createAnalyser(); mic.an.fftSize = 8192; mic.an.smoothingTimeConstant = 0;
        mic.buf = new Float32Array(mic.an.fftSize);
        mic.source.connect(mic.hp); mic.hp.connect(mic.lp); mic.lp.connect(mic.an);
        lastBand = 0;
      }, function (e) {
        throw new Error((e && (e.name === "NotAllowedError" || e.name === "SecurityError"))
          ? "Microphone access was blocked. Allow the microphone for this page, then try again."
          : "Could not open the microphone. Close other apps that are recording, then try again.");
      });
  }
  function micStop() {
    if (mic.stream) mic.stream.getTracks().forEach(function (tr) { tr.stop(); });
    if (mic.source) { try { mic.source.disconnect(); } catch (e) {} }
    mic.stream = mic.source = null;
  }
  function micRead(targetHz, samples) {
    if (Math.abs(targetHz - lastBand) > 1) {
      lastBand = targetHz;
      mic.hp.frequency.value = Math.max(60, targetHz * 0.6);
      mic.lp.frequency.value = Math.min(9000, targetHz * 6);
    }
    mic.an.getFloatTimeDomainData(mic.buf);
    var b = samples && samples < mic.buf.length ? mic.buf.subarray(mic.buf.length - samples) : mic.buf;
    return detectPitch(b, ctx.sampleRate, targetHz);
  }

  // ======================= Screens =======================
  var screens = ["lib", "song", "game", "result", "tuner", "more"], tab = "lib", libView = "lib";
  function show(name) {
    screens.forEach(function (s) { $("scr-" + s).hidden = s !== name; });
    $("tabbar").hidden = name === "game" || name === "result";
    if (name === "lib" || name === "song") { tab = "lib"; libView = name; }
    else if (name === "tuner" || name === "more") tab = name;
    ["lib", "tuner", "more"].forEach(function (t) { $("tab-" + t).setAttribute("aria-selected", t === tab ? "true" : "false"); });
    $("scr-" + name).scrollTop = 0;
  }
  $("tab-lib").addEventListener("click", function () { tunerStop(); if (libView === "lib") renderList(); show(libView); });
  $("tab-tuner").addEventListener("click", function () { show("tuner"); });
  $("tab-more").addEventListener("click", function () { tunerStop(); show("more"); });

  // ======================= Library =======================
  var filterCat = "All";
  function renderCats() {
    var cats = ["All"];
    allSongs().forEach(function (s) { if (cats.indexOf(s.cat) < 0) cats.push(s.cat); });
    var box = $("cats"); box.innerHTML = "";
    cats.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = c;
      b.setAttribute("aria-pressed", c === filterCat ? "true" : "false");
      b.addEventListener("click", function () { filterCat = c; renderCats(); renderList(); });
      box.appendChild(b);
    });
  }
  function renderList() {
    var q = $("search").value.trim().toLowerCase(), list = $("list");
    list.innerHTML = "";
    var items = allSongs().filter(function (s) {
      return (filterCat === "All" || s.cat === filterCat) && (!q || s.title.toLowerCase().indexOf(q) >= 0);
    });
    if (!items.length) { list.innerHTML = '<p class="empty">No tunes match. Try another search, or add your own under More.</p>'; return; }
    items.forEach(function (s) {
      var b = document.createElement("button"), best = prefs.best[s.id];
      b.type = "button"; b.className = "row"; b.id = "tune-" + s.id;
      b.innerHTML = '<span><span class="t"></span><br><span class="m"></span></span><span class="r"></span>';
      b.querySelector(".t").textContent = s.title;
      b.querySelector(".m").textContent = s.cat + " · Key of " + s.key + " · " + LEVELNAME[s.lvl || 2];
      b.querySelector(".r").innerHTML = best ? '<span class="stars">' + starText(best.s) + "</span><br>" + best.p + "%" : "";
      b.addEventListener("click", function () { openSong(s); });
      list.appendChild(b);
    });
  }
  $("search").addEventListener("input", renderList);

  // ======================= One tune =======================
  var cur = null;
  function setRange() {
    if (cur.sel < 0) { cur.a = 0; cur.b = cur.notes.length; }
    else {
      cur.a = -1;
      cur.notes.forEach(function (n, i) { if (n.phrase === cur.sel) { if (cur.a < 0) cur.a = i; cur.b = i + 1; } });
    }
    Array.prototype.forEach.call($("phr").children, function (b, i) { b.setAttribute("aria-pressed", (i - 1) === cur.sel ? "true" : "false"); });
  }
  function speedLabel() { $("speed-out").textContent = prefs.speed + "% · " + Math.round(cur.song.bpm * prefs.speed / 100) + " bpm"; }
  function renderToggles() {
    $("o-back").setAttribute("aria-pressed", prefs.backing ? "true" : "false");
    $("o-click").setAttribute("aria-pressed", prefs.click ? "true" : "false");
    $("o-loop").setAttribute("aria-pressed", prefs.loop ? "true" : "false");
    $("o-phones").setAttribute("aria-pressed", prefs.phones ? "true" : "false");
    $("o-low").setAttribute("aria-pressed", cur && cur.low ? "true" : "false");
  }
  function openSong(song) {
    var notes = parseSong(song), lo = Infinity;
    notes.forEach(function (n) { if (n.midi !== null && n.midi < lo) lo = n.midi; });
    cur = { song: song, notes: notes, chords: harmonize(song, notes), phrases: notes[notes.length - 1].phrase + 1, sel: -1, low: false, lowOk: lo - 12 >= 48, a: 0, b: notes.length };
    $("s-title").textContent = song.title;
    var best = prefs.best[song.id];
    $("s-meta").textContent = song.cat + " · Key of " + song.key + " · " + LEVELNAME[song.lvl || 2] + (best ? " · Best " + best.p + "%" : "");
    var phr = $("phr"); phr.innerHTML = "";
    for (var i = -1; i < cur.phrases; i++) (function (k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "tog" + (k < 0 ? "" : " num"); b.id = "phr-" + (k < 0 ? "all" : k + 1);
      b.textContent = k < 0 ? "Whole tune" : String(k + 1);
      if (k >= 0) b.setAttribute("aria-label", "Section " + (k + 1));
      b.addEventListener("click", function () { cur.sel = k; setRange(); });
      phr.appendChild(b);
    })(i);
    $("o-low").hidden = !cur.lowOk;
    $("s-del").hidden = !song.raw;
    $("speed").value = prefs.speed; speedLabel(); $("s-err").textContent = "";
    setRange(); renderToggles(); show("song");
  }
  $("s-back").addEventListener("click", function () { renderCats(); renderList(); show("lib"); });
  $("speed").addEventListener("input", function () { prefs.speed = +$("speed").value; speedLabel(); save(); });
  [["o-back", "backing"], ["o-click", "click"], ["o-loop", "loop"], ["o-phones", "phones"]].forEach(function (p) {
    $(p[0]).addEventListener("click", function () { prefs[p[1]] = !prefs[p[1]]; save(); renderToggles(); });
  });
  $("o-low").addEventListener("click", function () { cur.low = !cur.low; renderToggles(); });
  $("s-del").addEventListener("click", function () {
    prefs.imports = prefs.imports.filter(function (s) { return s.id !== cur.song.id; });
    delete prefs.best[cur.song.id]; save(); filterCat = "All"; renderCats(); renderList(); show("lib");
  });
  $("m-listen").addEventListener("click", function () { startGame("listen"); });
  $("m-practice").addEventListener("click", function () { startGame("practice"); });
  $("m-play").addEventListener("click", function () { startGame("play"); });

  // ======================= The play screen =======================
  var G = null, cv = $("cv"), cx = cv.getContext("2d"), cvW = 0, cvH = 0, wake = null;
  var LATENCY = 0.11;                         // seconds between bowing a note and the app hearing it
  var MODE_LABEL = { listen: "Watch and listen", practice: "Learn it", play: "Play for a score" };

  function sizeCanvas() {
    var r = $("stage").getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
    cvW = Math.max(200, r.width); cvH = Math.max(200, r.height);
    cv.width = Math.round(cvW * dpr); cv.height = Math.round(cvH * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", function () { if (G) { sizeCanvas(); draw(); } });

  function overlay(title, sub) {
    $("g-over").hidden = !title;
    $("g-over-t").textContent = title || ""; $("g-over-s").textContent = sub || "";
  }
  function startGame(mode) {
    $("s-err").textContent = "";
    var p;
    try { p = loadSamples(); } catch (e) { $("s-err").textContent = e.message; return; }
    $("g-title").textContent = cur.song.title;
    $("g-mode").textContent = MODE_LABEL[mode] + " · " + prefs.speed + "%";
    $("g-score").innerHTML = "&nbsp;"; $("g-streak").innerHTML = "&nbsp;";
    show("game"); sizeCanvas(); cx.clearRect(0, 0, cvW, cvH);
    overlay("Loading sounds", "The first time takes a few seconds.");
    p.then(function () { if (mode === "listen") { micStop(); return null; } return micStart(); })
      .then(function () { if (!$("scr-game").hidden) begin(mode); },
        function (e) { show("song"); $("s-err").textContent = e.message; });
  }
  function begin(mode) {
    var song = cur.song, shift = cur.low ? -12 : 0, spb = 60 / (song.bpm * prefs.speed / 100);
    var t = 0, off = 0, list = [];
    cur.notes.forEach(function (n, i) {
      if (i < cur.a) { off += n.dur; return; }
      if (i >= cur.b) return;
      var m = n.midi === null ? null : n.midi + shift;
      list.push({ midi: m, dur: n.dur, t: t, f: m === null ? null : fingerOf(m), frames: 0, cs: 0, first: null, res: null, score: 0, cents: 0 });
      t += n.dur;
    });
    var meter = song.meter || 4, along = mode !== "listen";
    var phase = (((song.pickup || 0) - off) % meter + meter) % meter;
    var step = song.jig ? 1.5 : 1;
    var startBeat = 0;
    if (mode !== "practice") { startBeat = phase - meter; if (startBeat > -2) startBeat -= meter; }
    G = {
      mode: mode, song: song, notes: list, total: t, spb: spb, meter: meter, phase: phase, step: step, startBeat: startBeat,
      pos: startBeat, idx: 0, streak: 0, bestStreak: 0, done: 0, sum: 0, live: null, flash: null, paused: false, ended: false,
      ev: [], evPtr: 0, lastRun: 0, t0: 0, raf: 0,
      q: { hits: [], needGap: false, acceptedAt: 0, peak: 0, offSince: 0, mute: 0 }
    };
    G.count = list.filter(function (n) { return n.midi !== null; }).length;
    // ---- everything the app will play, in beats ----
    var backing = prefs.backing && (!along || prefs.phones) && mode !== "practice";
    for (var b = startBeat; b < t - 1e-6; b += step) {
      if (b < -1e-6 || (prefs.click && mode === "play")) {
        var ph = ((b - phase) % meter + meter) % meter;
        G.ev.push({ t: b, k: "c", acc: ph < 1e-6 || meter - ph < 1e-6 });
      }
    }
    if (mode === "listen") {
      list.forEach(function (n) { if (n.midi !== null) G.ev.push({ t: n.t, k: "m", midi: n.midi, len: n.dur }); });
    }
    if (backing) {
      cur.chords.forEach(function (c) {
        var s = c.start - off;
        if (s + c.len <= 1e-6 || s >= t - 1e-6) return;
        var bass = 40 + ((c.root - 4 + 12) % 12), fifth = bass + 7 > 52 ? bass - 5 : bass + 7;
        var chord = [bass + 12, bass + 12 + (c.minor ? 3 : 4), bass + 19];
        var pat = meter === 4 ? [[0, "b"], [1, "s"], [2, "f"], [3, "s"]]
          : song.jig ? [[0, "b"], [1, "s"], [1.5, "f"], [2.5, "s"]]
          : meter === 3 ? [[0, "b"], [1, "s"], [2, "s"]] : [[0, "b"], [1, "s"]];
        pat.forEach(function (pp) {
          var bt = s + pp[0];
          if (pp[0] >= c.len - 1e-6 || bt < -1e-6 || bt >= t - 1e-6) return;
          if (pp[1] === "s") G.ev.push({ t: bt, k: "s", notes: chord });
          else G.ev.push({ t: bt, k: "b", midi: pp[1] === "b" ? bass : fifth });
        });
      });
    }
    G.ev.sort(function (x, y) { return x.t - y.t; });
    $("g-pause").hidden = mode === "practice"; $("g-pause").textContent = "Pause";
    $("g-hear").hidden = mode !== "practice";
    overlay(null);
    if (mode === "practice") { G.pos = 0; pracTarget(); }
    else G.t0 = ctx.currentTime + 0.35 - startBeat * spb;
    hud();
    try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { wake = w; }, function () {}); } catch (e) {}
    cancelAnimationFrame(G.raf);
    G.raf = requestAnimationFrame(frame);
  }
  function schedule() {
    var horizon = ctx.currentTime + 0.25;
    while (G.evPtr < G.ev.length) {
      var e = G.ev[G.evPtr], when = G.t0 + e.t * G.spb;
      if (when > horizon) break;
      G.evPtr++;
      if (when < ctx.currentTime - 0.05) continue;
      when = Math.max(when, ctx.currentTime + 0.005);
      if (e.k === "c") tick(when, e.acc);
      else if (e.k === "m") violin(e.midi, when, e.len * G.spb, 0.8);
      else if (e.k === "b") guitar(e.midi, when, 0.9);
      else e.notes.forEach(function (m, i) { guitar(m, when + i * 0.014, 0.42); });
    }
  }
  function hud() {
    if (!G) return;
    if (G.mode === "listen") { $("g-score").innerHTML = "&nbsp;"; $("g-streak").innerHTML = "&nbsp;"; return; }
    if (G.mode === "practice") { $("g-score").textContent = G.done + "/" + G.count; $("g-streak").textContent = "notes"; return; }
    $("g-score").textContent = (G.done ? Math.round(100 * G.sum / G.done) : 100) + "%";
    $("g-streak").textContent = G.streak > 1 ? "Streak " + G.streak : " ";
  }
  function flash(text, color) { G.flash = { text: text, color: color, at: performance.now() }; }
  function settle(n, res, score, cents) {
    n.res = res; n.score = score; n.cents = cents || 0;
    G.done++; G.sum += score;
    if (res === "miss") G.streak = 0; else { G.streak++; if (G.streak > G.bestStreak) G.bestStreak = G.streak; }
    flash(res === "perfect" ? "Perfect" : res === "miss" ? "Missed" : (cents < 0 ? "Flat" : "Sharp"), res === "perfect" ? "#4fd08b" : res === "miss" ? "#ef6a6a" : "#f2c14e");
    hud();
  }
  // ---- scored play: the tune keeps moving ----
  function finalize(n) {
    if (n.midi === null) return;
    var need = Math.max(2, Math.min(7, Math.round(n.dur * G.spb * 0.3 / 0.05)));
    if (n.frames < need) { settle(n, "miss", 0, 0); return; }
    var avg = n.cs / n.frames, late = (n.first - n.t) * G.spb;
    var ps = Math.abs(avg) <= 15 ? 1 : Math.abs(avg) <= 32 ? 0.75 : 0.5;
    var ts = late <= 0.22 ? 1 : late <= 0.5 ? 0.8 : 0.6;
    settle(n, ps === 1 ? "perfect" : "good", ps * ts, avg);
  }
  function scoreStep(now) {
    if (now - G.lastRun < 42) return;
    G.lastRun = now;
    var tAdj = G.pos - LATENCY / G.spb;
    while (G.idx < G.notes.length && tAdj >= G.notes[G.idx].t + G.notes[G.idx].dur) finalize(G.notes[G.idx++]);
    var k = G.idx;
    while (k < G.notes.length && G.notes[k].midi === null) k++;
    if (k >= G.notes.length) return;
    var n = G.notes[k], hz = freqOf(n.midi), r = micRead(hz, n.midi < 62 ? 4096 : 2048);
    if (!r.freq) return;
    var cents = 1200 * Math.log(r.freq / hz) / Math.LN2;
    G.live = { cents: cents, at: now, string: n.f.string };
    if (k === G.idx && tAdj >= n.t && Math.abs(cents) <= 50) {
      n.frames++; n.cs += cents;
      if (n.first === null) n.first = tAdj;
    }
  }
  // ---- learn it: the tune waits ----
  function pracTarget() {
    while (G.idx < G.notes.length && G.notes[G.idx].midi === null) G.idx++;
    if (G.idx >= G.notes.length) return false;
    G.q.hits = []; G.q.offSince = 0;
    return true;
  }
  function pracStep(now) {
    var tgt = G.idx < G.notes.length ? G.notes[G.idx].t : G.total;
    G.pos += (tgt - G.pos) * 0.16;
    if (now - G.lastRun < 45 || G.idx >= G.notes.length) return;
    G.lastRun = now;
    var q = G.q, n = G.notes[G.idx], hz = freqOf(n.midi);
    if (now < q.mute) return;
    var r = micRead(hz, n.midi < 62 ? 4096 : 2048);
    var cents = r.freq ? 1200 * Math.log(r.freq / hz) / Math.LN2 : null;
    if (cents !== null) G.live = { cents: cents, at: now, string: n.f.string };
    if (r.rms > q.peak) q.peak = r.rms;
    if (q.needGap && (cents === null || Math.abs(cents) > 50 || r.rms < q.peak * 0.45)) q.needGap = false;
    if (cents !== null && Math.abs(cents) <= 50) {
      if (q.needGap) { if (now - q.acceptedAt < 1600) return; q.needGap = false; }
      q.hits.push(cents);
      if (q.hits.length >= 3) {
        var s = q.hits.slice().sort(function (a, b) { return a - b; }), med = s[s.length >> 1];
        settle(n, Math.abs(med) <= 15 ? "perfect" : "good", Math.abs(med) <= 15 ? 1 : 0.7, med);
        var prev = n.midi;
        G.idx++; q.acceptedAt = now; q.peak = r.rms;
        if (!pracTarget()) { setTimeout(finish, 500); return; }
        q.needGap = G.notes[G.idx].midi === prev;
      }
    } else q.hits = [];
  }
  $("g-hear").addEventListener("click", function () {
    if (!G || G.mode !== "practice" || G.idx >= G.notes.length) return;
    ensureCtx();
    violin(G.notes[G.idx].midi, ctx.currentTime + 0.02, 0.9, 0.8);
    G.q.mute = performance.now() + 1300; G.q.hits = [];
  });

  function frame(now) {
    if (!G) return;
    G.raf = requestAnimationFrame(frame);
    if (G.paused || G.ended) { draw(); return; }
    if (G.mode === "practice") pracStep(now);
    else {
      G.pos = (ctx.currentTime - G.t0) / G.spb;
      schedule();
      if (G.mode === "play") scoreStep(now);
      if (G.pos > G.total + (G.mode === "play" ? LATENCY / G.spb + 0.3 : 0.4) && !G.ended) {
        if (G.mode === "play") while (G.idx < G.notes.length) finalize(G.notes[G.idx++]);
        finish(); return;
      }
    }
    draw();
  }
  function stopGame() {
    if (!G) return;
    cancelAnimationFrame(G.raf);
    hush(); micStop();
    if (ctx && ctx.state === "suspended") ctx.resume();
    if (wake) { try { wake.release(); } catch (e) {} wake = null; }
    G = null;
  }
  function finish() {
    if (!G || G.ended) return;
    G.ended = true;
    var g = G, mode = G.mode;
    if (mode === "listen") {
      if (prefs.loop) { cancelAnimationFrame(G.raf); hush(); begin("listen"); return; }
      stopGame(); show("song"); return;
    }
    stopGame();
    showResult(g);
  }
  $("g-exit").addEventListener("click", function () { stopGame(); show("song"); });
  $("g-restart").addEventListener("click", function () {
    if (!G) return;
    var mode = G.mode;
    cancelAnimationFrame(G.raf); hush();
    if (ctx.state === "suspended") ctx.resume();
    begin(mode);
  });
  $("g-pause").addEventListener("click", function () {
    if (!G || G.mode === "practice") return;
    G.paused = !G.paused;
    if (G.paused) { ctx.suspend(); overlay("Paused", "Tap Resume to carry on."); }
    else { ctx.resume(); overlay(null); }
    $("g-pause").textContent = G.paused ? "Resume" : "Pause";
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) return;
    tunerStop();
    if (G) { stopGame(); show("song"); }
  });

  // ======================= Drawing =======================
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function nowAndNext() {       // the note sounding (or about to), and the one after it
    var i = 0, ns = G.notes;
    if (G.mode === "practice") i = G.idx;
    else while (i < ns.length && ns[i].t + ns[i].dur <= G.pos) i++;
    while (i < ns.length && ns[i].midi === null) i++;
    var j = i + 1;
    while (j < ns.length && ns[j].midi === null) j++;
    return [ns[i] || null, ns[j] || null];
  }
  function draw() {
    var c = cx, W = cvW, H = cvH, now = performance.now();
    c.clearRect(0, 0, W, H);
    var hitY = Math.round(H * 0.52);
    var laneW = Math.max(34, Math.min(58, (W - 142) / 5)), boardW = laneW * 5, x0 = 12, xr = x0 + boardW;
    var view = Math.max(4, Math.min(10, 3.2 / G.spb)), ppb = hitY / view;
    var lx = function (i) { return x0 + laneW * (i + 0.5); };
    var pair = nowAndNext(), cn = pair[0], nn = pair[1];

    // ---- the highway: one lane per string, notes fall toward the bow line ----
    c.save();
    c.beginPath(); c.rect(0, 0, W, hitY); c.clip();
    for (var i = 0; i < 5; i++) {
      c.fillStyle = LANE[i]; c.globalAlpha = cn && cn.f.string === i ? 0.13 : 0.05;
      c.fillRect(x0 + laneW * i + 1, 0, laneW - 2, hitY);
      c.globalAlpha = 0.45; c.fillRect(lx(i) - GAUGE[i] / 2, 0, GAUGE[i], hitY);
    }
    c.globalAlpha = 1;
    c.strokeStyle = "rgba(255,255,255,0.13)"; c.lineWidth = 1;
    for (var bb = G.phase + Math.ceil((G.pos - G.phase) / G.meter) * G.meter; bb < G.pos + view; bb += G.meter) {
      var by = hitY - (bb - G.pos) * ppb;
      c.beginPath(); c.moveTo(x0, by); c.lineTo(xr, by); c.stroke();
    }
    c.textAlign = "center"; c.textBaseline = "middle";
    G.notes.forEach(function (n) {
      if (n.midi === null || n.t > G.pos + view || n.t + n.dur < G.pos - 0.2) return;
      var yb = hitY - (n.t - G.pos) * ppb, h = Math.max(16, n.dur * ppb - 3), x = lx(n.f.string);
      var w = laneW - 8;
      c.fillStyle = n.res === "perfect" ? "#4fd08b" : n.res === "good" ? "#f2c14e" : n.res === "miss" ? "#ef6a6a" : LANE[n.f.string];
      c.globalAlpha = n === cn ? 1 : 0.86;
      rr(c, x - w / 2, yb - h, w, h, 9); c.fill();
      c.globalAlpha = 1;
      c.fillStyle = "#0e1016";
      c.font = "800 " + (h < 22 ? 13 : 17) + "px ui-rounded, system-ui, sans-serif";
      c.fillText(n.f.finger === 0 ? "0" : String(n.f.finger), x, yb - Math.min(h / 2, 13));
      if (h > 44) {
        c.font = "700 11px ui-rounded, system-ui, sans-serif"; c.globalAlpha = 0.75;
        c.fillText(PITCH[n.midi % 12], x, yb - 30); c.globalAlpha = 1;
      }
    });
    c.restore();

    // string names above the bow line
    c.font = "800 12px ui-rounded, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    for (i = 0; i < 5; i++) { c.fillStyle = LANE[i]; c.globalAlpha = 0.9; c.fillText(OPEN_NAME[i], lx(i), 12); }
    c.globalAlpha = 1;

    // ---- the bow line ----
    c.save();
    c.shadowColor = "#f2a93b"; c.shadowBlur = 12; c.strokeStyle = "#f2a93b"; c.lineWidth = 3; c.lineCap = "round";
    c.beginPath(); c.moveTo(x0 - 4, hitY); c.lineTo(xr + 4, hitY); c.stroke();
    c.restore();

    // live pitch: a dot on the bow line, left of centre when flat, right when sharp
    if (G.live && now - G.live.at < 350) {
      var ce = Math.max(-50, Math.min(50, G.live.cents)), px = lx(G.live.string) + ce / 50 * (laneW / 2 - 5);
      c.fillStyle = Math.abs(ce) <= 15 ? "#4fd08b" : Math.abs(ce) < 50 ? "#f2c14e" : "#ef6a6a";
      c.beginPath(); c.arc(px, hitY, 8, 0, 6.3); c.fill();
      c.strokeStyle = "#0e1016"; c.lineWidth = 2; c.stroke();
    }
    if (G.flash && now - G.flash.at < 650) {
      c.globalAlpha = 1 - (now - G.flash.at) / 650;
      c.fillStyle = G.flash.color; c.font = "800 20px ui-rounded, system-ui, sans-serif"; c.textAlign = "center";
      c.fillText(G.flash.text, x0 + boardW / 2, hitY - 28 - (now - G.flash.at) / 40);
      c.globalAlpha = 1;
    }
    if (G.mode !== "practice" && G.pos < 0) {
      c.fillStyle = "#f1f2f6"; c.font = "800 64px ui-rounded, system-ui, sans-serif"; c.textAlign = "center";
      c.fillText(String(Math.max(1, Math.ceil(-G.pos / G.step))), x0 + boardW / 2, hitY * 0.45);
    }

    // ---- what to play now, in words ----
    var tx = xr + 14;
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    if (cn) {
      c.fillStyle = "#9aa1b5"; c.font = "700 11px ui-rounded, system-ui, sans-serif"; c.fillText("NOW", tx, hitY - 86);
      c.fillStyle = LANE[cn.f.string]; c.font = "800 38px ui-rounded, system-ui, sans-serif"; c.fillText(PITCH[cn.midi % 12], tx, hitY - 50);
      c.fillStyle = "#f1f2f6"; c.font = "700 14px ui-rounded, system-ui, sans-serif";
      c.fillText(OPEN_NAME[cn.f.string] + " string", tx, hitY - 30);
      c.fillText(cn.f.finger === 0 ? "open" : "finger " + cn.f.tag, tx, hitY - 12);
      if (G.mode !== "listen" && G.live && now - G.live.at < 350) {
        var lc = Math.round(G.live.cents);
        c.fillStyle = Math.abs(lc) <= 15 ? "#4fd08b" : "#f2c14e"; c.font = "700 13px ui-rounded, system-ui, sans-serif";
        c.fillText(Math.abs(lc) <= 15 ? "in tune" : Math.abs(lc) + (lc < 0 ? " flat" : " sharp"), tx, hitY - 104);
      }
    }
    drawNeck(c, x0, laneW, hitY + 12, H - 6, W, cn, nn);
  }

  // The neck seen from the player's side: nut at the top, strings running down, left hand reaching over from the right.
  function drawNeck(c, x0, laneW, top, bottom, W, cn, nn) {
    var boardW = laneW * 5, mid = x0 + boardW / 2, nutY = top + 6, span = bottom - nutY, SPREAD = 1.1;
    var yOf = function (s) { return nutY + (1 - Math.pow(2, -s / 12)) / 0.43 * span; };
    var sx = function (i, y) { var cxn = x0 + laneW * (i + 0.5), k = (y - nutY) / span; return mid + (cxn - mid) * (1 + (SPREAD - 1) * k); };
    var edge = function (side, y, pad) { var k = (y - nutY) / span; return mid + side * (boardW / 2 + pad) * (1 + (SPREAD - 1) * k); };
    // maple neck behind, ebony fingerboard on top
    var shape = function (pad) {
      c.beginPath(); c.moveTo(edge(-1, nutY, pad), nutY); c.lineTo(edge(1, nutY, pad), nutY);
      c.lineTo(edge(1, bottom, pad), bottom); c.lineTo(edge(-1, bottom, pad), bottom); c.closePath();
    };
    var wood = c.createLinearGradient(x0, 0, x0 + boardW, 0);
    wood.addColorStop(0, "#6b3f1f"); wood.addColorStop(0.5, "#a8683a"); wood.addColorStop(1, "#6b3f1f");
    c.fillStyle = wood; shape(8); c.fill();
    var eb = c.createLinearGradient(x0, 0, x0 + boardW, 0);
    eb.addColorStop(0, "#0b0c10"); eb.addColorStop(0.5, "#1c1e26"); eb.addColorStop(1, "#0b0c10");
    c.fillStyle = eb; shape(2); c.fill();
    // finger tapes at 1, 2, 3, 4
    c.textAlign = "left"; c.textBaseline = "middle"; c.font = "700 10px ui-rounded, system-ui, sans-serif";
    [[2, "1"], [4, "2"], [5, "3"], [7, "4"]].forEach(function (tp) {
      var y = yOf(tp[0]);
      c.strokeStyle = "rgba(255,255,255,0.16)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(edge(-1, y, 1), y); c.lineTo(edge(1, y, 1), y); c.stroke();
      c.fillStyle = "rgba(255,255,255,0.4)"; c.fillText(tp[1], edge(-1, y, -3) + 6, y - 8);
    });
    // nut and strings
    c.fillStyle = "#ece6d4"; c.fillRect(edge(-1, nutY, 3), nutY - 5, boardW + 6, 6);
    var act = cn ? cn.f.string : -1;
    for (var i = 0; i < 5; i++) {
      c.strokeStyle = i === act ? LANE[i] : "#b9bdc9"; c.globalAlpha = i === act ? 1 : 0.7;
      c.lineWidth = GAUGE[i] + (i === act ? 1.4 : 0);
      c.beginPath(); c.moveTo(sx(i, nutY - 5), nutY - 5); c.lineTo(sx(i, bottom), bottom); c.stroke();
    }
    c.globalAlpha = 1;
    // where the next note goes (dashed ring), then where this one goes
    if (nn && nn.f.off > 0 && nn.f.off <= 7.5) {
      var ny = yOf(nn.f.off);
      c.setLineDash([4, 4]); c.strokeStyle = LANE[nn.f.string]; c.lineWidth = 2;
      c.beginPath(); c.arc(sx(nn.f.string, ny), ny, 11, 0, 6.3); c.stroke(); c.setLineDash([]);
    }
    if (!cn) return;
    var s = cn.f.string, off = Math.min(cn.f.off, 8), fing = cn.f.finger;
    var w = Math.max(15, Math.min(21, laneW * 0.42));
    var def = [0, 2, 4, 5, 7];
    if (fing > 0) def[fing] = off;
    var tipX0 = sx(s, yOf(4)), baseX = Math.max(edge(1, yOf(4), 8) + 30, tipX0 + 92);
    // thumb on the far side of the neck
    c.fillStyle = "#e3b48f"; c.strokeStyle = "#a9795a"; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(edge(-1, yOf(2.5), 9), yOf(2.5), 8, 22, 0, 0, 6.3); c.fill(); c.stroke();
    // palm
    var py0 = yOf(def[1]) - 4, py1 = yOf(def[4]) + 26;
    c.fillStyle = "#dcab85";
    rr(c, baseX - 6, py0 - 18, 120, py1 - py0 + 36, 34); c.fill(); c.stroke();
    // fingers: the one in use presses the string, the others hover just short of it
    for (var f = 4; f >= 1; f--) {
      var on = f === fing, ty = yOf(def[f]), tx = on ? sx(s, ty) : sx(s, ty) + 15 + f * 2;
      var bx = baseX + 6, byy = py0 + (py1 - py0) * (f - 0.6) / 3.8;
      c.globalAlpha = on ? 1 : 0.55; c.lineCap = "round";
      c.strokeStyle = "#a9795a"; c.lineWidth = w + 3;
      c.beginPath(); c.moveTo(bx, byy); c.quadraticCurveTo((bx + tx) / 2, (byy + ty) / 2 - 12, tx, ty); c.stroke();
      c.strokeStyle = on ? "#f0c6a3" : "#e3b48f"; c.lineWidth = w;
      c.beginPath(); c.moveTo(bx, byy); c.quadraticCurveTo((bx + tx) / 2, (byy + ty) / 2 - 12, tx, ty); c.stroke();
      c.fillStyle = "#f8e2cf";
      c.beginPath(); c.ellipse(tx + 5, ty - 1, w * 0.3, w * 0.24, 0, 0, 6.3); c.fill();
      if (on) {
        c.globalAlpha = 1; c.fillStyle = LANE[s];
        c.beginPath(); c.arc(tx, ty, w * 0.46, 0, 6.3); c.fill();
        c.strokeStyle = "#0e1016"; c.lineWidth = 2; c.stroke();
        c.fillStyle = "#0e1016"; c.font = "800 13px ui-rounded, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(String(f), tx, ty + 0.5);
      }
    }
    c.globalAlpha = 1;
    if (fing === 0) {              // open string: nothing pressed
      c.fillStyle = LANE[s]; c.font = "800 11px ui-rounded, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.beginPath(); c.arc(sx(s, nutY), nutY + 12, 11, 0, 6.3); c.fill();
      c.fillStyle = "#0e1016"; c.fillText("0", sx(s, nutY), nutY + 12.5);
    }
  }

  // ======================= Results =======================
  var lastMode = "play";
  function showResult(g) {
    lastMode = g.mode;
    var played = g.notes.filter(function (n) { return n.midi !== null; });
    var perfect = 0, close = 0, miss = 0, cs = 0, cn = 0;
    played.forEach(function (n) {
      if (n.res === "perfect") perfect++; else if (n.res === "good") close++; else miss++;
      if (n.res === "perfect" || n.res === "good") { cs += n.cents; cn++; }
    });
    var pct = played.length ? Math.round(100 * g.sum / played.length) : 0;
    var stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 45 ? 1 : 0;
    $("r-title").textContent = g.song.title;
    $("r-pct").textContent = pct + "%"; $("r-stars").textContent = starText(stars);
    var avg = cn ? cs / cn : 0;
    $("r-line").textContent = !cn ? "The app did not hear your notes. Move the phone closer and try a slower speed."
      : Math.abs(avg) < 6 ? "Your intonation is centred." : "You tend to play about " + Math.round(Math.abs(avg)) + " cents " + (avg < 0 ? "flat" : "sharp") + ".";
    var stats = [[perfect, "In tune"], [close, "Flat or sharp"], [miss, g.mode === "play" ? "Missed" : "Skipped"], [g.bestStreak, "Best streak"]];
    $("r-stats").innerHTML = stats.map(function (s) { return '<div class="stat"><b>' + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("");
    if (cur.sel < 0 && !cur.low) {
      var old = prefs.best[g.song.id];
      if (!old || pct > old.p) { prefs.best[g.song.id] = { p: pct, s: stars }; save(); }
    }
    show("result");
  }
  $("r-again").addEventListener("click", function () { startGame(lastMode); });
  $("r-done").addEventListener("click", function () { openSongKeep(); });
  function openSongKeep() {
    var best = prefs.best[cur.song.id];
    $("s-meta").textContent = cur.song.cat + " · Key of " + cur.song.key + " · " + LEVELNAME[cur.song.lvl || 2] + (best ? " · Best " + best.p + "%" : "");
    show("song");
  }

  // ======================= Tuner =======================
  var STRINGS = [{ name: "C", semis: -21, pure: 8 / 27 }, { name: "G", semis: -14, pure: 4 / 9 }, { name: "D", semis: -7, pure: 2 / 3 }, { name: "A", semis: 0, pure: 1 }, { name: "E", semis: 7, pure: 3 / 2 }];
  var tuning = false, sBtns = [], recent = [], lastHeard = 0, tRun = 0, tRaf = 0;
  function target(i) { var st = STRINGS[i]; return prefs.pure ? prefs.ref * st.pure : prefs.ref * Math.pow(2, st.semis / 12); }
  STRINGS.forEach(function (st, i) {
    var b = document.createElement("button");
    b.type = "button"; b.id = "string-" + st.name; b.style.color = LANE[i];
    b.innerHTML = '<span class="note">' + st.name + '</span><span class="hz"></span>';
    b.addEventListener("click", function () { prefs.sel = i; recent.length = 0; lastHeard = 0; save(); tunerRender(); tunerIdle(); });
    $("strings").appendChild(b); sBtns.push(b);
  });
  function tunerRender() {
    STRINGS.forEach(function (st, i) {
      sBtns[i].setAttribute("aria-pressed", i === prefs.sel ? "true" : "false");
      sBtns[i].setAttribute("aria-label", st.name + " string, " + target(i).toFixed(1) + " hertz");
      sBtns[i].querySelector(".hz").textContent = target(i).toFixed(1);
    });
    $("ref-out").textContent = prefs.ref + " Hz";
    $("ref-down").disabled = prefs.ref <= 415; $("ref-up").disabled = prefs.ref >= 446;
    $("temp-equal").setAttribute("aria-pressed", prefs.pure ? "false" : "true");
    $("temp-pure").setAttribute("aria-pressed", prefs.pure ? "true" : "false");
    $("go").textContent = tuning ? "Stop listening" : "Start listening";
  }
  function tunerIdle(hint) {
    $("panel").className = "tpanel stale"; $("marker").style.left = "50%";
    if (tuning) {
      $("verdict").textContent = "Play your " + STRINGS[prefs.sel].name;
      $("detail").textContent = hint || ("Listening for a note near " + target(prefs.sel).toFixed(1) + " Hz.");
    } else { $("verdict").textContent = "Tap Start"; $("detail").textContent = "The tuner listens for the string you picked."; }
  }
  function tunerTick(now) {
    if (!tuning) return;
    tRaf = requestAnimationFrame(tunerTick);
    if (now - tRun < 60) return;
    tRun = now;
    var t = target(prefs.sel), r = micRead(t, 0);
    if (r.freq) {
      recent.push(1200 * Math.log(r.freq / t) / Math.LN2);
      if (recent.length > 5) recent.shift();
      var sorted = recent.slice().sort(function (a, b) { return a - b; }), med = sorted[sorted.length >> 1], c = Math.round(med);
      lastHeard = now;
      $("marker").style.left = (50 + Math.max(-50, Math.min(50, med))) + "%";
      $("panel").className = Math.abs(med) <= 4 ? "tpanel good" : "tpanel";
      $("verdict").textContent = Math.abs(med) <= 4 ? "In tune" : med < 0 ? "Flat, tighten" : "Sharp, loosen";
      $("detail").textContent = STRINGS[prefs.sel].name + " string: " + (c > 0 ? "+" : c < 0 ? "−" : "") + Math.abs(c) + " cents (" +
        (t * Math.pow(2, med / 1200)).toFixed(1) + " Hz, target " + t.toFixed(1) + ")";
    } else if (!lastHeard || now - lastHeard > 400) {
      recent.length = 0;
      if (!lastHeard || now - lastHeard > 2500) {
        lastHeard = 0;
        tunerIdle(r.rms > 0.002 ? "I hear sound, but not a clear " + STRINGS[prefs.sel].name + ". Check you are bowing the right string." : "");
      } else $("panel").classList.add("stale");
    }
  }
  function tunerStop() {
    if (!tuning) return;
    tuning = false; cancelAnimationFrame(tRaf); micStop();
    recent.length = 0; lastHeard = 0; tunerRender(); tunerIdle();
  }
  $("go").addEventListener("click", function () {
    if (tuning) { tunerStop(); return; }
    $("t-err").textContent = "";
    micStart().then(function () { tuning = true; tunerRender(); tunerIdle(); tRaf = requestAnimationFrame(tunerTick); },
      function (e) { $("t-err").textContent = e.message; });
  });
  function change(fn) { fn(); recent.length = 0; save(); tunerRender(); }
  $("ref-down").addEventListener("click", function () { change(function () { prefs.ref = Math.max(415, prefs.ref - 1); }); });
  $("ref-up").addEventListener("click", function () { change(function () { prefs.ref = Math.min(446, prefs.ref + 1); }); });
  $("temp-equal").addEventListener("click", function () { change(function () { prefs.pure = false; }); });
  $("temp-pure").addEventListener("click", function () { change(function () { prefs.pure = true; }); });

  // ======================= Import =======================
  $("imp").addEventListener("change", function () {
    var file = $("imp").files && $("imp").files[0], err = $("imp-err");
    err.textContent = "";
    if (!file) return;
    var isMidi = /\.midi?$/i.test(file.name);
    var reader = new FileReader();
    reader.onerror = function () { err.textContent = "The file could not be read."; };
    reader.onload = function () {
      try {
        var res = isMidi ? parseMidiFile(reader.result) : parseMusicXml(String(reader.result), DOMParser);
        if (res.raw.length < 4) throw new Error("This file has too few notes to use.");
        if (res.raw.length > 4000) throw new Error("This file is too long. Use a single melody of up to a few minutes.");
        var song = { id: "my" + Date.now(), cat: "My tunes", title: (res.title || file.name.replace(/\.[^.]+$/, "")).slice(0, 60),
          key: "?", bpm: Math.max(40, Math.min(240, res.bpm || 100)), meter: res.meter > 0 && res.meter <= 12 ? res.meter : 4, pickup: 0, lvl: 2, raw: res.raw };
        song.key = KEYNAME[keyOf(song, parseSong(song)).pc];
        prefs.imports.push(song); save();
        $("imp").value = "";
        renderCats(); renderList(); openSong(song);
      } catch (e) { err.textContent = e.message || "This file could not be used."; $("imp").value = ""; }
    };
    if (isMidi) reader.readAsArrayBuffer(file); else reader.readAsText(file);
  });

  // ======================= Start =======================
  renderCats(); renderList(); tunerRender(); tunerIdle();
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
