/* নোটিফিকেশন: অ্যাপ বন্ধ থাকলেও সঙ্গীর ফোনে টুং করে জানায়। বিনামূল্যের ntfy সেবা ব্যবহার করে।
   বার্তায় কিছুই লেখা থাকে না, শুধু "নতুন কিছু এসেছে"। তাই অন্য কেউ বিষয়বস্তু দেখতে পায় না। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var SERVER = 'https://ntfy.sh/';
  var GAP = 20000;

  AG.createNotify = function (ctx) {
    var S = ctx.S, cache = {}, lastAt = {};
    function enabled() { return AG.store.get('ag-push', 'on') !== 'off'; }
    function topicFor(uid) {
      if (cache[uid]) return Promise.resolve(cache[uid]);
      var raw = 'ag-push:' + S.cid + ':' + uid;
      var done = function (hex) { cache[uid] = 'ag' + hex.slice(0, 30); return cache[uid]; };
      try {
        return crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)).then(function (b) {
          return done(Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''));
        });
      } catch (e) { return Promise.resolve(done(btoa(raw).replace(/[^a-z0-9]/gi, '').toLowerCase().padEnd(30, 'x'))); }
    }
    function post(topic, urgent, kind) {
      return fetch(SERVER, { method: 'POST', body: JSON.stringify({ topic: topic, title: '💗', message: kind === 'inv' ? 'তোমাকে খেলতে ডাকছে 🎮' : urgent ? 'কল আসছে 📞' : 'নতুন কিছু এসেছে', priority: urgent || kind === 'inv' ? 5 : 3 }) }).then(function (r) { return r.ok; }, function () { return false; });
    }
    var cfg = window.AG_PUSH || {}, one = !!(cfg.appId && (cfg.restKey || cfg.proxy) && !/^PASTE/.test(cfg.appId));
    var OS = function () { return window.plugins && window.plugins.OneSignal; };
    function postProxy(uid, urgent) {
      var tk = AG.idToken ? AG.idToken() : Promise.resolve(null);
      return tk.then(function (t) {
        if (!t) return false;
        return fetch(cfg.proxy, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: t, to: uid, urgent: !!urgent }) }).then(function (r) { return r.ok; }, function () { return false; });
      }, function () { return false; });
    }
    function postOS(uid, urgent, kind) {
      if (!cfg.restKey && cfg.proxy) return postProxy(uid, urgent);
      var body = { app_id: cfg.appId, target_channel: 'push', include_aliases: { external_id: [uid] }, headings: { en: '💗' }, contents: { en: kind === 'inv' ? 'তোমাকে খেলতে ডাকছে 🎮' : urgent ? 'কল আসছে 📞' : 'নতুন কিছু এসেছে' }, priority: urgent || kind === 'inv' ? 10 : 5, ttl: urgent ? 60 : kind === 'inv' ? 300 : 86400, data: { k: urgent ? 'call' : kind === 'inv' ? 'inv' : 'm' } };
      var url = 'https://api.onesignal.com/notifications', hd = { 'Content-Type': 'application/json', 'Authorization': 'Key ' + cfg.restKey };
      var http = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
      if (http && http.post) return http.post({ url: url, headers: hd, data: body }).then(function (r) { return r.status >= 200 && r.status < 300; }, function () { return false; });
      return fetch(url, { method: 'POST', headers: hd, body: JSON.stringify(body) }).then(function (r) { return r.ok; }, function () { return false; });
    }
    return {
      enabled: enabled,
      provider: function () { return one ? 'os' : 'ntfy'; },
      hasDevice: function () { return !!OS(); },
      init: function () {
        if (S.demo || !one || !OS()) return;
        try { OS().initialize(cfg.appId); OS().login(S.me); if (enabled()) OS().Notifications.requestPermission(true); } catch (e) {}
      },
      logout: function () { try { if (OS()) OS().logout(); } catch (e) {} },
      myTopic: function () { return topicFor(S.me); },
      /* kind: 'm' সাধারণ, 'call' জরুরি */
      send: function (kind) {
        if (S.demo || !enabled()) return;
        var pid = ctx.partnerId(); if (!pid) return;
        var now = Date.now(), urgent = kind === 'call';
        if (!urgent) {
          if (kind !== 'inv' && now - (lastAt[kind] || 0) < GAP) return;
          var pr = ctx.profiles()[pid]; if (pr && pr.seen && now - pr.seen < 100000) return;
        }
        lastAt[kind] = now;
        if (one) postOS(pid, urgent, kind); else topicFor(pid).then(function (t) { return post(t, urgent, kind); });
      },
      test: function () { if (one) return postOS(S.me, false); return topicFor(S.me).then(function (t) { return post(t, false); }); }
    };
  };
})(window.AG);
