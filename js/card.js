/* কার্ড-ছবি: লেখাকে কিউট আঁকা ছবিসহ একটা সুন্দর কার্ড বানায়, সেভ বা শেয়ার করা যায়। মুখ আঁকা হয় না। */
(function () {
  'use strict';
  var AG = window.AG = window.AG || {};
  var FONT = '"BnNum","Hind Siliguri","Noto Sans Bengali","Noto Sans",sans-serif';
  var EMO = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
  var TH = {
    night:  { n: 'রাত',    a: '#2a1856', b: '#5b3a9e', c: '#f7b8d9', ink: '#2a1856', acc: '#ff7eb6' },
    garden: { n: 'বাগান',  a: '#ffe3ee', b: '#ffc2d9', c: '#8fd3a8', ink: '#5a1f3d', acc: '#ff6fa3' },
    water:  { n: 'পানি',   a: '#d8f3ff', b: '#9bdcf6', c: '#ffffff', ink: '#0f3e5a', acc: '#35a8de' },
    health: { n: 'সুস্থ',  a: '#e4f8ec', b: '#a8e6c3', c: '#ffffff', ink: '#12452c', acc: '#2fb67a' },
    baby:   { n: 'আকাশ',   a: '#fff0cf', b: '#ffd0a8', c: '#ffffff', ink: '#5c2e12', acc: '#ff9a56' },
    deen:   { n: 'নূর',    a: '#0f3d4a', b: '#1f7a7a', c: '#ffe9a8', ink: '#0f3d4a', acc: '#e8b94a' },
    talk:   { n: 'কথা',    a: '#efe3ff', b: '#cdb2ff', c: '#ffffff', ink: '#35176b', acc: '#9a63ee' },
    love:   { n: 'ভালোবাসা', a: '#ffe1ea', b: '#ff9ebc', c: '#ffffff', ink: '#5a1330', acc: '#ee3f78' }
  };
  var BY = { jn1: 'water', jn13: 'water', jn26: 'water', kh26: 'water', jn2: 'health', jn5: 'health', jn6: 'health', jn9: 'health', jn10: 'health', jn20: 'health', jn21: 'health', jn19: 'health',
    jn3: 'garden', jn7: 'garden', jn4: 'baby', jn8: 'baby', jn11: 'deen', jn12: 'deen', jn14: 'deen', kh24: 'deen', kh11: 'deen', kh6: 'deen', jn15: 'love', jn16: 'talk', jn17: 'talk', jn18: 'talk',
    kh1: 'talk', kh10: 'talk', kh22: 'talk', kh31: 'talk', kh19: 'talk', kh20: 'talk', kh29: 'night', kh25: 'deen', kh18: 'garden', kh28: 'garden', kh13: 'health', kh9: 'health', kh35: 'baby', kh34: 'baby', kh17: 'water', kh27: 'water' };
  function theme(id) { return TH[BY[id] || (/^kh/.test(id) ? (parseInt(id.slice(2), 10) % 2 ? 'love' : 'night') : 'love')]; }

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function heart(c, x, y, s, fill, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s / 20, s / 20); c.beginPath();
    c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -10, -16, 0, -8); c.bezierCurveTo(10, -16, 14, -4, 0, 6); c.closePath(); c.fillStyle = fill; c.fill(); c.restore();
  }
  function star(c, x, y, r, fill) {
    c.save(); c.translate(x, y); c.beginPath();
    for (var i = 0; i < 4; i++) { var a = i * Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a + Math.PI / 4) * r * .28, Math.sin(a + Math.PI / 4) * r * .28); }
    c.closePath(); c.fillStyle = fill; c.fill(); c.restore();
  }
  function cloud(c, x, y, s, fill) {
    c.fillStyle = fill; c.beginPath(); c.arc(x, y, s * .5, 0, 7); c.arc(x + s * .55, y - s * .22, s * .6, 0, 7); c.arc(x + s * 1.15, y, s * .5, 0, 7); c.rect(x, y, s * 1.15, s * .5); c.fill();
  }
  function seed(id) { var h = 7; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 2147483647; return function () { h = (h * 48271) % 2147483647; return h / 2147483647; }; }
  function flower(c, x, y, r, col, mid) {
    c.fillStyle = col; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; c.beginPath(); c.arc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .46, 0, 7); c.fill(); }
    c.fillStyle = mid; c.beginPath(); c.arc(x, y, r * .42, 0, 7); c.fill();
  }
  function drop(c, x, y, s, fill) {
    c.fillStyle = fill; c.beginPath(); c.moveTo(x, y - s); c.bezierCurveTo(x + s * .9, y - s * .1, x + s * .7, y + s * .8, x, y + s * .8); c.bezierCurveTo(x - s * .7, y + s * .8, x - s * .9, y - s * .1, x, y - s); c.fill();
  }
  function dome(c, cx, by, w, fill) {
    c.fillStyle = fill; c.beginPath(); c.moveTo(cx - w / 2, by); c.bezierCurveTo(cx - w / 2, by - w * .75, cx + w / 2, by - w * .75, cx + w / 2, by); c.closePath(); c.fill();
    c.fillRect(cx - 5, by - w * .78, 10, w * .22);
  }
  function moon(c, x, y, r, col, cut) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = cut; c.beginPath(); c.arc(x + r * .42, y - r * .1, r * .86, 0, 7); c.fill(); }

  /* ছবির অংশ: ১০৮০×(০..৫৬০) জায়গায় আঁকা দৃশ্য */
  function scene(c, key, t, W, H, rnd) {
    var cx = W / 2, cy = 270, i, x, y;
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, t.a); g.addColorStop(1, t.b); c.fillStyle = g; c.fillRect(0, 0, W, 600);
    var glow = c.createRadialGradient(cx, cy, 20, cx, cy, 330); glow.addColorStop(0, 'rgba(255,255,255,.75)'); glow.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = glow; c.fillRect(0, 0, W, 600);
    var dark = key === 'night' || key === 'deen';
    for (i = 0; i < 26; i++) { x = rnd() * W; y = rnd() * 420; var s = 8 + rnd() * 16; if (dark) star(c, x, y, s, 'rgba(255,240,200,' + (.5 + rnd() * .5) + ')'); else if (i % 3 === 0) heart(c, x, y, s * 1.6, 'rgba(255,255,255,.7)', rnd() - .5); else star(c, x, y, s, 'rgba(255,255,255,.85)'); }
    if (key === 'night') { moon(c, 170, 130, 76, '#ffe7a3', t.a); cloud(c, 760, 150, 120, 'rgba(255,255,255,.22)'); cloud(c, 70, 400, 130, 'rgba(255,255,255,.18)'); }
    if (key === 'deen') { moon(c, 880, 130, 70, '#ffe7a3', t.a); dome(c, 190, 560, 300, '#0a2a34'); dome(c, 910, 560, 220, '#0a2a34'); c.fillStyle = '#0a2a34'; c.fillRect(300, 330, 26, 230); c.fillRect(760, 380, 22, 180); star(c, 313, 322, 16, '#ffe7a3'); star(c, 771, 372, 14, '#ffe7a3'); }
    if (key === 'garden') { for (i = 0; i < 9; i++) { x = 40 + i * 125 + rnd() * 40; y = 500 + rnd() * 40; c.strokeStyle = '#6fbf87'; c.lineWidth = 10; c.beginPath(); c.moveTo(x, 600); c.lineTo(x, y); c.stroke(); flower(c, x, y, 34 + rnd() * 14, i % 2 ? '#ff8db5' : '#ffd1e1', '#ffe27a'); } }
    if (key === 'water') { for (i = 0; i < 14; i++) { x = rnd() * W; y = 40 + rnd() * 460; var r2 = 10 + rnd() * 30; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x, y, r2, 0, 7); c.fill(); c.stroke(); } drop(c, 150, 150, 54, t.acc); drop(c, 930, 220, 42, '#6cc6ee'); }
    if (key === 'health') { for (i = 0; i < 6; i++) { x = 60 + rnd() * 960; y = 60 + rnd() * 420; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 8, y - 24, 16, 48); c.fillRect(x - 24, y - 8, 48, 16); } heart(c, 140, 440, 84, '#ff8fb0', -.2); heart(c, 940, 120, 60, '#ffb4c8', .25); }
    if (key === 'baby') { cloud(c, 60, 170, 170, 'rgba(255,255,255,.9)'); cloud(c, 700, 110, 190, 'rgba(255,255,255,.9)'); cloud(c, 560, 470, 150, 'rgba(255,255,255,.75)'); star(c, 920, 380, 34, '#ffd34d'); star(c, 150, 420, 26, '#ffd34d'); moon(c, 930, 250, 50, '#ffe18a', t.b); }
    if (key === 'talk') { var B = [[110, 130, 200, 100, '#fff'], [760, 110, 230, 110, '#ffe0f0'], [820, 400, 190, 90, '#fff'], [60, 380, 190, 90, '#ffe0f0']]; B.forEach(function (b) { c.fillStyle = b[4]; rr(c, b[0], b[1], b[2], b[3], 36); c.fill(); c.beginPath(); c.moveTo(b[0] + 40, b[1] + b[3] - 2); c.lineTo(b[0] + 20, b[1] + b[3] + 30); c.lineTo(b[0] + 80, b[1] + b[3] - 2); c.fill(); heart(c, b[0] + b[2] / 2, b[1] + b[3] / 2, 32, t.acc); }); }
    if (key === 'love') { for (i = 0; i < 9; i++) heart(c, 40 + rnd() * 1000, 40 + rnd() * 500, 26 + rnd() * 52, i % 2 ? 'rgba(255,255,255,.75)' : 'rgba(238,63,120,.55)', rnd() - .5); }
    /* নিচে ঢেউয়ের কিনারা */
    c.fillStyle = '#fffaf6'; c.beginPath(); c.moveTo(0, 600); for (x = 0; x <= W; x += 60) c.quadraticCurveTo(x + 30, 556, x + 60, 600); c.lineTo(W, 640); c.lineTo(0, 640); c.fill();
  }

  function wrap(c, text, maxW) {
    var out = [], paras = String(text).split('\n');
    paras.forEach(function (p) {
      var words = p.split(' '), line = '';
      words.forEach(function (w) { var test = line ? line + ' ' + w : w; if (c.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test; });
      out.push(line);
    });
    return out;
  }

  AG.card = {
    make: function (o) {
      /* o: {id, emoji, title, body, tip, tag, note} → Promise<canvas> */
      var ready = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('700 40px "Hind Siliguri"'), document.fonts.load('700 40px "BnNum"', '১২৩'), document.fonts.load('400 40px "BnNum"', '১২৩'), document.fonts.load('400 40px "Hind Siliguri"')]).catch(function () {}) : Promise.resolve();
      return ready.then(function () {
        var W = 1080, key = (function () { for (var k in TH) if (TH[k] === theme(o.id)) return k; return 'love'; })(), t = theme(o.id);
        var m = document.createElement('canvas').getContext('2d');
        var PAD = 70, tx = PAD + 30, tw = W - 2 * tx;
        m.font = '700 62px ' + FONT; var tl = wrap(m, o.title, tw - 20);
        var bs = o.body.length > 520 ? 36 : o.body.length > 340 ? 40 : 44;
        m.font = '400 ' + bs + 'px ' + FONT; var bl = wrap(m, o.body, tw), lh = Math.round(bs * 1.62);
        var tipL = []; if (o.tip) { m.font = '600 ' + (bs - 4) + 'px ' + FONT; tipL = wrap(m, '✦ ' + o.tip, tw - 40); }
        var noteL = []; if (o.note) { m.font = '400 30px ' + FONT; noteL = wrap(m, o.note, W - 2 * PAD - 40); }
        var titleH = tl.length * 78, ph0 = bl.length * lh + 70, tipBlk = tipL.length ? tipL.length * (bs + 8) + 44 + 30 : 0, noteBlk = noteL.length ? noteL.length * 42 + 24 : 0;
        var H = Math.max(1350, 766 + titleH + 58 + ph0 + 36 + tipBlk + noteBlk + 190);
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
        c.fillStyle = '#fffaf6'; c.fillRect(0, 0, W, H);
        scene(c, key, t, W, H, seed(o.id || 'x'));
        /* ইমোজি-স্টিকার */
        var cx = W / 2, cy = 560;
        c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 36; c.shadowOffsetY = 14; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy - 170, 150, 0, 7); c.fill(); c.restore();
        c.lineWidth = 12; c.strokeStyle = t.acc; c.beginPath(); c.arc(cx, cy - 170, 150, 0, 7); c.stroke();
        c.setLineDash([2, 26]); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(cx, cy - 170, 178, 0, 7); c.stroke(); c.setLineDash([]);
        c.font = '170px ' + EMO; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(o.emoji || '💗', cx, cy - 160);
        star(c, cx + 190, cy - 300, 26, '#fff'); star(c, cx - 200, cy - 80, 20, '#fff'); heart(c, cx + 205, cy - 60, 40, t.acc, .3); heart(c, cx - 215, cy - 290, 34, '#fff', -.3);
        c.textBaseline = 'alphabetic';
        /* ট্যাগ */
        if (o.tag) { c.font = '600 32px ' + FONT; var tgw = c.measureText(o.tag).width + 56; c.fillStyle = t.acc; rr(c, cx - tgw / 2, 640, tgw, 56, 28); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(o.tag, cx, 679); }
        /* শিরোনাম */
        var y = 700 + 66; c.textAlign = 'center'; c.fillStyle = t.ink; c.font = '700 62px ' + FONT;
        tl.forEach(function (l) { c.fillText(l, cx, y); y += 78; });
        y += 4; c.strokeStyle = t.acc; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 70, y); c.lineTo(cx + 70, y); c.stroke(); heart(c, cx, y, 26, t.acc); y += 54;
        /* লেখার প্যানেল */
        var ph = ph0; c.save(); c.shadowColor = 'rgba(80,30,80,.16)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = '#fff'; rr(c, PAD, y, W - 2 * PAD, ph, 44); c.fill(); c.restore();
        c.fillStyle = t.acc; rr(c, PAD, y + 36, 12, ph - 72, 6); c.fill();
        c.textAlign = 'left'; c.fillStyle = '#3a2a3a'; c.font = '400 ' + bs + 'px ' + FONT; var by = y + 36 + bs;
        bl.forEach(function (l) { c.fillText(l, tx, by); by += lh; });
        y += ph + 36;
        if (tipL.length) { var th = tipL.length * (bs + 8) + 44; c.fillStyle = t.b; c.globalAlpha = .45; rr(c, PAD, y, W - 2 * PAD, th, 36); c.fill(); c.globalAlpha = 1; c.fillStyle = t.ink; c.font = '600 ' + (bs - 4) + 'px ' + FONT; var ty = y + 22 + bs - 6; tipL.forEach(function (l) { c.fillText(l, tx, ty); ty += bs + 8; }); y += th + 30; }
        if (noteL.length) { c.fillStyle = 'rgba(60,40,60,.62)'; c.font = '400 30px ' + FONT; c.textAlign = 'center'; noteL.forEach(function (l) { y += 42; c.fillText(l, cx, y); }); y += 24; }
        /* পাদটীকা */
        c.fillStyle = t.acc; c.globalAlpha = .9; c.beginPath(); c.moveTo(0, H - 118); for (var x = 0; x <= W; x += 60) c.quadraticCurveTo(x + 30, H - 144, x + 60, H - 118); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.globalAlpha = 1;
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 40px ' + FONT; c.fillText('আমাদের ঘর', cx, H - 52); c.font = '400 26px ' + FONT; c.fillText('শুধু আমরা দুজন 💗', cx, H - 18);
        return cv;
      });
    },
    /* সেভ/শেয়ার: ফোনের শেয়ার-মেনু, না থাকলে ডাউনলোড, তা-ও না হলে ছবি দেখিয়ে চেপে ধরতে বলা */
    open: function (o) {
      AG.toast && AG.toast('কার্ড বানাচ্ছি… 🎨');
      return AG.card.make(o).then(function (cv) {
        var url = cv.toDataURL('image/png'), name = 'amader-ghor-' + (o.id || 'card') + '.png';
        var old = document.getElementById('cardView'); if (old) old.remove();
        var v = document.createElement('div'); v.id = 'cardView'; v.className = 'cardview';
        v.innerHTML = '<div class="cv-box"><img alt="কার্ড" src="' + url + '"><p>ছবিতে চেপে ধরে রাখলেও সেভ করা যায়</p><div class="cv-acts"><button type="button" class="btn" data-cvsave>📥 সেভ / শেয়ার</button><button type="button" class="btn ghost" data-cvx>বন্ধ</button></div></div>';
        v.onclick = function (e) {
          if (e.target.closest('[data-cvx]') || e.target === v) { v.remove(); return; }
          if (e.target.closest('[data-cvsave]')) AG.card.save(cv, name, o.title);
        };
        document.body.appendChild(v);
      });
    },
    save: function (cv, name, title) {
      var P = window.Capacitor && Capacitor.Plugins, b64 = cv.toDataURL('image/png').split(',')[1];
      function web() {
        cv.toBlob(function (bl) {
          try {
            var f = new File([bl], name, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: title || 'আমাদের ঘর' }).catch(function () {}); return; }
          } catch (e) {}
          try { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; document.body.appendChild(a); a.click(); a.remove(); AG.toast && AG.toast('ডাউনলোড শুরু হয়েছে 📥'); } catch (e) { AG.toast && AG.toast('ছবিতে চেপে ধরে সেভ করো 📥'); }
        }, 'image/png');
      }
      if (P && P.Filesystem) {
        P.Filesystem.writeFile({ path: 'Pictures/AmaderGhor/' + name, data: b64, directory: 'EXTERNAL_STORAGE', recursive: true }).then(function () {
          AG.toast && AG.toast('গ্যালারিতে সেভ হয়েছে (Pictures/AmaderGhor)');
        }).catch(function () {
          if (P.Share) P.Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' }).then(function (r) { return P.Share.share({ title: title || 'আমাদের ঘর', files: [r.uri], dialogTitle: 'কার্ড সেভ বা শেয়ার করো' }); }).catch(web); else web();
        });
        return;
      }
      if (P && P.Filesystem && P.Share) {
        P.Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' }).then(function (r) { return P.Share.share({ title: title || 'আমাদের ঘর', files: [r.uri], dialogTitle: 'কার্ড সেভ বা শেয়ার করো' }); }).catch(web);
      } else web();
    }
  };
})();
