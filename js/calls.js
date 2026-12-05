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
    function startRing(mode) { stopRing(); mode = mode || 'in'; ringOnce(mode); ringInt = setInterval(function () { ringOnce(mode); }, mode === 'back' ? 6000 : 2800); }
    function stopRing() { clearInterval(ringInt); ringInt = null; try { navigator.vibrate && navigator.vibrate(0); } catch (e) {} }

    function avatar() { return esc(AG.initial(partnerName())); }
    function fmt(s) { var m = Math.floor(s / 60), x = s % 60; return AG.bnStr(m + ':' + String(x).padStart(2, '0')); }

    function furAv() { return '<div class="fur-wrap big">' + AG.glassHeart(132, 'pink') + '<div class="mono"><span>' + avatar() + '</span></div></div>'; }
    function lbl(btn, t) { return '<div class="cb">' + btn + '<span>' + t + '</span></div>'; }
    function showUI(status, anim) {
      var video = kind === 'video';
      layer.innerHTML =
        '<div class="call-bg"><b></b><b></b></div>' +
        '<video id="rv" poster="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" disablepictureinpicture controlslist="nodownload nofullscreen noplaybackrate" class="' + (video ? '' : 'off') + '" autoplay playsinline></video>' +
        '<video id="lv" poster="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" disablepictureinpicture controlslist="nodownload nofullscreen noplaybackrate" class="' + (video ? '' : 'off') + '" autoplay playsinline muted></video>' +
        '<div class="call-shade"></div>' +
        '<div class="call-top"><div class="call-av"><i></i><i></i>' + furAv() + '</div><h2>' + esc(partnerName()) + '</h2><p id="cs" class="' + (anim ? 'anim' : '') + '">' + esc(status) + '</p></div>' +
        '<div class="call-btns">' +
          lbl('<button class="cbtn" id="cMic" type="button" aria-label="মাইক">' + ic('mic', 26) + '</button>', 'মাইক') +
          (video ? lbl('<button class="cbtn" id="cCam" type="button" aria-label="ক্যামেরা">' + ic('video', 26) + '</button>', 'ক্যামেরা') + lbl('<button class="cbtn" id="cFlip" type="button" aria-label="ক্যামেরা ঘোরাও">' + ic('flip', 26) + '</button>', 'উল্টাও') : '') +
          lbl('<button class="cbtn end" id="cEnd" type="button" aria-label="কল শেষ">' + ic('hangup', 26) + '</button>', 'শেষ') +
        '</div>';
      layer.classList.add('on'); layer.classList.toggle('pre', video && !connected); layer.classList.toggle('vid', video);
      if (local) { var lv0 = layer.querySelector('#lv'); lv0.srcObject = local; lv0.classList.add('has'); }
      layer.querySelector('#cEnd').onclick = hangup;
      layer.querySelector('#cMic').onclick = function (e) {
        var b = e.currentTarget, off = !b.classList.contains('off');
        b.classList.toggle('off', off); b.innerHTML = ic(off ? 'micoff' : 'mic', 26);
        if (local) local.getAudioTracks().forEach(function (t) { t.enabled = !off; });
      };
      var cam = layer.querySelector('#cCam');
      if (cam) cam.onclick = function (e) {
        var b = e.currentTarget, off = !b.classList.contains('off');
        b.classList.toggle('off', off); b.innerHTML = ic(off ? 'camoff' : 'video', 26);
        if (local) local.getVideoTracks().forEach(function (t) { t.enabled = !off; });
      };
      var flip = layer.querySelector('#cFlip');
      if (flip) flip.onclick = flipCamera;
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

    function showIncoming(id, d) {
      incoming = { id: id, d: d };
      var vid = d.type !== 'audio';
      layer.innerHTML =
        '<div class="call-bg"><b></b><b></b></div><div class="call-shade"></div>' +
        '<div class="call-top"><span class="call-tag">' + ic(vid ? 'video' : 'phone', 16) + ' ' + (vid ? 'ভিডিও কল' : 'অডিও কল') + '</span><div class="call-av"><i></i><i></i>' + furAv() + '</div><h2>' + esc(partnerName()) + '</h2><p class="anim">কল করছেন</p></div>' +
        '<div class="call-btns big">' + lbl('<button class="cbtn end" id="cNo" type="button" aria-label="ধরব না">' + ic('hangup', 30) + '</button>', 'ধরব না') + lbl('<button class="cbtn ok pulse" id="cYes" type="button" aria-label="ধরো">' + ic(vid ? 'video' : 'phone', 30) + '</button>', 'ধরো') + '</div>';
      layer.classList.remove('pre', 'vid'); layer.classList.add('on');
      layer.querySelector('#cYes').onclick = accept;
      layer.querySelector('#cNo').onclick = decline;
      startRing('in');
    }

    async function getMedia(type) {
      return navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: { ideal: true }, noiseSuppression: { ideal: true }, autoGainControl: { ideal: true }, channelCount: { ideal: 1 } },
        video: type === 'video' ? { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } } : false
      });
    }
    function setupPc() {
      pending = []; remoteSet = false; connected = false; ending = false;
      pc = new RTCPeerConnection({ iceServers: window.AG_ICE || [] });
      local.getTracks().forEach(function (t) { pc.addTrack(t, local); });
      pc.ontrack = function (e) {
        var rv = layer.querySelector('#rv');
        if (rv && e.streams[0]) {
          rv.srcObject = e.streams[0]; rv.classList.add('has');
          var p = rv.play && rv.play();
          if (p && p.catch) p.catch(function () { var go = function () { rv.play().catch(function () {}); layer.removeEventListener('click', go); }; layer.addEventListener('click', go); toast('ছবি বা আওয়াজ না এলে পর্দায় একবার ট্যাপ করো'); });
        }
      };
      pc.onconnectionstatechange = function () {
        if (!pc) return;
        if (pc.connectionState === 'connected') onConnected();
        if (pc.connectionState === 'failed') { toast('সংযোগ হয়নি। নেটওয়ার্ক বদলে আবার চেষ্টা করো'); hangup(); }
      };
    }
    function onConnected() {
      if (connected) return; connected = true; stopRing(); clearTimeout(ringTimer); try { if (audioCtx && audioCtx.suspend) audioCtx.suspend(); } catch (e) {}
      startedAt = Date.now(); layer.classList.remove('pre'); setStatus(fmt(0));
      tick = setInterval(function () { setStatus(fmt(Math.floor((Date.now() - startedAt) / 1000))); }, 1000);
      try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wake = l; }, function () {}); } catch (e) {}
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
        if (d.status === 'declined') { toast('কল ধরা হয়নি'); finish(); }
        if (d.status === 'ended') finish();
      }));
      unsubs.push(S.calls.candListen(id, 'callee', addCand));
      ringTimer = setTimeout(function () { if (!connected) { S.calls.update(id, { status: 'ended' }).catch(function () {}); toast('কেউ ধরেনি'); finish(); } }, 45000);
    }

    async function accept() {
      if (!incoming) return;
      var id = incoming.id, d = incoming.d; incoming = null; stopRing();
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
      unsubs.push(S.calls.listen(id, function (x) { if (!x || x.status === 'ended') finish(); }));
    }
    function decline() {
      if (!incoming) return;
      var id = incoming.id; incoming = null; stopRing(); hideLayer();
      S.calls.update(id, { status: 'declined' }).catch(function () {});
    }
    function hangup() { if (callId) S.calls.update(callId, { status: 'ended' }).catch(function () {}); finish(); }

    function finish() {
      if (ending) return; ending = true;
      stopRing(); clearTimeout(ringTimer); clearInterval(tick);
      unsubs.forEach(function (u) { try { u(); } catch (e) {} }); unsubs = [];
      if (local) local.getTracks().forEach(function (t) { t.stop(); });
      if (pc) { try { pc.close(); } catch (e) {} }
      try { if (wake) { wake.release(); wake = null; } } catch (e) {}
      var wasCaller = role === 'caller', id = callId, wasConn = connected, label = kind === 'audio' ? 'অডিও কল' : 'ভিডিও কল';
      var secs = connected ? Math.floor((Date.now() - startedAt) / 1000) : 0;
      pc = null; local = null; callId = null; role = null; connected = false;
      hideLayer();
      if (wasCaller) {
        log(wasConn ? label + ' · ' + fmt(secs) : 'মিসড ' + label);
        if (id) setTimeout(function () { S.calls.remove(id).catch(function () {}); }, 8000);
      }
    }

    var stopIncoming = function () {};
    if (!S.demo) {
      stopIncoming = S.calls.ringing(function (ch) {
        if (ch.type === 'removed') { if (incoming && incoming.id === ch.id) { incoming = null; stopRing(); hideLayer(); } return; }
        if (ch.data.from !== S.me && !pc && !incoming && Date.now() - ch.data.at < 60000) showIncoming(ch.id, ch.data);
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
