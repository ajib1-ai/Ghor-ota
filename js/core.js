/* মূল সহায়ক: আইকন, প্রতীক, তারিখ, ছোট টুল, উড়ন্ত পাপড়ি */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  AG.$ = function (id) { return document.getElementById(id); };
  AG.esc = function (s) { var d = document.createElement('div'); d.textContent = String(s == null ? '' : s); return d.innerHTML; };
  AG.bn = function (n) { try { return Number(n).toLocaleString('bn-BD'); } catch (e) { return String(n); } };
  AG.bnStr = function (s) { return String(s).replace(/[0-9]/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  AG.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? (d == null ? '' : d) : v; } catch (e) { return d == null ? '' : d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  AG.toast = function (t) {
    var el = AG.$('toast'); if (!el) return;
    el.textContent = t; el.classList.add('on');
    clearTimeout(AG.toast.t); AG.toast.t = setTimeout(function () { el.classList.remove('on'); }, 2800);
  };
  AG.isl = function () { return false; };
  AG._isl0 = function () { var d = (window.AG_EDITION && window.AG_EDITION.islamic) ? '1' : '0'; return AG.store.get('ag-isl', d) === '1'; };
  AG.todayStr = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  AG.dayDiff = function (a, b) { return Math.round((new Date(a + 'T00:00:00') - new Date(b + 'T00:00:00')) / 86400000); };
  AG.fmtDate = function (s) { try { return new Date(s + 'T00:00:00').toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return s; } };
  AG.fmtTime = function (ms) { try { return new Date(ms).toLocaleTimeString('bn-BD', { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
  AG.fmtWhen = function (s) { try { return new Date(s).toLocaleString('bn-BD', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); } catch (e) { return s; } };
  AG.dayLabel = function (ms) {
    var d = new Date(ms), t = new Date(), y = new Date(Date.now() - 86400000);
    var same = function (a, b) { return a.toDateString() === b.toDateString(); };
    if (same(d, t)) return 'আজ'; if (same(d, y)) return 'গতকাল';
    return d.toLocaleDateString('bn-BD', { day: 'numeric', month: 'long' });
  };
  AG.greet = function () { var h = new Date().getHours(); return h < 5 ? 'শুভ রাত্রি' : h < 12 ? 'সুপ্রভাত' : h < 16 ? 'শুভ দুপুর' : h < 19 ? 'শুভ বিকেল' : 'শুভ সন্ধ্যা'; };
  AG.autoGrow = function (t) { t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; };
  AG.pick = function (arr, avoid) { var x, n = 0; do { x = arr[Math.floor(Math.random() * arr.length)]; n++; } while (x === avoid && n < 6 && arr.length > 1); return x; };
  AG.initial = function (n) { return Array.from(String(n || 'প্র'))[0] || 'প্র'; };

  /* ---------- আইকন ও ভালোবাসার প্রতীক ---------- */
  var P = {
    home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
    chat: '<path d="M20 12a8 8 0 01-11.700 7L3 20.500l1.500-4.800A8 8 0 1120 12z"/>',
    spark: '<path d="M12 3l1.800 4.700L18.500 9.500l-4.700 1.800L12 16l-1.800-4.700L5.500 9.500l4.700-1.800zM19 15l.8 2.200L22 18l-2.200.8L19 21l-.8-2.200L16 18l2.200-.8z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8C10 8 7.500 7 7.500 5.200 7.500 3.500 10 3.500 12 8zM12 8c2 0 4.500-1 4.500-2.800C16.500 3.500 14 3.500 12 8z"/>',
    moon: '<path d="M21 12.790A9 9 0 1111.210 3 7 7 0 0021 12.790z"/><path d="M17.500 3l.6 1.600 1.600.6-1.600.6-.6 1.600-.6-1.600-1.600-.6 1.600-.6z"/>',
    more: '<circle cx="5" cy="12" r="1.600"/><circle cx="12" cy="12" r="1.600"/><circle cx="19" cy="12" r="1.600"/>',
    video: '<rect x="2" y="6" width="13" height="12" rx="3"/><path d="M15 10.500l6-3.500v10l-6-3.500"/>',
    camoff: '<path d="M4 4l16 16M15 10.500l6-3.500v10l-3-1.700M13 6H5a3 3 0 00-3 3v6a3 3 0 003 3h8"/>',
    phone: '<path d="M5 3h4l2 5-2.500 1.500a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
    hangup: '<path d="M3 14c5-5 13-5 18 0l-2.500 2.500-3-1.500v-2.500c-2-.7-4-.7-6 0V15l-3 1.500z"/>',
    send: '<path d="M4 12L20 4l-4 16-4.500-6.500z"/><path d="M11.500 13.500L20 4"/>',
    heart: '<path d="M12 21s-7.500-4.600-9.600-9.200C.9 8.400 3 5 6.300 5c2 0 3.500 1 5.700 3.200C14.200 6 15.700 5 17.700 5 21 5 23.100 8.400 21.600 11.800 19.500 16.400 12 21 12 21z"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2.500"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    mic: '<path d="M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3"/>',
    micoff: '<path d="M4 4l16 16M9 9v3a3 3 0 005 2M15 10V6a3 3 0 00-5.500-1.600M5 11a7 7 0 0011 5.500M12 18v3"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2.500"/>',
    rings: '<circle cx="9" cy="12" r="5.500"/><circle cx="15" cy="12" r="5.500"/>',
    rose: '<path d="M12 21v-7"/><path d="M12 14c-4 0-6-3-5.500-6 1.500 1 3 1 4.500.2C11 6 11.700 4 12 3c.3 1 1 3 1 5.200 1.500.8 3 .8 4.500-.2.500 3-1.500 6-5.500 6z"/><path d="M12 18c-2 0-3.500-1-4.500-2.500M12 17.500c2 0 3.500-1 4.500-2.500"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.500 7l8.500 6 8.500-6"/>',
    candle: '<path d="M12 2.500c1.600 2 2 3.200 0 5-2-1.800-1.600-3 0-5z"/><rect x="8.500" y="10" width="7" height="11" rx="1.500"/><path d="M12 7.500V10"/>',
    infinity: '<path d="M12 12c-2-3-3.500-4-5.500-4a4 4 0 100 8c2 0 3.500-1 5.500-4zm0 0c2 3 3.500 4 5.500 4a4 4 0 100-8c-2 0-3.500 1-5.500 4z"/>',
    arrow: '<path d="M4 20L20 4M20 4h-5.500M20 4v5.500M4 20l-.8-4.200M4 20l4.200.8"/>',
    flip: '<path d="M4 8h12l-3-3M20 16H8l3 3"/>',
    star: '<path d="M12 3l2.600 5.600 6 .7-4.500 4.100 1.200 6L12 16.400 6.700 19.400l1.200-6L3.400 9.300l6-.7z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.800"/><path d="M21 16l-5-5-8 8"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
    calendar: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    upload: '<path d="M12 16V5M7.500 9.500L12 5l4.500 4.500M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/>',
    book: '<path d="M2 5.500C5 4 8.500 4 12 6c3.500-2 7-2 10-.5V19c-3-1.500-6.500-1.500-10 .5-3.500-2-7-2-10-.5z"/><path d="M12 6v13.500"/>'
  };
  AG.ic = function (n, s, fill) {
    s = s || 24;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>';
  };
  AG.heartPath = P.heart.match(/d="([^"]+)"/)[1];

  /* ---------- কাচের মতো চকচকে হৃদয় (SVG) ও তুলতুলে হৃদয় ---------- */
  var uid = 0;
  AG.glassHeart = function (size, tone) {
    var id = 'gh' + (++uid), t = tone || 'pink';
    var c = { pink: ['#ffe3ed', '#ff9dbf', '#ff6c9c'], rose: ['#ffd0dd', '#ff7fa6', '#e83e78'], lilac: ['#f1e2ff', '#c9a0ff', '#9a64f0'], peach: ['#fff0dd', '#ffc2a0', '#ff8f7a'], sky: ['#e3f3ff', '#9fd0ff', '#6aa6f5'] }[t] || [];
    return '<svg class="gh" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'a" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="0.5" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'h" cx="0.3" cy="0.25" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="' + AG.heartPath + '" fill="url(#' + id + 'a)" stroke="#fff" stroke-opacity="0.75" stroke-width="0.5"/>' +
      '<path d="M7 9.200c.8-1.800 2.500-2.600 4-2M6 12c2 3.500 4.500 5 6 6.300M9 11c1.200 1.800 2.500 3 3.500 3.800M13.500 8.500c1-.8 2.300-.9 3.300-.2" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="0.45" stroke-linecap="round"/>' +
      '<ellipse cx="7.800" cy="8" rx="3.200" ry="1.700" transform="rotate(-35 7.800 8)" fill="url(#' + id + 'h)"/></svg>';
  };
  AG.furHeart = function (size) {
    var id = 'fh' + (++uid);
    return '<svg class="fh" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><defs>' +
      '<filter id="' + id + 'f" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter>' +
      '<radialGradient id="' + id + 'g" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffc4da"/><stop offset="0.6" stop-color="#ff8fb7"/><stop offset="1" stop-color="#f0609a"/></radialGradient></defs>' +
      '<g filter="url(#' + id + 'f)"><path d="' + AG.heartPath + '" fill="url(#' + id + 'g)"/>' +
      '<path d="' + AG.heartPath + '" fill="none" stroke="#ffe6f0" stroke-opacity="0.55" stroke-width="1.100" stroke-dasharray="0.4 1.100" stroke-linecap="round"/></g></svg>';
  };

  /* ---------- উড়ন্ত হৃদয় ও পাপড়ি (ক্যানভাস) ---------- */
  AG.startPetals = function (canvas) {
    if (!canvas || !canvas.getContext) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ctx = canvas.getContext('2d'), W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), parts = [];
    var tones = [['#ffe3ed', '#ff9dbf', '#ff6c9c'], ['#ffd0dd', '#ff7fa6', '#e83e78'], ['#f1e2ff', '#c9a0ff', '#9a64f0'], ['#fff0dd', '#ffc2a0', '#ff8f7a']];
    var heart = typeof Path2D === 'function' ? new Path2D(AG.heartPath) : null;
    function hearts() { return tones.map(function (t) {
      var c = document.createElement('canvas'); c.width = c.height = 96; var x = c.getContext('2d');
      if (!heart) return c;
      x.scale(4, 4);
      var g = x.createLinearGradient(2, 3, 22, 21); g.addColorStop(0, t[0]); g.addColorStop(0.5, t[1]); g.addColorStop(1, t[2]);
      x.fillStyle = g; x.fill(heart); x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 0.5; x.stroke(heart);
      var h = x.createRadialGradient(7.800, 8, 0, 7.800, 8, 4); h.addColorStop(0, 'rgba(255,255,255,0.95)'); h.addColorStop(1, 'rgba(255,255,255,0)');
      x.save(); x.translate(7.800, 8); x.rotate(-0.6); x.scale(1, 0.55); x.translate(-7.800, -8); x.fillStyle = h; x.beginPath(); x.arc(7.800, 8, 4, 0, 6.283); x.fill(); x.restore();
      return c;
    }); }
    var leafTones = [['#ffe9a8', '#f5b638', '#c9791a'], ['#ffd2a0', '#f08a2c', '#b4501a'], ['#fff0b8', '#e6c23c', '#a67c12'], ['#ffc9a8', '#e0603a', '#8f3a18']];
    function leaves() {
      return leafTones.map(function (t) {
        var c = document.createElement('canvas'); c.width = c.height = 96; var x = c.getContext('2d'); x.scale(4, 4);
        var g = x.createLinearGradient(4, 2, 20, 22); g.addColorStop(0, t[0]); g.addColorStop(0.55, t[1]); g.addColorStop(1, t[2]);
        x.fillStyle = g; x.beginPath(); x.moveTo(12, 1.5); x.bezierCurveTo(21, 7, 21, 17, 12, 22.5); x.bezierCurveTo(3, 17, 3, 7, 12, 1.5); x.fill();
        x.strokeStyle = 'rgba(120,60,10,0.45)'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(12, 3); x.lineTo(12, 23.5); x.moveTo(12, 9); x.lineTo(8, 6.5); x.moveTo(12, 9); x.lineTo(16, 6.5); x.moveTo(12, 14); x.lineTo(8, 11.5); x.moveTo(12, 14); x.lineTo(16, 11.5); x.stroke();
        return c;
      });
    }
    function petalSet(tn) {
      return tn.map(function (t) {
        var c = document.createElement('canvas'); c.width = c.height = 96; var x = c.getContext('2d'); x.scale(4, 4);
        var g = x.createLinearGradient(6, 2, 18, 22); g.addColorStop(0, t[0]); g.addColorStop(0.6, t[1]); g.addColorStop(1, t[2]);
        x.fillStyle = g; x.beginPath(); x.moveTo(12, 2); x.bezierCurveTo(21, 6, 20, 17, 12, 22); x.bezierCurveTo(4, 17, 3, 6, 12, 2); x.fill();
        x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 0.5; x.stroke();
        return c;
      });
    }
    function fluffSet() {
      return [0.9, 0.7, 1].map(function (al) {
        var c = document.createElement('canvas'); c.width = c.height = 96; var x = c.getContext('2d');
        var g = x.createRadialGradient(48, 48, 2, 48, 48, 44); g.addColorStop(0, 'rgba(255,255,255,' + al + ')'); g.addColorStop(0.5, 'rgba(255,255,255,' + al * 0.5 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g; x.fillRect(0, 0, 96, 96); return c;
      });
    }
    var CFG = {
      shit: { n: 9, z: 3.2, make: fluffSet, spark: '255,255,255', slow: 0.5 },
      hemonto: { n: 15, z: 1.5, make: leaves, spark: '255,214,120' },
      grishmo: { n: 16, z: 1.4, spark: '255,226,150', shimmer: 1, make: function () { return petalSet([['#ffd0b8', '#ff5a3c', '#c01818'], ['#ffc0a0', '#ee3a22', '#a81010'], ['#ffe0c0', '#ff8a30', '#d04a10']]); } },
      boshonto: { n: 14, z: 1.4, fly: 4, make: function () { return petalSet([['#fff4b0', '#ffc61c', '#e08a00'], ['#ffd2dc', '#ff7fa6', '#e03a78'], ['#ffe2b8', '#ff9a40', '#d9531a'], ['#fffbe0', '#ffe266', '#f0b800']]); } },
      shorot: { n: 20, z: 2.2, make: fluffSet, spark: '255,255,255' },
      borsha: { n: 0, rain: 1, flash: 1, make: function () { return []; } }
    };
    var TINT = { shit: '232,242,255', hemonto: '255,243,222', grishmo: '255,238,214', borsha: '222,238,238', shorot: '240,248,255', boshonto: '255,242,238' };
    AG.seasonTint = TINT;
    var n0 = 7, spH = hearts(), cache = {}, sprites = spH, curS = '', cfg = null, nSet = 0, rain = [], sp = [], fl = [], flashA = 0, flashT = 0;
    function pickSprites() {
      var sid = document.documentElement.getAttribute('data-season') || '';
      if (sid === curS) return; curS = sid; cfg = CFG[sid] || null; nSet = 0;
      if (cfg) { cache[sid] = cache[sid] || cfg.make(); nSet = cache[sid].length; sprites = cache[sid].concat(spH.slice(0, 1)); } else sprites = spH;
      var want = cfg ? cfg.n : n0; while (parts.length < want) parts.push(mk(true)); while (parts.length > want) parts.pop();
      parts.forEach(function (p) { p.k = Math.floor(Math.random() * sprites.length); });
      sp = []; if (cfg && cfg.spark) for (var q = 0; q < 26; q++) sp.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.2, t: Math.random() * 6.28, v: 0.01 + Math.random() * 0.03 });
      fl = []; if (cfg && cfg.fly) for (var b = 0; b < cfg.fly; b++) fl.push({ x: Math.random() * W, y: H * (0.2 + Math.random() * 0.6), t: Math.random() * 6.28, c: ['#ffd23c', '#ff8fb3', '#fff', '#ffa94d'][b % 4], s: 9 + Math.random() * 5, d: Math.random() < 0.5 ? 1 : -1 });
      rain = []; if (cfg && cfg.rain) for (var i = 0; i < 70; i++) rain.push({ x: Math.random() * (W + 60), y: Math.random() * H, l: 10 + Math.random() * 16, v: 9 + Math.random() * 8 });
    }
    function size() { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function mk(first) {
      var big = Math.random() < 0.2;
      return { x: Math.random() * W, y: first ? Math.random() * H : -40, s: big ? 24 + Math.random() * 12 : 12 + Math.random() * 12, vy: 0.22 + Math.random() * 0.55, vx: -0.15 + Math.random() * 0.3,
        r: -0.5 + Math.random(), vr: -0.004 + Math.random() * 0.008, sw: Math.random() * 6.28, a: big ? 0.4 : 0.3 + Math.random() * 0.3, k: Math.floor(Math.random() * sprites.length) };
    }
    function draw() {
      pickSprites(); ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!reduce) { p.y += p.vy; p.sw += 0.012; p.x += p.vx + Math.sin(p.sw) * 0.3; p.r += p.vr; }
        if (p.y > H + 60) parts[i] = p = mk(false);
        ctx.save(); ctx.translate(p.x, p.y); var lf = cfg && p.k < nSet, z = lf ? p.s * cfg.z : p.s; ctx.rotate(p.r); ctx.globalAlpha = lf ? Math.min(0.95, p.a * 1.8) : p.a;
        ctx.drawImage(sprites[p.k], -z / 2, -z / 2, z, z);
        ctx.restore();
      }
      if (sp.length) {
        for (var s2 = 0; s2 < sp.length; s2++) { var o = sp[s2]; o.t += o.v; o.y -= cfg.slow ? 0.05 : 0.12; if (o.y < -4) { o.y = H + 4; o.x = Math.random() * W; }
          ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(o.t)); ctx.fillStyle = 'rgb(' + cfg.spark + ')'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 6.283); ctx.fill(); }
        ctx.globalAlpha = 1;
      }
      for (var f2 = 0; f2 < fl.length; f2++) {
        var bf = fl[f2]; bf.t += 0.11; bf.x += bf.d * (0.5 + Math.sin(bf.t * 0.3) * 0.3); bf.y += Math.sin(bf.t * 0.5) * 0.7;
        if (bf.x > W + 30) bf.x = -30; if (bf.x < -30) bf.x = W + 30;
        var wg = Math.abs(Math.sin(bf.t * 1.6)); ctx.save(); ctx.translate(bf.x, bf.y); ctx.globalAlpha = 0.9; ctx.fillStyle = bf.c;
        ctx.beginPath(); ctx.ellipse(-bf.s * 0.45 * wg, 0, bf.s * 0.5 * wg + 0.5, bf.s * 0.7, -0.4, 0, 6.283); ctx.ellipse(bf.s * 0.45 * wg, 0, bf.s * 0.5 * wg + 0.5, bf.s * 0.7, 0.4, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#5a2a1a'; ctx.fillRect(-1, -bf.s * 0.5, 2, bf.s); ctx.restore();
      }
      if (cfg && cfg.flash) {
        flashT--; if (flashT <= 0) { flashA = 0.55; flashT = 500 + Math.random() * 600; }
        if (flashA > 0.01) { ctx.globalAlpha = flashA * (Math.random() < 0.3 ? 0.4 : 1); ctx.fillStyle = '#eef4ff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; flashA *= 0.88; }
      }
      if (rain.length) {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.globalAlpha = 1; ctx.beginPath();
        for (var r = 0; r < rain.length; r++) { var d = rain[r]; ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.25, d.y + d.l); if (!reduce) { d.y += d.v; d.x -= d.v * 0.25; } if (d.y > H) { d.y = -20; d.x = Math.random() * (W + 60); } }
        ctx.stroke();
      }
      if (reduce) return;
      if (!document.hidden) requestAnimationFrame(draw); else AG._petalIdle = true;
    }
    size(); window.addEventListener('resize', size);
    var n = Math.round(Math.min(9, Math.max(5, W / 50))); n0 = n;
    for (var i = 0; i < n; i++) parts.push(mk(true));
    document.addEventListener('visibilitychange', function () { if (!document.hidden && AG._petalIdle) { AG._petalIdle = false; requestAnimationFrame(draw); } });
    draw();
  };

  /* ---------- ভালোবাসার বৃষ্টি (ইশারা পাঠালে/পেলে) ---------- */
  AG.burst = function (symbols) {
    var layer = AG.$('burstLayer'); if (!layer) return;
    var list = (symbols && symbols.length) ? symbols : ['💗'];
    for (var i = 0; i < 26; i++) {
      (function (i) {
        var el = document.createElement('span');
        el.className = 'fly'; el.textContent = list[i % list.length];
        el.style.left = (4 + Math.random() * 92) + '%';
        el.style.fontSize = (22 + Math.random() * 30) + 'px';
        el.style.animationDuration = (2.4 + Math.random() * 1.8) + 's';
        el.style.animationDelay = (Math.random() * 0.7) + 's';
        el.style.setProperty('--dx', (-40 + Math.random() * 80) + 'px');
        layer.appendChild(el);
        setTimeout(function () { el.remove(); }, 5200);
      })(i);
    }
    try { navigator.vibrate && navigator.vibrate([60, 80, 60]); } catch (e) {}
  };

  /* ---------- থিম: হালকা ও গাঢ় ---------- */
  AG.theme = {
    get: function () { return AG.store.get('ag-theme', 'light') === 'dark' ? 'dark' : 'light'; },
    apply: function () {
      var d = AG.theme.get() === 'dark';
      document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
      var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', d ? '#14030c' : '#ffdbe8');
    },
    set: function (t) {
      AG.store.set('ag-theme', t); AG.theme.apply();
      var id = AG.wall.id(), w = AG.wall.list.filter(function (x) { return x.id === id; })[0];
      var img = id === 'auto' || id === 'custom' || (w && /url\(/.test(w.css));
      if (!img) { if (t === 'dark' && !(w && w.dark)) AG.store.set('ag-wall', 'velvet'); else if (t === 'light' && w && w.dark) AG.store.set('ag-wall', 'spring'); }
      AG.wall.apply();
    },
    toggle: function () { AG.theme.set(AG.theme.get() === 'dark' ? 'light' : 'dark'); }
  };

  /* ---------- ওয়ালপেপার ---------- */
  var heartTile = function (fill, bg) {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='72' height='72'><rect width='72' height='72' fill='" + bg + "'/><g fill='" + fill + "'><path transform='translate(8 8) scale(.9)' d='" + AG.heartPath + "'/><path transform='translate(44 40) scale(.6)' d='" + AG.heartPath + "'/></g></svg>";
    return "url('data:image/svg+xml," + encodeURIComponent(svg).replace(/'/g, '%27') + "')";
  };
  var dotTile = function (dot, bg) {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36'><rect width='36' height='36' fill='" + bg + "'/><circle cx='9' cy='9' r='3' fill='" + dot + "'/><circle cx='27' cy='27' r='3' fill='" + dot + "'/></svg>";
    return "url('data:image/svg+xml," + encodeURIComponent(svg).replace(/'/g, '%27') + "')";
  };
  var WVARS = {grishmo:['img/w_grishmo_1.jpg','img/w_grishmo_2.jpg','img/w_grishmo_3.jpg','img/w_grishmo_4.jpg','img/w_grishmo_5.jpg','img/w_grishmo.jpg'],borsha:['img/w_borsha_1.jpg','img/w_borsha_2.jpg','img/w_borsha_3.jpg','img/w_borsha_4.jpg','img/w_borsha_5.jpg','img/w_borsha_6.jpg','img/w_borsha.jpg'],shorot:['img/w_shorot_1.jpg','img/w_shorot_2.jpg','img/w_shorot_3.jpg','img/w_shorot.jpg'],hemonto:['img/w_hemonto_1.jpg','img/w_hemonto_2.jpg','img/w_hemonto.jpg'],shit:['img/w_shit_1.jpg','img/w_shit_2.jpg','img/w_shit.jpg'],boshonto:['img/w_boshonto_1.jpg','img/w_boshonto_2.jpg','img/w_boshonto.jpg']};
  var WALLS = [
    { id: 'spring', n: 'প্রেমের সকাল', veil: 0, css: "center / cover no-repeat url('img/spring.jpg')" },
    { id: 'furheart', n: 'তুলতুলে হৃদয়', p: 20, veil: 0.18, css: "center / cover no-repeat url('img/fur-hearts.jpg')" },
    { id: 'grishmo', n: 'গ্রীষ্ম', photo: 1, p: 20, veil: 0.18, blur: 0, css: "center 40% / cover no-repeat url('img/w_grishmo.jpg')" },
    { id: 'borsha', n: 'বর্ষা', photo: 1, p: 20, veil: 0.18, blur: 0, css: "center / cover no-repeat url('img/w_borsha.jpg')" },
    { id: 'shorot', n: 'শরৎ', photo: 1, p: 20, veil: 0.18, blur: 0, css: "center / cover no-repeat url('img/w_shorot.jpg')" },
    { id: 'hemonto', n: 'হেমন্ত', photo: 1, p: 20, veil: 0.18, blur: 0, css: "center / cover no-repeat url('img/w_hemonto.jpg')" },
    { id: 'shit', n: 'শীত', photo: 1, p: 20, veil: 0.18, blur: 0, css: "center / cover no-repeat url('img/w_shit.jpg')" },
    { id: 'boshonto', n: 'বসন্ত', photo: 1, p: 20, veil: 0.18, blur: 0, css: "center / cover no-repeat url('img/w_boshonto.jpg')" },
    { id: 'love1', n: 'বৃষ্টির জানালা', photo: 1, p: 30, veil: 0.12, blur: 0, css: "center / cover no-repeat url('img/w_love1.jpg')" },
    { id: 'love2', n: 'গোলাপি জানালা', photo: 1, p: 30, veil: 0.12, blur: 0, css: "center / cover no-repeat url('img/w_love2.jpg')" },
    { id: 'love3', n: 'তারার আলো', photo: 1, p: 30, veil: 0.12, blur: 0, css: "center / cover no-repeat url('img/w_love3.jpg')" },
    { id: 'love4', n: 'বৃষ্টির সন্ধ্যা', photo: 1, p: 30, veil: 0.12, blur: 0, css: "center / cover no-repeat url('img/w_love4.jpg')" },
    { id: 'love5', n: 'রাতের বাতি', photo: 1, p: 30, veil: 0.12, blur: 0, css: "center / cover no-repeat url('img/w_love5.jpg')" },
    { id: 'love6', n: 'ফুলের বাগান', photo: 1, p: 30, veil: 0.12, blur: 0, css: "center / cover no-repeat url('img/w_love6.jpg')" },
    { id: 'rose', n: 'গোলাপি', css: 'linear-gradient(170deg,#fff3f7,#ffdbe8 55%,#ffc6dc)' },
    { id: 'velvet', n: 'লাল মখমল', dark: 1, css: 'radial-gradient(70% 40% at 50% 0%,rgba(255,70,120,.35),transparent 70%),radial-gradient(80% 45% at 50% 105%,rgba(190,20,70,.5),transparent 70%),linear-gradient(180deg,#2a0716,#14030c)' },
    { id: 'rosegold', n: 'রোজ গোল্ড', p: 80, css: 'radial-gradient(70% 40% at 30% 0%,rgba(255,255,255,.95),transparent 70%),linear-gradient(160deg,#ffeee8,#f5b9a8 50%,#e79a9a 75%,#f9d2c0)' },
    { id: 'aurora', n: 'মেরুজ্যোতি', p: 60, dark: 1, css: 'radial-gradient(70% 40% at 20% 10%,rgba(80,255,200,.35),transparent 70%),radial-gradient(70% 40% at 85% 30%,rgba(150,90,255,.4),transparent 70%),linear-gradient(180deg,#07142a,#05081a)' },
    { id: 'midnight', n: 'গভীর রাত', p: 100, dark: 1, css: 'radial-gradient(60% 35% at 50% 0%,rgba(255,210,120,.28),transparent 70%),radial-gradient(70% 40% at 50% 110%,rgba(255,80,140,.35),transparent 70%),linear-gradient(180deg,#1a1230,#0a0716)' }
  ];
  var W_KEY = 'ag-wall', W_IMG = 'ag-wall-img', W_VEIL = 'ag-wall-veil';
  /* বাংলাদেশের ছয় ঋতু (প্রচলিত হিসাবে): গ্রীষ্ম ১৫ এপ্রিল, বর্ষা ১৫ জুন, শরৎ ১৫ আগস্ট, হেমন্ত ১৫ অক্টোবর, শীত ১৫ ডিসেম্বর, বসন্ত ১৫ ফেব্রুয়ারি থেকে */
  AG.uimg = function (n) { return (window.AG_UI && window.AG_UI[n + '.png']) || ('img/ui/' + n + '.png'); };
  AG.mascot = function (i, h) { var n = 'mascot_' + i + '.png'; return '<img class="mascot" alt="" style="height:' + (h || 96) + 'px" src="' + ((window.AG_UI && window.AG_UI[n]) || ('img/ui/' + n)) + '">'; };
  AG.ask = function (msg, yes) {
    var o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(40,10,30,.45);display:flex;align-items:center;justify-content:center;padding:24px';
    o.innerHTML = '<div style="background:#fff;color:#4a2038;border-radius:22px;padding:22px 20px;max-width:320px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.3);font:600 16px/1.6 var(--f-body,sans-serif);text-align:center"><div></div><div style="display:flex;gap:10px;margin-top:18px"><button type="button" data-n style="flex:1;padding:12px;border-radius:14px;border:1px solid #e8c5d4;background:#fff;font:700 15px inherit;color:#8a5a70">না</button><button type="button" data-y style="flex:1;padding:12px;border-radius:14px;border:0;background:linear-gradient(135deg,#ff7aa8,#e8467c);color:#fff;font:700 15px inherit">হ্যাঁ</button></div></div>';
    o.firstChild.firstChild.textContent = msg;
    function close() { if (o.parentNode) o.parentNode.removeChild(o); }
    o.querySelector('[data-n]').onclick = close;
    o.querySelector('[data-y]').onclick = function () { close(); yes(); };
    document.body.appendChild(o);
  };
  /* ---------- বিশেষ দিন ও দিনের আলো ---------- */
  AG.roleIco = function (r, s) {
    s = s || 26;
    if (r === 'h') return '<svg class="rico" width="' + s + '" height="' + s + '" viewBox="0 0 32 32" aria-hidden="true"><path d="M3.5 31c0-7.4 5.6-12 12.5-12s12.5 4.6 12.5 12z" fill="#5b9be0"/><path d="M12.5 19.6 16 24.5l3.5-4.9c-1.1-.4-2.3-.6-3.5-.6s-2.4.2-3.5.6z" fill="#dff0ff"/><rect x="13.6" y="15" width="4.8" height="5" rx="2" fill="#e9b58d"/><circle cx="16" cy="10.4" r="6" fill="#f2c39d"/><path d="M10 10.2c0-4 2.6-6.6 6-6.6s6 2.6 6 6.6c-1.2-2.2-3.6-3.2-6-3.2s-4.8 1-6 3.2z" fill="#3b2a26"/></svg>';
    return '<svg class="rico" width="' + s + '" height="' + s + '" viewBox="0 0 32 32" aria-hidden="true"><path d="M7 14c0-7 3.8-11 9-11s9 4 9 11c0 5-1.4 9-3 12H10c-1.6-3-3-7-3-12z" fill="#3b2a26"/><path d="M3.5 31c0-7.4 5.6-12 12.5-12s12.5 4.6 12.5 12z" fill="#e8588a"/><path d="M16 19c6 0 10 3.4 11.5 8-3.8-1.2-7.6-3.4-11.5-8z" fill="#ffd0e0"/><rect x="13.6" y="15" width="4.8" height="5" rx="2" fill="#e9b58d"/><circle cx="16" cy="10.8" r="5.6" fill="#f2c39d"/><path d="M10.4 10c0-3.6 2.4-5.8 5.6-5.8s5.6 2.2 5.6 5.8c-1.4-1.8-3.4-2.6-5.6-2.6s-4.2.8-5.6 2.6z" fill="#3b2a26"/></svg>';
  };
  AG.special = function (d) {
    d = d || new Date(); var m = d.getMonth() + 1, day = d.getDate(), k = m * 100 + day, ex = AG.store.get('ag-sp-off', '');
    var L = { 414: ['🎉', 'শুভ নববর্ষ! পহেলা বৈশাখের ভালোবাসা', ['🎉', '🌺', '💗']], 214: ['💝', 'ভালোবাসা দিবসের শুভেচ্ছা', ['💝', '🌹', '💗']], 221: ['🌺', 'শহীদ দিবসে শ্রদ্ধা, ভাষার ভালোবাসা', ['🌺', '💗']], 1216: ['🇧🇩', 'বিজয় দিবসের শুভেচ্ছা', ['🇧🇩', '💗']], 326: ['🇧🇩', 'স্বাধীনতা দিবসের শুভেচ্ছা', ['🇧🇩', '💗']], 101: ['✨', 'নতুন বছরের ভালোবাসা', ['✨', '🎆', '💗']] };
    if (L[k]) return { e: L[k][0], t: L[k][1], b: L[k][2], id: 'd' + k };
    return null;
  };
  AG.todTint = function () {
    var el = document.getElementById('tod'); if (!el) { el = document.createElement('div'); el.id = 'tod'; el.setAttribute('aria-hidden', 'true'); var w = document.getElementById('wall'); if (w && w.parentNode) w.parentNode.insertBefore(el, w.nextSibling); else return; }
    var d = new Date(), h = d.getHours() + d.getMinutes() / 60, c = 'transparent';
    if (h >= 4.5 && h < 8.5) c = 'rgba(255,196,120,0.17)'; else if (h >= 8.5 && h < 15.5) c = 'transparent'; else if (h >= 15.5 && h < 17.8) c = 'rgba(255,160,90,0.15)'; else if (h >= 17.8 && h < 19.5) c = 'rgba(214,100,150,0.2)'; else c = 'rgba(40,50,130,0.24)';
    el.style.background = c;
  };
  setInterval(function () { try { AG.todTint(); } catch (e) {} }, 300000);
  AG.season = function (d) {
    var fo = !d && AG.store.get('ag-season-force', '');
    if (fo) { var nm = { grishmo: 'গ্রীষ্ম', borsha: 'বর্ষা', shorot: 'শরৎ', hemonto: 'হেমন্ত', shit: 'শীত', boshonto: 'বসন্ত' }; if (nm[fo]) return { id: fo, n: nm[fo] }; }
    d = d || new Date(); var v = (d.getMonth() + 1) * 100 + d.getDate();
    var S = [[1215, 'shit', 'শীত'], [1015, 'hemonto', 'হেমন্ত'], [815, 'shorot', 'শরৎ'], [615, 'borsha', 'বর্ষা'], [415, 'grishmo', 'গ্রীষ্ম'], [215, 'boshonto', 'বসন্ত'], [0, 'shit', 'শীত']];
    for (var i = 0; i < S.length; i++) if (v >= S[i][0]) return { id: S[i][1], n: S[i][2] };
    return { id: 'shit', n: 'শীত' };
  };
  AG.wall = {
    list: WALLS,
    id: function () { return AG.store.get(W_KEY, 'spring'); },
    seasonal: function () { var i = AG.wall.id(); return i === 'auto' || ['grishmo', 'borsha', 'shorot', 'hemonto', 'shit', 'boshonto'].indexOf(i) >= 0; },
    blur: function (wd) { var v = AG.store.get('ag-wall-blur', ''); if (v !== '' && !isNaN(parseFloat(v))) return parseFloat(v); return (wd && wd.blur) || 0; },
    setBlur: function (v) { AG.store.set('ag-wall-blur', String(v)); AG.wall.apply(); },
    veil: function () { var v = parseFloat(AG.store.get(W_VEIL, '0.35')); return isNaN(v) ? 0.35 : v; },
    hasImage: function () { return !!AG.store.get(W_IMG, ''); },
    css: function (id) {
      if (id === 'custom') return { bg: "center / cover no-repeat url('" + AG.store.get(W_IMG, '') + "')", size: '' };
      var w = WALLS.filter(function (x) { return x.id === id; })[0] || WALLS[0], css = w.css, vs = WVARS[id];
      if (vs && vs.length) { var k = (Math.floor(Date.now() / 86400000) + (parseInt(AG.store.get('ag-wvar', '0'), 10) || 0)) % vs.length; css = css.replace(/url\('[^']*'\)/, "url('" + vs[k] + "')"); }
      return { bg: css, size: w.size || '' };
    },
    apply: function () {
      var el = AG.$('wall'); if (!el) return;
      var id = AG.wall.id(); if (id === 'custom' && !AG.wall.hasImage()) id = 'spring';
      if (id === 'auto') id = AG.season().id;
      var c = AG.wall.css(id);
      el.style.background = c.bg; var wd = WALLS.filter(function (x) { return x.id === id; })[0] || {}; el.style.backgroundSize = (id === 'custom' || id === 'spring' || id === 'furheart' || wd.photo) ? 'cover' : (c.size || 'auto');
      el.style.setProperty('--veil', id === 'custom' ? AG.wall.veil() : (WALLS.filter(function (x) { return x.id === id; })[0] || {}).veil || 0);
      var gl = parseFloat(AG.store.get('ag-glass', '100')); if (isNaN(gl)) gl = 100; document.documentElement.style.setProperty('--gl', String(Math.max(35, Math.min(100, gl)) / 100));
      try { AG.todTint(); } catch (e) {}
      var bl = AG.wall.blur(wd); el.style.setProperty('--wb', bl + 'px'); el.style.inset = bl ? '-' + (bl * 2 + 12) + 'px' : '0';
      var dk = AG.theme.get() === 'dark', sid = AG.season().id;
      document.documentElement.setAttribute('data-season', AG.wall.seasonal() ? sid : '');
      el.style.setProperty('--veilc', dk ? '20,4,12' : (wd.photo && AG.seasonTint && AG.seasonTint[sid] ? AG.seasonTint[sid] : '255,247,250'));
      if (!document.getElementById('fog')) { var fg = document.createElement('div'); fg.id = 'fog'; fg.setAttribute('aria-hidden', 'true'); fg.innerHTML = '<i></i><i></i>'; el.parentNode.insertBefore(fg, el.nextSibling); }
      document.documentElement.style.setProperty('--wall-fallback', dk ? '#14030c' : (id === 'custom' ? '#ffe3ee' : '#ffdbe8'));
    },
    set: function (id) {
      AG.store.set(W_KEY, id); AG.store.set('ag-wall-blur', '');
      AG.store.set('ag-season-force', ['grishmo', 'borsha', 'shorot', 'hemonto', 'shit', 'boshonto'].indexOf(id) >= 0 ? id : '');
      AG.wall.apply();
    },
    reset: function () { AG.store.set(W_KEY, 'spring'); AG.store.set('ag-wall-blur', ''); AG.store.set('ag-season-force', ''); AG.store.set(W_VEIL, '0.35'); AG.store.set('ag-glass', '100'); AG.wall.apply(); },
    setVeil: function (v) { AG.store.set(W_VEIL, String(v)); AG.wall.apply(); },
    setImage: function (file) {
      return new Promise(function (ok, bad) {
        if (!file || !/^image\//.test(file.type)) { bad(new Error('type')); return; }
        var fr = new FileReader();
        fr.onerror = function () { bad(new Error('read')); };
        fr.onload = function () {
          var img = new Image();
          img.onerror = function () { bad(new Error('img')); };
          img.onload = function () {
            var max = 1280, k = Math.min(1, max / Math.max(img.width, img.height));
            var c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            var data = c.toDataURL('image/jpeg', 0.82);
            try { localStorage.setItem(W_IMG, data); localStorage.setItem(W_KEY, 'custom'); } catch (e) { bad(new Error('quota')); return; }
            AG.wall.apply(); ok();
          };
          img.src = fr.result;
        };
        fr.readAsDataURL(file);
      });
    },
    clearImage: function () { try { localStorage.removeItem(W_IMG); } catch (e) {} if (AG.wall.id() === 'custom') AG.store.set(W_KEY, 'spring'); AG.wall.apply(); }
  };
  try { AG.theme.apply(); } catch (e) {}
})(window.AG);
