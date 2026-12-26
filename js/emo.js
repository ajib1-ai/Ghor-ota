/* ইমোজির বদলে নিজেদের আঁকা ছবি। ৬৪টা ছবি এক শিটে (img/ui/emo.png, ৮×৮)।
   পর্দায় যেখানেই এই ইমোজি আসুক, নিজে থেকেই ছবি বসে যায়। অন্য ইমোজি যেমন আছে তেমনই থাকে। */
window.AG = window.AG || {};
(function (AG) {
  'use strict';
  var ORDER = ['💗', '💞', '🤍', '💓', '💝', '💔', '❤', '🖤', '🔥', '💎', '✨', '⭐', '🌟', '🏆', '🎉', '🎁', '💌', '💬', '📞', '📹', '📅', '🔔', '🔒', '🔑', '🌙', '🌹', '🌸', '🌺', '🎀', '🕯', '☕', '🍬',
    '🎲', '🎮', '🎯', '💣', '🚢', '🐍', '⚔', '🔮', '😍', '😘', '🥺', '🤗', '🙈', '😊', '🥰', '😴', '🏠', '📱', '🛍', '🎨', '📚', '🖼', '👁', '💡', '✅', '❌', '🔄', '🔊', '🔇', '🎵', '🎤', '💍'];
  var ALIAS = { '🎊': '🎉', '🎆': '✨', '✦': '✨', '💖': '💗', '💕': '💞', '🩷': '💗', '❣': '💗', '🫶': '💗', '👀': '👁', '🔐': '🔒', '🎥': '📹', '📲': '📱', '🙂': '😊', '☺': '😊', '🛒': '🛍', '🖼️': '🖼', '🌷': '🌸', '🥀': '🌹', '🎶': '🎵', '🎙': '🎤', '🔆': '💡' };
  var MAP = {}, i;
  for (i = 0; i < ORDER.length; i++) MAP[ORDER[i]] = i;
  Object.keys(ALIAS).forEach(function (k) { MAP[k] = MAP[ALIAS[k]]; });
  var keys = Object.keys(MAP).sort(function (a, b) { return b.length - a.length; }).map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
  var RX = new RegExp('(?:' + keys.join('|') + ')\\ufe0f?', 'g');
  var url = (window.AG_UI && AG_UI['emo.png']) || 'img/ui/emo.png';
  try { if (!/^data:/.test(url)) url = new URL(url, document.baseURI).href; document.documentElement.style.setProperty('--emo', 'url("' + url + '")'); } catch (e) {}
  function span(ch) {
    var n = MAP[ch.replace(/\ufe0f/g, '')]; if (n == null) return null;
    var e = document.createElement('i'); e.className = 'em'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', ch);
    e.style.backgroundPosition = (n % 8) * 100 / 7 + '% ' + Math.floor(n / 8) * 100 / 7 + '%'; return e;
  }
  AG.emo = { map: MAP, html: function (s) { return String(s).replace(RX, function (m) { var n = MAP[m.replace(/\ufe0f/g, '')]; return n == null ? m : '<i class="em" style="background-position:' + (n % 8) * 100 / 7 + '% ' + Math.floor(n / 8) * 100 / 7 + '%"></i>'; }); } };
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE|NOSCRIPT|CANVAS)$/;
  function walk(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { RX.lastIndex = 0; if (RX.test(n.nodeValue)) { var p = n.parentNode; if (p && !SKIP.test(p.nodeName) && !(p.closest && p.closest('[contenteditable],textarea,svg'))) list.push(n); } }
    list.forEach(function (t) {
      var s = t.nodeValue, f = document.createDocumentFragment(), last = 0, m; RX.lastIndex = 0;
      while ((m = RX.exec(s))) { if (m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index))); var e = span(m[0]); f.appendChild(e || document.createTextNode(m[0])); last = m.index + m[0].length; }
      if (last < s.length) f.appendChild(document.createTextNode(s.slice(last)));
      t.parentNode.replaceChild(f, t);
    });
  }
  var pend = [], tm = 0, mo;
  function flush() {
    tm = 0; var list = pend; pend = [];
    try { mo.disconnect(); list.forEach(function (n) { if (n.isConnected) walk(n); }); } catch (e) {}
    try { mo.observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  }
  mo = new MutationObserver(function (recs) {
    for (var k = 0; k < recs.length; k++) {
      var r = recs[k];
      if (r.type === 'characterData') { if (r.target.parentNode) pend.push(r.target.parentNode); }
      else for (var q = 0; q < r.addedNodes.length; q++) { var n = r.addedNodes[q]; if (n.nodeType === 1) pend.push(n); else if (n.nodeType === 3 && n.parentNode) pend.push(n.parentNode); }
    }
    if (pend.length && !tm) tm = setTimeout(flush, 60);
  });
  function start() { pend.push(document.body); flush(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})(window.AG);
