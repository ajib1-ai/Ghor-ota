/* পর্দা ও আচরণ: লগইন, হোম, চ্যাট, সহকারী, সারপ্রাইজ, নিভৃত ঘর, আরও */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var $ = AG.$, esc = AG.esc, bn = AG.bn, ic = AG.ic, store = AG.store, toast = AG.toast;

  var ICO = { '💌': 1, '📹': 1, '🎁': 1, '🎮': 1, '🛍️': 1, '🌙': 1, '📅': 1, '✨': 1, '💓': 1, '🤗': 1, '😘': 1, '🌹': 1, '🥺': 1 };
  var ICK = {'💌':'chat','📹':'call','🎁':'gift','🎮':'game','🛍️':'shop','🌙':'secret','📅':'days','✨':'magic','💓':'pulse','🤗':'hug','😘':'kiss','🌹':'rose','🥺':'miss'};
  function picR(e) { if (!ICO[e] || !window.AG_ICON) return e; return '<img class="ico" src="' + window.AG_ICON(ICK[e], '', true) + '" alt="">'; }
  function pic(e) { if (!ICO[e] || !window.AG_ICON) return e; return '<img class="ico" src="' + window.AG_ICON(ICK[e]) + '" alt="">'; }
  var GEST = { pulse: ['💓', 'হৃদস্পন্দন', 'নিজের হৃদস্পন্দন'], hug: ['🤗', 'জড়িয়ে ধরা', 'একটা বড় জড়িয়ে ধরা'], kiss: ['😘', 'চুমু', 'একটা মিষ্টি চুমু'], rose: ['🌹', 'গোলাপ', 'একটা গোলাপ'], miss: ['🥺', 'মিস করছি', 'মিস করার অনুভূতি'] };
  var MOODS = ['😊 খুশি', '🥰 ভালোবাসায় ভরা', '😴 ক্লান্ত', '🥺 মিস করছি', '😔 মন খারাপ', '🌙 রোমান্টিক'];
  var TONES = ['pink', 'lilac', 'peach', 'rose', 'sky', 'pink'];
  var QUICK = ['মিস করছি', 'খেয়েছো?', 'ভালোবাসি', 'ধন্যবাদ, তুমি পাশে আছো বলে', 'কখন ফিরছো?'];
  var LOVE_NOTES = [
    'তুমি পাশে থাকলে সাধারণ দিনও বিশেষ হয়ে যায়।', 'আজ সারাদিন তোমার কথা মনে পড়েছে। তুমি ভালো থেকো, আমি আছি।',
    'তোমার হাসিটা আমার সবচেয়ে প্রিয় সকাল।', 'যত ব্যস্তই থাকি, মনের এক কোণে তুমি সবসময় আছো।',
    'প্রতিদিন তোমার জন্য শুভকামনা করি, যেন আমরা সবসময় একসাথে থাকি।', 'তুমি আমার শান্তির জায়গা।',
    'আজ তুমি যা যা করেছো, সবকিছুর জন্য ধন্যবাদ। তুমি অসাধারণ।', 'তোমার সাথে বুড়ো হওয়ার স্বপ্নটা আমার সবচেয়ে সুন্দর স্বপ্ন।',
    'কিছু না বলেও তুমি আমাকে বুঝে নাও। এটাই আমার সবচেয়ে বড় পাওয়া।', 'আজ রাতে একটু বেশি করে বলছি, ভালোবাসি।',
    'তোমার সুখই আমার সবচেয়ে বড় চাওয়া।', 'দিন শেষে ঘরে ফেরা মানে তোমার কাছে ফেরা।'
  ];
  var IDEAS = [
    ['s1', 'চায়ের সাথে চিরকুট', 'ঘুম ভাঙার আগে চা বানিয়ে পাশে একটা ছোট চিঠি রাখো।'], ['s2', 'বালিশের নিচে চিঠি', 'রাতে হাতে লেখা একটা চিঠি লুকিয়ে রাখো।'],
    ['s3', 'প্রিয় খাবার', 'তাঁর সবচেয়ে পছন্দের খাবারটা নিজে রান্না করো।'], ['s4', 'মোমবাতির আলোয় রাতের খাবার', 'বারান্দায় বা ছাদে সাজিয়ে একসাথে খান।'],
    ['s5', 'স্মৃতির আলবাম', 'দুজনের পুরনো ছবি বেছে একটা ছোট আলবাম বানাও।'], ['s6', 'ব্যাগে লুকানো নোট', 'বাইরে যাওয়ার ব্যাগে একটা নোট লুকিয়ে দাও।'],
    ['s7', 'কারণ ছাড়া ফুল', 'হঠাৎ একটা ফুল নিয়ে ঘরে ফিরো।'], ['s8', 'একদিনের ছুটি', 'সারাদিনের ঘরের সব কাজ তুমি করো।'],
    ['s9', 'স্মৃতির জার', 'একটা জারে দুজনের ভালো মুহূর্তগুলো লিখে ভরো।'], ['s10', 'ক্লু দিয়ে উপহার খোঁজা', 'কয়েকটা ক্লু লিখে উপহার খুঁজে বের করতে দাও।']
  ];
  var HEAT = { 'নরম': '🌸', 'গরম': '🔥', 'আরও গরম': '🌶️' };
  var HINT_IDEAS = AG.Intim.whisper.map(function (x) { return x[1]; });
  var KINDS = [
    ['night', 'নিরিবিলি সন্ধ্যা', 'আলো কমানো, ফোন বন্ধ, শুধু দুজনের সময়।'],
    ['talk', 'মন খুলে গল্প', 'চায়ের কাপ হাতে মনের কথা বলা।'],
    ['walk', 'একসাথে হাঁটা', 'হাত ধরে খোলা হাওয়ায় একটু হেঁটে আসা।'],
    ['cook', 'একসাথে রান্না', 'প্রিয় একটা পদ দুজনে মিলে বানানো।'],
    ['story', 'গল্পের রাত', 'প্রিয় বই বা স্মৃতির গল্প, গরম চা আর নিরিবিলি।'],
    ['dress', 'সাজ ও সুগন্ধি', 'প্রিয় পোশাকে একটু বাড়তি সেজে ওঠা।']
  ];
  var RESP = { yes: ['রাজি 💗', 'আমিও চাই 💗'], later: ['আরেকদিন 🤍', 'আজ নয়, আরেকদিন 🤍'], think: ['ভাবছেন ⏳', 'ভেবে জানাচ্ছি ⏳'] };
  var PLAN_ST = { proposed: ['wait', 'উত্তরের অপেক্ষায়'], accepted: ['yes', 'রাজি'], postponed: ['later', 'আরেকদিন'], declined: ['later', 'এখন নয়'] };

  var gate, gateBody;
  try { document.documentElement.classList.add('nr'); } catch (e) {}
  function lookNew() { try { if (store.get('ag-look', 'new') === 'old') store.set('ag-look', 'new'); } catch (e) {} return true; }
  function applyLook() { document.documentElement.classList.toggle('nr', lookNew()); try { AG.paintSeason(); } catch (e) {} }

  function logoSvg() { return '<img src="img/wordmark.png" alt="আমাদের ঘর" width="200" style="max-width:70vw;height:auto;filter:drop-shadow(0 8px 14px rgba(180,60,100,.25))">'; }
  function showGate(html) { $('app').hidden = true; gate.classList.add('on'); gateBody.innerHTML = '<div class="gate-hero"><div class="logo">' + logoSvg() + '</div>' + '</div>' + html; }
  function hideGate() { gate.classList.remove('on'); $('app').hidden = false; }

  function authErr(e) {
    var c = (e && e.code) || '';
    if (c === 'auth/google-plugin') { var dd = String(e.detail || ''); return 'গুগল লগইন হয়নি। কারণ: ' + dd.slice(0, 160) + (/(^|\D)10(\D|$)|DEVELOPER/i.test(dd) ? ' (SHA-1 বা OAuth ক্লায়েন্ট মেলেনি)' : /12500/.test(dd) ? ' (গুগল সেটআপ অসম্পূর্ণ)' : ''); }
    return ({ 'auth/invalid-email': 'ইমেইলটা ঠিক নয়।', 'auth/missing-password': 'পাসওয়ার্ড দাও।', 'auth/weak-password': 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।', 'auth/email-already-in-use': 'এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করো।', 'auth/invalid-credential': 'ইমেইল বা পাসওয়ার্ড মিলছে না।', 'auth/wrong-password': 'ইমেইল বা পাসওয়ার্ড মিলছে না।', 'auth/user-not-found': 'ইমেইল বা পাসওয়ার্ড মিলছে না।', 'auth/network-request-failed': 'ইন্টারনেট সংযোগ দেখো।', 'auth/too-many-requests': 'অনেকবার চেষ্টা হয়েছে। একটু পরে আবার করো।', 'auth/operation-not-allowed': 'Firebase-এ Email/Password চালু করা হয়নি।' })[c] || 'হয়নি, আবার চেষ্টা করো।';
  }

  try { window.AG_GOOGLE = window.AG_GOOGLE || {}; if (!window.AG_GOOGLE.clientId) window.AG_GOOGLE.clientId = '569207627828-etgj098dhtchimsh25rsofl8ih8pmusj.apps.googleusercontent.com'; } catch (e) {}
  function googleReady() { try { return !!(window.AG_GOOGLE && window.AG_GOOGLE.clientId && window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.GoogleAuth); } catch (e) { return false; } }
  function renderAuth(api) {
    var mode = 'login';
    (function paint() {
      showGate('<p class="sec-sub" style="text-align:center">শুধু তোমাদের দুজনের জন্য।</p>' +
        '<div class="seg" style="margin-bottom:14px"><button type="button" data-m="login" aria-pressed="' + (mode === 'login') + '">লগইন</button><button type="button" data-m="signup" aria-pressed="' + (mode === 'signup') + '">নতুন অ্যাকাউন্ট</button></div>' +
        '<form class="panel form" id="authForm">' +
        (mode === 'signup' ? '<label class="lbl">ডাকনাম<input class="input" id="aNick" maxlength="24" placeholder="যেমন: জান"></label>' : '') +
        '<label class="lbl">ইমেইল<input class="input" id="aMail" type="email" autocomplete="email" inputmode="email"></label>' +
        '<label class="lbl">পাসওয়ার্ড<span class="pw"><input class="input" id="aPass" type="password" autocomplete="' + (mode === 'login' ? 'current-password' : 'new-password') + '"><button type="button" class="pwe" id="aEye" aria-label="পাসওয়ার্ড দেখাও" aria-pressed="false">👁</button></span></label>' +
        '<p class="err" id="aErr"></p><button class="btn" type="submit" id="aGo">' + (mode === 'login' ? 'ঢোকো' : 'অ্যাকাউন্ট বানাও') + '</button>' +
        (googleReady() ? '<div class="or"><span>অথবা</span></div><button class="btn ghost gbtn" type="button" id="aGoogle"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.100 0 24s.9 7.600 2.600 10.800l7.900-6.100z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg> Google দিয়ে ঢোকো</button>' : '') + '</form>');
      var eye = $('aEye'); if (eye) eye.onclick = function () { var i = $('aPass'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; eye.setAttribute('aria-pressed', String(show)); eye.textContent = show ? '🙈' : '👁'; eye.setAttribute('aria-label', show ? 'পাসওয়ার্ড লুকাও' : 'পাসওয়ার্ড দেখাও'); };
      var gb = $('aGoogle'); if (gb) gb.onclick = function () { $('aErr').textContent = ''; gb.disabled = true; api.google().catch(function (err) { $('aErr').textContent = authErr(err); }).then(function () { gb.disabled = false; }); };
      Array.prototype.forEach.call(gateBody.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { mode = b.dataset.m; paint(); }; });
      $('authForm').onsubmit = function (e) {
        e.preventDefault();
        var mail = $('aMail').value.trim(), pass = $('aPass').value;
        $('aGo').disabled = true; $('aErr').textContent = '';
        var p;
        if (mode === 'login') p = api.signIn(mail, pass);
        else { store.set('ag-nick-draft', ($('aNick').value || '').trim()); p = api.signUp(mail, pass); }
        p.catch(function (err) { $('aErr').textContent = authErr(err); $('aGo').disabled = false; });
      };
    })();
  }

  function renderLicense(st) {
    var api = st.api;
    showGate('<form class="panel stack" id="lForm"><h3>🔑 অ্যাক্টিভেশন কোড</h3><p class="help">কেনার সময় যে ১২ অক্ষরের কোড পেয়েছ সেটা দাও। একটা কোডে তোমরা দুজন ব্যবহার করতে পারবে। একজন দিলেই দুজনের ঘর চালু হয়ে যায়।</p>' +
      '<input class="input" id="lC" maxlength="14" autocapitalize="characters" autocomplete="off" placeholder="XXXX-XXXX-XXXX" aria-label="অ্যাক্টিভেশন কোড"><p class="err" id="lErr"></p>' +
      '<button class="btn" id="lGo" type="submit">চালু করো</button><button class="btn ghost" id="lOut" type="button">লগআউট</button></form>');
    $('lOut').onclick = function () { api.signOut(); };
    $('lForm').onsubmit = function (e) {
      e.preventDefault(); var c = $('lC').value.replace(/[^A-Za-z0-9]/g, '');
      $('lErr').textContent = ''; if (c.length !== 12) { $('lErr').textContent = 'পুরো ১২ অক্ষরের কোড দাও।'; return; }
      $('lGo').disabled = true; $('lGo').textContent = 'যাচাই হচ্ছে…';
      api.submit(c).catch(function (er) {
        $('lGo').disabled = false; $('lGo').textContent = 'চালু করো'; var m = er && er.message;
        $('lErr').textContent = m === 'invalid' ? 'এই কোড ঠিক নয়।' : m === 'used' ? 'এই কোড আগেই অন্য ঘরে ব্যবহার হয়েছে।' : m === 'slow' ? 'অনেকবার ভুল হয়েছে। এক ঘণ্টা পরে চেষ্টা করো।' : 'যাচাই করা যায়নি, ইন্টারনেট দেখে আবার চেষ্টা করো।';
      });
    };
  }

  function renderVault(st) {
    var api = st.api, nw = st.mode === 'new';
    showGate('<form class="panel stack" id="vForm"><h3>' + (nw ? '🔐 গোপন কোড ঠিক করো' : '🔐 গোপন কোড দাও') + '</h3>' +
      '<p class="help">' + (nw ? 'এটা লগইনের পাসওয়ার্ড নয়। শুধু তোমাদের চ্যাট আর গোপন কথা খোলার আলাদা কোড, যেটা তোমরা দুজনেই জানবে। <b>এই কোড কেউ জানে না, আমরাও না।</b> সঙ্গীকে সামনাসামনি জানিয়ে দাও, সেও একই কোড দেবে। মনে রাখা সহজ কিন্তু অন্যে আন্দাজ করতে পারবে না এমন কিছু রাখো। ভুলে গেলে পুরনো চ্যাট ফেরানো যাবে না।' : 'এই ফোনে প্রথমবার, তাই তোমাদের গোপন কোডটা দাও। (সঙ্গী যেটা বানিয়েছে।)') + '</p>' +
      '<input class="input" id="vP" type="password" autocomplete="off" placeholder="গোপন কোড (কমপক্ষে ৬টা অক্ষর বা সংখ্যা)" aria-label="গোপন কোড">' +
      (nw ? '<input class="input" id="vP2" type="password" autocomplete="off" placeholder="আবার লেখো" aria-label="আবার লেখো">' : '') +
      '<p class="err" id="vErr"></p><button class="btn" id="vGo" type="submit">' + (nw ? 'তালা দাও' : 'খোলো') + '</button>' +
      (nw ? '' : '<button class="btn ghost" id="vReset" type="button">গোপন কোড ভুলে গেছি, নতুন করে শুরু</button>') +
      '<button class="btn ghost" id="vOut" type="button">লগআউট</button></form>');
    $('vOut').onclick = function () { api.signOut(); };
    function go(reset) {
      var p = $('vP').value; $('vErr').textContent = '';
      if (p.length < 6) { $('vErr').textContent = 'কমপক্ষে ৬ অক্ষর দাও।'; return; }
      if (nw && p !== $('vP2').value) { $('vErr').textContent = 'দুইবার একই লেখা হয়নি।'; return; }
      $('vGo').disabled = true; $('vGo').textContent = 'একটু অপেক্ষা…';
      api.submit(p, reset).catch(function (e) { $('vGo').disabled = false; $('vGo').textContent = nw ? 'তালা দাও' : 'খোলো'; $('vErr').textContent = e && e.message === 'wrong' ? 'গোপন কোড মেলেনি।' : 'হয়নি, ইন্টারনেট দেখে আবার চেষ্টা করো।'; });
    }
    $('vForm').onsubmit = function (e) { e.preventDefault(); go(false); };
    if (!nw) $('vReset').onclick = function () { if (confirm('নতুন গোপন কোড দিলে আগের সব চ্যাট ও গোপন তথ্য আর পড়া যাবে না। এগোবে?')) go(true); };
  }

  function renderPair(api) {
    showGate('<p class="sec-sub" style="text-align:center"><b>শুধু একজন</b> "ঘর বানাও" চাপবে। অন্যজন কখনো ঘর না বানিয়ে সেই কোড দিয়ে "যোগ দাও" চাপবে।</p><div class="stack">' +
      '<div class="panel stack"><h3>নতুন ঘর বানাও</h3><p class="help">কোড পাবে। সেটা সঙ্গীকে পাঠিয়ে দাও।</p><button class="btn" id="pNew" type="button">ঘর বানাও</button></div>' +
      '<form class="panel stack" id="pJoinForm"><h3>কোড দিয়ে যোগ দাও</h3><input class="input" id="pCode" maxlength="8" autocapitalize="characters" placeholder="৮ অক্ষরের কোড" aria-label="আমন্ত্রণ কোড"><p class="err" id="pErr"></p><button class="btn ghost" type="submit">যোগ দাও</button></form>' +
      '<button class="btn ghost" id="pOut" type="button">লগআউট</button></div>');
    var nick = store.get('ag-nick-draft', '');
    $('pOut').onclick = function () { api.signOut(); };
    $('pNew').onclick = function () { $('pNew').disabled = true; api.create(nick).catch(function () { toast('ঘর বানানো যায়নি। Firebase rules ঠিক আছে কি না দেখো'); $('pNew').disabled = false; }); };
    $('pJoinForm').onsubmit = function (e) {
      e.preventDefault();
      var code = $('pCode').value.trim().toUpperCase(); $('pErr').textContent = '';
      if (code.length < 6) { $('pErr').textContent = 'পুরো কোডটা লেখো।'; return; }
      api.join(code, nick).catch(function (err) { $('pErr').textContent = err && err.message === 'not-found' ? 'এই কোডে কোনো ঘর পাওয়া যায়নি।' : err && err.message === 'full' ? 'এই ঘরে আগেই দুজন আছেন।' : 'যোগ দেওয়া যায়নি। কোড ঠিক আছে কি না দেখো।'; });
    };
  }

  /* ================== মূল অ্যাপ ================== */
  function startApp(S) {
    var me = S.me;
    var msgs = [], profiles = {}, couple = { members: [me] }, ideaState = {}, myIdeas = [], sealed = [], hints = [], plans = [], wishes = [];
    var view = 'home', lastSeen = Number(store.get('ag-seen', '0')), chatInit = false, homeAnimated = false;
    var bootTime = Date.now(), gestShown = {}, firstMsgs = true, rendered = {};
    var unsubs = [];
    hideGate();

    var partnerId = function () { return (couple.members || []).filter(function (x) { return x !== me; })[0] || null; };
    var nameOf = function (uid) { return (uid && profiles[uid] && profiles[uid].nick) || (uid === me ? 'তুমি' : 'প্রিয় মানুষ'); };
    var myName = function () { return nameOf(me); }, partnerName = function () { return nameOf(partnerId()); };
    var fail = function (e) { var c = e && e.code || ''; toast(c === 'permission-denied' ? 'Firebase অনুমতি দিচ্ছে না (নিয়মের মেয়াদ শেষ হতে পারে)' : 'সংরক্ষণ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করো' + (c ? ' (' + c + ')' : '')); try { console.warn('save fail', e); } catch (x) {} };

    function sendMsg(text, kind, extra) {
      text = String(text || '').trim();
      if (!text && !(extra && (extra.audio || extra.g))) return Promise.resolve(false);
      var d = { uid: me, text: text.slice(0, 2000), at: Date.now(), kind: kind || 'text' };
      if (extra) Object.keys(extra).forEach(function (k) { d[k] = extra[k]; });
      return S.add('messages', d).then(function () { return true; }, function () { fail(); return false; });
    }
    function saveProfile(patch) { var o = Object.assign({}, profiles[me] || {}, patch); profiles[me] = o; return S.set('profiles', me, o).catch(fail); }

    var RL = { h: [AG.roleIco('h', 20), 'স্বামী'], w: [AG.roleIco('w', 20), 'স্ত্রী'] }, profLoaded = false;
    function myRole() { var r = (profiles[me] && profiles[me].role) || store.get('ag-role', ''); return r === 'h' || r === 'w' ? r : ''; }
    function roleOf(u) { if (u === me) return myRole(); var r = profiles[u] && profiles[u].role; if (r === 'h' || r === 'w') return r; var m = myRole(); return m ? (m === 'h' ? 'w' : 'h') : ''; }
    AG.roleOf = roleOf;
    function setRole(r) { store.set('ag-role', r); saveProfile({ role: r }); paintRole(); renderAll(); setTimeout(function () { try { sur.welcome(); } catch (x) {} }, 600); }
    function paintRole() { try { paintSeen(); } catch (e) {}
      var g = document.getElementById('roleGate'), need = profLoaded && !myRole();
      if (need && !g) { g = document.createElement('div'); g.id = 'roleGate'; g.className = 'rolegate'; g.innerHTML = '<div class="rg-box"><h2>আপনি কে?</h2><p class="help">এটা একবারই বাছতে হবে। সত্য-সাহসের প্রশ্ন আর খেলা আপনার উপযোগী করে আসবে।</p><div class="opts two"><button class="opt" type="button" data-role="h">'+AG.roleIco('h', 38)+'<span>স্বামী</span></button><button class="opt" type="button" data-role="w">'+AG.roleIco('w', 38)+'<span>স্ত্রী</span></button></div></div>'; g.onclick = function (e) { var b = e.target.closest('[data-role]'); if (b) setRole(b.dataset.role); }; document.body.appendChild(g); }
      else if (!need && g) g.remove();
      var sg = document.getElementById('roleSeg'); if (sg) Array.prototype.forEach.call(sg.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.rl === myRole())); });
    }
    function chargeChange(n) { if (sur.total() < n) { toast('ডায়মন্ড কম পড়ছে। সারপ্রাইজ আর খেলায় জিতে ডায়মন্ড জমাও'); return false; } return sur.spend(n, 'কার্ড বদল'); }

    var notify = AG.createNotify({ S: S, partnerId: partnerId, profiles: function () { return profiles; } });
    notify.init();
    (function () {
      var add = S.add, set = S.set, upd = S.update;
      S.add = function (n, d) { var p = add.apply(S, arguments); if ((n === 'messages' && d && d.kind !== 'call') || n === 'hints' || n === 'plans') p.then(function () { notify.send('m'); }, function () {}); return p; };
      S.update = function (n, id, patch) { var p = upd.apply(S, arguments); if (n === 'games' && /^(sp_|sw_)/.test(id) && patch && (patch.done || patch.fb)) p.then(function () { notify.send('g'); }, function () {}); if ((n === 'hints' || n === 'plans') && patch && (patch.response || patch.status)) p.then(function () { notify.send('m'); }, function () {}); return p; };
      S.set = function (n, id, d) {
        var p = set.apply(S, arguments);
        if (n === 'games' && ((id.indexOf('g_') === 0 && !(d && d.inv && d.inv.st === 'p' && Date.now() - d.inv.n < 4000)) || (/^(sp_|sw_)/.test(id) && d && d.done) || id === 'td' || id === 'dice' || id.indexOf('mind') === 0 || (id === 'touch_' + me && d && d.on))) p.then(function () { notify.send('g'); }, function () {});
        return p;
      };
    })();
    AG.Mode.attach(S, me);
    AG.Mode.onChange(function () { try { play.mount && play.reset(); renderAll(); } catch (x) {} });
    AG.Mode.onSwitch(function () { try { sgSet({ cards: {}, scr: {}, tm: null, dice: null }); games.reset(); } catch (x) {} });
    var play = AG.createPlay({ myName: function () { return myName(); }, roleOf: function (u) { return roleOf(u); }, change: function (n) { return chargeChange(n); }, S: S, me: me, partnerId: partnerId, partnerName: partnerName, toast: toast, fail: fail });
    var SYNC_KEYS = ['ag-role', 'ag-theme', 'ag-wall', 'ag-wall-blur', 'ag-wall-veil', 'ag-glass', 'ag-wvar', 'ag-season-force', 'ag-gsfx', 'ag-ring', 'ag-tdu2', 'ag-seen'], lsT = 0;
    function pushLS() {
      clearTimeout(lsT);
      lsT = setTimeout(function () {
        var o = { id: 'ls_' + me, at: Date.now() };
        SYNC_KEYS.forEach(function (k) { var v = AG.store.get(k, ''); if (v !== '' && String(v).length < 20000) o[k] = String(v); });
        try { var pr = S.set('games', 'ls_' + me, o); if (pr && pr.catch) pr.catch(function () {}); } catch (x) {}
      }, 2000);
    }
    if (!AG.store._wrapped) {
      AG.store._wrapped = true; var _set = AG.store.set;
      AG.store.set = function (k, v) { _set.call(AG.store, k, v); if (SYNC_KEYS.indexOf(k) >= 0 && AG.store._push) AG.store._push(); };
    }
    AG.store._push = pushLS;
    (function restoreLS() {
      var fresh = !AG.store.get('ag-role', ''), un = null, done = false;
      if (!fresh) { pushLS(); return; }
      try {
        un = S.listen('games', function (arr) {
          if (done) return; var d = arr.filter(function (x) { return x.id === 'ls_' + me; })[0];
          done = true; try { un && un(); } catch (x) {}
          if (!d || !d['ag-role']) return;
          SYNC_KEYS.forEach(function (k) { if (d[k] != null) AG.store.set(k, d[k]); });
          location.reload();
        });
      } catch (x) {}
    })();
    var sur = AG.createSurprise({ S: S, me: me, root: $('surToday'), shop: $('surShop'), items: function () { return AG.wall.list.filter(function (w) { return w.p; }); }, onUse: function (id) { useWall(id); }, partnerId: partnerId, partnerName: partnerName, members: function () { return couple.members; }, cid: function () { return S.cid; }, demo: !!S.demo, toast: toast, fail: fail });
    var shop = AG.createShop({ S: S, me: me, root: $('shopBody'), sur: sur, partnerId: partnerId, partnerName: partnerName, nextDate: function () { return couple.nextDate; }, toast: toast, fail: fail });
    var games = AG.createGames({ roleOf: function (x) { return roleOf(x); }, reward: function (kind, key) { sur.gameReward(kind, key); }, S: S, me: me, root: $('playBody'), partnerId: partnerId, partnerName: partnerName, myName: myName, demo: !!S.demo, toast: toast, fail: fail, go: function (v) { show(v); }, notifyInvite: function () { try { notify.send('inv'); } catch (e) {} } });
    var calls = AG.createCalls(S, { say: function (t) { return sendMsg(t); }, notify: notify.send, partnerName: partnerName, log: function (t) { return sendMsg(t, 'call'); } });

    /* উপস্থিতি: অ্যাপ খোলা থাকলে সঙ্গীর কাছে নোটিফিকেশন যায় না, কারণ তিনি নিজেই দেখছেন */
    function touchSeen(v) { var pp = v ? { seen: v, lastOn: v } : { seen: v }; S.update('profiles', me, pp).catch(function () { return S.set('profiles', me, pp); }).catch(function () {}); }
    var hb = setInterval(function () { if (!document.hidden) touchSeen(Date.now()); }, 45000);
    var onVis = function () { touchSeen(document.hidden ? 0 : Date.now()); };
    document.addEventListener('visibilitychange', onVis);
    unsubs.push(function () { clearInterval(hb); document.removeEventListener('visibilitychange', onVis); });
    setTimeout(function () { touchSeen(Date.now()); }, 1500);

    /* ---------- নেভিগেশন (হোম থেকে ঢোকা, ফিরে যাওয়া) ---------- */
    var VIEWS = ['home', 'chat', 'call', 'love', 'ai', 'surprise', 'secret', 'play', 'days', 'settings', 'shop', 'theme', 'mission'];
    (function moveThemeBits() {
      var tb = $('v-theme') && $('v-theme').querySelector('.pagebody'); if (!tb) return;
      [].slice.call($('v-settings').querySelectorAll('details.acc')).forEach(function (d) { var t = d.querySelector('summary b'); if (t && /রূপ ও ওয়ালপেপার|অ্যাপের রূপ/.test(t.textContent)) { tb.appendChild(d); if (/ওয়ালপেপার/.test(t.textContent)) d.open = true; } });
    })();
    $('app').onclick = function (e) {
      var b = e.target.closest('[data-back]');
      if (b) { goBack(); return; }
      if (e.target.closest('[data-theme-toggle]')) { AG.theme.toggle(); renderHome(); }
    };
    function goBack() { var st = null; try { st = history.state; } catch (x) {} if (st && st.v) { try { history.back(); return; } catch (x) {} } show('home', true); }
    window.onpopstate = function () { show('home', true); };

    var DOCK = [['home', 'home', 'হোম'], ['theme', 'star', 'থিম'], ['shop', 'gift', 'দোকান'], ['settings', 'gear', 'সেটিং']];
    function renderDock() {
      var dk = $('dock'); if (!dk) return;
      var hide = view === 'chat' || view === 'ai';
      dk.hidden = hide; document.body.classList.toggle('has-dock', !hide);
      dk.innerHTML = DOCK.map(function (d) {
        var on = view === d[0];
        return '<button type="button" data-dk="' + d[0] + '" aria-current="' + on + '">' + ic(d[1], 22) + '<span>' + d[2] + '</span>' + '' + '</button>';
      }).join('');
    }
    $('dock').onclick = function (e) { var b = e.target.closest('[data-dk]'); if (!b) return; var v = b.dataset.dk; if (v === view) { window.scrollTo(0, 0); return; } show(v); };
    /* ---------- বিশেষ দৃশ্য: ঢোকা / তালা খোলা / উপহার ---------- */
    AG.fx = function (kind) {
      var d = document.createElement('div'); d.className = 'fxv ' + kind; d.setAttribute('aria-hidden', 'true'); var h = '', ms = 1700;
      if (kind === 'enter') h = '<div class="cdl"><svg viewBox="0 0 60 110" width="70" height="128"><defs><radialGradient id="fg" cx=".5" cy=".7"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffb347"/><stop offset="1" stop-color="rgba(255,120,60,0)"/></radialGradient></defs><ellipse cx="30" cy="26" rx="22" ry="26" fill="url(#fg)" class="fl"/><path d="M30 8c8 10 9 18 0 26-9-8-8-16 0-26z" fill="#ffd36a" class="fl"/><path d="M30 18c4 6 4 10 0 14-4-4-4-8 0-14z" fill="#fff4c0"/><rect x="24" y="36" width="12" height="62" rx="3" fill="#fff0e6"/><rect x="21" y="96" width="18" height="6" rx="3" fill="#caa56a"/></svg></div><p>নিভৃত ঘরে স্বাগতম 🤍</p><small>শুধু আমরা দুজন</small>';
      else if (kind === 'unlock') { ms = 1500; h = '<div class="ulk"><svg viewBox="0 0 64 64" width="110" height="110"><path d="M32 56C14 43 8 32 8 24a12 12 0 0 1 24-3 12 12 0 0 1 24 3c0 8-6 19-24 32z" fill="#ff5f95" class="hrt"/><g class="lk"><path d="M25 30v-4a7 7 0 0 1 14 0v4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" class="shk"/><rect x="22" y="30" width="20" height="15" rx="4" fill="#fff"/><circle cx="32" cy="37" r="2.4" fill="#c2336a"/></g></svg></div><p>তালা খুলেছে 💗</p>'; try { navigator.vibrate && navigator.vibrate([30, 40, 60]); } catch (e) {} }
      else if (kind === 'gift') { ms = 1700; h = '<div class="gft"><svg viewBox="0 0 80 80" width="130" height="130"><rect x="14" y="36" width="52" height="36" rx="6" fill="#e8457a"/><rect x="36" y="36" width="8" height="36" fill="#ffe08a"/><g class="lid"><rect x="10" y="26" width="60" height="14" rx="5" fill="#ff7aa5"/><rect x="36" y="26" width="8" height="14" fill="#ffe08a"/><path d="M40 26c-9-1-15-5-12-11s12-1 12 11zM40 26c9-1 15-5 12-11s-12-1-12 11z" fill="#ffe08a"/></g></svg></div><p>চমক! 🎁</p>'; try { navigator.vibrate && navigator.vibrate([20, 30, 20]); } catch (e) {} 
        for (var i = 0; i < 18; i++) h += '<i class="cf" style="--a:' + (i * 20) + 'deg;--c:' + ['#ffd34d', '#ff6f9a', '#7fd6ff', '#b69bff', '#fff'][i % 5] + ';--d:' + (80 + (i * 37) % 90) + 'px"></i>'; }
      d.innerHTML = h; document.body.appendChild(d);
      setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 450); }, ms);
    };
    function show(v, noPush) {
      if (v === 'secret' && view !== 'secret') AG.fx('enter');
      if (view === 'secret' && v !== 'secret') { secretOpen = false; secTab = 'hub'; }
      if (view === 'play' && v !== 'play') games.stop();
      if (view === 'secret' && v !== 'secret') play.stop();
      if (!noPush && v !== 'home' && v !== view) { try { history.pushState({ v: v }, ''); } catch (x) {} }
      view = v; renderDock();
      VIEWS.forEach(function (n) { $('v-' + n).classList.toggle('on', n === v); });
      if (v === 'chat') markSeen();
      renderAll();
      var down = v === 'chat' || v === 'ai';
      window.scrollTo(0, down ? document.body.scrollHeight : 0);
      if (down) setTimeout(function () { window.scrollTo(0, document.body.scrollHeight); }, 60);
    }
    function latestFromPartner() { return msgs.reduce(function (t, m) { return m.uid !== me && m.kind !== 'call' && m.at > t ? m.at : t; }, 0); }
    function hasUnread() { return latestFromPartner() > lastSeen; }
    function seenOn() { return !(profiles[me] && profiles[me].hideSeen); }
    /* তিন ধাপ: পাঠানো (একটা ✓) → পৌঁছেছে (দুটো ✓✓ ধূসর, সঙ্গীর অ্যাপ খোলা ছিল) → দেখেছে (সাদা ব্যাজে নীল ✓✓) */
    var CK1 = '<svg viewBox="0 0 16 12" width="14" height="11" aria-hidden="true"><path d="M2 6.5l3.2 3.2L13 2"/></svg>';
    var CK2 = '<svg viewBox="0 0 22 12" width="19" height="11" aria-hidden="true"><path d="M1.5 6.5l3.2 3.2L12 2"/><path d="M8 9.2l.5.5L19.5 2"/></svg>';
    function tickState(m) {
      var pid = partnerId(), pr = pid && profiles[pid];
      if (!seenOn() || !pr || pr.hideSeen) return 0;
      if ((pr.seenAt || 0) >= m.at) return 3;
      if (Math.max(pr.lastOn || 0, pr.seen || 0) >= m.at) return 2;
      return 1;
    }
    function tick(m) {
      if (m.audio === undefined && m.kind === 'gesture') return '';
      var st = tickState(m); if (!seenOn() || !st) return '';
      return ' <b class="tk s' + st + '" title="' + (st === 3 ? 'সঙ্গী দেখেছে' : st === 2 ? 'সঙ্গীর কাছে পৌঁছেছে' : 'পাঠানো হয়েছে') + '">' + (st === 1 ? CK1 : CK2) + '</b>';
    }
    /* আমার শেষ বার্তার নিচে এক লাইনে অবস্থা */
    function lastStatus() {
      var mine = msgs.filter(function (m) { return m.uid === me && m.kind !== 'call' && m.kind !== 'gesture'; }); if (!mine.length) return '';
      var m = mine[mine.length - 1], st = tickState(m); if (!st) return '';
      var pr = profiles[partnerId()] || {};
      var txt = st === 3 ? '👁 দেখেছে · ' + AG.bnStr(new Date(pr.seenAt).toLocaleTimeString('bn-BD', { hour: 'numeric', minute: '2-digit' })) : st === 2 ? 'পৌঁছেছে' : 'পাঠানো হয়েছে';
      return '<div class="seenline s' + st + '">' + txt + '</div>';
    }
    var seenW = 0;
    function pushSeen() {
      if (!partnerId() || !seenOn() || view !== 'chat' || document.hidden) return;
      var lp = latestFromPartner(), mine = (profiles[me] && profiles[me].seenAt) || 0;
      if (lp <= mine || Date.now() - seenW < 2500) return;
      seenW = Date.now(); saveProfile({ seenAt: Date.now() });
    }
    function markSeen() { setTimeout(pushSeen, 200); lastSeen = Date.now(); store.set('ag-seen', String(lastSeen)); renderNavDot(); }
    function renderNavDot() { if (view === 'home') renderHome(); }

    /* ---------- হোম ---------- */
    var dailyNote = function () { var L = LOVE_NOTES; return L[Math.floor(Date.now() / 86400000) % L.length]; };
    function allIdeas() { return IDEAS.map(function (i) { return { id: i[0], t: i[1], d: i[2] }; }).concat(myIdeas.map(function (m) { return { id: m.id, t: m.title, d: '' }; })); }

    /* ---------- দৈনিক মিশন ও স্ট্রিক ---------- */
    var MISSIONS = ["আজ সঙ্গীকে একটা ভালো লাগার কথা বলো, যেটা আগে কখনো বলোনি।", "আজ সঙ্গীর জন্য এক কাপ চা বা কফি বানিয়ে দাও।", "আজ সঙ্গীকে দশ সেকেন্ড চুপচাপ জড়িয়ে ধরো।", "আজ সঙ্গীর একটা পুরোনো ভালো স্মৃতির কথা মনে করিয়ে দাও।", "আজ সঙ্গীর কপালে একটা আলতো চুমু দাও।", "আজ সঙ্গীর কাজে একটু সাহায্য করে দাও, না বলতেই।", "আজ সঙ্গীকে তিনটা কারণ বলো, কেন তুমি তাকে ভালোবাসো।", "আজ একসাথে পাঁচ মিনিট ফোন ছাড়া গল্প করো।", "আজ সঙ্গীকে একটা ছোট্ট চিঠি লিখে দাও।", "আজ সঙ্গীর প্রিয় খাবারটা কী, মনে করে সেটা নিয়ে কথা বলো।", "আজ সঙ্গীর সাথে একটা সেলফি তোলো।", "আজ সঙ্গীর হাত ধরে একটু হাঁটতে যাও।", "আজ সঙ্গীর পিঠ বা কাঁধ দুই মিনিট টিপে দাও।", "আজ সঙ্গীকে 'ধন্যবাদ' বলো এমন একটা জন্য, যেটা সে ভাবেনি।", "আজ রাতে একসাথে একটা ছোট গান শোনো।", "আজ সঙ্গীর হাসির একটা ছবি বা স্মৃতি নিয়ে কিছু বলো।", "আজ সঙ্গীকে জিজ্ঞেস করো, আজকের দিনটা কেমন গেল, আর মন দিয়ে শোনো।", "আজ সঙ্গীর পছন্দের একটা কাজ নিজে থেকে করে ফেলো।", "আজ সঙ্গীকে নিয়ে একটা স্বপ্নের কথা বলো, যেটা একসাথে পূরণ করতে চাও।", "আজ অ্যাপে একটা ছোট খেলা একসাথে খেলো।", "আজ সঙ্গীকে একটা গোলাপ বা হৃদয় পাঠাও।", "আজ সঙ্গীর সামনে বসে এক মিনিট শুধু চোখে চোখ রেখে থাকো।", "আজ সঙ্গীর একটা গুণের প্রশংসা সবার সামনে করো।", "আজ সঙ্গীর জন্য ছোট একটা সারপ্রাইজ রাখো।", "আজ একসাথে বসে খাওয়া শেষ করো, ফোন ছাড়া।", "আজ সঙ্গীকে বলো, 'তুমি আমার কাছে খুব বিশেষ।'", "আজ দুজনে মিলে আগামী সপ্তাহের একটা পরিকল্পনা করো।", "আজ সঙ্গীর পাশে বসে মাথায় হাত বুলিয়ে দাও।", "আজ রাতে ঘুমানোর আগে 'শুভ রাত্রি' বলো, মন থেকে।", "আজ সঙ্গীর কাছে ক্ষমা চাওয়ার মতো ছোট কিছু থাকলে চেয়ে নাও।"];
    var markingAct = false, msOpen = false;
    function dhk() { return dayStrN(Math.floor((Date.now() + 6 * 3600000) / 86400000)); } /* সবসময় বাংলাদেশের তারিখ, ফোনের সময়-অঞ্চল যা-ই হোক */
    function dayN(s) { var p = String(s).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
    function wdoc(id) { return wishes.filter(function (x) { return x.id === id; })[0] || {}; }
    function actDays(u) { return wdoc('st_' + u).days || []; }
    function msDays(u) { return wdoc('ms_' + u).done || []; }
    function both(a, b) { return a.filter(function (d) { return b.indexOf(d) >= 0; }); }
    function missionInfo() {
      var pid = partnerId(), solo = !pid || (couple.members || []).length < 2, today = dhk(), n = dayN(today);
      var A = actDays(me), B = solo ? A : actDays(pid), set = both(A.concat([today]), solo ? A.concat([today]) : B.concat(B.indexOf(today) >= 0 ? [] : []));
      var days = {}; set.forEach(function (d) { days[d] = 1; });
      var k = days[today] ? n : n - 1, streak = 0; while (days[dayStrN(k)]) { streak++; k--; }
      var mA = msDays(me), mB = solo ? mA : msDays(pid), bothDays = both(mA, mB);
      return { solo: solo, today: today, streak: streak, text: MISSIONS[n % MISSIONS.length], myDone: mA.indexOf(today) >= 0, paDone: solo ? false : mB.indexOf(today) >= 0, total: bothDays.length };
    }
    function dayStrN(n) { var d = new Date(n * 86400000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
    function trackActive() {
      var today = dhk(); if (markingAct || actDays(me).indexOf(today) >= 0) return; markingAct = true;
      var days = actDays(me).concat([today]).slice(-70);
      var pr = S.set('wishes', 'st_' + me, { idea: '_st', uid: me, days: days, at: Date.now() });
      (pr && pr.then ? pr : Promise.resolve()).then(function () { markingAct = false; }, function () { markingAct = false; });
    }
    function missionCard() {
      var m = missionInfo(), pn = partnerName(), full = m.myDone && (m.paDone || m.solo);
      var mas = full ? 6 : (m.myDone ? 4 : 0);
      var bd = [['b_streak7', 'স্ট্রিক ৭', m.streak >= 7], ['b_streak30', 'স্ট্রিক ৩০', m.streak >= 30], ['b_msg', 'প্রথম মিশন', m.total >= 1], ['b_star', '১০ মিশন', m.total >= 10]];
      var st = full ? '<span class="pillst yes">✓ হয়েছে</span>' : (m.myDone ? '<span class="pillst wait">সঙ্গীর বাকি</span>' : '<span class="pillst wait">বাকি</span>');
      var h = '<div class="mscard' + (msOpen ? ' open' : '') + '"><button class="ms-bar" type="button" data-msopen="1" aria-expanded="' + msOpen + '">' + AG.mascot(mas, 38) + '<span class="ms-l"><b>🔥 ' + bn(m.streak) + ' দিন</b><em>আজকের মিশন</em></span>' + st + '<i class="ms-ch">' + (msOpen ? '⌃' : '⌄') + '</i></button>';
      if (msOpen) h += '<div class="ms-body"><p class="ms-q">' + esc(m.text) + '</p><div class="ms-row">' + (m.myDone ? '<span class="pillst yes">তুমি করেছ ✓</span>' : '<button class="btn ms-btn" type="button" data-msdone="1">করে ফেলেছি ✓</button>') +
        (m.solo ? '' : '<span class="pillst ' + (m.paDone ? 'yes' : 'wait') + '">' + esc(pn) + (m.paDone ? ' করেছেন ✓' : ': বাকি') + '</span>') + '</div>' +
        '<small class="ms-note">' + (m.solo ? '' : 'স্ট্রিক = টানা যত দিন দুজনেই অ্যাপ খুলেছ। ') + 'দুজনেই মিশন করলে ৫ 💎।</small>' +
        '<div class="ms-bd">' + bd.map(function (b) { return '<span class="bdg' + (b[2] ? '' : ' off') + '"><img alt="" src="' + AG.uimg(b[0]) + '"><i>' + b[1] + '</i></span>'; }).join('') + '</div></div>';
      h += '</div>';
      if (full && !store.get('ag-msb-' + m.today, '')) { store.set('ag-msb-' + m.today, '1'); setTimeout(function () { sur.bonus(5, 'আজকের মিশন', 'ms:' + m.today); }, 500); }
      return h;
    }
    function missionTile() {
      var m = missionInfo(), full = m.myDone && (m.paDone || m.solo), mas = full ? 6 : (m.myDone ? 4 : 0);
      return '<button class="hb mtile' + (full ? ' done' : '') + (msOpen ? ' on' : '') + '" type="button" data-go="mission"><span class="hb-i">' + AG.mascot(mas, 46) + '</span><span class="hb-t">🔥 ' + bn(m.streak) + ' দিন · মিশন</span>' + (full ? '' : '<i class="dot"></i>') + '</button>';
    }
    function missionBody() {
      if (!msOpen) return '';
      var h = missionCard(), i = h.indexOf('<div class="ms-body">');
      return i < 0 ? '' : '<div class="mscard open mbody">' + h.slice(i);
    }
    function renderMission() {
      var o = msOpen; msOpen = true; var h = missionCard().replace(' data-msopen="1"', ' data-x="1"'); msOpen = o;
      $('missionBody').innerHTML = '<p class="sec-sub">দুজনে মিলে রোজ একটা ছোট কাজ। দুজনেই করলে স্ট্রিক বাড়ে আর ডায়মন্ড মেলে।</p>' + h;
    }
    function renderHome() {
      trackActive();
      var name = myName(), pn = partnerName(), solo = (couple.members || []).length < 2;
      var title = name === 'তুমি' ? 'আমাদের ঘরে স্বাগতম' : (solo ? name : name + ' ও ' + pn);
      var h = '<div class="home-top"><span class="eyebrow">' + AG.greet() + '</span><button class="gemchip" type="button" data-go="surprise" aria-label="আমার ডায়মন্ড">💎 <b>' + bn(sur.total()) + '</b></button></div>';
      h += coverCard() + (lookNew() ? '' : commCard()) + '<div class="herocard"><div class="hc-heart">' + '<div class="fur-wrap frame"><img class="hf" src="img/heartframe.webp" alt=""><div class="mono"><span>' + esc(AG.initial(name)) + '</span><span class="mh">' + ic('heart', 12, true) + '</span><span>' + esc(AG.initial(solo ? '?' : pn)) + '</span></div></div></div><div class="hc-tx"><h1>' + esc(title) + '</h1>' + '' + '</div></div>';
      var seg = [], ban = [];
      if (couple.since) seg.push('<span>💞 <b>' + bn(Math.max(0, AG.dayDiff(AG.todayStr(), couple.since))) + '</b> দিন একসাথে</span>');
      if (couple.nextDate) { var left = AG.dayDiff(couple.nextDate, AG.todayStr()); if (left >= 0) seg.push('<span>🎀 ' + esc(couple.nextTitle || 'বিশেষ দিন') + ' <b>' + bn(left) + '</b> দিন বাকি</span>'); }
      var spd = AG.special(); if (couple.since && couple.since.slice(5) === AG.todayStr().slice(5) && couple.since.slice(0, 4) !== AG.todayStr().slice(0, 4)) spd = { e: '💞', t: 'আজ আমাদের শুরুর দিন, ' + bn(+AG.todayStr().slice(0, 4) - +couple.since.slice(0, 4)) + ' বছর', b: ['💞', '🌹', '💗'], id: 'since' }; if (couple.nextDate && AG.dayDiff(couple.nextDate, AG.todayStr()) === 0) spd = { e: '🎀', t: 'আজ ' + (couple.nextTitle || 'আমাদের বিশেষ দিন') + '। শুভেচ্ছা!', b: ['🎀', '💝', '💗'], id: 'next' };
      if (spd) { ban.push('<div class="sday"><span class="sd-e">' + spd.e + '</span><span class="sd-t"><small>আজ বিশেষ দিন</small><b>' + esc(spd.t) + '</b></span><span class="sd-b">' + (spd.b || []).slice(0, 3).join('') + '</span></div>'); var spk = 'ag-spd-' + spd.id + AG.todayStr(); if (!store.get(spk, '')) { store.set(spk, '1'); setTimeout(function () { try { AG.burst(spd.b); } catch (x) {} }, 700); } }
      var SP = { shit: '🧣 শীতের দিন, একসাথে চা?', hemonto: '🍂 হেমন্তের বিকেল, একসাথে হাঁটবে?', grishmo: '🥭 গ্রীষ্মের দুপুর, ঠান্ডা শরবত?', borsha: '☔ বৃষ্টির দিন, একসাথে ভিজবে?', shorot: '🌾 শরতের আকাশ, কাশফুলের দিন', boshonto: '🌸 বসন্ত এসেছে, ফুলের দিন' }[AG.season().id]; if (SP && AG.wall.seasonal()) ban.push('<div class="sseas"><span>' + SP + '</span></div>');
      if (!couple.since && !couple.nextDate) seg.push('<span>ভালোবাসার ঘর 💗</span>');
      h += (seg.length ? '<div class="hstrip">' + seg.join('<i></i>') + '</div>' : '') + (ban.length ? '<div class="hspec">' + ban.join('') + '</div>' : '');
            if (solo && !S.demo) h += '<div class="panel stack" style="margin-bottom:12px"><h3>সঙ্গীকে ডাকো</h3><p class="help">সঙ্গী "কোড দিয়ে যোগ দাও" থেকে এই কোড দেবেন।</p><div class="code-box">' + esc(S.cid) + '</div></div>';
      if (lookNew()) {
        var gp = games && games.pending();
        var hb = function (emoji, title, go, dot) { return '<button class="hb" type="button" data-go="' + go + '"><span class="hb-i">' + pic(emoji) + '</span><span class="hb-t">' + title + '</span>' + (dot ? '<i class="dot"></i>' : '') + '</button>'; };
        var HP = 'M32 54C14 41 8 30 8 22a12 12 0 0 1 24-3 12 12 0 0 1 24 3c0 8-6 19-24 32z';
        var secSvg = '<svg viewBox="0 0 120 70" aria-hidden="true"><defs><radialGradient id="hm1" cx=".4" cy=".35"><stop offset="0" stop-color="#fff6d0"/><stop offset="1" stop-color="#ffcf7a"/></radialGradient><linearGradient id="hh1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ec4"/><stop offset="1" stop-color="#ff4f8b"/></linearGradient></defs><path d="M70 6a30 30 0 1 0 22 50 24 24 0 0 1-22-50z" fill="url(#hm1)"/><g transform="translate(46 24) scale(.62)"><path d="' + HP + '" fill="url(#hh1)"/></g><rect x="62" y="38" width="12" height="10" rx="2.5" fill="#3a1348"/><path d="M64.5 38v-3.5a3.5 3.5 0 0 1 7 0V38" fill="none" stroke="#3a1348" stroke-width="2"/><path d="M98 10l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#fff"/><path d="M16 14l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#ffe9a8"/><circle cx="106" cy="46" r="1.6" fill="#fff"/><circle cx="26" cy="46" r="1.3" fill="#ffd7ec"/></svg>';
        var surSvg = '<svg viewBox="0 0 120 70" aria-hidden="true"><defs><linearGradient id="gb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7aa5"/><stop offset="1" stop-color="#e03a6c"/></linearGradient></defs><rect x="38" y="30" width="44" height="32" rx="5" fill="url(#gb1)"/><rect x="34" y="22" width="52" height="12" rx="4.5" fill="#ff9ec0"/><rect x="56" y="22" width="8" height="40" fill="#ffe08a"/><path d="M60 22c-9-1-16-4-13-10s13-1 13 10zM60 22c9-1 16-4 13-10s-13-1-13 10z" fill="#ffe08a" stroke="#f2b84b" stroke-width="1.2"/><circle cx="18" cy="16" r="3" fill="#ffd34d"/><circle cx="104" cy="22" r="3.2" fill="#7fd6ff"/><circle cx="96" cy="54" r="2.6" fill="#b69bff"/><rect x="14" y="44" width="8" height="3.4" rx="1.7" fill="#ff6f9a" transform="rotate(-30 18 46)"/><path d="M104 8l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#fff"/><path d="M26 30l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#fff6d0"/></svg>';
        h += '<div class="spw"><button class="spf sur" type="button" data-go="surprise"><img class="spi" alt="" src="' + ((window.AG_UI && AG_UI['b_ic_surprise.png']) || 'img/ui/b_ic_surprise.png') + '"><b>সারপ্রাইজ</b><small>ভালোবাসার চমক, লুকিয়ে রাখা উপহার</small>' + (sur.pending() ? '<i class="dot"></i>' : '') + '</button><button class="spf gam' + (gp ? ' glow' : '') + '" type="button" data-go="play"><img class="spi" alt="" src="' + ((window.AG_UI && AG_UI['b_ic_game.png']) || 'img/ui/b_ic_game.png') + '"><b>খেলা</b><small>লুডু, বেলুন যুদ্ধ, ফল কাটা, আরও অনেক</small>' + (gp ? '<i class="dot"></i>' : '') + '</button></div>';
        h += '<button class="secbar' + (hints.some(function (x) { return x.uid !== me && !x.response; }) ? ' glow' : '') + '" type="button" data-go="secret"><img alt="" src="' + ((window.AG_UI && AG_UI['b_ic_secret.png']) || 'img/ui/b_ic_secret.png') + '"><span><b>নিভৃত ঘর</b><small>শুধু আমাদের দুজনের জন্য, তালা দেওয়া</small></span>' + (hints.some(function (x) { return x.uid !== me && !x.response; }) ? '<i class="dot"></i>' : '') + '</button>';
        h += '<div class="hgrid g3">' + hb('💌', 'চ্যাট', 'chat', hasUnread()) + hb('📹', 'কল', 'call', false) + hb('📅', 'আমাদের দিন', 'days', false) + hb('✨', 'সহকারী', 'ai', false) + hb('💓', 'ভালোবাসা', 'love', false) + missionTile() + '</div>';
      }
      h += '<div class="lovebar"><span class="lb-t">এক ছোঁয়ায় ভালোবাসা পাঠাও</span><div class="lb-row">' + Object.keys(GEST).map(function (k) { return '<button type="button" data-hg="' + k + '"><b>' + picR(GEST[k][0]) + '</b><small>' + GEST[k][1] + '</small></button>'; }).join('') + '</div></div>';
      var all = allIdeas(), done = all.filter(function (i) { return ideaState[i.id]; }).length;
      function coverPhoto() { var best = null; Object.keys(profiles).forEach(function (k) { var p = profiles[k]; if (p && p.photo && (!best || (p.photoAt || 0) > (best.photoAt || 0))) best = p; }); return best; }
    function coverCard() {
      if (!lookNew()) return '';
      var cp = coverPhoto(), nm = myName(), pn = partnerName(), solo = (couple.members || []).length < 2, ttl = nm === 'তুমি' ? 'আমাদের ঘর' : (solo ? nm : nm + ' ও ' + pn);
      var days = couple.since ? bn(Math.max(0, AG.dayDiff(AG.todayStr(), couple.since))) + ' দিন একসাথে' : '';
      if (!cp) return '<button class="cover empty" type="button" data-cover aria-label="ছবি যোগ করো"><span class="cv-empty"><span class="cv-plus">+</span><b>তোমাদের একটা ছবি দাও</b><small>এটাই হোমের মুখ হবে, শুধু তোমরা দুজনেই দেখবে</small></span></button>';
      return '<button class="cover" type="button" data-cover aria-label="ছবি বদলাও"><img src="' + cp.photo + '" alt=""><span class="cv-shade"></span><span class="cv-edit">ছবি বদলাও</span><span class="cv-tx"><b>' + esc(ttl) + '</b>' + (days ? '<small>💞 ' + days + '</small>' : '') + '</span></button>';
    }
    function setCover(file) {
      if (!file) { AG.toast('কোনো ছবি বাছা হয়নি'); return; }
      if (file.type && !/^image\//.test(file.type)) { AG.toast('এটা ছবি নয়, একটা ছবি বাছো'); return; }
      AG.toast('ছবি বসানো হচ্ছে…');
      var fr = new FileReader();
      fr.onerror = function () { AG.toast('ছবিটা পড়া গেল না, আবার চেষ্টা করো'); };
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var W = 1000, H = 625, c = document.createElement('canvas'); c.width = W; c.height = H;
          var k = Math.max(W / img.width, H / img.height), w = img.width * k, h2 = img.height * k;
          c.getContext('2d').drawImage(img, (W - w) / 2, (H - h2) / 2, w, h2);
          saveProfile({ photo: c.toDataURL('image/jpeg', 0.72), photoAt: Date.now() });
          AG.toast('ছবি বসানো হয়েছে 💗');
        };
        img.onerror = function () { AG.toast('এই ছবিটা খোলা গেল না, অন্য একটা ছবি দাও'); };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    }
    var coverIn = document.getElementById('coverIn'); if (!coverIn) { coverIn = document.createElement('input'); coverIn.type = 'file'; coverIn.accept = 'image/*'; coverIn.id = 'coverIn'; coverIn.setAttribute('style', 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0');
    coverIn.onchange = function () { setCover(coverIn.files && coverIn.files[0]); coverIn.value = ''; };
    document.body.appendChild(coverIn); }
    function lastMsgPreview() {
      for (var i = msgs.length - 1; i >= 0; i--) {
        var m = msgs[i], k = m.kind || 'text', t = m.audio ? '🎤 ভয়েস মেসেজ' : k === 'gesture' ? '💞 ছোঁয়া' : (m.text || '');
        if (!t) continue; if (t.length > 46) t = t.slice(0, 46) + '…';
        return { t: (m.uid === me ? 'তুমি: ' : '') + t, at: m.at, call: k === 'call' };
      }
      return null;
    }
    function commCard() {
      var pn = partnerName(), lm = lastMsgPreview(), un = hasUnread();
      return '<div class="comm"><button class="comm-chat" type="button" data-go="chat"><span class="avatar">' + esc(AG.initial(pn)) + '</span><span class="cm-tx"><b>' + esc(pn) + '</b><small' + (un ? ' class="new"' : '') + '>' + (lm ? esc(lm.t) : 'প্রথম কথাটা তুমিই বলো') + '</small></span>' + (un ? '<i class="dot"></i>' : (lm ? '<time>' + esc(AG.fmtTime(lm.at)) + '</time>' : '')) + '</button>' +
        '<div class="comm-act"><button type="button" data-call="audio" aria-label="অডিও কল">' + ic('phone', 20) + '<span>অডিও</span></button><button type="button" data-call="video" aria-label="ভিডিও কল">' + ic('video', 20) + '<span>ভিডিও</span></button></div></div>';
    }
    function tile(cls, emoji, title, sub, attr, extra) { return '<button class="tile ' + cls + '" type="button" ' + attr + '><span class="ti">' + emoji + '</span><span class="tx"><h3>' + title + '</h3><p>' + sub + '</p></span>' + (extra || '') + '</button>'; }
      function big(cls, emoji, title, sub, go, dot) { return '<button class="tile big ' + cls + '" type="button" data-go="' + go + '"><span class="ti">' + pic(emoji) + '</span><span class="tx"><h3>' + title + '</h3><p>' + sub + '</p></span>' + (dot ? '<i class="dot"></i>' : '') + '</button>'; }
      function mini(emoji, title, go, dot) { return '<button class="mini" type="button" data-go="' + go + '"><span class="mi-i">' + pic(emoji) + '</span><span>' + title + '</span>' + (dot ? '<i class="dot"></i>' : '') + '</button>'; }
      if (!lookNew()) {
      h += '<div class="tiles big4"' + (lookNew() ? ' style="grid-template-columns:1fr"' : '') + '>' +
          big('tl5', '🎁', 'সারপ্রাইজ', '💎 ' + bn(sur.total()), 'surprise', sur.pending()) +
          (lookNew() ? '' : big('tl9', '🎮', 'খেলা', 'লুডু, বেলুন, ফল কাটা', 'play', games && games.pending())) +
          '</div><div class="minis">' +
          mini('🛍️', 'দোকান', 'shop', false) + mini('🌙', 'নিভৃত ঘর', 'secret', false) + mini('📅', 'আমাদের দিন', 'days', false) + mini('✨', 'সহকারী', 'ai', false) +
          '</div>';
        }
      $('v-home').innerHTML = h;
    }
    document.addEventListener('click', function (e) { var r = e.target.closest && e.target.closest('[data-recall]'); if (r) { e.preventDefault(); calls[r.dataset.recall](); } });
    $('v-home').onclick = function (e) {
      if (e.target.closest('[data-cover]')) { var cin = document.getElementById('coverIn'); if (cin) cin.click(); return; }
      var cl = e.target.closest('[data-call]'); if (cl) { calls[cl.dataset.call](); return; }
      var q = e.target.closest('[data-hg]'); if (q) { if ((couple.members || []).length < 2 && !S.demo) { toast('সঙ্গী যোগ দিলে পাঠানো যাবে'); return; } sendGesture(q.dataset.hg); return; }
      if (e.target.closest('[data-msopen]')) { msOpen = !msOpen; renderHome(); return; }
      if (e.target.closest('[data-msdone]')) { var mt = dhk(); S.set('wishes', 'ms_' + me, { idea: '_ms', uid: me, done: msDays(me).concat([mt]).slice(-70), at: Date.now() }).then(function () { toast('দারুণ! মিশন হয়ে গেছে 💗'); AG.burst(['💗', '✨']); }, fail); return; }
      var g = e.target.closest('[data-go]'); if (g) show(g.dataset.go);
    };
    $('v-call').onclick = function (e) { var c = e.target.closest('[data-call]'); if (c) calls[c.dataset.call](); };
    function renderLove() {
      var pn = partnerName(), solo = (couple.members || []).length < 2, pid = partnerId();
      var pm = pid && profiles[pid] && profiles[pid].mood;
      var h = '<div class="panel"><div class="mood-row"><div class="avatar">' + esc(AG.initial(pn)) + '</div><div><h3>' + esc(pn) + '-র আজকের মন</h3><p>' + esc(pm || 'এখনো জানাননি') + '</p></div></div>' +
        '<p class="help" style="margin-bottom:6px">তোমার মন কেমন?</p><div class="chips">' + MOODS.map(function (m) { return '<button class="chip' + (profiles[me] && profiles[me].mood === m ? ' on' : '') + '" type="button" data-mood="' + esc(m) + '">' + esc(m) + '</button>'; }).join('') + '</div></div>';
      h += '<div class="panel stack"><div class="orn"><span class="eyebrow">ভালোবাসা পাঠাও</span></div><div class="gest">' + Object.keys(GEST).map(function (k) { return '<button type="button" data-g="' + k + '"><b>' + pic(GEST[k][0]) + '</b>' + GEST[k][1] + '</button>'; }).join('') + '</div></div>';
      h += '<div class="panel felt note-card"><span class="eyebrow">আজকের ভালোবাসার কথা</span><q>' + esc(dailyNote()) + '</q><button class="btn" type="button" id="sendNote"' + (solo && !S.demo ? ' disabled' : '') + '>' + ic('send', 16) + ' ' + esc(solo && !S.demo ? 'সঙ্গী যোগ দিলে পাঠানো যাবে' : pn + '-কে পাঠাও') + '</button></div>';
      $('loveBody').innerHTML = h;
    }
    $('v-love').onclick = function (e) {
      var m = e.target.closest('[data-mood]'); if (m) { saveProfile({ mood: m.dataset.mood, moodAt: Date.now() }); renderLove(); toast('তোমার মন জানানো হয়েছে'); return; }
      var k = e.target.closest('[data-g]'); if (k) { sendGesture(k.dataset.g); return; }
      if (e.target.closest('#sendNote')) sendMsg(dailyNote(), 'love').then(function (ok) { if (ok) show('chat'); });
    };
    function renderDays() {
      var h = '';
      if (couple.since) h += '<div class="panel bigcount"><b>' + bn(Math.max(0, AG.dayDiff(AG.todayStr(), couple.since))) + '</b><span>দিন ধরে একসাথে</span></div>';
      else h += '<div class="panel"><p class="help">শুরুর তারিখ দিলে দিনের হিসাব এখানে দেখা যাবে।</p></div>';
      if (couple.nextDate) {
        var left = AG.dayDiff(couple.nextDate, AG.todayStr()), pct = left < 0 ? 0 : Math.min(1, 1 - left / 60), C = 2 * Math.PI * 28;
        h += '<div class="panel countdown"><div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="7"/><circle cx="32" cy="32" r="28" fill="none" stroke="#e0457f" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"/></svg><b>' + (left >= 0 ? bn(left) : '০') + '</b></div><div><h3>' + esc(couple.nextTitle || 'বিশেষ দিন') + '</h3><p>' + (left > 0 ? 'আর ' + bn(left) + ' দিন বাকি, ' : left === 0 ? 'আজই সেই দিন, ' : 'দিনটি পেরিয়ে গেছে, ') + esc(AG.fmtDate(couple.nextDate)) + '</p></div></div>';
      }
      $('daysInfo').innerHTML = h;
      var a = document.activeElement, put = function (id, v) { var el = $(id); if (el !== a) el.value = v || ''; };
      put('sinceIn', couple.since); put('nextTitleIn', couple.nextTitle); put('nextDateIn', couple.nextDate);
    }
    function sendGesture(k) {
      AG.burst([GEST[k][0], '💗']);
      sendMsg('', 'gesture', { g: k }).then(function (ok) { if (ok) toast(GEST[k][1] + ' পাঠানো হয়েছে'); });
    }

    /* ---------- চ্যাট ---------- */
    function renderChat() {
      var pn = partnerName();
      $('chatName').textContent = pn; $('chatAv').textContent = AG.initial(pn);
      var box = $('msgs');
      var near = document.body.scrollHeight - window.scrollY - window.innerHeight < 240;
      if (!msgs.length) { box.innerHTML = '<div class="empty">' + AG.mascot(1, 110) + '<h3>প্রথম কথাটা তুমিই বলো</h3><p>নিচের ছোট কথাগুলোর একটা চাপলেও হবে।</p></div>'; return; }
      var h = '', lastDay = '';
      msgs.forEach(function (m) {
        var d = AG.dayLabel(m.at);
        if (d !== lastDay) { h += '<div class="day">' + esc(d) + '</div>'; lastDay = d; }
        var mine = m.uid === me, kind = m.kind || 'text', isNew = rendered[m.id] ? '' : ' new';
        rendered[m.id] = 1;
        if (kind === 'gesture' && GEST[m.g]) {
          h += '<div class="msg gesture' + isNew + '" data-id="' + esc(m.id) + '" style="justify-self:' + (mine ? 'end' : 'start') + '"><span class="big">' + GEST[m.g][0] + '</span><small>' + (mine ? 'তুমি ' : esc(nameOf(m.uid)) + ' ') + GEST[m.g][2] + (mine ? ' পাঠিয়েছ · ' : ' পাঠিয়েছেন · ') + esc(AG.fmtTime(m.at)) + '</small></div>';
          return;
        }
        var audio = m.audio ? '<audio controls preload="none" src="' + esc(m.audio) + '"></audio>' : '';
        h += '<div class="msg ' + (mine ? 'me' : 'them') + (kind === 'love' ? ' love' : '') + (kind === 'call' ? ' call' : '') + isNew + '" data-id="' + esc(m.id) + '">' + audio + (m.text ? esc(m.text) : '') + (kind === 'call' && m.text && m.text.indexOf('মিসড') === 0 && Date.now() - m.at < 864e5 ? '<button type="button" class="recall" data-recall="' + (m.text.indexOf('ভিডিও') > -1 ? 'video' : 'audio') + '">↩ ফিরতি কল</button>' : '') + (kind === 'call' ? '' : '<time>' + esc(AG.fmtTime(m.at)) + (mine ? tick(m) : '') + '</time>') + (m.loved ? '<span class="heart">' + ic('heart', 22, true) + '</span>' : '') + '</div>';
      });
      var lm = msgs[msgs.length - 1]; if (lm && lm.uid === me) h += lastStatus();
      box.innerHTML = h;
      if (!chatInit || near) { chatInit = true; setTimeout(function () { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 30); }
    }
    $('msgSend').innerHTML = ic('send', 19); $('micBtn').innerHTML = ic('mic', 19); $('recSend').innerHTML = ic('send', 19);
    $('callAudio').innerHTML = ic('phone', 19); $('callVideo').innerHTML = ic('video', 19);
    Array.prototype.forEach.call(document.querySelectorAll('[data-back]'), function (b) { b.innerHTML = ic('back', 20); });
    $('callBtnV').innerHTML = ic('video', 22) + ' ভিডিও কল করো'; $('callBtnA').innerHTML = ic('phone', 22) + ' অডিও কল করো';
    $('quick').innerHTML = QUICK.map(function (q) { return '<button class="chip" type="button">' + esc(q) + '</button>'; }).join('');
    $('quick').onclick = function (e) { var c = e.target.closest('.chip'); if (c) sendMsg(c.textContent); };
    var msgInput = $('msgInput');
    msgInput.oninput = function () { AG.autoGrow(msgInput); };
    function doSend() { var t = msgInput.value; if (!t.trim()) return; sendMsg(t).then(function (ok) { if (ok) { msgInput.value = ''; AG.autoGrow(msgInput); } }); }
    $('msgSend').onclick = doSend;
    msgInput.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); doSend(); } };
    $('msgs').ondblclick = function (e) {
      var m = e.target.closest('.msg'); if (!m) return;
      var cur = msgs.filter(function (x) { return x.id === m.dataset.id; })[0]; if (!cur) return;
      S.update('messages', cur.id, { loved: !cur.loved }).catch(fail);
    };
    $('callAudio').onclick = function () { calls.audio(); };
    $('callVideo').onclick = function () { calls.video(); };

    /* ভয়েস মেসেজ */
    var rec = null, recChunks = [], recTimer = null, recStart = 0, recCancelled = false;
    function recBegin() {
      if (rec) return;
      if (!navigator.mediaDevices || !window.MediaRecorder) { toast('এখানে ভয়েস রেকর্ড চলে না। APK অ্যাপে চলবে'); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
        var mime = types.filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0] || '';
        recChunks = []; recCancelled = false;
        rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 });
        rec.ondataavailable = function (e) { if (e.data.size) recChunks.push(e.data); };
        rec.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          clearInterval(recTimer); $('rec').classList.remove('on'); $('field').style.display = '';
          var blob = new Blob(recChunks, { type: rec.mimeType || 'audio/webm' }); rec = null;
          if (recCancelled || blob.size < 800) return;
          if (blob.size > 700000) { toast('ভয়েসটা বড় হয়ে গেছে। ছোট করে রেকর্ড করো'); return; }
          var fr = new FileReader(); fr.onload = function () { sendMsg('', 'voice', { audio: fr.result }); }; fr.readAsDataURL(blob);
        };
        rec.start(); recStart = Date.now();
        $('field').style.display = 'none'; $('rec').classList.add('on');
        recTimer = setInterval(function () {
          var s = Math.floor((Date.now() - recStart) / 1000);
          $('recT').textContent = AG.bnStr(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
          if (s >= 60 && rec) rec.stop();
        }, 500);
      }).catch(function () { toast('মাইক্রোফোনের অনুমতি দাও'); });
    }
    $('micBtn').onclick = recBegin;
    $('recSend').onclick = function () { if (rec) rec.stop(); };
    $('recCancel').onclick = function () { recCancelled = true; if (rec) rec.stop(); };

    /* ---------- সহকারী (নিজস্ব, কী লাগে না) ---------- */
    var aiTurns = [], aiBusy = false;
    try { aiTurns = JSON.parse(store.get('ag-ai', '[]')).slice(-20); } catch (e) { aiTurns = []; }
    var saveAi = function () { store.set('ag-ai', JSON.stringify(aiTurns.slice(-20))); };
    function renderAi() {
      var box = $('aiLog');
      if (!aiTurns.length && !aiBusy) { box.innerHTML = '<div class="empty">' + AG.mascot(7, 110) + '<h3>কী লিখে দেব বলো?</h3><p>নিচের একটা চাপো, বা নিজের মতো লেখো।</p></div>'; return; }
      var h = '';
      aiTurns.forEach(function (t, i) {
        if (t.role === 'user') h += '<div class="bub u">' + esc(t.content) + '</div>';
        else h += '<div class="bub a">' + esc(t.content) + '<div class="bub-actions"><button class="btn" type="button" data-act="send" data-i="' + i + '">চ্যাটে পাঠাও</button><button class="btn ghost" type="button" data-act="copy" data-i="' + i + '">কপি</button></div></div>';
      });
      if (aiBusy) h += '<div class="bub a"><span class="thinking"><i></i><i></i><i></i></span></div>';
      box.innerHTML = h;
    }
    var PROV = {
      gemini: { n: 'Gemini', model: 'gemini-2.5-flash', url: 'https://aistudio.google.com/apikey', free: 'বিনামূল্যে' },
      groq: { n: 'Groq', model: 'llama-3.3-70b-versatile', base: 'https://api.groq.com/openai/v1', url: 'https://console.groq.com/keys', free: 'বিনামূল্যে, খুব দ্রুত' },
      grok: { n: 'Grok (xAI)', model: 'grok-4', base: 'https://api.x.ai/v1', url: 'https://console.x.ai', free: 'টাকা লাগে' }
    };
    function aiProv() { var p = store.get('ag-prov', 'gemini'); return PROV[p] ? p : 'gemini'; }
    function aiKey(p) { return p === 'gemini' ? store.get('ag-key') : store.get('ag-key-' + p); }
    function aiModel(p) { return store.get('ag-model-' + p) || (p === 'gemini' && store.get('ag-model')) || PROV[p].model; }
    var SYS = 'তুমি "আমাদের ঘর" অ্যাপের বুদ্ধিমান সহকারী, একটা শক্তিশালী চ্যাটবটের মতো। যেকোনো বিষয়ে সাহায্য করো: ভালোবাসার বার্তা, কবিতা, পরামর্শ, পড়াশোনা, গণিত, কোড, রান্না, স্বাস্থ্যের সাধারণ তথ্য, ভ্রমণ, লেখালেখি, অনুবাদ, যা-ই হোক। উত্তর হবে স্পষ্ট, সঠিক আর কাজের। ব্যবহারকারী যে ভাষায় লেখে সেই ভাষায় উত্তর দাও, বাংলায় লিখলে সহজ আন্তরিক বাংলায়। প্রয়োজন হলে ধাপে ধাপে বা বিস্তারিত বলো, নইলে ছোট রাখো। ভাষা সবসময় শালীন। না জানলে সোজাসুজি বলো, বানিয়ে বোলো না। ';
    function askLLM(text, key, prov) {
      var P = PROV[prov], model = aiModel(prov);
      var sys = SYS + 'ব্যবহারকারীর ডাকনাম: ' + myName() + '। সঙ্গীর ডাকনাম: ' + partnerName() + '। দরকার না হলে নাম টানবে না।';
      var turns = aiTurns.slice(-16).map(function (t) { return { role: t.role === 'user' ? 'user' : 'assistant', content: String(t.content).split('\n\n(এটা')[0] }; });
      var req;
      if (prov === 'gemini') {
        req = fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: turns.map(function (t) { return { role: t.role === 'user' ? 'user' : 'model', parts: [{ text: t.content }] }; }) })
        });
      } else {
        req = fetch(P.base + '/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
          body: JSON.stringify({ model: model, messages: [{ role: 'system', content: sys }].concat(turns), temperature: 0.7 })
        });
      }
      return req.then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) { var em = (j.error && (j.error.message || j.error)) || ''; var e = new Error(typeof em === 'string' ? em : 'x'); e.status = r.status; throw e; }
          var o = prov === 'gemini' ? ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map(function (x) { return x.text || ''; }).join('') : ((j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '');
          o = String(o).trim(); if (!o) throw new Error('empty'); return o;
        });
      });
    }
    function aiErr(e) {
      var s = e && e.status;
      if (s === 400 || s === 401 || s === 403) return 'কীটা ঠিক মনে হচ্ছে না বা এই মডেলের অনুমতি নেই। সেটিং ও সজ্জায় "স্মার্ট উত্তর" অংশে কী আর মডেলের নাম আবার দেখো।';
      if (s === 404) return 'মডেলের নামটা মেলেনি। সেটিংয়ে মডেলের নামটা ঠিক করো বা ফাঁকা রাখো।';
      if (s === 429) return 'আজকের বিনামূল্যের সীমা শেষ বা অনেক দ্রুত পাঠানো হয়েছে। একটু পরে আবার চেষ্টা করো।';
      if (!navigator.onLine) return 'ইন্টারনেট নেই। নেট এলে আবার লিখো।';
      return 'এখন উত্তর আনা যাচ্ছে না (' + ((e && e.message) ? String(e.message).slice(0, 80) : 'অজানা সমস্যা') + ')। একটু পরে আবার চেষ্টা করো।';
    }
    function askAi(text) {
      text = String(text || '').trim();
      if (!text || aiBusy) return;
      aiTurns.push({ role: 'user', content: text }); saveAi();
      aiBusy = true; renderAi(); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      var ctx = { me: myName() === 'তুমি' ? '' : myName(), partner: partnerName() === 'প্রিয় মানুষ' ? '' : partnerName() };
      var prov = aiProv(), key = aiKey(prov), useLlm = !!key && !S.demo;
      var local = useLlm ? null : AG.Assistant.reply(text, ctx);
      var done = function (out) { aiTurns.push({ role: 'assistant', content: out }); saveAi(); aiBusy = false; renderAi(); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); };
      if (local) { setTimeout(function () { done(local.text); }, 700 + Math.random() * 500); return; }
      if (useLlm) { askLLM(text, key, prov).then(done, function (e) { done(aiErr(e)); }); return; }
      setTimeout(function () { done(AG.Assistant.fallback()); }, 500);
    }
    $('aiSend').innerHTML = ic('send', 19);
    $('aiQuick').innerHTML = AG.Assistant.quick.map(function (q, i) { return '<button class="chip" type="button" data-i="' + i + '">' + esc(q[0]) + '</button>'; }).join('');
    $('aiQuick').onclick = function (e) { var c = e.target.closest('.chip'); if (c) askAi(AG.Assistant.quick[+c.dataset.i][1]); };
    var aiInput = $('aiInput');
    aiInput.oninput = function () { AG.autoGrow(aiInput); };
    function aiGo() { var t = aiInput.value; if (!t.trim()) return; aiInput.value = ''; AG.autoGrow(aiInput); askAi(t); }
    $('aiSend').onclick = aiGo;
    aiInput.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); aiGo(); } };
    $('aiLog').onclick = function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var t = aiTurns[+b.dataset.i]; if (!t) return;
      var txt = t.content.split('\n\n(এটা')[0];
      if (b.dataset.act === 'send') sendMsg(txt, 'love').then(function (ok) { if (ok) show('chat'); });
      else { try { navigator.clipboard.writeText(txt).then(function () { toast('কপি হয়েছে'); }, function () { toast('কপি করা যায়নি'); }); } catch (x) { toast('কপি করা যায়নি'); } }
    };

    /* ---------- সারপ্রাইজ ---------- */
    function useWall(id) {
      var w = AG.wall.list.filter(function (x) { return x.id === id; })[0]; if (!w) return;
      var want = w.dark ? 'dark' : (/url\(/.test(w.css) ? AG.theme.get() : 'light'); if (AG.theme.get() !== want) AG.theme.set(want);
      AG.wall.set(id); toast('ওয়ালপেপার বদলেছে');
    }
    var sTab = 'today';
    $('v-surprise').onclick = function (e) { var b = e.target.closest('button[data-t]'); if (b) { sTab = b.dataset.t; renderSurprise(); window.scrollTo(0, 0); } };
    function renderSurprise() {
      Array.prototype.forEach.call($('surTabs').querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.t === sTab)); });
      $('surToday').hidden = sTab !== 'today'; if (sTab === 'today') sur.render(); $('surShop').hidden = sTab !== 'shop'; if (sTab === 'shop') sur.renderShop(); $('surList').hidden = sTab !== 'list'; $('surSeal').hidden = sTab !== 'seal';
      var list = allIdeas(), done = list.filter(function (i) { return ideaState[i.id]; }).length, t = AG.todayStr();
      $('progBar').style.width = (list.length ? Math.round(done / list.length * 100) : 0) + '%';
      $('progTxt').textContent = bn(done) + '/' + bn(list.length);
      $('ideas').innerHTML = list.map(function (i) { return '<button class="idea' + (ideaState[i.id] ? ' done' : '') + '" type="button" data-id="' + esc(i.id) + '" aria-pressed="' + (ideaState[i.id] ? 'true' : 'false') + '"><span class="tk">' + ic('check', 16) + '</span><span><b>' + esc(i.t) + '</b>' + (i.d ? '<small>' + esc(i.d) + '</small>' : '') + '</span></button>'; }).join('');
      $('sealedList').innerHTML = sealed.length ? sealed.slice().sort(function (a, b) { return a.unlock < b.unlock ? -1 : 1; }).map(function (s) {
        var mine = s.uid === me, open = s.unlock <= t;
        if (open) return '<div class="seal"><small>' + esc(nameOf(s.uid)) + ' লিখেছেন, ' + esc(AG.fmtDate(s.unlock)) + '-এর জন্য</small><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p></div>';
        return '<div class="seal locked"><small>' + (mine ? 'তুমি লিখেছ' : esc(nameOf(s.uid)) + ' একটা গোপন বার্তা রেখেছেন') + '</small><h3>' + ic('lock', 18) + ' ' + esc(mine ? s.title : 'এখনো খোলার সময় হয়নি') + '</h3><small>খুলবে ' + esc(AG.fmtDate(s.unlock)) + ', আর ' + bn(Math.max(1, AG.dayDiff(s.unlock, t))) + ' দিন বাকি</small>' + (mine ? '<div><button class="btn ghost" type="button" data-del="' + esc(s.id) + '">মোছো</button></div>' : '') + '</div>';
      }).join('') : '<p class="help" style="text-align:center">এখনো কোনো গোপন বার্তা নেই।</p>';
    }
    $('ideas').onclick = function (e) {
      var b = e.target.closest('.idea'); if (!b) return;
      var id = b.dataset.id, now = !ideaState[id];
      ideaState[id] = now; renderSurprise();
      if (now) AG.burst(['💗', '🌹']);
      S.set('ideaState', id, { done: now, by: me, at: Date.now() }).catch(function () { ideaState[id] = !now; renderSurprise(); fail(); });
    };
    $('ideaForm').onsubmit = function (e) {
      e.preventDefault(); var v = $('ideaIn').value.trim(); if (!v) return;
      S.add('myIdeas', { title: v, uid: me, at: Date.now() }).then(function () { $('ideaIn').value = ''; toast('যোগ হয়েছে'); }, fail);
    };
    $('sealDate').min = AG.todayStr();
    $('sealForm').onsubmit = function (e) {
      e.preventDefault();
      var t = $('sealTitle').value.trim(), x = $('sealText').value.trim(), d = $('sealDate').value;
      if (!t || !x || !d) { toast('শিরোনাম, বার্তা আর তারিখ, তিনটাই দাও'); return; }
      S.add('sealed', { uid: me, title: t, text: x, unlock: d, at: Date.now() }).then(function () { $('sealTitle').value = ''; $('sealText').value = ''; $('sealDate').value = ''; toast('তালা দেওয়া হয়েছে'); }, fail);
    };
    $('sealedList').onclick = function (e) { var b = e.target.closest('[data-del]'); if (b) S.remove('sealed', b.dataset.del).catch(fail); };

    /* ---------- নিভৃত ঘর ---------- */
    var secretOpen = false, secTab = 'hub', pinBuf = '', pinMode = '', pinTmp = '', kindSel = 'night';
    function hashPin(p) {
      try { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('ag:' + p)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }); }
      catch (e) { return Promise.resolve('x' + p); }
    }
    function renderSecret() {
      var el = $('secretBody');
      var saved = store.get('ag-pin', '');
      if (!secretOpen) {
        if (saved === 'none') { secretOpen = true; }
        else {
          if (!pinMode) pinMode = saved ? 'enter' : 'set';
          var title = pinMode === 'enter' ? 'পিন দাও' : pinMode === 'set' ? 'একটা ৪ সংখ্যার পিন বানাও' : 'আবার একই পিন দাও';
          el.innerHTML = '<div class="pin"><div class="medal">' + ic('lock', 24) + '</div><h3>' + title + '</h3><p class="help">এই অংশ শুধু তোমার ফোনে পিন দিয়ে তালা থাকবে।</p>' +
            '<div class="dots">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < pinBuf.length ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
            '<div class="pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-n="' + n + '">' + bn(n) + '</button>'; }).join('') + '<button type="button" data-n="x" aria-label="মোছো">⌫</button><button type="button" data-n="0">' + bn(0) + '</button><span></span></div>' +
            (pinMode === 'set' ? '<button class="btn ghost" type="button" id="noPin">পিন ছাড়াই ঢুকব</button>' : '') + '</div>';
          return;
        }
      }
      var far = AG.Mode.get() === 'far';
      if (far && secTab === 'poses') secTab = 'hub';
      var h;
      if (secTab === 'hub' || !secTab) {
        var mp = (typeof partnerId === 'function') ? partnerId() : null;
        var nHint = hints.filter(function (x) { return x.uid !== me && !x.response; }).length;
        var nPlan = plans.filter(function (x) { return x.uid !== me && (x.status || 'proposed') === 'proposed'; }).length;
        var wm0 = wishMap(), nMatch = AG.Intim.fantasy.concat(AG.Intim.poses, AG.Intim.khola || []).filter(function (x) { return wm0[x[0]] && wm0[x[0]].me && wm0[x[0]].pa; }).length;
        var hr = new Date().getHours(), greet = hr >= 22 || hr < 4 ? 'গভীর রাত, শুধু তোমরা দুজন' : hr >= 18 ? 'সন্ধ্যা নেমেছে, নিজেদের সময়' : hr >= 5 && hr < 12 ? 'সকালের আদুরে আলস্য' : 'দুপুরের চুপিচুপি ছুটি';
        var CARDS = [
          ['hints', '💌', 'চুপিচুপি ইঙ্গিত', 'কানে কানে একটা কথা', nHint, 'c1'],
          ['plans', '🕯️', 'রাতের পরিকল্পনা', 'সময় ঠিক করো, সাজাও', nPlan, 'c2'],
          ['fantasy', '🔥', 'গোপন কল্পনা', 'মনের লুকোনো ইচ্ছে', 0, 'c3'],
          ['poses', '💞', 'কাছে থাকলে', 'আদর আর ভঙ্গির ছোঁয়া', 0, 'c4'],
          ['dice', '🎲', 'রাতের খেলা', 'পাশা, সত্য-সাহস, কার্ড', 0, 'c5'],
          (window.AG_EDITION && AG_EDITION.khola === false ? null : ['khola', '🔞', 'খোলামেলা কথা', 'বিবাহিত দম্পতির খোলামেলা কথা', 0, 'c8']),
          (window.AG_EDITION && AG_EDITION.khola === false ? null : ['jana', '📚', 'জানা দরকার', 'স্বাস্থ্য, সচেতনতা, ইসলামি আদব', 0, 'c9']),
          ['match', '✨', 'আমাদের মিল', 'দুজনেরই পছন্দ যা', nMatch, 'c6'],
          ['remote', '🌙', 'দুজনে মিলে', 'মন পড়া, স্পর্শ, ছোট খেলা', 0, 'c7']
        ].filter(function (c) { return c && !(far && c[0] === 'poses'); });
        h = '<div class="sx-hero"><svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true"><defs><radialGradient id="sxm" cx=".35" cy=".35"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#ffd98a"/></radialGradient></defs><circle cx="60" cy="40" r="22" fill="url(#sxm)"/><circle cx="70" cy="34" r="19" fill="#2c1244"/><path d="M92 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe9a8"/><path d="M24 54l1.5 3.5 3.5 1.5-3.5 1.5L24 64l-1.5-3.5L19 59l3.5-1.5z" fill="#ffd7ec"/><path d="M100 56l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="#fff"/></svg><h2>আমাদের নিভৃত ঘর</h2><p>' + greet + '</p></div>' +
          AG.Mode.box() + '<div class="sx-chip">💎 আমার ডায়মন্ড: <b>' + bn(sur.total()) + '</b></div>' +
          '<div class="sx-grid">' + CARDS.map(function (c, i) { return '<button type="button" class="sx-card ' + c[5] + (i === CARDS.length - 1 && CARDS.length % 2 ? ' wide' : '') + '" data-open="' + c[0] + '"><span class="sx-em">' + c[1] + '</span><b>' + c[2] + '</b><small>' + c[3] + '</small>' + (c[4] ? '<i class="sx-bd">' + bn(c[4]) + '</i>' : '') + '</button>'; }).join('') + '</div>' +
          '<p class="sx-foot">এখানকার সবকিছু শুধু তোমাদের দুজনের জন্য 🤍</p>';
      } else {
        var NAMES = { hints: '💌 চুপিচুপি ইঙ্গিত', plans: '🕯️ রাতের পরিকল্পনা', fantasy: '🔥 গোপন কল্পনা', poses: '💞 কাছে থাকলে', dice: '🎲 রাতের খেলা', khola: '🔞 খোলামেলা কথা', jana: '📚 জানা দরকার', match: '✨ আমাদের মিল', remote: '🌙 দুজনে মিলে' };
        var LEAD = { jana: 'সচেতনতা আর জ্ঞান, একসাথে পড়ো। এটা সাধারণ তথ্য, ডাক্তারের বিকল্প নয়', hints: 'সঙ্গীর পর্দায় চুপিচুপি পৌঁছে যাবে', plans: 'সঙ্গী রাজি, আরেকদিন বা এখন নয় জানাবেন', fantasy: 'ভালো লাগলে 🔥 চাপো। সঙ্গীও বাছলে "আমাদের মিল"-এ দেখা যাবে', poses: 'ভালো লাগলে 🔥 চাপো। না হলে অল্প 💎 দিয়ে অন্যটা', dice: 'সব খেলা দুজনের ফোনে একসাথে দেখা যায়', khola: 'লজ্জা নয়, কথা বললেই ভালোবাসা গভীর হয়। শুধু স্বামী-স্ত্রীর জন্য', match: 'দুজনেই যেটা চেয়েছেন, শুধু সেটাই এখানে আসে', remote: 'দূর থেকেও একসাথে খেলা যায়' };
        h = '<div class="sx-bar"><button type="button" class="sx-back" data-hubback>← নিভৃত ঘর</button><span>' + NAMES[secTab] + '</span></div><p class="sx-lead">' + LEAD[secTab] + '</p>';
        if (secTab === 'hints') h += secHints(); else if (secTab === 'plans') h += secPlans(); else if (secTab === 'fantasy') h += secIdeas('fantasy'); else if (secTab === 'poses') h += secIdeas('poses'); else if (secTab === 'khola') h += secKhola(); else if (secTab === 'jana') h += secJana(); else if (secTab === 'dice') h += secDice(); else if (secTab === 'remote') h += '<div id="secRemote"></div>'; else h += secMatch();
      }
      el.innerHTML = h; $('v-secret').classList.toggle('sx-in', secTab !== 'hub' && secretOpen);
      if (secTab === 'remote') { play.mount($('secRemote')); play.render(); }
      secTick();
    }
    function respBtns(kind, id) { return '<div class="chips">' + Object.keys(RESP).map(function (k) { return '<button class="chip" type="button" data-resp="' + k + '" data-kind="' + kind + '" data-id="' + esc(id) + '">' + RESP[k][1] + '</button>'; }).join('') + '</div>'; }
    function hintIdx() {
      var n = AG.Intim.whisper.length;
      if (!hintPick) { hintPick = []; while (hintPick.length < 3) { var r = Math.floor(Math.random() * n); if (hintPick.indexOf(r) < 0) hintPick.push(r); } }
      return hintPick;
    }
    function secHints() {
      var h = '<div class="panel stack"><div class="sx-step"><i>১</i>নিজের মতো লেখো</div>' +
        '<textarea class="input" id="hintIn" rows="3" maxlength="200" placeholder="নিজের মতো করে লেখো"></textarea><button class="btn" type="button" id="hintSend">' + ic('send', 18) + ' ইঙ্গিত পাঠাও</button></div>' +
        '<div class="panel stack" style="margin-top:14px"><div class="sx-step"><i>২</i>অথবা একটা বেছে নাও</div><div class="picks">' + hintIdx().map(function (i) { var x = AG.Intim.whisper[i]; return [x, i]; }).map(function (xi) { var x = xi[0], i = xi[1]; return '<button class="pick" type="button" data-hint="' + i + '"><span class="tag">' + HEAT[x[0]] + ' ' + x[0] + '</span><span>' + esc(x[1]) + '</span></button>'; }).join('') + '</div><button class="btn ghost" type="button" id="hintMore">🔄 অন্য ইঙ্গিত দেখাও (💎১)</button></div><div class="stack" style="margin-top:14px">';
      var list = hints.slice().sort(function (a, b) { return b.at - a.at; });
      h += '<div class="sx-step out"><i>৩</i>আমাদের ইঙ্গিত</div>';
      if (!list.length) h += '<p class="help" style="text-align:center">এখনো কোনো ইঙ্গিত নেই।</p>';
      list.forEach(function (x) {
        var mine = x.uid === me;
        h += '<div class="hint-card' + (mine ? ' mine' : '') + '"><small>' + (mine ? 'তুমি পাঠিয়েছ' : esc(nameOf(x.uid)) + ' পাঠিয়েছেন') + ' · ' + esc(AG.fmtTime(x.at)) + ' · ' + esc(AG.dayLabel(x.at)) + '</small><p class="t">' + esc(x.text) + '</p>';
        if (x.response) h += '<div><span class="pillst ' + x.response + '">' + (mine ? esc(nameOf(partnerId())) + ': ' : 'তুমি: ') + RESP[x.response][0] + '</span></div>';
        else if (!mine) h += respBtns('hint', x.id);
        else h += '<div><span class="pillst wait">উত্তরের অপেক্ষায়</span></div>';
        h += '</div>';
      });
      return h + '</div>';
    }
    function secPlans() {
      var h = '<div class="panel stack"><div class="sx-step"><i>১</i>কী চাও বেছে নাও</div>' +
        '<div class="kinds">' + KINDS.map(function (k) { return '<button class="kind" type="button" data-kind="' + k[0] + '" aria-pressed="' + (kindSel === k[0]) + '"><b>' + k[1] + '</b><small>' + k[2] + '</small></button>'; }).join('') + '</div>' +
        '<div class="sx-step"><i>২</i>কখন</div><label class="lbl"><input class="input" id="planWhen" type="datetime-local"></label>' +
        '<div class="sx-step"><i>৩</i>ছোট একটা কথা <small>(ইচ্ছে হলে)</small></div><label class="lbl"><input class="input" id="planNote" maxlength="120" placeholder="যেমন: সুগন্ধি তেল আমি আনব"></label>' +
        '<button class="btn" type="button" id="planSend">প্রস্তাব পাঠাও</button></div><div class="stack" style="margin-top:12px">';
      var list = plans.slice().sort(function (a, b) { return b.at - a.at; });
      h += '<div class="sx-step out"><i>✦</i>আমাদের প্রস্তাবগুলো</div>';
      if (!list.length) h += '<p class="help" style="text-align:center">এখনো কোনো পরিকল্পনা নেই।</p>';
      list.forEach(function (p) {
        var mine = p.uid === me, st = PLAN_ST[p.status || 'proposed'] || PLAN_ST.proposed;
        h += '<div class="hint-card' + (mine ? ' mine' : '') + '"><small>' + (mine ? 'তোমার প্রস্তাব' : esc(nameOf(p.uid)) + '-র প্রস্তাব') + '</small><p class="t">' + esc(p.title) + '</p><small>' + esc(p.when ? AG.fmtWhen(p.when) : 'সময় ঠিক হয়নি') + '</small>' + (p.note ? '<p>' + esc(p.note) + '</p>' : '') +
          '<div><span class="pillst ' + st[0] + '">' + st[1] + '</span>' + (p.reply ? ' <small>' + esc(p.reply) + '</small>' : '') + '</div>';
        if (!mine && (p.status || 'proposed') === 'proposed') h += '<div class="chips"><button class="chip" type="button" data-pst="accepted" data-id="' + esc(p.id) + '">রাজি 💗</button><button class="chip" type="button" data-pst="postponed" data-id="' + esc(p.id) + '">আরেকদিন 🤍</button><button class="chip" type="button" data-pst="declined" data-id="' + esc(p.id) + '">এখন নয়</button></div>';
        h += '</div>';
      });
      return h + '</div>';
    }
    function wishMap() {
      var m = {};
      wishes.forEach(function (w) { if (w.id === 'sg_state' || (w.idea && w.idea.charAt(0) === '_')) return; var o = m[w.idea] || (m[w.idea] = {}); o[w.uid === me ? 'me' : 'pa'] = true; });
      return m;
    }
    function ideaCard(x, wm, hero) {
      var w = wm[x[0]] || {}, tip = x[4], both = w.me && w.pa;
      if (hero) return '<div class="idea-hero' + (both ? ' match' : '') + '"><span class="ih-em">' + x[1] + '</span><h2>' + esc(x[2]) + '</h2><p>' + esc(x[3]) + '</p>' + (tip ? '<span class="ih-tip">✦ ' + esc(tip) + '</span>' : '') + (both ? '<span class="pillst yes">দুজনেরই পছন্দ 🔥</span>' : '') + '</div>' +
        '<div class="ih-acts" style="grid-template-columns:1fr"><button class="btn big alt" type="button" data-cardkh="' + x[0] + '">🖼️ কার্ড-ছবি বানাও</button></div>' + '<div class="ih-acts"><button class="btn big want' + (w.me ? ' on' : '') + '" type="button" data-want="' + x[0] + '">' + (w.me ? '🔥 চেয়েছি ✓' : '🔥 আমি চাই') + '</button><button class="btn big alt" type="button" data-sendidea="' + x[0] + '">💌 সঙ্গীকে জানাই</button></div>';
      return '<div class="idea-card' + (both ? ' match' : '') + '"><div class="ic-h"><span class="em">' + x[1] + '</span><b>' + esc(x[2]) + '</b></div><p>' + esc(x[3]) + '</p>' + (tip ? '<small>✦ ' + esc(tip) + '</small>' : '') +
        '<div class="chips"><button class="chip want' + (w.me ? ' on' : '') + '" type="button" data-want="' + x[0] + '">' + (w.me ? '🔥 চেয়েছি' : '🔥 চাই') + '</button><button class="chip" type="button" data-sendidea="' + x[0] + '">💌 সঙ্গীকে জানাই</button>' + (both ? '<span class="pillst yes">দুজনেরই পছন্দ 🔥</span>' : '') + '</div></div>';
    }
    var ideaCur = {}, hintPick = null;
    function secIdeas(kind) {
      var wm = wishMap(), list = AG.Intim[kind];
      if (ideaCur[kind] == null) ideaCur[kind] = AG.Intim.deal ? Math.floor(Math.random() * list.length) : 0;
      var x = list[ideaCur[kind] % list.length];
      return '<div class="stack">' + ideaCard(x, wm, true) +
        '<button class="btn ghost" type="button" data-ideanext="' + kind + '">🔄 অন্যটা দেখাও (💎২)</button></div>';
    }
    function secJana() {
      if (window.AG_EDITION && AG_EDITION.khola === false) return '<div class="empty"><p>এই অংশ এই সংস্করণে নেই।</p></div>';
      var ok = false; try { ok = localStorage.getItem('ag-adult') === '1'; } catch (e) {}
      if (!ok) return secKhola();
      var L = AG.Intim.jana || [], groups = [], g = {}, h = '<div class="stack jn">';
      L.forEach(function (x) { if (!g[x[3]]) { g[x[3]] = []; groups.push(x[3]); } g[x[3]].push(x); });
      groups.forEach(function (n) {
        h += '<h4 class="jn-h">' + esc(n) + '</h4>';
        g[n].forEach(function (x) { h += '<div class="jn-d"><button type="button" class="jn-s" data-jn="1"><span>' + x[1] + '</span><b>' + esc(x[2]) + '</b></button><p>' + esc(x[4]) + '</p><button type="button" class="chip cardbtn" data-cardjn="' + x[0] + '">🖼️ কার্ড বানাও</button></div>'; });
      });
      return h + '<p class="jn-note">এখানকার তথ্য সাধারণ জ্ঞানের জন্য। নিজের শরীরের সমস্যায় ডাক্তার আর দ্বীনি বিষয়ে নির্ভরযোগ্য আলেমের পরামর্শ নাও।</p></div>';
    }
    function secKhola() {
      if (window.AG_EDITION && AG_EDITION.khola === false) return '<div class="empty"><p>এই অংশ এই সংস্করণে নেই।</p></div>';
      var ok = false; try { ok = localStorage.getItem('ag-adult') === '1'; } catch (e) {}
      if (!ok) return '<div class="panel stack sx-gate"><div class="se-em">🔞</div><h3>শুধু বিবাহিত দম্পতির জন্য</h3><p>এখানে স্বামী-স্ত্রীর ভালোবাসা নিয়ে সরাসরি, সহজ ভাষায় কথা আছে। এটা আল্লাহর দেওয়া বৈধ সম্পর্কের আনন্দ আর বোঝাপড়া বাড়ানোর জন্য, অন্য কারও জন্য নয়।</p><ul class="sx-rules"><li>আমরা দুজন বৈধভাবে বিবাহিত স্বামী-স্ত্রী</li><li>দুজনেরই সম্মতি আর আরাম আগে</li><li>একজন "না" বা "থামো" বললে সেটাই শেষ কথা</li><li>এই ঘরের কথা বা ছবি বাইরে কাউকে বলব না</li></ul><button class="btn big want" type="button" data-adult="1">হ্যাঁ, আমরা বিবাহিত স্বামী-স্ত্রী</button></div>';
      return secIdeas('khola');
    }
    var tInt = null, tDoneFor = 0;
    var GAMES = [['dice', '🎲 পাশা'], ['truth', '💬 সত্য'], ['dare', '🎯 সাহস'], ['never', '🙈 আমি কখনো'], ['scratch', '🎟️ লুকানো কার্ড'], ['timer', '⏱️ ঘড়ি-খেলা']];
    /* দুজনের খেলা একটাই ভাগ-করা নথিতে থাকে, তাই দুই ফোনে একসাথে একই জিনিস দেখায় */
    function sg() { var w = wishes.filter(function (x) { return x.id === 'sg_state'; })[0]; return w || {}; }
    function sgSet(p) {
      var c = sg(), d = { idea: '_sg', uid: me, at: Date.now(), game: c.game || 'dice', cards: c.cards || {}, turn: c.turn || 'h', dice: c.dice || null, scr: c.scr || {}, tm: c.tm || null };
      Object.keys(p).forEach(function (k) { d[k] = p[k]; });
      return S.set('wishes', 'sg_state', d).catch(fail);
    }
    function gameCard(txt, label) {
      return '<div class="game-card"><small>' + label + '</small><p>' + esc(txt) + '</p></div>';
    }
    function tmrText(end) { var r = Math.max(0, Math.round((end - Date.now()) / 1000)); return bn(String(r / 60 | 0).padStart(2, '0')) + ':' + bn(String(r % 60).padStart(2, '0')); }
    function tmrView(tm) { if (!tm) return ''; var T = AG.Intim.timerL()[tm.i]; if (!T) return ''; if (tm.end > Date.now()) return tmrText(tm.end); if (tm.end > 0) return 'সময় শেষ 💗'; return bn(T[1] / 60 | 0) + ':০০'; }
    function secTick() {
      clearInterval(tInt); var tm = sg().tm; if (secTab !== 'dice' || !tm || !(tm.end > 0)) return;
      tInt = setInterval(function () {
        var el = $('tmr'), t2 = sg().tm; if (!t2 || !(t2.end > 0) || secTab !== 'dice') { clearInterval(tInt); return; }
        if (el) el.textContent = tmrView(t2);
        if (Date.now() >= t2.end) { clearInterval(tInt); if (tDoneFor !== t2.end) { tDoneFor = t2.end; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (x) {} toast('সময় শেষ 💗'); } }
      }, 500);
    }
    function secDice() {
      var st = sg(), game = st.game || 'dice', cards = st.cards || {}, turn = st.turn || 'h', scrS = st.scr || {}, dice = st.dice;
      var h = '<div class="tabs sub" id="gameTabs">' + GAMES.map(function (g) { return '<button type="button" data-game="' + g[0] + '" aria-pressed="' + (game === g[0]) + '">' + g[1] + '</button>'; }).join('') + '</div><div class="panel stack dicebox">';
      if (game === 'dice') {
        h += '<h3>আজ রাতের পাশা</h3><p class="help">কোথায়, কী আর কেমন করে, পাশা ঠিক করে দেবে।</p>';
        if (dice) h += '<div class="dice-res"><div><small>কোথায়</small><b>' + esc(dice.where) + '</b></div><div><small>কী</small><b>' + esc(dice.what) + '</b></div><div><small>কেমন করে</small><b>' + esc(dice.twist) + '</b></div></div>';
        h += '<button class="btn" type="button" id="diceRoll">🎲 পাশা ঘোরাও</button>';
      } else if (game === 'scratch') {
        var L = AG.Intim.scratchL();
        h += '<h3>লুকানো কার্ড</h3><p class="help">যেকোনো একটা কার্ড চাপো। ভেতরে কী আছে, সেটাই আজ রাতের খেলা।</p><div class="stack">' + L.map(function (t, i) { return scrS[i] ? '<div class="sc open"><span>' + esc(t) + '</span></div>' : ''; }).join('') + '</div><div class="scratch">' +
          L.map(function (t, i) { return scrS[i] ? '' : '<button type="button" class="sc" data-sc="' + i + '" aria-label="কার্ড ' + bn(i + 1) + '">' + ic('heart', 22, true) + '<b>' + bn(i + 1) + '</b></button>'; }).join('') + '</div>' +
          (Object.keys(scrS).length ? '<button class="btn ghost" type="button" id="scReset">আবার সব ঢাকো</button>' : '');
      } else if (game === 'timer') {
        var T = AG.Intim.timerL(), tm = st.tm, c = tm ? tm.i : null;
        h += '<h3>ঘড়ি-খেলা</h3><p class="help">একটা চ্যালেঞ্জ উঠবে, ঘড়ি চালু করো। দুজনের ফোনেই ঘড়ি চলবে, শেষে ফোন কাঁপবে।</p>';
        if (c != null && T[c]) h += gameCard(T[c][2], 'সময়: ' + T[c][0]) + '<div class="tmr" id="tmr">' + tmrView(tm) + '</div>';
        h += '<button class="btn" type="button" id="timerPick">' + (c == null ? '🎲 একটা চ্যালেঞ্জ তোলো' : '🔄 অন্যটা (💎২)') + '</button>' + (c != null ? '<button class="btn ghost" type="button" id="timerGo">▶ ঘড়ি চালু</button>' : '');
      } else {
        var lab = { truth: 'সত্য বলো', dare: 'সাহস দেখাও', never: 'আমি কখনো…' }[game], c2 = cards[game];
        var mineT = turn === myRole(), who = RL[turn][0] + ' ' + RL[turn][1] + 'র পালা' + (mineT && AG.Mode.get() !== 'same' ? ' (তুমি)' : '');
        h += '<h3>' + { truth: 'সত্য', dare: 'সাহস', never: 'আমি কখনো' }[game] + '</h3><div class="turnbar ' + turn + '">' + who + '</div><p class="help">' + { truth: 'যার পালা, তিনি সত্যি উত্তর দেবেন।', dare: 'যার পালা, তিনিই এটা করবেন।', never: 'যিনি করেছেন, তিনি নিজে নিজে একটা আঙুল নামাবেন।' }[game] + '</p>';
        if (c2) h += gameCard(c2, lab);
        h += c2 ? '<button class="btn" type="button" id="cardDone">✅ হয়ে গেছে, ' + RL[turn === 'h' ? 'w' : 'h'][1] + 'র পালা</button><button class="btn ghost" type="button" id="cardChange">🔄 পছন্দ হয়নি, বদলাও (💎২)</button>' : '<button class="btn" type="button" id="cardNext">🎴 কার্ড তোলো</button>';
      }
      return h + '</div>';
    }
    function secMatch() {
      var wm = wishMap(), all = AG.Intim.fantasy.concat(AG.Intim.poses, AG.Intim.khola || []);
      var mine = all.filter(function (x) { return wm[x[0]] && wm[x[0]].me; }).length;
      var both = all.filter(function (x) { return wm[x[0]] && wm[x[0]].me && wm[x[0]].pa; });
      var h = '<div class="sx-chip">তুমি এ পর্যন্ত ' + bn(mine) + 'টা বেছেছ · মিল ' + bn(both.length) + 'টা</div><div class="stack" style="margin-top:12px">';
      if (!both.length) h += '<div class="empty sx-empty"><div class="se-em">💞</div><h3>মিল এখনো খালি</h3><p>তুমি আর সঙ্গী, দুজনেই একই জিনিসে 🔥 চাপলে সেটা এখানে জ্বলে উঠবে।</p><div class="ih-acts"><button class="btn big want" type="button" data-open="fantasy">🔥 কল্পনা দেখো</button>' + (AG.Mode.get() === 'far' ? '' : '<button class="btn big alt" type="button" data-open="poses">💞 কাছে থাকলে</button>') + '</div></div>';
      both.forEach(function (x) { h += ideaCard(x, wm); });
      return h + '</div>';
    }
    $('v-secret').onclick = function (e) {
      var inx = e.target.closest('[data-ideanext]');
      if (inx) { if (!chargeChange(2)) return; var k = inx.dataset.ideanext, L = AG.Intim[k].length, c = ideaCur[k], nx; do { nx = Math.floor(Math.random() * L); } while (L > 1 && nx === c); ideaCur[k] = nx; renderSecret(); return; }
      if (e.target.closest('#hintMore')) { if (!chargeChange(1)) return; hintPick = null; var old = hintIdx().slice(); renderSecret(); return; }
      if (e.target.closest('[data-seclock]')) { show('home'); return; }
      var wb = e.target.closest('[data-want]');
      if (wb) { var wid = wb.dataset.want + '_' + me, hasIt = wishes.some(function (w) { return w.id === wid; }); (hasIt ? S.remove('wishes', wid) : S.set('wishes', wid, { idea: wb.dataset.want, uid: me, at: Date.now() })).catch(fail); return; }
      var sb = e.target.closest('[data-sendidea]');
      if (sb) { var it = AG.Intim.fantasy.concat(AG.Intim.poses, AG.Intim.khola || []).filter(function (x) { return x[0] === sb.dataset.sendidea; })[0]; if (it) S.add('hints', { uid: me, text: 'আজ রাতে চাই: ' + it[1] + ' ' + it[2], at: Date.now(), response: null }).then(function () { toast('জানানো হয়েছে'); AG.burst(['🔥']); }, fail); return; }
      var gt = e.target.closest('#gameTabs [data-game]'); if (gt) { sgSet({ game: gt.dataset.game }); return; }
      var sc = e.target.closest('[data-sc]'); if (sc) { var so = Object.assign({}, sg().scr || {}); so[sc.dataset.sc] = 1; try { navigator.vibrate && navigator.vibrate(40); } catch (x) {} sgSet({ scr: so }); return; }
      if (e.target.closest('#scReset')) { sgSet({ scr: {} }); return; }
      if (e.target.closest('#cardNext')) { var g1 = sg().game || 'dice', c1 = Object.assign({}, sg().cards || {}); c1[g1] = AG.Intim.deal(g1, sg().turn || 'h'); sgSet({ cards: c1 }); return; }
      if (e.target.closest('#cardChange')) { if (!chargeChange(2)) return; var g2 = sg().game || 'dice', c2 = Object.assign({}, sg().cards || {}), t2 = sg().turn || 'h'; c2[g2] = AG.Intim.deal(g2, t2, c2[g2]); sgSet({ cards: c2 }); return; }
      if (e.target.closest('#cardDone')) { var g3 = sg().game || 'dice', c3 = Object.assign({}, sg().cards || {}), t3 = (sg().turn || 'h') === 'h' ? 'w' : 'h'; c3[g3] = AG.Intim.deal(g3, t3); sgSet({ turn: t3, cards: c3 }); return; }
      if (e.target.closest('#timerPick')) { if (sg().tm && !chargeChange(2)) return; sgSet({ tm: { i: Math.floor(Math.random() * AG.Intim.timerL().length), end: 0 } }); return; }
      if (e.target.closest('#timerGo') && sg().tm) { var tmo = sg().tm; sgSet({ tm: { i: tmo.i, end: Date.now() + AG.Intim.timerL()[tmo.i][1] * 1000 } }); return; }
      if (e.target.closest('#diceRoll')) { sgSet({ dice: { where: AG.pick(AG.Intim.dicePool().where), what: AG.pick(AG.Intim.dicePool().what), twist: AG.pick(AG.Intim.dicePool().twist) } }); return; }
      var n = e.target.closest('[data-n]');
      if (n) {
        var d = n.dataset.n;
        if (d === 'x') pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += d;
        renderSecret();
        if (pinBuf.length === 4) {
          var buf = pinBuf; pinBuf = '';
          hashPin(buf).then(function (hh) {
            if (pinMode === 'enter') { if (hh === store.get('ag-pin')) { secretOpen = true; AG.fx('unlock'); } else { toast('পিন মিলছে না'); } }
            else if (pinMode === 'set') { pinTmp = hh; pinMode = 'confirm'; }
            else if (pinMode === 'confirm') { if (hh === pinTmp) { store.set('ag-pin', hh); secretOpen = true; AG.fx('unlock'); toast('পিন ঠিক হয়েছে'); } else { toast('পিন মেলেনি, আবার বানাও'); pinMode = 'set'; } }
            renderSecret();
          });
        }
        return;
      }
      if (e.target.closest('#noPin')) { store.set('ag-pin', 'none'); secretOpen = true; AG.fx('unlock'); renderSecret(); return; }
      var t = e.target.closest('[data-open]'); if (t) { secTab = t.dataset.open; renderSecret(); window.scrollTo(0, 0); return; }
      var cjn = e.target.closest('[data-cardjn]'); if (cjn) { var jx = (AG.Intim.jana || []).filter(function (q) { return q[0] === cjn.getAttribute('data-cardjn'); })[0]; if (jx) AG.card.open({ id: jx[0], emoji: jx[1], title: jx[2], body: jx[4], tag: jx[3], note: 'সাধারণ তথ্য, ডাক্তার বা আলেমের বিকল্প নয়।' }); return; }
      var ckh = e.target.closest('[data-cardkh]'); if (ckh) { var kx = (AG.Intim.khola || []).filter(function (q) { return q[0] === ckh.getAttribute('data-cardkh'); })[0]; if (kx) AG.card.open({ id: kx[0], emoji: kx[1], title: kx[2], body: kx[3], tip: kx[4], tag: 'শুধু আমাদের জন্য', note: 'শুধু বিবাহিত দম্পতির জন্য।' }); return; }
      var jnb = e.target.closest('[data-jn]'); if (jnb) { jnb.parentNode.classList.toggle('open'); return; }
      if (e.target.closest('[data-adult]')) { try { localStorage.setItem('ag-adult', '1'); } catch (x) {} renderSecret(); return; }
      if (e.target.closest('[data-hubback]')) { secTab = 'hub'; renderSecret(); window.scrollTo(0, 0); return; }
      var hi = e.target.closest('[data-hint]'); if (hi) { var ta = $('hintIn'); ta.value = HINT_IDEAS[+hi.dataset.hint]; window.scrollTo({ top: 0, behavior: 'smooth' }); toast('উপরের ঘরে বসেছে, পাঠিয়ে দাও'); return; }
      if (e.target.closest('#hintSend')) {
        var v = $('hintIn').value.trim(); if (!v) { toast('একটা ইঙ্গিত লেখো বা বেছে নাও'); return; }
        S.add('hints', { uid: me, text: v, at: Date.now(), response: null }).then(function () { toast('ইঙ্গিত পাঠানো হয়েছে'); AG.burst(['💗']); }, fail); return;
      }
      var r = e.target.closest('[data-resp]'); if (r && r.dataset.kind === 'hint') { S.update('hints', r.dataset.id, { response: r.dataset.resp, responder: me }).then(function () { toast('উত্তর জানানো হয়েছে'); }, fail); return; }
      var k = e.target.closest('.kind'); if (k) { kindSel = k.dataset.kind; var w = $('planWhen') && $('planWhen').value, nt = $('planNote') && $('planNote').value; renderSecret(); if (w) $('planWhen').value = w; if (nt) $('planNote').value = nt; return; }
      if (e.target.closest('#planSend')) {
        var kd = KINDS.filter(function (x) { return x[0] === kindSel; })[0], when = $('planWhen').value;
        if (!when) { toast('কখন, সেটা দাও'); return; }
        S.add('plans', { uid: me, kind: kindSel, title: kd[1], when: when, note: $('planNote').value.trim(), at: Date.now(), status: 'proposed' }).then(function () { toast('প্রস্তাব পাঠানো হয়েছে'); }, fail); return;
      }
      var ps = e.target.closest('[data-pst]'); if (ps) { var rp = { accepted: 'আমিও অপেক্ষায় থাকব 💗', postponed: 'আরেকদিন করি, কেমন? 🤍', declined: 'আজ থাক, ভালোবাসি 🤍' }[ps.dataset.pst]; S.update('plans', ps.dataset.id, { status: ps.dataset.pst, reply: rp, responder: me }).then(function () { toast('জানানো হয়েছে'); }, fail); }
    };
    document.addEventListener('visibilitychange', function () { if (document.hidden && store.get('ag-pin') !== 'none') { secretOpen = false; pinMode = ''; pinBuf = ''; if (view === 'secret') renderSecret(); } });

    /* ---------- সাজ ও সেটিং ---------- */
    function renderWalls() {
      var cur = AG.wall.id(); if (cur === 'custom' && !AG.wall.hasImage()) cur = 'rose';
      var sn = AG.season(), swall = AG.wall.list.filter(function (x) { return x.id === sn.id; })[0];
      function card(w, label) {
        var lock = w.p && !sur.owns(w.id);
        return '<button class="wth' + (lock ? ' wlk' : '') + '" type="button" data-w="' + w.id + '" aria-pressed="' + (cur === w.id) + '" aria-label="' + esc(w.n) + '"><i style="background:' + (/^(grishmo|borsha|shorot|hemonto|shit|boshonto|auto)$/.test(w.id) && AG.seasonArt ? 'center top / cover no-repeat ' + AG.seasonArt(w.id === 'auto' ? sn.id : w.id).replace(/"/g, "'") : w.css) + ';background-size:' + (w.size || 'cover') + '"></i><span>' + (lock ? '🔒 ' : '') + esc(label || w.n) + (lock ? ' 💎' + bn(w.p) : '') + '</span></button>';
      }
      function pick(ids) { return ids.map(function (i) { return AG.wall.list.filter(function (x) { return x.id === i; })[0]; }).filter(Boolean); }
      var SEAS = ['grishmo', 'borsha', 'shorot', 'hemonto', 'shit', 'boshonto'];
      var h = '<h3 class="wgh">⭐ ডিফল্ট <small>ঋতুহীন, সবসময় ফ্রি</small></h3>' + card(pick(['spring'])[0], 'ডিফল্ট');
      h += '<h3 class="wgh">🌿 ঋতুর থিম <small>ছবি, আইকন আর ইফেক্ট একসাথে বদলায়</small></h3>';
      h += '<button class="wth" type="button" data-w="auto" aria-pressed="' + (cur === 'auto') + '"><i style="background:' + (AG.seasonArt ? 'center top / cover no-repeat ' + AG.seasonArt(sn.id).replace(/"/g, "'") : swall.css) + ';background-size:cover"></i><span>🌿 অটো · ' + esc(sn.n) + '</span></button>';
      h += pick(SEAS).map(function (w) { return card(w); }).join('');
      h += '<h3 class="wgh">💞 প্রেমের ছবি <small>জানালা, বৃষ্টি আর ফুল</small></h3>';
      h += pick(['love1', 'love2', 'love3', 'love4', 'love5', 'love6']).map(function (w) { return card(w); }).join('');
      h += '<h3 class="wgh">💎 বিশেষ ও নিজের ছবি</h3>';
      h += pick(['furheart', 'rose', 'velvet', 'rosegold', 'aurora', 'midnight']).map(function (w) { return card(w); }).join('');
      if (AG.wall.hasImage()) h += '<button class="wth" type="button" data-w="custom" aria-pressed="' + (cur === 'custom') + '" aria-label="তোমার ছবি"><i style="background-image:url(\'' + AG.store.get('ag-wall-img', '') + '\')"></i><span>তোমার ছবি</span></button>';
      h += '<button class="wth add" type="button" id="wallAdd" aria-label="ফোন থেকে ছবি দাও"><i>' + ic('upload', 22) + '</i><span>ফোন থেকে 💎' + bn(UP_COST) + '</span></button>';
      $('wallGrid').innerHTML = h;
      $('veilRow').hidden = cur !== 'custom'; $('wallShuf').hidden = true;
      var wcur = AG.wall.list.filter(function (x) { return x.id === (cur === 'auto' ? AG.season().id : cur); })[0] || {};
      $('blurRow').hidden = !(cur === 'custom' || cur === 'auto' || /url\(/.test(wcur.css || ''));
      $('blurIn').value = String(AG.wall.blur(wcur)); $('blurVal').textContent = bn(Math.round(AG.wall.blur(wcur)));
      var gv = parseFloat(AG.store.get('ag-glass', '100')); if (isNaN(gv)) gv = 100; $('glIn').value = String(gv); $('glVal').textContent = bn(Math.round(gv));
      $('veilIn').value = String(AG.wall.veil());
      $('wallDel').hidden = !AG.wall.hasImage();
    }
    $('wallGrid').onclick = function (e) {
      if (e.target.closest('#wallAdd')) { if (sur.total() < UP_COST) { toast('নিজের ছবি বসাতে ' + bn(UP_COST) + ' 💎 লাগে। সারপ্রাইজ আর খেলায় ডায়মন্ড জমাও'); return; } $('wallFile').click(); return; }
      var b = e.target.closest('[data-w]'); if (!b) return; var w = AG.wall.list.filter(function (x) { return x.id === b.dataset.w; })[0]; if (w && w.p && !sur.owns(w.id)) { sur.buy(w.id, renderWalls); return; } AG.wall.set(b.dataset.w); renderWalls(); renderHome();
    };
    var UP_COST = 10;
    $('wallFile').onchange = function () {
      var f = this.files && this.files[0]; this.value = '';
      if (!f) return;
      toast('ছবি বসানো হচ্ছে...');
      AG.wall.setImage(f).then(function () { sur.spend(UP_COST, 'নিজের ছবি'); renderWalls(); toast('ওয়ালপেপার বদলেছে (−' + bn(UP_COST) + ' 💎)'); }, function (er) { toast(er && er.message === 'quota' ? 'ছবিটা সংরক্ষণ করা গেল না। ছোট ছবি দাও' : 'ছবিটা খোলা গেল না'); });
    };
    $('wallShuf').onclick = function () { AG.store.set('ag-wvar', String((parseInt(AG.store.get('ag-wvar', '0'), 10) || 0) + 1)); AG.wall.apply(); toast('অন্য ছবি বসেছে'); };
    $('glIn').oninput = function () { AG.store.set('ag-glass', this.value); AG.wall.apply(); $('glVal').textContent = bn(+this.value); };
    $('blurIn').oninput = function () { AG.wall.setBlur(this.value); $('blurVal').textContent = bn(+this.value); };
    $('veilIn').oninput = function () { AG.wall.setVeil(this.value); };
    $('wallReset').onclick = function () { AG.wall.reset(); renderWalls(); renderHome(); toast('সব ডিফল্টে ফিরেছে'); };
    $('wallDel').onclick = function () { AG.wall.clearImage(); renderWalls(); toast('নিজের ছবি সরানো হয়েছে'); };
    function fillMore() {
      var a = document.activeElement, put = function (id, v) { var el = $(id); if (el !== a) el.value = v || ''; };
      put('nickIn', profiles[me] && profiles[me].nick);
      try {
        var shn = myName(), shp = partnerName(), shs = (couple.members || []).length < 2, shd = couple.since ? bn(Math.max(0, AG.dayDiff(AG.todayStr(), couple.since))) + ' দিন একসাথে' : 'ভালোবাসার ঘর';
        $('setHead').innerHTML = '<span class="sh-av">' + esc(AG.initial(shn)) + '<i>' + (shs ? '' : esc(AG.initial(shp))) + '</i></span><span class="sh-tx"><b>' + esc(shs ? shn : shn + ' ও ' + shp) + '</b><small>💞 ' + shd + '</small></span>';
      } catch (e) {}
      paintProv();
      $('codeShow').textContent = S.demo ? '(নমুনা)' : S.cid;
      $('logoutRow').hidden = !!S.demo;
    }
    $('nickIn').onchange = function () { saveProfile({ nick: this.value.trim() }).then(function () { toast('সংরক্ষণ হয়েছে'); }); };
    $('sinceIn').onchange = function () { S.coupleUpdate({ since: this.value }).catch(fail); toast('সংরক্ষণ হয়েছে'); };
    $('nextTitleIn').onchange = function () { S.coupleUpdate({ nextTitle: this.value.trim() }).catch(fail); toast('সংরক্ষণ হয়েছে'); };
    $('nextDateIn').onchange = function () { S.coupleUpdate({ nextDate: this.value }).catch(fail); toast('সংরক্ষণ হয়েছে'); };
    var PHELP = { gemini: 'Google-এর। নিজের জিমেইল দিয়ে ঢুকে "Create API key" চাপো, কীটা কপি করে নিচে বসাও। বিনামূল্যে, কার্ড লাগে না।', groq: 'নামটা Grok-এর মতো, কিন্তু আলাদা (Groq)। বিনামূল্যে আর খুব দ্রুত, Llama মডেলে। নিজের জিমেইল দিয়ে ঢুকে "Create API Key" চাপো, কীটা কপি করে নিচে বসাও।', grok: 'এটাই আসল Grok (xAI)। এর জন্য console.x.ai-তে অ্যাকাউন্ট খুলে টাকা বা ক্রেডিট জমা দিতে হয়। কী আর মডেলের নাম ওখান থেকে নিয়ে বসাও।' };
    function paintProv() {
      var p = aiProv();
      Array.prototype.forEach.call($('provChips').children, function (b) { b.classList.toggle('on', b.dataset.p === p); });
      $('provHelp').textContent = PHELP[p]; $('provLink').href = PROV[p].url;
      $('keyIn').value = aiKey(p) || ''; $('modelIn').value = store.get('ag-model-' + p) || (p === 'gemini' ? store.get('ag-model') : '') || ''; $('modelIn').placeholder = 'মডেল (ফাঁকা রাখলে ' + PROV[p].model + ')';
    }
    $('provChips').onclick = function (e) { var b = e.target.closest('[data-p]'); if (!b) return; store.set('ag-prov', b.dataset.p); paintProv(); };
    $('keyIn').onchange = function () { var p = aiProv(); store.set(p === 'gemini' ? 'ag-key' : 'ag-key-' + p, this.value.trim()); toast('সংরক্ষণ হয়েছে'); };
    $('modelIn').onchange = function () { var p = aiProv(); store.set('ag-model-' + p, this.value.trim()); if (p === 'gemini') store.set('ag-model', this.value.trim()); toast('সংরক্ষণ হয়েছে'); };
    $('aiTest').onclick = function () {
      var p = aiProv(), k = aiKey(p); if (!k) { toast('আগে কী বসাও'); return; }
      toast('পরীক্ষা চলছে...');
      var save = aiTurns; aiTurns = [{ role: 'user', content: 'এক লাইনে বাংলায় বলো: তুমি কাজ করছ?' }];
      askLLM('', k, p).then(function (o) { aiTurns = save; toast('✅ কাজ করছে: ' + o.slice(0, 60)); }, function (e) { aiTurns = save; toast(aiErr(e).slice(0, 110)); });
    };
    $('delAccBtn').onclick = function () {
      if (!S.deleteAccount) { toast('এই অংশ ডেমোতে নেই'); return; }
      AG.ask('অ্যাকাউন্ট মুছলে তোমার প্রোফাইল, হীরা আর সেটিংস চিরতরে চলে যাবে। ফেরানো যাবে না। মুছবে?', function () {
        var o = document.createElement('div');
        o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(40,10,30,.45);display:flex;align-items:center;justify-content:center;padding:24px';
        o.innerHTML = '<div style="background:#fff;color:#4a2038;border-radius:22px;padding:22px 20px;max-width:320px;width:100%;font:600 15px/1.6 sans-serif"><div>নিশ্চিত করতে তোমার পাসওয়ার্ড লেখো</div><input type="password" id="delPw" style="width:100%;margin:12px 0;padding:12px;border:1px solid #ddd;border-radius:12px;font-size:16px"><div id="delErr" style="color:#b3261e;font-size:13px;min-height:18px"></div><div style="display:flex;gap:10px"><button type="button" data-n style="flex:1;padding:12px;border-radius:14px;border:1px solid #ddd;background:#fff">থাক</button><button type="button" data-y style="flex:1;padding:12px;border-radius:14px;border:0;background:#b3261e;color:#fff">মুছে দাও</button></div></div>';
        document.body.appendChild(o);
        o.querySelector('[data-n]').onclick = function () { o.remove(); };
        o.querySelector('[data-y]').onclick = function () {
          var pw = o.querySelector('#delPw').value; if (!pw) return;
          S.deleteAccount(pw).then(function () { o.remove(); try { localStorage.clear(); } catch (e) {} location.reload(); }, function () { o.querySelector('#delErr').textContent = 'পাসওয়ার্ড মেলেনি বা নেটে সমস্যা। আবার চেষ্টা করো।'; });
        };
      });
    };
    $('logoutBtn').onclick = function () { notify.logout(); S.signOut(); };
    function paintTheme() { Array.prototype.forEach.call($('themeSeg').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.th === AG.theme.get())); }); }
    function paintLock() { $('lockBtn').textContent = AG.Lock.has() ? 'পিন তালা বন্ধ করো' : 'পিন তালা চালু করো'; }
    $('themeSeg').onclick = function (e) { var b = e.target.closest('[data-th]'); if (!b) return; AG.theme.set(b.dataset.th); paintTheme(); renderWalls(); renderHome(); };
    $('lockBtn').onclick = function () { if (AG.Lock.has()) AG.Lock.disable(function (ok) { paintLock(); if (ok) toast('তালা বন্ধ হয়েছে'); }); else AG.Lock.setup(function (ok) { paintLock(); if (ok) toast('তালা চালু হয়েছে'); }); };
    function paintPush() {
      Array.prototype.forEach.call($('pushSeg').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.push === (notify.enabled() ? 'on' : 'off'))); });
      var os = notify.provider() === 'os'; $('pushOne').hidden = !os; $('pushNtfy').hidden = os;
      if (os) $('pushState').textContent = notify.hasDevice() ? 'ফোনে অনুমতি দিলেই চালু। আর কিছু করতে হবে না।' : 'এটা শুধু APK অ্যাপে চলবে, ব্রাউজারে নয়।';
      else if (!S.demo) notify.myTopic().then(function (t) { $('pushTopic').textContent = t; }); else $('pushTopic').textContent = '(নমুনা)';
    }
    function paintRing() { Array.prototype.forEach.call($('ringSeg').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.ring === store.get('ag-ring', 'on'))); }); }
    function paintLook() { var n = lookNew(); Array.prototype.forEach.call($('lookSeg').children, function (b) { b.setAttribute('aria-pressed', String((b.dataset.look === 'new') === n)); }); }
    $('lookSeg').onclick = function (e) { var b = e.target.closest('[data-look]'); if (!b) return; store.set('ag-look', b.dataset.look); applyLook(); paintLook(); try { AG.wall.apply(); } catch (x) {} renderAll(); };
    paintLook();
    function paintSeen() { var on = seenOn(); Array.prototype.forEach.call($('seenSeg').children, function (b) { b.setAttribute('aria-pressed', String((b.dataset.seen === 'on') === on)); }); }
    $('seenSeg').onclick = function (e) { var b = e.target.closest('[data-seen]'); if (!b) return; saveProfile({ hideSeen: b.dataset.seen === 'off' }); paintSeen(); renderAll(); };
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pushSeen(); });
    $('ringSeg').onclick = function (e) { var b = e.target.closest('[data-ring]'); if (!b) return; store.set('ag-ring', b.dataset.ring); paintRing(); };
    $('pushSeg').onclick = function (e) { var b = e.target.closest('[data-push]'); if (!b) return; store.set('ag-push', b.dataset.push); paintPush(); };
    $('pushCopy').onclick = function () { var t = $('pushTopic').textContent; try { navigator.clipboard.writeText(t).then(function () { toast('কোড কপি হয়েছে'); }, function () { toast('কোডটা চেপে ধরে কপি করো'); }); } catch (x) { toast('কোডটা চেপে ধরে কপি করো'); } };
    $('pushTest1').onclick = function () { if (S.demo) { toast('নমুনায় নোটিফিকেশন যায় না'); return; } notify.test().then(function (ok) { toast(ok ? 'পাঠানো হয়েছে। ফোনে টুং হলো?' : 'পাঠানো যায়নি, ইন্টারনেট দেখো'); }); };
    $('pushTest').onclick = function () { if (S.demo) { toast('নমুনায় নোটিফিকেশন যায় না'); return; } notify.test().then(function (ok) { toast(ok ? 'পাঠানো হয়েছে। ফোনে টুং হলো?' : 'পাঠানো যায়নি, ইন্টারনেট দেখো'); }); };
    $('roleSeg').onclick = function (e) { var b = e.target.closest('[data-rl]'); if (b) setRole(b.dataset.rl); };
    paintTheme(); paintLock(); paintPush(); paintRing();
    $('leaveBtn').onclick = function () {
      if (!S.leave) return;
      AG.ask('এই ঘর ছেড়ে সঙ্গীর কোড দিয়ে অন্য ঘরে যাবে? এই ঘরের চ্যাট আর দেখা যাবে না।', function () { S.leave().catch(fail); });
    };
    $('mediaTest').onclick = function () {
      var out = $('mediaRes'); out.textContent = 'দেখা হচ্ছে...';
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { out.textContent = 'এই ব্রাউজারে ক্যামেরা-মাইক চলে না। APK অ্যাপে পরীক্ষা করো।'; return; }
      navigator.mediaDevices.getUserMedia({ audio: true, video: true }).then(function (st) {
        var a = st.getAudioTracks().length, v = st.getVideoTracks().length; st.getTracks().forEach(function (t) { t.stop(); });
        out.textContent = 'মাইক্রোফোন: ' + (a ? 'ঠিক আছে' : 'নেই') + ', ক্যামেরা: ' + (v ? 'ঠিক আছে' : 'নেই') + '। ইন্টারনেট: ' + (navigator.onLine ? 'আছে' : 'নেই') + '।';
      }, function () {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) { st.getTracks().forEach(function (t) { t.stop(); }); out.textContent = 'মাইক্রোফোন ঠিক আছে, কিন্তু ক্যামেরার অনুমতি নেই। ফোনের সেটিং থেকে অ্যাপকে ক্যামেরার অনুমতি দাও।'; }, function () { out.textContent = 'অনুমতি পাওয়া যায়নি। ফোনের সেটিং > অ্যাপ > আমাদের ঘর > অনুমতি থেকে ক্যামেরা ও মাইক চালু করো।'; });
      });
    };

    /* ---------- রেন্ডার ---------- */
    function renderAll() {
      renderDock();
      if (view === 'home') renderHome();
      else if (view === 'chat') renderChat();
      else if (view === 'love') renderLove();
      else if (view === 'mission') renderMission();
      else if (view === 'ai') renderAi();
      else if (view === 'surprise') renderSurprise();
      else if (view === 'secret') { var f = document.activeElement; if (!(f && $('v-secret').contains(f) && /INPUT|TEXTAREA/.test(f.tagName))) renderSecret(); }
      else if (view === 'play') games.render();
      else if (view === 'shop') shop.render();
      else if (view === 'days') renderDays();
      else if (view === 'theme') renderWalls();
      else if (view === 'settings') fillMore();
    }

    /* ---------- ডেটা শোনা ---------- */
    unsubs.push(S.coupleListen(function (d) { couple = { members: d.members || [me], since: d.since, nextTitle: d.nextTitle, nextDate: d.nextDate }; renderAll(); }));
    unsubs.push(S.listen('messages', function (list) {
      msgs = list;
      msgs.forEach(function (m) {
        if (m.kind === 'gesture' && m.uid !== me && !gestShown[m.id]) {
          gestShown[m.id] = 1;
          if (!firstMsgs && m.at > bootTime - 20000 && GEST[m.g]) { AG.burst([GEST[m.g][0], '💗']); toast(nameOf(m.uid) + ' ' + GEST[m.g][2] + ' পাঠিয়েছেন'); }
        }
      });
      firstMsgs = false;
      if (view === 'chat') markSeen();
      renderAll();
    }, { orderBy: 'at', dir: 'desc', limit: 200, reverse: true }));
    unsubs.push(S.listen('profiles', function (l) { profiles = {}; l.forEach(function (d) { profiles[d.id] = d; }); profLoaded = true; paintRole(); renderAll(); }));
    unsubs.push(S.listen('ideaState', function (l) { ideaState = {}; l.forEach(function (d) { if (d.done) ideaState[d.id] = true; }); renderAll(); }));
    unsubs.push(S.listen('myIdeas', function (l) { myIdeas = l; renderAll(); }, { orderBy: 'at', dir: 'asc' }));
    unsubs.push(S.listen('sealed', function (l) { sealed = l; renderAll(); }));
    unsubs.push(S.listen('hints', function (l) { hints = l; renderAll(); }));
    unsubs.push(S.listen('plans', function (l) { plans = l; renderAll(); }));
    setTimeout(function () { try { if (window.AG_EDITION && AG_EDITION.grant) sur.grant(AG_EDITION.grant); } catch (x) {} }, 2500);
    /* পরীক্ষার জন্য: প্রতিবার অ্যাপ খুললে ১০০০ 💎 পূরণ হয় (প্রকাশের আগে এই লাইন মুছে দেওয়া হবে) */
    setTimeout(function () { try { if (window.AG_EDITION && AG_EDITION.test) { sur.grant(1000); renderAll(); } } catch (x) {} }, 3200);
    unsubs.push(S.listen('games', function (l) { AG.Mode.onData(l); play.onData(l); games.onData(l); sur.onData(l); shop.onData(l); renderAll(); }));
    unsubs.push(S.listen('wishes', function (l) { wishes = l; renderAll(); }));

    show('home');
    return { destroy: function () { unsubs.forEach(function (u) { try { u(); } catch (e) {} }); calls.destroy(); } };
  }

  /* ================== শুরু ================== */
  var ROOT_HTML =
    '<nav class="dock" id="dock" aria-label="মূল মেনু" hidden></nav>' +
    '<main class="gate" id="gate"><div class="wrap" id="gateBody"></div></main>' +
    '<div class="wrap" id="app" hidden>' +
    '<section class="view on" id="v-home" aria-label="হোম"></section>' +
    '<section class="view" id="v-chat" aria-label="চ্যাট">' +
      '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><div class="avatar" id="chatAv" style="width:36px;height:36px;font-size:15px">প্র</div><div class="who"><h2 id="chatName">প্রিয় মানুষ</h2><small>শুধু আমরা দুজন</small></div>' +
      '<button class="ibtn" id="callAudio" type="button" aria-label="অডিও কল"></button><button class="ibtn" id="callVideo" type="button" aria-label="ভিডিও কল"></button></header>' +
      '<div class="msgs" id="msgs"></div>' +
      '<div class="composer"><div class="composer-in"><div class="quick" id="quick"></div>' +
        '<div class="rec" id="rec"><i></i><b id="recT">০:০০</b><button class="btn ghost" id="recCancel" type="button">বাতিল</button><button class="send" id="recSend" type="button" aria-label="ভয়েস পাঠাও"></button></div>' +
        '<div class="field" id="field"><textarea id="msgInput" rows="1" placeholder="কিছু লেখো..." aria-label="বার্তা লেখো"></textarea><button class="mic" id="micBtn" type="button" aria-label="ভয়েস মেসেজ"></button><button class="send" id="msgSend" type="button" aria-label="পাঠাও"></button></div>' +
      '</div></div></section>' +
    '<section class="view" id="v-call" aria-label="কল">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>কল</h1></header>' + '<div class="pagebody"><p class="sec-sub">অ্যাপ থেকেই কল। সঙ্গীর ফোনে বাজবে।</p>' +
      '<button class="btn block" type="button" id="callBtnV" data-call="video" style="padding:16px"></button><button class="btn ghost block" type="button" id="callBtnA" data-call="audio" style="padding:16px"></button></div></section>' +
    '<section class="view" id="v-mission" aria-label="আজকের মিশন">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>আজকের মিশন</h1></header>' + '<div class="pagebody" id="missionBody"></div></section>' +
    '<section class="view" id="v-love" aria-label="ভালোবাসা">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>ভালোবাসা</h1></header>' + '<div class="pagebody" id="loveBody"></div></section>' +
    '<section class="view" id="v-ai" aria-label="সহকারী">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>সহকারী</h1></header>' + '<p class="sec-sub">মিষ্টি কথা, কবিতা, সারপ্রাইজের ছক।</p>' +
      '<div class="ai-log" id="aiLog"></div>' +
      '<div class="composer"><div class="composer-in"><div class="quick" id="aiQuick"></div><div class="field"><textarea id="aiInput" rows="1" placeholder="যেমন: একটা কবিতা লেখো" aria-label="সহকারীকে লেখো"></textarea><button class="send" id="aiSend" type="button" aria-label="পাঠাও"></button></div></div></div></section>' +
    '<section class="view" id="v-surprise" aria-label="সারপ্রাইজ">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>সারপ্রাইজ</h1></header>' + '<div class="pagebody">' +
      '<div class="seg" id="surTabs" hidden><button type="button" data-t="today" aria-pressed="true">💎 আজকের</button><button type="button" data-t="shop" aria-pressed="false">🎨 সাজ</button><button type="button" data-t="list" aria-pressed="false">আইডিয়া</button><button type="button" data-t="seal" aria-pressed="false">সময়-তালা বার্তা</button></div>' +
      '<div class="pagebody" id="surToday"></div><div class="pagebody" id="surShop" hidden></div><div class="pagebody" id="surList" hidden><button class="chip sp-back" type="button" data-t="today">← আজকের সারপ্রাইজ</button><div class="prog"><div class="bar"><i id="progBar" style="width:0%"></i></div><b id="progTxt">০/০</b></div><div class="ideas" id="ideas"></div>' +
        '<form class="add-row" id="ideaForm"><input class="input" id="ideaIn" placeholder="নিজের আইডিয়া লেখো" maxlength="80" aria-label="নিজের আইডিয়া"><button class="btn" type="submit">যোগ</button></form></div>' +
      '<div class="pagebody" id="surSeal" hidden><button class="chip sp-back" type="button" data-t="today">← আজকের সারপ্রাইজ</button><p class="sec-sub" style="margin:0">বার্তা লিখে দিন, নির্ধারিত দিনের আগে সেটা খুলবে না।</p><div class="sealed-list" id="sealedList"></div>' +
        '<form class="panel form" id="sealForm"><label class="lbl">শিরোনাম<input class="input" id="sealTitle" maxlength="50" placeholder="যেমন: বিবাহবার্ষিকীর চিঠি"></label><label class="lbl">বার্তা<textarea class="input" id="sealText" rows="3" maxlength="800" placeholder="মন খুলে লেখো"></textarea></label><label class="lbl">খুলবে যে দিন<input class="input" id="sealDate" type="date"></label><button class="btn" type="submit">তালা দিয়ে রাখো</button></form></div></div></section>' +
    '<section class="view" id="v-shop" aria-label="দোকান">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>দোকান</h1></header>' + '<div class="pagebody" id="shopBody"></div></section>' +
    '<section class="view" id="v-secret" aria-label="নিভৃত ঘর">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>নিভৃত ঘর</h1><button class="ibtn" type="button" data-seclock aria-label="এখনই লুকাও">' + AG.ic('lock', 18) + '</button></header>' + '<div id="secretBody"></div></section>' +
    '<section class="view" id="v-play" aria-label="আমাদের খেলা">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>আমাদের খেলা</h1></header>' + '<div class="pagebody" id="playBody"></div></section>' +
    '<section class="view" id="v-days" aria-label="আমাদের দিন">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>আমাদের দিন</h1></header>' + '<div class="pagebody"><div class="pagebody" id="daysInfo"></div><div class="panel form">' +
      '<label class="lbl">একসাথে পথচলা শুরু<input class="input" id="sinceIn" type="date" aria-label="শুরুর তারিখ"></label>' +
      '<label class="lbl">পরের বিশেষ দিন<input class="input" id="nextTitleIn" maxlength="40" placeholder="যেমন: বিবাহবার্ষিকী" aria-label="বিশেষ দিনের নাম"></label>' +
      '<label class="lbl">বিশেষ দিনের তারিখ<input class="input" id="nextDateIn" type="date" aria-label="বিশেষ দিনের তারিখ"></label></div></div></section>' +
    '<section class="view" id="v-theme" aria-label="থিম">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>থিম ও সাজ</h1></header>' + '<div class="pagebody"></div></section>' +
    '<section class="view" id="v-settings" aria-label="সেটিং ও সজ্জা">' + '<header class="topbar"><button class="ibtn" type="button" data-back aria-label="হোমে ফিরো"></button><h1>সেটিং</h1></header>' + '<div class="pagebody">' +
      '<div class="sethead" id="setHead"></div>' +
      '<h4 class="sgrp">আমার পরিচয়</h4>' +
      '<details class="acc"><summary><span class="ae">👤</span><b>আমার ডাকনাম</b></summary><div class="accb"><input class="input" id="nickIn" maxlength="24" placeholder="যেমন: জান, প্রিয়" aria-label="তোমার ডাকনাম"><p class="help">সঙ্গী তোমাকে এই নামে দেখবেন।</p></div></details>' +
      '<details class="acc"><summary><span class="ae">👫</span><b>আমি কে</b></summary><div class="accb"><p class="help">সত্য-সাহসের প্রশ্ন এই অনুযায়ী আসে।</p><div class="seg" id="roleSeg"><button type="button" data-rl="h" aria-pressed="false">'+AG.roleIco('h', 22)+' স্বামী</button><button type="button" data-rl="w" aria-pressed="false">'+AG.roleIco('w', 22)+' স্ত্রী</button></div></div></details>' +
      '<h4 class="sgrp">অ্যাপ</h4>' +
      '<details class="acc"><summary><span class="ae">🎨</span><b>রূপ ও ওয়ালপেপার</b></summary><div class="accb"><div class="seg" id="themeSeg"><button type="button" data-th="light">🌸 হালকা</button><button type="button" data-th="dark">🌙 গাঢ়</button></div><div class="walls" id="wallGrid"></div>' +
        '<input class="hidden-file" type="file" accept="image/*" id="wallFile" aria-label="গ্যালারি থেকে ছবি বাছো">' +
        '<div class="row" id="blurRow" hidden><h3>ছবির ঝাপসা ভাব <b id="blurVal">০</b></h3><input class="soft" type="range" id="blurIn" min="0" max="14" step="1" aria-label="ঝাপসা ভাব"><p class="help">বাড়ালে ছবি নরম হয়, বাটন আর লেখা আরও ফোটে। কমালে ছবি পরিষ্কার দেখায়।</p></div>' +
        '<button class="btn ghost" type="button" id="wallShuf" hidden>🔀 এই ঋতুর অন্য ছবি দেখো</button>' +
        '<div class="row"><h3>কার্ড কতটা ঘন <b id="glVal">১০০</b></h3><input class="soft" type="range" id="glIn" min="35" max="100" step="5" aria-label="কার্ডের ঘনত্ব"><p class="help">কমালে কার্ডগুলো স্বচ্ছ হয়, পেছনের ছবি আরও ভালো দেখা যায়। বেশি কমালে লেখা কম ফুটতে পারে।</p></div>' +
        '<div class="row" id="veilRow" hidden><h3>ছবির ওপর নরম আস্তরণ</h3><input class="soft" type="range" id="veilIn" min="0" max="0.8" step="0.05" aria-label="আস্তরণ"></div>' +
        '<button class="btn ghost" type="button" id="wallDel" hidden>নিজের ছবি সরাও</button><button class="btn ghost" type="button" id="wallReset">↺ ডিফল্টে ফিরে যাও</button></div></details>' +
      '<details class="acc" hidden><summary><span class="ae">🎨</span><b>অ্যাপের রূপ</b></summary><div class="accb"><p class="help">নতুন রূপ শান্ত আর পরিচ্ছন্ন, উপরে তোমাদের ছবি থাকে। আগের রূপে চকচকে কাচের ডিজাইন আর ওয়ালপেপার ফেরে।</p><div class="seg" id="lookSeg"><button type="button" data-look="new">✨ নতুন রূপ</button><button type="button" data-look="old">🌸 আগের রূপ</button></div></div></details>' +
      '<details class="acc"><summary><span class="ae">✓✓</span><b>দেখা-চিহ্ন</b></summary><div class="accb"><p class="help">বার্তার পাশে ✓ মানে পাঠানো হয়েছে, নীল ✓✓ মানে সঙ্গী দেখেছে। বন্ধ করলে তুমি সঙ্গীরটা দেখবে না, সঙ্গীও তোমারটা দেখবে না।</p><div class="seg" id="seenSeg"><button type="button" data-seen="on">👀 চালু</button><button type="button" data-seen="off">🙈 বন্ধ</button></div></div></details>' +
      '<details class="acc"><summary><span class="ae">🔔</span><b>নোটিফিকেশন</b></summary><div class="accb"><p class="help">সঙ্গী কিছু পাঠালে ফোনে টুং করবে। কী এসেছে তা দেখাবে না, শুধু "নতুন কিছু এসেছে"।</p><div class="seg" id="pushSeg"><button type="button" data-push="on">🔔 চালু</button><button type="button" data-push="off">🔕 বন্ধ</button></div><p class="help" style="margin-top:6px">কলের রিংটোন (শব্দ)</p><div class="seg" id="ringSeg"><button type="button" data-ring="on">🎵 চালু</button><button type="button" data-ring="off">🔇 বন্ধ</button></div>' +
        '<div id="pushOne" hidden><p class="help" id="pushState"></p><button class="btn ghost block" type="button" id="pushTest1">🔔 নিজের ফোনে পরীক্ষা</button></div>' +
        '<div id="pushNtfy" hidden><ol class="help steps"><li>বিনামূল্যের <b>ntfy</b> অ্যাপ নামাও।</li><li>ntfy খুলে <b>+</b> চাপো, নিচের কোড বসিয়ে Subscribe চাপো।</li><li>অনুমতি দাও, ব্যাটারি সেভার থেকে বাদ রাখো।</li><li>সঙ্গীও একই করবেন, নিজের কোড দিয়ে।</li></ol>' +
        '<div class="code-box small" id="pushTopic">...</div><div class="chips" style="margin-top:8px"><button class="chip" type="button" id="pushCopy">📋 কপি</button><button class="chip" type="button" id="pushTest">🔔 পরীক্ষা</button><a class="chip" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">⬇ ntfy</a></div></div></div></details>' +
      '<details class="acc"><summary><span class="ae">🔒</span><b>অ্যাপের তালা</b></summary><div class="accb"><p class="help">অ্যাপ খুললে পিন চাইবে। পিন শুধু এই ফোনে থাকে।</p><button class="btn ghost block" type="button" id="lockBtn">পিন তালা চালু করো</button></div></details>' +
      '<h4 class="sgrp">সাহায্য ও সংরক্ষণ</h4>' +
      '<details class="acc"><summary><span class="ae">🎥</span><b>কল পরীক্ষা</b></summary><div class="accb"><p class="help">কল বা ভয়েস না চললে ক্যামেরা আর মাইক পাচ্ছে কি না দেখো।</p><button class="btn ghost block" type="button" id="mediaTest">ক্যামেরা ও মাইক পরীক্ষা</button><p class="help" id="mediaRes"></p></div></details>' +
      '<details class="acc"><summary><span class="ae">☁️</span><b>সংরক্ষণ</b></summary><div class="accb"><p class="help">তোমার অ্যাকাউন্টের সাথে সবকিছু নিজে থেকেই জমা থাকে: মেসেজ, সেটিং, সাজ আর ডায়মন্ড। ফোন বদলালে একই ইমেইল-পাসওয়ার্ড দিয়ে ঢুকলেই সব ফিরে আসবে। আলাদা কিছু করতে হবে না। শুধু নিভৃত ঘরের পিন নিরাপত্তার জন্য ফোনেই থাকে, নতুন ফোনে আবার বসাতে হবে।</p></div></details>' +
      '<details class="acc"><summary><span class="ae">🏠</span><b>আমাদের ঘর</b></summary><div class="accb"><p class="help">সঙ্গী এই কোড দিয়ে "কোড দিয়ে যোগ দাও" অংশে ঢুকবেন।</p><div class="code-box" id="codeShow">------</div><div id="logoutRow" class="stack"><button class="btn ghost block" type="button" id="logoutBtn">লগআউট</button><button class="btn ghost block" type="button" id="leaveBtn">অন্য ঘরে যোগ দাও</button><button class="btn ghost block" type="button" id="delAccBtn" style="color:#b3261e">অ্যাকাউন্ট ও ডেটা মুছে ফেলো</button><a class="btn ghost block" id="privLink" href="privacy.html" style="text-align:center;text-decoration:none">গোপনীয়তা নীতি</a><a class="btn ghost block" href="terms.html" style="text-align:center;text-decoration:none;margin-top:8px">ব্যবহারের শর্ত</a></div></div></details>' +
      '<details class="acc"><summary><span class="ae">✨</span><b>স্মার্ট সহকারী (শক্তিশালী এআই)</b></summary><div class="accb"><p class="help">কী না দিলে সহকারী শুধু ভালোবাসার কিছু নির্দিষ্ট কথা পারে। একটা কী বসালে সে ChatGPT-র মতো যেকোনো প্রশ্নের উত্তর দেবে, কবিতা, পড়া, কোড, সবকিছু। কীটা শুধু এই ফোনে থাকে।</p><div class="chips" id="provChips"><button class="chip" type="button" data-p="gemini">Gemini · বিনামূল্যে</button><button class="chip" type="button" data-p="groq">Groq · বিনামূল্যে, দ্রুত</button><button class="chip" type="button" data-p="grok">Grok (xAI) · টাকা লাগে</button></div><p class="help" id="provHelp"></p><a class="btn ghost" id="provLink" target="_blank" rel="noopener" href="#">🔑 কী পাওয়ার পাতা খোলো</a><input class="input" id="keyIn" type="password" autocomplete="off" placeholder="এখানে কী বসাও" aria-label="API কী"><input class="input" id="modelIn" placeholder="মডেল (ফাঁকা রাখলে নিজে বেছে নেবে)" aria-label="মডেলের নাম"><button class="btn" type="button" id="aiTest">✅ কাজ করছে কি না দেখো</button></div></details>' +

      '<p class="help verline">সংস্করণ: ৩০-ডিসে-ক · নেট-আপডেট: ' + ((window.AG_OTA_INFO && AG_OTA_INFO.v) || 'নেই') + (function () { try { var e = localStorage.getItem('ag_ota_err'); return e ? '<br>কারণ: ' + esc(e) : ''; } catch (x) { return ''; } })() + '<br>ফাইল: ' + ((window.AG_OTA_INFO && AG_OTA_INFO.src) || '—') + ' · sw: ' + (navigator.serviceWorker && navigator.serviceWorker.controller ? 'চালু' : 'বন্ধ') + '<br>সই: ' + (function () { try { return window.AGNative ? AGNative.sig().slice(0, 17) + '…' : 'পাওয়া যায়নি'; } catch (x) { return 'পাওয়া যায়নি'; } })() + '<br>গুগল: আইডি ' + ((window.AG_GOOGLE && AG_GOOGLE.clientId) ? '✓' : '✗') + ' · প্লাগইন ' + ((window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.GoogleAuth) ? '✓' : '✗') + '</p>' +
    '</div></section>' +
    '</div>';

  AG.UI = {
    run: function (backend) {
      $('root').innerHTML = ROOT_HTML;
      AG.Lock.init();
      gate = $('gate'); gateBody = $('gateBody');
      AG.wall.apply(); AG.startPetals($('petals'));
      var current = null;
      backend.boot(function (st) {
        if (current) { current.destroy(); current = null; }
        if (st.kind === 'ready') current = startApp(st.session);
        else if (st.kind === 'auth') renderAuth(st.api);
        else if (st.kind === 'pair') renderPair(st.api);
        else if (st.kind === 'vault') renderVault(st);
        else if (st.kind === 'license') renderLicense(st);
        else if (st.kind === 'config') showGate('<div class="panel stack"><h3>প্রায় তৈরি</h3><p>শুধু Firebase-এর তথ্য বসানো বাকি। প্রজেক্টের <b>www/js/config.js</b> ফাইলে মানগুলো বসাও। বিস্তারিত README-তে আছে।</p></div>');
        else if (st.kind === 'offline') showGate('<div class="panel stack"><h3>ইন্টারনেট নেই</h3><p>ইন্টারনেট দেখে অ্যাপটা আবার খোলো।</p><button class="btn" type="button" onclick="location.reload()">আবার চেষ্টা</button></div>');
        else showGate('<div class="panel stack"><h3>তথ্য আনা যায়নি</h3><p>ইন্টারনেট ও Firebase rules ঠিক আছে কি না দেখো।</p><button class="btn" type="button" onclick="location.reload()">আবার চেষ্টা</button></div>');
      });
    }
  };
  /* নেট থেকে নামানো নতুন সংস্করণ চালু হয়নি এমন হলে নিচে বারবার মনে করানো */
  (function () {
    function pend() {
      try {
        var st = JSON.parse(localStorage.getItem('ag_ota_state') || 'null');
        var run = (window.AG_OTA_INFO && AG_OTA_INFO.v) || 0;
        return !!(st && st.v && String(st.v) !== String(run));
      } catch (e) { return false; }
    }
    function bar() {
      var old = document.getElementById('agOtaBn');
      if (!pend()) { if (old) old.remove(); return; }
      if (old) return;
      var b = document.createElement('div');
      b.id = 'agOtaBn';
      b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:9998;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:18px;background:#fff;color:#7a2a4a;box-shadow:0 6px 24px rgba(0,0,0,.3);font:15px sans-serif';
      b.innerHTML = '<span style="flex:1">নতুন সংস্করণ তৈরি আছে</span><button style="border:0;border-radius:14px;padding:8px 14px;background:#e8588a;color:#fff;font:15px sans-serif">চালু করো</button>';
      b.querySelector('button').onclick = function () { location.reload(); };
      document.body.appendChild(b);
    }
    setTimeout(bar, 5000); setInterval(bar, 20000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(bar, 1500); });
  })();
})(window.AG);
