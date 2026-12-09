/* শেষ-থেকে-শেষ এনক্রিপশন: দুজনের "গোপন পাসফ্রেজ" থেকে চাবি বানানো হয়। চাবি আর পাসফ্রেজ কখনো সার্ভারে যায় না।
   সার্ভারে (Firebase) শুধু এনক্রিপ্ট-করা লেখা থাকে, তাই আমরাও পড়তে পারি না। */
(function (AG) {
  'use strict';
  var C = window.crypto && window.crypto.subtle;
  var CLEAR = { at: 1, uid: 1, id: 1 };            // এই ঘরগুলো খোলা থাকে (সাজানো/ফিল্টারের জন্য)
  var ENC_COLS = ['messages', 'sealed', 'hints', 'plans', 'wishes', 'myIdeas', 'ideaState', 'profiles'];
  var COUPLE_FIELDS = ['since', 'nextTitle', 'nextDate'];
  function b64(buf) { var s = '', u = new Uint8Array(buf); for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
  function unb64(x) { var b = atob(x), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  var enc = new TextEncoder(), dec = new TextDecoder();

  function derive(pass, cid) {
    return C.importKey('raw', enc.encode(String(pass).normalize('NFKC')), 'PBKDF2', false, ['deriveKey']).then(function (m) {
      return C.deriveKey({ name: 'PBKDF2', salt: enc.encode('ag1|' + cid), iterations: 250000, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
    });
  }
  function seal(key, v) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return C.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(JSON.stringify(v))).then(function (ct) {
      var o = new Uint8Array(12 + ct.byteLength); o.set(iv, 0); o.set(new Uint8Array(ct), 12); return 'e1:' + b64(o);
    });
  }
  function open(key, s) {
    var u = unb64(s.slice(3));
    return C.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, key, u.subarray(12)).then(function (pt) { return JSON.parse(dec.decode(pt)); });
  }
  var isE = function (v) { return typeof v === 'string' && v.slice(0, 3) === 'e1:'; };

  /* একটা নথির সব (খোলা নয় এমন) ঘর এনক্রিপ্ট */
  function encObj(key, data, only) {
    var ks = Object.keys(data).filter(function (k) { return !CLEAR[k] && !isE(data[k]) && (!only || only.indexOf(k) > -1); });
    var out = Object.assign({}, data);
    return Promise.all(ks.map(function (k) { return seal(key, data[k]).then(function (e) { out[k] = e; }); })).then(function () { return out; });
  }
  function decObj(key, data) {
    var out = Object.assign({}, data);
    return Promise.all(Object.keys(data).map(function (k) {
      if (!isE(data[k])) return null;
      return open(key, data[k]).then(function (v) { out[k] = v; }, function () { out[k] = null; out._locked = true; });
    })).then(function () { return out; });
  }
  function makeCheck(key) { return seal(key, 'ag-ok'); }
  function verify(key, chk) { return open(key, chk).then(function (v) { return v === 'ag-ok'; }, function () { return false; }); }

  AG.Vault = {
    supported: !!C, ENC_COLS: ENC_COLS, COUPLE_FIELDS: COUPLE_FIELDS, isEnc: isE,
    derive: derive, encObj: encObj, decObj: decObj, makeCheck: makeCheck, verify: verify,
    exportKey: function (k) { return C.exportKey('raw', k).then(b64); },
    importKey: function (s) { return C.importKey('raw', unb64(s), 'AES-GCM', true, ['encrypt', 'decrypt']); },
    needs: function (col) { return ENC_COLS.indexOf(col) > -1; }
  };
})(window.AG = window.AG || {});
