/* অবস্থা: দুজন কীভাবে অ্যাপ চালাচ্ছে।
   same = একই ফোনে (পালা করে ফোন হাতবদল)
   near = দুই ফোনে, কিন্তু কাছাকাছি (ছোঁয়া, জড়ানো, একসাথে করা যায় এমন কাজ)
   far  = দূরে, প্রবাসে (শুধু ফোনে করা যায় এমন কাজ: কল, ভয়েস, ছবি)
   বাছাইটা দুজনের ফোনেই একসাথে বদলায় (games/mode নথি), আর এই ফোনেও মনে থাকে। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var M = AG.Mode = {}, sw = [], S = null, me = '', shared = null, cbs = [], open = false;
  var INFO = {
    same: { ico: '📱', name: 'এক ফোনে', short: 'এক ফোনে', desc: 'দুজন একই ফোনে পালা করে খেলি। চাল দিয়ে ফোনটা সঙ্গীর হাতে দিই।' },
    near: { ico: '🏠', name: 'কাছাকাছি', short: 'কাছাকাছি', desc: 'দুজন দুই ফোনে, কিন্তু পাশাপাশি আছি। জড়ানো, ছোঁয়া, একসাথে কিছু করার কাজ থাকবে।' },
    far:  { ico: '🌍', name: 'দূরে', short: 'দূরে', desc: 'আমরা আলাদা জায়গায় (প্রবাস)। কল, ভয়েস মেসেজ, ছবির মতো দূর থেকে করা যায় এমন কাজ থাকবে।' }
  };
  function loc() { var v = AG.store.get('ag-mode', ''); return INFO[v] ? v : ''; }
  M.info = INFO;
  M.isSet = function () { return !!((shared && INFO[shared.v]) || loc()); };
  M.get = function () { return (shared && INFO[shared.v]) ? shared.v : (loc() || 'near'); };
  M.attach = function (store, uid) { S = store; me = uid; cbs.length = 0; sw.length = 0; };
  M.onChange = function (f) { cbs.push(f); };
  M.onSwitch = function (f) { sw.push(f); };
  function fire() { cbs.forEach(function (f) { try { f(M.get()); } catch (e) {} }); }
  M.onData = function (list) {
    var d = null; for (var i = 0; i < list.length; i++) if (list[i].id === 'mode') d = list[i];
    if (!d || !INFO[d.v]) return;
    var was = M.get(), had = M.isSet();
    shared = d; AG.store.set('ag-mode', d.v);
    if (!had || was !== d.v) fire();
  };
  M.set = function (v) {
    if (!INFO[v]) return;
    var was = M.get(); AG.store.set('ag-mode', v); shared = { id: 'mode', v: v, by: me, at: Date.now() }; open = false;
    try { if (S) { var p = S.set('games', 'mode', { v: v, by: me, at: Date.now() }); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
    if (was !== v) { AG.store.set('ag-gl', '{}'); sw.forEach(function (f) { try { f(v); } catch (e) {} }); }
    fire();
  };
  /* ছোট্ট সারি + ভাঁজ-খোলা বাছাই। কোন পাতায় আছি তা root-এ data-modebox দিয়ে ধরা হয়। */
  M.box = function () {
    var cur = M.get(), I = INFO[cur], set = M.isSet();
    var h = '<div class="modebox' + (set && !open ? '' : ' open') + '" data-modebox>';
    h += '<button type="button" class="modebar" data-modetoggle aria-expanded="' + (!set || open) + '"><span class="mdi">' + I.ico + '</span><span class="mdt"><small>' + (set ? 'আমাদের অবস্থা' : 'আগে বাছো, আমরা এখন কেমন আছি?') + '</small><b>' + I.name + '</b></span><span class="mdc">' + (set ? 'বদলাও' : '') + '</span></button>';
    if (!set || open) {
      h += '<div class="modeopts">' + ['same', 'near', 'far'].map(function (k) {
        return '<button type="button" class="mopt' + (set && k === cur ? ' on' : '') + '" data-setmode="' + k + '"><span class="mdi">' + INFO[k].ico + '</span><span><b>' + INFO[k].name + '</b><small>' + INFO[k].desc + '</small></span></button>';
      }).join('') + '<p class="help">যেকোনো সময় বদলাতে পারবে। এটা বদলালে সঙ্গীর ফোনেও বদলে যাবে। খেলা আর কাজগুলো সেই অনুযায়ী সাজবে।</p></div>';
    }
    return h + '</div>';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-setmode]');
    if (b) { e.preventDefault(); M.set(b.dataset.setmode); return; }
    if (e.target.closest && e.target.closest('[data-modetoggle]')) { open = !open; fire(); }
  });
})(window.AG);
