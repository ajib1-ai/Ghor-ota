/* বীর-যুদ্ধ: দুজনের ৩ হিরোর পালা-করে লড়াই। স্বামীর হিরো পুরুষ, স্ত্রীর হিরো নারী।
   এই ফাইলে আছে: হিরোর তথ্য, খেলার নিয়ম (E.war), হিরোর ছবি (SVG)। পর্দা আছে war-ui.js-এ। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var E = AG.Engines, W = AG.War = {};
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var idx = function (s, u) { return s.p.indexOf(u); };

  /* ধরন: তথ্য আর তিনটা দক্ষতা (০ সাধারণ, ১ দক্ষতা, ২ মহাশক্তি)
     tg: e = শত্রু বাছো, a = বন্ধু বাছো, n = বাছাই লাগে না */
  var ARCH = [
    { k: 'mage', hp: 1040, atk: 128, df: 21, cd: 3, c1: '#ff7a3c', c2: '#a3202e', ac: '#ffd36b', tg: ['e', 'n', 'n'],
      n: ['মায়াবাণ', 'অগ্নিবৃষ্টি', 'মহাপ্রলয়'],
      d: ['একজনকে আঘাত', 'সবাইকে আগুনের বৃষ্টি, দহন লাগে', 'সবাইকে প্রচণ্ড আঘাত আর দহন'] },
    { k: 'tank', hp: 1500, atk: 70, df: 60, cd: 3, c1: '#6f93c4', c2: '#2c4670', ac: '#f4c95d', tg: ['e', 'n', 'n'],
      n: ['ঢালের ধাক্কা', 'লৌহবর্ম', 'ভূমিকম্প'],
      d: ['একজনকে ধাক্কা', 'পুরো দলের গায়ে ঢাল', 'সবাইকে আঘাত, একজন অচল'] },
    { k: 'assassin', hp: 960, atk: 130, df: 25, cd: 2, c1: '#8a63e0', c2: '#2b1f58', ac: '#d6c4ff', tg: ['e', 'n', 'e'],
      n: ['ছুরির টান', 'ছায়া-আঘাত', 'নিঃশব্দ মৃত্যু'],
      d: ['একজনকে ছুরি', 'সবচেয়ে দুর্বলকে জোর আঘাত', 'একজনকে ভয়ংকর আঘাত, মরলে শক্তি ফেরে'] },
    { k: 'archer', hp: 1000, atk: 110, df: 30, cd: 3, c1: '#33b88c', c2: '#115a49', ac: '#c2f8de', tg: ['e', 'n', 'e'],
      n: ['তির', 'তিরবৃষ্টি', 'বজ্রতির'],
      d: ['একজনকে তির', 'এলোমেলো ৩টা তির', 'বর্ম ভেদ করা বজ্রতির'] },
    { k: 'healer', hp: 1100, atk: 92, df: 35, cd: 2, c1: '#ff9cc6', c2: '#b83272', ac: '#fff0a6', tg: ['e', 'a', 'n'],
      n: ['আলোর ছোঁয়া', 'আরোগ্য', 'নবজীবন'],
      d: ['একজনকে আলো ছোড়ে', 'একজন বন্ধুকে সারিয়ে তোলো', 'পুরো দল সারে, দহন আর অচলতা কাটে'] },
    { k: 'berserker', hp: 1150, atk: 96, df: 36, cd: 3, c1: '#e0463f', c2: '#5c1212', ac: '#ffb36b', tg: ['e', 'e', 'n'],
      n: ['কোপ', 'রক্তক্ষুধা', 'তাণ্ডব'],
      d: ['একজনকে কোপ', 'জোর কোপ, আঘাতের কিছুটা প্রাণ ফেরে', 'এলোমেলো ৪টা কোপ'] }
  ];
  var NAMES = {
    h: [['আরিয়ান', 'অগ্নি-জাদুকর'], ['ধ্রুব', 'লৌহ-প্রহরী'], ['নিশান', 'ছায়া-ঘাতক'], ['শাহীন', 'ঝড়-তিরন্দাজ'], ['সুমন', 'আরোগ্য-সাধক'], ['তুফান', 'রক্ত-যোদ্ধা']],
    w: [['নীলা', 'অগ্নিকন্যা'], ['মেঘনা', 'লৌহ-রক্ষী'], ['নিশি', 'ছায়া-ঘাতিনী'], ['ঝিলিক', 'ঝড়-তিরন্দাজ'], ['শিউলি', 'আরোগ্য-দেবী'], ['বিজলী', 'রণরঙ্গিণী']]
  };
  /* প্রত্যেকের তিনজন হিরো: জাদুকর, ঘাতক, যোদ্ধা। এদের একজনকে বেছে সামনাসামনি দ্বন্দ্ব */
  var TRIO = [0, 2, 5];
  W.ARCH = ARCH; W.NAMES = NAMES; W.TRIO = TRIO;
  W.roster = function (role) { return TRIO.map(function (i) { var n = NAMES[role === 'w' ? 'w' : 'h'][i]; return { a: i, name: n[0], title: n[1], arch: ARCH[i] }; }); };

  /* ---------- খেলার নিয়ম ---------- */
  var HPF = 1.7;
  function mk(a) { var A = ARCH[a], hp = Math.round(A.hp * HPF); return { a: a, hp: hp, mx: hp, en: 0, cd: [0, 0], stn: 0, brn: 0, bd: 0, sh: 0, sht: 0 }; }
  function alive(T) { return T.map(function (h, i) { return h.hp > 0 ? i : -1; }).filter(function (i) { return i >= 0; }); }
  function canAct(T) { return alive(T).filter(function (i) { return T[i].stn <= 0; }); }
  function hpSum(T) { return T.reduce(function (a, h) { return a + Math.max(0, h.hp); }, 0); }
  function mxSum(T) { return T.reduce(function (a, h) { return a + h.mx; }, 0); }

  function hurt(s, p, i, amt, crit, ev) {
    var h = s.t[p][i]; if (h.hp <= 0) return 0;
    var ab = 0;
    if (h.sh > 0) { ab = Math.min(h.sh, amt); h.sh -= ab; amt -= ab; }
    var dealt = Math.min(h.hp, amt); h.hp -= dealt;
    if (h.hp > 0) h.en = Math.min(100, h.en + 12); else { h.hp = 0; h.en = 0; h.stn = 0; h.brn = 0; h.sh = 0; }
    ev.push({ t: 'd', p: p, i: i, v: dealt, c: crit ? 1 : 0, ab: ab, k: h.hp <= 0 ? 1 : 0 });
    return dealt;
  }
  function strike(s, ap, ai, tp, ti, mult, o, ev) {
    o = o || {};
    var att = s.t[ap][ai], tg = s.t[tp][ti], A = ARCH[att.a], D = ARCH[tg.a];
    var crit = Math.random() < 0.12, v = A.atk * 1.75 * mult * (0.92 + Math.random() * 0.16) * (crit ? 1.5 : 1);
    if (!o.pierce) v = v * 100 / (100 + D.df);
    return hurt(s, tp, ti, Math.max(1, Math.round(v)), crit, ev);
  }
  function burnOn(s, ap, ai, tp, ti, ev) {
    var t = s.t[tp][ti]; if (t.hp <= 0) return;
    t.brn = 2; t.bd = Math.round(ARCH[s.t[ap][ai].a].atk * 0.25); ev.push({ t: 'b', p: tp, i: ti });
  }
  function heal(s, p, i, v, ev) {
    var h = s.t[p][i]; if (h.hp <= 0) return; var g = Math.min(h.mx - h.hp, Math.round(v)); h.hp += g; ev.push({ t: 'h', p: p, i: i, v: g });
  }
  function rndAlive(T) { var a = alive(T); return a.length ? a[rnd(a.length)] : -1; }
  function lowest(T) { var a = alive(T), b = -1; a.forEach(function (i) { if (b < 0 || T[i].hp < T[b].hp) b = i; }); return b; }

  function useSkill(s, p, hi, k, ti, ev) {
    var q = 1 - p, T = s.t[p], O = s.t[q], H = T[hi], A = ARCH[H.a], i, t, killed;
    var all = function (m, o) { alive(O).forEach(function (j) { strike(s, p, hi, q, j, m, o, ev); }); };
    switch (A.k + k) {
      case 'mage0': strike(s, p, hi, q, ti, 1.15, null, ev); break;
      case 'mage1': all(1.1); alive(O).forEach(function (j) { burnOn(s, p, hi, q, j, ev); }); break;
      case 'mage2': all(2.3); alive(O).forEach(function (j) { burnOn(s, p, hi, q, j, ev); }); break;
      case 'tank0': strike(s, p, hi, q, ti, 0.9, null, ev); break;
      case 'tank1': alive(T).forEach(function (j) { T[j].sh = 130; T[j].sht = 2; ev.push({ t: 's', p: p, i: j, v: 130 }); }); break;
      case 'tank2': all(1.2); t = rndAlive(O); if (t >= 0) { O[t].stn = 1; ev.push({ t: 'z', p: q, i: t }); } break;
      case 'assassin0': strike(s, p, hi, q, ti, 1.0, null, ev); break;
      case 'assassin1': t = lowest(O); if (t >= 0) strike(s, p, hi, q, t, 1.4, null, ev); break;
      case 'assassin2': strike(s, p, hi, q, ti, 2.6, null, ev); if (O[ti].hp <= 0) H.en = 50; break;
      case 'archer0': strike(s, p, hi, q, ti, 1.12, null, ev); break;
      case 'archer1': for (i = 0; i < 3; i++) { t = rndAlive(O); if (t >= 0) strike(s, p, hi, q, t, 0.75, null, ev); } break;
      case 'archer2': strike(s, p, hi, q, ti, 2.4, { pierce: 1 }, ev); break;
      case 'healer0': strike(s, p, hi, q, ti, 0.8, null, ev); break;
      case 'healer1': heal(s, p, ti, T[ti].mx * 0.16 + A.atk * 1.6, ev); break;
      case 'healer2': alive(T).forEach(function (j) { heal(s, p, j, T[j].mx * 0.22, ev); T[j].brn = 0; T[j].stn = 0; ev.push({ t: 'c', p: p, i: j }); }); break;
      case 'berserker0': strike(s, p, hi, q, ti, 1.0, null, ev); break;
      case 'berserker1': var dl = strike(s, p, hi, q, ti, 1.5, null, ev); heal(s, p, hi, dl * 0.4, ev); break;
      case 'berserker2': for (i = 0; i < 4; i++) { t = rndAlive(O); if (t >= 0) strike(s, p, hi, q, t, 0.65, null, ev); } break;
    }
  }

  function winnerCheck(s) {
    var a0 = alive(s.t[0]).length, a1 = alive(s.t[1]).length;
    if (a0 && a1) return false;
    s.over = true; s.draw = !a0 && !a1; s.win = null;
    if (a0 && !a1) { s.win = s.p[0]; s.score[0]++; } else if (a1 && !a0) { s.win = s.p[1]; s.score[1]++; }
    return true;
  }
  function startTurn(s, p, ev) {
    var T = s.t[p];
    alive(T).forEach(function (i) {
      var h = T[i];
      if (h.brn > 0) { hurt(s, p, i, h.bd, false, ev); h.brn--; if (h.hp > 0 && h.brn === 0) ev.push({ t: 'n', p: p, i: i }); }
    });
    alive(T).forEach(function (i) {
      var h = T[i]; if (h.cd[1] > 0) h.cd[1]--;
      if (h.sht > 0) { h.sht--; if (h.sht === 0) h.sh = 0; }
    });
  }
  function endTurn(s, uid, ev) {
    var me = idx(s, uid), q = 1 - me;
    s.t[me].forEach(function (h) { if (h.stn > 0) h.stn--; });
    if (winnerCheck(s)) return;
    s.turn = s.p[q];
    startTurn(s, q, ev);
    if (winnerCheck(s)) return;
    if (q === s.s) s.rd++;
    if (s.rd > 30) {
      var r0 = hpSum(s.t[0]) / mxSum(s.t[0]), r1 = hpSum(s.t[1]) / mxSum(s.t[1]);
      s.over = true; s.draw = Math.abs(r0 - r1) < 0.01; s.win = s.draw ? null : (r0 > r1 ? s.p[0] : s.p[1]);
      if (!s.draw) s.score[r0 > r1 ? 0 : 1]++;
    }
  }

  E.war = {
    id: 'war',
    init: function (pl, st, sc) {
      return { p: pl.slice(), s: st, turn: pl[st], over: false, win: null, draw: false, score: sc ? sc.slice() : [0, 0], rev: 1, at: Date.now(),
        ph: 'pick', pk: [null, null], rl: ['h', 'w'], t: null, rd: 1, ev: [], last: null };
    },
    act: function (s0, uid, a) {
      if (s0.over || s0.turn !== uid) return null;
      var s = clone(s0), me = idx(s, uid), ev = [];
      if (s.ph === 'pick') {
        if (a.a !== 'lock' || !a.hs || a.hs.length !== 1 || TRIO.indexOf(a.hs[0]) < 0 || s.pk[me]) return null;
        s.pk[me] = a.hs.slice();
        if (s.pk[1 - me]) {
          s.t = [[mk(s.pk[0][0])], [mk(s.pk[1][0])]]; s.t[1 - s.s].forEach(function (h) { h.en = 50; }); s.ph = 'battle'; s.turn = s.p[s.s]; s.rd = 1; s.last = { by: uid, st: 1 };
        } else { s.turn = s.p[1 - me]; s.last = { by: uid }; }
        s.rev++; s.at = Date.now(); return s;
      }
      var T = s.t[me];
      if (a.a === 'skip') { if (canAct(T).length) return null; s.last = { by: uid, sk: 1 }; s.ev = ev; endTurn(s, uid, ev); s.ev = ev; s.rev++; s.at = Date.now(); return s; }
      if (a.a !== 'act') return null;
      var H = T[a.h], k = a.k; if (!H || H.hp <= 0 || H.stn > 0 || !(k >= 0 && k <= 2)) return null;
      if (k === 1 && H.cd[1] > 0) return null; if (k === 2 && H.en < 100) return null;
      var A = ARCH[H.a], tg = A.tg[k], ti = a.t;
      if (tg === 'e') { var O = s.t[1 - me]; if (!O[ti] || O[ti].hp <= 0) return null; }
      if (tg === 'a') { if (!T[ti] || T[ti].hp <= 0) return null; }
      s.last = { by: uid, p: me, h: a.h, k: k, t: tg === 'n' ? -1 : ti };
      useSkill(s, me, a.h, k, ti, ev);
      if (k === 0) H.en = Math.min(100, H.en + 34); else if (k === 1) { H.en = Math.min(100, H.en + 22); H.cd[1] = A.cd + 1; } else if (!(A.k === 'assassin' && H.en === 50)) H.en = 0;
      s.ev = ev; endTurn(s, uid, ev); s.ev = ev; s.rev++; s.at = Date.now(); return s;
    },
    auto: function (s, uid) {
      if (s.over || s.ph !== 'battle' || s.turn !== uid) return null;
      var T = s.t[idx(s, uid)]; if (canAct(T).length) return null;
      return { a: 'skip', wait: 1400 };
    },
    bot: function (s, uid) {
      var me = idx(s, uid);
      if (s.ph === 'pick') return { a: 'lock', hs: [TRIO[rnd(3)]] };
      var T = s.t[me], O = s.t[1 - me], best = null, bs = -1e9;
      canAct(T).forEach(function (hi) {
        for (var k = 0; k < 3; k++) {
          var H = T[hi], A = ARCH[H.a]; if ((k === 1 && H.cd[1] > 0) || (k === 2 && H.en < 100)) continue;
          var tg = A.tg[k], list = tg === 'e' ? alive(O) : (tg === 'a' ? alive(T) : [-1]);
          list.forEach(function (t) {
            var a = { a: 'act', h: hi, k: k, t: t }, ns = E.war.act(s, uid, a); if (!ns) return;
            var sc = (hpSum(ns.t[me]) - hpSum(ns.t[1 - me])) + (ns.over && ns.win === uid ? 5000 : 0) + k * 40 + Math.random() * 60;
            if (sc > bs) { bs = sc; best = a; }
          });
        }
      });
      return best || { a: 'skip' };
    }
  };

  /* ---------- হিরোর ছবি (মুখ ছাড়া, রঙ আর সাজে আলাদা) ---------- */
  var uid = 0;
  W.art = function (a, role) {
    var A = ARCH[a], f = role === 'w', g = 'hg' + (++uid), c1 = A.c1, c2 = A.c2, ac = A.ac, skin = f ? '#f2cdb1' : '#e7b995', hair = f ? '#2b1822' : '#1f1a22';
    var s = '<svg viewBox="0 0 100 150" class="hart" aria-hidden="true"><defs><radialGradient id="' + g + 'a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + ac + '" stop-opacity=".6"/><stop offset="1" stop-color="' + ac + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + g + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>';
    s += '<circle class="aura" cx="50" cy="72" r="50" fill="url(#' + g + 'a)"/><ellipse cx="50" cy="143" rx="28" ry="5" fill="rgba(0,0,0,.35)"/>';
    /* পেছনের জিনিস */
    if (A.k === 'archer') s += '<path d="M64 52 L74 50 L76 92 L66 94Z" fill="#6b4524"/><path d="M68 48 L70 56 M72 47 L73 55" stroke="' + ac + '" stroke-width="2"/>';
    if (A.k === 'assassin' || A.k === 'mage' || A.k === 'healer') s += '<path d="M30 58 Q50 50 70 58 L' + (f ? 80 : 76) + ' 128 L' + (f ? 20 : 24) + ' 128Z" fill="' + c2 + '" opacity=".9"/>';
    /* পা */
    if (f) s += '<path d="M40 112 L42 138 L48 138 L50 112Z M50 112 L52 138 L58 138 L60 112Z" fill="#2b2433"/>';
    else s += '<rect x="38" y="108" width="10" height="30" rx="3" fill="#2b2433"/><rect x="52" y="108" width="10" height="30" rx="3" fill="#2b2433"/>';
    /* ধড় */
    if (f) s += '<path d="M36 58 Q50 52 64 58 L62 90 L76 128 Q50 136 24 128 L38 90Z" fill="url(#' + g + 'b)"/><path d="M38 90 Q50 96 62 90 L63 95 Q50 101 37 95Z" fill="' + ac + '" opacity=".85"/>';
    else s += '<path d="M28 58 Q50 50 72 58 L68 112 L32 112Z" fill="url(#' + g + 'b)"/><rect x="32" y="102" width="36" height="7" rx="2" fill="' + ac + '" opacity=".85"/>';
    /* ঘাড় আর মাথা */
    s += '<rect x="45" y="52" width="10" height="9" fill="' + skin + '"/>';
    if (f) s += '<path d="M33 42 Q32 20 50 20 Q68 20 67 42 L70 86 Q61 80 59 52 L41 52 Q39 80 30 86Z" fill="' + hair + '"/>';
    s += '<circle cx="50" cy="40" r="13" fill="' + skin + '"/>';
    s += f ? '<path d="M36 40 Q36 24 50 24 Q64 24 64 40 Q57 31 50 31 Q43 31 36 40Z" fill="' + hair + '"/>' : '<path d="M36 41 Q35 24 50 24 Q65 24 64 41 Q60 31 50 31 Q40 31 36 41Z" fill="' + hair + '"/>';
    /* ধরন অনুযায়ী সাজ */
    switch (A.k) {
      case 'mage':
        s += f ? '<path d="M37 33 Q50 24 63 33" stroke="' + ac + '" stroke-width="2.5" fill="none"/><circle cx="50" cy="28" r="2.6" fill="' + ac + '"/>' : '<path d="M34 35 L50 4 L66 35 Q50 29 34 35Z" fill="' + c2 + '"/><path d="M34 35 Q50 29 66 35" stroke="' + ac + '" stroke-width="2.5" fill="none"/>';
        s += '<rect x="76" y="46" width="3.4" height="92" rx="1.6" fill="#7a4d2a"/><circle class="orb" cx="77.7" cy="42" r="8" fill="' + ac + '"/><circle cx="75.5" cy="39.5" r="2.5" fill="#fff" opacity=".8"/><rect x="66" y="72" width="14" height="6" rx="3" fill="' + skin + '"/>'; break;
      case 'tank':
        s += '<path d="M36 38 Q36 20 50 20 Q64 20 64 38 L64 42 L36 42Z" fill="#8d9bb3"/><rect x="36" y="38" width="28" height="4" fill="#5f6d88"/><path d="M50 8 Q56 12 54 22 L46 22 Q44 12 50 8Z" fill="#e0463f"/>';
        s += '<path d="M6 62 L34 62 L34 96 Q34 112 20 120 Q6 112 6 96Z" fill="#7d8fae" stroke="' + ac + '" stroke-width="2.4"/><path d="M20 66 L20 114 M9 84 L32 84" stroke="' + ac + '" stroke-width="3"/>';
        s += '<rect x="64" y="72" width="12" height="6" rx="3" fill="' + skin + '"/><path d="M80 84 L88 84 L86 118 L82 118Z" fill="#c7cfdc"/>'; break;
      case 'assassin':
        s += '<path d="M33 44 Q32 16 50 16 Q68 16 67 44 L62 40 Q50 46 38 40Z" fill="' + c2 + '"/><path d="M37 44 Q50 52 63 44 L63 50 Q50 58 37 50Z" fill="#17122b"/>';
        s += '<path d="M72 64 L88 52 L80 72Z" fill="#dfe6f2"/><path d="M28 64 L12 52 L20 72Z" fill="#dfe6f2"/><rect x="66" y="68" width="10" height="5" rx="2.5" fill="' + skin + '"/><rect x="24" y="68" width="10" height="5" rx="2.5" fill="' + skin + '"/>'; break;
      case 'archer':
        s += '<path d="M36 36 Q50 31 64 36" stroke="' + ac + '" stroke-width="3" fill="none"/>';
        s += '<path d="M78 40 Q98 76 78 112" stroke="#7a4d2a" stroke-width="3.6" fill="none"/><path d="M78 40 L78 112" stroke="#f0f0f0" stroke-width="1"/><rect x="64" y="72" width="14" height="6" rx="3" fill="' + skin + '"/><path d="M72 76 L96 76" stroke="' + ac + '" stroke-width="2"/><path d="M96 76 L90 72 M96 76 L90 80" stroke="' + ac + '" stroke-width="2"/>'; break;
      case 'healer':
        s += '<ellipse cx="50" cy="14" rx="14" ry="4.5" fill="none" stroke="' + ac + '" stroke-width="3"/>';
        s += '<rect x="76" y="48" width="3.4" height="90" rx="1.6" fill="#caa66a"/><circle class="orb" cx="77.7" cy="42" r="8.5" fill="' + ac + '"/><path d="M77.7 36 L77.7 48 M71.7 42 L83.7 42" stroke="#e0467c" stroke-width="2.6"/><rect x="64" y="72" width="14" height="6" rx="3" fill="' + skin + '"/>'; break;
      case 'berserker':
        s += '<path d="M35 36 Q50 29 65 36 L65 40 Q50 34 35 40Z" fill="#c8302a"/>';
        s += '<path d="M24 56 L12 44 L32 54Z M76 56 L88 44 L68 54Z" fill="#cfd4dc"/>';
        s += '<rect x="80" y="38" width="4" height="100" rx="2" fill="#6b4524"/><path d="M82 38 Q108 40 100 68 Q92 60 82 62Z" fill="#cfd4dc" stroke="#8a93a3" stroke-width="1.6"/><rect x="66" y="74" width="16" height="6" rx="3" fill="' + skin + '"/>'; break;
    }
    return s + '</svg>';
  };
})(window.AG);
