/* আসল সংযোগ: Firebase (Auth + Firestore)। লাইব্রেরি Google-এর CDN থেকে আসে, আলাদা বিল্ড লাগে না। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var V = '10.14.1', B = 'https://www.gstatic.com/firebasejs/' + V + '/';

  AG.FirebaseBackend = {
    demo: false,
    boot: async function (cb) {
      var cfg = window.AG_CONFIG || {};
      if (!cfg.apiKey || /^PASTE/.test(cfg.apiKey)) { cb({ kind: 'config' }); return; }
      var m;
      try {
        m = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
      } catch (e) { cb({ kind: 'offline' }); return; }
      var A = m[1], F = m[2];
      var app = m[0].initializeApp(cfg), auth = A.getAuth(app), db = F.getFirestore(app);
      window.AG = window.AG || {}; window.AG.idToken = function () { return auth.currentUser ? auth.currentUser.getIdToken() : Promise.resolve(null); };
      var session = null;

      var authApi = {
        signIn: function (mail, pass) { return A.signInWithEmailAndPassword(auth, mail, pass); },
        signUp: function (mail, pass) { return A.createUserWithEmailAndPassword(auth, mail, pass); },
        google: async function () {
          var GA = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.GoogleAuth;
          if (!GA) throw { code: 'auth/operation-not-supported-in-this-environment' };
          var r;
          try { var gid = window.AG_GOOGLE && AG_GOOGLE.clientId; if (gid && GA.initialize) await GA.initialize({ clientId: gid, scopes: ['profile', 'email'], grantOfflineAccess: true }); } catch (e) {}
          try { r = await GA.signIn(); } catch (e) {
            var gc = String((e && (e.code != null ? e.code : e.error)) || ''), gm = String((e && e.message) || e || '');
            if (/12501|cancel/i.test(gc + gm)) throw { code: 'auth/popup-closed-by-user' };
            throw { code: 'auth/google-plugin', detail: (gc ? gc + ' · ' : '') + gm };
          }
          var tk = r && r.authentication && r.authentication.idToken;
          if (!tk) throw { code: 'auth/google-plugin', detail: 'idToken পাওয়া যায়নি (OAuth ক্লায়েন্ট/SHA-1 দেখো)' };
          return A.signInWithCredential(auth, A.GoogleAuthProvider.credential(tk));
        }
      };

      A.onAuthStateChanged(auth, async function (u) {
        if (session) { try { session.destroy(); } catch (e) {} session = null; }
        if (!u) { cb({ kind: 'auth', api: authApi }); return; }
        try {
          var snap = await F.getDoc(F.doc(db, 'users', u.uid));
          var cid = snap.exists() ? snap.data().coupleId : null;
          if (!cid) { cb({ kind: 'pair', api: pairApi(u) }); return; }
          await proceed(u, cid);
        } catch (e) { cb({ kind: 'error' }); }
      });

      function pairApi(u) {
        var enter = async function (cid, nick) {
          if (nick) { try { await F.setDoc(F.doc(db, 'couples', cid, 'profiles', u.uid), { nick: nick }); } catch (e) {} }
          await F.setDoc(F.doc(db, 'users', u.uid), { coupleId: cid, email: u.email || '' });
          await proceed(u, cid);
        };
        return {
          signOut: function () { return A.signOut(auth); },
          create: async function (nick) {
            var AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
            for (var i = 0; i < 5; i++) {
              var code = '', r = new Uint8Array(8); crypto.getRandomValues(r);
              for (var k = 0; k < r.length; k++) code += AL[r[k] % AL.length];
              try { await F.setDoc(F.doc(db, 'couples', code), { members: [u.uid], createdAt: Date.now() }); await enter(code, nick); return; } catch (e) {}
            }
            throw new Error('create-failed');
          },
          join: async function (code, nick) {
            var s = await F.getDoc(F.doc(db, 'couples', code));
            if (!s.exists()) throw new Error('not-found');
            var members = s.data().members || [];
            if (members.indexOf(u.uid) === -1) {
              if (members.length >= 2) throw new Error('full');
              await F.updateDoc(F.doc(db, 'couples', code), { members: F.arrayUnion(u.uid) });
            }
            await enter(code, nick);
          }
        };
      }


      /* এনক্রিপশনের চাবি ঠিক আছে কি না দেখে তারপর অ্যাপ খোলা */
      async function proceed(u, cid) {
        var V = AG.Vault, cref = F.doc(db, 'couples', cid), lk = 'ag-vk-' + cid;
        if (!V || !V.supported) { cb({ kind: 'error' }); return; } // এনক্রিপশন না চললে খোলা-লেখায় কাজ চালানো হয় না
        var snap = await F.getDoc(cref), chk = snap.exists() ? snap.data().kcheck : null, key = null;
        var L = window.AG_LICENSE || {};
        if (L.required && L.url && !(snap.exists() && snap.data().licensed === true)) {
          cb({ kind: 'license', api: {
            signOut: function () { return A.signOut(auth); },
            submit: async function (code) {
              var r = await fetch(L.url.replace(/\/$/, '') + '/activate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: await u.getIdToken(), cid: cid, code: code }) });
              if (!r.ok) throw new Error(r.status === 404 ? 'invalid' : r.status === 409 ? 'used' : r.status === 429 ? 'slow' : 'fail');
              await proceed(u, cid);
            }
          } });
          return;
        }
        try { var saved = localStorage.getItem(lk); if (saved) key = await V.importKey(saved); } catch (e) {}
        if (key && chk && await V.verify(key, chk)) { session = makeSession(u, cid, key); cb({ kind: 'ready', session: session }); return; }
        var ask = function (mode) {
          cb({ kind: 'vault', mode: mode, api: {
            signOut: function () { return A.signOut(auth); },
            submit: async function (pass, reset) {
              var k2 = await V.derive(pass, cid), cur = (await F.getDoc(cref)).data() || {};
              if (mode === 'unlock' && !reset) { if (!(await V.verify(k2, cur.kcheck))) throw new Error('wrong'); }
              else { await F.updateDoc(cref, { kcheck: await V.makeCheck(k2) }); }
              try { localStorage.setItem(lk, await V.exportKey(k2)); } catch (e) {}
              session = makeSession(u, cid, k2); cb({ kind: 'ready', session: session });
            }
          } });
        };
        ask(chk ? 'unlock' : 'new');
      }

      function makeSession(u, cid, key) {
        var col = function (n) { return F.collection(db, 'couples', cid, n); };
        var cref = F.doc(db, 'couples', cid);
        var callsCol = col('calls');
        var subs = [];
        var keep = function (u2) { subs.push(u2); return u2; };
        var V = AG.Vault, E = !!key;
        var encD = function (name, d, only) { return E && V.needs(name) ? V.encObj(key, d, only) : Promise.resolve(d); };
        var decD = function (name, d) { return E && V.needs(name) ? V.decObj(key, d) : Promise.resolve(d); };
        var seq = {};
        var S = {
          demo: false, e2ee: E, me: u.uid, cid: cid, email: u.email || '',
          listen: function (name, fn, o) {
            o = o || {};
            var q = col(name);
            if (o.orderBy) { var parts = [F.orderBy(o.orderBy, o.dir || 'asc')]; if (o.limit) parts.push(F.limit(o.limit)); q = F.query.apply(null, [q].concat(parts)); }
            return keep(F.onSnapshot(q, function (s) {
              var n = seq[name] = (seq[name] || 0) + 1;
              Promise.all(s.docs.map(function (d) { var x = d.data(); return decD(name, x).then(function (y) { y.id = d.id; return y; }); })).then(function (arr) {
                if (n !== seq[name]) return;
                if (o.reverse) arr.reverse();
                fn(arr);
              });
            }, function () { AG.toast('ডেটা আনা যাচ্ছে না। ইন্টারনেট দেখো'); }));
          },
          coupleListen: function (fn) { return keep(F.onSnapshot(cref, function (s) { var d = s.data() || {}; (E ? V.decObj(key, d) : Promise.resolve(d)).then(fn); }, function () {})); },
          coupleUpdate: function (patch) { return (E ? V.encObj(key, patch, V.COUPLE_FIELDS) : Promise.resolve(patch)).then(function (p) { return F.updateDoc(cref, p); }); },
          add: async function (name, data) { var r = await F.addDoc(col(name), await encD(name, data)); return r.id; },
          set: async function (name, id, data) { return F.setDoc(F.doc(db, 'couples', cid, name, id), await encD(name, data)); },
          update: async function (name, id, patch) { return F.updateDoc(F.doc(db, 'couples', cid, name, id), await encD(name, patch)); },
          remove: function (name, id) { return F.deleteDoc(F.doc(db, 'couples', cid, name, id)); },
          signOut: function () { return A.signOut(auth); },
          deleteAccount: async function (pass) {
            var cred = A.EmailAuthProvider.credential(u.email, pass);
            await A.reauthenticateWithCredential(u, cred);
            var rm = function (ref) { return F.deleteDoc(ref).catch(function () {}); };
            await rm(F.doc(db, 'couples', cid, 'profiles', u.uid));
            await rm(F.doc(db, 'couples', cid, 'games', 'dm_' + u.uid));
            await rm(F.doc(db, 'couples', cid, 'games', 'ls_' + u.uid));
            await rm(F.doc(db, 'users', u.uid));
            try { S.destroy(); } catch (e) {} session = null;
            await A.deleteUser(u);
          },
          leave: async function () {
            await F.setDoc(F.doc(db, 'users', u.uid), { coupleId: null, email: u.email || '' });
            try { S.destroy(); } catch (e) {} session = null;
            cb({ kind: 'pair', api: pairApi(u) });
          },
          destroy: function () { subs.forEach(function (x) { try { x(); } catch (e) {} }); subs = []; if (S.callsApi) S.callsApi.destroy(); },
          calls: {
            create: async function (d) { var r = await F.addDoc(callsCol, d); return r.id; },
            listen: function (id, fn) { return F.onSnapshot(F.doc(callsCol, id), function (s) { fn(s.exists() ? s.data() : null); }); },
            update: function (id, p) { return F.updateDoc(F.doc(callsCol, id), p); },
            put: function (id, d) { return F.setDoc(F.doc(callsCol, id), d); },
            remove: function (id) { return F.deleteDoc(F.doc(callsCol, id)); },
            candAdd: function (id, side, c) { return F.addDoc(F.collection(db, 'couples', cid, 'calls', id, side + 'Candidates'), c); },
            candListen: function (id, side, fn) {
              return F.onSnapshot(F.collection(db, 'couples', cid, 'calls', id, side + 'Candidates'), function (s) { s.docChanges().forEach(function (ch) { if (ch.type === 'added') fn(ch.doc.data()); }); });
            },
            ringing: function (fn) {
              return F.onSnapshot(F.query(callsCol, F.where('status', '==', 'ringing')), function (s) { s.docChanges().forEach(function (ch) { fn({ type: ch.type, id: ch.doc.id, data: ch.doc.data() }); }); }, function () {});
            }
          }
        };
        /* পুরনো (খোলা-লেখা) তথ্য একবার এনক্রিপ্ট করে দেওয়া */
        if (E) {
          var mk = 'ag-mig1-' + cid, done = false; try { done = localStorage.getItem(mk) === '1'; } catch (e) {}
          if (!done) setTimeout(async function () {
            try {
              for (var ci = 0; ci < V.ENC_COLS.length; ci++) {
                var nm = V.ENC_COLS[ci], qs = await F.getDocs(col(nm));
                for (var di = 0; di < qs.docs.length; di++) {
                  var dd = qs.docs[di], raw = dd.data();
                  var plain = Object.keys(raw).some(function (k) { return k !== 'at' && k !== 'uid' && !V.isEnc(raw[k]); });
                  if (plain) await F.updateDoc(dd.ref, await V.encObj(key, raw));
                }
              }
              var cd = (await F.getDoc(cref)).data() || {}, pl = {};
              V.COUPLE_FIELDS.forEach(function (k) { if (cd[k] != null && !V.isEnc(cd[k])) pl[k] = cd[k]; });
              if (Object.keys(pl).length) await F.updateDoc(cref, await V.encObj(key, pl));
              try { localStorage.setItem(mk, '1'); } catch (e) {}
            } catch (e) {}
          }, 4000);
        }
        return S;
      }
    }
  };
})(window.AG);
