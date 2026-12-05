/* অ্যাপ খোলার তালা: ৪ সংখ্যার পিন। অ্যাপ চালু বা কিছুক্ষণ পর ফিরলে পিন চায়। পিন শুধু ফোনে থাকে (হ্যাশ করে)। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var KEY = 'ag-lock', AWAY = 15000, layer, mode = '', buf = '', tmp = '', done = null, hiddenAt = 0, wrong = 0;
  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };

  function hashPin(p) {
    try { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('aglock:' + p)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }); }
    catch (e) { return Promise.resolve('x' + p); }
  }
  function saved() { return AG.store.get(KEY, ''); }
  function ensure() {
    if (layer) return layer;
    layer = document.createElement('div'); layer.id = 'lockLayer'; layer.hidden = true;
    layer.addEventListener('click', onTap);
    document.body.appendChild(layer);
    return layer;
  }
  function paint(msg) {
    var title = { enter: 'পিন দাও', set1: 'নতুন ৪ সংখ্যার পিন দাও', set2: 'আবার একই পিন দাও', off: 'তালা বন্ধ করতে পিন দাও' }[mode];
    var heart = AG.glassHeart ? AG.glassHeart(64, 'pink') : '';
    layer.innerHTML = '<div class="lk"><div class="lk-logo">' + heart + '</div><h2>আমাদের ঘর</h2><p class="lk-t">' + title + '</p>' +
      '<div class="dots">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < buf.length ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<p class="lk-m">' + (msg || '&nbsp;') + '</p>' +
      '<div class="pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-n="' + n + '">' + bn(n) + '</button>'; }).join('') + '<span></span><button type="button" data-n="0">' + bn(0) + '</button><button type="button" data-n="x" aria-label="মোছো">⌫</button></div>' +
      (mode === 'enter' ? '' : '<button class="btn ghost" type="button" data-cancel>বাদ দাও</button>') + '</div>';
  }
  function open(m, cb) { ensure(); mode = m; buf = ''; tmp = ''; done = cb || null; layer.hidden = false; document.body.classList.add('locked'); paint(); }
  function close(ok) { layer.hidden = true; document.body.classList.remove('locked'); mode = ''; buf = ''; var f = done; done = null; if (f) f(ok); }
  function onTap(e) {
    if (e.target.closest('[data-cancel]')) { close(false); return; }
    var b = e.target.closest('[data-n]'); if (!b) return;
    var d = b.dataset.n;
    if (d === 'x') buf = buf.slice(0, -1); else if (buf.length < 4) buf += d;
    paint();
    if (buf.length < 4) return;
    var entered = buf; buf = '';
    hashPin(entered).then(function (h) {
      if (mode === 'enter' || mode === 'off') {
        if (h === saved()) {
          wrong = 0;
          if (mode === 'off') { AG.store.set(KEY, ''); }
          close(true);
        } else { wrong++; paint('পিন মেলেনি' + (wrong >= 3 ? '। আস্তে চেষ্টা করো' : '')); try { navigator.vibrate && navigator.vibrate(120); } catch (x) {} }
      } else if (mode === 'set1') { tmp = h; mode = 'set2'; paint(); }
      else if (mode === 'set2') {
        if (h === tmp) { AG.store.set(KEY, h); close(true); }
        else { mode = 'set1'; tmp = ''; paint('মেলেনি, আবার প্রথম থেকে দাও'); }
      }
    });
  }

  AG.Lock = {
    has: function () { return !!saved(); },
    setup: function (cb) { open('set1', cb); },
    disable: function (cb) { if (!saved()) { if (cb) cb(true); return; } open('off', cb); },
    lockNow: function () { if (saved()) open('enter'); },
    init: function () {
      if (saved()) open('enter');
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { hiddenAt = Date.now(); }
        else if (saved() && hiddenAt && Date.now() - hiddenAt > AWAY && layer && layer.hidden) { open('enter'); }
      });
    }
  };
})(window.AG);
