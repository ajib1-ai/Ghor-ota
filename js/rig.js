/* কোডে আঁকা ফাইটার: হাড়ের কাঠামো (স্কেলিটন) + IK। ছবি লাগে না।
   হাঁটা, ঝাঁপ, আঘাতের আগের টান, আঘাত, ফেরা, ঠেকানো, মার খাওয়া, পড়ে যাওয়া সবই হাত-পা আলাদা নড়ে। */
(function (AG) {
  'use strict';
  var TL = 30, LT = 23, LS = 23, UA = 16, FA = 16, HIP = 45;
  var cl = function (t) { return t < 0 ? 0 : t > 1 ? 1 : t; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { t = cl(t); return t * t * (3 - 2 * t); };
  var eout = function (t) { t = cl(t); return 1 - Math.pow(1 - t, 3); };
  var ein = function (t) { t = cl(t); return t * t * t; };
  var KEYS = ['ln', 'px', 'py', 'hr', 'fx', 'fy', 'bx', 'by', 'lx', 'ly', 'mx', 'my', 'wa', 'wb', 'two'];
  function mix(a, b, t) { var o = {}; for (var i = 0; i < KEYS.length; i++) { var k = KEYS[i]; o[k] = lerp(a[k], b[k], t); } return o; }
  function ex(base, d) { var o = {}; for (var i = 0; i < KEYS.length; i++) o[KEYS[i]] = base[KEYS[i]]; for (var k in d) o[k] = d[k]; return o; }

  /* ---------- ভঙ্গিমা (হাতের লক্ষ্য কাঁধ থেকে, পায়ের লক্ষ্য মাটি থেকে) ---------- */
  var BASE = { ln: .05, px: 0, py: 0, hr: 0, fx: 15, fy: 12, bx: 6, by: 22, lx: 9, ly: 0, mx: -9, my: 0, wa: 0, wb: 0, two: 0 };
  var PO = [
    { /* জাদুকর */
      idle: ex(BASE, { wa: .05 }),
      run: ex(BASE, { ln: .2, fx: 17, fy: 8, wa: .35 }),
      jump: ex(BASE, { ln: .1, fx: 18, fy: -8, bx: 10, by: -4, wa: .5 }),
      blk: ex(BASE, { ln: -.1, py: 3, fx: 17, fy: -2, bx: 9, by: 0, wa: 1.57, two: 1, lx: 9, mx: -11 }),
      hit: ex(BASE, { ln: -.32, px: -6, hr: -.4, fx: -3, fy: 8, bx: -7, by: 18, lx: 5, mx: -14, wa: -.5 }),
      a1W: ex(BASE, { ln: -.14, px: -5, py: 1, fx: 4, fy: -14, bx: 0, by: -6, wa: -.95, two: 1, lx: 7, mx: -13 }),
      a1A: ex(BASE, { ln: .24, px: 7, py: 3, fx: 30, fy: 6, bx: 22, by: 2, wa: 2.15, two: 1, lx: 19, mx: -13 }),
      a2W: ex(BASE, { ln: -.12, px: -3, fx: 8, fy: 0, bx: 12, by: -6, wa: .25, lx: 8, mx: -12 }),
      a2A: ex(BASE, { ln: .14, px: 4, fx: 30, fy: -6, bx: 25, by: -2, wa: 1.4, lx: 15, mx: -11 }),
      spW: ex(BASE, { ln: -.06, py: 2, fx: 8, fy: -36, bx: 15, by: -32, wa: .15, two: 1, lx: 11, mx: -11 }),
      spA: ex(BASE, { ln: .3, px: 5, py: 6, fx: 26, fy: 22, bx: 20, by: 16, wa: 2.55, two: 1, lx: 17, mx: -12 })
    },
    { /* ঘাতক */
      idle: ex(BASE, { ln: .24, px: 2, py: 4, fx: 19, fy: 9, bx: 11, by: 12, lx: 12, mx: -12, wa: 1.0, wb: .5 }),
      run: ex(BASE, { ln: .38, px: 3, py: 5, fx: 20, fy: 10, bx: 8, by: 14, wa: 1.2, wb: .6 }),
      jump: ex(BASE, { ln: .25, fx: 22, fy: 0, bx: 4, by: 6, wa: 1.3, wb: -.2 }),
      blk: ex(BASE, { ln: -.04, py: 5, fx: 17, fy: -2, bx: 14, by: -8, wa: .35, wb: -.35, lx: 10, mx: -10 }),
      hit: ex(BASE, { ln: -.3, px: -6, hr: -.4, fx: -2, fy: 10, bx: -6, by: 16, wa: -.6, wb: -.8, lx: 6, mx: -15 }),
      a1W: ex(BASE, { ln: .1, px: -6, py: 5, fx: 4, fy: -6, bx: 8, by: 10, wa: -.7, wb: .5, lx: 8, mx: -14 }),
      a1A: ex(BASE, { ln: .36, px: 9, py: 6, fx: 33, fy: 8, bx: 14, by: 10, wa: 1.75, wb: .5, lx: 19, mx: -14 }),
      a2W: ex(BASE, { ln: .06, px: -9, py: 8, fx: 12, fy: 6, bx: 4, by: 14, wa: 1.2, wb: .6, lx: 8, mx: -16 }),
      a2A: ex(BASE, { ln: .66, px: 14, py: 9, fx: 34, fy: 2, bx: -10, by: 8, wa: 1.5, wb: -.4, lx: 24, mx: -18 }),
      spW: ex(BASE, { ln: .1, py: 4, fx: 15, fy: -22, bx: 10, by: -24, wa: .55, wb: -.5, lx: 10, mx: -12 }),
      spA: ex(BASE, { ln: .5, px: 8, py: 7, fx: 35, fy: 6, bx: 30, by: -4, wa: 1.95, wb: 1.2, lx: 20, mx: -16 })
    },
    { /* যোদ্ধা */
      idle: ex(BASE, { ln: .08, py: 2, fx: 17, fy: 8, lx: 12, mx: -12, wa: .55, two: 1 }),
      run: ex(BASE, { ln: .2, py: 3, fx: 18, fy: 6, wa: .8, two: 1 }),
      jump: ex(BASE, { ln: .12, fx: 17, fy: -6, wa: .9, two: 1 }),
      blk: ex(BASE, { ln: -.1, py: 4, fx: 18, fy: -4, wa: .02, two: 1, lx: 12, mx: -13 }),
      hit: ex(BASE, { ln: -.28, px: -6, hr: -.35, fx: 4, fy: 8, wa: -.1, two: 1, lx: 6, mx: -15 }),
      a1W: ex(BASE, { ln: -.22, px: -7, py: 2, fx: -2, fy: -26, wa: -.45, two: 1, lx: 8, mx: -15 }),
      a1A: ex(BASE, { ln: .36, px: 11, py: 5, fx: 30, fy: 14, wa: 2.5, two: 1, lx: 20, mx: -14 }),
      a2W: ex(BASE, { ln: -.12, px: -3, py: 1, fx: 6, fy: -37, wa: .12, two: 1, lx: 9, mx: -13 }),
      a2A: ex(BASE, { ln: .42, px: 8, py: 9, fx: 24, fy: 22, wa: 2.9, two: 1, lx: 19, mx: -14 }),
      spW: ex(BASE, { ln: .1, py: 6, fx: 26, fy: -2, wa: 1.57, two: 1, lx: 13, mx: -13 }),
      spA: ex(BASE, { ln: .18, py: 6, fx: 26, fy: -2, wa: 1.57, two: 1, lx: 13, mx: -13 })
    }
  ];

  /* ---------- দুই-হাড়ের IK ---------- */
  function ik(ax, ay, tx, ty, l1, l2, pref) {
    var dx = tx - ax, dy = ty - ay, d = Math.sqrt(dx * dx + dy * dy), mxd = l1 + l2 - .05;
    if (d > mxd) { tx = ax + dx / d * mxd; ty = ay + dy / d * mxd; dx = tx - ax; dy = ty - ay; d = mxd; }
    if (d < .5) d = .5;
    var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d;
    var mx = ax + ux * a, my = ay + uy * a, nx = -uy, ny = ux, e1 = [mx + nx * h, my + ny * h], e2 = [mx - nx * h, my - ny * h];
    var j = pref === 'fwd' ? (e1[0] > e2[0] ? e1 : e2) : (e1[1] > e2[1] ? e1 : e2);
    return { j: j, t: [tx, ty] };
  }
  var rot = function (ln, x, y) { var s = Math.sin(ln), c = Math.cos(ln); return [x * c - y * s, x * s + y * c]; };

  /* ---------- অবস্থা থেকে ভঙ্গিমা ---------- */
  function poseOf(F, cls) {
    var K = PO[cls], st = F.st, t = F.stt || 0, T = F.t || 0, P, W = {}, m = AG.FightCH && AG.FightCH[F.ch] && AG.FightCH[F.ch].m;
    var x = { slash: 0, tipk: 0 };
    if (st === 'idle') {
      P = ex(K.idle, {}); var b = Math.sin(T * 3.1); P.py += b * .9; P.ln += b * .012; P.fy += b * .8; P.by += Math.sin(T * 3.1 + 1) * 1; P.hr = Math.sin(T * 1.3) * .03;
    } else if (st === 'run') {
      var ph = T * 13, sp = Math.abs(F.vx || 0) / 110; P = ex(K.run, {});
      P.py += Math.abs(Math.sin(ph)) * -3.2 + 2; P.ln += Math.sin(ph * 2) * .02; P.hr = -Math.sin(ph * 2) * .03; P.bx = lerp(K.run.bx, 6, 0) + Math.sin(ph + 3.14) * 9; P.by += Math.abs(Math.sin(ph)) * 1.5;
      if (cls === 0) P.fx += Math.sin(ph + 3.14) * 2;
      W.run = ph; W.sp = Math.min(1.3, Math.max(.7, sp));
    } else if (st === 'jump') {
      var vy = F.vy || 0, up = cl((-vy + 80) / 400); P = ex(K.jump, {});
      P.lx = lerp(14, 6, up); P.ly = lerp(-2, -17, up); P.mx = lerp(-12, -14, up); P.my = lerp(-1, -10, up); P.py = lerp(-3, 2, up) - 2; P.ln += lerp(-.08, .06, up);
      if (cls === 1) { P.lx = lerp(14, 12, up); P.ly = lerp(-2, -15, up); }
    } else if (st === 'blk') {
      P = ex(K.blk, {}); var q = smooth(t / .09); P = mix(K.idle, K.blk, q); P.py += Math.sin(T * 9) * .5;
    } else if (st === 'hit') {
      var q2 = eout(t / .06), r2 = smooth((t - .12) / .35); P = mix(K.idle, K.hit, q2 * (1 - r2 * .35));
    } else if (st === 'ko') {
      P = mix(K.hit, ex(K.hit, { ln: -.1, fx: -10, fy: 14, bx: -12, by: 16, lx: 8, mx: -6, wa: -1.2 }), smooth(t / .5));
    } else if ((st === 'a1' || st === 'a2' || st === 'sp') && m) {
      var mm = m[st], w = mm.w, a = mm.a, r = mm.r, A = K[st + 'A'], Wp = K[st + 'W'], q3;
      if (t < w) { P = mix(K.idle, Wp, smooth(t / w)); x.slash = 0; W.ph = 'w'; W.k = t / w; }
      else if (t < w + a) { q3 = eout((t - w) / Math.max(.02, a)); P = mix(Wp, A, q3); W.ph = 'a'; W.k = (t - w) / Math.max(.001, a); }
      else { q3 = smooth((t - w - a) / Math.max(.05, r)); P = mix(A, K.idle, q3); W.ph = 'r'; W.k = q3; }
      if (st === 'sp' && cls === 2) { var sp2 = t * 24; P.wa = sp2; P.ln = .15 + Math.sin(sp2) * .08; P.py = 6 + Math.sin(sp2 * 2) * 2; W.spin = sp2; }
      if (st === 'sp' && cls === 0) { P.py += Math.sin(T * 9) * 1.2; }
    } else P = ex(K.idle, {});
    W.P = P; return W;
  }

  /* ---------- কাঠামো ---------- */
  function skeleton(P, W) {
    var pel = [P.px, -HIP + P.py], S = {};
    var nk = rot(P.ln, 0, -TL); S.pel = pel; S.neck = [pel[0] + nk[0], pel[1] + nk[1]];
    var sh = rot(P.ln, 0, -3); S.sh = [S.neck[0] + 1.5 + sh[0] * 0, S.neck[1] + 3];
    var hd = rot(P.ln + P.hr, 0, -11); S.head = [S.neck[0] + hd[0] + 1, S.neck[1] + hd[1]];
    S.hipF = [pel[0] + 2, pel[1]]; S.hipB = [pel[0] - 2, pel[1]];
    var lF, lB;
    if (W.run != null) {
      var ph = W.run, A = 17 * W.sp, lift = 13;
      var fx = function (p) { var c = Math.cos(p), s = Math.sin(p); return [A * c + 1, s < 0 ? lift * s : 0]; };
      lF = fx(ph); lB = fx(ph + Math.PI);
    } else { lF = [P.lx, P.ly]; lB = [P.mx, P.my]; }
    var kF = ik(S.hipF[0], S.hipF[1], lF[0], lF[1], LT, LS, 'fwd'), kB = ik(S.hipB[0], S.hipB[1], lB[0], lB[1], LT, LS, 'fwd');
    S.kneeF = kF.j; S.footF = kF.t; S.kneeB = kB.j; S.footB = kB.t;
    var fh = [S.sh[0] + P.fx, S.sh[1] + P.fy], wd = [Math.sin(P.wa), -Math.cos(P.wa)], bh;
    if (P.two > .01) { var tx = fh[0] - wd[0] * 17, ty = fh[1] - wd[1] * 17; bh = [lerp(S.sh[0] + P.bx, tx, P.two), lerp(S.sh[1] + P.by, ty, P.two)]; } else bh = [S.sh[0] + P.bx, S.sh[1] + P.by];
    var eF = ik(S.sh[0], S.sh[1], fh[0], fh[1], UA, FA, 'down'), eB = ik(S.sh[0] - 1, S.sh[1], bh[0], bh[1], UA, FA, 'down');
    S.elF = eF.j; S.handF = eF.t; S.elB = eB.j; S.handB = eB.t; S.wd = wd; S.wdb = [Math.sin(P.wb), -Math.cos(P.wb)];
    return S;
  }

  /* ---------- আঁকার ছোট সরঞ্জাম ---------- */
  function cap(g, a, b, w0, w1) {
    var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / d, ny = dx / d;
    g.beginPath(); g.moveTo(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2); g.lineTo(b[0] + nx * w1 / 2, b[1] + ny * w1 / 2); g.arc(b[0], b[1], w1 / 2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); g.lineTo(a[0] - nx * w0 / 2, a[1] - ny * w0 / 2); g.arc(a[0], a[1], w0 / 2, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); g.closePath();
  }
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  function lg(g, x0, y0, x1, y1, st) { var q = g.createLinearGradient(x0, y0, x1, y1); for (var i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; }
  function limb(g, a, e, h, w0, w1, w2, c0, c1) { g.fillStyle = lg(g, a[0], a[1] - 6, h[0], h[1] + 6, [0, c0, 1, c1]); cap(g, a, e, w0, w1); g.fill(); cap(g, e, h, w1, w2); g.fill(); }
  var NOGLOW = false;
  function glow(g, x, y, r, c, a) { if (NOGLOW) return; g.save(); g.globalCompositeOperation = 'lighter'; var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha *= a; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.restore(); }

  /* ---------- রং ---------- */
  var PAL = {
    h: [
      { c1: '#c1272d', c2: '#6e1018', c3: '#2c070b', trim: '#e8b84a', glow: '#ff8a3c', skin: '#e0b090' },
      { c1: '#33426e', c2: '#161d33', c3: '#0a0d1a', trim: '#6aa7ff', glow: '#7fdcff', skin: '#d2a98c', scarf: '#2f6bd0', blade: '#aef0ff' },
      { c1: '#6a7288', c2: '#3a4050', c3: '#171a22', trim: '#c9a35a', glow: '#ff6a2a', skin: '#caa088', cape: '#b01e1e', cape2: '#5a0d0d', blade: '#ffb27a' }
    ],
    w: [
      { c1: '#d63384', c2: '#7d1650', c3: '#35081f', trim: '#f4c866', glow: '#ff8a3c', skin: '#e8bda0' },
      { c1: '#4a3a78', c2: '#221a44', c3: '#0f0a22', trim: '#ff8fd0', glow: '#ffa6e6', skin: '#e2b89c', scarf: '#d83a8d', blade: '#ffc2ee' },
      { c1: '#7a6a8a', c2: '#443a55', c3: '#1b1624', trim: '#e8b873', glow: '#ff6aa0', skin: '#e0b49c', cape: '#c2206a', cape2: '#610b36', blade: '#ffb8d0' }
    ]
  };

  /* ---------- ফাইটার আঁকা ---------- */
  function drawRaw(g, F, o) {
    o = o || {}; var cls = F.ch, role = F.role === 'w' ? 'w' : 'h', pal = PAL[role][cls], W = poseOf(F, cls), P = W.P, T = F.t || 0, dir = F.f || 1;
    var S = skeleton(P, W), now = performance.now();
    /* কাপড়ের দুলুনি (স্প্রিং) */
    var R = F._rg || (F._rg = { c: 0, v: 0, l: now }); var dt = Math.min(.05, Math.max(0, (now - R.l) / 1000)); R.l = now;
    var vloc = (F.vx || 0) * dir, tg = -vloc * .0045 - P.ln * .6 + Math.sin(T * 2.6) * .05 - ((F.vy || 0) / 600);
    R.v += (tg - R.c) * 90 * dt - R.v * 6 * dt; R.c += R.v * dt; var sw = Math.max(-.9, Math.min(.9, R.c));
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    var tip = [0, 0];
    if (cls === 0) tip = mage(g, S, P, W, pal, sw, T, role, F);
    else if (cls === 1) tip = assassin(g, S, P, W, pal, sw, T, role, F);
    else tip = berserker(g, S, P, W, pal, sw, T, role, F);
    g.restore();
    return { tip: tip, W: W, S: S };
  }

  /* ----- জাদুকর ----- */
  function mage(g, S, P, W, c, sw, T, role, F) {
    var pel = S.pel, nk = S.neck, hd = S.head;
    /* পেছনের হাত */
    g.fillStyle = lg(g, 0, 0, 0, 1, [0, c.c2, 1, c.c3]);
    limb(g, S.sh, S.elB, S.handB, 7, 6.5, 5, c.c2, c.c3); g.fillStyle = c.skin; g.beginPath(); g.arc(S.handB[0], S.handB[1], 2.8, 0, 6.283); g.fill();
    /* পায়ের নিচের অংশ (জুতো) */
    var boot = function (k, f, col) { g.fillStyle = col; cap(g, k, f, 7, 5.5); g.fill(); g.fillStyle = '#1a0c0c'; g.beginPath(); g.ellipse(f[0] + 3, f[1] - 1.5, 6.5, 3, 0, 0, 6.283); g.fill(); };
    boot(S.kneeB, S.footB, c.c3);
    /* পেছনের আলখাল্লা */
    var ct = rot(P.ln, -6, 2), back = -9 + sw * -26;
    g.fillStyle = lg(g, nk[0], nk[1], pel[0] + back, -6, [0, c.c2, 1, c.c3]);
    poly(g, [[nk[0] + ct[0] - 2, nk[1] + 3], [nk[0] - 4, nk[1] + 5], [pel[0] + back - 2, -10 + Math.sin(T * 3) * 1.5], [pel[0] + back + 14, -5], [pel[0] + 2, pel[1] + 2]]); g.fill();
    /* ধড় */
    var s1 = rot(P.ln, -7, 1), s2 = rot(P.ln, 7, 1), w1 = [pel[0] - 6, pel[1] + 2], w2 = [pel[0] + 6, pel[1] + 2];
    g.fillStyle = lg(g, pel[0] - 8, 0, pel[0] + 8, 0, [0, c.c2, .55, c.c1, 1, c.c2]); poly(g, [[nk[0] + s1[0], nk[1] + 2 + s1[1]], [nk[0] + s2[0], nk[1] + 2 + s2[1]], w2, w1]); g.fill();
    /* সামনের পা */
    boot(S.kneeF, S.footF, c.c2);
    /* ঝোলা স্কার্ট: পায়ের চলার সাথে */
    var hf = [S.footF[0] * .55 + 8, -13 + Math.min(0, S.footF[1]) * .5], hb = [S.footB[0] * .55 - 8 + sw * -14, -12 + Math.min(0, S.footB[1]) * .5];
    g.fillStyle = lg(g, 0, pel[1], 0, -6, [0, c.c1, 1, c.c2]);
    g.beginPath(); g.moveTo(pel[0] - 7, pel[1] + 1); g.lineTo(pel[0] + 7, pel[1] + 1); g.quadraticCurveTo(pel[0] + 12, -26, hf[0] + 6, hf[1]);
    for (var i = 0; i <= 4; i++) { var u = i / 4, hx = lerp(hf[0] + 6, hb[0] - 6, u), hy = lerp(hf[1], hb[1], u) + (i % 2 ? 3 : -1) + Math.sin(T * 5 + i) * .8; g.lineTo(hx, hy); }
    g.quadraticCurveTo(pel[0] - 12, -26, pel[0] - 7, pel[1] + 1); g.closePath(); g.fill();
    g.strokeStyle = c.trim; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hf[0] + 6, hf[1]); for (var j = 1; j <= 4; j++) { var u2 = j / 4; g.lineTo(lerp(hf[0] + 6, hb[0] - 6, u2), lerp(hf[1], hb[1], u2) + (j % 2 ? 3 : -1)); } g.stroke();
    /* কোমরবন্ধ */
    g.fillStyle = c.trim; poly(g, [[pel[0] - 7, pel[1] - 3], [pel[0] + 7, pel[1] - 3], [pel[0] + 7, pel[1] + 1], [pel[0] - 7, pel[1] + 1]]); g.fill();
    g.fillStyle = '#ffdf8a'; g.beginPath(); g.arc(pel[0] + 1, pel[1] - 1, 2, 0, 6.283); g.fill();
    /* কাঁধের সোনালি পাড় */
    g.strokeStyle = c.trim; g.lineWidth = 2; g.beginPath(); g.moveTo(nk[0] + s1[0], nk[1] + 2 + s1[1]); g.lineTo(nk[0] + s2[0], nk[1] + 2 + s2[1]); g.stroke();
    /* হুড */
    var hx0 = hd[0], hy0 = hd[1];
    g.fillStyle = lg(g, hx0 - 10, hy0 - 12, hx0 + 8, hy0 + 8, [0, c.c1, 1, c.c3]);
    g.beginPath(); g.moveTo(hx0 - 11 + sw * -8, hy0 + 11); g.quadraticCurveTo(hx0 - 14, hy0 - 6, hx0 - 2, hy0 - 15); g.quadraticCurveTo(hx0 + 8, hy0 - 12, hx0 + 10, hy0 - 1); g.quadraticCurveTo(hx0 + 7, hy0 + 8, hx0 + 4, hy0 + 11); g.lineTo(hx0 - 4, hy0 + 8); g.closePath(); g.fill();
    g.strokeStyle = c.trim; g.lineWidth = 1.3; g.beginPath(); g.moveTo(hx0 + 10, hy0 - 1); g.quadraticCurveTo(hx0 + 7, hy0 + 8, hx0 + 4, hy0 + 11); g.stroke();
    /* মুখের ছায়া ও জ্বলন্ত চোখ */
    g.fillStyle = '#12070a'; g.beginPath(); g.ellipse(hx0 + 4.5, hy0 - 0.5, 6, 7, 0, 0, 6.283); g.fill();
    g.fillStyle = c.skin; g.beginPath(); g.ellipse(hx0 + 5.5, hy0 + 3.2, 3.2, 2.6, 0, 0, 6.283); g.fill();
    glow(g, hx0 + 6.5, hy0 - 1.6, 5, c.glow, .9); g.fillStyle = '#fff3c2'; g.beginPath(); g.ellipse(hx0 + 6.8, hy0 - 1.6, 1.6, 1, 0, 0, 6.283); g.fill();
    if (role === 'w') { g.strokeStyle = c.c2; g.lineWidth = 3; g.beginPath(); g.moveTo(hx0 - 8, hy0 + 4); g.quadraticCurveTo(hx0 - 14 + sw * -16, hy0 + 14, hx0 - 12 + sw * -22, hy0 + 26 + Math.sin(T * 4) * 2); g.stroke(); g.strokeStyle = c.trim; g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx0 - 8, hy0 + 4); g.quadraticCurveTo(hx0 - 14 + sw * -16, hy0 + 14, hx0 - 12 + sw * -22, hy0 + 26 + Math.sin(T * 4) * 2); g.stroke(); }
    /* স্টাফ */
    var gh = S.handF, d = S.wd, bot = [gh[0] - d[0] * 34, gh[1] - d[1] * 34], top = [gh[0] + d[0] * 56, gh[1] + d[1] * 56];
    g.strokeStyle = '#2a1608'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(bot[0], bot[1]); g.lineTo(top[0], top[1]); g.stroke();
    g.strokeStyle = lg(g, bot[0], bot[1], top[0], top[1], [0, '#7a4a22', 1, '#b57a3a']); g.lineWidth = 3.2; g.beginPath(); g.moveTo(bot[0], bot[1]); g.lineTo(top[0], top[1]); g.stroke();
    g.strokeStyle = c.trim; g.lineWidth = 3.8; [0, 14, 28].forEach(function (k) { var p = [bot[0] + d[0] * (10 + k), bot[1] + d[1] * (10 + k)]; g.beginPath(); g.moveTo(p[0] - d[1] * 2.4, p[1] + d[0] * 2.4); g.lineTo(p[0] + d[1] * 2.4, p[1] - d[0] * 2.4); g.stroke(); });
    var charge = W_charge(W, F), orb = 5 + charge * 4;
    g.strokeStyle = c.trim; g.lineWidth = 2.2; g.beginPath(); g.arc(top[0], top[1], 7.4, Math.atan2(d[1], d[0]) + 1.9, Math.atan2(d[1], d[0]) + 4.4, false); g.stroke();
    glow(g, top[0], top[1], 20 + charge * 16, c.glow, .55 + charge * .3);
    var fl = g.createRadialGradient(top[0], top[1], 0, top[0], top[1], orb + 2); fl.addColorStop(0, '#fff8d0'); fl.addColorStop(.45, '#ffc247'); fl.addColorStop(1, '#ff5a1a'); g.fillStyle = fl; g.beginPath(); g.arc(top[0], top[1], orb, 0, 6.283); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; for (var k2 = 0; k2 < 3; k2++) { var fa = Math.sin(T * 14 + k2 * 2.1), fx2 = top[0] + (k2 - 1) * 3 + fa * 1.5, fy2 = top[1] - orb - 3 - Math.abs(Math.sin(T * 11 + k2 * 1.7)) * (6 + charge * 8); g.fillStyle = k2 === 1 ? '#ffd36b' : '#ff7a22'; g.globalAlpha = .85; g.beginPath(); g.moveTo(fx2 - 3, top[1] - orb * .4); g.quadraticCurveTo(fx2 - 1, (fy2 + top[1]) / 2, fx2, fy2); g.quadraticCurveTo(fx2 + 1, (fy2 + top[1]) / 2, fx2 + 3, top[1] - orb * .4); g.closePath(); g.fill(); } g.restore();
    /* সামনের হাত (লম্বা ঝোলা আস্তিন) */
    limb(g, S.sh, S.elF, S.handF, 8, 7.5, 6, c.c1, c.c2);
    g.fillStyle = c.trim; cap(g, [lerp(S.elF[0], S.handF[0], .62), lerp(S.elF[1], S.handF[1], .62)], S.handF, 8.4, 7.4); g.fill();
    g.fillStyle = c.skin; g.beginPath(); g.arc(S.handF[0] + d[0] * 0, S.handF[1], 3, 0, 6.283); g.fill();
    return top;
  }
  function W_charge(W, F) { return (F.st === 'sp' && W.ph !== 'r') ? 1 : (F.st === 'a2' && W.ph === 'w' ? W.k * .8 : 0); }

  /* ----- ঘাতক ----- */
  function assassin(g, S, P, W, c, sw, T, role, F) {
    var pel = S.pel, nk = S.neck, hd = S.head;
    var blade = function (h, d, L, col) {
      var n = [-d[1], d[0]], tipx = h[0] + d[0] * L + n[0] * 2, tipy = h[1] + d[1] * L + n[1] * 2;
      g.fillStyle = '#1a1f33'; g.beginPath(); g.arc(h[0], h[1], 2.6, 0, 6.283); g.fill();
      g.strokeStyle = '#2c3350'; g.lineWidth = 3; g.beginPath(); g.moveTo(h[0] - d[0] * 5, h[1] - d[1] * 5); g.lineTo(h[0] + d[0] * 2, h[1] + d[1] * 2); g.stroke();
      g.strokeStyle = c.trim; g.lineWidth = 2.4; g.beginPath(); g.moveTo(h[0] + d[0] * 2 - n[0] * 4, h[1] + d[1] * 2 - n[1] * 4); g.lineTo(h[0] + d[0] * 2 + n[0] * 4, h[1] + d[1] * 2 + n[1] * 4); g.stroke();
      g.fillStyle = lg(g, h[0], h[1], tipx, tipy, [0, '#e8f6ff', 1, col]);
      g.beginPath(); g.moveTo(h[0] + d[0] * 2 - n[0] * 2.4, h[1] + d[1] * 2 - n[1] * 2.4); g.quadraticCurveTo(h[0] + d[0] * L * .6 - n[0] * 3.4, h[1] + d[1] * L * .6 - n[1] * 3.4, tipx, tipy); g.quadraticCurveTo(h[0] + d[0] * L * .55 + n[0] * 3, h[1] + d[1] * L * .55 + n[1] * 3, h[0] + d[0] * 2 + n[0] * 2.4, h[1] + d[1] * 2 + n[1] * 2.4); g.closePath(); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.globalAlpha = .65; g.lineWidth = 2.2; g.beginPath(); g.moveTo(h[0] + d[0] * 4, h[1] + d[1] * 4); g.lineTo(tipx, tipy); g.stroke(); g.restore();
      return [tipx, tipy];
    };
    var boot = function (k, f, col) { g.fillStyle = col; cap(g, k, f, 6.4, 5); g.fill(); g.fillStyle = '#0d1020'; g.beginPath(); g.ellipse(f[0] + 3, f[1] - 1.6, 6, 2.8, 0, 0, 6.283); g.fill(); g.strokeStyle = c.trim; g.lineWidth = 1.2; g.beginPath(); g.moveTo(lerp(k[0], f[0], .35) - 3, lerp(k[1], f[1], .35)); g.lineTo(lerp(k[0], f[0], .35) + 3, lerp(k[1], f[1], .35)); g.stroke(); };
    /* স্কার্ফের লেজ (পেছনে উড়ে) */
    var sc = c.scarf, hx0 = hd[0], hy0 = hd[1];
    g.fillStyle = sc; for (var s = 0; s < 2; s++) { var L = 26 + s * 12, wv = Math.sin(T * 9 + s) * 3; g.beginPath(); g.moveTo(nk[0] - 2, nk[1] + 1 + s * 2); g.quadraticCurveTo(nk[0] - L * .5 + sw * -12, nk[1] - 2 + wv, nk[0] - L + sw * -26, nk[1] + 4 + s * 6 + wv * 1.5); g.quadraticCurveTo(nk[0] - L * .5 + sw * -12, nk[1] + 5 + s * 3, nk[0] + 2, nk[1] + 5 + s * 2); g.closePath(); g.globalAlpha *= s ? .8 : 1; g.fill(); g.globalAlpha = s ? g.globalAlpha / .8 : g.globalAlpha; }
    /* পেছনের হাত + ছোরা */
    limb(g, S.sh, S.elB, S.handB, 6, 5.5, 4.6, c.c2, c.c3);
    var tB = blade(S.handB, S.wdb, 19, c.blade);
    boot(S.kneeB, S.footB, c.c3);
    limb(g, S.hipB, S.kneeB, S.footB, 8, 6.5, 5.4, c.c2, c.c3);
    /* ছোট আলখাল্লা */
    g.fillStyle = lg(g, nk[0], nk[1], pel[0], pel[1], [0, c.c1, 1, c.c3]);
    g.beginPath(); g.moveTo(nk[0] - 3, nk[1] + 3); g.lineTo(nk[0] - 6, nk[1] + 2); g.quadraticCurveTo(pel[0] - 16 + sw * -22, pel[1] - 2, pel[0] - 10 + sw * -30, pel[1] + 14 + Math.sin(T * 6) * 1.5); g.lineTo(pel[0] - 2, pel[1] + 6); g.closePath(); g.fill();
    /* ধড় */
    var s1 = rot(P.ln, -6, 1), s2 = rot(P.ln, 6.5, 1);
    g.fillStyle = lg(g, pel[0] - 7, 0, pel[0] + 8, 0, [0, c.c2, .5, c.c1, 1, c.c2]); poly(g, [[nk[0] + s1[0], nk[1] + 2 + s1[1]], [nk[0] + s2[0], nk[1] + 2 + s2[1]], [pel[0] + 5, pel[1] + 2], [pel[0] - 5, pel[1] + 2]]); g.fill();
    g.strokeStyle = c.trim; g.lineWidth = 1.4; g.beginPath(); g.moveTo(nk[0] + s1[0] + 2, nk[1] + 4 + s1[1]); g.lineTo(pel[0] + 2, pel[1] - 2); g.stroke();
    g.fillStyle = '#10152a'; poly(g, [[pel[0] - 6, pel[1] - 4], [pel[0] + 6, pel[1] - 4], [pel[0] + 6, pel[1] + 1], [pel[0] - 6, pel[1] + 1]]); g.fill();
    g.fillStyle = c.trim; g.beginPath(); g.arc(pel[0] + 1, pel[1] - 1.5, 1.8, 0, 6.283); g.fill();
    /* সামনের পা */
    limb(g, S.hipF, S.kneeF, S.footF, 8.6, 7, 5.6, c.c1, c.c2); boot(S.kneeF, S.footF, c.c2);
    /* কোমরের পর্দা */
    g.fillStyle = c.c3; poly(g, [[pel[0] - 6, pel[1]], [pel[0] + 4, pel[1]], [pel[0] + 8 + Math.max(0, S.footF[0] * .08), pel[1] + 13], [pel[0] - 2, pel[1] + 14]]); g.fill();
    /* মাথা: ঢাকা-মুখ হুড */
    g.fillStyle = lg(g, hx0 - 10, hy0 - 12, hx0 + 8, hy0 + 8, [0, c.c1, 1, c.c3]);
    g.beginPath(); g.moveTo(hx0 - 9 + sw * -6, hy0 + 11); g.quadraticCurveTo(hx0 - 18 + sw * -16, hy0 - 4, hx0 - 6 + sw * -12, hy0 - 15); g.quadraticCurveTo(hx0 + 7, hy0 - 15, hx0 + 9, hy0 - 3); g.quadraticCurveTo(hx0 + 7, hy0 + 6, hx0 + 5, hy0 + 11); g.closePath(); g.fill();
    g.fillStyle = '#0b0e1a'; g.beginPath(); g.ellipse(hx0 + 4, hy0 - 1, 6, 6.5, 0, 0, 6.283); g.fill();
    g.fillStyle = '#10142a'; g.beginPath(); g.moveTo(hx0 - 1, hy0 + 3); g.lineTo(hx0 + 9, hy0 + 2); g.lineTo(hx0 + 6, hy0 + 10); g.lineTo(hx0 - 1, hy0 + 9); g.closePath(); g.fill();
    glow(g, hx0 + 6.5, hy0 - 2, 6, c.glow, .95); g.fillStyle = '#f2fdff'; g.beginPath(); g.moveTo(hx0 + 3.5, hy0 - 2.6); g.lineTo(hx0 + 9, hy0 - 3.4); g.lineTo(hx0 + 8, hy0 - .6); g.lineTo(hx0 + 4, hy0 - .8); g.closePath(); g.fill();
    if (role === 'w') { g.strokeStyle = c.scarf; g.lineWidth = 3; g.beginPath(); g.moveTo(hx0 - 8, hy0 + 2); g.quadraticCurveTo(hx0 - 18 + sw * -22, hy0 + 8, hx0 - 22 + sw * -30, hy0 + 20 + Math.sin(T * 7) * 3); g.stroke(); }
    /* সামনের হাত + ছোরা */
    limb(g, S.sh, S.elF, S.handF, 6.6, 6, 5, c.c1, c.c2); g.fillStyle = '#10152a'; cap(g, [lerp(S.elF[0], S.handF[0], .55), lerp(S.elF[1], S.handF[1], .55)], S.handF, 6.8, 5.6); g.fill();
    var tF = blade(S.handF, S.wd, 24, c.blade);
    return tF;
  }

  /* ----- যোদ্ধা ----- */
  function berserker(g, S, P, W, c, sw, T, role, F) {
    var pel = S.pel, nk = S.neck, hd = S.head, hx0 = hd[0], hy0 = hd[1];
    var plate = function (a, b, w, col1, col2) { g.fillStyle = lg(g, a[0] - w, a[1], a[0] + w, a[1], [0, col2, .5, col1, 1, col2]); cap(g, a, b, w, w * .9); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.stroke(); };
    /* লাল আলখাল্লা (পেছনে) */
    var cx = nk[0] - 4, cy = nk[1] + 2, sl = sw * -30;
    g.fillStyle = lg(g, cx, cy, cx - 20, pel[1] + 20, [0, c.cape, 1, c.cape2]);
    g.beginPath(); g.moveTo(cx + 2, cy); g.quadraticCurveTo(cx - 10 + sl * .5, cy + 14, cx - 14 + sl, pel[1] + 22 + Math.sin(T * 5) * 1.6); g.lineTo(cx - 3 + sl * .6, pel[1] + 24); g.quadraticCurveTo(cx + 4, pel[1] + 10, pel[0] + 3, pel[1] + 2); g.closePath(); g.fill();
    /* পেছনের হাত */
    limb(g, S.sh, S.elB, S.handB, 8.2, 7.4, 6.4, c.c2, c.c3); g.fillStyle = c.c3; g.beginPath(); g.arc(S.handB[0], S.handB[1], 4, 0, 6.283); g.fill();
    /* পেছনের পা */
    var boot = function (k, f, col) { g.fillStyle = col; cap(g, k, f, 9, 7.4); g.fill(); g.fillStyle = '#12141a'; g.beginPath(); g.ellipse(f[0] + 3.5, f[1] - 2, 7.4, 3.6, 0, 0, 6.283); g.fill(); g.fillStyle = c.trim; g.beginPath(); g.arc(k[0], k[1], 4.2, 0, 6.283); g.fill(); };
    limb(g, S.hipB, S.kneeB, S.footB, 11, 9.6, 7.6, c.c2, c.c3); boot(S.kneeB, S.footB, c.c3);
    /* ধড় (বর্ম) */
    var s1 = rot(P.ln, -9, 1), s2 = rot(P.ln, 9, 1);
    g.fillStyle = lg(g, pel[0] - 10, 0, pel[0] + 10, 0, [0, c.c3, .45, c.c1, 1, c.c2]);
    poly(g, [[nk[0] + s1[0], nk[1] + 1 + s1[1]], [nk[0] + s2[0], nk[1] + 1 + s2[1]], [pel[0] + 7, pel[1] + 3], [pel[0] - 7, pel[1] + 3]]); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = c.c3; g.beginPath(); g.ellipse(lerp(nk[0], pel[0], .4) + 2, lerp(nk[1], pel[1], .4), 3.4, 7, P.ln, 0, 6.283); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.glow; g.globalAlpha = .55; g.lineWidth = 1.4; g.beginPath(); g.moveTo(lerp(nk[0], pel[0], .25) + 1, lerp(nk[1], pel[1], .25)); g.lineTo(lerp(nk[0], pel[0], .75) + 1, lerp(nk[1], pel[1], .75)); g.stroke(); g.restore();
    /* কোমরবেল্ট ও পর্দা */
    g.fillStyle = c.trim; poly(g, [[pel[0] - 8, pel[1] - 3], [pel[0] + 8, pel[1] - 3], [pel[0] + 8, pel[1] + 3], [pel[0] - 8, pel[1] + 3]]); g.fill();
    g.fillStyle = c.cape2; poly(g, [[pel[0] - 6, pel[1] + 3], [pel[0] + 6, pel[1] + 3], [pel[0] + 8 + Math.max(0, S.footF[0] * .1), pel[1] + 15], [pel[0] - 2, pel[1] + 17]]); g.fill();
    /* সামনের পা */
    limb(g, S.hipF, S.kneeF, S.footF, 11.4, 10, 7.8, c.c1, c.c2); boot(S.kneeF, S.footF, c.c2);
    /* কাঁধের বর্ম (পলড্রন) */
    plate([nk[0] - 5, nk[1] + 3], [nk[0] + 6, nk[1] + 5], 11, c.c1, c.c2); g.fillStyle = c.trim; g.beginPath(); g.arc(nk[0] + 1, nk[1] + 4, 2, 0, 6.283); g.fill();
    /* শিংওয়ালা শিরস্ত্রাণ */
    g.fillStyle = lg(g, hx0 - 9, hy0 - 12, hx0 + 9, hy0 + 9, [0, c.c1, 1, c.c3]);
    g.beginPath(); g.moveTo(hx0 - 9, hy0 + 8); g.quadraticCurveTo(hx0 - 12, hy0 - 8, hx0 - 1, hy0 - 12); g.quadraticCurveTo(hx0 + 10, hy0 - 10, hx0 + 10, hy0 - 1); g.lineTo(hx0 + 9, hy0 + 9); g.lineTo(hx0 - 3, hy0 + 10); g.closePath(); g.fill();
    g.fillStyle = '#e8e2d0'; g.beginPath(); g.moveTo(hx0 - 4, hy0 - 10); g.quadraticCurveTo(hx0 - 14, hy0 - 14, hx0 - 12, hy0 - 25); g.quadraticCurveTo(hx0 - 8, hy0 - 17, hx0 + 0, hy0 - 11); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(hx0 + 4, hy0 - 10); g.quadraticCurveTo(hx0 + 14, hy0 - 12, hx0 + 14, hy0 - 24); g.quadraticCurveTo(hx0 + 8, hy0 - 16, hx0 + 1, hy0 - 10); g.closePath(); g.fill();
    g.fillStyle = '#0d0f14'; poly(g, [[hx0 + 1, hy0 - 3], [hx0 + 10, hy0 - 3], [hx0 + 10, hy0 + 3], [hx0 + 1, hy0 + 3]]); g.fill();
    glow(g, hx0 + 6, hy0, 7, c.glow, 1); g.fillStyle = '#ffe9c8'; poly(g, [[hx0 + 3, hy0 - 1.4], [hx0 + 9.5, hy0 - 1.6], [hx0 + 9, hy0 + .6], [hx0 + 3, hy0 + .4]]); g.fill();
    g.strokeStyle = c.trim; g.lineWidth = 1.4; g.beginPath(); g.moveTo(hx0 - 1, hy0 - 12); g.lineTo(hx0 + 10, hy0 - 3); g.stroke();
    if (role === 'w') { g.strokeStyle = c.cape; g.lineWidth = 3.4; g.beginPath(); g.moveTo(hx0 - 6, hy0 - 10); g.quadraticCurveTo(hx0 - 16 + sw * -20, hy0 - 4, hx0 - 12 + sw * -26, hy0 + 14 + Math.sin(T * 5) * 2.5); g.stroke(); }
    /* কুঠার */
    var fh = S.handF, d = S.wd, n = [Math.cos(P.wa), Math.sin(P.wa)], bt = [fh[0] - d[0] * 40, fh[1] - d[1] * 40], tp = [fh[0] + d[0] * 38, fh[1] + d[1] * 38];
    g.strokeStyle = '#1c1008'; g.lineWidth = 5.2; g.beginPath(); g.moveTo(bt[0], bt[1]); g.lineTo(tp[0], tp[1]); g.stroke();
    g.strokeStyle = '#7a4a24'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(bt[0], bt[1]); g.lineTo(tp[0], tp[1]); g.stroke();
    g.strokeStyle = '#2a2f3a'; g.lineWidth = 4; [6, 14].forEach(function (k) { var p = [bt[0] + d[0] * k, bt[1] + d[1] * k]; g.beginPath(); g.moveTo(p[0] - d[1] * 2.6, p[1] + d[0] * 2.6); g.lineTo(p[0] + d[1] * 2.6, p[1] - d[0] * 2.6); g.stroke(); });
    var hb = [tp[0] - d[0] * 2, tp[1] - d[1] * 2], ed = [hb[0] + n[0] * 24 + d[0] * 5, hb[1] + n[1] * 24 + d[1] * 5], up = [hb[0] + n[0] * 22 + d[0] * 19, hb[1] + n[1] * 22 + d[1] * 19], lo = [hb[0] + n[0] * 22 - d[0] * 15, hb[1] + n[1] * 22 - d[1] * 15];
    g.fillStyle = lg(g, hb[0], hb[1], ed[0], ed[1], [0, '#454c5c', .55, '#cfd6e2', 1, c.blade]);
    g.beginPath(); g.moveTo(hb[0] + d[0] * 8, hb[1] + d[1] * 8); g.quadraticCurveTo(up[0] - n[0] * 4 + d[0] * 2, up[1] - n[1] * 4 + d[1] * 2, up[0], up[1]); g.quadraticCurveTo(ed[0] + n[0] * 5, ed[1] + n[1] * 5, lo[0], lo[1]); g.quadraticCurveTo(lo[0] - n[0] * 5, lo[1] - n[1] * 5, hb[0] - d[0] * 8, hb[1] - d[1] * 8); g.closePath(); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.glow; g.globalAlpha = .75; g.lineWidth = 2.4; g.beginPath(); g.moveTo(up[0], up[1]); g.quadraticCurveTo(ed[0] + n[0] * 5, ed[1] + n[1] * 5, lo[0], lo[1]); g.stroke(); g.restore();
    g.fillStyle = '#9aa3b4'; poly(g, [[hb[0] - d[0] * 4, hb[1] - d[1] * 4], [hb[0] - n[0] * 10 - d[0] * 2, hb[1] - n[1] * 10 - d[1] * 2], [hb[0] + d[0] * 4, hb[1] + d[1] * 4]]); g.fill();
    /* সামনের হাত */
    limb(g, S.sh, S.elF, S.handF, 8.6, 7.6, 6.6, c.c1, c.c2); g.fillStyle = '#12141a'; g.beginPath(); g.arc(S.handF[0], S.handF[1], 4.2, 0, 6.283); g.fill();
    plate([S.sh[0] - 1, S.sh[1] - 1], [S.sh[0] + 4, S.sh[1] + 2], 9, c.c1, c.c2);
    return ed;
  }

  /* ---------- থ্রিডি-ধাঁচের রূপ: রেখা, আলো-ছায়ার ভলিউম, কিনারার আলো ---------- */
  var CV = {};
  function layer(n, w, h) { var c = CV[n] || (CV[n] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } var x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); return c; }
  function draw(g, F, o) {
    o = o || {};
    var lite = document.documentElement.classList.contains('lite');
    if (true || o.flat || lite || !g.getTransform) return drawRaw(g, F, o);
    var M = g.getTransform(), sc = Math.max(.5, Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)));
    var cs = [[-100, -165], [100, -165], [100, 48], [-100, 48]].map(function (p) { return [M.a * p[0] + M.c * p[1] + M.e, M.b * p[0] + M.d * p[1] + M.f]; });
    var x0 = Math.floor(Math.min(cs[0][0], cs[1][0], cs[2][0], cs[3][0])), x1 = Math.ceil(Math.max(cs[0][0], cs[1][0], cs[2][0], cs[3][0])), y0 = Math.floor(Math.min(cs[0][1], cs[1][1], cs[2][1], cs[3][1])), y1 = Math.ceil(Math.max(cs[0][1], cs[1][1], cs[2][1], cs[3][1]));
    var w = x1 - x0, h = y1 - y0; if (w < 8 || h < 8 || w * h > 1500000) return drawRaw(g, F, o);
    var st = F.st, hurt = st === 'hit', R;
    /* ক) শুধু শরীর (আলো-ঝলক ছাড়া) */
    var A = layer('a', w, h), ag = A.getContext('2d'); ag.setTransform(M.a, M.b, M.c, M.d, M.e - x0, M.f - y0);
    NOGLOW = true; var sv = F._rg ? { c: F._rg.c, v: F._rg.v, l: F._rg.l } : null;
    try { drawRaw(ag, F, o); } finally { NOGLOW = false; }
    /* খ) পুরো ছবি (আলো-ঝলকসহ) */
    var B = layer('b', w, h), bg = B.getContext('2d'); bg.setTransform(M.a, M.b, M.c, M.d, M.e - x0, M.f - y0);
    if (sv) { F._rg.c = sv.c; F._rg.v = sv.v; F._rg.l = sv.l; }
    R = drawRaw(bg, F, o);
    /* গ) রেখা (আউটলাইন) */
    var t = Math.max(1.4, 1.5 * sc), OLc = layer('o', w, h), og = OLc.getContext('2d'), k, ang;
    for (k = 0; k < 10; k++) { ang = k * Math.PI / 5; og.drawImage(A, Math.cos(ang) * t, Math.sin(ang) * t); }
    og.globalCompositeOperation = 'source-in'; og.fillStyle = hurt ? '#ff8aa0' : '#12060e'; og.fillRect(0, 0, w, h);
    /* ঘ) আলো-ছায়ার ভলিউম: ওপর-বাঁয়ে আলো */
    var SH = layer('s', w, h), sg = SH.getContext('2d'), gr = sg.createLinearGradient(0, 0, w * .85, h);
    gr.addColorStop(0, 'rgba(255,244,225,.30)'); gr.addColorStop(.38, 'rgba(255,255,255,.02)'); gr.addColorStop(.72, 'rgba(18,4,30,.20)'); gr.addColorStop(1, 'rgba(10,0,24,.46)');
    sg.fillStyle = gr; sg.fillRect(0, 0, w, h); sg.globalCompositeOperation = 'destination-in'; sg.drawImage(A, 0, 0);
    /* ঙ) কিনারার আলো (ওপর-বাঁয়ে) আর নিচ-ডানে গাঢ় কিনারা */
    var d = Math.max(2.2, 2.6 * sc), RM = layer('r', w, h), rg = RM.getContext('2d');
    rg.drawImage(A, 0, 0); rg.globalCompositeOperation = 'destination-out'; rg.drawImage(A, d, d * .9); rg.globalCompositeOperation = 'source-in';
    rg.fillStyle = F.role === 'w' ? 'rgba(255,190,225,.95)' : 'rgba(190,230,255,.95)'; rg.fillRect(0, 0, w, h);
    var RD = layer('d', w, h), dg = RD.getContext('2d');
    dg.drawImage(A, 0, 0); dg.globalCompositeOperation = 'destination-out'; dg.drawImage(A, -d, -d * .9); dg.globalCompositeOperation = 'source-in'; dg.fillStyle = 'rgba(8,0,20,.5)'; dg.fillRect(0, 0, w, h);
    /* চ) জোড়া দেওয়া */
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(OLc, x0, y0); g.drawImage(B, x0, y0); g.drawImage(SH, x0, y0); g.drawImage(RD, x0, y0); g.drawImage(RM, x0, y0);
    g.restore();
    return R;
  }

  /* ---------- ছোট ছবি (লবি/স্কোরবোর্ডের জন্য) ---------- */
  var cache = {};
  function portrait(cls, role, kind) {
    var key = cls + role + kind; if (cache[key]) return cache[key];
    var w = kind === 'face' ? 96 : 220, h = kind === 'face' ? 96 : 300, cv = document.createElement('canvas'); cv.width = w; cv.height = h; var g = cv.getContext('2d');
    var F = { ch: cls, role: role, f: 1, st: 'idle', stt: 0, t: 0, vx: 0, vy: 0 };
    if (kind === 'face') { g.translate(w / 2 - 6, h + 34); g.scale(3.2, 3.2); g.translate(-3, 0); } else { g.translate(w / 2 - 2, h - 14); g.scale(2.35, 2.35); }
    var fx = g.createRadialGradient(0, -50, 4, 0, -50, 70); fx.addColorStop(0, 'rgba(255,255,255,.12)'); fx.addColorStop(1, 'rgba(0,0,0,0)');
    draw(g, F, {});
    return (cache[key] = cv.toDataURL('image/png'));
  }
  AG.Rig = { draw: draw, portrait: portrait, poseOf: poseOf, skeleton: skeleton };
})(window.AG = window.AG || {});
