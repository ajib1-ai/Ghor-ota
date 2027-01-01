/* দূরের খেলা: দুজনে আলাদা ফোনে বসে একসাথে খেলা। অবস্থা Firestore-এর games সংগ্রহে থাকে, দুজনের ফোনেই সঙ্গে সঙ্গে দেখা যায়। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var esc = AG.esc, bn = AG.bn;

  AG.createPlay = function (ctx) {
    var S = ctx.S, me = ctx.me, root = ctx.root || document.createElement('div');
    var docs = {}, sub = 'menu', raf = 0, last = 0, myOn = false, heat = 0, full = false, rounds = 0, lastVib = 0, burstFor = 0;
    var local = function () { return !!(AG.Mode && AG.Mode.get() === 'same'); };
    var lm = null, lt = null, ld = null, lp = {};
    var nmA = function () { return ctx.myName ? ctx.myName() : 'তুমি'; };
    var nmB = function () { return ctx.partnerName() || 'সঙ্গী'; };
    var nmS = function (i) { return i ? nmB() : nmA(); };
    var pid = function () { return ctx.partnerId(); };
    var pname = function () { return ctx.partnerName(); };
    var G = function (id, d) { return S.set('games', id, d).catch(ctx.fail); };
    var rnd = function (n, not) { var i; do { i = Math.floor(Math.random() * n); } while (n > 1 && i === not); return i; };

    var MENU = [
      ['mind', '🔮', 'মন পড়া', 'একই প্রশ্নে দুজনে গোপনে উত্তর দাও। একসাথে খুলবে। মিলে গেলে 🔥'],
      ['td', '🎯', 'সত্য ও সাহস', 'পালা করে একজন বাছেন, অন্যজন সত্যি বলেন বা সাহস দেখাও'],
      ['touch', '🫶', 'একসাথে ছোঁয়া', 'দুজনেই একসাথে আঙুল চেপে ধরলে তাপ বাড়ে, ফোন কাঁপে'],
      ['dice', '🎲', 'শেয়ার পাশা', 'একজন ঘোরালে দুজনের পর্দায় একই ফল আসে']
    ];

    function waiting() { if (local()) return ''; return waiting0(); }
    function waiting0() { return '<div class="panel"><div class="empty"><h3>সঙ্গী এখনো যোগ দেননি</h3><p>সঙ্গী ঘরে যোগ দিলে এই খেলাগুলো একসাথে খেলা যাবে।</p></div></div>'; }
    function back() { return '<button class="btn ghost" type="button" data-sub="menu">← খেলার তালিকা</button>'; }

    /* ---------- মেনু ---------- */
    function pendingFor(k) {
      var p = pid(); if (!p) return false;
      if (k === 'mind') { var m = docs.mind; return !!(m && !(docs['mind_a_' + me] && docs['mind_a_' + me].round === m.round)); }
      if (k === 'td') { var t = docs.td; return !!(t && t.to === me && (t.phase === 'choose' || t.phase === 'do')); }
      if (k === 'touch') { var o = docs['touch_' + p]; return !!(o && o.on && Date.now() - o.on < 15000); }
      return false;
    }
    function menu() {
      var md = AG.Mode.get(), note = md === 'same' ? 'একই ফোনে পালা করে খেলো। যার পালা শেষ, সে ফোনটা সঙ্গীর হাতে দেবে।' : md === 'far' ? 'আলাদা জায়গায় থেকেও একসাথে খেলা যায়। সাথে কল চালু রাখলে আরও জমবে। 📞' : 'দুজনের ফোনেই অ্যাপ খোলা থাকলে একসাথে খেলা যায়। পাশে আছো, তাই ছোঁয়ার খেলাটা সত্যিই ছুঁয়ে খেলো।';
      var h = AG.Mode.box() + '<p class="sec-sub">' + note + '</p><div class="stack">';
      MENU.forEach(function (g) {
        h += '<button class="gamecard" type="button" data-sub="' + g[0] + '"><span class="gem">' + g[1] + '</span><span class="gtx"><b>' + g[2] + '</b><small>' + g[3] + '</small></span>' + (pendingFor(g[0]) ? '<i class="dot"></i>' : '') + '</button>';
      });
      return h + '</div>';
    }

    /* ---------- মন পড়া ---------- */
    function mind() {
      if (local()) return mindL();
      var p = pid(); if (!p) return waiting();
      var m = docs.mind, h = '<div class="stack">';
      if (!m) return h + '<div class="panel stack"><h3>মন পড়া</h3><p class="help">একই প্রশ্ন দুজনেই পাবে। নিজের উত্তর গোপনে বেছে নাও। দুজনে দিলে একসাথে খুলবে।</p><button class="btn" type="button" data-act="mindStart">🔮 শুরু করো</button></div>' + back() + '</div>';
      var Q = AG.Intim.mind[m.q] || AG.Intim.mind[0], mine = docs['mind_a_' + me], his = docs['mind_a_' + p];
      var iAns = mine && mine.round === m.round, heAns = his && his.round === m.round;
      h += '<div class="panel stack"><div class="scoreline"><span>প্রশ্ন ' + bn(m.round) + '</span><span>🔥 মিল ' + bn(m.matches || 0) + '/' + bn(m.rounds || 0) + '</span></div><div class="game-card"><p>' + esc(Q[0]) + '</p></div>';
      if (!iAns) {
        h += '<div class="opts">' + Q[1].map(function (o, i) { return '<button class="opt" type="button" data-opt="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="help" style="text-align:center">' + (heAns ? esc(pname()) + ' উত্তর দিয়ে ফেলেছেন। এবার তোমার পালা।' : 'তোমার উত্তর সঙ্গী দেখবেন না, দুজনে দিলে একসাথে খুলবে।') + '</p>';
      } else if (!heAns) {
        h += '<div class="reveal"><div class="me"><small>তুমি</small><b>' + esc(Q[1][mine.v]) + '</b></div><div class="him lock"><small>' + esc(pname()) + '</small><b>উত্তর দিচ্ছেন…</b></div></div><p class="help" style="text-align:center">অপেক্ষা করো, সঙ্গী উত্তর দিলেই খুলবে।</p>';
      } else {
        var ok = mine.v === his.v;
        h += '<div class="reveal"><div class="me"><small>তুমি</small><b>' + esc(Q[1][mine.v]) + '</b></div><div class="him"><small>' + esc(pname()) + '</small><b>' + esc(Q[1][his.v]) + '</b></div></div><div class="verdict ' + (ok ? 'yes' : '') + '">' + (ok ? '🔥 মিলে গেছে! দুজনেই একই চেয়েছেন' : '💗 মেলেনি, কিন্তু এবার একে অপরের ইচ্ছাটা জানলেন') + '</div>' +
          '<button class="btn" type="button" data-act="mindNext" data-ok="' + (ok ? 1 : 0) + '">পরের প্রশ্ন →</button><button class="btn ghost" type="button" data-act="mindSend">💌 চ্যাটে এটা নিয়ে কথা বলি</button>';
        if (ok && burstFor !== m.round * 10 + 1) { burstFor = m.round * 10 + 1; setTimeout(function () { AG.burst(['🔥', '💗']); }, 200); }
      }
      return h + '</div>' + back() + '</div>';
    }

    /* ---------- সত্য ও সাহস ---------- */
    /* একই কার্ড বারবার না আসার জন্য: দেখা কার্ডগুলো মনে রাখি, সব শেষ হলে আবার শুরু */
    function tdRole(u) { return ctx.roleOf ? ctx.roleOf(u) : ''; }
    function td() {
      if (local()) return tdL();
      var p = pid(); if (!p) return waiting();
      var t = docs.td, h = '<div class="stack">';
      if (!t) return h + '<div class="panel stack"><h3>সত্য ও সাহস</h3><p class="help">শুরুতে তুমি সঙ্গীকে বাছাই করতে দেবে। তারপর পালা করে চলবে।</p><button class="btn" type="button" data-act="tdStart">🎯 শুরু করো</button></div>' + back() + '</div>';
      var mineTurn = t.to === me, who = (mineTurn ? 'তুমি' : pname()), whoIco = (tdRole(t.to) && AG.roleIco) ? AG.roleIco(tdRole(t.to), 18) + ' ' : '';
      h += '<div class="panel stack"><div class="scoreline"><span>পালা: ' + whoIco + esc(who) + '</span><span>রাউন্ড ' + bn(t.round || 1) + '</span></div>';
      if (t.phase === 'choose') {
        h += mineTurn ? '<div class="game-card"><p>তোমার পালা। কী বাছবে?</p></div><div class="opts two"><button class="opt" type="button" data-tdk="truth">💬 সত্য</button><button class="opt" type="button" data-tdk="dare">🎯 সাহস</button></div>'
          : '<div class="game-card"><p>' + esc(pname()) + ' সত্য না সাহস বাছছেন…</p></div>';
      } else {
        h += '<div class="game-card"><small>' + (t.kind === 'truth' ? '💬 সত্য' : '🎯 সাহস') + '</small><p>' + esc(t.card) + '</p></div>';
        if (t.phase === 'do') {
          h += mineTurn ? (t.kind === 'truth' ? '<textarea class="input" id="tdAns" rows="2" maxlength="240" placeholder="তোমার উত্তর (চাইলে লেখো)"></textarea>' : '') + '<button class="btn" type="button" data-act="tdDone">' + (t.kind === 'truth' ? 'উত্তর দিলাম ✅' : 'করলাম ✅') + '</button><button class="btn ghost" type="button" data-act="tdChange">🔄 বদলাও (💎২)</button><button class="btn ghost" type="button" data-act="tdSkip">এবার থাক</button>'
            : '<p class="help" style="text-align:center">' + esc(pname()) + '-র জন্য অপেক্ষা…</p>';
        } else {
          h += '<div class="verdict ' + (t.skipped ? '' : 'yes') + '">' + (t.skipped ? '🤍 এবার থাক, আরেকবার' : (t.ans ? '💬 ' + esc(t.ans) : '✅ করা হয়েছে')) + '</div>';
          h += '<button class="btn" type="button" data-act="tdNext">পরের পালা →</button>';
        }
      }
      return h + '</div>' + back() + '</div>';
    }

    /* ---------- একসাথে ছোঁয়া ---------- */
    function pOn() { if (local()) return Object.keys(lp).length >= 2; var o = docs['touch_' + pid()]; return !!(o && o.on && Date.now() - o.on < 60000); }
    function touch() {
      var p = pid(); if (!p && !local()) return waiting();
      return (local() ? '<div class="panel"><p class="help" style="text-align:center">একই পর্দায় দুজন দুই আঙুলে একসাথে হৃদয়টা চেপে ধরো।</p></div>' : '') + '<div class="stack"><div class="panel stack" style="text-align:center"><h3>একসাথে ছোঁয়া</h3><p class="help">নিচের হৃদয়ে আঙুল চেপে ধরে রাখো। সঙ্গীও একই সময়ে ধরলে তাপ বাড়বে, ফোন কাঁপবে। ছেড়ে দিলে ঠান্ডা হবে।</p>' +
        '<div class="touchwrap"><div class="tpad" id="touchPad" role="button" aria-label="চেপে ধরো"><svg viewBox="0 0 24 24" width="84" height="84" aria-hidden="true"><path fill="currentColor" d="' + AG.heartPath + '"/></svg></div></div>' +
        '<div class="meter"><i id="touchBar"></i></div><p class="tmsg" id="touchMsg">&nbsp;</p><p class="help">পূর্ণ হয়েছে <b id="touchCount">' + bn(rounds) + '</b> বার</p></div>' + back() + '</div>';
    }
    function bindTouch() {
      var pad = document.getElementById('touchPad'); if (!pad) return;
      var press = function (e) { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) {} if (local()) { lp[e.pointerId] = 1; myOn = true; return; } setMine(true); };
      var rel = function (e) { if (local()) { if (e) delete lp[e.pointerId]; myOn = Object.keys(lp).length > 0; return; } setMine(false); };
      pad.addEventListener('pointerdown', press); pad.addEventListener('pointerup', rel); pad.addEventListener('pointercancel', rel); pad.addEventListener('lostpointercapture', rel);
      pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function setMine(on) { if (local()) { myOn = on; if (!on) lp = {}; return; } if (myOn === on) return; myOn = on; G('touch_' + me, { on: on ? Date.now() : 0 }); }
    function tick(ts) {
      var bar = document.getElementById('touchBar'); if (!bar) { raf = 0; return; }
      var dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      var both = myOn && pOn();
      if (both && !full) heat = Math.min(1, heat + dt * 0.13); else if (!both) { heat = Math.max(0, heat - dt * 0.08); if (full && heat < 0.2) full = false; }
      bar.style.width = Math.round(heat * 100) + '%';
      var pad = document.getElementById('touchPad'), msg = document.getElementById('touchMsg');
      if (pad) { pad.style.setProperty('--h', heat.toFixed(2)); pad.classList.toggle('on', myOn); pad.classList.toggle('both', both); }
      if (msg) msg.textContent = full ? '🔥 তাপ পূর্ণ! ছেড়ে একটু জিরিয়ে নাও' : both ? (heat > 0.7 ? 'আরও একটু, ধরে রাখো…' : 'দুজনেই ছুঁয়ে আছেন 🔥') : myOn ? pname() + ' এখনো ধরেননি, ডাকো 💌' : pOn() ? pname() + ' ছুঁয়ে আছেন। তুমিও ধরো!' : 'আঙুল চেপে ধরো';
      if (both) { var now = Date.now(); if (now - lastVib > 350) { lastVib = now; try { navigator.vibrate && navigator.vibrate(15 + Math.round(heat * 45)); } catch (x) {} } }
      if (heat >= 1 && !full) {
        full = true; rounds++; var c = document.getElementById('touchCount'); if (c) c.textContent = bn(rounds);
        try { navigator.vibrate && navigator.vibrate([120, 60, 120, 60, 240]); } catch (x) {}
        AG.burst(['🔥', '💗', '🫶']);
      }
      raf = requestAnimationFrame(tick);
    }
    function stopTouch() { cancelAnimationFrame(raf); raf = 0; if (myOn) setMine(false); heat = 0; full = false; }

    /* ---------- শেয়ার পাশা ---------- */
    function dice() {
      var p = pid(); if (!p && !local()) return waiting();
      var d = local() ? ld : docs.dice, h = '<div class="stack"><div class="panel stack"><h3>শেয়ার পাশা</h3><p class="help">যে কেউ ঘোরাও, দুজনের পর্দায় একই ফল আসবে। ফল ধরে ফোনে বা কলে খেলো।</p>';
      if (d) h += '<small class="help">' + (local() ? 'পাশা ঘুরল' : (d.by === me ? 'তুমি' : esc(pname())) + ' ঘুরিয়েছেন') + '</small><div class="dice-res"><div><small>কোথায়</small><b>' + esc(d.where) + '</b></div><div><small>কী</small><b>' + esc(d.what) + '</b></div><div><small>কেমন করে</small><b>' + esc(d.twist) + '</b></div></div>';
      return h + '<button class="btn" type="button" data-act="diceRoll">🎲 পাশা ঘোরাও</button></div>' + back() + '</div>';
    }

    /* ---------- এক ফোনে: মন পড়া ---------- */
    function mindL() {
      var h = '<div class="stack">';
      if (!lm) return h + '<div class="panel stack"><h3>মন পড়া (এক ফোনে)</h3><p class="help">একই প্রশ্নে দুজনে পালা করে গোপনে উত্তর দেবে। একজন বাছলে ফোন ঢেকে অন্যজনকে দেবে। শেষে একসাথে খুলবে। মিলে গেলে 🔥</p><button class="btn" type="button" data-act="lmStart">শুরু করো</button></div>' + back() + '</div>';
      var Q = AG.Intim.mind[lm.q] || AG.Intim.mind[0];
      h += '<div class="panel stack"><div class="scoreline"><span>প্রশ্ন ' + bn(lm.round) + '</span><span>🔥 মিল ' + bn(lm.matches) + '/' + bn(lm.rounds) + '</span></div><div class="game-card"><small>প্রশ্ন</small><p>' + esc(Q[0]) + '</p></div>';
      if (lm.step === 'a1' || lm.step === 'a2') {
        var who = lm.step === 'a1' ? 0 : 1;
        h += '<p class="help" style="text-align:center"><b>' + esc(nmS(who)) + '</b>, এখন তোমার পালা। সঙ্গী যেন পর্দা না দেখে 🙈</p><div class="opts">' + Q[1].map(function (o, i) { return '<button class="opt" type="button" data-lopt="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>';
      } else if (lm.step === 'pass') {
        h += '<div class="game-card"><p>📱 ফোনটা এবার <b>' + esc(nmB()) + '</b>-কে দাও। উত্তর ঢাকা আছে।</p></div><button class="btn" type="button" data-act="lmGo">আমি ' + esc(nmB()) + ', উত্তর দেব</button>';
      } else {
        var ok = lm.a1 === lm.a2;
        h += '<div class="reveal"><div class="me"><small>' + esc(nmA()) + '</small><b>' + esc(Q[1][lm.a1]) + '</b></div><div class="him"><small>' + esc(nmB()) + '</small><b>' + esc(Q[1][lm.a2]) + '</b></div></div><div class="verdict ' + (ok ? 'yes' : '') + '">' + (ok ? '🔥 মিলে গেছে!' : '💬 মেলেনি, কেন বেছেছ গল্প করো') + '</div><button class="btn" type="button" data-act="lmNext" data-ok="' + (ok ? 1 : 0) + '">পরের প্রশ্ন →</button>';
        if (ok && burstFor !== lm.round * 10 + 1) { burstFor = lm.round * 10 + 1; setTimeout(function () { AG.burst(['🔥', '💗']); }, 200); }
      }
      return h + '</div>' + back() + '</div>';
    }
    /* ---------- এক ফোনে: সত্য ও সাহস ---------- */
    function tdL() {
      var h = '<div class="stack">';
      if (!lt) return h + '<div class="panel stack"><h3>সত্য ও সাহস (এক ফোনে)</h3><p class="help">পালা করে একজন সত্য বা সাহস বাছবে। কার্ড উঠবে, তারপর ফোন অন্যজনের হাতে যাবে। পাশে থাকলে সাহসগুলো সত্যিই করে দেখাও।</p><button class="btn" type="button" data-act="ltStart">শুরু করো</button></div>' + back() + '</div>';
      var nm = nmS(lt.who);
      h += '<div class="panel stack"><div class="scoreline"><span>পালা: ' + esc(nm) + '</span><span>রাউন্ড ' + bn(lt.round) + '</span></div>';
      if (lt.phase === 'choose') h += '<div class="game-card"><p><b>' + esc(nm) + '</b>, তোমার পালা। কী বাছবে?</p></div><div class="opts two"><button class="opt" type="button" data-ltk="truth">💬 সত্য</button><button class="opt" type="button" data-ltk="dare">🎯 সাহস</button></div>';
      else {
        h += '<div class="game-card"><small>' + (lt.kind === 'truth' ? '💬 সত্য' : '🎯 সাহস') + '</small><p>' + esc(lt.card) + '</p></div>';
        if (lt.phase === 'do') h += '<button class="btn" type="button" data-act="ltDone">✅ হয়ে গেছে</button><div class="row2"><button class="btn ghost" type="button" data-act="ltChange">🔄 অন্যটা (💎২)</button><button class="btn ghost" type="button" data-act="ltSkip">🤍 এবার থাক</button></div>';
        else h += '<div class="verdict ' + (lt.skipped ? '' : 'yes') + '">' + (lt.skipped ? '🤍 এবার থাক, আরেকবার' : '✅ করা হয়েছে') + '</div><button class="btn" type="button" data-act="ltNext">📱 ফোন ' + esc(nmS(1 - lt.who)) + '-কে দাও →</button>';
      }
      return h + '</div>' + back() + '</div>';
    }
    function roleFor(i) { var r = tdRole(me); if (!i) return r; return r === 'h' ? 'w' : r === 'w' ? 'h' : ''; }
    function localClick(e) {
      var o = e.target.closest('[data-lopt]');
      if (o && lm) { var v = +o.dataset.lopt; if (lm.step === 'a1') { lm.a1 = v; lm.step = 'pass'; } else { lm.a2 = v; lm.step = 'reveal'; } render(); return true; }
      var k = e.target.closest('[data-ltk]');
      if (k && lt) { lt.kind = k.dataset.ltk; lt.card = AG.Intim.deal(lt.kind, roleFor(lt.who)); lt.phase = 'do'; render(); return true; }
      var a = e.target.closest('[data-act]'); if (!a) return false;
      var act = a.dataset.act;
      if (act === 'lmStart') { lm = { q: rnd(AG.Intim.mind.length), round: 1, matches: 0, rounds: 0, step: 'a1' }; }
      else if (act === 'lmGo') { lm.step = 'a2'; }
      else if (act === 'lmNext') { lm = { q: rnd(AG.Intim.mind.length, lm.q), round: lm.round + 1, matches: lm.matches + (a.dataset.ok === '1' ? 1 : 0), rounds: lm.rounds + 1, step: 'a1' }; }
      else if (act === 'ltStart') { lt = { who: 0, phase: 'choose', round: 1 }; }
      else if (act === 'ltDone') { lt.phase = 'done'; lt.skipped = false; }
      else if (act === 'ltSkip') { lt.phase = 'done'; lt.skipped = true; }
      else if (act === 'ltChange') { if (!(ctx.change && ctx.change(2))) return true; lt.card = AG.Intim.deal(lt.kind, roleFor(lt.who), lt.card); }
      else if (act === 'ltNext') { lt = { who: 1 - lt.who, phase: 'choose', round: lt.round + 1 }; }
      else return false;
      render(); return true;
    }

    /* ---------- মূল ---------- */
    function build() { return sub === 'menu' ? menu() : sub === 'mind' ? mind() : sub === 'td' ? td() : sub === 'touch' ? touch() : dice(); }
    function render() {
      if (sub === 'touch' && document.getElementById('touchPad')) return;
      var f = document.activeElement; if (f && root.contains(f) && /INPUT|TEXTAREA/.test(f.tagName)) return;
      if (sub !== 'touch' && raf) stopTouch();
      root.innerHTML = build();
      if (sub === 'touch') bindTouch();
    }
    function go(s) { if (sub === 'touch' && s !== 'touch') stopTouch(); sub = s; root.innerHTML = build(); if (sub === 'touch') bindTouch(); window.scrollTo(0, 0); }

    function onClick(e) {
      if (local() && localClick(e)) return;
      var s = e.target.closest('[data-sub]'); if (s) { go(s.dataset.sub); return; }
      var o = e.target.closest('[data-opt]'); if (o) { G('mind_a_' + me, { round: docs.mind.round, v: +o.dataset.opt }); return; }
      var k = e.target.closest('[data-tdk]'); if (k) { var kind = k.dataset.tdk; G('td', { to: me, phase: 'do', kind: kind, card: AG.Intim.deal(kind, tdRole(me)), round: docs.td.round || 1 }); return; }
      var a = e.target.closest('[data-act]'); if (!a) return;
      var act = a.dataset.act, m = docs.mind, t = docs.td;
      if (act === 'tdChange') { if (t && ctx.change && ctx.change(2)) G('td', Object.assign({}, t, { card: AG.Intim.deal(t.kind, tdRole(me), t.card), rev: (t.rev || 0) + 1 })); return; }
      if (act === 'mindStart') G('mind', { q: rnd(AG.Intim.mind.length), round: 1, matches: 0, rounds: 0, at: Date.now() });
      else if (act === 'mindNext') G('mind', { q: rnd(AG.Intim.mind.length, m.q), round: m.round + 1, matches: (m.matches || 0) + (a.dataset.ok === '1' ? 1 : 0), rounds: (m.rounds || 0) + 1, at: Date.now() });
      else if (act === 'mindSend') { var Q = AG.Intim.mind[m.q]; S.add('messages', { uid: me, kind: 'text', text: '🔮 "' + Q[0] + '" নিয়ে কথা বলি?', at: Date.now() }).then(function () { ctx.toast('চ্যাটে পাঠানো হয়েছে'); }, ctx.fail); }
      else if (act === 'tdStart') G('td', { to: pid(), phase: 'choose', round: 1 });
      else if (act === 'tdDone') { var ans = document.getElementById('tdAns'); G('td', Object.assign({}, t, { phase: 'done', ans: ans ? ans.value.trim() : '', skipped: false })); }
      else if (act === 'tdSkip') G('td', Object.assign({}, t, { phase: 'done', skipped: true, ans: '' }));
      else if (act === 'tdNext') G('td', { to: t.to === me ? pid() : me, phase: 'choose', round: (t.round || 1) + 1 });
      else if (act === 'diceRoll') { var D = AG.Intim.dicePool(), r0 = { where: AG.pick(D.where), what: AG.pick(D.what), twist: AG.pick(D.twist), by: me, at: Date.now() }; if (local()) { ld = r0; render(); } else G('dice', r0); AG.burst(['🎲']); }
    }
    root.addEventListener('click', onClick);


    return {
      onData: function (list) { docs = {}; list.forEach(function (x) { docs[x.id] = x; }); if (docs.td && docs.td.card && docs.td.kind) AG.Intim.seen(docs.td.kind, docs.td.card); },
      render: render,
      mount: function (el) { if (root === el) return; if (sub === 'touch') stopTouch(); root = el; root.addEventListener('click', onClick); },
      reset: function () { if (sub === 'touch') stopTouch(); sub = 'menu'; },
      stop: function () { if (sub === 'touch') { stopTouch(); sub = 'menu'; } },
      pending: function () { if (local()) return false; return MENU.some(function (g) { return pendingFor(g[0]); }); }
    };
  };
})(window.AG);
