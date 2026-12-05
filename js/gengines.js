/* দূরের খেলার নিয়ম (শুধু হিসাব, কোনো পর্দা নেই)। লুডু, সাপ-লুডু, টিক-ট্যাক-টো, কানেক্ট ফোর, মেমোরি।
   প্রতিটা খেলা: init, act (চাল দিলে নতুন অবস্থা ফেরায়, ভুল চাল হলে null), auto (নিজে থেকে হওয়ার কাজ), bot (নমুনা সঙ্গী)। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var E = AG.Engines = {};
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  function other(s, uid) { return s.p[0] === uid ? s.p[1] : s.p[0]; }
  function idx(s, uid) { return s.p.indexOf(uid); }
  function head(players, starter, score) {
    return { p: players.slice(), s: starter, turn: players[starter], over: false, win: null, draw: false, score: score ? score.slice() : [0, 0], rev: 1, at: Date.now() };
  }
  function bump(s) { s.rev = (s.rev || 0) + 1; s.at = Date.now(); return s; }
  function finish(s, winIdx) {
    s.over = true; s.draw = winIdx < 0; s.win = winIdx < 0 ? null : s.p[winIdx];
    if (winIdx >= 0) s.score[winIdx] += 1;
    return s;
  }
  E.helpers = { other: other, idx: idx, clone: clone };

  /* ---------------- টিক-ট্যাক-টো ---------------- */
  var LINES3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  E.ttt = {
    id: 'ttt',
    init: function (pl, st, sc) { var s = head(pl, st, sc); s.b = [-1, -1, -1, -1, -1, -1, -1, -1, -1]; s.line = null; s.last = -1; return s; },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid || a.a !== 'put') return null;
      var i = a.i; if (i < 0 || i > 8 || s0.b[i] !== -1) return null;
      var s = clone(s0), me = idx(s, uid); s.b[i] = me; s.last = i;
      for (var k = 0; k < LINES3.length; k++) { var L = LINES3[k]; if (s.b[L[0]] === me && s.b[L[1]] === me && s.b[L[2]] === me) { s.line = L; finish(s, me); return bump(s); } }
      if (s.b.every(function (x) { return x !== -1; })) { finish(s, -1); return bump(s); }
      s.turn = other(s, uid); return bump(s);
    },
    auto: function () { return null; },
    bot: function (s, uid) {
      var me = idx(s, uid), op = 1 - me, e = [], i;
      for (i = 0; i < 9; i++) if (s.b[i] === -1) e.push(i);
      function wins(p) { for (var k = 0; k < LINES3.length; k++) { var L = LINES3[k], c = 0, em = -1; L.forEach(function (x) { if (s.b[x] === p) c++; else if (s.b[x] === -1) em = x; }); if (c === 2 && em >= 0) return em; } return -1; }
      var w = wins(me); if (w >= 0) return { a: 'put', i: w };
      w = wins(op); if (w >= 0 && Math.random() < 0.8) return { a: 'put', i: w };
      if (s.b[4] === -1 && Math.random() < 0.7) return { a: 'put', i: 4 };
      return { a: 'put', i: e[rnd(e.length)] };
    }
  };

  /* ---------------- কানেক্ট ফোর ---------------- */
  var C4R = 6, C4C = 7;
  function c4win(b, me) {
    var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < C4R; r++) for (var c = 0; c < C4C; c++) {
      if (b[r * C4C + c] !== me) continue;
      for (var d = 0; d < 4; d++) {
        var cells = [r * C4C + c], ok = true;
        for (var k = 1; k < 4; k++) { var rr = r + dirs[d][0] * k, cc = c + dirs[d][1] * k; if (rr < 0 || rr >= C4R || cc < 0 || cc >= C4C || b[rr * C4C + cc] !== me) { ok = false; break; } cells.push(rr * C4C + cc); }
        if (ok) return cells;
      }
    }
    return null;
  }
  function c4drop(b, c) { for (var r = C4R - 1; r >= 0; r--) if (b[r * C4C + c] === -1) return r; return -1; }
  E.c4 = {
    id: 'c4', rows: C4R, cols: C4C,
    init: function (pl, st, sc) { var s = head(pl, st, sc); s.b = []; for (var i = 0; i < C4R * C4C; i++) s.b.push(-1); s.line = null; s.last = -1; return s; },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid || a.a !== 'drop') return null;
      var c = a.c; if (c < 0 || c >= C4C) return null;
      var r = c4drop(s0.b, c); if (r < 0) return null;
      var s = clone(s0), me = idx(s, uid); s.b[r * C4C + c] = me; s.last = r * C4C + c;
      var w = c4win(s.b, me); if (w) { s.line = w; finish(s, me); return bump(s); }
      if (s.b.every(function (x) { return x !== -1; })) { finish(s, -1); return bump(s); }
      s.turn = other(s, uid); return bump(s);
    },
    auto: function () { return null; },
    bot: function (s, uid) {
      var me = idx(s, uid), op = 1 - me, cols = [], c;
      for (c = 0; c < C4C; c++) if (c4drop(s.b, c) >= 0) cols.push(c);
      function tryWin(p) { for (var i = 0; i < cols.length; i++) { var b = s.b.slice(), r = c4drop(b, cols[i]); b[r * C4C + cols[i]] = p; if (c4win(b, p)) return cols[i]; } return -1; }
      var w = tryWin(me); if (w >= 0) return { a: 'drop', c: w };
      w = tryWin(op); if (w >= 0) return { a: 'drop', c: w };
      var pref = [3, 2, 4, 1, 5, 0, 6].filter(function (x) { return cols.indexOf(x) >= 0; });
      return { a: 'drop', c: Math.random() < 0.6 ? pref[0] : cols[rnd(cols.length)] };
    }
  };

  /* ---------------- সাপ-লুডু ---------------- */
  var LAD = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 };
  var SNK = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 };
  E.snl = {
    id: 'snl', ladders: LAD, snakes: SNK,
    init: function (pl, st, sc) { var s = head(pl, st, sc); s.pos = [0, 0]; s.last = null; s.n = 0; return s; },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid || a.a !== 'roll') return null;
      var s = clone(s0), me = idx(s, uid), d = a.d || (1 + rnd(6)), from = s.pos[me], to = from + d, via = to, kind = '';
      if (to > 100) { to = from; via = from; kind = 'stay'; }
      else if (LAD[to]) { via = to; to = LAD[to]; kind = 'ladder'; }
      else if (SNK[to]) { via = to; to = SNK[to]; kind = 'snake'; }
      s.pos[me] = to; s.n = (s.n || 0) + 1; s.last = { by: uid, d: d, from: from, via: via, to: to, kind: kind, n: s.n };
      if (to === 100) { finish(s, me); return bump(s); }
      if (d !== 6) s.turn = other(s, uid);
      return bump(s);
    },
    auto: function () { return null; },
    bot: function () { return { a: 'roll' }; }
  };

  /* ---------------- মেমোরি কার্ড ---------------- */
  var FACES = ['🌹', '🍓', '🦋', '🌙', '🍫', '🎀', '🏠', '💍', '🧸', '🍰', '🌸', '⭐', '🎈', '🍒', '🐚', '☕'];
  E.mem = {
    id: 'mem', faces: FACES,
    init: function (pl, st, sc) {
      var s = head(pl, st, sc), f = FACES.slice(), pick = [], i;
      while (pick.length < 8) pick.push(f.splice(rnd(f.length), 1)[0]);
      var deck = pick.concat(pick);
      for (i = deck.length - 1; i > 0; i--) { var j = rnd(i + 1), t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
      s.deck = deck; s.own = deck.map(function () { return -1; }); s.open = []; s.pairs = [0, 0];
      return s;
    },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid) return null;
      var s = clone(s0), me = idx(s, uid);
      if (a.a === 'flip') {
        if (s.open.length >= 2 || s.own[a.i] !== -1 || s.open.indexOf(a.i) >= 0 || a.i < 0 || a.i > 15) return null;
        s.open.push(a.i); return bump(s);
      }
      if (a.a === 'resolve') {
        if (s.open.length !== 2) return null;
        var x = s.open[0], y = s.open[1];
        if (s.deck[x] === s.deck[y]) {
          s.own[x] = me; s.own[y] = me; s.pairs[me] += 1; s.open = [];
          if (s.pairs[0] + s.pairs[1] === 8) { var w = s.pairs[0] === s.pairs[1] ? -1 : (s.pairs[0] > s.pairs[1] ? 0 : 1); s.score = s.score.slice(); finish(s, w); }
        } else { s.open = []; s.turn = other(s, uid); }
        s.res = s.res ? s.res + 1 : 1; return bump(s);
      }
      return null;
    },
    auto: function (s, uid) { return (!s.over && s.turn === uid && s.open.length === 2) ? { a: 'resolve', wait: 1100 } : null; },
    bot: function (s, uid) {
      if (s.open.length === 2) return { a: 'resolve' };
      var hid = [], i; for (i = 0; i < 16; i++) if (s.own[i] === -1 && s.open.indexOf(i) < 0) hid.push(i);
      if (s.open.length === 1) {
        var f = s.open[0], m = hid.filter(function (k) { return s.deck[k] === s.deck[f]; });
        if (m.length && Math.random() < 0.55) return { a: 'flip', i: m[0] };
      }
      return { a: 'flip', i: hid[rnd(hid.length)] };
    }
  };

  /* ---------------- লুডু (২ জন, ৪টা করে গুটি) ---------------- */
  var OFF = [1, 27];
  var SAFE = { 1: 1, 9: 1, 14: 1, 22: 1, 27: 1, 35: 1, 40: 1, 48: 1 };
  function absIdx(pi, pos) { return (OFF[pi] + pos) % 52; }
  function ludoLegal(s, pi, d) {
    var out = [];
    for (var t = 0; t < 4; t++) {
      var p = s.tok[pi * 4 + t];
      if (p === 56) continue;
      if (p === -1) { if (d === 6) out.push(t); }
      else if (p + d <= 56) out.push(t);
    }
    return out;
  }
  E.ludo = {
    id: 'ludo', off: OFF, safe: SAFE, absIdx: absIdx, legal: ludoLegal,
    init: function (pl, st, sc) { var s = head(pl, st, sc); s.tok = [-1, -1, -1, -1, -1, -1, -1, -1]; s.ph = 'roll'; s.d = 0; s.six = 0; s.lg = []; s.note = ''; s.last = null; return s; },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid) return null;
      var s = clone(s0), me = idx(s, uid), op = 1 - me;
      if (a.a === 'roll') {
        if (s.ph !== 'roll') return null;
        var d = a.d || (1 + rnd(6)); s.d = d; s.last = { by: uid, d: d, t: -1 };
        if (d === 6) s.six = (s.six || 0) + 1; else s.six = 0;
        if (s.six >= 3) { s.ph = 'pass'; s.lg = []; s.note = 'তিন ছক্কা, পালা গেল'; s.six = 0; return bump(s); }
        s.lg = ludoLegal(s, me, d);
        if (!s.lg.length) { s.ph = 'pass'; s.note = 'চালার মতো গুটি নেই'; } else { s.ph = 'move'; s.note = ''; }
        return bump(s);
      }
      if (a.a === 'pass') {
        if (s.ph !== 'pass') return null;
        s.turn = s.p[op]; s.ph = 'roll'; s.d = 0; s.lg = []; s.six = 0; s.note = ''; return bump(s);
      }
      if (a.a === 'move') {
        if (s.ph !== 'move' || s.lg.indexOf(a.t) < 0) return null;
        var t = a.t, p = s.tok[me * 4 + t], d2 = s.d, np = p === -1 ? 0 : p + d2, cap = false;
        s.tok[me * 4 + t] = np;
        if (np <= 50) {
          var ai = absIdx(me, np);
          if (!SAFE[ai]) for (var k = 0; k < 4; k++) { var q = s.tok[op * 4 + k]; if (q >= 0 && q <= 50 && absIdx(op, q) === ai) { s.tok[op * 4 + k] = -1; cap = true; } }
        }
        var fin = np === 56;
        s.last = { by: uid, d: d2, t: t, from: p, to: np, cap: cap, fin: fin };
        if (s.tok.slice(me * 4, me * 4 + 4).every(function (x) { return x === 56; })) { s.lg = []; s.ph = 'done'; finish(s, me); return bump(s); }
        s.lg = []; s.d = 0;
        if (d2 === 6 || cap || fin) { s.ph = 'roll'; s.note = cap ? 'গুটি কাটা পড়ল! আবার ফেলো' : (fin ? 'ঘরে পৌঁছেছে! আবার ফেলো' : 'ছক্কা! আবার ফেলো'); if (d2 !== 6) s.six = 0; }
        else { s.turn = s.p[op]; s.ph = 'roll'; s.six = 0; s.note = ''; }
        return bump(s);
      }
      return null;
    },
    auto: function (s, uid) { return (!s.over && s.turn === uid && s.ph === 'pass') ? { a: 'pass', wait: 1300 } : null; },
    bot: function (s, uid) {
      var me = idx(s, uid), op = 1 - me;
      if (s.ph === 'roll') return { a: 'roll' };
      if (s.ph === 'pass') return { a: 'pass' };
      var best = s.lg[0], bs = -1;
      s.lg.forEach(function (t) {
        var p = s.tok[me * 4 + t], np = p === -1 ? 0 : p + s.d, sc = np + (p === -1 ? 30 : 0);
        if (np === 56) sc += 80;
        if (np <= 50) { var ai = absIdx(me, np); if (!SAFE[ai]) for (var k = 0; k < 4; k++) { var q = s.tok[op * 4 + k]; if (q >= 0 && q <= 50 && absIdx(op, q) === ai) sc += 60; } else sc += 8; }
        if (sc > bs) { bs = sc; best = t; }
      });
      return { a: 'move', t: best };
    }
  };

  /* ---------------- পাথর-কাগজ-কাঁচি (আগে ৩ জেতো) ---------------- */
  E.rps = {
    id: 'rps', target: 3,
    init: function (pl, st, sc) { var s = head(pl, st, sc); s.pk = [-1, -1]; s.rw = [0, 0]; s.rd = 1; s.first = st; s.rv = null; return s; },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid || a.a !== 'pick' || !(a.c >= 0 && a.c <= 2)) return null;
      var s = clone(s0), me = idx(s, uid);
      if (s.pk[me] !== -1) return null;
      s.pk[me] = a.c; s.last = { by: uid };
      if (s.pk[1 - me] === -1) { s.turn = other(s, uid); return bump(s); }
      var w = (s.pk[0] - s.pk[1] + 3) % 3, wi = w === 0 ? -1 : (w === 1 ? 0 : 1);
      s.rv = { a: s.pk[0], b: s.pk[1], w: wi, rd: s.rd };
      if (wi >= 0) s.rw[wi]++;
      s.pk = [-1, -1];
      if (wi >= 0 && s.rw[wi] >= E.rps.target) { finish(s, wi); return bump(s); }
      s.rd++; s.first = 1 - s.first; s.turn = s.p[s.first]; return bump(s);
    },
    auto: function () { return null; },
    bot: function () { return { a: 'pick', c: rnd(3) }; }
  };

  /* ---------------- কাঠি-খেলা (শেষ কাঠি যে তুলবে সে হারবে) ---------------- */
  E.nim = {
    id: 'nim', total: 21,
    init: function (pl, st, sc) { var s = head(pl, st, sc); s.n = 21; return s; },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid || a.a !== 'take') return null;
      var k = a.k; if (!(k >= 1 && k <= 3) || k > s0.n) return null;
      var s = clone(s0), me = idx(s, uid); s.n -= k; s.last = { by: uid, k: k };
      if (s.n === 0) { finish(s, 1 - me); return bump(s); }
      s.turn = other(s, uid); return bump(s);
    },
    auto: function () { return null; },
    bot: function (s) { var r = (s.n - 1) % 4; if (r === 0 || Math.random() < 0.15) r = 1 + rnd(Math.min(3, s.n)); return { a: 'take', k: Math.min(r, s.n, 3) }; }
  };

  /* ---------------- আমাকে কতটা চেনো ---------------- */
  var KNOW = [["সবচেয়ে প্রিয় খাবারের ধরন কোনটা?", ["ভাত-তরকারি", "বিরিয়ানি/পোলাও", "ফাস্টফুড", "মিষ্টি"]], ["ছুটির দিনে সবচেয়ে বেশি কী করতে ভালো লাগে?", ["ঘুমানো", "ঘুরতে যাওয়া", "সিনেমা/সিরিজ", "রান্না বা গল্প"]], ["ভোরে ওঠা না রাত জাগা?", ["ভোরের পাখি", "রাতের পাখি", "দুটোই", "যখন ঘুম আসে"]], ["সবচেয়ে প্রিয় ঋতু কোনটা?", ["বর্ষা", "শীত", "বসন্ত", "গ্রীষ্ম"]], ["মন খারাপ হলে প্রথমে কী চায়?", ["একা থাকতে", "কারো সাথে কথা", "ঘুমাতে", "কিছু খেতে"]], ["সবচেয়ে বেশি কিসে সময় যায়?", ["ফোনে", "ঘুমে", "সাজগোজে", "কাজে"]], ["ঘুরতে গেলে প্রথম পছন্দ কোনটা?", ["পাহাড়", "সমুদ্র", "নদী বা গ্রাম", "শহর"]], ["সবচেয়ে বেশি কিসে ভয় পায়?", ["অন্ধকার", "পোকামাকড়", "উঁচু জায়গা", "একা থাকা"]], ["উপহার হিসেবে সবচেয়ে বেশি কী খুশি করে?", ["হাতে লেখা চিঠি", "গয়না/ঘড়ি", "জামাকাপড়", "একসাথে সময়"]], ["ঝগড়ার পর কী করে?", ["আগে কথা বলে", "চুপ হয়ে যায়", "বাইরে হাঁটে", "ঘুমিয়ে পড়ে"]], ["সকালে ঘুম থেকে উঠে প্রথম কী করে?", ["ফোন দেখে", "চা বা কফি", "গোসল", "আরেকটু শুয়ে থাকে"]], ["প্রিয় গানের ধরন?", ["রোমান্টিক", "পুরোনো দিনের", "নতুন হিট", "শান্ত সুর"]], ["নতুন জায়গায় গেলে আগে কী করে?", ["ছবি তোলে", "খাবার খোঁজে", "ঘুরে দেখে", "বসে থাকে"]], ["কোথায় থাকতে সবচেয়ে ভালো লাগে?", ["বন্ধুদের সাথে", "ঘরে নিজের মতো", "পরিবারের সাথে", "শুধু সঙ্গীর সাথে"]], ["সবচেয়ে বেশি কোন কথায় হাসি আসে?", ["মজার গল্প", "পুরোনো স্মৃতি", "বোকা বোকা কাণ্ড", "খোঁচা দেওয়া কথা"]], ["সবচেয়ে বড় অভ্যাস কোনটা?", ["দেরি করা", "গোছানো", "ভুলে যাওয়া", "বেশি ভাবা"]], ["সবচেয়ে প্রিয় রঙ কোনটা?", ["লাল/গোলাপি", "নীল", "সবুজ", "কালো/সাদা"]], ["ছোটবেলায় কী হতে চাইত?", ["ডাক্তার", "শিক্ষক", "শিল্পী বা গায়ক", "অন্য কিছু"]], ["প্রিয় সময় কোনটা?", ["ভোর", "দুপুর", "সন্ধ্যা", "গভীর রাত"]], ["রাগলে কী হয়?", ["চুপ করে যায়", "চেঁচিয়ে বলে", "কান্না আসে", "হাসি দিয়ে এড়ায়"]], ["সবচেয়ে প্রিয় রোমান্টিক জিনিস কোনটা?", ["হাত ধরে হাঁটা", "মোমবাতির খাবার", "বৃষ্টিতে ভেজা", "ফিসফিস করে কথা"]], ["ভালোবাসা বোঝাতে সবচেয়ে বেশি কী করে?", ["মুখে বলে", "কাছে টানে", "উপহার দেয়", "যত্ন নেয়"]], ["সবচেয়ে কঠিন কাজ কোনটা মনে করে?", ["সকালে ওঠা", "ক্ষমা চাওয়া", "টাকা জমানো", "মনের কথা বলা"]], ["ঘরের সবচেয়ে প্রিয় কোণ কোনটা?", ["বারান্দা", "রান্নাঘর", "শোবার ঘর", "বইয়ের কোণ"]]];
  E.know = {
    id: 'know', rounds: 8, Q: KNOW,
    init: function (pl, st, sc) {
      var s = head(pl, st, sc), pool = KNOW.map(function (_, i) { return i; }), qs = [];
      while (qs.length < 8) qs.push(pool.splice(rnd(pool.length), 1)[0]);
      s.qs = qs; s.r = 0; s.ph = 'ans'; s.ans = -1; s.gs = -1; s.pt = [0, 0]; s.asker = st; s.turn = pl[st]; return s;
    },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid) return null;
      var s = clone(s0), me = idx(s, uid), n = KNOW[s.qs[s.r]][1].length;
      s.last = { by: uid };
      if (a.a === 'ans' && s.ph === 'ans' && a.i >= 0 && a.i < n) { s.ans = a.i; s.ph = 'guess'; s.turn = other(s, uid); return bump(s); }
      if (a.a === 'guess' && s.ph === 'guess' && a.i >= 0 && a.i < n) { s.gs = a.i; s.ph = 'res'; if (a.i === s.ans) s.pt[me]++; return bump(s); }
      if (a.a === 'next' && s.ph === 'res') {
        s.r++;
        if (s.r >= E.know.rounds) { var w = s.pt[0] === s.pt[1] ? -1 : (s.pt[0] > s.pt[1] ? 0 : 1); finish(s, w); return bump(s); }
        s.asker = 1 - s.asker; s.ph = 'ans'; s.ans = -1; s.gs = -1; s.turn = s.p[s.asker]; return bump(s);
      }
      return null;
    },
    auto: function () { return null; },
    bot: function (s) { var n = KNOW[s.qs[s.r]][1].length; return s.ph === 'res' ? { a: 'next' } : { a: s.ph, i: rnd(n) }; }
  };
})(window.AG);
