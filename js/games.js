/* দূরের খেলা (ক্লাসিক): লুডু, সাপ-লুডু, টিক-ট্যাক-টো, কানেক্ট ফোর, মেমোরি কার্ড।
   দুজনের ফোনে একই অবস্থা Firestore-এর games সংগ্রহে (g_ লুডু ইত্যাদি) থাকে। যার পালা সেই শুধু লেখে, তাই গোলমাল হয় না। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var E = AG.Engines, esc = AG.esc, bn = AG.bn;
  var rnd = function (n) { return Math.floor(Math.random() * n); };

  var GAMES = [
    { id: 'ludo', ico: '🎲', t: 'লুডু', sub: 'ক্লাসিক লুডু: ৪টা গুটি ঘরে তোলো', c1: '#ff9ec0', c2: '#ff4f86' },
    { id: 'snl', ico: '🐍', t: 'সাপ-লুডু', sub: 'সাপ ও মই: আগে ১০০-তে পৌঁছাও', c1: '#8fe6bf', c2: '#22b07a' },
    { id: 'ttt', ico: '❌', t: 'টিক-ট্যাক-টো', sub: 'ক্লাসিক X-O: তিনটা এক লাইনে', c1: '#c3b3ff', c2: '#7b61ff' },
    { id: 'c4', ico: '🔴', t: 'কানেক্ট ফোর', sub: 'ক্লাসিক: চারটা এক লাইনে করো', c1: '#92cdff', c2: '#3b82f6' },
    { id: 'ship', ico: '🚢', t: 'জাহাজ ডুবাও', sub: 'ব্যাটলশিপ: লুকানো জাহাজ ডুবাও', c1: '#7fb8ff', c2: '#2457c9' },
    { id: 'mem', ico: '🃏', t: 'মেমোরি কার্ড', sub: 'কার্ডের জোড়া মেলাও', c1: '#ffd98a', c2: '#ff9a3c' },
    { id: 'rps', ico: '✊', t: 'পাথর-কাগজ-কাঁচি', sub: 'পাথর-কাগজ-কাঁচি: আগে ৩ জেতো', c1: '#ffb199', c2: '#ff6b6b' },
    { id: 'mine', ico: '💣', t: 'মাইন-দ্বন্দ্ব', sub: 'মাইনসুইপার: মাইন এড়িয়ে ঘর খোলো', c1: '#ffb36b', c2: '#e0452f' },
    { id: 'dots', ico: '🔲', t: 'ডট-বক্স', sub: 'ডটস অ্যান্ড বক্সেস: ঘর দখল করো', c1: '#9be7c4', c2: '#17977a' },
    { id: 'nim', ico: '🥢', t: 'কাঠি-খেলা', sub: 'কাঠি তোলা: শেষটা যে তুলবে সে হারবে', c1: '#a8e6cf', c2: '#2bb5a0' },
    { id: 'know', ico: '💞', t: 'আমাকে কতটা চেনো', sub: 'প্রশ্ন-উত্তর: সঙ্গীকে কতটা চেনো', c1: '#f9a8d4', c2: '#c026d3' }
  ];
  var BYID = {}; GAMES.forEach(function (g) { BYID[g.id] = g; });

  /* ---------- ছোট শব্দ (বন্ধ করা যায়) ---------- */
  var ac;
  function tone(f, d, type, vol, at) {
    if (AG.store.get('ag-gsfx', 'on') === 'off') return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      var o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + (at || 0);
      o.type = type || 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.start(t0); o.stop(t0 + d + 0.03);
    } catch (e) {}
  }
  var sfx = {
    tap: function () { tone(520, 0.07, 'triangle', 0.05); },
    roll: function () { [0, 0.07, 0.14, 0.21, 0.28].forEach(function (a) { tone(300 + rnd(300), 0.05, 'square', 0.025, a); }); },
    step: function () { tone(740, 0.05, 'sine', 0.04); },
    cut: function () { tone(220, 0.18, 'sawtooth', 0.04); tone(160, 0.2, 'sawtooth', 0.04, 0.1); },
    up: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.12, 'sine', 0.05, i * 0.07); }); },
    down: function () { [700, 520, 380, 260].forEach(function (f, i) { tone(f, 0.14, 'sine', 0.05, i * 0.08); }); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.07, i * 0.1); }); },
    ping: function () { tone(880, 0.1, 'sine', 0.06); tone(1175, 0.14, 'sine', 0.06, 0.1); }
  };

  /* ---------- পাশা ---------- */
  var PIPS = { 1: [[5, 5]], 2: [[3, 3], [7, 7]], 3: [[3, 3], [5, 5], [7, 7]], 4: [[3, 3], [7, 3], [3, 7], [7, 7]], 5: [[3, 3], [7, 3], [5, 5], [3, 7], [7, 7]], 6: [[3, 2.8], [7, 2.8], [3, 5], [7, 5], [3, 7.2], [7, 7.2]] };
  function diceSvg(v) {
    var s = '<svg viewBox="0 0 10 10" class="dsvg"><defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffe3ee"/></linearGradient><radialGradient id="dp" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7aa5"/><stop offset="1" stop-color="#c2185b"/></radialGradient></defs>' +
      '<rect x=".5" y=".5" width="9" height="9" rx="2.2" fill="url(#dg)" stroke="#f3b6cb" stroke-width=".35"/><rect x="1" y="1" width="8" height="3.6" rx="1.8" fill="#fff" opacity=".65"/>';
    if (!v) s += '<text x="5" y="6.6" text-anchor="middle" font-size="5" font-weight="800" fill="#d81b60">?</text>';
    else PIPS[v].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".95" fill="url(#dp)"/>'; });
    return s + '</svg>';
  }

  var FACE = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  function cubeHtml(v) {
    var f = FACE[v] || FACE[1], ft = { 1: 'translateZ(40px)', 2: 'rotateY(90deg) translateZ(40px)', 3: 'rotateX(90deg) translateZ(40px)', 4: 'rotateX(-90deg) translateZ(40px)', 5: 'rotateY(-90deg) translateZ(40px)', 6: 'rotateY(180deg) translateZ(40px)' }, h = '', i;
    for (i = 1; i <= 6; i++) h += '<i class="fc" style="transform:' + ft[i] + '">' + diceSvg(i === 1 && !v ? 0 : i) + '</i>';
    return '<span class="cubew"><span class="cube" data-rx="' + f[0] + '" data-ry="' + f[1] + '" style="transform:rotateX(' + f[0] + 'deg) rotateY(' + f[1] + 'deg)">' + h + '</span></span>';
  }
  function pawn(g, sc) {
    return '<g class="pw" transform="scale(' + sc + ')"><ellipse cx="0" cy=".3" rx=".3" ry=".09" fill="rgba(0,0,0,.28)"/><ellipse cx="0" cy=".24" rx=".3" ry=".1" fill="url(#' + g + ')" stroke="#fff" stroke-width=".05"/>' +
      '<path class="bd" d="M-.24 .24 C-.24 .1 -.1 .03 -.09 -.1 L.09 -.1 C.1 .03 .24 .1 .24 .24 Z" fill="url(#' + g + ')" stroke="#fff" stroke-width=".05"/>' +
      '<ellipse cx="0" cy="-.1" rx=".15" ry=".045" fill="rgba(255,255,255,.6)"/><circle class="bd" r=".17" cy="-.24" fill="url(#' + g + ')" stroke="#fff" stroke-width=".05"/>' +
      '<ellipse cx="-.06" cy="-.31" rx=".06" ry=".04" fill="#fff" opacity=".85"/><ellipse cx="-.09" cy=".1" rx=".04" ry=".08" fill="#fff" opacity=".4"/></g>';
  }
  function hop(g) { var pw = g && g.querySelector('.pw'); if (!pw) return; pw.classList.remove('hop'); void pw.getBoundingClientRect(); pw.classList.add('hop'); }

  AG.createGames = function (ctx) {
    var S = ctx.S, real = ctx.me, me = real, root = ctx.root, PS = 'p2:' + real;
    /* এক ফোনে খেললে: দুজনেই এই ফোনে, খেলা শুধু এখানেই থাকে। যার পালা, 'me' তখন সে-ই */
    var local = function () { return !!(AG.Mode && AG.Mode.get() === 'same'); };
    var myNm = function () { return local() && me !== real ? (ctx.partnerName() || 'সঙ্গী') : ctx.myName(); };
    function lsave() { try { var o = {}; Object.keys(docs).forEach(function (k) { if (k.indexOf('gl_') === 0) o[k] = docs[k]; }); AG.store.set('ag-gl', JSON.stringify(o)); } catch (e) {} }
    var docs = {}, cur = null, rolling = false, seenRev = {}, scheduled = {}, lastCtl = '', lastHead = '', shown = {}, animTimers = [];
    var pid = function () { return local() ? (me === real ? PS : real) : ctx.partnerId(); };
    var pname = function () { return local() ? (me === real ? (ctx.partnerName() || 'সঙ্গী') : ctx.myName()) : ctx.partnerName(); };
    var nameOf = function (u) { return u === me ? 'তুমি' : pname(); };
    var docOf = function (id) { return docs[(local() ? 'gl_' : 'g_') + id] || null; };
    function syncMe() {
      if (!local()) { me = real; return; }
      var d = cur ? docOf(cur) : null;
      me = d && d.p && !d.over ? d.turn : (d && d.over && d.win ? d.win : real);
    }
    try { var lo = JSON.parse(AG.store.get('ag-gl', '{}')); Object.keys(lo).forEach(function (k) { docs[k] = lo[k]; }); } catch (e) {}

    function save(id, s) {
      if (local()) { docs['gl_' + id] = Object.assign({ id: 'gl_' + id }, s); lsave(); return; }
      docs['g_' + id] = Object.assign({ id: 'g_' + id }, s);
      var p = S.set('games', 'g_' + id, s); if (p && p.catch) p.catch(ctx.fail);
    }
    function players() { return local() ? [real, PS] : [me, pid()]; }
    function fresh(id, pl, st, sc) { var s = E[id].init(pl, st, sc); if (id === 'war') s.rl = pl.map(function (u) { var r = ctx.roleOf ? ctx.roleOf(u) : ''; return r === 'w' ? 'w' : 'h'; }); return s; }
    function viewState(id) {
      var d = docOf(id);
      if (d && d.p && d.p.indexOf(me) >= 0 && d.p.indexOf(pid()) >= 0) return { s: d, preview: false };
      return { s: fresh(id, players(), 0, [0, 0]), preview: true };
    }
    function startNew(id) {
      syncMe();
      var d = docOf(id), pl = d && d.p ? d.p : players(), st = d ? 1 - (d.s || 0) : 0;
      if (pl.indexOf(me) < 0 || pl.indexOf(pid()) < 0) { pl = players(); st = 0; d = null; }
      save(id, fresh(id, pl, st, d ? d.score : [0, 0]));
      sfx.tap();
    }
    function act(id, a) {
      syncMe();
      var d = docOf(id); if (!d) return;
      var ns = E[id].act(d, me, a); if (!ns) return;
      save(id, ns); noteChange(id, ns); render();
    }

    /* ---------- মেনু ---------- */
    function statusLine(id) {
      var d = docOf(id), p = pid();
      if (!d || !d.p) return 'খেলো ▶';
      var sc = bn(d.score[d.p.indexOf(me)] || 0) + '–' + bn(d.score[d.p.indexOf(p)] || 0);
      if (d.over) return d.draw ? 'ড্র · ' + sc : (d.win === me ? 'তুমি জিতেছ · ' : pname() + ' জিতেছে · ') + sc;
      return (d.turn === me ? 'তোমার পালা' : pname() + '-র পালা') + ' · ' + sc;
    }
    function waiting() { return '<div class="panel"><div class="empty"><h3>সঙ্গী এখনো যোগ দেননি</h3><p>সঙ্গী ঘরে যোগ দিলে এই খেলাগুলো একসাথে খেলা যাবে।</p></div></div>'; }
    var GIM = { ludo: 'game_ludo', snl: 'game_snl', ttt: 'game_ttt', c4: 'game_c4', mem: 'game_mem', rps: 'game_rps', nim: 'game_nim', war: 'game_war', know: 'game_know', ship: 'game_ship', mine: 'game_mine', dots: 'game_dots' };
    function uimg(n) { return window.AG_ICON && /^game_/.test(n) ? window.AG_ICON(n.slice(5)) : ((window.AG_UI && window.AG_UI[n + '.png']) || ('img/ui/' + n + '.png')); }
    function menu() {
      if (!pid()) return waiting();
      var md = AG.Mode.get(), h = AG.Mode.box() + '<p class="sec-sub">' + (md === 'same' ? 'একই ফোনে পালা করে খেলো। চাল দিয়ে ফোনটা সঙ্গীর হাতে দাও। যার পালা, পর্দায় তার নাম দেখাবে।' : md === 'far' ? 'আলাদা জায়গায় থেকেও একসাথে খেলা যায়। যার পালা, সে চাল দিলে অন্যজনের পর্দায় সঙ্গে সঙ্গে দেখা যায়। সাথে কল চালু রাখলে আরও জমবে। 📞' : 'দুজনের ফোনেই অ্যাপ খোলা থাকলে একসাথে খেলা যায়। যার পালা, সে চাল দিলে অন্যজনের পর্দায় সঙ্গে সঙ্গে দেখা যায়।') + '</p><div class="gmenu">';
      h += '<button class="gtile gtile-fight" type="button" data-fight="1" style="--c1:#4aa8ff;--c2:#ff4d7a"><span class="gico im"><img alt="" src="' + uimg('game_fight') + '"></span><b>রিয়াল ফাইট</b><small>সরাসরি মারামারি, একসাথে, দুই ফোনে</small><em>নতুন</em></button>';
      GAMES.forEach(function (g) {
        var d = docOf(g.id), mine = d && !d.over && d.turn === me;
        h += '<button class="gtile" type="button" data-open="' + g.id + '" style="--c1:' + g.c1 + ';--c2:' + g.c2 + '"><span class="gico' + (GIM[g.id] ? ' im' : '') + '">' + (GIM[g.id] ? '<img alt="" src="' + uimg(GIM[g.id]) + '">' : g.ico) + '</span><b>' + g.t + '</b><small>' + g.sub + '</small><em>' + esc(statusLine(g.id)) + '</em>' + (mine ? '<i class="dot"></i>' : '') + '</button>';
      });
      return h + '</div>';
    }

    /* ---------- খেলার ঢাকনা ---------- */
    function shell(id) {
      var g = BYID[id];
      root.innerHTML = '<div class="gview g-' + id + '" id="gView"><div class="ghead" id="gHead"></div><div class="gstatus" id="gStatus"></div><div class="gboard" id="gBoard"></div><div class="gctl" id="gCtl"></div>' +
        '<div class="gfoot"><button class="chip" type="button" data-gact="back">← তালিকা</button><button class="chip" type="button" data-gact="restart">🔄 নতুন করে</button><button class="chip" type="button" data-gact="mute" id="gMute"></button></div></div>';
      root.dataset.game = id; lastCtl = ''; lastHead = ''; shown = {};
      UI[id].build(document.getElementById('gBoard'));
      paintMute();
      window.scrollTo(0, 0);
    }
    function paintMute() { var m = document.getElementById('gMute'); if (m) m.textContent = AG.store.get('ag-gsfx', 'on') === 'off' ? '🔇 শব্দ বন্ধ' : '🔊 শব্দ'; }
    function head(st) {
      var s = st.s, p = s.p, h = '<div class="gh">';
      [0, 1].forEach(function (i) {
        var u = p[i], on = !s.over && s.turn === u && !st.preview, nm = local() ? (u === real ? ctx.myName() : (ctx.partnerName() || 'সঙ্গী')) : nameOf(u);
        h += '<div class="gp ' + (i ? 'pB' : 'pA') + (on ? ' on' : '') + '"><span class="av">' + esc(AG.initial(u === me ? myNm() : pname())) + '</span><span class="nm"><b>' + esc(nm) + '</b><small>' + (on ? (u === me ? 'তোমার পালা' : 'ভাবছে…') : (s.over && s.win === u ? '🏆 জয়ী' : '&nbsp;')) + '</small></span><i class="gsc">' + bn(s.score[i] || 0) + '</i></div>';
        if (!i) h += '<div class="gvs">VS</div>';
      });
      return h + '</div>';
    }
    function ctlButtons(st) {
      var s = st.s, id = cur;
      if (st.preview) return '<button class="btn gbig" type="button" data-gact="start">খেলা শুরু করো</button>';
      if (s.over) {
        var t = s.draw ? '🤝 ড্র হয়েছে' : (s.win === me ? '🏆 তুমি জিতেছ!' : '🎉 ' + esc(pname()) + ' জিতেছে');
        return '<div class="gwin ' + (s.win === me ? 'me' : '') + '">' + t + '</div><button class="btn gbig" type="button" data-gact="start">আবার খেলো</button>';
      }
      return '';
    }
    function render() {
      syncMe();
      if (!cur) { root.dataset.game = ''; var f = document.activeElement; root.innerHTML = menu(); return; }
      if (!pid()) { root.dataset.game = ''; root.innerHTML = waiting(); return; }
      if (root.dataset.game !== cur || !document.getElementById('gView')) shell(cur);
      var st = viewState(cur), s = st.s;
      var hh = head(st); if (hh !== lastHead) { document.getElementById('gHead').innerHTML = hh; lastHead = hh; }
      var stat = UI[cur].status(st); if (local() && !st.preview && !s.over) stat = '📱 ফোন এখন ' + esc(myNm()) + '-এর হাতে · ' + stat; document.getElementById('gStatus').innerHTML = stat;
      UI[cur].update(st);
      var cc = UI[cur].ctl(st) + ctlButtons(st); if (cc !== lastCtl) { document.getElementById('gCtl').innerHTML = cc; lastCtl = cc; }
      document.getElementById('gView').classList.toggle('over', !!(s.over && !st.preview));
      document.getElementById('gView').classList.toggle('myturn', !st.preview && !s.over && s.turn === me);
    }

    /* ---------- নতুন চাল এলে ---------- */
    function noteChange(id, s) {
      var key = id, prev = seenRev[key] || 0;
      if (s.rev === prev) return;
      seenRev[key] = s.rev;
      if (prev === 0) return;
      if (s.over && ctx.reward && !local()) { try { if (s.win === me) ctx.reward('win', 'g:' + id + ':' + s.rev); else if (s.draw) ctx.reward('draw', 'g:' + id + ':' + s.rev); } catch (e) {} }
      if (s.over) { if (s.win === me) { sfx.win(); AG.burst && AG.burst(['🎉', '💗', '✨', '🏆']); setTimeout(function () { AG.burst && AG.burst(['🎊', '⭐', '💎']); }, 500); } else if (!s.draw) sfx.down(); }
      else if (s.turn === me && s.last && s.last.by !== me) { sfx.ping(); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} }
    }
    function process() {
      GAMES.forEach(function (g) {
        var s = docOf(g.id); if (!s || s.over || !s.p) return;
        var key = g.id + ':' + s.rev; if (scheduled[key]) return;
        var holder = s.turn, a = E[g.id].auto(s, holder);
        if (a) {
          scheduled[key] = true;
          var wait = (a.wait || 800) + ((holder === me || local() || (ctx.demo && holder === pid())) ? 0 : 5000), act0 = { a: a.a };
          setTimeout(function () {
            var d = docOf(g.id); if (!d || d.rev !== s.rev || d.over) return;
            var ns = E[g.id].act(d, holder, act0); if (ns) { save(g.id, ns); noteChange(g.id, ns); render(); }
          }, wait);
          return;
        }
        if (ctx.demo && !local() && holder === pid()) {
          scheduled[key] = true;
          var ba = E[g.id].bot(s, holder);
          setTimeout(function () {
            var d = docOf(g.id); if (!d || d.rev !== s.rev || d.over) return;
            var ns = E[g.id].act(d, holder, ba); if (ns) { save(g.id, ns); noteChange(g.id, ns); render(); }
          }, 1100 + rnd(900));
        }
      });
    }

    /* =====================================================================
       প্রতিটা খেলার পর্দা: build একবার, update প্রতিবার
       ===================================================================== */
    var UI = {};
    UI.war = AG.War.ui({ get me() { return me; }, esc: esc, bn: bn, tone: tone, pname: pname, toast: ctx.toast, act: function (a) { act('war', a); } });

    /* ---------- টিক-ট্যাক-টো ---------- */
    function markSvg(p) {
      if (p === 0) return '<svg viewBox="0 0 40 40" class="mk mkA"><path class="sh" d="M10 10L30 30M30 10L10 30"/><path class="m1" d="M10 10L30 30"/><path class="m2" d="M30 10L10 30"/></svg>';
      return '<svg viewBox="0 0 40 40" class="mk mkB"><circle class="sh" cx="20" cy="20" r="11"/><circle class="m1" cx="20" cy="20" r="11"/></svg>';
    }
    UI.ttt = {
      build: function (el) { var h = '<div class="ttt">'; for (var i = 0; i < 9; i++) h += '<button type="button" class="tc" data-cell="' + i + '"></button>'; el.innerHTML = h + '</div>'; },
      status: function (st) { var s = st.s; if (st.preview) return 'দুজনে পালা করে ✕ আর ○ বসাও'; if (s.over) return s.draw ? 'সবগুলো ঘর ভরে গেছে' : (s.win === me ? 'তিনটা এক লাইনে, দারুণ!' : 'এবার ' + esc(pname()) + ' এগিয়ে'); return s.turn === me ? 'তোমার পালা, একটা ঘর বেছে নাও' : esc(pname()) + ' ভাবছে…'; },
      update: function (st) {
        var s = st.s, cells = document.querySelectorAll('#gBoard .tc'), can = !st.preview && !s.over && s.turn === me;
        for (var i = 0; i < 9; i++) {
          var c = cells[i], v = s.b[i], key = 'c' + i;
          if (shown[key] !== v) { c.innerHTML = v >= 0 ? markSvg(v) : ''; shown[key] = v; if (v >= 0 && s.last === i) { c.classList.add('pop'); sfx.step(); } }
          c.classList.toggle('win', !!(s.line && s.line.indexOf(i) >= 0));
          c.disabled = !(can && v < 0);
          if (v < 0) c.classList.remove('pop');
        }
        document.getElementById('gBoard').classList.toggle('dim', !can && !s.over);
      },
      ctl: function () { return ''; },
      click: function (e) { var c = e.target.closest('[data-cell]'); if (c) { act('ttt', { a: 'put', i: +c.dataset.cell }); return true; } }
    };

    /* ---------- কানেক্ট ফোর ---------- */
    UI.c4 = {
      build: function (el) {
        var R = E.c4.rows, C = E.c4.cols, h = '<div class="c4" id="c4"><div class="c4in"><div class="c4d" id="c4d"></div><div class="c4f"></div><div class="c4c">';
        for (var c = 0; c < C; c++) h += '<button type="button" class="c4b" data-col="' + c + '" aria-label="কলাম ' + (c + 1) + '"></button>';
        el.innerHTML = h + '</div></div></div>';
      },
      status: function (st) { var s = st.s; if (st.preview) return 'ওপর থেকে গুটি ফেলো, চারটা এক লাইনে করো'; if (s.over) return s.draw ? 'বোর্ড ভরে গেছে' : (s.win === me ? 'চার মিলে গেছে, দারুণ!' : esc(pname()) + ' চার মিলিয়েছে'); return s.turn === me ? 'তোমার পালা, একটা কলাম বেছে নাও' : esc(pname()) + ' ভাবছে…'; },
      update: function (st) {
        var s = st.s, C = E.c4.cols, d = document.getElementById('c4d'), can = !st.preview && !s.over && s.turn === me;
        for (var i = 0; i < s.b.length; i++) {
          var v = s.b[i], key = 'd' + i, el = document.getElementById('dc' + i);
          if (v >= 0 && !el) {
            var r = Math.floor(i / C), c = i % C, n = document.createElement('div');
            n.id = 'dc' + i; n.className = 'disc ' + (v ? 'dB' : 'dA') + (s.last === i && !st.preview ? ' drop' : '');
            n.style.cssText = 'left:' + (c * 100 / C) + '%;top:' + (r * 100 / E.c4.rows) + '%;--r:' + r;
            d.appendChild(n); if (s.last === i) sfx.step();
          } else if (v < 0 && el) el.parentNode.removeChild(el);
          if (el) el.classList.toggle('win', !!(s.line && s.line.indexOf(i) >= 0));
        }
        if (s.line) s.line.forEach(function (i) { var e2 = document.getElementById('dc' + i); if (e2) e2.classList.add('win'); });
        var bs = document.querySelectorAll('#gBoard .c4b');
        for (var c2 = 0; c2 < bs.length; c2++) bs[c2].disabled = !(can && s.b[c2] < 0);
        document.getElementById('c4').classList.toggle('can', can);
      },
      ctl: function () { return ''; },
      click: function (e) { var c = e.target.closest('[data-col]'); if (c) { act('c4', { a: 'drop', c: +c.dataset.col }); return true; } }
    };

    /* ---------- মেমোরি ---------- */
    UI.mem = {
      build: function (el) {
        var h = '<div class="mem">';
        for (var i = 0; i < 16; i++) h += '<button type="button" class="mc" data-card="' + i + '"><span class="mi"><span class="mb"><i>💗</i></span><span class="mf"></span></span></button>';
        el.innerHTML = h + '</div>';
      },
      status: function (st) { var s = st.s; if (st.preview) return 'কার্ড উল্টে জোড়া খোঁজো'; if (s.over) return s.draw ? 'দুজনেরই সমান জোড়া' : (s.win === me ? 'তুমি বেশি জোড়া মিলিয়েছ!' : esc(pname()) + ' বেশি জোড়া মিলিয়েছে'); return s.turn === me ? (s.open.length === 1 ? 'আরেকটা কার্ড খোলো' : 'তোমার পালা, একটা কার্ড খোলো') : esc(pname()) + ' খুঁজছে…'; },
      update: function (st) {
        var s = st.s, cards = document.querySelectorAll('#gBoard .mc'), can = !st.preview && !s.over && s.turn === me && s.open.length < 2;
        for (var i = 0; i < 16; i++) {
          var c = cards[i], face = st.preview ? '' : s.deck[i], isOpen = !st.preview && (s.open.indexOf(i) >= 0 || s.own[i] >= 0);
          var f = c.querySelector('.mf'); if (f.textContent !== face) f.textContent = face;
          c.classList.toggle('flip', isOpen);
          c.classList.toggle('mA', !st.preview && s.own[i] === 0); c.classList.toggle('mB', !st.preview && s.own[i] === 1);
          c.disabled = !(can && !isOpen);
        }
        if (!st.preview && s.open.length === 2 && shown.memRev !== s.rev) { shown.memRev = s.rev; if (s.deck[s.open[0]] === s.deck[s.open[1]]) sfx.up(); }
      },
      ctl: function (st) { var s = st.s; return st.preview ? '' : '<div class="mscore"><span class="pA">' + bn(s.pairs[0]) + ' জোড়া</span><span class="pB">' + bn(s.pairs[1]) + ' জোড়া</span></div>'; },
      click: function (e) { var c = e.target.closest('[data-card]'); if (c) { sfx.tap(); act('mem', { a: 'flip', i: +c.dataset.card }); return true; } }
    };

    /* ---------- পাশা-ভিত্তিক খেলার সাধারণ অংশ ---------- */
    function rollNow(id) {
      var d = docOf(id); if (!d || rolling) return;
      var ph = d.ph || 'roll'; if (d.over || d.turn !== me || ph !== 'roll') return;
      rolling = true; sfx.roll();
      var v = 1 + rnd(6), n = 0, el = document.getElementById('gDice');
      if (el) el.classList.add('rolling');
      var cb = el && el.querySelector('.cube'), tg = FACE[v]; if (cb) { cb.style.transition = 'transform .68s cubic-bezier(.2,.75,.3,1)'; cb.style.transform = 'rotateX(' + (tg[0] + 720) + 'deg) rotateY(' + (tg[1] + 1080) + 'deg) rotateZ(360deg)'; }
      var iv = setInterval(function () { n++; if (n >= 8) { clearInterval(iv); rolling = false; lastCtl = ''; act(id, { a: 'roll', d: v }); } }, 85);
    }
    function diceCtl(st, id) {
      var s = st.s; if (st.preview) return '';
      var ph = s.ph || 'roll', mine = !s.over && s.turn === me, v = id === 'ludo' ? (s.d || (s.last && s.last.d) || 0) : (s.last ? s.last.d : 0);
      var can = mine && ph === 'roll';
      var who = s.last && s.last.by ? (s.last.by === me ? 'তুমি' : esc(pname())) + ' ফেলেছে' : '';
      return '<div class="dwrap"><button type="button" class="dice ' + (can ? 'can' : '') + '" id="gDice" data-gact="roll" ' + (can ? '' : 'disabled') + ' aria-label="পাশা ফেলো">' + cubeHtml(v) + '</button><div class="dtx">' + (can ? '<b>পাশা ফেলো</b><small>ছুঁলেই গড়াবে</small>' : '<b>' + (v ? bn(v) : '–') + '</b><small>' + who + '</small>') + '</div></div>';
    }

    /* ---------- সাপ-লুডু ---------- */
    function snlXY(n) { var r = Math.floor((n - 1) / 10), c = (r % 2 === 0) ? (n - 1) % 10 : 9 - (n - 1) % 10; return [c + 0.5, 9 - r + 0.5]; }
    function snakePath(a, b, seed) {
      var p0 = snlXY(a), p1 = snlXY(b), dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L, pts = [], N = 36, amp = 0.38, waves = Math.max(2, Math.round(L / 1.9));
      for (var i = 0; i <= N; i++) { var t = i / N, off = Math.sin(t * Math.PI * waves + seed) * amp * (0.55 + 0.45 * Math.sin(t * Math.PI)); pts.push([p0[0] + dx * t + nx * off, p0[1] + dy * t + ny * off]); }
      return pts;
    }
    function snlBoard() {
      var h = '<svg viewBox="0 0 10 10.9" class="snl-svg" id="snlSvg"><defs>' +
        '<linearGradient id="sA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#ffe9a8"/></linearGradient>' +
        '<linearGradient id="sB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e5f7ff"/><stop offset="1" stop-color="#bfe6ff"/></linearGradient>' +
        '<linearGradient id="sC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe4ee"/><stop offset="1" stop-color="#ffc4d9"/></linearGradient>' +
        '<linearGradient id="sD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6ffef"/><stop offset="1" stop-color="#b9f0cf"/></linearGradient>' +
        '<radialGradient id="pA" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd1e1"/><stop offset=".55" stop-color="#ff3d7f"/><stop offset="1" stop-color="#a80f45"/></radialGradient>' +
        '<radialGradient id="pB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d6ecff"/><stop offset=".55" stop-color="#2f7bff"/><stop offset="1" stop-color="#0f3a9e"/></radialGradient></defs>' +
        '<rect x="-.05" y="-.05" width="10.1" height="11" rx=".5" fill="#fff"/><rect x=".1" y="10.1" width="3.2" height=".7" rx=".35" fill="#ffe4ee"/><text x="1.7" y="10.58" font-size=".34" font-weight="800" fill="#d81b60" text-anchor="middle">শুরু</text>';
      var fills = ['sA', 'sB'];
      var lk0 = E.snl.ladders, sk0 = E.snl.snakes;
      for (var n = 1; n <= 100; n++) {
        var xy = snlXY(n), x = xy[0] - 0.5, y = xy[1] - 0.5, f = fills[(Math.floor((n - 1) / 10) + ((n - 1) % 10)) % 2];
        h += '<rect x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width=".94" height=".94" rx=".16" fill="url(#' + f + ')" stroke="#fff" stroke-width=".04"/>';
        if (lk0[n]) h += '<rect x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width=".94" height=".94" rx=".16" fill="#2fb36b" opacity=".32"/><text x="' + (x + 0.5) + '" y="' + (y + 0.9) + '" font-size=".26" font-weight="800" fill="#17803f" text-anchor="middle">↑' + bn(lk0[n]) + '</text>';
        if (sk0[n]) h += '<rect x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width=".94" height=".94" rx=".16" fill="#e53935" opacity=".30"/><text x="' + (x + 0.5) + '" y="' + (y + 0.9) + '" font-size=".26" font-weight="800" fill="#b3201c" text-anchor="middle">↓' + bn(sk0[n]) + '</text>';
        if (n === 100) h += '<rect x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width=".94" height=".94" rx=".16" fill="#ffc400" opacity=".7"/><text x="' + (x + 0.5) + '" y="' + (y + 0.78) + '" font-size=".5" text-anchor="middle">🏁</text>';
        h += '<text x="' + (x + 0.07) + '" y="' + (y + 0.3) + '" font-size=".3" font-weight="800" fill="#4a2f3e">' + bn(n) + '</text>';
      }
      var lad = E.snl.ladders, k;
      for (k in lad) {
        var a = snlXY(+k), b = snlXY(lad[k]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L * 0.14, ny = dx / L * 0.14;
        h += '<g class="lad"><line x1="' + (a[0] + nx) + '" y1="' + (a[1] + ny) + '" x2="' + (b[0] + nx) + '" y2="' + (b[1] + ny) + '" stroke="#7a4a1d" stroke-width=".09" stroke-linecap="round"/><line x1="' + (a[0] - nx) + '" y1="' + (a[1] - ny) + '" x2="' + (b[0] - nx) + '" y2="' + (b[1] - ny) + '" stroke="#7a4a1d" stroke-width=".09" stroke-linecap="round"/>' +
          '<line x1="' + (a[0] + nx) + '" y1="' + (a[1] + ny) + '" x2="' + (b[0] + nx) + '" y2="' + (b[1] + ny) + '" stroke="#e0a458" stroke-width=".045" stroke-linecap="round"/><line x1="' + (a[0] - nx) + '" y1="' + (a[1] - ny) + '" x2="' + (b[0] - nx) + '" y2="' + (b[1] - ny) + '" stroke="#e0a458" stroke-width=".045" stroke-linecap="round"/>';
        var steps = Math.max(2, Math.round(L / 0.42));
        for (var i = 1; i < steps; i++) { var t = i / steps, cx = a[0] + dx * t, cy = a[1] + dy * t; h += '<line x1="' + (cx + nx) + '" y1="' + (cy + ny) + '" x2="' + (cx - nx) + '" y2="' + (cy - ny) + '" stroke="#b9772f" stroke-width=".07" stroke-linecap="round"/>'; }
        h += '</g>';
      }
      var cols = [['#2fb36b', '#9af0bf'], ['#8e5bd6', '#d8c0ff'], ['#f08a24', '#ffd29a'], ['#e0457b', '#ffc0d6'], ['#1fa3b8', '#a6eef7'], ['#7a9a1c', '#d9ee9a'], ['#c0392b', '#ffb8ae'], ['#3b7bd6', '#bcd8ff']], si = 0, sn = E.snl.snakes;
      for (k in sn) {
        var pts = snakePath(+k, sn[k], si * 1.7), col = cols[si % cols.length], d = 'M' + pts.map(function (q) { return q[0].toFixed(3) + ' ' + q[1].toFixed(3); }).join(' L'), hd = pts[0], nx2 = pts[1];
        var ang = Math.atan2(nx2[1] - hd[1], nx2[0] - hd[0]) * 180 / Math.PI;
        h += '<g class="snk"><path d="' + d + '" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".24" stroke-linecap="round" stroke-linejoin="round" transform="translate(.03 .05)"/><path d="' + d + '" fill="none" stroke="' + col[0] + '" stroke-width=".21" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + col[1] + '" stroke-width=".07" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 .2" opacity=".9"/>' +
          '<g transform="translate(' + hd[0].toFixed(3) + ' ' + hd[1].toFixed(3) + ') rotate(' + (ang + 180).toFixed(1) + ')"><ellipse rx=".23" ry=".19" fill="' + col[0] + '"/><circle cx="-.07" cy="-.09" r=".055" fill="#fff"/><circle cx="-.07" cy=".09" r=".055" fill="#fff"/><circle cx="-.08" cy="-.09" r=".025" fill="#222"/><circle cx="-.08" cy=".09" r=".025" fill="#222"/><path d="M-.2 0 L-.36 0 M-.36 0 L-.43 -.05 M-.36 0 L-.43 .05" stroke="#e11d48" stroke-width=".03" fill="none" stroke-linecap="round"/></g></g>';
        si++;
      }
      h += '<g id="snlTok">';
      [0, 1].forEach(function (p) { h += '<g class="ptk" id="ptk' + p + '">' + pawn('p' + (p ? 'B' : 'A'), 1.3) + '</g>'; });
      return h + '</g></svg>';
    }
    function snlPlace(pi, n, both, immediate) {
      var g = document.getElementById('ptk' + pi); if (!g) return;
      var xy = n < 1 ? [-0.1 + pi * 0.0, 10.55] : snlXY(n), ox = 0, oy = 0;
      if (n < 1) xy = [0.6 + pi * 0.9 + 0.0, 10.45];
      else if (both) { ox = pi ? 0.2 : -0.2; oy = 0; }
      g.style.transition = immediate ? 'none' : ''; if (!immediate) hop(g);
      g.style.transform = 'translate(' + (xy[0] + ox) + 'px,' + (xy[1] + oy) + 'px)';
    }
    UI.snl = {
      build: function (el) { el.innerHTML = snlBoard(); shown.snl = [-1, -1]; },
      status: function (st) {
        var s = st.s; if (st.preview) return 'পাশা ফেলে ১০০-তে সবার আগে পৌঁছাও';
        if (s.over) return s.win === me ? 'তুমি আগে পৌঁছে গেছ!' : esc(pname()) + ' আগে পৌঁছে গেছে';
        var L = s.last, msg = '';
        if (L) { var who = L.by === me ? 'তুমি' : esc(pname()); msg = who + ' ' + bn(L.d) + ' ফেলে ' + (L.kind === 'ladder' ? '🪜 মই বেয়ে উঠেছে' : L.kind === 'snake' ? '🐍 সাপে নেমেছে' : L.kind === 'stay' ? 'এগোতে পারেনি' : bn(L.to) + '-এ গেছে') + '. '; }
        return msg + (s.turn === me ? (L && L.d === 6 && L.by === me ? 'ছক্কা! আবার ফেলো' : 'তোমার পালা') : esc(pname()) + '-র পালা');
      },
      update: function (st) {
        var s = st.s, p = s.pos, both = p[0] === p[1] && p[0] > 0, L = s.last;
        [0, 1].forEach(function (i) {
          var target = p[i], prev = shown.snl[i];
          if (prev === -1) { snlPlace(i, target, both, true); shown.snl[i] = target; return; }
          if (prev === target) { snlPlace(i, target, both, true); return; }
          shown.snl[i] = target;
          animTimers.forEach(clearTimeout); animTimers = [];
          if (L && (L.kind === 'ladder' || L.kind === 'snake') && L.to === target) {
            snlPlace(i, L.via, false); sfx.step();
            animTimers.push(setTimeout(function () { snlPlace(i, target, both); L.kind === 'ladder' ? sfx.up() : sfx.down(); }, 650));
          } else { snlPlace(i, target, both); sfx.step(); }
        });
      },
      ctl: function (st) { return diceCtl(st, 'snl'); }
    };

    /* ---------- লুডু ---------- */
    var TRACK = (function () {
      var t = [], i;
      for (i = 0; i <= 5; i++) t.push([i, 6]);
      for (i = 5; i >= 0; i--) t.push([6, i]);
      t.push([7, 0], [8, 0]);
      for (i = 1; i <= 5; i++) t.push([8, i]);
      for (i = 9; i <= 14; i++) t.push([i, 6]);
      t.push([14, 7], [14, 8]);
      for (i = 13; i >= 9; i--) t.push([i, 8]);
      for (i = 9; i <= 14; i++) t.push([8, i]);
      t.push([7, 14], [6, 14]);
      for (i = 13; i >= 9; i--) t.push([6, i]);
      for (i = 5; i >= 0; i--) t.push([i, 8]);
      t.push([0, 7]);
      return t;
    })();
    var YARD = [[[2, 2], [4, 2], [2, 4], [4, 4]], [[11, 11], [13, 11], [11, 13], [13, 13]]];
    function ludoXY(pi, t, pos) {
      if (pos === -1) return YARD[pi][t];
      if (pos <= 50) { var c = TRACK[(E.ludo.off[pi] + pos) % 52]; return [c[0] + 0.5, c[1] + 0.5]; }
      if (pos <= 55) { var k = pos - 51; return pi === 0 ? [1 + k + 0.5, 7.5] : [13 - k + 0.5, 7.5]; }
      return pi === 0 ? [6.75, 6.95 + t * 0.37] : [8.25, 6.95 + t * 0.37];
    }
    function star(cx, cy, r, fill, op) {
      var pts = [], i; for (i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; pts.push((cx + rr * Math.cos(a)).toFixed(3) + ',' + (cy + rr * Math.sin(a)).toFixed(3)); }
      return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" opacity="' + (op || 1) + '"/>';
    }
    function ludoBoard() {
      var h = '<svg viewBox="0 0 15 15" class="ludo-svg" id="ludoSvg"><defs>' +
        '<linearGradient id="lA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3cc"/><stop offset="1" stop-color="#ff5a8f"/></linearGradient>' +
        '<linearGradient id="lB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a7d4ff"/><stop offset="1" stop-color="#3c8cff"/></linearGradient>' +
        '<linearGradient id="lC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b7f0d3"/><stop offset="1" stop-color="#43c98e"/></linearGradient>' +
        '<linearGradient id="lD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset="1" stop-color="#ffb938"/></linearGradient>' +
        '<linearGradient id="lW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#fdeaf2"/></linearGradient>' +
        '<linearGradient id="lG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6e0e4"/><stop offset="1" stop-color="#cfc7cd"/></linearGradient>' +
        '<radialGradient id="tA" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffe1ec"/><stop offset=".5" stop-color="#ff3d7f"/><stop offset="1" stop-color="#a30f43"/></radialGradient>' +
        '<radialGradient id="tB" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#def0ff"/><stop offset=".5" stop-color="#2f7bff"/><stop offset="1" stop-color="#0e378f"/></radialGradient>' +
        '</defs><rect x="0" y="0" width="15" height="15" rx=".7" fill="#fff4f8"/>';
      var quad = [[0, 0, 'lA'], [9, 0, 'lG'], [0, 9, 'lG'], [9, 9, 'lB']];
      quad.forEach(function (q) {
        h += '<rect x="' + q[0] + '" y="' + q[1] + '" width="6" height="6" rx=".6" fill="url(#' + q[2] + ')" stroke="' + (q[2] === 'lA' ? '#c2185b' : q[2] === 'lB' ? '#1553b8' : '#a99fa6') + '" stroke-width=".1"/><rect x="' + (q[0] + 0.85) + '" y="' + (q[1] + 0.85) + '" width="4.3" height="4.3" rx=".7" fill="#fff" opacity=".95"/>';
      });
      var dec = [[12, 3], [3, 12]];
      dec.forEach(function (d) { h += '<path d="M' + d[0] + ' ' + (d[1] + 0.9) + ' C' + (d[0] - 1.6) + ' ' + (d[1] - 0.2) + ' ' + (d[0] - 0.9) + ' ' + (d[1] - 1.5) + ' ' + d[0] + ' ' + (d[1] - 0.5) + ' C' + (d[0] + 0.9) + ' ' + (d[1] - 1.5) + ' ' + (d[0] + 1.6) + ' ' + (d[1] - 0.2) + ' ' + d[0] + ' ' + (d[1] + 0.9) + 'Z" fill="#ff9ec0" opacity=".55"/>'; });
      YARD.forEach(function (arr, pi) { arr.forEach(function (s) { h += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r=".5" fill="' + (pi ? '#cfe5ff' : '#ffd0e0') + '" stroke="' + (pi ? '#8bbcff' : '#ff9cbc') + '" stroke-width=".08"/>'; }); });
      var starts = { 1: 'lA', 27: 'lB' };
      TRACK.forEach(function (c, i) {
        var f = starts[i] ? 'url(#' + starts[i] + ')' : 'url(#lW)';
        h += '<rect x="' + (c[0] + 0.05) + '" y="' + (c[1] + 0.05) + '" width=".9" height=".9" rx=".2" fill="' + f + '" stroke="#c79bb0" stroke-width=".07"/>';
        if (E.ludo.safe[i]) h += star(c[0] + 0.5, c[1] + 0.5, 0.3, starts[i] ? '#fff' : '#f59e0b', 1);
      });
      for (var k = 1; k <= 5; k++) {
        h += '<rect x="' + (k + 0.05) + '" y="7.05" width=".9" height=".9" rx=".2" fill="#ff5a8f" stroke="#c2185b" stroke-width=".05"/><rect x="' + (14 - k + 0.05) + '" y="7.05" width=".9" height=".9" rx=".2" fill="#4b8dff" stroke="#1553b8" stroke-width=".05"/>';
        h += '<rect x="7.05" y="' + (k + 0.05) + '" width=".9" height=".9" rx=".2" fill="#fff" stroke="#c79bb0" stroke-width=".07"/><rect x="7.05" y="' + (14 - k + 0.05) + '" width=".9" height=".9" rx=".2" fill="#fff" stroke="#c79bb0" stroke-width=".07"/>';
      }
      h += '<polygon points="6,6 7.5,7.5 6,9" fill="url(#lA)"/><polygon points="9,6 7.5,7.5 9,9" fill="url(#lB)"/><polygon points="6,6 9,6 7.5,7.5" fill="url(#lG)"/><polygon points="6,9 9,9 7.5,7.5" fill="url(#lG)"/>' +
        '<path d="M7.5 8.05 C6.75 7.55 6.9 6.95 7.25 6.95 C7.4 6.95 7.5 7.05 7.5 7.15 C7.5 7.05 7.6 6.95 7.75 6.95 C8.1 6.95 8.25 7.55 7.5 8.05Z" fill="#fff" opacity=".95"/>' +
        '<rect x="6" y="6" width="3" height="3" fill="none" stroke="#fff" stroke-width=".06"/>';
      h += '<g id="ludoDst"></g><g id="ludoTok">';
      [0, 1].forEach(function (pi) { for (var t = 0; t < 4; t++) h += '<g class="tk" id="tk' + pi + '_' + t + '" data-t="' + t + '" data-p="' + pi + '"><circle class="ring" r=".5" fill="none" stroke="#ffd23f" stroke-width=".11"/>' + pawn('t' + (pi ? 'B' : 'A'), 1.45) + '</g>'; });
      return h + '</g></svg>';
    }
    UI.ludo = {
      build: function (el) { el.innerHTML = ludoBoard(); shown.lp = null; },
      status: function (st) {
        var s = st.s; if (st.preview) return '৬ উঠলে গুটি বের হয়। ৪টা গুটি আগে ঘরে তোলো';
        if (s.over) return s.win === me ? 'চারটা গুটিই ঘরে! তুমি জিতেছ' : esc(pname()) + '-র চারটা গুটি ঘরে পৌঁছে গেছে';
        var who = s.turn === me;
        if (s.note) return (who ? '' : esc(pname()) + ': ') + s.note;
        if (s.ph === 'move') return who ? (bn(s.d) + ' উঠেছে, একটা গুটি বেছে নাও') : esc(pname()) + ' ' + bn(s.d) + ' ফেলেছে, গুটি বাছছে…';
        if (s.ph === 'pass') return 'কোনো গুটি চলার মতো নেই';
        return who ? 'তোমার পালা, পাশা ফেলো' : esc(pname()) + '-র পালা';
      },
      update: function (st) {
        var s = st.s, pos = {}, cnt = {}, me_i = s.p.indexOf(me), can = !st.preview && !s.over && s.turn === me && s.ph === 'move';
        var items = [];
        [0, 1].forEach(function (pi) { for (var t = 0; t < 4; t++) { var p = s.tok[pi * 4 + t], xy = ludoXY(pi, t, p), key = xy[0].toFixed(1) + ',' + xy[1].toFixed(1); items.push({ pi: pi, t: t, p: p, xy: xy, key: key }); cnt[key] = (cnt[key] || 0) + 1; } });
        var seen = {};
        var prevPos = shown.lp || {};
        items.forEach(function (it) {
          var g = document.getElementById('tk' + it.pi + '_' + it.t), n = cnt[it.key], k = (seen[it.key] = (seen[it.key] || 0) + 1) - 1, ox = 0, oy = 0, sc = 1;
          var inYard = it.p === -1;
          if (n > 1 && !inYard) { var ang = (k / n) * Math.PI * 2 - Math.PI / 2; ox = Math.cos(ang) * 0.2; oy = Math.sin(ang) * 0.2; sc = 0.74; }
          if (it.p === 56) sc = 0.5;
          var id = it.pi + '_' + it.t;
          if (prevPos[id] !== undefined && prevPos[id] !== it.p) { g.parentNode.appendChild(g); hop(g); if (s.last && s.last.cap && it.p === -1) sfx.cut(); else sfx.step(); }
          g.style.transform = 'translate(' + (it.xy[0] + ox) + 'px,' + (it.xy[1] + oy) + 'px) scale(' + sc + ')';
          var legal = can && it.pi === me_i && s.lg.indexOf(it.t) >= 0;
          g.classList.toggle('can', legal);
          prevPos[id] = it.p;
        });
        shown.lp = prevPos;
        var dg = document.getElementById('ludoDst');
        if (dg) { var dh = ''; if (can) s.lg.forEach(function (t) { var p0 = s.tok[me_i * 4 + t], np = p0 === -1 ? 0 : p0 + s.d, xy = ludoXY(me_i, t, np); dh += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r=".42" fill="' + (me_i ? '#4b8dff' : '#ff5a8f') + '" fill-opacity=".28" stroke="' + (me_i ? '#1553b8' : '#c2185b') + '" stroke-width=".1" stroke-dasharray=".22 .16" class="dst"/>'; }); dg.innerHTML = dh; }
      },
      ctl: function (st) { return diceCtl(st, 'ludo'); },
      click: function (e) {
        var g = e.target.closest('.tk.can'); if (g) { act('ludo', { a: 'move', t: +g.dataset.t }); return true; }
      }
    };


    /* ---------- পাথর-কাগজ-কাঁচি ---------- */
    var RP = [['✊', 'পাথর'], ['✋', 'কাগজ'], ['✌️', 'কাঁচি']];
    UI.rps = {
      build: function (el) {
        el.innerHTML = '<div class="rps"><div class="rps-sc" id="rpsSc"></div><div class="rps-rv" id="rpsRv"></div><div class="rps-opts">' +
          RP.map(function (r, i) { return '<button type="button" class="rpo" data-rp="' + i + '"><span>' + r[0] + '</span><small>' + r[1] + '</small></button>'; }).join('') + '</div></div>';
      },
      status: function (st) {
        var s = st.s; if (st.preview) return 'পাথর কাঁচিকে, কাঁচি কাগজকে, কাগজ পাথরকে হারায়। আগে ৩ বার জেতো';
        if (s.over) return s.win === me ? 'তিনবার জিতে গেলে!' : esc(pname()) + ' আগে তিনবার জিতেছে';
        var mi = s.p.indexOf(me);
        if (s.pk[mi] >= 0) return 'তুমি বেছেছ, ' + esc(pname()) + ' বাছছে…';
        return s.turn === me ? (s.pk[1 - mi] >= 0 ? esc(pname()) + ' বেছে ফেলেছে, এবার তুমি' : 'রাউন্ড ' + bn(s.rd) + ': একটা বেছে নাও') : esc(pname()) + ' ভাবছে…';
      },
      update: function (st) {
        var s = st.s, mi = s.p.indexOf(me), can = !st.preview && !s.over && s.turn === me && s.pk[mi] < 0;
        document.getElementById('rpsSc').innerHTML = '<b>' + bn(s.rw[mi]) + '</b><span>–</span><b>' + bn(s.rw[1 - mi]) + '</b>';
        var rv = s.rv, t = '';
        if (rv) { var my = mi ? rv.b : rv.a, op = mi ? rv.a : rv.b; t = '<span class="big">' + RP[my][0] + '</span><i>বনাম</i><span class="big">' + RP[op][0] + '</span><em>' + (rv.w < 0 ? 'সমান সমান, আবার' : (s.p[rv.w] === me ? 'এই রাউন্ড তোমার ✨' : 'এই রাউন্ড ' + esc(pname()) + '-র')) + '</em>'; }
        var rr = document.getElementById('rpsRv'); if (rr.dataset.k !== String(s.rev)) { rr.innerHTML = t; rr.dataset.k = s.rev; if (rv) sfx.ping(); }
        Array.prototype.forEach.call(document.querySelectorAll('#gBoard .rpo'), function (b) { b.disabled = !can; });
      },
      ctl: function () { return ''; },
      click: function (e) { var b = e.target.closest('[data-rp]'); if (b) { sfx.tap(); act('rps', { a: 'pick', c: +b.dataset.rp }); return true; } }
    };

    /* ---------- কাঠি-খেলা ---------- */
    UI.nim = {
      build: function (el) {
        var h = '<div class="nim"><div class="nim-sticks" id="nimS">'; for (var i = 0; i < 21; i++) h += '<i></i>'; 
        el.innerHTML = h + '</div><div class="nim-cnt" id="nimC"></div><div class="nim-opts">' + [1, 2, 3].map(function (k) { return '<button type="button" class="nmo" data-nk="' + k + '">' + bn(k) + 'টা তোলো</button>'; }).join('') + '</div></div>';
      },
      status: function (st) {
        var s = st.s; if (st.preview) return '২১টা কাঠি। পালা করে ১, ২ বা ৩টা তোলো। শেষ কাঠি যে তুলবে সে হারবে';
        if (s.over) return s.win === me ? esc(pname()) + ' শেষ কাঠিটা তুলতে বাধ্য হলো, তুমি জিতলে!' : 'শেষ কাঠিটা তোমাকে তুলতে হলো';
        var lk = s.last && s.last.k ? (s.last.by === me ? 'তুমি ' : esc(pname()) + ' ') + bn(s.last.k) + 'টা তুলেছে। ' : '';
        return lk + (s.turn === me ? 'তোমার পালা' : esc(pname()) + ' ভাবছে…');
      },
      update: function (st) {
        var s = st.s, can = !st.preview && !s.over && s.turn === me, sticks = document.querySelectorAll('#nimS i');
        for (var i = 0; i < 21; i++) sticks[i].classList.toggle('gone', i >= s.n);
        document.getElementById('nimC').innerHTML = '<b>' + bn(s.n) + '</b> টা বাকি';
        if (shown.nim !== undefined && shown.nim !== s.n) sfx.step(); shown.nim = s.n;
        Array.prototype.forEach.call(document.querySelectorAll('#gBoard .nmo'), function (b) { b.disabled = !(can && +b.dataset.nk <= s.n); });
      },
      ctl: function () { return ''; },
      click: function (e) { var b = e.target.closest('[data-nk]'); if (b) { act('nim', { a: 'take', k: +b.dataset.nk }); return true; } }
    };

    /* ---------- আমাকে কতটা চেনো ---------- */
    UI.know = {
      build: function (el) { el.innerHTML = '<div class="know" id="knowBox"></div>'; },
      status: function (st) {
        var s = st.s; if (st.preview) return 'একজন নিজের সম্পর্কে সত্যিটা বাছবে, অন্যজন আন্দাজ করবে। মিললে নম্বর';
        if (s.over) return s.draw ? 'দুজনেই সমান চেনো' : (s.win === me ? 'তুমি ' + esc(pname()) + '-কে বেশি চেনো!' : esc(pname()) + ' তোমাকে বেশি চেনে');
        return 'প্রশ্ন ' + bn(s.r + 1) + '/' + bn(8) + ' · নম্বর ' + bn(s.pt[s.p.indexOf(me)]) + '–' + bn(s.pt[1 - s.p.indexOf(me)]);
      },
      update: function (st) {
        var s = st.s, box = document.getElementById('knowBox'), q = E.know.Q[s.qs[Math.min(s.r, 7)]], key = s.rev + ':' + st.preview + ':' + s.over;
        if (box.dataset.k === key) return; box.dataset.k = key;
        var askerU = s.p[s.asker], mine = s.turn === me && !st.preview && !s.over, h = '<div class="game-card"><small>👤 ' + esc(nameOf(askerU)) + '-র সম্পর্কে</small><p>' + esc(q[0]) + '</p></div>';
        var phase = st.preview ? 'ans' : s.ph;
        if (s.over && !st.preview) { h = '<div class="game-card"><p>খেলা শেষ। ' + bn(s.pt[s.p.indexOf(me)]) + ' আর ' + bn(s.pt[1 - s.p.indexOf(me)]) + ' নম্বর। ' + 'আবার খেললে নতুন প্রশ্ন আসবে।</p></div>'; box.innerHTML = h; return; }
        if (phase === 'ans') h += '<p class="help">' + (askerU === me ? (mine ? 'তোমার নিজের সত্যিটা বাছো' : '') : esc(pname()) + ' নিজের উত্তর বাছছে…') + '</p>';
        else if (phase === 'guess') h += '<p class="help">' + (mine ? esc(nameOf(askerU)) + ' কোনটা বেছেছে? আন্দাজ করো' : esc(pname()) + ' আন্দাজ করছে…') + '</p>';
        else h += '<p class="help">' + (s.gs === s.ans ? '🎯 ঠিক ধরেছে! +১' : 'এবার মেলেনি') + '</p>';
        h += '<div class="kopts">' + q[1].map(function (o, i) {
          var cls = 'ko', on = false;
          if (phase === 'res') { if (i === s.ans) cls += ' ok'; if (i === s.gs && s.gs !== s.ans) cls += ' no'; }
          else if (phase === 'guess' && askerU === me && i === s.ans) cls += ' ok';
          if (phase === 'ans' && st.preview) on = false; else on = mine && ((phase === 'ans' && askerU === me) || (phase === 'guess' && askerU !== me));
          return '<button type="button" class="' + cls + '" data-ko="' + i + '"' + (on ? '' : ' disabled') + '>' + esc(o) + '</button>';
        }).join('') + '</div>';
        if (phase === 'res' && mine) h += '<button class="btn" type="button" data-kn="1">' + (s.r >= 7 ? 'ফলাফল দেখো' : 'পরের প্রশ্ন →') + '</button>';
        box.innerHTML = h;
      },
      ctl: function () { return ''; },
      click: function (e) {
        var o = e.target.closest('[data-ko]'); if (o) { var d = docOf('know'); if (d) { sfx.tap(); act('know', { a: d.ph === 'ans' ? 'ans' : 'guess', i: +o.dataset.ko }); } return true; }
        if (e.target.closest('[data-kn]')) { act('know', { a: 'next' }); return true; }
      }
    };


    /* ---------- জাহাজ ডুবাও ---------- */
    UI.ship = {
      build: function (el) {
        el.innerHTML = '<div class="shp"><div class="sh-t">🎯 ' + 'সঙ্গীর সমুদ্র: এখানে গোলা ছোড়ো</div><div class="shg" id="shE"></div><div class="sh-t">⚓ তোমার সমুদ্র</div><div class="shg small" id="shM"></div></div>';
      },
      status: function (st) {
        var s = st.s, L = s.last; if (st.preview) return '৬×৬ সমুদ্রে ৪টা জাহাজ লুকানো। ঘর বেছে গোলা ছোড়ো। লাগলে আবার চাল পাবে!';
        if (s.over) return s.win === me ? '🏆 সঙ্গীর সব জাহাজ ডুবিয়ে দিলে!' : '💥 তোমার সব জাহাজ ডুবে গেছে';
        var by = L && L.by === me ? 'তুমি' : esc(pname()), t = '';
        if (L) t = L.r === 'sunk' ? '🚢🔥 ' + by + ' একটা ' + bn(L.n) + ' ঘরের জাহাজ ডুবিয়েছে! ' : L.r === 'hit' ? '💥 ' + by + ' লাগিয়েছে! ' : '🌊 ' + by + ' মিস করেছে। ';
        return t + (s.turn === me ? 'তোমার চাল' : esc(pname()) + ' ভাবছে…');
      },
      update: function (st) {
        var s = st.s, mi = s.p.indexOf(me), t = 1 - mi, can = !st.preview && !s.over && s.turn === me;
        var key = s.rev + ':' + st.preview + ':' + s.over + ':' + can; var root = document.getElementById('gBoard'); if (root.dataset.k === key) return; root.dataset.k = key;
        var Be = s['s' + t], He = s['h' + t], Hm = s['h' + mi], Bm = s['s' + mi], se = E.ship.sunkOf(Be, He), h = '', i;
        for (i = 0; i < 36; i++) {
          var v = He[i], cls = v === 2 ? (se[Be[i]] ? 'sk' : 'ht') : v === 1 ? 'ms' : '', lastc = s.last && s.last.by === me && s.last.i === i ? ' lst' : '';
          h += '<button type="button" class="shc ' + cls + lastc + '"' + (can && v === 0 ? ' data-sf="' + i + '"' : ' disabled') + '>' + (v === 2 ? (se[Be[i]] ? '🔥' : '💥') : v === 1 ? '•' : '') + '</button>';
        }
        document.getElementById('shE').innerHTML = h; h = '';
        for (i = 0; i < 36; i++) {
          var sp = !st.preview && Bm[i] >= 0, hv = Hm[i], c2 = (sp ? 'sp ' : '') + (hv === 2 ? 'ht' : hv === 1 ? 'ms' : '');
          h += '<i class="shc ' + c2 + '">' + (hv === 2 ? '💥' : hv === 1 ? '•' : (sp ? '' : '')) + '</i>';
        }
        document.getElementById('shM').innerHTML = h;
        if (shown.ship !== undefined && shown.ship !== s.rev && s.last) { if (s.last.r === 'sunk') sfx.up(); else if (s.last.r === 'hit') sfx.cut(); else sfx.step(); } shown.ship = s.rev;
      },
      ctl: function () { return ''; },
      click: function (e) { var b = e.target.closest('[data-sf]'); if (b) { act('ship', { a: 'fire', i: +b.dataset.sf }); return true; } }
    };

    /* ---------- মাইন-দ্বন্দ্ব ---------- */
    UI.mine = {
      build: function (el) { el.innerHTML = '<div class="mnb"><div class="mn-s" id="mnS"></div><div class="mng" id="mnG"></div><p class="help" style="text-align:center">খোলা ঘরের সংখ্যা বলে, তার চারপাশে কয়টা মাইন আছে।</p></div>'; },
      status: function (st) {
        var s = st.s, L = s.last; if (st.preview) return '২৫টা ঘরে ৬টা মাইন লুকানো। পালা করে ঘর খোলো। মাইনে পা দিলে একটা জীবন যাবে, দুটো গেলে হার!';
        if (s.over) return s.draw ? 'সমান সমান, ড্র' : (s.win === me ? '🏆 তুমি জিতেছ!' : '💥 ' + esc(pname()) + ' জিতেছে');
        var by = L && L.by === me ? 'তুমি' : esc(pname()), t = L ? (L.m ? '💣 ' + by + ' মাইনে পা দিয়েছে! ' : '✅ ' + by + ' নিরাপদ ঘর পেয়েছে। ') : '';
        return t + (s.turn === me ? 'তোমার পালা, সাবধানে!' : esc(pname()) + ' ভাবছে…');
      },
      update: function (st) {
        var s = st.s, mi = s.p.indexOf(me), can = !st.preview && !s.over && s.turn === me;
        var key = s.rev + ':' + st.preview + ':' + s.over + ':' + can, box = document.getElementById('gBoard'); if (box.dataset.k === key) return; box.dataset.k = key;
        var hr = function (n) { var o = ''; for (var k = 0; k < 2; k++) o += k < n ? '❤️' : '🖤'; return o; };
        document.getElementById('mnS').innerHTML = '<span><b>তুমি</b> ' + hr(s.lv[mi]) + ' ⭐' + bn(s.pt[mi]) + '</span><span><b>' + esc(pname()) + '</b> ' + hr(s.lv[1 - mi]) + ' ⭐' + bn(s.pt[1 - mi]) + '</span>';
        var h = '', i; for (i = 0; i < 25; i++) {
          var v = s.rv[i], lc = s.last && s.last.i === i ? ' lst' : '';
          if (v === -1) h += '<button type="button" class="mc"' + (can ? ' data-md="' + i + '"' : ' disabled') + '>?</button>';
          else if (v === 1 || (s.over && s.mn[i])) h += '<i class="mc boom' + lc + '">💣</i>';
          else { var n = E.mine.nb(s.mn, i); h += '<i class="mc ok n' + n + lc + '">' + (n ? bn(n) : '') + '</i>'; }
        }
        document.getElementById('mnG').innerHTML = h;
        if (shown.mine !== undefined && shown.mine !== s.rev && s.last) { if (s.last.m) { sfx.down(); try { navigator.vibrate && navigator.vibrate([90, 40, 120]); } catch (e) {} } else sfx.step(); } shown.mine = s.rev;
      },
      ctl: function () { return ''; },
      click: function (e) { var b = e.target.closest('[data-md]'); if (b) { act('mine', { a: 'dig', i: +b.dataset.md }); return true; } }
    };

    /* ---------- ডট-বক্স ---------- */
    UI.dots = {
      build: function (el) { el.innerHTML = '<div class="dbx"><div class="mn-s" id="dbS"></div><svg viewBox="0 0 100 100" class="dbs" id="dbG"></svg><p class="help" style="text-align:center">দুই ডটের মাঝে দাগ টানো। ঘরের চার দিক পুরো করলে ঘর তোমার, আবার চাল পাবে।</p></div>'; },
      status: function (st) {
        var s = st.s, L = s.last; if (st.preview) return '৪×৪ ঘর। যে বেশি ঘর দখল করবে সে জিতবে';
        if (s.over) return s.draw ? 'ঘর সমান সমান, ড্র' : (s.win === me ? '🏆 বেশি ঘর তোমার!' : '🎉 ' + esc(pname()) + ' বেশি ঘর পেয়েছে');
        var by = L && L.by === me ? 'তুমি' : esc(pname()), t = L && L.g ? '🏠 ' + by + ' ' + bn(L.g) + 'টা ঘর নিয়েছে! ' : '';
        return t + (s.turn === me ? 'তোমার চাল' : esc(pname()) + ' ভাবছে…');
      },
      update: function (st) {
        var s = st.s, mi = s.p.indexOf(me), can = !st.preview && !s.over && s.turn === me;
        var key = s.rev + ':' + st.preview + ':' + s.over + ':' + can, box = document.getElementById('gBoard'); if (box.dataset.k === key) return; box.dataset.k = key;
        document.getElementById('dbS').innerHTML = '<span class="me"><b>তুমি</b> 🟥 ' + bn(s.pt[mi]) + ' ঘর</span><span class="op"><b>' + esc(pname()) + '</b> 🟦 ' + bn(s.pt[1 - mi]) + ' ঘর</span>';
        var g = '', i, r, c, X = function (c) { return 10 + 20 * c; };
        for (i = 0; i < 16; i++) if (s.bx[i] !== -1) { r = Math.floor(i / 4); c = i % 4; g += '<rect x="' + (X(c) + 1.5) + '" y="' + (X(r) + 1.5) + '" width="17" height="17" rx="3" class="bx ' + (s.bx[i] === mi ? 'me' : 'op') + '"/><text x="' + (X(c) + 10) + '" y="' + (X(r) + 13.5) + '" class="bt">' + esc(AG.initial(s.bx[i] === mi ? myNm() : pname())) + '</text>'; }
        for (i = 0; i < 40; i++) {
          var x1, y1, x2, y2; if (i < 20) { r = Math.floor(i / 4); c = i % 4; x1 = X(c); y1 = X(r); x2 = X(c + 1); y2 = y1; } else { var j = i - 20; r = Math.floor(j / 5); c = j % 5; x1 = X(c); y1 = X(r); x2 = x1; y2 = X(r + 1); }
          var o = s.e[i], cl = o === -1 ? 'ed' : 'ed t ' + (o === mi ? 'me' : 'op') + (s.last && s.last.i === i ? ' lst' : '');
          g += '<line class="' + cl + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
          if (o === -1 && can) g += '<line class="eh" data-ed="' + i + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
        }
        for (r = 0; r < 5; r++) for (c = 0; c < 5; c++) g += '<circle class="dt" cx="' + X(c) + '" cy="' + X(r) + '" r="2.3"/>';
        document.getElementById('dbG').innerHTML = g;
        if (shown.dots !== undefined && shown.dots !== s.rev && s.last) { if (s.last.g) sfx.up(); else sfx.step(); } shown.dots = s.rev;
      },
      ctl: function () { return ''; },
      click: function (e) { var b = e.target.closest('[data-ed]'); if (b) { act('dots', { a: 'edge', i: +b.dataset.ed }); return true; } }
    };

    /* ---------- ক্লিক ---------- */
    root.addEventListener('click', function (e) {
      syncMe();
      if (e.target.closest('[data-fight]')) { if (AG.Fight) AG.Fight.open({ S: ctx.S, me: real, pid: local() ? '' : pid(), pname: local() ? '' : pname(), mrole: ctx.roleOf ? ctx.roleOf(me) : 'h', prole: pid() && ctx.roleOf ? ctx.roleOf(pid()) : '', reward: ctx.reward, toast: ctx.toast }); return; }
      var o = e.target.closest('[data-open]'); if (o) { cur = o.dataset.open; root.dataset.game = ''; seenRev[cur] = (docOf(cur) || {}).rev || 0; render(); return; }
      var a = e.target.closest('[data-gact]');
      if (a) {
        var k = a.dataset.gact;
        if (k === 'back') { cur = null; root.dataset.game = ''; render(); window.scrollTo(0, 0); }
        else if (k === 'start') { startNew(cur); lastCtl = ''; render(); }
        else if (k === 'restart') { var d = docOf(cur); var go = function () { startNew(cur); lastCtl = ''; render(); }; if (!d || d.over) go(); else AG.ask('চলতি খেলাটা বাদ দিয়ে নতুন করে শুরু করবে? এতে দুজনের পর্দাতেই নতুন খেলা শুরু হবে।', go); }
        else if (k === 'mute') { AG.store.set('ag-gsfx', AG.store.get('ag-gsfx', 'on') === 'off' ? 'on' : 'off'); sfx.tap(); paintMute(); }
        else if (k === 'roll') rollNow(cur);
        return;
      }
      if (cur && UI[cur].click) UI[cur].click(e);
    });

    return {
      onData: function (list) {
        var changed = {};
        list.forEach(function (x) { if (/^g_/.test(x.id)) { var old = docs[x.id]; if (!old || old.rev !== x.rev) changed[x.id] = x; docs[x.id] = x; } });
        Object.keys(changed).forEach(function (k) { noteChange(k.slice(2), changed[k]); });
        process();
      },
      render: render,
      reset: function () { cur = null; root.dataset.game = ''; },
      stop: function () { animTimers.forEach(clearTimeout); animTimers = []; cur = null; root.dataset.game = ''; },
      pending: function () { if (local()) return false; return GAMES.some(function (g) { var d = docOf(g.id); return !!(d && !d.over && d.turn === me && Date.now() - (d.at || 0) < 2 * 86400000); }); }
    };
  };
})(window.AG);
