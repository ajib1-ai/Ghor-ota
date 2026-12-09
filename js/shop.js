/* আমাদের দোকান: পণ্য, উইশলিস্ট, ডায়মন্ডে ছাড়, হোয়াটসঅ্যাপে অর্ডার */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var esc = AG.esc, bn = AG.bn;
  AG.createShop = function (ctx) {
    var S = ctx.S, me = ctx.me, root = ctx.root, docs = {}, cat = 'all', open = null, mine = [];
    var C = function () { return window.AG_SHOP || { items: [] }; };
    var money = function (n) { return '৳' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',').replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'.charAt(+d); }); };
    function item(id) { return C().items.filter(function (x) { return x.id === id; })[0]; }
    function wl(uid) { var d = docs['wl_' + uid]; return (d && d.ids) || []; }
    function special() { var n = ctx.nextDate(); if (!n) return false; var l = AG.dayDiff(n, AG.todayStr()); return l >= 0 && l <= 7; }
    function mkey() { return AG.todayStr().slice(0, 7); }
    function freeBy(total) {
      var c = C();
      if (total >= (c.freeOver || 1e12)) return 'ফ্রি: ' + money(c.freeOver) + '-এর বেশি কেনা';
      if (special()) return 'ফ্রি: বিশেষ দিনের সপ্তাহ 🎀';
      if (ctx.sur.streak() >= (c.streakFree || 1e9) && ctx.sur.freeUsed() !== mkey()) return 'ফ্রি: টানা ' + bn(c.streakFree) + ' দিনের সারপ্রাইজ 🔥';
      return '';
    }
    function pic(it, cls) { return '<div class="' + cls + '" style="background:' + (it.img ? 'center/cover url(\'' + esc(it.img) + '\')' : 'linear-gradient(150deg,' + (it.bg || '#ffd1e1,#ff8fb3') + ')') + '"><span>' + (it.img ? '' : it.em) + '</span></div>'; }
    function card(it) {
      var my = wl(me).indexOf(it.id) >= 0, pw = wl(ctx.partnerId() || 'x').indexOf(it.id) >= 0;
      return '<div class="pcard" data-open="' + it.id + '">' + pic(it, 'pimg') + '<button class="pheart' + (my ? ' on' : '') + '" type="button" data-wish="' + it.id + '" aria-label="উইশলিস্ট">' + (my ? '❤️' : '🤍') + '</button>' + (pw ? '<em class="ppw">' + esc(ctx.partnerName()) + '-র পছন্দ</em>' : '') + '<b>' + esc(it.n) + '</b><span class="pp">' + money(it.p) + '</span></div>';
    }
    function render() {
      var c = C(), items = c.items.filter(function (x) { return cat === 'all' || x.c === cat; });
      var h = '<div class="shhero"><b>🛍 ' + esc(c.name || 'আমাদের দোকান') + '</b><span>শাড়ি আর পর্দা · ডায়মন্ডে সর্বোচ্চ ' + bn(c.maxPct || 10) + '% ছাড়</span></div>' +
        '<div class="seg" id="shCats">' + [['all', 'সব'], ['saree', '🥻 শাড়ি'], ['curtain', '🪟 পর্দা'], ['wish', '❤️ উইশলিস্ট']].map(function (x) { return '<button type="button" data-cat="' + x[0] + '" aria-pressed="' + (cat === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
      if (cat === 'wish') {
        var a = wl(me).map(item).filter(Boolean), b = wl(ctx.partnerId() || 'x').map(item).filter(Boolean);
        h += '<h3 class="shh">আমার পছন্দ</h3>' + (a.length ? '<div class="pgrid">' + a.map(card).join('') + '</div>' : '<p class="help">এখনো কিছু রাখোনি। 🤍 চাপলে এখানে জমবে।</p>');
        h += '<h3 class="shh">' + esc(ctx.partnerName()) + '-র পছন্দ 🎁</h3>' + (b.length ? '<div class="pgrid">' + b.map(card).join('') + '</div><p class="help">উপহারের কথা ভাবলে এখান থেকে বেছে নিতে পারো।</p>' : '<p class="help">সঙ্গী এখনো কিছু রাখেনি।</p>');
      } else h += '<div class="pgrid">' + items.map(card).join('') + '</div>';
      if (!items.length && cat !== 'wish') h += '<p class="help">এখানে এখনো কিছু নেই।</p>';
      h += '<p class="help shnote">ডেলিভারি ' + money(c.delivery || 0) + '। ' + money(c.freeOver || 0) + '-এর বেশি কিনলে, বিশেষ দিনের সপ্তাহে, বা টানা ' + bn(c.streakFree || 30) + ' দিন সারপ্রাইজ করলে (মাসে একবার) ডেলিভারি ফ্রি।</p>';
      if (open) h += sheet(item(open));
      var f = document.activeElement; if (f && root.contains(f) && /INPUT|TEXTAREA/.test(f.tagName)) return;
      root.innerHTML = h;
      if (open) calc();
    }
    function sheet(it) {
      if (!it) return '';
      var c = C(), have = ctx.sur.total(), maxP = Math.min(c.maxPct || 10, Math.floor(have / (c.perPct || 10))), a = {};
      try { a = JSON.parse(AG.store.get('ag-addr', '{}')) || {}; } catch (e) {}
      return '<div class="shsheet" id="shSheet"><div class="shbox"><button class="shx" type="button" data-close aria-label="বন্ধ">✕</button>' + pic(it, 'pbig') +
        '<h2>' + esc(it.n) + '</h2><p class="pdesc">' + esc(it.d || '') + '</p><div class="pprice">' + money(it.p) + '</div>' +
        '<div class="pdm"><div>' + AG.gemSvg(18) + ' আমার ডায়মন্ড: <b>' + bn(have) + '</b></div>' +
        (maxP > 0 ? '<label>ছাড়: <b id="pPct">০</b>% <small>(<span id="pCost">০</span> ডায়মন্ড খরচ)</small></label><input type="range" id="pRange" min="0" max="' + maxP + '" value="' + maxP + '">' : '<p class="help">' + bn(c.perPct || 10) + ' ডায়মন্ডে ১% ছাড় পাওয়া যায়। ডায়মন্ড জমলে এখানে ছাড় নিতে পারবে।</p><input type="range" id="pRange" min="0" max="0" value="0" hidden>') + '</div>' +
        '<div class="psum" id="pSum"></div>' +
        '<input class="input" id="oName" placeholder="তোমার নাম" value="' + esc(a.n || '') + '"><input class="input" id="oPhone" type="tel" placeholder="মোবাইল নম্বর" value="' + esc(a.p || '') + '"><textarea class="input" id="oAddr" rows="2" placeholder="পুরো ঠিকানা">' + esc(a.a || '') + '</textarea>' +
        '<button class="btn gbig" type="button" data-order="' + it.id + '">💬 হোয়াটসঅ্যাপে অর্ডার পাঠাও</button><p class="help">দাম ও ছাড় দোকান নিশ্চিত করে জানাবে। টাকা দেবে বিকাশে বা হাতে পেয়ে।</p></div></div>';
    }
    function figures() {
      var it = item(open), c = C(), r = document.getElementById('pRange'), pct = r ? +r.value : 0;
      var disc = Math.round(it.p * pct / 100), sub = it.p - disc, fr = freeBy(sub), del = fr ? 0 : (c.delivery || 0);
      return { it: it, pct: pct, cost: pct * (c.perPct || 10), disc: disc, sub: sub, fr: fr, del: del, total: sub + del };
    }
    function calc() {
      if (!open || !document.getElementById('pSum')) return;
      var f = figures();
      var e = document.getElementById('pPct'); if (e) e.textContent = bn(f.pct);
      e = document.getElementById('pCost'); if (e) e.textContent = bn(f.cost);
      document.getElementById('pSum').innerHTML = '<div><span>দাম</span><b>' + money(f.it.p) + '</b></div>' + (f.disc ? '<div class="g"><span>ডায়মন্ড ছাড়</span><b>−' + money(f.disc) + '</b></div>' : '') +
        '<div><span>ডেলিভারি</span><b>' + (f.fr ? 'ফ্রি' : money(f.del)) + '</b></div>' + (f.fr ? '<small>' + esc(f.fr) + '</small>' : '') + '<div class="tt"><span>মোট</span><b>' + money(f.total) + '</b></div>';
    }
    function saveWish(ids) { docs['wl_' + me] = { id: 'wl_' + me, ids: ids }; var p = S.set('games', 'wl_' + me, { ids: ids }); if (p && p.catch) p.catch(ctx.fail); }
    function order() {
      var f = figures(), n = document.getElementById('oName').value.trim(), ph = document.getElementById('oPhone').value.trim(), ad = document.getElementById('oAddr').value.trim();
      if (!n || !ph || !ad) { ctx.toast('নাম, নম্বর আর ঠিকানা লিখে দাও'); return; }
      if (f.cost > 0 && !ctx.sur.spend(f.cost, 'অর্ডারে ছাড়: ' + f.it.n, f.fr.indexOf('🔥') >= 0 ? mkey() : null)) { ctx.toast('ডায়মন্ড কম'); return; }
      if (f.cost === 0 && f.fr.indexOf('🔥') >= 0) ctx.sur.spend(0, '', mkey());
      AG.store.set('ag-addr', JSON.stringify({ n: n, p: ph, a: ad }));
      var code = String(Math.floor(1000 + Math.random() * 9000));
      var msg = 'অর্ডার #' + bn(code) + '\nপণ্য: ' + f.it.n + '\nদাম: ' + money(f.it.p) + '\nডায়মন্ড ছাড়: ' + money(f.disc) + ' (' + bn(f.cost) + ' ডায়মন্ড, ' + bn(f.pct) + '%)\nডেলিভারি: ' + (f.fr ? 'ফ্রি (' + f.fr.replace('ফ্রি: ', '') + ')' : money(f.del)) + '\nমোট: ' + money(f.total) + '\n\nনাম: ' + n + '\nমোবাইল: ' + ph + '\nঠিকানা: ' + ad;
      var url = 'https://wa.me/' + (C().wa || '') + '?text=' + encodeURIComponent(msg);
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
      open = null; render(); ctx.toast('অর্ডারের বার্তা তৈরি, হোয়াটসঅ্যাপে পাঠিয়ে দাও');
    }
    root.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-order]'))) { order(); return; }
      if (e.target.closest('[data-close]') || e.target.id === 'shSheet') { open = null; render(); return; }
      if ((t = e.target.closest('[data-cat]'))) { cat = t.dataset.cat; render(); return; }
      if ((t = e.target.closest('[data-wish]'))) { e.stopPropagation(); var ids = wl(me).slice(), i = ids.indexOf(t.dataset.wish); if (i >= 0) ids.splice(i, 1); else { ids.push(t.dataset.wish); ctx.toast('উইশলিস্টে রাখা হলো'); } saveWish(ids); render(); return; }
      if ((t = e.target.closest('[data-open]'))) { open = t.dataset.open; render(); }
    });
    root.addEventListener('input', function (e) { if (e.target.id === 'pRange') calc(); });
    return {
      render: render,
      onData: function (l) { l.forEach(function (x) { if (/^wl_/.test(x.id)) docs[x.id] = x; }); },
      reset: function () { open = null; }
    };
  };
})(window.AG);
