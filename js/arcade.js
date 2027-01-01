/* লাইভ মিনি গেমের কাঠামো: লবি, আমন্ত্রণ, দুজনের "রেডি", গণনা, সিঙ্ক, ফলাফল ও রিম্যাচ।
   নেট: Firestore-এর calls সংগ্রহে প্রত্যেকের নিজের ছোট ডকুমেন্ট (ar_<uid>) + সম্ভব হলে সরাসরি ফোন-থেকে-ফোন (WebRTC)।
   স্কোর যাচাই: খেলা শেষে প্রত্যেকে নিজের চালের তালিকা পাঠায়; সঙ্গীর ফোন সেটা আবার চালিয়ে আসল স্কোর হিসাব করে। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var A = AG.ArcadeGames, G = A.G, W = A.W, H = A.H, esc = AG.esc, bn = AG.bn;
  var active = null;

  /* ---------- শব্দ ---------- */
  var ac;
  function tone(f, d, type, vol, at) {
    try {
      if (AG.store.get('ag-gsfx', 'on') === 'off') return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      var o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + (at || 0);
      o.type = type || 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.start(t0); o.stop(t0 + d + 0.03);
    } catch (e) {}
  }
  var snd = {
    good: function () { tone(660, 0.07, 'triangle', 0.06); tone(990, 0.09, 'triangle', 0.05, 0.05); },
    bad: function () { tone(180, 0.16, 'sawtooth', 0.05); },
    tick: function () { tone(520, 0.05, 'sine', 0.04); },
    go: function () { [523, 784].forEach(function (f, i) { tone(f, 0.12, 'triangle', 0.06, i * 0.09); }); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.07, i * 0.1); }); },
    lose: function () { [440, 370, 311, 247].forEach(function (f, i) { tone(f, 0.18, 'sine', 0.05, i * 0.12); }); }
  };

  /* ---------- যাচাই ও পুনরায় চালানো ---------- */
  /* একটা চাল নিয়ম মেনে চলে কি না দেখে; যে চাল ঢোকে সেটাই তালিকায় যায় */
  function feed(sim, gm, t, args) {
    if (t < 0 || t > gm.dur) return null;
    if (sim._lt != null && t < sim._lt + gm.gap) return null;
    var r = sim.act(t, args); if (r === null || r === undefined) return null;
    sim._lt = t; return r || {};
  }
  function replay(gm, seed, acts, endT) {
    var s = gm.sim(seed); s._lt = null;
    if (Array.isArray(acts)) for (var i = 0; i < acts.length && i < 4000; i++) { var a = acts[i]; if (!Array.isArray(a) || a.length < 1) continue; feed(s, gm, (+a[0]) | 0, a.slice(1).map(function (v) { return +v || 0; })); }
    s.adv(Math.min(Math.max(0, endT | 0), gm.dur)); return s;
  }
  function fmtSc(gm, sc) { if (gm.id === 'maze') return sc >= 1000 ? 'পৌঁছেছে ✓' : 'বাকি ' + bn(Math.max(0, 500 - sc)) + ' ধাপ'; return bn(sc); }

  /* ---------- খেলা খোলা ---------- */
  function open(o) {
    var gm = G[o.game]; if (!gm) return null; if (o.dur) { gm = Object.assign({}, gm, { dur: o.dur }); }
    if (active) active.close();
    var S = o.S, online = !!(o.pid && S && S.calls && S.calls.put && S.calls.listen), practice = false;
    var alive = true, timers = [], unsubs = [], raf = 0, openT = performance.now();
    var mode = 'lobby'; /* lobby | wait | count | play | wrap | result */
    var myDoc = 'ar_' + o.me, pDoc = 'ar_' + (o.pid || 'x'), offerer = String(o.me) < String(o.pid || '~');
    var q = 0, seed = 0, myMid = 0, hm = 0, goMid = 0, rdy = 0, lastMid = 0, ps = null, psT = 0, pqSeen = -1, pqCh = 0, lastQ = -1, viaDc = false;
    var peerFin = null, myFinStr = '', myFinEnd = 0, myFinSc = 0, ak = 0, peerAcked = false, lastSend = 0, lastFs = 0, lastSc = -1;
    var sim = null, log = [], ui = {}, t0 = 0, tNow = 0, fx = [], cdn = 0, bot = null, modeT = performance.now(), note = '', shake = 0;
    var prev = gm.sim(7), best = +AG.store.get('ag-arbest-' + gm.id, '0') || 0, myNm = o.myname || 'তুমি', opNm = o.pname || 'সঙ্গী';

    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    var root = document.createElement('div'); root.className = 'ar ar-' + gm.id; root.style.setProperty('--c1', gm.c1); root.style.setProperty('--c2', gm.c2);
    root.innerHTML = '<div class="ar-top"><button type="button" class="ar-x" id="arX" aria-label="বন্ধ করো">✕</button>' +
      '<div class="ar-hud"><div class="ar-p me"><small id="arN0"></small><b id="arS0">০</b></div><div class="ar-time" id="arT">' + bn(Math.round(gm.dur / 1000)) + '</div><div class="ar-p op"><small id="arN1"></small><b id="arS1">০</b></div></div></div>' +
      '<div class="ar-stage" id="arStage"><canvas id="arCv"></canvas><div class="ar-cd" id="arCd"></div><div class="ar-net" id="arNet" hidden></div><div class="ar-lobby" id="arLb"></div></div>' +
      '<div class="ar-ctl" id="arCtl"></div>';
    document.body.appendChild(root);
    var $ = function (id) { return root.querySelector('#' + id); }, cv = $('arCv'), cx = cv.getContext('2d'), dpr = 1, sc0 = 1;
    $('arN0').textContent = myNm; $('arN1').textContent = opNm;
    function fit() {
      var st = $('arStage'), w = st.clientWidth, h = st.clientHeight; if (!w || !h) return; dpr = Math.min(2, window.devicePixelRatio || 1);
      sc0 = Math.min(w / W, h / H); cv.style.width = Math.round(W * sc0) + 'px'; cv.style.height = Math.round(H * sc0) + 'px'; cv.width = Math.round(W * sc0 * dpr); cv.height = Math.round(H * sc0 * dpr);
    }
    window.addEventListener('resize', fit); later(fit, 0); later(fit, 300);

    /* ---------- নেট ---------- */
    var pc = null, dc = null, mySid = '', lastSid = '', sigUn = null, answered = false;
    function dcOpen() { return !!(dc && dc.readyState === 'open'); }
    function snap() {
      var d = { g: gm.id, q: ++q, ph: mode === 'result' || mode === 'count' ? mode : mode, rdy: rdy, mid: myMid, hm: hm, go: goMid, ak: ak, at: Date.now() };
      if (mode === 'count' || mode === 'play' || mode === 'wrap' || mode === 'result') { d.sd = seed; d.sc = sim ? sim.sc() : 0; }
      if ((mode === 'wrap' || mode === 'result') && myFinStr && !peerAcked) { d.fa = myFinStr; d.fe = myFinEnd; d.fsc = myFinSc; }
      return d;
    }
    function send(force) {
      if (!online || !alive) return; var now = performance.now();
      var every = mode === 'play' ? (dcOpen() ? 160 : 700) : mode === 'wrap' || mode === 'result' ? 1200 : 1500;
      if (!force && now - lastSend < every) return;
      if (mode === 'play' && !force && sim && sim.sc() === lastSc && now - lastSend < 1500) return;
      lastSend = now; lastSc = sim ? sim.sc() : 0; var d = snap();
      if (dcOpen()) { try { dc.send(JSON.stringify(d)); } catch (e) {} if (!force && now - lastFs < 3500) return; }
      lastFs = now; try { S.calls.put(myDoc, d).catch(function () {}); } catch (e) {}
    }
    function ingest(d, fromDc) {
      if (!d || !alive) return;
      if (typeof d.q === 'number') { if (d.q <= lastQ && lastQ - d.q < 400) return; lastQ = d.q; }
      if (d.g !== gm.id) { ps = { g: d.g, q: d.q, rdy: 0, ph: d.ph }; psT = performance.now(); return; }
      if (d.q !== pqSeen) { pqSeen = d.q; pqCh++; } psT = performance.now(); ps = d; if (fromDc) viaDc = true;
      onPeer();
    }
    function peerLive() { return !!ps && pqCh >= 2 && performance.now() - psT < 7000; }
    function gather(c) { return new Promise(function (res) { if (c.iceGatheringState === 'complete') return res(); var t = setTimeout(res, 2500); c.addEventListener('icegatheringstatechange', function () { if (c.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); }); }
    function newPc() { var c = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] }); return c; }
    function chSetup(ch) { dc = ch; ch.onmessage = function (ev) { var d; try { d = JSON.parse(ev.data); } catch (e) { return; } ingest(d, true); }; ch.onclose = function () { if (dc === ch) dc = null; }; }
    function startP2P() {
      if (!online || !window.RTCPeerConnection || dcOpen() || !S.calls.remove) return; var mySig = 'as_' + o.me;
      try {
        if (!sigUn) {
          sigUn = S.calls.listen('as_' + o.pid, function (d) {
            if (!d || !alive) return;
            if (!offerer && d.t === 'offer' && d.sid !== lastSid && Date.now() - (d.at || 0) < 60000) {
              lastSid = d.sid; try { if (pc) pc.close(); } catch (e) {} dc = null; pc = newPc(); pc.ondatachannel = function (e) { chSetup(e.channel); }; var c = pc;
              c.setRemoteDescription({ type: 'offer', sdp: d.sdp }).then(function () { return c.createAnswer(); }).then(function (a) { return c.setLocalDescription(a); }).then(function () { return gather(c); })
                .then(function () { return S.calls.put(mySig, { t: 'answer', sid: d.sid, sdp: c.localDescription.sdp, at: Date.now() }); }).catch(function () {});
            } else if (offerer && d.t === 'answer' && d.sid === mySid && !answered && pc) { answered = true; pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }).catch(function () {}); }
          });
          if (sigUn) unsubs.push(sigUn);
        }
        if (offerer) {
          try { if (pc) pc.close(); } catch (e) {} dc = null; answered = false; mySid = String(Date.now()) + Math.random().toString(36).slice(2, 6); pc = newPc(); chSetup(pc.createDataChannel('a', { ordered: true }));
          var c2 = pc, sid = mySid; c2.createOffer().then(function (of) { return c2.setLocalDescription(of); }).then(function () { return gather(c2); })
            .then(function () { return S.calls.put(mySig, { t: 'offer', sid: sid, sdp: c2.localDescription.sdp, at: Date.now() }); }).catch(function () {});
        }
      } catch (e) {}
    }

    /* ---------- সঙ্গীর খবর পেলে ---------- */
    function onPeer() {
      if (!ps) return;
      if (mode === 'wait' && ps.rj && ps.rj === myMid && myMid) { rdy = 0; mode = 'lobby'; hm = 0; send(true); lobby(opNm + ' এখন খেলতে চাইছে না। পরে আবার ডেকে দেখো।'); return; }
      if (mode === 'wait') handshake();
      if (ps.ph === 'bye' && (mode === 'count' || mode === 'play' || mode === 'wrap')) { cancel('সঙ্গী ম্যাচ ছেড়ে গেছেন। ম্যাচ বাতিল হলো।'); return; }
      if ((mode === 'play' || mode === 'wrap' || mode === 'result' || mode === 'count') && ps.sd === seed && ps.fa && !peerFin) {
        var acts = null; try { acts = JSON.parse(ps.fa); } catch (e) {}
        if (acts) {
          var s2 = replay(gm, seed, acts, ps.fe | 0); peerFin = { s: s2, sc: s2.sc(), claim: ps.fsc, end: ps.fe | 0, bad: Math.abs((+ps.fsc || 0) - s2.sc()) > 1 };
          ak = seed; send(true);
          if (mode === 'play' && gm.finished && gm.finished(s2)) endPlay();
          if (mode === 'wrap') showResult();
        }
      }
      if (ps.ak === seed && myFinStr) peerAcked = true;
      if (mode === 'result' || mode === 'wrap') updHud();
    }
    function handshake() {
      if (mode !== 'wait' || !peerLive() || !ps.rdy || ps.g !== gm.id) return;
      if (offerer) { if (ps.hm === myMid && myMid) { goMid = myMid; startMatch(myMid); } }
      else {
        if (ps.mid && ps.mid > lastMid && ps.mid !== hm && ps.ph === 'wait') { hm = ps.mid; send(true); }
        if (hm && ps.go === hm && ps.mid === hm) startMatch(hm);
      }
    }

    /* ---------- পর্দার লেখা ---------- */
    function lobby(msg) {
      var L = $('arLb'); L.style.display = 'flex'; if (msg !== undefined) note = msg;
      var live = online && peerLive() && ps.rdy && ps.g === gm.id && ps.ph === 'wait' && mode === 'lobby';
      L.innerHTML = '<div class="ar-lb"><div class="ar-ico">' + gm.ico + '</div><h3>' + esc(gm.t) + '</h3><p class="ar-sub">' + esc(gm.sub) + '</p>' +
        '<ol>' + gm.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
        (live ? '<p class="ar-inv">💌 ' + esc(opNm) + ' তোমাকে ডাকছে!</p>' : '') +
        (online ? '<button type="button" class="btn gbig" id="arGo"' + (mode === 'wait' ? ' disabled' : '') + '>' + (mode === 'wait' ? 'সঙ্গীর অপেক্ষা…' : live ? '✔ রাজি, খেলি' : esc(opNm) + '-র সাথে খেলো') + '</button>' + (live ? '<button type="button" class="btn ghost block" id="arNo">✖ এখন না</button>' : '') : '<p class="ar-st">সঙ্গী যোগ দিলে দূর থেকে একসাথে খেলা যাবে।</p>') +
        '<button type="button" class="btn ghost block" id="arPr">একা অনুশীলন (বটের সাথে)</button>' +
        (note ? '<p class="ar-st">' + esc(note) + '</p>' : '') + (best ? '<small class="ar-best">তোমার সেরা স্কোর: ' + esc(fmtSc(gm, best)) + '</small>' : '') + '</div>';
    }
    function hideLobby() { $('arLb').style.display = 'none'; }
    function setCd(t) { var e = $('arCd'); e.textContent = t || ''; e.classList.toggle('on', !!t); }
    function updHud() {
      var mine = sim ? (sim.show && mode === 'play' ? sim.show(tNow) : sim.sc()) : 0, opp = 0;
      if (practice && bot) opp = bot.at(Math.min(tNow, gm.dur)); else if (peerFin) opp = peerFin.sc; else if (ps && ps.sd === seed) opp = +ps.sc || 0;
      $('arS0').textContent = fmtSc(gm, mine); $('arS1').textContent = fmtSc(gm, opp);
      var left = Math.max(0, Math.ceil((gm.dur - tNow) / 1000)); $('arT').textContent = mode === 'play' ? bn(left) : mode === 'count' ? bn(Math.round(gm.dur / 1000)) : $('arT').textContent;
      $('arT').classList.toggle('low', mode === 'play' && left <= 5);
    }

    /* ---------- শুরু ---------- */
    function pressReady() {
      if (!online) { toastMsg('সঙ্গী যোগ দিলে তবেই দূর থেকে খেলা যাবে'); return; }
      rdy = 1; mode = 'wait'; modeT = performance.now(); hm = 0; goMid = 0; peerFin = null; peerAcked = false;
      myMid = offerer ? Math.max(Date.now(), lastMid + 1) : 0; startP2P(); send(true); if (!o.auto) { try { o.notify && o.notify(); } catch (e) {} } lobby('আমন্ত্রণ পাঠানো হয়েছে। ' + opNm + ' রাজি হলে খেলা শুরু হবে।');
    }
    function toastMsg(t) { try { o.toast && o.toast(t); } catch (e) {} }
    function startMatch(sd) {
      seed = sd; lastMid = sd; mode = 'count'; modeT = performance.now(); sim = gm.sim(seed); sim._lt = null; log = []; fx = []; ui = {}; cdn = 3.4; peerFin = null; peerAcked = false; myFinStr = ''; ak = 0; tNow = 0; lastSc = -1;
      hideLobby(); $('arCtl').innerHTML = gm.ctl === 'dpad' ? dpadHtml() : ''; if (gm.ctl === 'dpad') bindDpad(); fit();
      if (online && !practice) { send(true); startP2P(); }
      updHud();
    }
    function startPractice() {
      practice = true; rdy = 0; bot = makeBot(); startMatch((Date.now() % 1000000) + 1); practice = true;
    }
    function makeBot() {
      var f = gm.bot * (0.82 + Math.random() * 0.3), tb = 38000 + Math.random() * 12000;
      return { at: function (t) {
        if (gm.id === 'maze') { var d0 = sim ? sim.dist[0] : 40; return t < tb ? 500 - Math.round(d0 * (1 - t / tb)) : 1000 + Math.round((60000 - tb) / 10); }
        return Math.round(f * Math.min(1, t / gm.dur) * (t >= gm.dur ? 1 : 1 + 0.08 * Math.sin(t / 900))); }, tb: tb };
    }
    function endPlay() {
      if (mode !== 'play') return; var e = Math.min(tNow, gm.dur); sim.adv(e); myFinEnd = e; myFinStr = JSON.stringify(log); myFinSc = sim.sc(); tNow = e;
      mode = 'wrap'; modeT = performance.now(); updHud(); if (ui.hold != null) ui.hold = null; ui.run = null;
      if (practice || !online) { showResult(); return; }
      setCd('সঙ্গীর ফলাফলের অপেক্ষা…'); send(true); if (peerFin) showResult();
    }
    function showResult() {
      if (mode !== 'wrap' && mode !== 'result') return; var mine = myFinSc, opp, vs = '', mism = false;
      if (practice || !online) { opp = bot ? bot.at(gm.id === 'maze' ? Math.min(myFinEnd, bot.tb + 1) : gm.dur) : 0; if (gm.id === 'maze' && myFinEnd < gm.dur && !sim.fin) opp = bot.at(myFinEnd); } else { if (!peerFin) return; opp = peerFin.sc; mism = peerFin.bad; }
      if (mode === 'result') return; mode = 'result'; modeT = performance.now(); setCd(''); updHud();
      var win = mine > opp, draw = mine === opp, name = practice || !online ? 'বট' : opNm;
      if (mine > best) { best = mine; try { AG.store.set('ag-arbest-' + gm.id, String(mine)); } catch (e) {} }
      if (win) { snd.win(); try { AG.burst && AG.burst(['🎉', '💗', '✨', '🏆']); } catch (e) {} } else if (!draw) snd.lose();
      if (win && online && !practice) { try { o.reward && o.reward('win', 'ar:' + gm.id + ':' + seed); } catch (e) {} } else if (draw && online && !practice) { try { o.reward && o.reward('draw', 'ar:' + gm.id + ':' + seed); } catch (e) {} }
      var L = $('arLb'); L.style.display = 'flex';
      L.innerHTML = '<div class="ar-lb res"><div class="ar-big">' + (draw ? '🤝 ড্র হয়েছে' : win ? '🏆 তুমি জিতেছ!' : '🎉 ' + esc(name) + ' জিতেছে') + '</div>' +
        '<div class="ar-scs"><div class="' + (win ? 'w' : '') + '"><small>' + esc(myNm) + '</small><b>' + esc(fmtSc(gm, mine)) + '</b></div><div class="' + (!win && !draw ? 'w' : '') + '"><small>' + esc(name) + '</small><b>' + esc(fmtSc(gm, opp)) + '</b></div></div>' +
        (online && !practice ? '<p class="ar-st">✔ দুজনের স্কোর চালের তালিকা থেকে যাচাই করা হয়েছে' + (mism ? '<br>⚠ সঙ্গীর পাঠানো স্কোর মেলেনি, তাই যাচাই করা স্কোরটাই ধরা হয়েছে' : '') + '</p>' : '') +
        '<button type="button" class="btn gbig" id="arAgain">' + (online && !practice ? 'আবার খেলো (রিম্যাচ)' : 'আবার খেলো') + '</button><button type="button" class="btn ghost block" id="arBack">← তালিকায় ফিরি</button></div>';
      send(true);
    }
    function cancel(msg) {
      if (mode === 'lobby') return; mode = 'lobby'; rdy = 0; hm = 0; goMid = 0; sim = null; peerFin = null; myFinStr = ''; practice = false; $('arCtl').innerHTML = ''; setCd(''); $('arNet').hidden = true; send(true); lobby(msg); updHud();
    }
    function rematch() {
      mode = 'lobby'; rdy = 0; hm = 0; goMid = 0; peerFin = null; myFinStr = ''; peerAcked = false; ak = 0; sim = null; tNow = 0; $('arCtl').innerHTML = ''; $('arS0').textContent = bn(0); $('arS1').textContent = bn(0); $('arT').textContent = bn(Math.round(gm.dur / 1000));
      if (online && !practice) { pressReady(); } else { practice = false; startPractice(); }
    }

    /* ---------- চাল ---------- */
    function doFeed(t, args) {
      if (!sim || mode !== 'play' || log.length > 3900) return null; var r = feed(sim, gm, t, args); if (!r) return null; log.push([t].concat(args)); effect(r); return r;
    }
    function effect(r) {
      var now = performance.now() + (r.d || 0);
      if (r.d) { setTimeout(function () { if (r.k === 'pop') snd.good(); else tone(420, 0.05, 'sine', 0.04); }, r.d); }
      else if (r.k === 'bad' || r.k === 'bomb') { snd.bad(); shake = now + 220; try { navigator.vibrate && navigator.vibrate(25); } catch (e) {} } else if (r.k === 'pop' || r.k === 'good' || r.k === 'cut' || r.k === 'perfect') snd.good(); else if (r.k === 'tap') tone(420, 0.05, 'sine', 0.04);
      if (r.pts && r.x != null) fx.push({ x: r.x, y: r.y, t: now, txt: (r.pts > 0 ? '+' : '') + r.pts, bad: r.pts < 0, c: r.c });
      else if (r.k === 'perfect') fx.push({ x: r.x, y: 200, t: now, txt: 'দারুণ!', c: 2 });
    }
    function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function nowT() { return Math.floor(performance.now() - t0); }
    function trailPush(p) { if (!gm.trail) return; ui.trail = ui.trail || []; ui.trail.push([p[0], p[1], nowT()]); if (ui.trail.length > 14) ui.trail.shift(); }
    cv.addEventListener('pointerdown', function (e) {
      if (mode !== 'play') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} ui.down = 1; var p = pt(e); trailPush(p);
      var a = gm.inp.down && gm.inp.down(p[0], p[1], ui, sim); if (a) doFeed(nowT(), a);
    });
    cv.addEventListener('pointermove', function (e) {
      if (mode !== 'play' || !ui.down) return; e.preventDefault(); var p = pt(e); trailPush(p);
      var a = gm.inp.move && gm.inp.move(p[0], p[1], ui, sim); if (a) doFeed(nowT(), a);
    });
    function up(e) {
      if (!ui.down) return; ui.down = 0; if (mode !== 'play') return; var p = pt(e);
      var a = gm.inp.up && gm.inp.up(p[0], p[1], ui, sim); if (a) doFeed(nowT(), a);
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function () { ui.down = 0; });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    function dpadHtml() { return '<div class="ar-dp"><button type="button" data-d="0" aria-label="ওপরে">▲</button><button type="button" data-d="3" aria-label="বামে">◀</button><button type="button" data-d="1" aria-label="ডানে">▶</button><button type="button" data-d="2" aria-label="নিচে">▼</button></div>'; }
    function bindDpad() {
      var c = $('arCtl');
      c.addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-d]'); if (!b) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} ui.hold = +b.dataset.d; ui.run = null; ui.lm = -999; b.classList.add('on'); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { c.addEventListener(ev, function (e) { var b = e.target.closest('[data-d]'); if (b) b.classList.remove('on'); ui.hold = null; }); });
    }
    var KM = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
    function kd(e) { if (gm.id !== 'maze' || !(e.key in KM)) return; ui.hold = KM[e.key]; ui.run = null; e.preventDefault(); }
    function ku(e) { if (e.key in KM) ui.hold = null; }
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);

    /* ---------- ফ্রেম ---------- */
    function drawFx(g) {
      var now = performance.now(); fx = fx.filter(function (f) { return now - f.t < 650; });
      fx.forEach(function (f) {
        if (now < f.t) return; var p = (now - f.t) / 650; g.globalAlpha = 1 - p;
        if (!f.bad && f.c != null) { var col = A.SOLID[f.c % 6]; g.fillStyle = col; for (var i = 0; i < 8; i++) { var an = i * 0.785 + p, rr0 = 8 + p * 34; g.beginPath(); g.arc(f.x + Math.cos(an) * rr0, f.y + Math.sin(an) * rr0, 3.4 * (1 - p), 0, 6.3); g.fill(); } }
        g.font = '800 ' + (f.txt.length > 3 ? 18 : 22) + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(f.txt, f.x, f.y - 18 - p * 30); g.fillStyle = f.bad ? '#dc2626' : '#16a34a'; g.fillText(f.txt, f.x, f.y - 18 - p * 30); g.globalAlpha = 1;
      });
    }
    function frame() {
      if (!alive) return; raf = requestAnimationFrame(frame);
      var g = cx, now = performance.now(); g.setTransform(sc0 * dpr, 0, 0, sc0 * dpr, 0, 0);
      if (shake > now) g.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
      if (mode === 'count') {
        var dtc = Math.min(0.1, (now - (ui.lf || now)) / 1000); ui.lf = now; cdn -= dtc; var n = Math.ceil(cdn - 0.4); if (cdn > 0.4) { if (n !== ui.cn) { ui.cn = n; snd.tick(); } setCd(bn(n)); } else if (cdn > 0) setCd('শুরু!'); else { setCd(''); mode = 'play'; modeT = now; t0 = now; snd.go(); }
        sim.draw(g, 0, ui); updHud();
      } else if (mode === 'play') {
        tNow = Math.min(gm.dur, Math.floor(now - t0)); sim.adv(tNow);
        if (gm.tick) gm.tick(ui, tNow, sim, function (d) { return doFeed(tNow, [d]); });
        sim.draw(g, tNow, ui); drawFx(g); updHud(); send(false);
        if (tNow >= gm.dur || (gm.finished && gm.finished(sim))) endPlay();
      } else if ((mode === 'wrap' || mode === 'result') && sim) { sim.draw(g, tNow, ui); drawFx(g); }
      else prev.draw(g, Math.floor(now / 8) % 2000, {});
    }

    /* ---------- ঘড়ি: সংযোগ দেখা ও হার্টবিট ---------- */
    var tk = setInterval(function () {
      if (!alive) return; if (online) { handshake(); send(false); if (mode === 'lobby' && ps) { var l = online && peerLive() && ps.rdy && ps.g === gm.id && ps.ph === 'wait'; if (l !== !!ui.inv) { ui.inv = l; lobby(); } } }
      if (online && !practice && (mode === 'play' || mode === 'wrap' || mode === 'count')) {
        var sil = ps ? performance.now() - psT : performance.now() - modeT, net = $('arNet');
        if (sil > 9000) { net.hidden = false; net.textContent = '📡 সঙ্গীর সংযোগ খুঁজছি…'; } else net.hidden = true;
        if (sil > 28000) cancel('সঙ্গীর সাথে সংযোগ পাওয়া যাচ্ছে না। ম্যাচ বাতিল হলো।');
        if (mode === 'wrap' && performance.now() - modeT > 45000) cancel('সঙ্গীর ফলাফল আসেনি। ম্যাচ বাতিল হলো।');
      }
      if (mode === 'wait' && performance.now() - modeT > 180000) { rdy = 0; mode = 'lobby'; send(true); lobby('কেউ যোগ দেয়নি। আবার চেষ্টা করো।'); }
    }, 400);
    timers.push(tk);

    function close() {
      if (!alive) return; var was = mode; alive = false; cancelAnimationFrame(raf); clearInterval(tk); timers.forEach(clearTimeout); unsubs.forEach(function (u) { try { u(); } catch (e) {} });
      document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('resize', fit);
      if (online) { try { S.calls.put(myDoc, { g: gm.id, q: ++q + 1000, ph: 'bye', rdy: 0, at: Date.now() }).catch(function () {}); setTimeout(function () { try { S.calls.remove(myDoc).catch(function () {}); S.calls.remove('as_' + o.me).catch(function () {}); } catch (e) {} }, 1500); } catch (e) {} }
      try { if (dc) dc.close(); if (pc) pc.close(); } catch (e) {} dc = null; pc = null;
      if (root.parentNode) root.parentNode.removeChild(root); if (active === api) active = null; if (o.onClose) o.onClose();
    }
    $('arX').onclick = close;
    $('arLb').addEventListener('click', function (e) {
      if (e.target.closest('#arGo')) { pressReady(); return; }
      if (e.target.closest('#arNo')) { reject(ps, S, o.me); note = 'তুমি আমন্ত্রণ না করে দিয়েছ।'; lobby(); return; }
      if (e.target.closest('#arPr')) { startPractice(); return; }
      if (e.target.closest('#arAgain')) { rematch(); return; }
      if (e.target.closest('#arBack')) { close(); }
    });
    if (online) { try { var un = S.calls.listen(pDoc, function (d) { ingest(d, false); }); if (un) unsubs.push(un); } catch (e) {} }
    lobby(); updHud(); raf = requestAnimationFrame(frame);
    if (o.auto && online) pressReady();
    var api = { close: close, game: gm.id, _t: function () { return { cdn: function () { return cdn; }, lf: function () { return ui.lf; }, now: nowT, mode: function () { return mode; }, sim: function () { return sim; }, log: function () { return log; }, doFeed: doFeed, ps: function () { return ps; }, peerFin: function () { return peerFin; }, seed: function () { return seed; }, ui: ui, root: root }; } };
    active = api; return api;
  }

  function reject(d, S, me) {
    try { (S || null) && S.calls.put('ar_' + me, { g: d.g, q: 1e9 + (Date.now() % 1e7), ph: 'rej', rdy: 0, rj: d.mid, at: Date.now() }).catch(function () {}); } catch (e) {}
  }
  function bar(html, yes, no) {
    var el = document.createElement('div'); el.className = 'ar-inv-bar';
    el.innerHTML = '<span>' + html + '</span><button type="button" data-y="1">✔ রাজি</button><button type="button" data-n="1" class="n">✖ না</button>';
    el.onclick = function (e) { if (e.target.closest('[data-y]')) { hide(); yes && yes(); } else if (e.target.closest('[data-n]')) { hide(); no && no(); } };
    function hide() { if (el.parentNode) el.parentNode.removeChild(el); }
    document.body.appendChild(el); try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) {} return hide;
  }
  /* ---------- আমন্ত্রণ: সঙ্গী "রেডি" করলে যেকোনো পর্দায় ব্যানার ---------- */
  function watch(ctx) {
    var un = null, cur = null, lastQ = -1, lastT = 0, seen = 0, last = null, bar = null, dismissed = 0;
    function hide() { if (bar && bar.hide) bar.hide(); bar = null; }
    function show(d) {
      if (bar || active) return; var gm = G[d.g]; if (!gm) return;
      var hd = bar = { hide: null };
      hd.hide = bar_('💌 <b>' + esc(ctx.partnerName() || 'সঙ্গী') + '</b> তোমাকে <b>' + esc(gm.t) + '</b> খেলতে ডাকছে', function () {
        bar = null; try { ctx.go && ctx.go('play'); } catch (x) {} open({ S: ctx.S, me: ctx.me, pid: ctx.partnerId(), pname: ctx.partnerName(), myname: ctx.myName(), game: d.g, reward: ctx.reward, toast: ctx.toast, auto: true });
      }, function () { dismissed = d.mid; bar = null; reject(d, ctx.S, ctx.me); });
    }
    function attach() {
      var p = ctx.partnerId && ctx.partnerId(); if (!ctx.S || !ctx.S.calls || !ctx.S.calls.listen || !p || p === cur) return;
      if (un) { try { un(); } catch (e) {} } cur = p; lastQ = -1; seen = 0; last = null;
      un = ctx.S.calls.listen('ar_' + p, function (d) {
        last = d; if (!d) { hide(); return; } if (d.q !== lastQ) { lastQ = d.q; lastT = performance.now(); seen++; }
        if (d.rdy && d.ph === 'wait' && d.mid && d.mid !== dismissed && seen >= 2) show(d); else if (!d.rdy || d.ph !== 'wait') hide();
      });
    }
    setInterval(function () { attach(); if (bar && performance.now() - lastT > 6000) hide(); }, 3000); attach();
  }

  var bar_ = bar;
  AG.Arcade = { bar: bar, open: open, watch: watch, replay: replay, feed: feed, G: G, LIST: A.LIST, active: function () { return active; } };
})(window.AG);
