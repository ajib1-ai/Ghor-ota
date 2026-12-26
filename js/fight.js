/* রিয়াল ফাইট: KOF-ধাঁচের রিয়েল-টাইম স্টিকম্যান মারামারি (দুজন বা বটের সাথে অনুশীলন)।
   - প্রত্যেকে নিজের ফাইটার নিজের ফোনে চালায়, অবস্থা ~১০ বার/সেকেন্ডে সঙ্গীকে পাঠায় (Firestore calls সংগ্রহের ft_<uid> ডক)।
   - আঘাত লাগল কি না, সেটা যে মার খায় তার ফোনই ঠিক করে (যা দেখছ তাই লাগে)। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var W = 300, H = 330, GY = 268, FLOOR_L = 18, FLOOR_R = 282;
  var esc = function (s) { return AG.esc ? AG.esc(s) : String(s); };
  var bn = function (n) { return AG.bn ? AG.bn(n) : String(n); };

  /* ---------- ফাইটারের তথ্য ---------- */
  var CH = [
    { k: 'mage', hp: 100, spd: 100, jump: 330, title: 'অগ্নি-জাদুকর', col: '#ff8a3c', names: ['মায়াবাণ', 'অগ্নিগোলা', 'অগ্নিস্তম্ভ'],
      m: {
        a1: { w: .12, a: .08, r: .2, dmg: 5, reach: 40, kb: 70, stun: .22 },
        a2: { w: .2, a: 0, r: .3, dmg: 9, cd: 1.0, pj: { vx: 250, r: 8, life: 1.5, kb: 100, stun: .3, ty: 'fire' } },
        sp: { w: .35, a: .32, r: .5, dmg: 20, kb: 150, stun: .55, cost: 100, w2: 64 }
      }, desc: ['কাছের আঘাত', 'সামনে আগুনের গোলা', 'শত্রুর সামনে আগুনের স্তম্ভ'] },
    { k: 'assassin', hp: 95, spd: 135, jump: 350, title: 'ছায়া-ঘাতক', col: '#b48bff', names: ['ছুরির টান', 'ছায়া-ঝাঁপ', 'নিঃশব্দ মৃত্যু'],
      m: {
        a1: { w: .08, a: .07, r: .15, dmg: 4, reach: 38, kb: 50, stun: .18 },
        a2: { w: .1, a: .2, r: .25, dmg: 9, cd: 1.2, reach: 38, dash: 380, kb: 90, stun: .3 },
        sp: { w: .28, a: .12, r: .4, dmg: 22, reach: 46, kb: 130, stun: .55, cost: 100 }
      }, desc: ['দ্রুত ছুরি', 'ঝাঁপিয়ে কোপ', 'শত্রুর পেছনে গিয়ে ভয়ংকর আঘাত'] },
    { k: 'berserker', hp: 112, spd: 88, jump: 315, title: 'রক্ত-যোদ্ধা', col: '#ff5a4a', names: ['কোপ', 'মাটি-ফাটানো ঢেউ', 'তাণ্ডব'],
      m: {
        a1: { w: .18, a: .1, r: .26, dmg: 8, reach: 48, kb: 110, stun: .3 },
        a2: { w: .3, a: 0, r: .4, dmg: 12, cd: 1.3, pj: { vx: 175, r: 13, life: .75, kb: 140, stun: .4, ty: 'wave', ground: 1 } },
        sp: { w: .25, a: .8, r: .4, dmg: 6, reach: 58, kb: 40, stun: .25, cost: 100, pulses: 4 }
      }, desc: ['ভারী কোপ', 'মাটি বেয়ে ধাক্কার ঢেউ', 'ঘুরে ঘুরে ৪ বার কোপ, আঘাতে থামে না'] }
  ];
  AG.FightCH = CH;
  var CHAR_ARCH = [0, 2, 5]; /* AG.War.NAMES-এর সূচক */
  function nameOf(ch, role) { var N = AG.War && AG.War.NAMES; return N ? N[role === 'w' ? 'w' : 'h'][CHAR_ARCH[ch]][0] : CH[ch].title; }
  var COL = { h: '#4aa8ff', w: '#ff6fb0' };
  var IM = {};
  function srcOf(n) { return (window.AG_FT && window.AG_FT[n]) || ('img/ft/' + n); }
  function img(n) { var i = IM[n]; if (!i) { i = IM[n] = new Image(); i.src = srcOf(n); } return i.complete && i.naturalWidth ? i : null; }
  function preload() { ['staff', 'dagger', 'axe', 'fireball', 'shock', 'pillar', 'slashB', 'slashR', 'burst'].forEach(function (n) { img('fx_' + n + '.png'); }); [0, 1, 2].forEach(function (i) { img('bg' + i + '.jpg'); }); }
  preload();
  var bgI = 0;

  /* ---------- শব্দ ---------- */
  var ac = null;
  function tone(f, d, type, vol, at) {
    if (AG.store && AG.store.get('ag-gsfx', 'on') === 'off') return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      var o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + (at || 0);
      o.type = type || 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.start(t0); o.stop(t0 + d + 0.03);
    } catch (e) {}
  }
  var snd = {
    swing: function () { tone(520, .07, 'sawtooth', .03); tone(300, .08, 'sawtooth', .025, .03); },
    hit: function () { tone(160, .1, 'square', .07); tone(90, .14, 'sawtooth', .05, .03); },
    block: function () { tone(700, .05, 'triangle', .05); tone(420, .08, 'triangle', .04, .03); },
    fire: function () { tone(220, .22, 'sawtooth', .04); tone(440, .18, 'triangle', .03, .04); },
    sp: function () { for (var i = 0; i < 7; i++) tone(160 + i * 80, .1, 'sawtooth', .04, i * .04); },
    ko: function () { [400, 300, 200, 110].forEach(function (f, i) { tone(f, .2, 'sine', .07, i * .1); }); },
    jump: function () { tone(380, .08, 'sine', .03); },
    go: function () { [392, 523, 659, 880].forEach(function (f, i) { tone(f, .16, 'triangle', .06, i * .08); }); },
    beep: function () { tone(520, .1, 'triangle', .05); }
  };

  /* ---------- ফাইটার ---------- */
  function mkF(ch, x, f, role, name) {
    return { ch: ch, role: role, name: name, x: x, y: GY, vx: 0, vy: 0, f: f, st: 'idle', stt: 0, hp: CH[ch].hp, mhp: CH[ch].hp, en: 0, aid: 0, hs: 0, ld: 0, pj: [], pid: 0, cd: 0, buf: null, atk: null,
      seen: {}, seenP: {}, hid: [], t: 0, stun: 0, ghost: false, tgt: { x: x, y: GY }, aidSeen: 0, ntime: 0, gpj: [], armor: false, vis: 1, lastHs: 0 };
  }
  function fresh(F, x, f) {
    var c = CH[F.ch]; F.x = x; F.y = GY; F.vx = F.vy = 0; F.f = f; F.st = 'idle'; F.stt = 0; F.hp = c.hp; F.mhp = c.hp; F.pj = []; F.gpj = []; F.atk = null; F.seen = {}; F.seenP = {}; F.hid = []; F.stun = 0; F.cd = 0; F.buf = null; F.vis = 1; F.tgt = { x: x, y: GY }; F.armor = false; F.lastHs = F.hs; F.aidSeen = F.aid;
  }
  function total(F) { var m = CH[F.ch].m[F.atk.k]; return m.w + m.a + m.r; }
  function startAtk(F, k, opp) {
    var m = CH[F.ch].m[k];
    F.aid++; F.st = k; F.stt = 0; F.atk = { k: k, t: 0, fired: false, id: F.aid };
    F.evs = (F.evs || []).concat([[F.aid, k, performance.now()]]).slice(-5); F.dirty = true;
    if (k === 'sp') F.en = Math.max(0, F.en - m.cost);
    if (k === 'a2') F.cd = m.cd;
    F.dirty = true; snd.swing(); if (k === 'sp') snd.sp(); if (F.onStart) F.onStart(k);
    if (k === 'sp' && CH[F.ch].k === 'berserker') F.armor = true;
  }
  /* আঘাতের বাক্স (ঘোস্ট আর আসল দুজনের জন্যই) */
  function hitboxOf(F) {
    if (!F.atk) return null; var c = CH[F.ch], m = c.m[F.atk.k], t = F.atk.t, f = F.f, x1, x2, y1 = F.y - 66, y2 = F.y - 6, key = F.atk.id * 10;
    if (F.atk.k === 'a1' || (F.atk.k === 'a2' && c.k === 'assassin')) {
      if (t < m.w || t > m.w + m.a) return null; var re = m.reach; x1 = F.x + f * 6; x2 = F.x + f * (6 + re);
    } else if (F.atk.k === 'sp') {
      if (c.k === 'mage') { if (t < m.w || t > m.w + m.a) return null; x1 = F.x + f * 85 - m.w2 / 2; x2 = F.x + f * 85 + m.w2 / 2; y1 = F.y - 140; y2 = F.y; }
      else if (c.k === 'assassin') { if (t < m.w || t > m.w + m.a) return null; x1 = F.x + f * 4; x2 = F.x + f * (4 + m.reach); }
      else { var i = Math.floor((t - m.w) / .2); if (i < 0 || i >= m.pulses || (t - m.w) - i * .2 > .12) return null; x1 = F.x - m.reach; x2 = F.x + m.reach; key += i; }
    } else return null;
    if (x1 > x2) { var q = x1; x1 = x2; x2 = q; }
    return { x1: x1, x2: x2, y1: y1, y2: y2, dmg: m.dmg, kb: m.kb, stun: m.stun, key: key, ax: F.x };
  }
  function hurtOf(F) { return { x1: F.x - 12, x2: F.x + 12, y1: F.y - 72, y2: F.y }; }
  function over(a, b) { return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1; }

  /* ---------- খেলার মূল ---------- */
  function open(o) {
    var S = o.S, root, cv, cx, W_, scale, dpr, raf = 0, last = 0, alive = true, unsubs = [], timers = [];
    var online = false, partner = null, mode = 'lobby'; /* lobby | count | fight | rend | mend */
    var freeze = 0, cam = { x: 150, z: 1.25 }, cine = null, combo = { who: null, n: 0, t: 0 }, koT = 0, FY = GY - 62, SY = 200;
    var me, opp, sc = [0, 0], rd = 1, tleft = 45, cdn = 0, msg = '', msgT = 0, shake = 0, fx = [], myq = 0, lastSend = 0, ready = false, pq = -1, pqChange = 0, pSnap = null, openT = Date.now(), pReady = false, pHeartbeat = 0, endT = 0;
    openT = performance.now();
    var inp = { l: 0, r: 0, j: 0, blk: 0, a: 0, b: 0, s: 0, pa: 0, pb: 0, ps: 0, pj: 0 };
    var chSel = 0, myRole = o.mrole === 'w' ? 'w' : 'h', opRole = o.prole ? (o.prole === 'w' ? 'w' : 'h') : (myRole === 'w' ? 'h' : 'w');
    var myDoc = 'ft_' + o.me, pDoc = 'ft_' + o.pid, bot = null;

    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    var $ = function (id) { return root.querySelector('#' + id); };

    /* ---------- পর্দা ---------- */
    root = document.createElement('div'); root.className = 'ft';
    root.innerHTML = '<div class="ft-top"><button type="button" class="ft-x" id="ftX">✕</button><div class="ft-hud"><div class="ft-p l"><div class="ft-nm"><img class="ft-pt" id="ftP0" alt=""><b id="ftN0"></b></div><div class="ft-hp"><i id="ftH0"></i></div><div class="ft-en"><i id="ftE0"></i></div></div><div class="ft-mid"><span id="ftT">45</span><em id="ftR"></em></div><div class="ft-p r"><div class="ft-nm"><b id="ftN1"></b><img class="ft-pt" id="ftP1" alt=""></div><div class="ft-hp"><i id="ftH1"></i></div><div class="ft-en"><i id="ftE1"></i></div></div></div></div>' +
      '<div class="ft-stage" id="ftStage"><canvas id="ftCv"></canvas><div class="ft-msg" id="ftMsg"></div><div class="ft-lobby" id="ftLobby"></div></div>' +
      '<div class="ft-ctl" id="ftCtl"><div class="ft-dp"><button type="button" data-k="l" class="fb dp"><span class="fi"><svg viewBox="0 0 24 24" class="st"><path d="M15 5l-7 7 7 7"/></svg></span></button><button type="button" data-k="r" class="fb dp"><span class="fi"><svg viewBox="0 0 24 24" class="st"><path d="M9 5l7 7-7 7"/></svg></span></button></div><div class="ft-ac"><button type="button" data-k="j" class="fb sm"><span class="fi"><svg viewBox="0 0 24 24" class="st"><path d="M6 13l6-6 6 6M6 19l6-6 6 6"/></svg></span><small>লাফ</small></button><button type="button" data-k="blk" class="fb sm"><span class="fi"><svg viewBox="0 0 24 24"><path d="M12 2.5l8 3v6c0 5.3-3.4 8.7-8 10.5-4.6-1.8-8-5.2-8-10.5v-6z"/></svg></span><small>ঠেকাও</small></button><button type="button" data-k="a" class="fb a"><span class="fi"><svg viewBox="0 0 24 24" class="st"><path d="M5 4l10 10M19 4L9 14M3.5 20.5L8 16M20.5 20.5L16 16M12 12.5l3.5 3.5M12 12.5L8.5 16"/></svg></span><small id="ftLa"></small></button><button type="button" data-k="b" class="fb b"><span class="fi"><svg viewBox="0 0 24 24"><path d="M12 1.5l2.6 7.1L22 11l-7.4 2.4L12 22l-2.6-8.6L2 11l7.4-2.4z"/></svg></span><small id="ftLb"></small></button><button type="button" data-k="s" class="fb s" id="ftSb"><span class="fi"><svg viewBox="0 0 24 24"><path d="M12.5 1.5c.8 4.2 5.5 6 5.5 11.2a6 6 0 01-12 0c0-2.4 1.2-3.8 2.6-5 0 2.2.9 3.4 2 3.8-.6-3.6.2-6.4 1.9-10z"/></svg></span><small id="ftLs"></small></button></div></div>';
    document.body.appendChild(root); cv = $('ftCv'); cx = cv.getContext('2d');
    function fit() {
      var st = $('ftStage'), w = st.clientWidth, h = st.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
      scale = w / W; H = Math.max(330, Math.min(600, Math.round(h / scale))); SY = Math.round(H * 0.6); scale = Math.min(scale, h / H); cv.style.width = Math.round(W * scale) + 'px'; cv.style.height = Math.round(H * scale) + 'px'; cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
    }
    window.addEventListener('resize', fit); setTimeout(fit, 0);

    /* ---------- নিয়ন্ত্রণ ---------- */
    function press(k, on) {
      if (k === 'a' || k === 'b' || k === 's' || k === 'j') { if (on && !inp[k]) inp['p' + k] = .22; }
      inp[k] = on ? 1 : 0;
    }
    $('ftCtl').addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('on'); press(b.dataset.k, 1); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { $('ftCtl').addEventListener(ev, function (e) { var b = e.target.closest('[data-k]'); if (!b) return; b.classList.remove('on'); press(b.dataset.k, 0); }); });
    $('ftCtl').addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var KM = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'j', ' ': 'j', z: 'a', x: 'b', c: 's', v: 'blk', a: 'l', d: 'r', w: 'j' };
    function kd(e) { var k = KM[e.key]; if (k) { press(k, 1); e.preventDefault(); } } function ku(e) { var k = KM[e.key]; if (k) press(k, 0); }
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);

    /* ---------- নেট ---------- */
    function snapshot() {
      return { rd: rd, q: ++myq, x: Math.round(me.x * 10) / 10, y: Math.round(me.y * 10) / 10, f: me.f, st: me.st, stt: Math.round(me.stt * 1000) / 1000, hp: Math.round(me.hp * 10) / 10, en: Math.round(me.en), aid: me.aid, hs: me.hs, ld: me.ld, ch: me.ch, role: myRole,
        pj: me.pj.map(function (p) { return [p.id, p.ty, Math.round(p.x), Math.round(p.y), p.vx]; }), hid: me.hid.slice(-6), rdy: ready ? 1 : 0, m: mode === 'fight' ? 1 : 0, sc: sc, tl: Math.round(tleft), ev: (me.evs || []).map(function (e) { return [e[0], e[1], Math.round(performance.now() - e[2])]; }).filter(function (e) { return e[2] < 1500; }) };
    }
    function send(force) {
      if (!online || !S || !S.calls || !S.calls.put) return; var now = performance.now();
      var viaP2P = dc && dc.readyState === 'open';
      if (!force && now - lastSend < (me && me.dirty ? (viaP2P ? 60 : 90) : (viaP2P ? 100 : 320))) return; lastSend = now; if (me) me.dirty = false;
      if (viaP2P) { try { dc.send(JSON.stringify(snapshot())); return; } catch (e) {} }
      try { S.calls.put(myDoc, snapshot()).catch(function () {}); } catch (e) {}
    }
    /* সরাসরি ফোন-থেকে-ফোন সংযোগ (WebRTC)। চালু হলে Firebase-এ লেখা লাগে না, তাই বিনা খরচে দ্রুত। না হলে আগের পথেই চলে */
    var pc = null, dc = null, lastQ = -1, mySid = '', lastSid = '', sigUn = null, answered = false;
    function ingest(d) {
      if (!d) return;
      if (typeof d.q === 'number') { if (d.q <= lastQ && lastQ - d.q < 400) return; lastQ = d.q; }
      onRemote(d);
    }
    function chSetup(ch) {
      dc = ch; ch.onmessage = function (ev) { var d; try { d = JSON.parse(ev.data); } catch (e) { return; } ingest(d); };
      ch.onclose = function () { if (dc === ch) dc = null; };
    }
    function gather(c) { return new Promise(function (res) { if (c.iceGatheringState === 'complete') return res(); var t = setTimeout(res, 2500); c.addEventListener('icegatheringstatechange', function () { if (c.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); }); }
    function newPc() { var c = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] }); c.onconnectionstatechange = function () { if (c.connectionState === 'failed' || c.connectionState === 'closed') { if (dc && pc === c) dc = null; } }; return c; }
    function startP2P() {
      if (!online || !window.RTCPeerConnection || !S || !S.calls || !S.calls.put || !o.pid || (dc && dc.readyState === 'open')) return;
      var offerer = String(o.me) < String(o.pid), mySig = 'fs_' + o.me;
      try {
        if (!sigUn && S.calls.listen) {
          sigUn = S.calls.listen('fs_' + o.pid, function (d) {
            if (!d || !alive) return;
            if (!offerer && d.t === 'offer' && d.sid !== lastSid && Date.now() - (d.at || 0) < 60000) {
              lastSid = d.sid; try { if (pc) pc.close(); } catch (e) {} dc = null; pc = newPc(); pc.ondatachannel = function (e) { chSetup(e.channel); };
              var c = pc; c.setRemoteDescription({ type: 'offer', sdp: d.sdp }).then(function () { return c.createAnswer(); }).then(function (a) { return c.setLocalDescription(a); }).then(function () { return gather(c); })
                .then(function () { return S.calls.put(mySig, { t: 'answer', sid: d.sid, sdp: c.localDescription.sdp, at: Date.now() }); }).catch(function () {});
            } else if (offerer && d.t === 'answer' && d.sid === mySid && !answered && pc) { answered = true; pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }).catch(function () {}); }
          });
          if (sigUn) unsubs.push(sigUn);
        }
        if (offerer) {
          try { if (pc) pc.close(); } catch (e) {} dc = null; answered = false; mySid = String(Date.now()) + Math.random().toString(36).slice(2, 6); pc = newPc(); chSetup(pc.createDataChannel('f', { ordered: false, maxRetransmits: 0 }));
          var c2 = pc, sid = mySid; c2.createOffer().then(function (of) { return c2.setLocalDescription(of); }).then(function () { return gather(c2); })
            .then(function () { return S.calls.put(mySig, { t: 'offer', sid: sid, sdp: c2.localDescription.sdp, at: Date.now() }); }).catch(function () {});
        }
      } catch (e) {}
    }
    function onRemote(d) {
      if (!d) return; var now = performance.now();
      if (pq === -1) pq = d.q; else if (d.q !== pq) { pq = d.q; pqChange = now; }
      if (mode === 'lobby') { if (pqSeenAfterOpen() && d.rdy) { pReady = true; opRole = d.role === 'w' ? 'w' : 'h'; pSnap = d; tryStart(d); } return; }
      pSnap = d; if (!opp || !opp.ghost) return;
      if (d.rd !== undefined && d.rd < rd) return;
      if (d.rd > rd && (mode === 'fight' || mode === 'rend')) { nextRound(d.rd); }
      var G = opp; G.tgt.x = d.x; G.tgt.y = d.y; G.f = d.f; G.snapSt = d.st; G.snapStt = d.stt; G.en = d.en; G.ntime = now;
      if (d.ld) G.ld = d.ld;
      if (d.hp < G.hp - 0.01 || d.hs > G.hs) { opHit(G, G.hp - d.hp); }
      if (d.hp <= 0 && G.hp > 0) { koT = 1.5; freeze = Math.max(freeze, .28); }
      G.hp = d.hp; G.hs = d.hs;
      if (d.ev) {
        d.ev.forEach(function (e) {
          if (e[0] <= (G.evSeen || 0)) return; G.evSeen = e[0]; G.aidSeen = e[0];
          var cm = CH[G.ch].m[e[1]], tt = (e[2] || 0) / 1000 + .03; if (!cm || tt >= cm.w + cm.a + cm.r) return;
          G.aid = e[0]; G.atk = { k: e[1], t: tt, id: e[0], fired: true }; G.st = e[1]; G.stt = tt; if (e[1] === 'sp') snd.sp(); else snd.swing(); announce(G, e[1]);
        });
      } else if (d.aid !== G.aidSeen) { G.aidSeen = d.aid; if (d.st === 'a1' || d.st === 'a2' || d.st === 'sp') { G.aid = d.aid; G.atk = { k: d.st, t: d.stt || 0, id: d.aid, fired: true }; G.st = d.st; G.stt = d.stt || 0; if (d.st === 'sp') snd.sp(); else snd.swing(); announce(G, d.st); } }
      if ((d.st === 'hit' || d.st === 'ko') && G.atk) G.atk = null;
      G.gpj = (d.pj || []).map(function (p) { return { id: p[0], ty: p[1], x: p[2], y: p[3], vx: p[4], t: now, r: p[1] === 'wave' ? 13 : 8, dmg: 0 }; });
      if (d.hid && d.hid.length) { var hit0 = me.pj.length; me.pj = me.pj.filter(function (p) { return d.hid.indexOf(p.id) < 0; }); if (me.pj.length < hit0) { me.en = Math.min(100, me.en + 9); } }
      if (d.sc && mode !== 'fight') { /* স্কোর আমরা নিজেরাই গুনি */ }
    }
    function pqSeenAfterOpen() { return pqChange > openT; }
    var pstateTimer = 0;

    /* ---------- লবি ---------- */
    function lobby(txt) {
      var L = $('ftLobby'); L.style.display = 'flex';
      var cards = CH.map(function (c, i) {
        return '<button type="button" class="ftc' + (i === chSel ? ' on' : '') + '" data-ch="' + i + '" style="--c:' + c.col + '"><img class="ftimg" alt="" src="' + AG.Rig.portrait(i, myRole === 'w' ? 'w' : 'h', 'full') + '"><b>' + esc(nameOf(i, myRole)) + '</b><small>' + c.title + '</small><ul><li><em>⚔</em>' + c.names[0] + '</li><li><em>✦</em>' + c.names[1] + '</li><li><em>🔥</em>' + c.names[2] + '</li></ul></button>';
      }).join('');
      L.innerHTML = '<h3>রিয়াল ফাইট</h3><p>একজন ফাইটার বাছো। দুজনে একসাথে সামনাসামনি লড়বে। ৩ রাউন্ডের মধ্যে আগে ২ রাউন্ড জিতলে তুমি বিজয়ী।</p><div class="ftcs">' + cards + '</div><div class="ftbtn">' +
        (o.pid ? '<button type="button" class="btn gbig" id="ftReady"' + (ready ? ' disabled' : '') + '>' + (ready ? 'সঙ্গীর অপেক্ষা…' : esc(o.pname || 'সঙ্গী') + '-র সাথে লড়ো') + '</button>' : '') + '<button type="button" class="btn ghost block" id="ftPrac">বটের সাথে অনুশীলন</button></div><small class="ftnote">' + (txt || (o.pid ? 'সঙ্গীকেও এই পাতা খুলে "লড়ো" চাপতে হবে।' : '')) + '</small>';
    }
    function lobbyEvents(e) {
      var c = e.target.closest('[data-ch]'); if (c) { if (!ready) { chSel = +c.dataset.ch; lobby(); } return; }
      if (e.target.closest('#ftReady')) { if (!S || !S.calls || !S.calls.put) { lobby('এই সংস্করণে অনলাইন লড়াই নেই। অনুশীলন করো।'); return; } ready = true; online = true; sendReadyBeat(); lobby('সঙ্গীর অপেক্ষা হচ্ছে। সঙ্গী "লড়ো" চাপলেই শুরু।'); tryStart(pSnap && pReady ? pSnap : null); return; }
      if (e.target.closest('#ftPrac')) { online = false; ready = false; startMatch(); }
    }
    $('ftLobby').addEventListener('click', lobbyEvents);
    function sendReadyBeat() {
      if (!alive || mode !== 'lobby' || !ready) return;
      try { S.calls.put(myDoc, { rd: 0, q: ++myq, rdy: 1, role: myRole, ch: chSel, m: 0, st: 'idle', x: 0, y: GY, f: 1, hp: 0, en: 0, aid: 0, hs: 0, pj: [], hid: [] }).catch(function () {}); } catch (e) {}
      later(sendReadyBeat, 900);
    }
    function tryStart(d) { if (ready && pReady && mode === 'lobby') { online = true; startMatch(d); } }

    /* ---------- ম্যাচ ---------- */
    function startMatch(d) {
      mode = 'count'; sc = [0, 0]; rd = 1; $('ftLobby').style.display = 'none';
      var pch = d ? (d.ch | 0) : Math.floor(Math.random() * 3);
      me = mkF(chSel, 80, 1, myRole, nameOf(chSel, myRole)); opp = mkF(pch, 220, -1, opRole, nameOf(pch, opRole));
      if (online) { opp.ghost = true; me.x = (o.me < o.pid) ? 80 : 220; me.f = me.x < 150 ? 1 : -1; opp.x = 300 - me.x; opp.f = -me.f; opp.tgt.x = opp.x; } else { bot = { t: 0, dec: {}, lvl: .62 }; }
      if (online) startP2P();
      me.onStart = function (k) { announce(me, k); }; opp.onStart = function (k) { announce(opp, k); };
      $('ftP0').src = AG.Rig.portrait(chSel, myRole === 'w' ? 'w' : 'h', 'face'); $('ftP1').src = AG.Rig.portrait(pch, opRole === 'w' ? 'w' : 'h', 'face'); $('ftP0').style.borderColor = COL[myRole]; $('ftP1').style.borderColor = COL[opRole];
      bgI = online ? (String(o.me || '') + String(o.pid || '')).split('').reduce(function (a, c) { return a + c.charCodeAt(0); }, 0) % 3 : Math.floor(Math.random() * 3);
      $('ftN0').textContent = me.name; $('ftN1').textContent = opp.name + (online ? '' : ' (বট)');
      $('ftN0').style.color = COL[myRole]; $('ftN1').style.color = COL[opRole];
      $('ftLa').textContent = CH[chSel].names[0]; $('ftLb').textContent = CH[chSel].names[1]; $('ftLs').textContent = CH[chSel].names[2];
      beginRound(true);
    }
    function beginRound(first) {
      tleft = 45; mode = 'count'; cdn = 3.2; msg = ''; fx = [];
      if (!first) { var lx = online ? ((o.me < o.pid) ? 80 : 220) : 80; fresh(me, lx, lx < 150 ? 1 : -1); fresh(opp, 300 - lx, lx < 150 ? -1 : 1); if (opp.ghost) { opp.hp = opp.mhp; opp.snapSt = 'idle'; } }
      me.en = Math.min(me.en, 40); if (!opp.ghost) opp.en = Math.min(opp.en, 40);
      $('ftR').textContent = 'রাউন্ড ' + bn(rd) + ' · ' + bn(sc[0]) + '–' + bn(sc[1]);
      send(true);
    }
    function nextRound(r) { rd = r || rd + 1; beginRound(false); }
    function endRound(kind) {
      if (mode !== 'fight') return; mode = 'rend'; endT = 2.4;
      if (kind === 'win') { sc[0]++; setMsg('জিতলে! 🎉', 2.2); } else if (kind === 'lose') { sc[1]++; setMsg('হারলে', 2.2); } else setMsg('ড্র', 2.2);
      $('ftR').textContent = 'রাউন্ড ' + bn(rd) + ' · ' + bn(sc[0]) + '–' + bn(sc[1]);
    }
    function endMatch() {
      mode = 'mend'; var won = sc[0] > sc[1], L = $('ftLobby'); L.style.display = 'flex';
      L.innerHTML = '<h3>' + (won ? '🏆 তুমি জিতেছ!' : (sc[0] === sc[1] ? 'ড্র' : 'এবার হারলে')) + '</h3><p>' + bn(sc[0]) + ' – ' + bn(sc[1]) + '</p><div class="ftbtn"><button type="button" class="btn gbig" id="ftAgain">আরেকবার</button><button type="button" class="btn ghost block" id="ftQuit">বন্ধ করো</button></div>';
      if (won && o.reward && online) { try { o.reward('win', 'fight'); } catch (e) {} }
      $('ftAgain').onclick = function () { me = opp = null; mode = 'lobby'; pReady = false; ready = false; online = false; openT = performance.now(); pqChange = 0; pq = -1; lastQ = -1; lobby(); };
      $('ftQuit').onclick = close;
    }
    function dropMatch() {
      me = opp = null; mode = 'lobby'; pReady = false; ready = false; online = false; openT = performance.now(); pqChange = 0; pq = -1; lastQ = -1; koT = 0; cine = null;
      lobby('সঙ্গীর সংযোগ কেটে গেছে, লড়াই থামল। আবার চেষ্টা করো বা বটের সাথে অনুশীলন করো।');
    }
    function setMsg(t, s) { msg = t; msgT = s; }

    /* ---------- সিমুলেশন ---------- */
    function dirTo(a, b) { return b.x >= a.x ? 1 : -1; }
    function updateLocal(F, op, I, dt) {
      var c = CH[F.ch], m;
      F.t += dt; F.stt += dt; F.cd = Math.max(0, F.cd - dt);
      var ground = F.y >= GY - 0.01;
      if (F.st === 'ko') { F.vy += 900 * dt; F.y = Math.min(GY, F.y + F.vy * dt); if (F.y >= GY) { F.y = GY; F.vy = 0; } F.x += F.vx * dt; F.vx *= Math.pow(.02, dt); clampX(F); return; }
      F.vy += 900 * dt; F.y += F.vy * dt; if (F.y >= GY) { F.y = GY; F.vy = 0; ground = true; }
      if (F.st === 'hit') { F.stun -= dt; F.x += F.vx * dt; F.vx *= Math.pow(.03, dt); if (F.stun <= 0) { F.st = 'idle'; F.stt = 0; F.armor = false; } clampX(F); return; }
      if (F.atk) {
        m = c.m[F.atk.k]; F.atk.t += dt; var t = F.atk.t;
        if (F.atk.k === 'a2' && c.k === 'assassin') { if (t >= m.w && t <= m.w + m.a) F.vx = F.f * m.dash; else F.vx *= .6; }
        else if (F.atk.k === 'sp' && c.k === 'assassin') { if (!F.atk.fired && t >= m.w * .6) { F.atk.fired = true; F.x = op.x - op.f * 38; if (F.x < FLOOR_L || F.x > FLOOR_R) F.x = op.x + op.f * 38; F.f = dirTo(F, op); F.vis = 1; spark(F.x, F.y - 40, '#b48bff', 14); } F.vis = t < m.w * .6 ? Math.max(.1, 1 - t / (m.w * .6)) : 1; F.vx = 0; }
        else if (F.atk.k === 'a2' && m.pj && !F.atk.fired && t >= m.w) {
          F.atk.fired = true; var p = m.pj; F.pj.push({ id: ++F.pid, ty: p.ty, x: F.x + F.f * 22, y: p.ground ? GY - 9 : F.y - 44, vx: F.f * p.vx, dmg: m.dmg, kb: p.kb, stun: p.stun, r: p.r, life: p.life }); F.dirty = true; if (p.ty === 'fire') snd.fire();
        } else if (F.atk.k === 'sp' && c.k === 'berserker') { F.vx = 0; var i = Math.floor((t - m.w) / .2); if (i >= 0 && i < m.pulses && (t - m.w) - i * .2 < .03 && F.atk.pu !== i) { F.atk.pu = i; snd.swing(); F.dirty = true; fx.push({ k: 'R', x: F.x, y: F.y - 30, life: .38, t: 0, col: colOf(F) }); } }
        else if (F.atk.k !== 'a2' || c.k !== 'assassin') F.vx *= .5;
        F.x += F.vx * dt; clampX(F);
        if (t >= m.w + m.a + m.r) { F.atk = null; F.st = 'idle'; F.stt = 0; F.armor = false; F.vx = 0; F.vis = 1; }
        return;
      }
      /* মুক্ত অবস্থা */
      var mv = (I.r ? 1 : 0) - (I.l ? 1 : 0), blocking = ground && I.blk && !mv;
      if (blocking) { if (F.st !== 'blk') { F.st = 'blk'; F.stt = 0; F.dirty = true; } F.vx = 0; }
      else {
        if (mv && ground) { F.vx = mv * c.spd; if (F.st !== 'run') { F.st = 'run'; F.stt = 0; F.dirty = true; } }
        else if (ground) { F.vx = 0; if (F.st !== 'idle') { F.st = 'idle'; F.stt = 0; F.dirty = true; } }
        else { if (mv) F.vx = mv * c.spd * .9; if (F.st !== 'jump') { F.st = 'jump'; F.stt = 0; F.dirty = true; } }
      }
      if (I.pj > 0 && ground && !blocking) { I.pj = 0; F.vy = -c.jump; F.st = 'jump'; F.stt = 0; F.dirty = true; snd.jump(); }
      F.x += F.vx * dt; clampX(F);
      if (!F.atk && ground) F.f = dirTo(F, op);
      if (ground && !blocking) {
        if (I.ps > 0 && F.en >= 100) { startAtk(F, 'sp', op); I.ps = 0; I.pa = 0; I.pb = 0; } else if (I.pb > 0 && F.cd <= 0) { startAtk(F, 'a2', op); I.pb = 0; I.pa = 0; } else if (I.pa > 0) { startAtk(F, 'a1', op); I.pa = 0; }
      }
      /* দুই ফাইটার একে অপরের ভেতরে ঢুকবে না */
      var gap = 20; if (Math.abs(F.x - op.x) < gap && Math.abs(F.y - op.y) < 40) { F.x = op.x + (F.x >= op.x ? gap : -gap); clampX(F); }
    }
    function clampX(F) { F.x = Math.max(FLOOR_L, Math.min(FLOOR_R, F.x)); }
    function updateProj(F, dt) {
      F.pj = F.pj.filter(function (p) { p.x += p.vx * dt; p.life -= dt; return p.life > 0 && p.x > -20 && p.x < W + 20; });
    }
    function updateGhost(G, dt) {
      G.t += dt; G.stt += dt; G.x += (G.tgt.x - G.x) * Math.min(1, dt * 14); G.y += (G.tgt.y - G.y) * Math.min(1, dt * 14);
      if (G.atk) { G.atk.t += dt; if (G.atk.t >= total(G)) { G.atk = null; } }
      if (G.atk) { G.st = G.atk.k; G.stt = G.atk.t; } else { G.st = G.snapSt || 'idle'; if (G.st === 'a1' || G.st === 'a2' || G.st === 'sp') G.st = 'idle'; }
      if (G.atk && G.atk.k === 'sp' && CH[G.ch].k === 'berserker') { var gi = Math.floor((G.atk.t - CH[G.ch].m.sp.w) / .2); if (gi >= 0 && gi < 4 && G.atk.pu !== gi && (G.atk.t - CH[G.ch].m.sp.w) - gi * .2 < .1) { G.atk.pu = gi; fx.push({ k: 'R', x: G.x, y: G.y - 30, life: .38, t: 0, col: colOf(G) }); snd.swing(); } }
      G.vis = (G.atk && G.atk.k === 'sp' && CH[G.ch].k === 'assassin' && G.atk.t < CH[G.ch].m.sp.w * .6) ? .15 : 1;
      var now = performance.now(); G.pjv = G.gpj.map(function (p) { return { id: p.id, ty: p.ty, x: p.x + p.vx * Math.min(.25, (now - p.t) / 1000), y: p.y, r: p.r }; });
    }
    function colOf(F) { return F === me ? COL[myRole] : COL[opRole]; }
    function announce(F, k) {
      if (k === 'a1') return; var c = CH[F.ch], col = colOf(F);
      fx.push({ k: 'c', owner: F, text: c.names[k === 'a2' ? 1 : 2] + (k === 'sp' ? '!' : ''), col: col, big: k === 'sp', life: k === 'sp' ? 1.15 : .85, t: 0, off: 0 });
      if (k === 'sp') { cine = { who: F, t: 0, dur: .9, col: col, text: c.names[2], name: F.name }; fx.push({ k: 'R', x: F.x, y: F.y - 34, life: .55, t: 0, col: col }); }
      else fx.push({ k: 'r', x: F.x, y: F.y - 36, life: .28, t: 0, col: col });
    }
    function addCombo(byMe) {
      var now = performance.now(); if (combo.who === byMe && now - combo.t < 1400) combo.n++; else combo = { who: byMe, n: 1, t: now }; combo.t = now;
      if (combo.n >= 2) fx.push({ k: 'c', owner: byMe ? me : opp, text: 'কম্বো ×' + bn(combo.n), col: '#ffe07a', big: false, life: .8, t: 0, off: 22 });
    }
    function impact(x, y, col, dmg) {
      fx.push({ k: 's', x: x, y: y, col: col, life: .24, t: 0, sz: 16 + Math.min(22, dmg * 1.4) });
      spark(x, y, col, 10); spark(x, y, '#ffffff', 6);
    }
    function applyHit(D, info, A) {
      if (D.st === 'ko' || D.inv > 0) return false; var c = CH[D.ch], dir = A.x <= D.x ? 1 : -1, blocked = D.st === 'blk' && D.f === -dir, dmg = info.dmg, col = info.col || '#ffe07a';
      if (blocked) { dmg = Math.max(1, dmg * .18); D.vx = dir * 50; D.en = Math.min(100, D.en + 3); fx.push({ k: 'r', x: D.x - D.f * -10, y: D.y - 44, life: .3, t: 0, col: '#9fd0ff' }); spark(D.x + dir * -8, D.y - 44, '#cfe3ff', 8); pop(D.x, D.y - 96, 'ঠেকাল!', '#9fd0ff'); snd.block(); freeze = Math.max(freeze, .03); }
      else {
        D.en = Math.min(100, D.en + 7); D.flash = .13;
        if (!D.armor) { D.st = 'hit'; D.stt = 0; D.stun = info.stun; D.atk = null; D.vx = dir * info.kb; if (info.kb > 120) { D.vy = -160; } }
        impact(D.x, D.y - 44, col, info.dmg); snd.hit(); shake = Math.max(shake, info.dmg > 12 ? 9 : 5); freeze = Math.max(freeze, info.dmg > 12 ? .09 : .06);
        addCombo(!!info.byMe);
      }
      D.hp = Math.max(0, D.hp - dmg); D.hs++; D.ld = Math.round(dmg); D.dirty = true; pop(D.x, D.y - 80, '-' + Math.round(dmg), blocked ? '#cfe3ff' : (dmg > 12 ? '#ffd23f' : '#fff'));
      if (D.hp <= 0) { D.st = 'ko'; D.stt = 0; D.vx = dir * 170; D.vy = -240; D.atk = null; D.armor = false; snd.ko(); shake = 12; freeze = .3; koT = 1.5; }
      return true;
    }
    function opHit(G, d) { /* সঙ্গী মার খেল: নিজের ফোনে প্রভাব, শক্তি */
      impact(G.x, G.y - 44, colOf(me), d > 0 ? d : 6); G.flash = .13; snd.hit(); me.en = Math.min(100, me.en + 9); shake = Math.max(shake, 4); freeze = Math.max(freeze, .05); addCombo(true);
      if (d > 0) pop(G.x, G.y - 80, '-' + Math.round(d), d > 12 ? '#ffd23f' : '#fff');
    }
    function resolve(A, D) { /* A-এর আঘাত D-র গায়ে লাগে কি */
      var hb = hitboxOf(A); if (hb && !D.seen[hb.key] && over(hb, hurtOf(D))) { D.seen[hb.key] = 1; hb.col = colOf(A); hb.byMe = A === me; if (applyHit(D, hb, A)) { if (!A.ghost) { A.en = Math.min(100, A.en + 9); } } }
      var plist = A.ghost ? (A.pjv || []) : A.pj;
      plist.forEach(function (p) {
        if (D.seenP[A.ch + ':' + p.id]) return;
        var cc = CH[A.ch], mm = cc.m.a2; var box = { x1: p.x - p.r, x2: p.x + p.r, y1: p.y - p.r, y2: p.y + p.r };
        if (over(box, hurtOf(D))) {
          D.seenP[A.ch + ':' + p.id] = 1; var pp = mm.pj; applyHit(D, { dmg: mm.dmg, kb: pp.kb, stun: pp.stun, col: colOf(A), byMe: A === me }, { x: p.x - Math.sign(p.vx || 1) * 20 });
          if (!A.ghost) { A.pj = A.pj.filter(function (q) { return q.id !== p.id; }); A.en = Math.min(100, A.en + 9); } else { D.hid.push(p.id); }
          spark(p.x, p.y, pp.ty === 'fire' ? '#ff8a3c' : '#c89a5a', 12);
        }
      });
    }

    /* ---------- বট ---------- */
    function botInput(B, T, dt) {
      var I = { l: 0, r: 0, j: 0, blk: 0, a: 0, b: 0, s: 0, pa: 0, pb: 0, ps: 0, pj: 0 }; bot.t -= dt; var d = Math.abs(T.x - B.x), c = CH[B.ch], toward = T.x > B.x ? 1 : -1;
      if (bot.t <= 0) { bot.t = .1 + Math.random() * .16; bot.dec = { go: Math.random(), atk: Math.random(), blk: Math.random(), jmp: Math.random() }; }
      var dc = bot.dec || {}, reach = c.m.a1.reach + 12, tattack = T.atk && (T.st === 'a1' || T.st === 'a2' || T.st === 'sp');
      if (B.st === 'blk' && dc.blk < .6) I.blk = 1;
      if (tattack && d < 90 && dc.blk < bot.lvl * .8) { I.blk = 1; }
      else if (d > reach + (c.k === 'mage' ? 70 : 6)) { if (toward > 0) I.r = 1; else I.l = 1; if (dc.jmp < .04) I.pj = 1; }
      else if (d < reach - 16 && c.k !== 'berserker' && dc.go < .4) { if (toward > 0) I.l = 1; else I.r = 1; }
      if (!I.blk) {
        if (B.en >= 100 && (d < 90 || c.k === 'mage') && dc.atk < bot.lvl) I.ps = 1;
        else if (B.cd <= 0 && d > 70 && c.m.a2.pj && dc.atk < bot.lvl * .7) I.pb = 1;
        else if (B.cd <= 0 && c.k === 'assassin' && d > 40 && d < 120 && dc.atk < bot.lvl * .5) I.pb = 1;
        else if (d <= reach && dc.atk < bot.lvl) I.pa = 1;
      }
      return I;
    }

    /* ---------- দৃশ্য ---------- */
    function spark(x, y, col, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, s = 40 + Math.random() * 110; fx.push({ k: 'p', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: .45 + Math.random() * .25, t: 0, col: col, r: 1.5 + Math.random() * 2 }); } fx.push({ k: 'r', x: x, y: y, life: .25, t: 0, col: col }); }
    function pop(x, y, text, col) { fx.push({ k: 't', x: x, y: y, text: text, col: col, life: .8, t: 0 }); }
    function lerp(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }
    function ln(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }
    /* কোডে আঁকা ফাইটার (AG.Rig) + আলো, ছায়া, আঘাতের দাগ */
    function drawFighter(g, F, col, alpha) {
      var c = CH[F.ch], x = F.x, y = F.y, f = F.f, vis = F.vis == null ? 1 : F.vis, st = F.st, t = F.stt, T = F.t, aft = F.isAft, hot = F.flash > 0 && !aft;
      var tc = col === '#ffffff' ? colOf(F) : col, spin = 0, aura = false, slash = null;
      if (F.atk && st !== 'ko') {
        var m = c.m[st], act = m && t >= m.w && t <= m.w + m.a;
        if (st === 'a1') { if (act) slash = c.k === 'assassin' ? 'slashB' : 'slashR'; }
        else if (st === 'a2') { if (c.k === 'mage' && t >= m.w && t < m.w + .12) slash = 'burst'; else if (c.k === 'assassin' && t >= m.w && t <= m.w + m.a + .06) slash = 'slashB'; }
        else if (st === 'sp') { if (c.k === 'mage') aura = t < m.w + m.a; else if (c.k === 'assassin') { if (t >= m.w) slash = 'slashB'; } else { spin = t * 24; aura = true; } }
      }
      g.save(); g.globalAlpha = (alpha == null ? 1 : alpha) * vis;
      if (!aft) { var sw = 19 * (1 - (GY - y) / 220); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, GY + 2, sw, 4.5, 0, 0, 6.28); g.fill(); g.save(); g.strokeStyle = tc; g.globalAlpha *= .75; g.lineWidth = 1.8; g.shadowColor = tc; g.shadowBlur = 9; g.beginPath(); g.ellipse(x, GY + 2, sw + 7, 6, 0, 0, 6.28); g.stroke(); g.restore(); }
      if (aura) { g.save(); var ag = g.createRadialGradient(x, y - 55, 4, x, y - 55, 62); ag.addColorStop(0, 'rgba(255,255,255,.5)'); ag.addColorStop(.35, tc); ag.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .5 + .2 * Math.sin(T * 20); g.fillStyle = ag; g.beginPath(); g.arc(x, y - 55, 62, 0, 6.28); g.fill(); g.restore(); }
      var tipw = [x, y - 60], draw1 = function (add) {
        g.save(); g.translate(x, y); g.scale(f, 1);
        if (st === 'ko') { var k = Math.min(1, t / .4), ang = -1.5 * (1 - Math.pow(1 - k, 2.4)); g.translate(0, -5 * k); g.rotate(ang); g.translate(-6 * k, 0); }
        if (add) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .55; }
        var R = AG.Rig.draw(g, F, {}); g.restore();
        if (R && R.tip) tipw = [x + f * R.tip[0], y + R.tip[1]];
      };
      draw1(false); if (hot) draw1(true);
      g.restore();
      if (slash && !aft) { var fi = img('fx_' + slash + '.png'); if (fi) { g.save(); g.globalCompositeOperation = 'lighter'; var ss = slash === 'burst' ? 46 : 78, ww = ss, hh = ss * fi.naturalHeight / fi.naturalWidth; g.globalAlpha = .9; g.translate(x + f * (slash === 'burst' ? 52 : 34), y - 56); g.scale(f, 1); g.drawImage(fi, -ww / 2, -hh / 2, ww, hh); g.restore(); } }
      if (spin && !aft) { var fr = img('fx_slashR.png'); if (fr) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y - 55); g.rotate(spin * .6 + 1); g.globalAlpha = .75; g.drawImage(fr, -62, -30, 124, 60); g.rotate(3.14); g.drawImage(fr, -62, -30, 124, 60); g.restore(); } }
      if (st === 'blk' && !aft) { g.save(); var bx = x + f * 18, by = y - 50; g.globalCompositeOperation = 'lighter'; var bg = g.createRadialGradient(bx, by, 6, bx, by, 38); bg.addColorStop(0, 'rgba(120,200,255,.05)'); bg.addColorStop(.75, 'rgba(110,190,255,.28)'); bg.addColorStop(1, 'rgba(190,230,255,.85)'); g.fillStyle = bg; g.beginPath(); g.ellipse(bx, by, 22, 40, 0, 0, 6.28); g.fill(); g.restore(); }
      if (!aft && F.atk && st !== 'ko') { var mm = c.m[F.atk.k], on = F.atk.t >= mm.w * .6 && F.atk.t <= mm.w + mm.a + .08; if (on && !(c.k === 'mage' && F.atk.k !== 'a1')) { F.trail = F.trail || []; F.trail.push({ x: tipw[0], y: tipw[1], t: performance.now() }); if (F.trail.length > 40) F.trail.shift(); } }
    }
    function drawTrail(g, F, col) {
      if (!F.trail || !F.trail.length) return; var now = performance.now(); F.trail = F.trail.filter(function (q) { return now - q.t < 230; }); var n = F.trail.length; if (n < 2) return;
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = col; g.shadowBlur = 14;
      for (var i = 1; i < n; i++) {
        var a = F.trail[i - 1], b = F.trail[i], k = i / n, age = 1 - (now - b.t) / 230;
        g.strokeStyle = col; g.globalAlpha = Math.max(0, k * age * .95); g.lineWidth = 3 + 9 * k; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        g.strokeStyle = '#fff'; g.globalAlpha = Math.max(0, k * age); g.lineWidth = 1.2 + 3 * k; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      }
      g.restore();
    }
    function drawProj(g, p, col) {
      g.save(); g.shadowBlur = 18; var dir = Math.sign(p.vx || 1), R = p.r;
      if (p.ty === 'fire') {
        g.shadowColor = '#ff8a3c';
        for (var i = 5; i >= 1; i--) { g.globalAlpha = .32 / i * 2; g.fillStyle = i % 2 ? '#ff6a2a' : '#ffb347'; g.beginPath(); g.ellipse(p.x - dir * i * 7, p.y, R * 1.3 - i * 1.2, R * 1.1 - i, 0, 0, 6.28); g.fill(); }
        g.globalAlpha = 1; var gr = g.createRadialGradient(p.x, p.y, 1, p.x, p.y, R * 1.9); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, '#ffe08a'); gr.addColorStop(.65, '#ff8a3c'); gr.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, R * 1.9, 0, 6.28); g.fill();
        g.strokeStyle = col; g.lineWidth = 1.6; g.globalAlpha = .8; g.beginPath(); g.arc(p.x, p.y, R * 1.5, 0, 6.28); g.stroke();
        var fb = img('fx_fireball.png'); if (fb) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; var fw = R * 9, fh = fw * fb.naturalHeight / fb.naturalWidth; g.translate(p.x, p.y); g.scale(dir, 1); g.rotate(Math.sin(p.x * .08) * .08); g.drawImage(fb, -fw * .28, -fh / 2, fw, fh); }
      } else {
        g.shadowColor = '#ff5a4a'; var RR = R * 1.7; g.fillStyle = 'rgba(200,154,90,.55)'; g.beginPath(); g.ellipse(p.x, p.y + 4, RR * 1.2, RR * .8, 0, 0, 6.28); g.fill();
        g.strokeStyle = '#ffb070'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(p.x, p.y + 4, RR * 1.2, RR * .8, 0, dir > 0 ? -1.3 : Math.PI - 1.3 - 1.2, dir > 0 ? 1.3 : Math.PI + 1.3 - 1.2 + 2.4 - 1.2); g.stroke();
        g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.ellipse(p.x, p.y + 4, RR * 1.25, RR * .85, 0, 0, 6.28); g.stroke();
        var sk = img('fx_shock.png'); if (sk) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .95; var kw = RR * 4.2, kh = kw * sk.naturalHeight / sk.naturalWidth; g.translate(p.x, GY + 4); g.scale(dir, 1); g.drawImage(sk, -kw * .5, -kh * .9, kw, kh); }
      }
      g.restore();
    }
    function drawPillar(g, F) {
      var c = CH[F.ch]; if (!F.atk || F.atk.k !== 'sp' || c.k !== 'mage') return; var m = c.m.sp, t = F.atk.t; if (t > m.w + m.a + .12) return;
      var px = F.x + F.f * 85, act = t >= m.w, T = F.t; g.save();
      if (!act) { /* আগাম সংকেত: মাটিতে জ্বলন্ত বৃত্ত */ var k = t / m.w; g.strokeStyle = 'rgba(255,170,60,' + (.4 + .5 * Math.abs(Math.sin(T * 18))) + ')'; g.fillStyle = 'rgba(255,90,30,' + (.15 + .25 * k) + ')'; g.lineWidth = 2; g.shadowColor = '#ff8a3c'; g.shadowBlur = 16; g.beginPath(); g.ellipse(px, GY + 1, 34 * (.5 + .5 * k), 8, 0, 0, 6.28); g.fill(); g.stroke(); g.restore(); return; }
      var life = Math.min(1, (t - m.w) / .08), fade = t > m.w + m.a ? Math.max(0, 1 - (t - m.w - m.a) / .12) : 1, hgt = 160 * life; g.globalAlpha = fade; g.shadowColor = '#ff6a2a'; g.shadowBlur = 28;
      var pi = img('fx_pillar.png'); if (pi) { g.globalCompositeOperation = 'lighter'; var ph2 = hgt * 1.12, pw2 = ph2 * pi.naturalWidth / pi.naturalHeight * 1.15 * (1 + .06 * Math.sin(T * 30)); g.globalAlpha = fade; g.drawImage(pi, px - pw2 / 2, GY + 4 - ph2, pw2, ph2); g.drawImage(pi, px - pw2 * .36, GY + 4 - ph2 * .85, pw2 * .72, ph2 * .85); g.restore(); return; }
      [[34, '#d6281c'], [26, '#ff7a22'], [16, '#ffd36b'], [7, '#fffbe0']].forEach(function (L, li) {
        var hw = L[0]; g.fillStyle = L[1]; g.beginPath(); g.moveTo(px - hw, GY);
        for (var i = 0; i <= 8; i++) { var u = i / 8, wob = .78 + .22 * Math.sin(T * 26 + i * 1.9 + li); g.lineTo(px - hw + u * hw * 2, GY - hgt * wob * (1 - Math.abs(u - .5) * (.9 + li * .12)) - (i % 2 ? 12 : 0)); }
        g.lineTo(px + hw, GY); g.closePath(); g.fill();
      });
      g.fillStyle = '#ffe9a8'; for (var e = 0; e < 7; e++) { var ey = GY - ((T * 140 + e * 37) % 170), ex = px + Math.sin(T * 7 + e * 2.1) * 26; g.globalAlpha = fade * .8; g.beginPath(); g.arc(ex, ey, 1.6, 0, 6.28); g.fill(); }
      g.restore();
    }
    function drawBG(g, t, gy, camx) {
      var bi = img('bg' + bgI + '.jpg');
      if (bi) {
        var sc = Math.max(gy / (.8 * bi.naturalHeight), H / bi.naturalHeight), bw = bi.naturalWidth * sc, bh = bi.naturalHeight * sc, bx = -(bw - W) / 2 - (camx - 150) * .22, by = gy - .8 * bh; bx = Math.min(0, Math.max(W - bw, bx));
        g.drawImage(bi, bx, by, bw, bh); if (by > 0) { g.fillStyle = '#0b0820'; g.fillRect(0, 0, W, by + 2); }
        var vg = g.createLinearGradient(0, gy, 0, H); vg.addColorStop(0, 'rgba(10,5,30,0)'); vg.addColorStop(1, 'rgba(10,5,30,.55)'); g.fillStyle = vg; g.fillRect(0, gy, W, H - gy);
        g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, gy + .5); g.lineTo(W, gy + .5); g.stroke(); return;
      }
      var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#150f3a'); gr.addColorStop(.55, '#3b1b66'); gr.addColorStop(1, '#8a3470'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.8)'; for (var i = 0; i < 22; i++) { var sx = (i * 97) % W, sy = (i * 53) % 150, tw = .4 + .6 * Math.abs(Math.sin(t * 1.3 + i)); g.globalAlpha = tw * .8; g.fillRect(sx, sy, 1.6, 1.6); } g.globalAlpha = 1;
      g.fillStyle = '#ffe9a8'; g.shadowColor = '#ffe9a8'; g.shadowBlur = 30; g.beginPath(); g.arc(235, 56, 19, 0, 6.28); g.fill(); g.shadowBlur = 0;
      var ox = -(camx - 150) * .12; g.save(); g.translate(ox, 0); g.fillStyle = 'rgba(40,14,70,.75)'; g.beginPath(); g.moveTo(0, gy - 40); [[40, 150], [90, 190], [140, 140], [200, 185], [250, 130], [300, 175]].forEach(function (p) { g.lineTo(p[0], p[1] + 40); }); g.lineTo(W, gy - 40); g.lineTo(W, gy); g.lineTo(0, gy); g.fill(); g.restore();
      g.save(); g.translate(ox * 2, 0); g.fillStyle = 'rgba(25,8,45,.9)'; g.beginPath(); g.moveTo(0, gy - 14); for (var k = 0; k <= 10; k++) g.lineTo(k * 30, gy - 14 - (k % 2 ? 22 : 8) - (k % 3) * 6); g.lineTo(W, gy); g.lineTo(0, gy); g.fill(); g.restore();
      var gg = g.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, '#4a1d62'); gg.addColorStop(1, '#1c0b30'); g.fillStyle = gg; g.fillRect(0, gy, W, H - gy);
      g.strokeStyle = 'rgba(255,170,230,.7)'; g.lineWidth = 1.5; g.shadowColor = '#ff7ac8'; g.shadowBlur = 8; g.beginPath(); g.moveTo(0, gy + .5); g.lineTo(W, gy + .5); g.stroke(); g.shadowBlur = 0;
      g.strokeStyle = 'rgba(255,160,220,.12)'; g.lineWidth = 1; for (var j = 1; j < 8; j++) { g.beginPath(); g.moveTo(0, gy + j * j * 1.4); g.lineTo(W, gy + j * j * 1.4); g.stroke(); }
    }
    function toScr(x, y) { return [(x - cam.x) * cam.z + W / 2, (y - FY) * cam.z + SY]; }
    function render(tm, dt) {
      var g = cx; g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0); g.save();
      if (shake > .2) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
      var dist = me && opp ? Math.abs(me.x - opp.x) : 100, mid = me && opp ? (me.x + opp.x) / 2 : 150, tz = W / Math.max(196, Math.min(W, dist + 105)), tcx = mid, env = 0;
      if (cine) { env = Math.sin(Math.min(1, cine.t / cine.dur) * Math.PI); tz += .38 * env; tcx = mid * .45 + cine.who.x * .55; }
      if (koT > 0) tz += .22 * Math.min(1, koT);
      var k = Math.min(1, dt * 6); cam.z += (tz - cam.z) * k; cam.x += (tcx - cam.x) * k;
      var gy = SY + (GY - FY) * cam.z; drawBG(g, tm, gy, cam.x);
      if (cine) { g.fillStyle = 'rgba(8,4,26,' + (.55 * env) + ')'; g.fillRect(0, 0, W, H); }
      g.save(); g.translate(W / 2, SY); g.scale(cam.z, cam.z); g.translate(-cam.x, -FY);
      if (me && opp) {
        drawPillar(g, me); drawPillar(g, opp);
        var now = performance.now();
        [me, opp].forEach(function (F) {
          var c = CH[F.ch], col = colOf(F); F.aft = (F.aft || []).filter(function (a0) { return now - a0.t0 < 260; });
          if (F.atk && c.k === 'assassin' && ((F.atk.k === 'a2' && F.atk.t >= c.m.a2.w && F.atk.t <= c.m.a2.w + c.m.a2.a + .06))) { F.aft.push(Object.assign({}, F, { t0: now, aft: null, trail: null, isAft: true, flash: 0 })); }
          F.aft.forEach(function (a0) { drawFighter(g, a0, col, .35 * (1 - (now - a0.t0) / 260)); });
        });
        var order = me.x < opp.x ? [me, opp] : [opp, me];
        order.forEach(function (F) { drawFighter(g, F, colOf(F)); });
        drawTrail(g, me, colOf(me)); drawTrail(g, opp, colOf(opp));
        me.pj.forEach(function (p) { drawProj(g, p, colOf(me)); }); (opp.ghost ? (opp.pjv || []) : opp.pj).forEach(function (p) { drawProj(g, p, colOf(opp)); });
      }
      fx.forEach(function (e) {
        var a = 1 - e.t / e.life; g.globalAlpha = Math.max(0, a);
        if (e.k === 'p') { g.fillStyle = e.col; g.shadowColor = e.col; g.shadowBlur = 6; g.beginPath(); g.arc(e.x, e.y, e.r, 0, 6.28); g.fill(); g.shadowBlur = 0; }
        else if (e.k === 'r') { g.strokeStyle = e.col; g.lineWidth = 2.4; g.shadowColor = e.col; g.shadowBlur = 8; g.beginPath(); g.arc(e.x, e.y, 6 + e.t / e.life * 34, 0, 6.28); g.stroke(); g.shadowBlur = 0; }
        else if (e.k === 'R') { g.strokeStyle = e.col; g.lineWidth = 5 * a + 1; g.shadowColor = e.col; g.shadowBlur = 16; g.beginPath(); g.arc(e.x, e.y, 10 + e.t / e.life * 90, 0, 6.28); g.stroke(); g.shadowBlur = 0; }
        else if (e.k === 's' && img('fx_burst.png')) { var bi = img('fx_burst.png'), bs = e.sz * 2.6 * (.45 + e.t / e.life * .8); g.globalCompositeOperation = 'lighter'; g.translate(e.x, e.y); g.rotate(e.x * .37); g.drawImage(bi, -bs / 2, -bs * bi.naturalHeight / bi.naturalWidth / 2, bs, bs * bi.naturalHeight / bi.naturalWidth); g.rotate(-e.x * .37); g.translate(-e.x, -e.y); g.globalCompositeOperation = 'source-over'; g.fillStyle = e.col; g.globalAlpha = .45 * a; g.beginPath(); g.arc(e.x, e.y, e.sz * .6, 0, 6.28); g.fill(); }
        else if (e.k === 's') { var sz = e.sz * (.5 + e.t / e.life), sp = 10; g.fillStyle = e.col; g.shadowColor = e.col; g.shadowBlur = 16; g.beginPath(); for (var i = 0; i < sp * 2; i++) { var an = i / (sp * 2) * 6.283 + e.t * 3, rr = i % 2 ? sz * .36 : sz; g.lineTo(e.x + Math.cos(an) * rr, e.y + Math.sin(an) * rr); } g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e.x, e.y, sz * .32, 0, 6.28); g.fill(); g.shadowBlur = 0; }
        else if (e.k === 't') { g.fillStyle = e.col; g.font = '900 ' + (/-/.test(e.text) ? 28 : 16) + 'px Atma, sans-serif'; g.textAlign = 'center'; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 4.5; g.strokeText(e.text, e.x, e.y - e.t * 40); g.fillText(e.text, e.x, e.y - e.t * 40); }
        else if (e.k === 'c' && e.owner) { var pp = Math.min(1, e.t / .12), sc2 = e.big ? 1.45 : 1, fs = Math.round((e.big ? 19 : 14) * (.7 + .3 * pp)); g.font = '900 ' + fs + 'px Atma, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,4,30,.85)'; g.shadowColor = e.col; g.shadowBlur = 12; var tx = e.owner.x, ty = e.owner.y - 100 - e.t * 16 - (e.off || 0); g.strokeText(e.text, tx, ty); g.fillStyle = e.col; g.fillText(e.text, tx, ty); g.shadowBlur = 0; }
        g.globalAlpha = 1;
      });
      g.restore();
      /* পর্দার ওপরের স্তর: নাম-ফলক, সিনেমা-ব্যানার, K.O. */
      if (me && opp && mode !== 'lobby') {
        [me, opp].forEach(function (F) {
          var P = toScr(F.x, F.y - 98), nm = F.name + (F === me ? ' (তুমি)' : ''), col = colOf(F); g.font = '800 10px Atma, sans-serif'; var tw = g.measureText(nm).width + 12, px = Math.max(tw / 2 + 2, Math.min(W - tw / 2 - 2, P[0])), py = Math.max(14, P[1] - 8);
          if (F.st === 'ko') return; g.globalAlpha = .92; g.fillStyle = 'rgba(8,4,26,.72)'; g.strokeStyle = col; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px - tw / 2 + 5, py - 8); g.lineTo(px + tw / 2 - 5, py - 8); g.quadraticCurveTo(px + tw / 2, py - 8, px + tw / 2, py - 3); g.lineTo(px + tw / 2, py + 3); g.quadraticCurveTo(px + tw / 2, py + 8, px + tw / 2 - 5, py + 8); g.lineTo(px - tw / 2 + 5, py + 8); g.quadraticCurveTo(px - tw / 2, py + 8, px - tw / 2, py + 3); g.lineTo(px - tw / 2, py - 3); g.quadraticCurveTo(px - tw / 2, py - 8, px - tw / 2 + 5, py - 8); g.fill(); g.stroke();
          g.fillStyle = col; g.textAlign = 'center'; g.fillText(nm, px, py + 3.5); g.beginPath(); g.moveTo(px - 3.5, py + 8.5); g.lineTo(px + 3.5, py + 8.5); g.lineTo(px, py + 13); g.fill(); g.globalAlpha = 1;
        });
      }
      if (cine) {
        var kk = Math.min(1, cine.t / cine.dur), ow = toScr(cine.who.x, cine.who.y - 40), by = 112;
        g.save(); g.globalAlpha = env * .55; g.strokeStyle = cine.col; g.lineWidth = 2; for (var li = 0; li < 18; li++) { var an = li / 18 * 6.283 + tm * .6, r1 = 40 + (li * 37 % 50), r2 = r1 + 90; g.beginPath(); g.moveTo(ow[0] + Math.cos(an) * r1, ow[1] + Math.sin(an) * r1); g.lineTo(ow[0] + Math.cos(an) * r2, ow[1] + Math.sin(an) * r2); g.stroke(); } g.restore();
        var slide = (kk < .2 ? (1 - kk / .2) * -W : (kk > .8 ? (kk - .8) / .2 * W : 0)), left = cine.who.x < (me.x + opp.x) / 2 ? 1 : -1; slide *= left;
        g.save(); g.translate(slide, 0); var bg = g.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, 'rgba(8,4,26,0)'); bg.addColorStop(.12, 'rgba(8,4,26,.82)'); bg.addColorStop(.88, 'rgba(8,4,26,.82)'); bg.addColorStop(1, 'rgba(8,4,26,0)'); g.fillStyle = bg; g.fillRect(0, by - 26, W, 54);
        g.fillStyle = cine.col; g.globalAlpha = .9; g.fillRect(0, by - 26, W, 2); g.fillRect(0, by + 26, W, 2); g.globalAlpha = 1;
        g.textAlign = 'center'; g.font = '700 11px Atma, sans-serif'; g.fillStyle = '#fff'; g.globalAlpha = .85; g.fillText(cine.name, W / 2, by - 9); g.globalAlpha = 1;
        g.font = '900 25px Atma, sans-serif'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.6)'; g.shadowColor = cine.col; g.shadowBlur = 18; g.strokeText(cine.text, W / 2, by + 17); g.fillStyle = cine.col; g.fillText(cine.text, W / 2, by + 17); g.restore();
      }
      if (koT > 0) { var kp = Math.min(1, (1.5 - koT) / .15), fs2 = 70 + (1 - kp) * 60; g.save(); g.globalAlpha = Math.min(1, koT * 2); g.font = '900 ' + fs2 + 'px Atma, sans-serif'; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#fff'; g.shadowColor = '#ff2a4a'; g.shadowBlur = 30; g.strokeText('K.O.', W / 2, 150); g.fillStyle = '#ff2a4a'; g.fillText('K.O.', W / 2, 150); g.restore(); }
      g.restore();
    }
    function hud() {
      if (!me || !opp) return;
      $('ftH0').style.width = Math.max(0, me.hp / me.mhp * 100) + '%'; $('ftH1').style.width = Math.max(0, opp.hp / opp.mhp * 100) + '%'; $('ftH0').textContent = Math.max(0, Math.round(me.hp)); $('ftH1').textContent = Math.max(0, Math.round(opp.hp));
      $('ftE0').style.width = me.en + '%'; $('ftE1').style.width = (opp.en || 0) + '%'; $('ftE0').parentNode.classList.toggle('full', me.en >= 100);
      $('ftSb').classList.toggle('rdy', me.en >= 100); $('ftT').textContent = bn(Math.max(0, Math.ceil(tleft)));
      var m = $('ftMsg'); if (cdn > 0 && mode === 'count') { var n = Math.ceil(cdn - .2); m.textContent = n > 0 ? bn(n) : 'লড়াই!'; m.className = 'ft-msg show big'; } else if (msgT > 0) { m.textContent = msg; m.className = 'ft-msg show'; } else m.className = 'ft-msg';
    }

    /* ---------- মূল লুপ ---------- */
    var lastCd = 4;
    function frame(ts) {
      if (!alive) return; raf = requestAnimationFrame(frame); var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; var tm = ts / 1000;
      shake *= Math.pow(.003, dt); msgT = Math.max(0, msgT - dt); koT = Math.max(0, koT - dt);
      var rdt = dt; if (freeze > 0) { freeze -= dt; dt = 0; }
      if (cine) { cine.t += rdt; if (cine.t >= cine.dur) cine = null; }
      if (me && opp) [me, opp].forEach(function (F) { F.flash = Math.max(0, (F.flash || 0) - rdt); });
      if (me && opp) {
        if (mode === 'count') {
          cdn -= dt; var n = Math.ceil(cdn - .2); if (n !== lastCd && n >= 0) { lastCd = n; (n > 0 ? snd.beep : snd.go)(); }
          if (cdn <= 0) { mode = 'fight'; lastCd = 4; }
          updateLocal(me, opp, { l: 0, r: 0 }, dt); if (!opp.ghost) updateLocal(opp, me, { l: 0, r: 0 }, dt); else updateGhost(opp, dt);
        } else if (mode === 'fight' || mode === 'rend') {
          var I = mode === 'fight' ? inp : { l: 0, r: 0 };
          updateLocal(me, opp, I, dt); updateProj(me, dt);
          if (opp.ghost) updateGhost(opp, dt); else { updateLocal(opp, me, mode === 'fight' ? botInput(opp, me, dt) : {}, dt); updateProj(opp, dt); }
          if (mode === 'fight') {
            if (opp.ghost) resolve(opp, me); else { resolve(opp, me); resolve(me, opp); }
            tleft -= dt;
            var meDead = me.hp <= 0, opDead = opp.hp <= 0;
            if (meDead || opDead) endRound(meDead && opDead ? 'draw' : (opDead ? 'win' : 'lose'));
            else if (tleft <= 0) endRound(Math.abs(me.hp / me.mhp - opp.hp / opp.mhp) < .005 ? 'draw' : (me.hp / me.mhp > opp.hp / opp.mhp ? 'win' : 'lose'));
          } else { endT -= dt; if (endT <= 0) { if (sc[0] >= 2 || sc[1] >= 2 || rd >= 3) endMatch(); else nextRound(rd + 1); } }
        }
        ['pa', 'pb', 'ps', 'pj'].forEach(function (k) { inp[k] = Math.max(0, inp[k] - dt); });
        if (online) { send(false); var silent = performance.now() - pqChange; if (silent > 4000 && pqChange && mode !== 'mend' && mode !== 'lobby') { setMsg('সঙ্গীর সংযোগ নেই…', .3); } if (silent > 15000 && pqChange && (mode === 'fight' || mode === 'rend' || mode === 'count')) { dropMatch(); } }
      }
      if (me && opp && mode !== 'lobby') me.pj.concat(opp.ghost ? (opp.pjv || []) : opp.pj).forEach(function (p) { if (p.ty === 'fire') { if (Math.random() < .9) fx.push({ k: 'p', x: p.x, y: p.y + (Math.random() - .5) * 8, vx: -Math.sign(p.vx || 1) * 25, vy: -25 - Math.random() * 30, life: .32, t: 0, col: Math.random() < .5 ? '#ffb347' : '#ff6a2a', r: 2 + Math.random() * 2.4 }); } else if (Math.random() < .6) fx.push({ k: 'p', x: p.x, y: GY - 2, vx: -Math.sign(p.vx || 1) * 20, vy: -30 - Math.random() * 30, life: .4, t: 0, col: '#c89a5a', r: 1.8 + Math.random() * 2 }); });
      fx = fx.filter(function (e) { e.t += rdt; if (e.k === 'p') { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 260 * dt; } return e.t < e.life; });
      render(tm, rdt); hud();
    }

    function close() {
      if (!alive) return; alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); unsubs.forEach(function (u) { try { u(); } catch (e) {} });
      document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('resize', fit);
      try { if (dc) dc.close(); if (pc) pc.close(); } catch (e) {} dc = null; pc = null;
      try { if (S && S.calls && S.calls.remove && o.pid) { S.calls.remove(myDoc).catch(function () {}); S.calls.remove('fs_' + o.me).catch(function () {}); } } catch (e) {}
      if (root.parentNode) root.parentNode.removeChild(root); if (o.onClose) o.onClose();
    }
    $('ftX').onclick = close;
    if (o.pid && S && S.calls && S.calls.listen) { try { var un = S.calls.listen(pDoc, ingest); if (un) unsubs.push(un); } catch (e) {} }
    lobby(); raf = requestAnimationFrame(frame);
    return { close: close, _t: function () { return { me: me, opp: opp, mode: function () { return mode; }, sc: sc, onRemote: onRemote, inp: inp }; } };
  }
  AG.Fight = { open: open, CH: CH };
})(window.AG);
