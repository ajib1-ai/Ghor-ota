/* বীর-যুদ্ধের পর্দা: হিরো বাছাই আর লড়াইয়ের অ্যানিমেশন। games.js থেকে ডাকা হয়। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  AG.War.ui = function (h) {
    var esc = h.esc, bn = h.bn, W = AG.War, ARCH = W.ARCH, tone = h.tone, me;
    var picks = [], sel = -1, pend = null, shown = 0, busy = false, mode = '', lastS = null, pendingS = null, timers = [];
    var mi = function (s) { return s.p.indexOf(me); };
    var $ = function (id) { return document.getElementById(id); };
    var later = function (fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; };

    var snd = {
      hit: function () { tone(190, 0.1, 'sawtooth', 0.06); tone(110, 0.14, 'square', 0.04, 0.04); },
      crit: function () { tone(300, 0.08, 'sawtooth', 0.07); tone(150, 0.2, 'square', 0.06, 0.05); tone(900, 0.1, 'triangle', 0.04, 0.1); },
      heal: function () { [523, 659, 880].forEach(function (f, i) { tone(f, 0.14, 'sine', 0.05, i * 0.07); }); },
      shield: function () { tone(420, 0.2, 'triangle', 0.05); tone(630, 0.2, 'triangle', 0.04, 0.06); },
      ult: function () { for (var i = 0; i < 8; i++) tone(180 + i * 70, 0.12, 'sawtooth', 0.045, i * 0.05); tone(90, 0.5, 'square', 0.06, 0.4); },
      die: function () { [420, 320, 220, 140].forEach(function (f, i) { tone(f, 0.16, 'sine', 0.05, i * 0.08); }); },
      pick: function () { tone(660, 0.06, 'triangle', 0.05); },
      go: function () { [392, 523, 659, 784].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.06, i * 0.09); }); }
    };

    /* ---------- হিরো বাছাই ---------- */
    function stat(lbl, v, mx, c) { return '<div class="wsb"><small>' + lbl + '</small><i><u style="width:' + Math.round(v / mx * 100) + '%;background:' + c + '"></u></i></div>'; }
    function card(r, role, i, on, order, live) {
      var A = r.arch, sk = [0, 1, 2].map(function (k) { return '<li><b>' + A.n[k] + '</b><span>' + A.d[k] + '</span></li>'; }).join('');
      return '<' + (live ? 'button type="button" data-wc="' + i + '"' : 'div') + ' class="wcard' + (on ? ' on' : '') + '" style="--c1:' + A.c1 + ';--c2:' + A.c2 + ';--ac:' + A.ac + '">' +
        (on ? '<em class="wno">' + bn(order) + '</em>' : '') + '<span class="wart">' + W.art(i, role) + '</span><b class="wnm">' + esc(r.name) + '</b><small class="wtt">' + esc(r.title) + '</small>' +
        stat('প্রাণ', A.hp, 1500, '#ff6b81') + stat('আঘাত', A.atk, 135, '#ffb347') + stat('বর্ম', A.df, 60, '#6fa8ff') + '<ul class="wskl">' + sk + '</ul></' + (live ? 'button' : 'div') + '>';
    }
    function renderPick(w, st, role) {
      var s = st.s, m = mi(s), R = W.roster(role), locked = !st.preview && s.pk[m], myTurn = !st.preview && !locked && s.turn === me, h2 = '';
      if (st.preview) {
        h2 = '<div class="wintro"><h3>বীর-দ্বন্দ্ব</h3><p>তোমার তিনজন হিরোর একজনকে বেছে নেবে। সঙ্গীও একজনকে বাছবে। তারপর দুজনে সামনাসামনি লড়বে। শুরু করতে নিচের বোতাম চাপো।</p></div><div class="wcards w3">' + R.map(function (r) { return card(r, role, r.a, false, 0, false); }).join('') + '</div>';
      } else if (locked) {
        var r0 = R.filter(function (r) { return r.a === s.pk[m][0]; })[0];
        h2 = '<div class="wintro"><h3>' + esc(r0.name) + ' তৈরি</h3><p>' + (s.pk[1 - m] ? 'লড়াই শুরু হচ্ছে…' : esc(h.pname()) + ' তার হিরো বাছছে। দুজনের বাছাই শেষ হলেই দ্বন্দ্ব শুরু।') + '</p></div><div class="wteam"><div class="wmini big" style="--ac:' + r0.arch.ac + '"><span class="wart">' + W.art(r0.a, role) + '</span><b>' + esc(r0.name) + '</b></div></div>';
      } else {
        h2 = '<div class="wintro"><h3>একজন হিরো বাছো</h3><p>' + (myTurn ? 'তিনজনের একজনকে ছোঁও, যাকে নিয়ে লড়বে।' : esc(h.pname()) + ' আগে বাছছে। তুমি ততক্ষণ ভেবে রাখো।') + '</p></div><div class="wcards w3">' +
          R.map(function (r) { var o = picks.indexOf(r.a); return card(r, role, r.a, o >= 0, 1, true); }).join('') + '</div>' +
          '<button type="button" class="btn gbig wlock" data-wlock="1"' + (picks.length === 1 && myTurn ? '' : ' disabled') + '>' + (picks.length === 1 ? (myTurn ? 'এই হিরো নিয়ে নামো ⚔️' : 'সঙ্গীর বাছাই শেষের অপেক্ষা') : 'একজনকে বাছো') + '</button>';
      }
      w.innerHTML = h2;
    }

    /* ---------- লড়াইয়ের মাঠ ---------- */
    function cellHtml(p, i, role) {
      return '<div class="wh" id="wh' + p + '_' + i + '" data-wh="' + p + '_' + i + '"><div class="wstt" id="wss' + p + '_' + i + '"></div><div class="hw"><div class="hfig" id="wf' + p + '_' + i + '"></div></div>' +
        '<div class="hplate"><b class="hn" id="wn' + p + '_' + i + '"></b><span class="hnum" id="wt' + p + '_' + i + '"></span></div>' +
        '<div class="hbar"><i class="hpg" id="wg' + p + '_' + i + '"></i><i class="hp" id="wp' + p + '_' + i + '"></i></div>' +
        '<div class="hen"><i id="we' + p + '_' + i + '"></i></div><small class="hel" id="wq' + p + '_' + i + '"></small></div>';
    }
    function buildBattle(w, s) {
      var m = mi(s), q = 1 - m, row = function (p) { return [0].map(function (i) { return cellHtml(p, i); }).join(''); };
      w.innerHTML = '<div class="arena" id="wArena"><div class="wsky"><i></i><i></i><i></i></div><div class="wmoon"></div><div class="wbanner" id="wBanner"></div><div class="wflash" id="wFlash"></div><div class="wturn" id="wTurn"></div>' +
        '<div class="wrow wen">' + row(q) + '</div><div class="wmid"><span id="wLog">লড়াই শুরু!</span><em id="wRd"></em></div><div class="wrow wme">' + row(m) + '</div><div class="wgnd"></div></div><div class="wpanel" id="wPanel"></div>';
      [0, 1].forEach(function (p) { [0].forEach(function (i) { var hh = s.t[p][i]; $('wf' + p + '_' + i).innerHTML = W.art(hh.a, s.rl[p] || (p ? 'w' : 'h')); $('wn' + p + '_' + i).textContent = W.NAMES[s.rl[p] === 'w' ? 'w' : 'h'][hh.a][0]; }); });
    }
    function actable(s) { var m = mi(s); return s.t[m].map(function (x, i) { return x.hp > 0 && x.stn <= 0 ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function fixSel(s) {
      var a = actable(s); if (!a.length) { sel = -1; return; }
      if (a.indexOf(sel) < 0) { var m = mi(s), T = s.t[m], best = a[0]; a.forEach(function (i) { if (T[i].en >= 100) best = i; }); sel = best; pend = null; }
    }
    function paint(s) {
      var m = mi(s), myTurn = !s.over && s.turn === me; fixSel(s);
      [0, 1].forEach(function (p) {
        s.t[p].forEach(function (x, i) {
          var id = p + '_' + i, c = $('wh' + id); if (!c) return;
          var pc = Math.max(0, x.hp / x.mx * 100);
          $('wp' + id).style.width = pc + '%'; $('wg' + id).style.width = pc + '%';
          $('we' + id).style.width = x.en + '%'; $('we' + id).parentNode.classList.toggle('full', x.en >= 100 && x.hp > 0);
          var tags = '';
          if (x.sh > 0 && x.hp > 0) tags += '<b class="tg sh">ঢাল ' + bn(x.sh) + '</b>';
          if (x.stn > 0 && x.hp > 0) tags += '<b class="tg zz">অচল</b>';
          if (x.brn > 0 && x.hp > 0) tags += '<b class="tg bn">দহন</b>';
          $('wss' + id).innerHTML = tags;
          c.classList.toggle('dead', x.hp <= 0);
          c.classList.toggle('sel', p === m && i === sel && myTurn);
          var tg = false;
          if (myTurn && x.hp > 0 && pend !== null && sel >= 0) { var T = ARCH[s.t[m][sel].a].tg[pend]; tg = (T === 'e' && p !== m) || (T === 'a' && p === m); }
          c.classList.toggle('tgt', tg);
          c.title = x.hp + '/' + x.mx;
          $('wt' + id).textContent = '❤ ' + bn(Math.max(0, x.hp)) + ' / ' + bn(x.mx);
          $('wq' + id).textContent = x.en >= 100 && x.hp > 0 ? '⚡ মহাশক্তি তৈরি!' : '⚡ শক্তি ' + bn(x.en) + '%';
        });
      });
      $('wRd').textContent = 'রাউন্ড ' + bn(Math.min(s.rd, 30));
      $('wArena').classList.toggle('mine', myTurn);
      var tb = $('wTurn'); if (tb) { tb.className = 'wturn ' + (s.over ? 'ov' : (myTurn ? 'my' : 'th')); tb.textContent = s.over ? (s.win === me ? '🏆 তুমি জিতেছ!' : (s.draw ? '🤝 ড্র' : '💔 হেরে গেলে')) : (myTurn ? '👉 তোমার পালা' : '⏳ ' + h.pname() + '-র পালা'); }
      panel(s);
    }
    function panel(s) {
      var P = $('wPanel'), m = mi(s), R = s.rl[m] || 'h';
      if (s.over) { P.innerHTML = ''; return; }
      if (s.turn !== me) { P.innerHTML = '<div class="wwait"><i></i><i></i><i></i> ' + esc(h.pname()) + ' চাল ভাবছে</div>'; return; }
      if (sel < 0) { P.innerHTML = '<div class="wwait">সব হিরো অচল, পালা ছেড়ে দেওয়া হচ্ছে…</div>'; return; }
      var x = s.t[m][sel], A = ARCH[x.a], nm = W.NAMES[R === 'w' ? 'w' : 'h'][x.a];
      var b = [0, 1, 2].map(function (k) {
        var dis = (k === 1 && x.cd[1] > 0) || (k === 2 && x.en < 100), extra = '';
        if (k === 1 && x.cd[1] > 0) extra = '<em>' + bn(x.cd[1]) + ' পালা পরে</em>';
        if (k === 2) extra = x.en >= 100 ? '<em class="rd">তৈরি!</em>' : '<em>' + bn(x.en) + '%</em>';
        return '<button type="button" class="wk wk' + k + (pend === k ? ' on' : '') + (k === 2 && !dis ? ' ult' : '') + '" data-wk="' + k + '"' + (dis ? ' disabled' : '') + '><span class="wki">' + ['🗡️', '✨', '💥'][k] + '</span><b>' + A.n[k] + '</b><small>' + A.d[k] + '</small>' + extra + '</button>';
      }).join('');
      P.innerHTML = '<div class="wsel" style="--ac:' + A.ac + '"><b>' + esc(nm[0]) + '</b><small>' + nm[1] + '</small><span>' + 'একটা দক্ষতা বাছো, বা সোজা প্রতিপক্ষকে ছুঁয়ে আঘাত করো' + '</span></div><div class="wk3">' + b + '</div>';
    }

    /* ---------- অ্যানিমেশন ---------- */
    function cellOf(p, i) { return $('wh' + p + '_' + i); }
    function pop(c, text, cls) { var f = document.createElement('b'); f.className = 'fnum ' + cls; f.textContent = text; c.appendChild(f); later(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1200); }
    function sparks(c, col, n) {
      for (var i = 0; i < n; i++) {
        var d = document.createElement('i'), a = Math.random() * 6.28, r = 30 + Math.random() * 40;
        d.className = 'pt'; d.style.cssText = '--dx:' + Math.round(Math.cos(a) * r) + 'px;--dy:' + Math.round(Math.sin(a) * r - 10) + 'px;background:' + col;
        c.appendChild(d); (function (e) { later(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 800); })(d);
      }
    }
    function flash(col) { var f = $('wFlash'); if (!f) return; f.style.background = 'radial-gradient(circle,' + col + 'cc,' + col + '00 70%)'; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
    function play(s) {
      busy = true; var L = s.last, ev = s.ev || [], m = mi(s), R = s.rl || ['h', 'w'];
      var fin = function () { busy = false; var n = pendingS; pendingS = null; paint(s); if (n && n.rev !== shown) { shown = n.rev; lastS = n; play(n); } };
      if (!L || L.st || L.sk) { if (L && L.st) { snd.go(); $('wLog').textContent = 'লড়াই শুরু!'; } if (L && L.sk) $('wLog').textContent = 'অচল, পালা গেল'; fin(); return; }
      var A = s.t[L.p][L.h], AR = ARCH[A.a], nm = W.NAMES[R[L.p] === 'w' ? 'w' : 'h'][A.a][0], ult = L.k === 2, ac = cellOf(L.p, L.h), dir = L.p === m ? 'up' : 'down';
      $('wLog').innerHTML = '<b>' + esc(nm) + '</b> · ' + AR.n[L.k];
      var lead = 0;
      if (ult) {
        snd.ult(); var B = $('wBanner'); B.innerHTML = '<span>' + esc(nm) + '</span><b>' + AR.n[2] + '</b>'; B.style.setProperty('--ac', AR.c1); B.classList.remove('go'); void B.offsetWidth; B.classList.add('go');
        flash(AR.c1); lead = 750;
      }
      later(function () {
        ac.classList.add('lunge-' + dir); later(function () { ac.classList.remove('lunge-' + dir); }, 420);
        var t0 = 260, dcount = 0;
        ev.forEach(function (e) {
          var delay = t0 + (e.t === 'd' ? dcount++ * 150 : 0) + (e.t === 'd' ? 0 : 60);
          later(function () {
            var c = cellOf(e.p, e.i); if (!c) return;
            if (e.t === 'd') {
              c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); later(function () { c.classList.remove('hit'); }, 420);
              if (e.v > 0) pop(c, '-' + bn(e.v), e.c ? 'crit' : 'dmg'); if (e.ab) pop(c, 'ঢালে ' + bn(e.ab), 'sh');
              sparks(c, e.c ? '#ffd23f' : AR.c1, e.c ? 14 : 8); (e.c ? snd.crit : snd.hit)();
              if (e.k) { later(function () { snd.die(); }, 200); }
              if (ult) { var ar = $('wArena'); ar.classList.remove('shake'); void ar.offsetWidth; ar.classList.add('shake'); }
            } else if (e.t === 'h') { c.classList.add('heal'); later(function () { c.classList.remove('heal'); }, 800); if (e.v > 0) pop(c, '+' + bn(e.v), 'heal'); sparks(c, '#7dffb0', 8); snd.heal(); }
            else if (e.t === 's') { c.classList.add('shld'); later(function () { c.classList.remove('shld'); }, 800); pop(c, 'ঢাল', 'sh'); snd.shield(); }
            else if (e.t === 'z') { pop(c, 'অচল!', 'zz'); sparks(c, '#ffe14d', 10); }
            else if (e.t === 'b') { pop(c, 'দহন', 'bn'); sparks(c, '#ff7a3c', 6); }
            else if (e.t === 'c') { sparks(c, '#fff0a6', 6); }
          }, delay);
        });
        later(fin, t0 + dcount * 150 + 700);
      }, lead);
    }

    return {
      build: function (el) { me = h.me;
        timers.forEach(clearTimeout); timers = [];
        el.innerHTML = '<div class="war" id="war"></div>'; mode = ''; sel = -1; pend = null; busy = false; pendingS = null; shown = 0;
        if (!picks) picks = [];
      },
      status: function (st) { me = h.me;
        var s = st.s; if (st.preview) return 'প্রত্যেকে তিনজনের একজন বাছবে, তারপর মুখোমুখি দ্বন্দ্ব';
        if (s.over) return s.win === me ? 'প্রতিপক্ষ হেরে গেল! তুমি জিতেছ' : (s.draw ? 'দুজনেই শেষ, ড্র' : esc(h.pname()) + '-র হিরো জিতে গেল');
        if (s.ph === 'pick') { var m = mi(s); return s.pk[m] ? 'তোমার হিরো তৈরি, ' + esc(h.pname()) + ' বাছছে…' : (s.turn === me ? 'তোমার হিরো বাছো' : esc(h.pname()) + ' আগে বাছছে'); }
        return s.turn === me ? 'তোমার পালা: হিরো বাছো, তারপর দক্ষতা' : esc(h.pname()) + '-র পালা';
      },
      update: function (st) { me = h.me;
        var w = $('war'); if (!w) return; var s = st.s; lastS = s; var m = mi(s), role = (s.rl && s.rl[m]) || 'h';
        if (st.preview || s.ph === 'pick') {
          var key = 'pick|' + (st.preview ? 'p' : '') + (!st.preview && s.pk[m] ? 'L' : '') + (s.turn === me ? 't' : '') + (!st.preview && s.pk[1 - m] ? 'o' : '');
          if (mode !== key) { mode = key; if (st.preview || s.pk[m]) picks = []; renderPick(w, st, role); }
          return;
        }
        if (mode !== 'battle') { mode = 'battle'; picks = []; buildBattle(w, s); shown = s.rev; paint(s); if (s.last && s.last.st) { snd.go(); } return; }
        if (busy) { if (s.rev !== shown) pendingS = s; return; }
        if (s.rev !== shown) { shown = s.rev; play(s); } else paint(s);
      },
      ctl: function () { return ''; },
      click: function (e) { me = h.me;
        var s = lastS; if (!s) return false;
        var c = e.target.closest('[data-wc]');
        if (c) {
          var i = +c.dataset.wc, o = picks.indexOf(i);
          if (o >= 0) picks = []; else picks = [i];
          snd.pick(); var m = mi(s); renderPick($('war'), { s: s, preview: false }, (s.rl && s.rl[m]) || 'h'); return true;
        }
        if (e.target.closest('[data-wlock]')) { if (picks.length === 1 && s.turn === me) { h.act({ a: 'lock', hs: picks.slice() }); snd.go(); } return true; }
        if (s.ph !== 'battle' || s.over || s.turn !== me || busy) return false;
        var m2 = mi(s), q = 1 - m2;
        var k = e.target.closest('[data-wk]');
        if (k) {
          var kk = +k.dataset.wk; if (k.disabled || sel < 0) return true;
          var tg = ARCH[s.t[m2][sel].a].tg[kk];
          pend = null; h.act({ a: 'act', h: 0, k: kk, t: tg === 'n' ? -1 : 0 });
          return true;
        }
        var t = e.target.closest('[data-wh]');
        if (t) {
          var pp = t.dataset.wh.split('_'), p = +pp[0], i2 = +pp[1], X = s.t[p][i2];
          if (p === m2) {
            if (pend !== null && sel >= 0 && ARCH[s.t[m2][sel].a].tg[pend] === 'a' && X.hp > 0) { var kk2 = pend; pend = null; h.act({ a: 'act', h: sel, k: kk2, t: i2 }); return true; }
            if (X.hp > 0 && X.stn <= 0) { sel = i2; pend = null; snd.pick(); paint(s); } else if (X.stn > 0) h.toast && h.toast('এই হিরো এখন অচল');
            return true;
          }
          if (X.hp <= 0 || sel < 0) return true;
          var kk3 = pend === null ? 0 : pend;
          if (ARCH[s.t[m2][sel].a].tg[kk3] === 'e') { pend = null; h.act({ a: 'act', h: sel, k: kk3, t: i2 }); }
          return true;
        }
        return false;
      }
    };
  };
})(window.AG);
