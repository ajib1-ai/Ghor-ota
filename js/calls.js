/* নিজস্ব অডিও/ভিডিও কল (WebRTC)। সংকেত আদান-প্রদান হয় session.calls দিয়ে (Firestore)। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var ic = AG.ic, esc = AG.esc;

  AG.createCalls = function (S, opts) {
    var layer = AG.$('callLayer');
    var partnerName = opts.partnerName, log = opts.log, toast = AG.toast;
    var pc = null, local = null, callId = null, role = null, kind = 'video', facing = 'user';
    var unsubs = [], pending = [], remoteSet = false, connected = false, ending = false;
    var wake = null, ringTimer = null, startedAt = 0, tick = null, incoming = null, audioCtx = null, ringInt = null, demoTimer = null;

    /* রিংটোন: সাধারণ ফোন-অ্যাপের মতো। যিনি কল করছেন তিনি "টু—টু" রিংব্যাক শোনেন, যিনি পাচ্ছেন তিনি সুরেলা রিং শোনেন আর ফোন কাঁপে। */
    function ctx() {
      try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) {}
      return audioCtx;
    }
    function note(freqs, at, len, vol) {
      var c = ctx(); if (!c) return;
      var g = c.createGain(); g.connect(c.destination);
      g.gain.setValueAtTime(0.0001, c.currentTime + at);
      g.gain.exponentialRampToValueAtTime(vol, c.currentTime + at + 0.03);
      g.gain.setValueAtTime(vol, c.currentTime + at + len - 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + len);
      freqs.forEach(function (f) { var o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(c.currentTime + at); o.stop(c.currentTime + at + len + 0.02); });
    }
    function soundOn() { return AG.store.get('ag-ring', 'on') !== 'off'; }
    function ringOnce(mode) {
      if (mode === 'back') { if (soundOn()) note([440, 480], 0, 2, 0.13); return; }
      if (soundOn()) { [0, 0.5].forEach(function (o) { [[988, 0], [784, 0.14], [988, 0.28], [1319, 0.42]].forEach(function (n) { note([n[0], n[0] * 2], o + n[1], 0.16, 0.09); }); }); }
      try { navigator.vibrate && navigator.vibrate([500, 250, 500]); } catch (e) {}
    }
    var unlock = function () { ctx(); };
    document.addEventListener('pointerdown', unlock, { once: true });
    function endTone() { if (!soundOn()) return; note([520], 0, 0.14, 0.1); note([390], 0.17, 0.2, 0.1); }
    function startRing(mode) { stopRing(); mode = mode || 'in'; ringOnce(mode); ringInt = setInterval(function () { ringOnce(mode); }, mode === 'back' ? 6000 : 2800); }
    function stopRing() { clearInterval(ringInt); ringInt = null; try { navigator.vibrate && navigator.vibrate(0); } catch (e) {} }

    function avatar() { return esc(AG.initial(partnerName())); }
    function fmt(s) { var m = Math.floor(s / 60), x = s % 60; return AG.bnStr(m + ':' + String(x).padStart(2, '0')); }

    function furAv() { return '<div class="fur-wrap big">' + AG.glassHeart(132, 'pink') + '<div class="mono"><span>' + avatar() + '</span></div></div>'; }
    function lbl(btn, t, id) { return '<div class="cb"' + (id ? ' id="' + id + '"' : '') + '>' + btn + '<span>' + t + '</span></div>'; }
    var swapped = false, hideT = null, qT = null, netT = null, rcamOff = false, rmicOff = false;
    function showUI(status, anim) {
      var video = kind === 'video';
      swapped = false;
      layer.innerHTML =
        '<div class="call-bg"><b></b><b></b></div>' +
        '<video id="rv" poster="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" disablepictureinpicture controlslist="nodownload nofullscreen noplaybackrate" class="' + (video ? '' : 'off') + '" autoplay playsinline></video>' +
        '<video id="lv" poster="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" disablepictureinpicture controlslist="nodownload nofullscreen noplaybackrate" class="' + (video ? '' : 'off') + '" autoplay playsinline muted></video>' +
        '<div class="rcam" id="rcam" hidden><div class="call-av2">' + furAv() + '</div><span>' + esc(partnerName()) + '-র ক্যামেরা বন্ধ</span></div>' +
        '<div class="call-shade"></div>' +
        '<div class="call-top"><div class="call-av"><i></i><i></i>' + furAv() + '</div><h2>' + esc(partnerName()) + '</h2><p id="cs" class="' + (anim ? 'anim' : '') + '">' + esc(status) + '</p>' +
          '<div class="call-badges"><span id="cMuted" class="cbadge" hidden>' + ic('micoff', 14) + ' মাইক বন্ধ</span><span id="cq" class="cq" hidden title="নেটওয়ার্ক"><i></i><i></i><i></i></span></div></div>' +
        '<div class="callnet" id="cNet" hidden>নেটওয়ার্ক দুর্বল, আবার সংযোগ হচ্ছে…</div>' +
        '<div class="call-btns">' +
          lbl('<button class="cbtn" id="cMic" type="button" aria-label="মাইক">' + ic('mic', 26) + '</button>', 'মাইক') +
          (window.AGNative && AGNative.speaker ? lbl('<button class="cbtn' + (spkOn ? ' on' : '') + '" id="cSpk" type="button" aria-label="স্পিকার">' + ic('speaker', 26) + '</button>', 'স্পিকার') : '') +
          lbl('<button class="cbtn" id="cCam" type="button" aria-label="ক্যামেরা">' + ic(video ? 'video' : 'video', 26) + '</button>', video ? 'ক্যামেরা' : 'ভিডিও', 'cCamW') +
          lbl('<button class="cbtn" id="cFlip" type="button" aria-label="ক্যামেরা ঘোরাও">' + ic('flip', 26) + '</button>', 'উল্টাও', 'cFlipW') +
          lbl('<button class="cbtn end" id="cEnd" type="button" aria-label="কল শেষ">' + ic('hangup', 26) + '</button>', 'শেষ') +
        '</div>';
      layer.classList.add('on'); layer.classList.remove('swap', 'hideui'); layer.classList.toggle('pre', video && !connected); layer.classList.toggle('vid', video);
      layer.querySelector('#cFlipW').hidden = !video;
      if (local) { var lv0 = layer.querySelector('#lv'); lv0.srcObject = local; if (local.getVideoTracks().length) lv0.classList.add('has'); }
      layer.querySelector('#cEnd').onclick = hangup;
      layer.querySelector('#cMic').onclick = toggleMic;
      var sp = layer.querySelector('#cSpk');
      if (sp) sp.onclick = function () { spkOn = !spkOn; sp.classList.toggle('on', spkOn); try { AGNative.speaker(spkOn); } catch (e) {} };
      layer.querySelector('#cCam').onclick = toggleCam;
      layer.querySelector('#cFlip').onclick = flipCamera;
      bindPip(); bindAutoHide();
    }
    function sendFlag(k, v) { if (callId && role && S.calls && S.calls.update) { var o = {}; o[k + '_' + role] = v; S.calls.update(callId, o).catch(function () {}); } }
    var spkOn = false;
    function toggleMic(e) {
      var b = e.currentTarget, off = !b.classList.contains('off');
      b.classList.toggle('off', off); b.innerHTML = ic(off ? 'micoff' : 'mic', 26);
      if (local) local.getAudioTracks().forEach(function (t) { t.enabled = !off; });
      sendFlag('m', off);
    }
    async function toggleCam(e) {
      var b = e.currentTarget;
      var vt = local && local.getVideoTracks()[0];
      if (!vt) { upgradeToVideo(); return; }
      var off = !b.classList.contains('off');
      b.classList.toggle('off', off); b.innerHTML = ic(off ? 'camoff' : 'video', 26);
      vt.enabled = !off; sendFlag('c', off);
      var lv = layer.querySelector('#lv'); if (lv) lv.style.opacity = off ? '.25' : '';
    }
    /* অডিও কল চলতে চলতে ভিডিও চালু করা (দুই পক্ষেই ছবি আসে) */
    async function upgradeToVideo() {
      if (!pc || !local || upgrading) return; upgrading = true;
      var nt = null;
      try { var st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } } }); nt = st.getVideoTracks()[0]; } catch (e) {}
      if (!nt) { toast('ক্যামেরা খোলা যায়নি। অনুমতি দাও'); upgrading = false; return; }
      local.addTrack(nt); try { pc.addTrack(nt, local); } catch (e) {}
      kind = 'video'; applyVideoLayout();
      var lv = layer.querySelector('#lv'); if (lv) { lv.srcObject = local; lv.classList.remove('off'); lv.classList.add('has'); try { lv.play(); } catch (e) {} }
      var cw = layer.querySelector('#cCamW'); if (cw) cw.querySelector('span').textContent = 'ক্যামেরা';
      sendFlag('c', false);
      await renegotiate({}); upgrading = false;
      tuneSenders();
    }
    var upgrading = false;
    function applyVideoLayout() {
      layer.classList.add('vid'); layer.classList.remove('pre');
      var rv = layer.querySelector('#rv'); if (rv) rv.classList.remove('off');
      var fw = layer.querySelector('#cFlipW'); if (fw) fw.hidden = false;
      var cw = layer.querySelector('#cCamW'); if (cw) cw.querySelector('span').textContent = 'ক্যামেরা';
      bindAutoHide();
    }

    /* ছোট ছবি: টেনে সরানো যায়, ট্যাপ করলে বড়-ছোট বদল হয় */
    function bindPip() {
      var els = [layer.querySelector('#lv'), layer.querySelector('#rv')];
      els.forEach(function (el) {
        if (!el) return;
        var sx, sy, ox, oy, moved, dragging = false;
        el.addEventListener('pointerdown', function (e) {
          if (layer.classList.contains('pre') || !layer.classList.contains('vid')) return;
          var isPip = (el.id === 'lv') !== swapped; if (!isPip) return;
          dragging = true; moved = false; sx = e.clientX; sy = e.clientY;
          var r = el.getBoundingClientRect(); ox = r.left; oy = r.top;
          try { el.setPointerCapture(e.pointerId); } catch (x) {}
          el.style.transition = 'none'; e.stopPropagation();
        });
        el.addEventListener('pointermove', function (e) {
          if (!dragging) return;
          var dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
          if (!moved) return;
          var w = el.offsetWidth, h = el.offsetHeight;
          var nx = Math.max(8, Math.min(innerWidth - w - 8, ox + dx)), ny = Math.max(8, Math.min(innerHeight - h - 8, oy + dy));
          el.style.left = nx + 'px'; el.style.top = ny + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
        });
        var up = function (e) {
          if (!dragging) return; dragging = false; el.style.transition = '';
          if (!moved) { swapped = !swapped; layer.classList.toggle('swap', swapped); ['#lv', '#rv'].forEach(function (q) { var x = layer.querySelector(q); if (x) { x.style.left = x.style.top = x.style.right = x.style.bottom = ''; } }); }
          else {
            /* কোণায় সেঁটে যাবে */
            var r = el.getBoundingClientRect(), left = r.left + r.width / 2 < innerWidth / 2, top = r.top + r.height / 2 < innerHeight / 2;
            el.style.left = left ? '14px' : (innerWidth - r.width - 14) + 'px'; el.style.top = top ? 'calc(14px + env(safe-area-inset-top, 0px))' : (innerHeight - r.height - 150) + 'px';
          }
        };
        el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
    }
    /* ভিডিও কলে বাটন কিছুক্ষণ পর নিজে লুকায়, পর্দা ছুঁলে ফিরে আসে */
    function showCtl() { layer.classList.remove('hideui'); clearTimeout(hideT); if (layer.classList.contains('vid') && connected) hideT = setTimeout(function () { layer.classList.add('hideui'); }, 5000); }
    function bindAutoHide() {
      layer.onclick = function (e) {
        if (!layer.classList.contains('vid') || !connected) return;
        if (e.target.closest('.cbtn, video#lv.pip, .cb')) { showCtl(); return; }
        if (layer.classList.contains('hideui')) showCtl(); else { layer.classList.add('hideui'); clearTimeout(hideT); }
      };
      showCtl();
    }

    /* সামনে/পেছনের ক্যামেরা বদল। আগে পুরনো ক্যামেরা ছাড়তে হয়, না হলে অনেক ফোনে নতুনটা খোলে না। */
    var flipping = false;
    async function flipCamera() {
      if (flipping || !local) return; flipping = true;
      var btn = layer.querySelector('#cFlip'); if (btn) btn.disabled = true;
      var old = local.getVideoTracks()[0], wasOn = old ? old.enabled : true, prev = facing;
      var want = facing === 'user' ? 'environment' : 'user';
      var curId = old && old.getSettings ? old.getSettings().deviceId : '';
      if (old) { try { local.removeTrack(old); } catch (e) {} old.stop(); }
      var attempts = [{ facingMode: { exact: want } }, { facingMode: want }];
      var nt = null, got = want;
      for (var i = 0; i < attempts.length && !nt; i++) {
        try { var st = await navigator.mediaDevices.getUserMedia({ video: attempts[i] }); nt = st.getVideoTracks()[0]; } catch (e) {}
      }
      if (!nt) {
        try {
          var devs = (await navigator.mediaDevices.enumerateDevices()).filter(function (d) { return d.kind === 'videoinput'; });
          var other = devs.filter(function (d) { return d.deviceId && d.deviceId !== curId; })[0];
          if (other) { var st2 = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: other.deviceId } } }); nt = st2.getVideoTracks()[0]; }
        } catch (e) {}
      }
      if (!nt) {
        try { var st3 = await navigator.mediaDevices.getUserMedia({ video: { facingMode: prev } }); nt = st3.getVideoTracks()[0]; got = prev; toast('এই ফোনে অন্য ক্যামেরা খোলা যায়নি'); } catch (e) {}
      } else {
        var s0 = nt.getSettings ? nt.getSettings() : {};
        got = s0.facingMode ? (s0.facingMode === 'environment' ? 'environment' : 'user') : want;
      }
      if (nt) {
        nt.enabled = wasOn; facing = got;
        try { var sender = pc && pc.getSenders().find(function (x) { return x.track ? x.track.kind === 'video' : (x.__v); }); if (!sender && pc) sender = pc.getSenders().filter(function (x) { return !x.track || x.track.kind === 'video'; })[0]; if (sender) await sender.replaceTrack(nt); } catch (e) {}
        local.addTrack(nt);
        var lv = layer.querySelector('#lv'); if (lv) { lv.srcObject = local; lv.classList.add('has'); lv.classList.toggle('rear', facing === 'environment'); try { lv.play(); } catch (e) {} }
      } else { toast('ক্যামেরা ঘোরানো যায়নি'); }
      if (btn) btn.disabled = false; flipping = false;
    }
    function setStatus(t, anim) { var el = layer.querySelector('#cs'); if (el) { el.textContent = t; el.classList.toggle('anim', !!anim); } }
    function hideLayer() { layer.classList.remove('on'); layer.innerHTML = ''; }

    var inT = null, QUICK = ['এখন কথা বলতে পারছি না, পরে করছি 💗', 'মিটিংয়ে আছি, একটু পরে কল দিচ্ছি', 'লিখে বলো, এখন কল ধরা যাচ্ছে না 🙏'];
    function showIncoming(id, d) {
      incoming = { id: id, d: d };
      var vid = d.type !== 'audio';
      layer.innerHTML =
        '<div class="call-bg"><b></b><b></b></div><div class="call-shade"></div>' +
        '<div class="call-top"><span class="call-tag">' + ic(vid ? 'video' : 'phone', 16) + ' ' + (vid ? 'ভিডিও কল' : 'অডিও কল') + '</span><div class="call-av"><i></i><i></i>' + furAv() + '</div><h2>' + esc(partnerName()) + '</h2><p class="anim">কল করছেন</p></div>' +
        '<div class="qrep" id="qrep" hidden>' + QUICK.map(function (t, i) { return '<button type="button" data-q="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
        '<div class="call-btns big">' +
          lbl('<button class="cbtn end" id="cNo" type="button" aria-label="ধরব না">' + ic('hangup', 30) + '</button>', 'ধরব না') +
          lbl('<button class="cbtn" id="cMsg" type="button" aria-label="মেসেজ পাঠাও">' + ic('chat', 28) + '</button>', 'মেসেজ') +
          lbl('<button class="cbtn ok pulse" id="cYes" type="button" aria-label="ধরো">' + ic(vid ? 'video' : 'phone', 30) + '</button>', 'ধরো') +
        '</div>';
      layer.classList.remove('pre', 'vid', 'swap', 'hideui'); layer.classList.add('on'); layer.onclick = null;
      layer.querySelector('#cYes').onclick = accept;
      layer.querySelector('#cNo').onclick = function () { decline(); };
      layer.querySelector('#cMsg').onclick = function () { var q = layer.querySelector('#qrep'); q.hidden = !q.hidden; };
      layer.querySelector('#qrep').onclick = function (e) { var b = e.target.closest('[data-q]'); if (b) decline(QUICK[+b.dataset.q]); };
      startRing('in');
      clearTimeout(inT); inT = setTimeout(function () { if (incoming && incoming.id === id) { incoming = null; stopRing(); hideLayer(); toast('মিসড কল: ' + partnerName()); } }, 50000);
    }

    async function getMedia(type) {
      return navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: { ideal: true }, noiseSuppression: { ideal: true }, autoGainControl: { ideal: true }, channelCount: { ideal: 1 } },
        video: type === 'video' ? { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } } : false
      });
    }
    var recT = null, lastNeg = 0, myNeg = 0, negBusy = false, neg0 = 0;
    function netBanner(on) { var n = layer.querySelector('#cNet'); if (n) n.hidden = !on; if (on) layer.classList.remove('hideui'); }
    function setupPc() {
      pending = []; remoteSet = false; connected = false; ending = false; lastNeg = 0; myNeg = 0; negBusy = false; rcamOff = false; rmicOff = false;
      pc = new RTCPeerConnection({ iceServers: window.AG_ICE || [] });
      local.getTracks().forEach(function (t) { pc.addTrack(t, local); });
      pc.ontrack = function (e) {
        var rv = layer.querySelector('#rv');
        if (e.track && e.track.kind === 'video' && kind !== 'video') { kind = 'video'; applyVideoLayout(); }
        if (rv && e.streams[0]) {
          rv.srcObject = e.streams[0]; rv.classList.add('has');
          var p = rv.play && rv.play();
          if (p && p.catch) p.catch(function () { var go = function () { rv.play().catch(function () {}); layer.removeEventListener('click', go); }; layer.addEventListener('click', go); toast('ছবি বা আওয়াজ না এলে পর্দায় একবার ট্যাপ করো'); });
        }
      };
      pc.onconnectionstatechange = function () {
        if (!pc) return; var st = pc.connectionState;
        if (st === 'connected') { clearTimeout(recT); netBanner(false); onConnected(); tuneSenders(); }
        else if (st === 'disconnected' || st === 'failed') {
          if (!connected) { if (st === 'failed') { toast('সংযোগ হয়নি। নেটওয়ার্ক বদলে আবার চেষ্টা করো'); hangup(); } return; }
          netBanner(true); clearTimeout(recT);
          /* ৫ সেকেন্ডে নিজে না ফিরলে সংযোগ নতুন করে চেষ্টা (ICE restart), ২৫ সেকেন্ডে না হলে কল শেষ */
          recT = setTimeout(function () { if (pc && pc.connectionState !== 'connected' && role === 'caller') renegotiate({ iceRestart: true }); }, st === 'failed' ? 0 : 5000);
          clearTimeout(recT2); recT2 = setTimeout(function () { if (pc && pc.connectionState !== 'connected') { toast('সংযোগ ফিরে আসেনি'); hangup(); } }, 25000);
        }
      };
    }
    var recT2 = null;
    function tuneSenders() {
      try { pc.getSenders().forEach(function (sd) { if (!sd.track || sd.track.kind !== 'video' || !sd.getParameters) return; var p = sd.getParameters(); if (!p.encodings || !p.encodings.length) p.encodings = [{}]; p.encodings[0].maxBitrate = 1400000; sd.setParameters(p).catch(function () {}); try { sd.track.contentHint = 'motion'; } catch (e) {} }); } catch (e) {}
    }
    function onConnected() {
      clearTimeout(recT2);
      if (connected) return; connected = true; stopRing(); clearTimeout(ringTimer);
      startedAt = Date.now(); layer.classList.remove('pre'); setStatus(fmt(0));
      tick = setInterval(function () { setStatus(fmt(Math.floor((Date.now() - startedAt) / 1000))); }, 1000);
      try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
      try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wake = l; }, function () {}); } catch (e) {}
      if (kind === 'video') showCtl();
      clearInterval(qT); qT = setInterval(checkQuality, 3000);
    }
    /* নেটওয়ার্কের মান: ৩টা দাগ */
    var badStreak = 0, tipped = false;
    async function checkQuality() {
      if (!pc || !connected) return;
      try {
        var rep = await pc.getStats(), rtt = null, loss = 0;
        rep.forEach(function (r) {
          if (r.type === 'candidate-pair' && r.state === 'succeeded' && r.nominated && r.currentRoundTripTime != null) rtt = r.currentRoundTripTime;
          if (r.type === 'remote-inbound-rtp' && r.fractionLost != null) loss = Math.max(loss, r.fractionLost);
        });
        var lvl = 3; if ((rtt != null && rtt > .6) || loss > .12) lvl = 1; else if ((rtt != null && rtt > .3) || loss > .05) lvl = 2;
        var q = layer.querySelector('#cq'); if (q) { q.hidden = false; q.className = 'cq l' + lvl; }
        badStreak = lvl === 1 ? badStreak + 1 : 0;
        if (badStreak >= 3 && kind === 'video' && !tipped) { tipped = true; toast('নেটওয়ার্ক দুর্বল। ক্যামেরা বন্ধ করলে আওয়াজ ভালো আসবে'); }
      } catch (e) {}
    }
    /* দুই পক্ষের যে কেউ নতুন করে সুর মেলাতে পারে (ভিডিও চালু, সংযোগ পুনরুদ্ধার) */
    async function renegotiate(o) {
      if (!pc || !callId || negBusy || pc.signalingState !== 'stable') return;
      negBusy = true;
      try {
        var off = await pc.createOffer(o || {}); await pc.setLocalDescription(off);
        myNeg = Date.now();
        await S.calls.update(callId, { neg: { by: role, n: myNeg, type: off.type, sdp: off.sdp } });
        setTimeout(function () { negBusy = false; }, 6000);
      } catch (e) { negBusy = false; }
    }
    async function answerNeg(n) {
      if (!pc) return;
      try {
        if (pc.signalingState !== 'stable') { if (role === 'caller') return; await pc.setLocalDescription({ type: 'rollback' }); negBusy = false; }
        await pc.setRemoteDescription({ type: n.type, sdp: n.sdp });
        var a = await pc.createAnswer(); await pc.setLocalDescription(a);
        await S.calls.update(callId, { negA: { by: role, n: n.n, type: a.type, sdp: a.sdp } });
        tuneSenders();
      } catch (e) {}
    }
    /* কলের নথিতে যা বদলায়: সঙ্গীর মাইক/ক্যামেরা, নতুন করে সুর মেলানো */
    function watchDoc(d) {
      if (!d || !pc) return;
      var rr = role === 'caller' ? 'callee' : 'caller';
      var m = !!d['m_' + rr], c = !!d['c_' + rr];
      if (m !== rmicOff) { rmicOff = m; var mb = layer.querySelector('#cMuted'); if (mb) mb.hidden = !m; }
      if (c !== rcamOff) { rcamOff = c; var rc = layer.querySelector('#rcam'); if (rc) rc.hidden = !c || kind !== 'video'; }
      if (d.neg && d.neg.by !== role && d.neg.n !== lastNeg) { lastNeg = d.neg.n; answerNeg(d.neg); }
      if (d.negA && d.negA.by !== role && d.negA.n === myNeg && pc.signalingState === 'have-local-offer') {
        negBusy = false; pc.setRemoteDescription({ type: d.negA.type, sdp: d.negA.sdp }).catch(function () {});
      }
    }
    async function addCand(c) {
      if (!pc) return;
      if (!remoteSet) { pending.push(c); return; }
      try { await pc.addIceCandidate(new RTCIceCandidate(c)); } catch (e) {}
    }
    async function flush() { remoteSet = true; var p = pending; pending = []; for (var i = 0; i < p.length; i++) await addCand(p[i]); }

    /* ডেমো মোড: শুধু ডিজাইন দেখানোর জন্য নকল কল */
    function demoCall(type) {
      kind = type; local = null; role = 'caller'; showUI('রিং হচ্ছে', true); var lv = layer.querySelector('#lv'); if (lv) lv.classList.add('off'); startRing('back');
      demoTimer = setTimeout(function () {
        stopRing(); connected = true; layer.classList.remove('pre'); startedAt = Date.now(); setStatus(fmt(0));
        tick = setInterval(function () { setStatus(fmt(Math.floor((Date.now() - startedAt) / 1000))); }, 1000);
        var n = document.createElement('p'); n.className = 'call-demo'; n.textContent = 'এটা শুধু ডিজাইনের নমুনা। আসল ভিডিও ও অডিও কল APK অ্যাপে চলবে।';
        layer.appendChild(n);
      }, 2200);
      layer.querySelector('#cEnd').onclick = function () { clearTimeout(demoTimer); clearInterval(tick); stopRing(); connected = false; role = null; hideLayer(); };
    }

    async function start(type) {
      if (S.demo) { demoCall(type); return; }
      if (pc || incoming) return;
      kind = type; role = 'caller';
      try { local = await getMedia(type); } catch (e) { toast('ক্যামেরা ও মাইক্রোফোনের অনুমতি দাও'); role = null; return; }
      showUI('রিং হচ্ছে', true); setupPc();
      var candQ = [], idNow = null;
      var thisPc = pc;
      pc.onicecandidate = function (e) {
        if (!e.candidate) return;
        var c = e.candidate.toJSON();
        if (idNow) S.calls.candAdd(idNow, 'caller', c).catch(function () {}); else candQ.push(c);
      };
      var offer;
      try { offer = await pc.createOffer(); await pc.setLocalDescription(offer); } catch (e) { toast('কল শুরু করা যায়নি'); finish(); return; }
      try { callId = await S.calls.create({ from: S.me, type: type, status: 'ringing', offer: { type: offer.type, sdp: offer.sdp }, at: Date.now() }); } catch (e) { toast('কল শুরু করা যায়নি। ইন্টারনেট দেখো'); finish(); return; }
      var id = callId; idNow = id;
      if (pc !== thisPc) { S.calls.update(id, { status: 'ended' }).catch(function () {}); return; }
      candQ.splice(0).forEach(function (c) { S.calls.candAdd(id, 'caller', c).catch(function () {}); });
      if (opts.notify) opts.notify('call');
      startRing('back');
      unsubs.push(S.calls.listen(id, async function (d) {
        if (!d) { finish(); return; }
        if (d.answer && pc && !pc.currentRemoteDescription) {
          try { await pc.setRemoteDescription(d.answer); await flush(); setStatus('সংযোগ হচ্ছে', true); stopRing(); } catch (e) {}
        }
        watchDoc(d);
        if (d.status === 'declined') { toast(d.why === 'busy' ? partnerName() + ' এখন অন্য কলে ব্যস্ত' : d.why === 'msg' ? 'কল ধরা হয়নি, মেসেজ পাঠিয়েছেন' : 'কল ধরা হয়নি'); finish(); }
        if (d.status === 'ended') finish();
      }));
      unsubs.push(S.calls.candListen(id, 'callee', addCand));
      ringTimer = setTimeout(function () { if (!connected) { S.calls.update(id, { status: 'ended' }).catch(function () {}); toast('কেউ ধরেনি'); finish(); } }, 45000);
    }

    async function accept() {
      if (!incoming) return;
      var id = incoming.id, d = incoming.d; incoming = null; stopRing(); clearTimeout(inT);
      kind = d.type; role = 'callee'; callId = id;
      try { local = await getMedia(kind); } catch (e) { toast('ক্যামেরা ও মাইক্রোফোনের অনুমতি দাও'); S.calls.update(id, { status: 'declined' }).catch(function () {}); hideLayer(); role = null; return; }
      showUI('সংযোগ হচ্ছে', true); setupPc();
      pc.onicecandidate = function (e) { if (e.candidate) S.calls.candAdd(id, 'callee', e.candidate.toJSON()).catch(function () {}); };
      try {
        await pc.setRemoteDescription(d.offer); await flush();
        var ans = await pc.createAnswer(); await pc.setLocalDescription(ans);
        await S.calls.update(id, { answer: { type: ans.type, sdp: ans.sdp }, status: 'active' });
      } catch (e) { toast('কলে যোগ দেওয়া যায়নি'); finish(); return; }
      unsubs.push(S.calls.candListen(id, 'caller', addCand));
      unsubs.push(S.calls.listen(id, function (x) { if (!x || x.status === 'ended') { finish(); return; } watchDoc(x); }));
    }
    function decline(text) {
      if (!incoming) return;
      var id = incoming.id; incoming = null; stopRing(); clearTimeout(inT); hideLayer();
      S.calls.update(id, text ? { status: 'declined', why: 'msg' } : { status: 'declined' }).catch(function () {});
      if (text && opts.say) { try { opts.say(text); } catch (e) {} }
    }
    function hangup() { if (callId) S.calls.update(callId, { status: 'ended' }).catch(function () {}); finish(); }

    function finish() {
      if (ending) return; ending = true;
      stopRing(); clearTimeout(ringTimer); clearInterval(tick); clearInterval(qT); clearTimeout(recT); clearTimeout(recT2); clearTimeout(hideT); clearTimeout(inT);
      unsubs.forEach(function (u) { try { u(); } catch (e) {} }); unsubs = [];
      if (local) local.getTracks().forEach(function (t) { t.stop(); });
      if (pc) { try { pc.close(); } catch (e) {} }
      spkOn = false; try { window.AGNative && AGNative.reset && AGNative.reset(); } catch (e) {}
      try { if (wake) { wake.release(); wake = null; } } catch (e) {}
      var wasCaller = role === 'caller', id = callId, wasConn = connected, label = kind === 'audio' ? 'অডিও কল' : 'ভিডিও কল';
      var secs = connected ? Math.floor((Date.now() - startedAt) / 1000) : 0;
      pc = null; local = null; callId = null; role = null; connected = false;
      hideLayer(); layer.onclick = null; upgrading = false; badStreak = 0; tipped = false;
      if (wasConn) { endTone(); try { navigator.vibrate && navigator.vibrate([40, 60, 40]); } catch (e) {} toast(label + ' শেষ · ' + fmt(secs)); }
      if (wasCaller) {
        log(wasConn ? label + ' · ' + fmt(secs) : 'মিসড ' + label);
        if (id) setTimeout(function () { S.calls.remove(id).catch(function () {}); }, 8000);
      }
    }

    var stopIncoming = function () {};
    if (!S.demo) {
      stopIncoming = S.calls.ringing(function (ch) {
        if (ch.type === 'removed') { if (incoming && incoming.id === ch.id) { incoming = null; stopRing(); hideLayer(); } return; }
        if (ch.data.from === S.me || Date.now() - ch.data.at > 60000 || ch.id === callId || (incoming && incoming.id === ch.id)) return;
        if (pc || incoming) { S.calls.update(ch.id, { status: 'declined', why: 'busy' }).catch(function () {}); return; }
        showIncoming(ch.id, ch.data);
      });
    }
    return AG.__calls = {
      preview: function (t) { showIncoming('x', { type: t || 'video' }); },
      video: function () { start('video'); },
      audio: function () { start('audio'); },
      destroy: function () { try { stopIncoming(); } catch (e) {} if (pc) hangup(); }
    };
  };
})(window.AG);
