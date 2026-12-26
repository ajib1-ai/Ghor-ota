/* রোজকার সারপ্রাইজ, সপ্তাহের বিশেষ সারপ্রাইজ ও ডায়মন্ড (💎)।
   অবস্থা games সংগ্রহে: sp_<তারিখ> (রোজ), sw_<সপ্তাহ> (সপ্তাহ), dm_<uid> (প্রত্যেকের নিজের ডায়মন্ড, শুধু সে-ই লেখে)। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var esc = AG.esc, bn = AG.bn, D = AG.SurData;
  var DAY_CAP = 40, GAME_CAP = 12;
  var FB = { love: ['😍', 'দারুণ লেগেছে', 1], good: ['🙂', 'ভালো লেগেছে', 0.8], meh: ['😐', 'তেমন না', 0.4] };
  var PAY = { d: 5, w: 25 };

  function gem(size) {
    return '<svg class="gem" width="' + size + '" height="' + size + '" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="gmA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9f3ff"/><stop offset=".5" stop-color="#5fb4ff"/><stop offset="1" stop-color="#a45cff"/></linearGradient></defs>' +
      '<path d="M9 4h14l7 8-14 17L2 12z" fill="url(#gmA)" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M2 12h28M9 4l7 8 7-8M16 12v17M9 4l-3 8M23 4l3 8" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1"/><path d="M10 6.5l-3 4.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".9"/></svg>';
  }
  AG.gemSvg = gem;

  AG.createSurprise = function (ctx) {
    var S = ctx.S, me = ctx.me, root = ctx.root, docs = {}, botDone = {}, paying = {}, lastKey = '';
    var pid = function () { return ctx.partnerId(); };
    var pname = function () { return ctx.partnerName(); };
    function seed() { var s = String(ctx.cid() || 'x'), h = 7, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
    function dayNum(str) { var p = str.split('-'); return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
    function dateOf(n) { var d = new Date(n * 86400000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
    function mem() { return (ctx.members() || []).slice().sort(); }
    function giverOf(k, n) { var m = mem(); if (m.length < 2) return me; return k === 'd' ? m[n % 2] : m[(n + 1) % 2]; }

    function LST(k) { var base = k === 'd' ? D.daily : D.weekly, I = D.islamic; return (AG.isl && AG.isl() && I) ? base.concat(k === 'd' ? I.daily : I.weekly) : base; }
    function planFor(k, dateStr) {
      var n = dayNum(dateStr || AG.todayStr()), wk = Math.floor((n + 3) / 7), key = k === 'd' ? n : wk;
      var id = (k === 'd' ? 'sp_' + dateOf(n) : 'sw_' + wk);
      var st = docs[id] || {}, list = LST(k);
      var idx = st.i !== undefined ? st.i % list.length : (key + seed()) % list.length;
      var giver = st.giver || giverOf(k, k === 'd' ? n : wk);
      var weekEnd = (wk + 1) * 7 - 3 - 1; // রবিবার
      return { k: k, id: id, st: st, idea: list[idx], idx: idx, giver: giver, left: k === 'w' ? weekEnd - n : 0, n: n };
    }

    /* ---------- ডায়মন্ড ---------- */
    function wallet(u) { var w = docs['dm_' + u]; return w || { t: 0, dd: '', dg: 0, gg: 0, ev: [], gk: [], own: [] }; }
    function owns(id) { return (wallet(me).own || []).indexOf(id) >= 0; }
    function earn(n, why, key, isGame) {
      var w = JSON.parse(JSON.stringify(wallet(me))), today = AG.todayStr();
      if (w.dd !== today) { w.dd = today; w.dg = 0; w.gg = 0; }
      if (key && (w.gk || []).indexOf(key) >= 0) return 0;
      var left = DAY_CAP - w.dg - w.gg; if (isGame) left = Math.min(left, GAME_CAP - w.gg);
      var add = Math.max(0, Math.min(n, left));
      if (add <= 0) { if (key) { w.gk = (w.gk || []).concat([key]).slice(-30); persist(w); } ctx.toast('আজকের ডায়মন্ডের সীমা শেষ, কাল আবার'); return 0; }
      w.t = (w.t || 0) + add; if (isGame) w.gg += add; else w.dg += add;
      w.ev = [(today + '|' + why + '|' + add)].concat(w.ev || []).slice(0, 14);
      if (key) w.gk = (w.gk || []).concat([key]).slice(-30);
      persist(w);
      ctx.toast('+' + bn(add) + ' 💎 ' + why);
      try { AG.burst(['💎', '✨']); } catch (e) {}
      return add;
    }
    function persist(w) { docs['dm_' + me] = Object.assign({ id: 'dm_' + me }, w); var p = S.set('games', 'dm_' + me, w); if (p && p.catch) p.catch(ctx.fail); }

    /* ---------- লেখা ---------- */
    function put(id, patch) {
      var old = docs[id], full = Object.assign({}, old || {}, patch);
      docs[id] = Object.assign({ id: id }, full);
      var p = old ? S.update('games', id, patch) : S.set('games', id, full);
      if (p && p.catch) p.catch(ctx.fail);
    }

    function streak() {
      var n = dayNum(AG.todayStr()), c = 0, i, d = docs['sp_' + dateOf(n)];
      if (!(d && d.done && d.fb)) n -= 1;
      for (i = 0; i < 90; i++, n--) { var x = docs['sp_' + dateOf(n)]; if (x && x.done && x.fb) c++; else break; }
      return c;
    }

    /* ---------- পর্দা ---------- */
    function brief(t) { return t; }
    function twistOf(p) { var T = (D.twists || []).concat((AG.isl && AG.isl() && D.islamic) ? D.islamic.twists : []); return T.length ? T[(p.idx * 3 + p.n) % T.length] : ''; }
    function opened(id) { try { return AG.store.get('ag-op-' + id, '') === '1'; } catch (e) { return false; } }
    function card(p) {
      var st = p.st, isG = p.giver === me, k = p.k, weekly = k === 'w', idea = p.idea, tw = twistOf(p);
      var title = weekly ? '🌟 সপ্তাহের বিশেষ' : (isG ? '🎁 আজ তোমার পালা' : '🎁 আজ ' + esc(pname()) + '-র পালা');
      var pay = '<span class="sp-pay">' + gem(15) + '+' + bn(PAY[k]) + '</span>';
      var body = '';
      if (!pid()) body = '<p class="sp-line">সঙ্গী যোগ দিলে শুরু হবে।</p>';
      else if (isG) {
        body = '<div class="sp-idea"><span class="sp-em">' + idea[0] + '</span><b>' + esc(idea[1]) + '</b><p>' + esc(brief(idea[2])) + '</p></div>';
        if (!st.done) body += '<button class="btn gbig" type="button" data-sp="done" data-k="' + k + '">✅ করে ফেলেছি</button>' + (st.rer ? '' : '<button class="sp-link" type="button" data-sp="reroll" data-k="' + k + '">🔄 অন্যটা</button>');
        else if (!st.fb) body += '<div class="sp-wait">⏳ ' + esc(pname()) + '-র মতামতের অপেক্ষা…</div>' + (tw ? '<div class="sp-tw">🍬 ' + esc(tw) + '</div>' : '');
        else { var f = FB[st.fb], got = Math.round(PAY[k] * f[2]); body += '<div class="sp-res">' + f[0] + ' "' + f[1] + '"<b>' + gem(16) + ' +' + bn(got) + '</b></div>'; }
      } else if (!st.done) {
        body = '<div class="sp-mys"><span class="sp-em">🤫</span><b>তোমার জন্য চমক আসছে…</b></div>';
      } else if (!st.fb && !opened(p.id)) {
        body = '<button class="sp-gift" type="button" data-sp="open" data-k="' + k + '"><span>🎁</span><b>' + esc(pname()) + ' তোমার জন্য কিছু রেখেছে</b><small>খুলে দেখো</small></button>';
      } else {
        body = '<div class="sp-idea"><span class="sp-em">' + idea[0] + '</span><b>' + esc(idea[1]) + '</b>' + (st.note ? '<p class="sp-q">"' + esc(st.note) + '"</p>' : '') + '</div>';
        if (!st.fb) body += (tw ? '<div class="sp-tw">🍬 ' + esc(tw) + '</div>' : '') + '<div class="sp-fb">' + ['love', 'good', 'meh'].map(function (x) { return '<button type="button" data-sp="fb" data-k="' + k + '" data-v="' + x + '"><b>' + FB[x][0] + '</b><small>' + FB[x][1] + '</small></button>'; }).join('') + '</div>';
        else body += '<div class="sp-res">' + FB[st.fb][0] + ' তুমি জানিয়েছ: "' + FB[st.fb][1] + '"</div>';
      }
      var inner = '<div class="sp-top"><span class="sp-tag">' + title + '</span>' + pay + '</div>' + body;
      if (weekly) {
        var open = !isG && st.done && !st.fb;
        return '<details class="spc wk"' + (open ? ' open' : '') + '><summary><span>' + (pid() ? idea[0] : '🌟') + '</span><b>সপ্তাহের বিশেষ' + (isG ? ' · তোমার পালা' : '') + '</b><i>' + gem(14) + bn(PAY[k]) + '</i></summary><div class="spw">' + inner + '</div></details>';
      }
      return '<div class="spc dy">' + inner + '</div>';
    }
    function history() {
      var n = dayNum(AG.todayStr()), rows = [], i;
      for (i = 0; i < 10; i++) {
        var d = docs['sp_' + dateOf(n - i)]; if (!d || !d.done) continue;
        var DL = LST('d'), idea = DL[d.i !== undefined ? d.i % DL.length : ((n - i) + seed()) % DL.length];
        rows.push('<div class="sp-row"><span>' + idea[0] + '</span><div><b>' + esc(idea[1]) + '</b><small>' + esc(AG.fmtDate(dateOf(n - i))) + ' · ' + (d.giver === me ? 'তুমি করেছ' : esc(pname()) + ' করেছে') + '</small></div><i>' + (d.fb ? FB[d.fb][0] : '⏳') + '</i></div>');
      }
      return rows.length ? '<details class="sp-hist"><summary>আগের সারপ্রাইজ</summary>' + rows.join('') + '</details>' : '';
    }
    function render() {
      var f = document.activeElement; if (f && root.contains(f) && /INPUT|TEXTAREA/.test(f.tagName)) return;
      var w = wallet(me), pw = wallet(pid() || 'x'), today = AG.todayStr(), got = (w.dd === today ? (w.dg + w.gg) : 0), s = streak();
      var h = '<div class="dm-bar"><span class="dm-chip">' + gem(18) + '<b>' + bn(w.t || 0) + '</b></span><span class="dm-chip">🔥 <b>' + bn(s) + '</b></span></div>';
      h += card(planFor('d')) + card(planFor('w'));
      h += '<div class="sp-nav"><button type="button" data-t="shop">🎨 সাজ</button><button type="button" data-t="list">💡 আইডিয়া</button><button type="button" data-t="seal">💌 সময়-তালা</button></div>';
      if (h !== lastKey) { root.innerHTML = h; lastKey = h; }
    }
    var shopKey = '';
    function renderShop() {
      var sr = ctx.shop; if (!sr) return;
      var w = wallet(me), items = ctx.items();
      var h = '<button class="chip sp-back" type="button" data-t="today">← আজকের সারপ্রাইজ</button><div class="dm-hero sm"><div class="dm-big">' + gem(40) + '<div><small>আমার ডায়মন্ড</small><b>' + bn(w.t || 0) + '</b></div></div></div><p class="help sp-shopnote">ডায়মন্ড দিয়ে নতুন ওয়ালপেপার খুলে নাও। একবার কিনলে সারাজীবন তোমার।</p><div class="shopgrid">';
      h += items.map(function (it) {
        var has = owns(it.id), can = (w.t || 0) >= it.p;
        return '<div class="shi"><i style="background:' + (/^(grishmo|borsha|shorot|hemonto|shit|boshonto)$/.test(it.id) && AG.seasonArt ? 'center top / cover no-repeat ' + AG.seasonArt(it.id).replace(/"/g, "'") : it.css) + ';background-size:' + (it.size || 'cover') + '"></i><b>' + esc(it.n) + '</b>' +
          (has ? '<button class="chip" type="button" data-shop="use" data-id="' + it.id + '">✔ লাগাও</button>' : '<button class="btn' + (can ? '' : ' ghost') + '" type="button" data-shop="buy" data-id="' + it.id + '">' + gem(15) + ' ' + bn(it.p) + (can ? ' কিনো' : '') + '</button>') + '</div>';
      }).join('') + '</div>';
      var key = h + (document.documentElement.getAttribute('data-theme') || '');
      if (key !== shopKey) { sr.innerHTML = h; shopKey = key; }
    }
    function buy(id, done) {
      var it = ctx.items().filter(function (x) { return x.id === id; })[0]; if (!it || owns(id)) return;
      var w = JSON.parse(JSON.stringify(wallet(me)));
      if ((w.t || 0) < it.p) { ctx.toast('আরও ' + bn(it.p - (w.t || 0)) + ' 💎 লাগবে। সারপ্রাইজ আর খেলায় ডায়মন্ড জমাও'); return; }
      AG.ask('"' + it.n + '" কিনতে ' + bn(it.p) + ' 💎 খরচ হবে। কিনবে?', function () {
        w = JSON.parse(JSON.stringify(wallet(me)));
        if ((w.t || 0) < it.p) return;
        w.t -= it.p; w.own = (w.own || []).concat([id]); w.ev = [AG.todayStr() + '|' + it.n + ' কিনেছ|-' + it.p].concat(w.ev || []).slice(0, 14);
        persist(w); shopKey = ''; lastKey = ''; renderShop(); ctx.toast('কেনা হয়েছে'); try { AG.burst(['💎', '🎉']); } catch (x) {}
        ctx.onUse(id); if (done) done();
      });
    }
    if (ctx.shop) ctx.shop.addEventListener('click', function (e) {
      var b = e.target.closest('[data-shop]'); if (!b) return;
      var id = b.dataset.id;
      if (b.dataset.shop === 'use') { if (owns(id)) ctx.onUse(id); return; }
      buy(id);
    });

    /* ---------- ক্লিক ---------- */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sp]'); if (!b) return;
      var act = b.dataset.sp, k = b.dataset.k, p = planFor(k), st = p.st;
      if (act === 'done' && p.giver === me && !st.done) {
        var ta = document.getElementById('spNote_' + k), note = ta ? ta.value.trim() : '';
        put(p.id, { k: k, i: p.idx, giver: me, done: true, doneAt: Date.now(), note: note });
        lastKey = ''; render(); ctx.toast('সঙ্গীকে জানানো হলো'); try { AG.burst(['🎁', '💗']); } catch (x) {}
        if (ctx.demo) setTimeout(function () { put(p.id, { fb: 'love', fbAt: Date.now() }); lastKey = ''; render(); }, 3000);
      } else if (act === 'open') {
        try { AG.store.set('ag-op-' + p.id, '1'); } catch (x) {}
        lastKey = ''; render(); try { AG.fx && AG.fx('gift'); AG.burst(['🎁', '✨', '💗']); } catch (x) {}
      } else if (act === 'reroll' && p.giver === me && !st.done && !st.rer) {
        var list = LST(k);
        put(p.id, { k: k, i: (p.idx + 7) % list.length, giver: p.giver, rer: 1 }); lastKey = ''; render();
      } else if (act === 'fb' && p.giver !== me && st.done && !st.fb) {
        put(p.id, { fb: b.dataset.v, fbAt: Date.now() });
        earn(1, 'মতামত দিয়েছ', 'fb:' + p.id, false);
        lastKey = ''; render(); processPay();
      }
    });

    function processPay() {
      ['d', 'w'].forEach(function (k) {
        var n = dayNum(AG.todayStr());
        for (var back = 0; back < (k === 'd' ? 3 : 14); back += (k === 'd' ? 1 : 7)) {
          var p = planFor(k, dateOf(n - back)), st = p.st;
          if (st.fb && st.giver === me && !st.rewarded && !paying[p.id]) {
            paying[p.id] = 1;
            earn(Math.round(PAY[k] * FB[st.fb][2]), k === 'd' ? 'সারপ্রাইজ' : 'বিশেষ সারপ্রাইজ', 'pay:' + p.id, false);
            put(p.id, { rewarded: true });
          }
        }
      });
    }
    function demoBot() {
      if (!ctx.demo || !pid()) return;
      var p = planFor('d'), st = p.st;
      if (p.giver !== me && !st.done && !botDone[p.id]) {
        botDone[p.id] = 1;
        setTimeout(function () { var cur = docs[p.id] || {}; if (cur.done) return; var u = pid(); docs[p.id] = Object.assign({ id: p.id }, cur, { k: 'd', i: p.idx, giver: u, done: true, doneAt: Date.now(), note: 'তোমার জন্য ছোট একটা চমক, ভালোবাসি 💗' }); S.set('games', p.id, docs[p.id]); lastKey = ''; render(); }, 4000);
      }
    }

    return {
      onData: function (list) { list.forEach(function (x) { if (/^(sp_|sw_|dm_)/.test(x.id)) docs[x.id] = x; }); processPay(); demoBot(); },
      render: render, renderShop: renderShop, owns: owns, buy: buy,
      total: function () { return wallet(me).t || 0; },
      snapshot: function () { return JSON.parse(JSON.stringify(wallet(me))); },
      restore: function (w) { if (w && typeof w.t === 'number') persist(w); },
      streak: streak,
      freeUsed: function () { return wallet(me).fdm || ''; },
      spend: function (n, why, fdMonth) {
        var w = JSON.parse(JSON.stringify(wallet(me)));
        if (n > (w.t || 0)) return false;
        if (n > 0) { w.t -= n; w.ev = [AG.todayStr() + '|' + why + '|-' + n].concat(w.ev || []).slice(0, 14); }
        if (fdMonth) w.fdm = fdMonth;
        persist(w); lastKey = ''; shopKey = ''; return true;
      },
      grant: function (n) {
        var w = JSON.parse(JSON.stringify(wallet(me)));
        if ((w.t || 0) >= Math.min(n, 1000)) return;
        w.t = n; w.ev = [AG.todayStr() + '|নিজের জন্য উপহার|' + n].concat(w.ev || []).slice(0, 14);
        persist(w); lastKey = ''; shopKey = ''; ctx.toast('+' + bn(n) + ' 💎 পেয়েছ');
      },
      welcome: function () { if (AG.store.get('ag-welcome', '')) return; AG.store.set('ag-welcome', '1'); earn(10, 'স্বাগত উপহার', 'welcome', false); },
      bonus: function (n, why, key) { return earn(n, why, key, false); },
      gameReward: function (kind, key) { return earn(kind === 'win' ? 3 : 1, kind === 'win' ? 'খেলায় জিতেছ' : 'খেলা ড্র', key, true); },
      pending: function () {
        if (!pid()) return false;
        var p = planFor('d'), st = p.st, q = planFor('w');
        return (p.giver === me && !st.done) || (p.giver !== me && st.done && !st.fb) || (q.giver !== me && q.st.done && !q.st.fb);
      },
      dayNum: dayNum
    };
  };
})(window.AG);
