/* লাইভ মিনি গেম ৮টা: বেলুন, টুকটুকি, বাবল, ঝুড়ি, টাওয়ার, রঙ, গোলকধাঁধা, ফল।
   প্রতিটা গেম একটা "সিম" (নির্ধারিত নিয়মে চলা হিসাব): একই seed + একই চালের তালিকা দিলে সবসময় একই স্কোর দেয়।
   তাই সঙ্গীর ফোন আমার চালের তালিকা নিজে আবার চালিয়ে আমার আসল স্কোর হিসাব করে — স্কোর বানিয়ে পাঠিয়ে জেতা যায় না। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var W = 300, H = 420;
  function rng(seed) { var a = (seed >>> 0) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var PAL = [['#ffd0e0', '#e0245e'], ['#cfe8ff', '#2563eb'], ['#c9f7dc', '#16a34a'], ['#fff0a6', '#d99a00'], ['#ecd9ff', '#7e22ce'], ['#ffd9b8', '#ea580c']];
  var PNAME = ['লাল', 'নীল', 'সবুজ', 'হলুদ', 'বেগুনি', 'কমলা'];
  var SOLID = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#fb923c'];
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function ball(g, x, y, r, c) { var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.28, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
  function heart(g, x, y, s, fill) { g.beginPath(); g.moveTo(x, y + s * 0.42); g.bezierCurveTo(x - s * 1.05, y - s * 0.2, x - s * 0.5, y - s * 0.95, x, y - s * 0.42); g.bezierCurveTo(x + s * 0.5, y - s * 0.95, x + s * 1.05, y - s * 0.2, x, y + s * 0.42); g.fillStyle = fill; g.fill(); }
  function sky(g, a, b) { var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  function txt(g, s, x, y, size, col, al) { g.font = '800 ' + size + 'px system-ui,sans-serif'; g.textAlign = al || 'center'; g.fillStyle = col; g.fillText(s, x, y); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var G = {};

  /* ================= ১. বেলুন যুদ্ধ ================= */
  G.balloon = {
    id: 'balloon', t: 'বেলুন যুদ্ধ', sub: 'বেলুন ফাটাও, বেশি ফাটালে জিতবে', ico: '🎈', c1: '#7fd0ff', c2: '#ff6fa5', dur: 30000, gap: 45, bot: 55,
    how: ['রঙিন বেলুন ওপরে উঠবে। আঙুল দিয়ে ট্যাপ করে ফাটাও।', 'বড় বেলুনে ৫ পয়েন্ট (ধীরে ওঠে), ছোট বেলুনে ১ পয়েন্ট (দ্রুত ওঠে)।', '৩০ সেকেন্ডে যার পয়েন্ট বেশি সে জিতবে।'],
    sim: function (seed) {
      var r = rng(seed), B = [], t = 250;
      while (t < 29000) { var k = r(), big = k < 0.26, small = !big && k < 0.6, rad = big ? 36 : small ? 19 : 27; B.push({ t0: t, x: rad + 6 + r() * (W - 2 * rad - 12), rad: rad, sp: big ? 56 : small ? 138 : 92, pts: big ? 5 : small ? 1 : 3, c: Math.floor(r() * 6), dead: 0 }); t += 340 + r() * 250; }
      var S = { score: 0, B: B, pops: [] };
      S.y = function (b, t) { return H + b.rad - b.sp * (t - b.t0) / 1000; };
      S.adv = function () {};
      S.act = function (t, a) {
        var best = null, i, b, y, dx, dy;
        for (i = 0; i < B.length; i++) { b = B[i]; if (b.dead || t < b.t0) continue; y = S.y(b, t); if (y < -b.rad) continue; dx = a[0] - b.x; dy = a[1] - y; if (dx * dx + dy * dy <= (b.rad + 8) * (b.rad + 8) && (!best || b.t0 > best.t0)) best = b; }
        if (!best) return null; best.dead = 1; best.pt = t; S.score += best.pts; return { k: 'pop', x: best.x, y: S.y(best, t), c: best.c, pts: best.pts };
      };
      S.sc = function () { return S.score; };
      S.draw = function (g, t) {
        sky(g, '#8fd3ff', '#e8f6ff');
        g.fillStyle = 'rgba(255,255,255,.85)'; [[60, 70, 30], [220, 120, 26], [140, 230, 22]].forEach(function (c) { var o = Math.sin(t / 3000 + c[0]) * 8; g.beginPath(); g.arc(c[0] + o, c[1], c[2], 0, 6.3); g.arc(c[0] + o + 26, c[1] + 4, c[2] * 0.8, 0, 6.3); g.arc(c[0] + o - 24, c[1] + 6, c[2] * 0.7, 0, 6.3); g.fill(); });
        B.forEach(function (b) {
          if (b.dead || t < b.t0) return; var y = S.y(b, t); if (y < -b.rad * 1.4) return; var c = PAL[b.c], x = b.x + Math.sin(t / 420 + b.t0) * 3;
          g.strokeStyle = 'rgba(80,80,100,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y + b.rad); g.quadraticCurveTo(x + 6, y + b.rad + 16, x - 2, y + b.rad + 30); g.stroke();
          g.save(); g.translate(x, y); g.scale(0.88, 1); ball(g, 0, 0, b.rad, c); g.restore();
          g.fillStyle = c[1]; g.beginPath(); g.moveTo(x - 4, y + b.rad + 5); g.lineTo(x + 4, y + b.rad + 5); g.lineTo(x, y + b.rad - 1); g.fill();
          if (b.pts >= 5) txt(g, '৫', x, y + 6, 18, 'rgba(255,255,255,.9)');
        });
      };
      return S;
    },
    inp: { down: function (x, y) { return [Math.round(x), Math.round(y)]; } }
  };

  /* ================= ২. টুকটুকি ধরো ================= */
  var HOLES = []; (function () { for (var i = 0; i < 9; i++) HOLES.push([58 + (i % 3) * 92, 170 + Math.floor(i / 3) * 92]); })();
  G.whack = {
    id: 'whack', t: 'টুকটুকি ধরো', sub: 'গর্ত থেকে উঁকি দেওয়া টুকটুকি ধরো', ico: '🐹', c1: '#a3e635', c2: '#16a34a', dur: 30000, gap: 70, bot: 42,
    how: ['গর্ত থেকে বাদামি টুকটুকি উঁকি দেবে। ট্যাপ করে ধরো (+৩)।', 'রাগী লাল-বেগুনি দুষ্টুটাকে ট্যাপ করলে ৪ পয়েন্ট কাটা যাবে!', 'যত দ্রুত ধরবে, তত ভালো। ৩০ সেকেন্ডে বেশি পয়েন্ট যার, সে জিতবে।'],
    sim: function (seed) {
      var r = rng(seed), E = [], t = 700, free = []; for (var i = 0; i < 9; i++) free.push(0);
      while (t < 28800) {
        var p = t / 28800, dur = Math.round(1150 - 450 * p), h, tries = 0; do { h = Math.floor(r() * 9); tries++; } while (free[h] > t && tries < 30);
        if (free[h] > t) { t += 100; continue; }
        E.push({ t0: t, h: h, dur: dur, bad: r() < 0.24, hit: 0 }); free[h] = t + dur + 150; t += Math.round(620 - 260 * p + r() * 160);
      }
      var S = { score: 0, E: E, hits: [] };
      S.adv = function () {};
      S.act = function (t, a) {
        var i, e; for (i = 0; i < E.length; i++) { e = E[i]; if (e.h === a[0] && !e.hit && t >= e.t0 && t < e.t0 + e.dur) { e.hit = 1; e.ht = t; var d = e.bad ? -4 : (t - e.t0 < 350 ? 4 : 3); S.score = Math.max(0, S.score + d); return { k: e.bad ? 'bad' : 'good', x: HOLES[e.h][0], y: HOLES[e.h][1] - 30, pts: d }; } }
        return null;
      };
      S.sc = function () { return S.score; };
      function face(g, x, y, bad) {
        if (!bad) {
          var gr = g.createRadialGradient(x - 8, y - 12, 3, x, y, 34); gr.addColorStop(0, '#d9a066'); gr.addColorStop(1, '#8a5a2b'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 32, 0, 6.3); g.fill();
          g.fillStyle = '#8a5a2b'; g.beginPath(); g.arc(x - 22, y - 22, 9, 0, 6.3); g.arc(x + 22, y - 22, 9, 0, 6.3); g.fill();
          g.fillStyle = '#f3c9a0'; g.beginPath(); g.ellipse(x, y + 8, 18, 14, 0, 0, 6.3); g.fill();
          g.fillStyle = '#222'; g.beginPath(); g.arc(x - 11, y - 6, 4, 0, 6.3); g.arc(x + 11, y - 6, 4, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 10, y - 7, 1.4, 0, 6.3); g.arc(x + 12, y - 7, 1.4, 0, 6.3); g.fill();
          g.fillStyle = '#e0245e'; g.beginPath(); g.ellipse(x, y + 3, 4.5, 3, 0, 0, 6.3); g.fill(); g.fillStyle = 'rgba(255,120,150,.55)'; g.beginPath(); g.arc(x - 20, y + 6, 5, 0, 6.3); g.arc(x + 20, y + 6, 5, 0, 6.3); g.fill();
          g.strokeStyle = '#7a3d1a'; g.lineWidth = 2; g.beginPath(); g.arc(x, y + 11, 6, 0.2, 2.9); g.stroke();
        } else {
          var g2 = g.createRadialGradient(x - 8, y - 12, 3, x, y, 34); g2.addColorStop(0, '#c084fc'); g2.addColorStop(1, '#6b21a8'); g.fillStyle = g2; g.beginPath(); g.arc(x, y, 32, 0, 6.3); g.fill();
          g.fillStyle = '#f43f5e'; g.beginPath(); g.moveTo(x - 24, y - 20); g.lineTo(x - 14, y - 40); g.lineTo(x - 7, y - 24); g.fill(); g.beginPath(); g.moveTo(x + 24, y - 20); g.lineTo(x + 14, y - 40); g.lineTo(x + 7, y - 24); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 11, y - 4, 7, 6, 0, 0, 6.3); g.ellipse(x + 11, y - 4, 7, 6, 0, 0, 6.3); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x - 10, y - 3, 3, 0, 6.3); g.arc(x + 10, y - 3, 3, 0, 6.3); g.fill();
          g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 19, y - 14); g.lineTo(x - 5, y - 8); g.moveTo(x + 19, y - 14); g.lineTo(x + 5, y - 8); g.stroke();
          g.fillStyle = '#111'; g.beginPath(); g.moveTo(x - 12, y + 16); g.lineTo(x - 6, y + 9); g.lineTo(x, y + 16); g.lineTo(x + 6, y + 9); g.lineTo(x + 12, y + 16); g.fill();
        }
      }
      S.draw = function (g, t) {
        var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bdf0ff'); gr.addColorStop(0.3, '#bdf0ff'); gr.addColorStop(0.31, '#86e07a'); gr.addColorStop(1, '#3da64a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.fillStyle = '#fff6b0'; g.beginPath(); g.arc(250, 60, 26, 0, 6.3); g.fill();
        HOLES.forEach(function (h, i) {
          var x = h[0], y = h[1]; g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y + 4, 40, 15, 0, 0, 6.3); g.fill();
          g.fillStyle = '#3b2412'; g.beginPath(); g.ellipse(x, y, 38, 13, 0, 0, 6.3); g.fill();
          var e = null; for (var k = 0; k < E.length; k++) { if (E[k].h === i && t >= E[k].t0 && t < E[k].t0 + E[k].dur + 160) { e = E[k]; break; } }
          if (e) {
            var p = clamp((t - e.t0) / e.dur, 0, 1), up = e.hit ? Math.max(0, 1 - (t - e.ht) / 160) : Math.sin(Math.min(1, p * 1.08) * 3.1416) * 1, off = 52 * (1 - clamp(up * 1.25, 0, 1));
            g.save(); g.beginPath(); g.rect(x - 60, y - 90, 120, 90); g.clip(); face(g, x, y - 6 + off - (e.hit ? 0 : 6), e.bad); g.restore();
            if (e.hit && t - e.ht < 400) { var q = (t - e.ht) / 400; g.fillStyle = e.bad ? '#f43f5e' : '#facc15'; for (var s = 0; s < 5; s++) { var an = s * 1.26 + q * 2; g.beginPath(); g.arc(x + Math.cos(an) * (18 + 26 * q), y - 40 + Math.sin(an) * (14 + 20 * q), 3.5 * (1 - q), 0, 6.3); g.fill(); } }
          }
          g.fillStyle = '#5a3a1c'; g.beginPath(); g.ellipse(x, y + 3, 38, 11, 0, 0.05, 3.09); g.fill();
        });
      };
      return S;
    },
    inp: { down: function (x, y) { var b = -1, bd = 2500, i, d; for (i = 0; i < 9; i++) { d = Math.pow(x - HOLES[i][0], 2) + Math.pow((y + 20) - HOLES[i][1], 2); if (d < bd) { bd = d; b = i; } } return b < 0 ? null : [b]; } }
  };

  /* ================= ৩. বাবল শুটার ================= */
  var BR = 17, RH = 29.4, TOPY = 16, MAXR = 12, SHX = 150, SHY = 396;
  function bcx(r, c) { return 31 + c * 34 + (r % 2 ? 17 : 0); }
  function bcy(r) { return TOPY + BR + r * RH; }
  function bcols(r) { return r % 2 ? 7 : 8; }
  G.bubble = {
    id: 'bubble', t: 'বাবল শুটার', sub: 'একই রঙের ৩টা মিলিয়ে ফাটাও', ico: '🫧', c1: '#c4b5fd', c2: '#6366f1', dur: 45000, gap: 320, bot: 420,
    how: ['নিচ থেকে বাবল ছুড়তে আঙুল ঘুরিয়ে দিক ঠিক করো, তারপর ছেড়ে দাও।', 'একই রঙের ৩টা বা বেশি জুড়লে ফেটে যাবে। ঝুলে থাকা বাবলও পড়ে যাবে।', 'দুজনের বোর্ড একই। ৪৫ সেকেন্ডে বেশি স্কোর যার, সে জিতবে।'],
    sim: function (seed) {
      var r = rng(seed), grid = [], i, c, row;
      function fill() { grid = []; for (row = 0; row < MAXR; row++) { grid.push([]); for (c = 0; c < bcols(row); c++) grid[row].push(row < 5 ? Math.floor(r() * 5) : -1); } }
      fill();
      function present() { var m = {}, o = []; grid.forEach(function (rw) { rw.forEach(function (v) { if (v >= 0) m[v] = 1; }); }); for (var k = 0; k < 5; k++) if (m[k]) o.push(k); return o.length ? o : [0, 1, 2]; }
      function pick() { var p = present(); return p[Math.floor(r() * p.length)]; }
      var S = { score: 0, cur: 0, nxt: 0, shot: null, boards: 1 }; S.cur = pick(); S.nxt = pick();
      function nb(rw, cc) { var o = [[rw, cc - 1], [rw, cc + 1]], odd = rw % 2; o.push([rw - 1, cc - (odd ? 0 : 1)], [rw - 1, cc + (odd ? 1 : 0)], [rw + 1, cc - (odd ? 0 : 1)], [rw + 1, cc + (odd ? 1 : 0)]); return o.filter(function (q) { return q[0] >= 0 && q[0] < MAXR && q[1] >= 0 && q[1] < bcols(q[0]); }); }
      S.adv = function () {};
      S.act = function (t, a) {
        var th = clamp(a[0] / 1000, -1.35, 1.35), dx = Math.sin(th), dy = -Math.cos(th), x = SHX, y = SHY, path = [[x, y]], n = 0, hit = false, rw, cc, k, d, q;
        while (n < 400 && !hit) {
          x += dx * 3; y += dy * 3; n++; if (x < BR) { x = BR; dx = -dx; } else if (x > W - BR) { x = W - BR; dx = -dx; }
          if (n % 4 === 0) path.push([x, y]);
          if (y <= bcy(0)) { hit = true; break; }
          for (rw = 0; rw < MAXR && !hit; rw++) { if (bcy(rw) < y - BR * 2 || bcy(rw) > y + BR * 2) continue; for (cc = 0; cc < bcols(rw); cc++) { if (grid[rw][cc] >= 0) { q = Math.pow(bcx(rw, cc) - x, 2) + Math.pow(bcy(rw) - y, 2); if (q < 31 * 31) { hit = true; break; } } } }
        }
        path.push([x, y]);
        var best = null, bd = 1e9;
        for (rw = 0; rw < MAXR; rw++) for (cc = 0; cc < bcols(rw); cc++) {
          if (grid[rw][cc] >= 0) continue; var ok = rw === 0; if (!ok) { nb(rw, cc).forEach(function (z) { if (grid[z[0]][z[1]] >= 0) ok = true; }); } if (!ok) continue;
          d = Math.pow(bcx(rw, cc) - x, 2) + Math.pow(bcy(rw) - y, 2); if (d < bd) { bd = d; best = [rw, cc]; }
        }
        if (!best) return null;
        var col = S.cur; grid[best[0]][best[1]] = col; S.cur = S.nxt; S.nxt = pick();
        var seen = {}, stack = [best], grp = [], key = function (z) { return z[0] * 20 + z[1]; }; seen[key(best)] = 1;
        while (stack.length) { var z = stack.pop(); grp.push(z); nb(z[0], z[1]).forEach(function (w) { if (!seen[key(w)] && grid[w[0]][w[1]] === col) { seen[key(w)] = 1; stack.push(w); } }); }
        var popped = [], fell = [];
        if (grp.length >= 3) {
          grp.forEach(function (z) { popped.push([z[0], z[1], grid[z[0]][z[1]]]); grid[z[0]][z[1]] = -1; });
          var conn = {}, st = []; for (cc = 0; cc < bcols(0); cc++) if (grid[0][cc] >= 0) { conn[cc] = 1; st.push([0, cc]); }
          while (st.length) { var u = st.pop(); nb(u[0], u[1]).forEach(function (w) { if (grid[w[0]][w[1]] >= 0 && !conn[key(w)]) { conn[key(w)] = 1; st.push(w); } }); }
          for (rw = 0; rw < MAXR; rw++) for (cc = 0; cc < bcols(rw); cc++) if (grid[rw][cc] >= 0 && !conn[rw * 20 + cc]) { fell.push([rw, cc, grid[rw][cc]]); grid[rw][cc] = -1; }
          S.score += popped.length * 10 + fell.length * 20;
        }
        var left = 0; grid.forEach(function (rw2) { rw2.forEach(function (v) { if (v >= 0) left++; }); });
        if (!left) { S.score += 100; S.boards++; fill(); S.cur = pick(); S.nxt = pick(); }
        S.shot = { t: t, path: path, cell: best, col: col, popped: popped, fell: fell, gain: popped.length ? popped.length * 10 + fell.length * 20 : 0 };
        return { k: popped.length ? 'pop' : 'tap', x: bcx(best[0], best[1]), y: bcy(best[0]), pts: popped.length * 10 + fell.length * 20, c: col, d: 170 };
      };
      S.sc = function () { return S.score; };
      S.show = function (t) { return S.shot && t - S.shot.t < 170 ? S.score - S.shot.gain : S.score; };
      S.draw = function (g, t, ui) {
        sky(g, '#3b2f7a', '#7c5fd6');
        g.fillStyle = 'rgba(255,255,255,.06)'; for (var s = 0; s < 14; s++) { g.beginPath(); g.arc((s * 83) % W, (s * 47) % 300, 2 + (s % 3), 0, 6.3); g.fill(); }
        var sh = S.shot, fly = sh && t - sh.t < 170 ? (t - sh.t) / 170 : 1;
        for (var rw = 0; rw < MAXR; rw++) for (var cc = 0; cc < bcols(rw); cc++) { var v = grid[rw][cc]; if (v < 0) continue; if (fly < 1 && sh.cell[0] === rw && sh.cell[1] === cc) continue; ball(g, bcx(rw, cc), bcy(rw), BR - 1, PAL[v]); }
        if (sh && fly < 1) { var pi = Math.min(sh.path.length - 1, Math.floor(fly * (sh.path.length - 1))), pp = sh.path[pi]; ball(g, pp[0], pp[1], BR - 1, PAL[sh.col]); }
        if (sh && fly >= 1 && t - sh.t < 520) { var q = (t - sh.t - 170) / 350; sh.popped.concat(sh.fell).forEach(function (z) { g.globalAlpha = Math.max(0, 1 - q); ball(g, bcx(z[0], z[1]) + (sh.fell.indexOf(z) >= 0 ? 0 : 0), bcy(z[0]) + (sh.fell.indexOf(z) >= 0 ? q * 160 : 0), (BR - 1) * (sh.fell.indexOf(z) >= 0 ? 1 : 1 + q * 0.6), PAL[z[2]]); g.globalAlpha = 1; }); }
        g.strokeStyle = 'rgba(255,255,255,.25)'; g.setLineDash([4, 6]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(10, bcy(MAXR - 1) + 4); g.lineTo(W - 10, bcy(MAXR - 1) + 4); g.stroke(); g.setLineDash([]);
        var th = ui && typeof ui.aim === 'number' ? ui.aim : 0;
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([3, 7]); g.lineWidth = 2; g.beginPath(); var ax = SHX, ay = SHY, ddx = Math.sin(th), ddy = -Math.cos(th); g.moveTo(ax, ay); for (var m = 0; m < 70; m++) { ax += ddx * 5; ay += ddy * 5; if (ax < BR || ax > W - BR) { ddx = -ddx; ax = clamp(ax, BR, W - BR); } if (ay < bcy(0)) break; g.lineTo(ax, ay); } g.stroke(); g.setLineDash([]);
        g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(SHX, SHY + 8, 30, Math.PI, 0); g.fill();
        ball(g, SHX, SHY, BR, PAL[S.cur]); ball(g, SHX - 66, SHY + 10, 11, PAL[S.nxt]); txt(g, 'পরের', SHX - 66, SHY + 34, 10, 'rgba(255,255,255,.75)');
      };
      return S;
    },
    inp: {
      aimOf: function (x, y) { return clamp(Math.atan2(x - SHX, Math.max(30, SHY - y)), -1.35, 1.35); },
      move: function (x, y, ui) { ui.aim = G.bubble.inp.aimOf(x, y); return null; },
      down: function (x, y, ui) { ui.aim = G.bubble.inp.aimOf(x, y); return null; },
      up: function (x, y, ui) { ui.aim = G.bubble.inp.aimOf(x, y); return [Math.round(ui.aim * 1000)]; }
    }
  };

  /* ================= ৪. ভালোবাসার ঝুড়ি ================= */
  G.basket = {
    id: 'basket', t: 'ভালোবাসার ঝুড়ি', sub: 'ঝুড়ি সরিয়ে হার্ট ধরো', ico: '🧺', c1: '#ffb3c8', c2: '#e11d6a', dur: 30000, gap: 40, bot: 30,
    how: ['ওপর থেকে হার্ট পড়বে। আঙুল ডানে-বামে টেনে ঝুড়ি সরাও।', 'গোলাপি হার্ট +১, সোনালি বড় হার্ট +৩। কালো ভাঙা হার্ট ধরলে −২!', '৩০ সেকেন্ডে বেশি হার্ট ধরলে তুমি জিতবে।'],
    sim: function (seed) {
      var r = rng(seed), I = [], t = 400, BY = H - 56;
      while (t < 28800) { var k = r(); I.push({ t0: t, x: 24 + r() * (W - 48), sp: 120 + r() * 70, kind: k < 0.15 ? 1 : k < 0.33 ? 2 : 0, got: 0 }); t += 360 + r() * 260; }
      var S = { score: 0, bx: 150, tt: 0, I: I, hits: [] };
      function step() {
        S.tt += 20; var tt = S.tt;
        for (var i = 0; i < I.length; i++) { var it = I[i]; if (it.got || tt < it.t0) continue; var y = -20 + it.sp * (tt - it.t0) / 1000; if (y > BY + 14) { if (y > BY + 40) it.got = -1; continue; } if (y >= BY - 14 && Math.abs(it.x - S.bx) <= 38) { it.got = 1; it.gt = tt; var d = it.kind === 1 ? 3 : it.kind === 2 ? -2 : 1; S.score = Math.max(0, S.score + d); S.hits.push({ t: tt, x: it.x, kind: it.kind, d: d }); } }
      }
      S.adv = function (t) { while (S.tt + 20 <= t) step(); };
      S.act = function (t, a) { S.adv(t); S.bx = clamp(a[0], 34, W - 34); return 0; };
      S.sc = function () { return S.score; };
      S.draw = function (g, t) {
        sky(g, '#ffdbe8', '#ff9fc2');
        g.fillStyle = 'rgba(255,255,255,.35)'; for (var s = 0; s < 9; s++) heart(g, (s * 71 + 20) % W, 40 + (s * 53) % 250 + Math.sin(t / 1000 + s) * 6, 10 + (s % 3) * 4, 'rgba(255,255,255,.35)');
        I.forEach(function (it) { if (it.got === 1 || it.got === -1 || t < it.t0) return; var y = -20 + it.sp * (t - it.t0) / 1000; if (y > H + 20) return; var sz = it.kind === 1 ? 20 : 14; heart(g, it.x, y, sz, it.kind === 1 ? '#f5b301' : it.kind === 2 ? '#2b2230' : '#ff3d7f'); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(it.x - sz * 0.35, y - sz * 0.35, sz * 0.18, sz * 0.1, -0.6, 0, 6.3); g.fill(); if (it.kind === 2) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(it.x - 2, y - sz * 0.4); g.lineTo(it.x + 2, y); g.lineTo(it.x - 2, y + sz * 0.2); g.stroke(); } });
        var x = S.bx; g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(x, BY + 30, 40, 8, 0, 0, 6.3); g.fill();
        var gr = g.createLinearGradient(0, BY - 8, 0, BY + 30); gr.addColorStop(0, '#e9b873'); gr.addColorStop(1, '#a8672a'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 38, BY - 8); g.lineTo(x + 38, BY - 8); g.lineTo(x + 28, BY + 28); g.lineTo(x - 28, BY + 28); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(120,70,20,.45)'; g.lineWidth = 1.5; for (var l = 0; l < 4; l++) { g.beginPath(); g.moveTo(x - 36 + l * 3, BY - 2 + l * 8); g.lineTo(x + 36 - l * 3, BY - 2 + l * 8); g.stroke(); } for (l = -3; l <= 3; l++) { g.beginPath(); g.moveTo(x + l * 10, BY - 8); g.lineTo(x + l * 7.5, BY + 28); g.stroke(); }
        g.fillStyle = '#d9954a'; rr(g, x - 42, BY - 14, 84, 10, 5); g.fill(); heart(g, x, BY + 8, 9, 'rgba(255,255,255,.8)');
        S.hits.forEach(function (h) { if (t - h.t < 500 && t - h.t >= 0) { var q = (t - h.t) / 500; g.globalAlpha = 1 - q; txt(g, (h.d > 0 ? '+' : '') + h.d, h.x, BY - 24 - q * 34, 20, h.d > 0 ? '#16a34a' : '#dc2626'); g.globalAlpha = 1; } });
      };
      return S;
    },
    inp: { down: function (x) { return [Math.round(x)]; }, move: function (x) { return [Math.round(x)]; } }
  };

  /* ================= ৫. টাওয়ার বানাও ================= */
  G.tower = {
    id: 'tower', t: 'টাওয়ার বানাও', sub: 'ব্লক ঠিক জায়গায় বসাও', ico: '🏗️', c1: '#fcd34d', c2: '#f97316', dur: 45000, gap: 150, bot: 110,
    how: ['ব্লক ডানে-বামে দুলছে। ঠিক সময়ে ট্যাপ করে আগের ব্লকের ওপর বসাও।', 'যতটুকু বাইরে গেল, সেটুকু কেটে পড়ে যাবে। একদম ঠিক বসালে বোনাস!', 'ব্লক পুরো মিস করলে তোমার টাওয়ার শেষ। যার টাওয়ার উঁচু, সে জিতবে।'],
    sim: function (seed) {
      var S = { score: 0, lv: 0, tx: 150, tw: 110, ts: 700, over: 0, perf: 0, cut: null, stack: [[150, 110]] }, BH = 22;
      function speed(lv) { return Math.min(0.36, 0.12 + lv * 0.011); }
      S.pos = function (t) { var w = S.tw, lo = w / 2 + 6, hi = W - w / 2 - 6, L = hi - lo, d = Math.max(0, t - S.ts) * speed(S.lv), m = d % (2 * L); return lo + (m <= L ? m : 2 * L - m); };
      S.adv = function () {};
      S.act = function (t) {
        if (S.over) return null; var cx = S.pos(t), w = S.tw, l = Math.max(cx - w / 2, S.tx - S.tw / 2), rt = Math.min(cx + w / 2, S.tx + S.tw / 2), ov = rt - l;
        if (ov <= 0) { S.over = t; S.cut = { x: cx, w: w, lv: S.lv + 1, t: t }; return { k: 'fall', x: cx, y: 0 }; }
        var perfect = Math.abs(cx - S.tx) <= 4, nx, nw;
        if (perfect) { nx = S.tx; nw = S.tw; S.perf++; S.score += 15 + Math.min(S.perf, 5) * 2; } else { nx = (l + rt) / 2; nw = ov; S.perf = 0; S.score += 10; S.cut = { x: cx < S.tx ? (cx - w / 2 + l) / 2 : (rt + cx + w / 2) / 2, w: w - ov, lv: S.lv + 1, t: t, side: cx < S.tx ? -1 : 1 }; }
        S.lv++; S.tx = nx; S.tw = nw; S.ts = t; S.stack.push([nx, nw]); return { k: perfect ? 'perfect' : 'tap', x: nx, y: 0, pts: perfect ? 15 : 10 };
      };
      S.sc = function () { return S.score; };
      S.draw = function (g, t) {
        sky(g, '#fde68a', '#fb923c'); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(240, 70, 28, 0, 6.3); g.fill();
        var top = 330 - Math.max(0, S.lv - 6) * BH; var cam = Math.max(0, S.lv - 6) * BH;
        g.fillStyle = '#8b5a2b'; g.fillRect(0, 352 + cam, W, 80);
        for (var i = 0; i < S.stack.length; i++) { var b = S.stack[i], y = 330 - i * BH + cam; if (y > H + 30 || y < -30) continue; g.fillStyle = 'hsl(' + (i * 28 % 360) + ',72%,60%)'; rr(g, b[0] - b[1] / 2, y, b[1], BH - 2, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(b[0] - b[1] / 2 + 3, y + 2, b[1] - 6, 4); }
        if (!S.over) { var cx = S.pos(t), y2 = 330 - (S.stack.length) * BH + cam; g.fillStyle = 'hsl(' + (S.stack.length * 28 % 360) + ',72%,60%)'; rr(g, cx - S.tw / 2, y2, S.tw, BH - 2, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(cx - S.tw / 2 + 3, y2 + 2, S.tw - 6, 4); }
        if (S.cut && t - S.cut.t < 700 && t >= S.cut.t) { var q = (t - S.cut.t) / 700, yy = 330 - (S.cut.lv - 1) * BH + cam + q * q * 360; g.save(); g.globalAlpha = 1 - q; g.translate(S.cut.x, yy); g.rotate(q * 0.9 * (S.cut.side || 1)); g.fillStyle = '#ef4444'; g.fillRect(-S.cut.w / 2, 0, S.cut.w, BH - 2); g.restore(); }
        txt(g, 'উচ্চতা ' + S.lv, 150, 40, 18, 'rgba(120,53,15,.8)');
        if (S.over) txt(g, 'টাওয়ার শেষ!', 150, 200, 26, '#7c2d12');
      };
      return S;
    },
    inp: { down: function () { return []; } }
  };

  /* ================= ৬. রঙের রাজা ================= */
  function cbPos(n, b) { var cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), bw = (W - 20 - (cols - 1) * 10) / cols, bh = n <= 4 ? 70 : 62, x = 10 + (b % cols) * (bw + 10), y = H - 14 - rows * bh - (rows - 1) * 10 + Math.floor(b / cols) * (bh + 10); return [x, y, bw, bh]; }
  G.color = {
    id: 'color', t: 'রঙের রাজা', sub: 'দেখানো রঙের বোতামে দ্রুত ট্যাপ', ico: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="17" cy="17" r="11" fill="#ef4444"/><circle cx="31" cy="17" r="11" fill="#3b82f6" fill-opacity=".85"/><circle cx="24" cy="30" r="11" fill="#facc15" fill-opacity=".85"/><circle cx="24" cy="21" r="5" fill="#fff" fill-opacity=".9"/></svg>', c1: '#f0abfc', c2: '#6366f1', dur: 30000, gap: 80, bot: 230,
    how: ['ওপরে একটা রঙ দেখাবে। নিচের বোতাম থেকে একই রঙটা দ্রুত ট্যাপ করো।', 'যত তাড়াতাড়ি ধরবে, তত বেশি পয়েন্ট। ভুল বোতামে ৫ পয়েন্ট কাটা যাবে।', 'ধাপে ধাপে সময় কমবে আর বোতাম বাড়বে। ৩০ সেকেন্ডে বেশি পয়েন্ট যার, সে জিতবে।'],
    sim: function (seed) {
      var r = rng(seed), R = [], i, k;
      for (i = 0; i < 260; i++) { var n = Math.min(6, 3 + Math.floor(i / 5)), cols = []; for (k = 0; k < 6; k++) cols.push(k); for (k = 5; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = cols[k]; cols[k] = cols[j]; cols[j] = tmp; } var perm = cols.slice(0, n), tg = perm[Math.floor(r() * n)]; R.push({ n: n, perm: perm, target: tg, lim: Math.max(1100, 3000 - 110 * i) }); }
      var S = { score: 0, i: 0, st: 300, streak: 0, wrong: 0, last: null };
      S.adv = function (t) { while (S.st + R[S.i].lim <= t) { S.st += R[S.i].lim; S.i++; S.streak = 0; } };
      S.act = function (t, a) {
        S.adv(t); if (t < S.st) return null; var rd = R[S.i], b = a[0] | 0; if (b < 0 || b >= rd.n) return null;
        if (rd.perm[b] === rd.target) { var bonus = Math.max(0, Math.floor((S.st + rd.lim - t) / rd.lim * 8)); S.score += 10 + bonus; S.streak++; S.i++; S.st = t; S.last = { t: t, ok: 1, pts: 10 + bonus }; return { k: 'good', pts: 10 + bonus, b: b }; }
        S.score = Math.max(0, S.score - 5); S.streak = 0; S.wrong++; S.last = { t: t, ok: 0, pts: -5 }; return { k: 'bad', pts: -5, b: b };
      };
      S.sc = function () { return S.score; };
      S.draw = function (g, t) {
        sky(g, '#1e1b4b', '#4c1d95'); S.adv(t); var rd = R[S.i], rem = clamp(1 - (t - S.st) / rd.lim, 0, 1);
        g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, 20, 20, W - 40, 10, 5); g.fill(); g.fillStyle = rem < 0.3 ? '#f43f5e' : '#fde047'; rr(g, 20, 20, (W - 40) * rem, 10, 5); g.fill();
        var pul = 1 + Math.sin(t / 160) * 0.03; g.save(); g.translate(150, 120); g.scale(pul, pul); g.fillStyle = SOLID[rd.target]; g.shadowColor = SOLID[rd.target]; g.shadowBlur = 30; g.beginPath(); g.arc(0, 0, 62, 0, 6.3); g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-20, -26, 22, 11, -0.6, 0, 6.3); g.fill(); g.restore();
        txt(g, 'এই রঙটা ধরো', 150, 214, 15, 'rgba(255,255,255,.8)'); if (S.streak > 1) txt(g, '🔥 ' + S.streak + ' টানা', 150, 240, 15, '#fde047');
        for (var b = 0; b < rd.n; b++) { var p = cbPos(rd.n, b); g.fillStyle = SOLID[rd.perm[b]]; rr(g, p[0], p[1], p[2], p[3], 16); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; rr(g, p[0] + 6, p[1] + 5, p[2] - 12, p[3] * 0.3, 10); g.fill(); }
        if (S.last && t - S.last.t < 450) { var q = (t - S.last.t) / 450; g.globalAlpha = 1 - q; txt(g, (S.last.pts > 0 ? '+' : '') + S.last.pts, 150, 190 - q * 30, 26, S.last.ok ? '#86efac' : '#fca5a5'); g.globalAlpha = 1; }
      };
      S.round = function () { return R[S.i]; };
      return S;
    },
    inp: { down: function (x, y, ui, S) { var rd = S.round(); for (var b = 0; b < rd.n; b++) { var p = cbPos(rd.n, b); if (x >= p[0] && x <= p[0] + p[2] && y >= p[1] && y <= p[1] + p[3]) return [b]; } return null; } }
  };

  /* ================= ৭. গোলকধাঁধা রেস ================= */
  var MC = 9, MR = 12, MS = 33, MX = 1.5, MY = 12;
  G.maze = {
    id: 'maze', t: 'গোলকধাঁধা রেস', sub: 'আগে বের হওয়ার পথ খুঁজে পাও', ico: '🧭', c1: '#5eead4', c2: '#0ea5e9', dur: 60000, gap: 70, bot: 1180, lowerWins: false,
    how: ['দুজনের গোলকধাঁধা একই। নিচের ডান কোণের পতাকায় আগে পৌঁছাও।', 'নিচের তীর বোতাম চাপো (ধরে রাখলে চলতে থাকবে), অথবা পর্দায় আঙুল টেনে (সোয়াইপ) যাও।', 'আগে যে পৌঁছাবে সে জিতবে। কেউ না পৌঁছালে যে পতাকার কাছে, সে জিতবে।'],
    sim: function (seed) {
      var r = rng(seed), open = [], seen = [], i, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
      for (i = 0; i < MC * MR; i++) { open.push([0, 0, 0, 0]); seen.push(0); }
      var st = [[0, 0]]; seen[0] = 1;
      while (st.length) { var c = st[st.length - 1], opts = []; for (var d = 0; d < 4; d++) { var nx = c[0] + DX[d], ny = c[1] + DY[d]; if (nx >= 0 && ny >= 0 && nx < MC && ny < MR && !seen[ny * MC + nx]) opts.push(d); } if (!opts.length) { st.pop(); continue; } var dd = opts[Math.floor(r() * opts.length)], n2 = [c[0] + DX[dd], c[1] + DY[dd]]; open[c[1] * MC + c[0]][dd] = 1; open[n2[1] * MC + n2[0]][(dd + 2) % 4] = 1; seen[n2[1] * MC + n2[0]] = 1; st.push(n2); }
      var dist = []; for (i = 0; i < MC * MR; i++) dist.push(-1); dist[(MR - 1) * MC + MC - 1] = 0; var q = [[MC - 1, MR - 1]];
      while (q.length) { var u = q.shift(); for (var e = 0; e < 4; e++) if (open[u[1] * MC + u[0]][e]) { var vx = u[0] + DX[e], vy = u[1] + DY[e]; if (dist[vy * MC + vx] < 0) { dist[vy * MC + vx] = dist[u[1] * MC + u[0]] + 1; q.push([vx, vy]); } } }
      var S = { x: 0, y: 0, fin: 0, open: open, dist: dist, trail: [[0, 0]], steps: 0 };
      S.adv = function () {};
      S.act = function (t, a) {
        if (S.fin) return null; var d = a[0] | 0; if (d < 0 || d > 3 || !open[S.y * MC + S.x][d]) return null;
        S.x += DX[d]; S.y += DY[d]; S.steps++; S.mt = t; S.trail.push([S.x, S.y]); if (S.x === MC - 1 && S.y === MR - 1) S.fin = t;
        return { k: 'step', d: d };
      };
      S.left = function () { return dist[S.y * MC + S.x]; };
      S.sc = function () { return S.fin ? 1000 + Math.max(0, Math.round((60000 - S.fin) / 10)) : 500 - S.left(); };
      S.can = function (d) { return !!open[S.y * MC + S.x][d]; };
      S.draw = function (g, t) {
        sky(g, '#0f766e', '#134e4a'); g.fillStyle = '#f0fdfa'; rr(g, MX - 1, MY - 1, MC * MS + 2, MR * MS + 2, 8); g.fill();
        g.fillStyle = 'rgba(94,234,212,.35)'; S.trail.forEach(function (c2) { g.fillRect(MX + c2[0] * MS + 8, MY + c2[1] * MS + 8, MS - 16, MS - 16); });
        g.strokeStyle = '#0f766e'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
        for (var y = 0; y < MR; y++) for (var x = 0; x < MC; x++) { var o = open[y * MC + x], px = MX + x * MS, py = MY + y * MS; if (!o[0]) { g.moveTo(px, py); g.lineTo(px + MS, py); } if (!o[3]) { g.moveTo(px, py); g.lineTo(px, py + MS); } if (y === MR - 1 && !o[2]) { g.moveTo(px, py + MS); g.lineTo(px + MS, py + MS); } if (x === MC - 1 && !o[1]) { g.moveTo(px + MS, py); g.lineTo(px + MS, py + MS); } }
        g.stroke();
        var fx = MX + (MC - 1) * MS + MS / 2, fy = MY + (MR - 1) * MS + MS / 2; g.fillStyle = '#facc15'; g.fillRect(fx - 7, fy - 12, 3, 22); g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(fx - 4, fy - 12); g.lineTo(fx + 10, fy - 7); g.lineTo(fx - 4, fy - 2); g.fill();
        var hx = MX + S.x * MS + MS / 2, hy = MY + S.y * MS + MS / 2 + Math.sin(t / 220) * 1.2; heart(g, hx, hy, 11, '#e11d6a'); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(hx - 3, hy - 4, 3, 1.6, -0.6, 0, 6.3); g.fill();
        if (S.fin) txt(g, 'পৌঁছে গেছ! 🎉', 150, 210, 26, '#f97316');
      };
      return S;
    },
    ctl: 'dpad',
    inp: {
      down: function (x, y, ui) { ui.sx = x; ui.sy = y; return null; },
      up: function (x, y, ui) { var dx = x - ui.sx, dy = y - ui.sy; if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return null; ui.run = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0); return null; }
    },
    tick: function (ui, t, S, feed) {
      var d = ui.hold != null ? ui.hold : ui.run; if (d == null || d < 0) return; if (t - (ui.lm || -999) < 85) return;
      ui.lm = t; var r = feed(d); if (r === null) { ui.run = null; }
    },
    finished: function (S) { return !!S.fin; }
  };

  /* ================= ৮. ফল কাটার চ্যালেঞ্জ ================= */
  var FR = [['#fecaca', '#dc2626', '#16a34a'], ['#fed7aa', '#ea580c', '#16a34a'], ['#fef08a', '#ca8a04', '#65a30d'], ['#bbf7d0', '#16a34a', '#166534'], ['#e9d5ff', '#9333ea', '#16a34a']];
  G.fruit = {
    id: 'fruit', t: 'ফল কাটার চ্যালেঞ্জ', sub: 'ফল কাটো, বোমা এড়াও', ico: '🍉', c1: '#fda4af', c2: '#16a34a', dur: 30000, gap: 30, bot: 34,
    how: ['ফল ওপরে উঠে পড়ে যাবে। আঙুল টেনে (বা ট্যাপ করে) ফল কেটে ফেলো।', 'প্রতিটা ফল +১। কালো বোমায় লাগলে ১০ পয়েন্ট কাটা যাবে, তাই এড়িয়ে চলো!', 'দুজনের ফল একই। ৩০ সেকেন্ডে বেশি পয়েন্ট যার, সে জিতবে।'],
    sim: function (seed) {
      var r = rng(seed), F = [], t = 350;
      while (t < 28500) { var vol = r() < 0.25 ? 2 : 1; for (var v = 0; v < vol; v++) { var x0 = 40 + r() * (W - 80); F.push({ t0: t + v * 120, x: x0, vx: (150 - x0) * 0.22 + (r() - 0.5) * 70, vy: -(500 + r() * 120), kind: Math.floor(r() * 5), bomb: r() < 0.16, cut: 0 }); } t += 520 + r() * 300; }
      var S = { score: 0, F: F, cuts: [] };
      S.pos = function (f, t) { var d = (t - f.t0) / 1000; return [f.x + f.vx * d, H + 30 + f.vy * d + 210 * d * d]; };
      S.adv = function () {};
      S.act = function (t, a) {
        var res = null, n = 0; for (var i = 0; i < F.length; i++) { var f = F[i]; if (f.cut || t < f.t0) continue; var p = S.pos(f, t); if (p[1] > H + 60) continue; var dx = a[0] - p[0], dy = a[1] - p[1]; if (dx * dx + dy * dy <= 34 * 34) { f.cut = 1; f.ct = t; f.cx = p[0]; f.cy = p[1]; if (f.bomb) { S.score = Math.max(0, S.score - 10); res = { k: 'bomb', x: p[0], y: p[1], pts: -10 }; } else { S.score++; n++; res = res && res.k === 'bomb' ? res : { k: 'cut', x: p[0], y: p[1], pts: n, c: f.kind }; } } }
        return res || null;
      };
      S.sc = function () { return S.score; };
      S.draw = function (g, t, ui) {
        sky(g, '#fff1d6', '#fdba74'); g.fillStyle = 'rgba(120,53,15,.07)'; for (var s = 0; s < 8; s++) g.fillRect(0, s * 56, W, 28);
        F.forEach(function (f) {
          if (t < f.t0) return; var p = S.pos(f, t); if (p[1] > H + 80 && !f.cut) return; var c = FR[f.kind], rot = (t - f.t0) / 400 * (f.kind % 2 ? 1 : -1);
          if (f.cut) { var q = (t - f.ct) / 700; if (q > 1) return; var fy = f.cy + q * q * 200 + q * 40; g.save(); g.globalAlpha = 1 - q; if (f.bomb) { g.fillStyle = '#f97316'; g.beginPath(); g.arc(f.cx, f.cy, 20 + q * 50, 0, 6.3); g.globalAlpha = (1 - q) * 0.7; g.fill(); } else { [-1, 1].forEach(function (sd) { g.save(); g.translate(f.cx + sd * q * 40, fy); g.rotate(sd * q * 2); g.fillStyle = c[1]; g.beginPath(); g.arc(0, 0, 24, sd > 0 ? -1.57 : 1.57, sd > 0 ? 1.57 : 4.71); g.closePath(); g.fill(); g.fillStyle = c[0]; g.beginPath(); g.arc(0, 0, 19, sd > 0 ? -1.57 : 1.57, sd > 0 ? 1.57 : 4.71); g.closePath(); g.fill(); g.restore(); }); g.fillStyle = c[1]; g.globalAlpha = (1 - q) * 0.5; g.beginPath(); g.arc(f.cx, f.cy, 14 + q * 40, 0, 6.3); g.fill(); } g.restore(); return; }
          g.save(); g.translate(p[0], p[1]); g.rotate(rot);
          if (f.bomb) { ball(g, 0, 0, 22, ['#6b7280', '#111827']); g.strokeStyle = '#a16207'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -18); g.quadraticCurveTo(14, -28, 20, -26); g.stroke(); g.fillStyle = '#f97316'; g.beginPath(); g.arc(21, -27, 4 + Math.sin(t / 60) * 1.2, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.font = '800 14px system-ui'; g.textAlign = 'center'; g.fillText('☠', 0, 5); }
          else { ball(g, 0, 0, 24, [c[0], c[1]]); g.fillStyle = c[2]; g.beginPath(); g.ellipse(4, -24, 9, 4, -0.5, 0, 6.3); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-8, -9, 6, 3.4, -0.7, 0, 6.3); g.fill(); }
          g.restore();
        });
        if (ui && ui.trail && ui.trail.length > 1) { g.lineCap = 'round'; for (var i = 1; i < ui.trail.length; i++) { var a = ui.trail[i - 1], b = ui.trail[i], age = t - b[2]; if (age > 260) continue; g.strokeStyle = 'rgba(255,255,255,' + (1 - age / 260) + ')'; g.lineWidth = 7 * (1 - age / 260); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
      };
      return S;
    },
    inp: { down: function (x, y) { return [Math.round(x), Math.round(y)]; }, move: function (x, y) { return [Math.round(x), Math.round(y)]; } },
    trail: true
  };

  AG.ArcadeGames = { G: G, LIST: ['balloon', 'whack', 'bubble', 'basket', 'tower', 'color', 'maze', 'fruit'], W: W, H: H, rng: rng, PNAME: PNAME, SOLID: SOLID, heart: heart };
})(window.AG);
