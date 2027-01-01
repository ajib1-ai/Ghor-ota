/* নমুনা ব্যাকএন্ড: শুধু প্রিভিউ পেজের জন্য। মেমরিতে চলে, একজন কাল্পনিক সঙ্গী উত্তর দেয়। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  AG.DemoBackend = {
    demo: true,
    boot: function (cb) {
      var me = 'me', pa = 'partner', now = Date.now(), DAY = 86400000;
      var cols = {}, subs = {}, couple = { members: [me, pa], since: new Date(now - 412 * DAY).toISOString().slice(0, 10), nextTitle: 'বিবাহবার্ষিকী', nextDate: new Date(now + 23 * DAY).toISOString().slice(0, 10) };
      var coupleSubs = [], seq = 0;
      var get = function (n) { return cols[n] || (cols[n] = {}); };
      function arr(n, o) {
        var a = Object.keys(get(n)).map(function (k) { var x = JSON.parse(JSON.stringify(get(n)[k])); x.id = k; return x; });
        if (o && o.orderBy) a.sort(function (x, y) { return (x[o.orderBy] > y[o.orderBy] ? 1 : -1) * (o.dir === 'desc' ? -1 : 1); });
        if (o && o.limit) a = a.slice(0, o.limit);
        if (o && o.reverse) a.reverse();
        return a;
      }
      function notify(n) { (subs[n] || []).forEach(function (s) { s.fn(arr(n, s.o)); }); }
      function put(n, id, d) { get(n)[id] = d; notify(n); }
      function add(n, d) { var id = 'd' + (++seq); put(n, id, d); return id; }

      get('profiles')[me] = { nick: 'তুমি', mood: '🥰 ভালোবাসায় ভরা', moodAt: now };
      get('profiles')[pa] = { nick: 'প্রিয়তমা', mood: '😊 খুশি', moodAt: now - 3600000 };
      [['love', pa, 'তুমি আমার শান্তির জায়গা।', 26], ['text', me, 'আজ অফিস থেকে একটু আগে ফিরব, কিছু আনব?', 25], ['text', pa, 'শুধু তুমি এসো, আর কিছু লাগবে না', 25], ['text', me, 'আচ্ছা, তাহলে চা আমি বানাব ☕', 24]].forEach(function (m, i) {
        add('messages', { uid: m[1], kind: m[0], text: m[2], at: now - m[3] * 3600000 * (i ? 0.2 : 1) + i * 1000 });
      });
      get('ideaState').s1 = { done: true }; get('ideaState').s7 = { done: true };

      ['fa1', 'fa3', 'po3', 'po6'].forEach(function (k) { get('wishes')[k + '_' + pa] = { idea: k, uid: pa, at: now }; });
      function bot(fn, ms) { setTimeout(fn, ms); }
      var REPLY = ['আমিও তোমাকে ভালোবাসি 💗', 'ইশ, কী মিষ্টি কথা! 🥰', 'তাড়াতাড়ি এসো, অপেক্ষায় আছি', 'তুমি না থাকলে কী যে হতো আমার', 'আজ রাতে একসাথে চা খাব, ঠিক আছে?'];

      var S = {
        demo: true, me: me, cid: 'DEMO2026', email: '',
        listen: function (n, fn, o) { var s = { fn: fn, o: o || {} }; (subs[n] = subs[n] || []).push(s); setTimeout(function () { fn(arr(n, s.o)); }, 0); return function () { subs[n] = (subs[n] || []).filter(function (x) { return x !== s; }); }; },
        coupleListen: function (fn) { coupleSubs.push(fn); setTimeout(function () { fn(JSON.parse(JSON.stringify(couple))); }, 0); return function () {}; },
        coupleUpdate: function (p) { Object.assign(couple, p); coupleSubs.forEach(function (f) { f(JSON.parse(JSON.stringify(couple))); }); return Promise.resolve(); },
        add: function (n, d) {
          var id = add(n, d);
          if (n === 'messages' && d.uid === me) {
            if (d.kind === 'gesture') bot(function () { add('messages', { uid: pa, kind: 'gesture', g: 'pulse', text: '', at: Date.now() }); }, 2600);
            else if (d.kind === 'text' || d.kind === 'voice') bot(function () { add('messages', { uid: pa, kind: 'text', text: AG.pick(REPLY), at: Date.now() }); }, 1800);
          }
          if (n === 'hints' && d.uid === me) bot(function () { get('hints')[id].response = 'yes'; notify('hints'); }, 2800);
          if (n === 'plans' && d.uid === me) bot(function () { get('plans')[id].status = 'accepted'; get('plans')[id].reply = 'আমিও অপেক্ষায় থাকব 💗'; notify('plans'); }, 3200);
          return Promise.resolve(id);
        },
        set: function (n, id, d) {
          put(n, id, d);
          if (n === 'games') {
            if (id === 'mind_a_me') bot(function () { put('games', 'mind_a_partner', { round: d.round, v: Math.random() < 0.5 ? d.v : (d.v + 1) % 4 }); }, 1300);
            else if (id === 'touch_me') bot(function () { put('games', 'touch_partner', { on: d.on ? Date.now() : 0 }); }, 500);
            else if (id === 'td' && d.to === pa && d.phase === 'choose') bot(function () { var k = Math.random() < 0.5 ? 'truth' : 'dare', L = AG.Intim[k]; put('games', 'td', { to: pa, phase: 'do', kind: k, card: AG.pick(L), round: d.round }); bot(function () { var c = get('games').td; put('games', 'td', Object.assign({}, c, { phase: 'done', ans: k === 'truth' ? 'সত্যি বলছি, তুমিই আমার সবচেয়ে প্রিয় 💗' : '', skipped: false })); }, 2200); }, 1500);
          }
          return Promise.resolve();
        },
        update: function (n, id, p) { if (get(n)[id]) { Object.assign(get(n)[id], p); notify(n); } return Promise.resolve(); },
        remove: function (n, id) { delete get(n)[id]; notify(n); return Promise.resolve(); },
        signOut: function () { return Promise.resolve(); },
        destroy: function () {}
      };
      /* সঙ্গীর পাঠানো একটা নমুনা ইঙ্গিত ও পরিকল্পনা */
      add('hints', { uid: pa, text: 'আজ রাতে ফোন দূরে রেখে শুধু আমরা দুজন থাকব, কেমন হয়?', at: now - 2 * 3600000, response: null });
      add('plans', { uid: pa, kind: 'night', title: 'নিরিবিলি সন্ধ্যা', when: new Date(now + 2 * DAY).toISOString().slice(0, 16), note: 'সুগন্ধি তেল আমি আনব', at: now - 5 * 3600000, status: 'proposed' });
      cb({ kind: 'ready', session: S });
    }
  };
})(window.AG);
