/* ছয় ঋতুর আঁকা দৃশ্য (SVG)। নতুন রূপে অ্যাপের পেছনে ফোটে। ছবি-ফাইল লাগে না। */
(function () {
  /* হালকা মোড: দুর্বল ফোনে ভারী ঝকমকি কমে যায় (সেটিং থেকে বন্ধ-চালু করা যাবে: localStorage ag-lite = 0/1) */
  try { var lv = localStorage.getItem('ag-lite'), lo = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4); if (lv === '1' || (lv !== '0' && lo)) document.documentElement.classList.add('lite'); } catch (e) {}
  var R = function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
  function dots(seed, n, f) { var r = R(seed), o = ''; for (var i = 0; i < n; i++) o += f(r, i); return o; }
  function cloud(x, y, s, c, o) { return '<g fill="' + c + '" opacity="' + o + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + 46 * s + '" ry="' + 16 * s + '"/><ellipse cx="' + (x - 24 * s) + '" cy="' + (y + 4 * s) + '" rx="' + 26 * s + '" ry="' + 13 * s + '"/><ellipse cx="' + (x + 22 * s) + '" cy="' + (y - 8 * s) + '" rx="' + 28 * s + '" ry="' + 16 * s + '"/></g>'; }
  var S = {};
  S.grishmo = function () {
    return '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset=".55" stop-color="#ffab6b"/><stop offset="1" stop-color="#ff8a6b"/></linearGradient><radialGradient id="b"><stop offset="0" stop-color="#fff7d6"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="800" fill="url(#a)"/><circle cx="290" cy="190" r="150" fill="url(#b)"/><circle cx="290" cy="190" r="52" fill="#fff4c9"/>' +
      cloud(90, 120, 1, '#fff', .5) + cloud(330, 330, .8, '#fff', .35) +
      '<path d="M0 470 Q120 420 230 460 T400 440 V800 H0Z" fill="#e8934f" opacity=".55"/><path d="M0 520 Q150 470 260 510 T400 495 V800 H0Z" fill="#c9693a" opacity=".6"/>' +
      '<g fill="#6b3a22"><rect x="52" y="330" width="14" height="190" rx="6"/></g><g fill="#3f7a3a"><circle cx="58" cy="300" r="64"/><circle cx="14" cy="335" r="48"/><circle cx="104" cy="338" r="50"/><circle cx="58" cy="258" r="44"/></g>' +
      dots(7, 9, function (r) { return '<ellipse cx="' + (10 + r() * 100) + '" cy="' + (270 + r() * 90) + '" rx="6" ry="8" fill="#ffc83a"/>'; });
  };
  S.borsha = function () {
    return '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f8ea3"/><stop offset=".6" stop-color="#9fb8c4"/><stop offset="1" stop-color="#c6d7d8"/></linearGradient></defs>' +
      '<rect width="400" height="800" fill="url(#a)"/>' + cloud(80, 90, 1.5, '#4d6677', .7) + cloud(300, 70, 1.7, '#566f80', .75) + cloud(190, 170, 1.4, '#e8f0f2', .45) + cloud(350, 230, 1.1, '#dbe7ea', .4) +
      dots(11, 46, function (r) { var x = r() * 420, y = 120 + r() * 400; return '<path d="M' + x + ' ' + y + ' l-7 24" stroke="#f2fbff" stroke-width="1.6" stroke-linecap="round" opacity="' + (.25 + r() * .4) + '"/>'; }) +
      '<path d="M0 560 Q100 520 200 550 T400 530 V800 H0Z" fill="#4f8a62" opacity=".7"/><path d="M0 610 Q120 580 240 604 T400 590 V800 H0Z" fill="#3b7452"/>' +
      '<g stroke="#3b7452" stroke-width="5" stroke-linecap="round"><path d="M70 640 V540"/><path d="M300 640 V520"/></g>' +
      [[70, 530], [300, 510]].map(function (p) { return '<g><circle cx="' + p[0] + '" cy="' + p[1] + '" r="22" fill="#f7d65a"/>' + dots(p[0], 14, function (r, i) { var a = i / 14 * 6.283; return '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + (p[0] + Math.cos(a) * 30) + '" y2="' + (p[1] + Math.sin(a) * 30) + '" stroke="#fbe58a" stroke-width="2"/>'; }) + '</g>'; }).join('');
  };
  S.shorot = function () {
    return '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb0f0"/><stop offset=".7" stop-color="#b9e0fb"/><stop offset="1" stop-color="#eaf6ff"/></linearGradient></defs>' +
      '<rect width="400" height="800" fill="url(#a)"/>' + cloud(90, 130, 1.5, '#fff', .95) + cloud(310, 90, 1.2, '#fff', .9) + cloud(230, 250, 1.8, '#fff', .8) + cloud(40, 330, 1.1, '#fff', .7) +
      '<path d="M0 520 Q130 490 260 515 T400 500 V800 H0Z" fill="#a9d28a" opacity=".6"/>' +
      dots(3, 22, function (r) { var x = r() * 400, h = 90 + r() * 120, y = 640, c = (r() - .5) * 50; return '<g><path d="M' + x + ' ' + (y + 60) + ' Q' + (x + c) + ' ' + (y - h / 2) + ' ' + (x + c * 1.6) + ' ' + (y - h) + '" stroke="#8aa56a" stroke-width="2.4" fill="none"/><ellipse cx="' + (x + c * 1.6) + '" cy="' + (y - h - 22) + '" rx="9" ry="30" fill="#fff" opacity=".96" transform="rotate(' + (c * .6) + ' ' + (x + c * 1.6) + ' ' + (y - h) + ')"/></g>'; });
  };
  S.hemonto = function () {
    return '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5d9a0"/><stop offset=".6" stop-color="#fbe9c6"/><stop offset="1" stop-color="#fdf3e0"/></linearGradient></defs>' +
      '<rect width="400" height="800" fill="url(#a)"/><circle cx="120" cy="260" r="46" fill="#fff0c4" opacity=".9"/><circle cx="120" cy="260" r="90" fill="#ffe7a8" opacity=".35"/>' +
      '<path d="M0 420 Q100 380 200 410 T400 395 V800 H0Z" fill="#d9a84e" opacity=".5"/>' +
      [470, 510, 555, 605, 660].map(function (y, i) { return '<path d="M0 ' + y + ' Q120 ' + (y - 26 + i * 4) + ' 240 ' + y + ' T400 ' + (y - 8) + ' V800 H0Z" fill="' + ['#e2b552', '#d6a23c', '#c9902f', '#b97f27', '#a56e22'][i] + '"/>'; }).join('') +
      '<rect y="330" width="400" height="60" fill="#fff" opacity=".28"/><rect y="400" width="400" height="26" fill="#fff" opacity=".22"/>' +
      dots(5, 30, function (r) { var x = r() * 400, y = 480 + r() * 200; return '<path d="M' + x + ' ' + y + ' q3 -14 9 -22" stroke="#8a5a1a" stroke-width="1.6" fill="none" opacity=".5"/>'; });
  };
  S.shit = function () {
    return '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8c9ea"/><stop offset=".55" stop-color="#e6d9ec"/><stop offset="1" stop-color="#fbe6dc"/></linearGradient></defs>' +
      '<rect width="400" height="800" fill="url(#a)"/><circle cx="270" cy="410" r="40" fill="#ffd9a8"/><circle cx="270" cy="410" r="95" fill="#ffd9a8" opacity=".3"/>' +
      '<rect y="380" width="400" height="40" fill="#fff" opacity=".35"/><rect y="450" width="400" height="30" fill="#fff" opacity=".3"/>' +
      '<path d="M0 480 Q140 450 280 478 T400 466 V800 H0Z" fill="#9aa9c9" opacity=".55"/><path d="M0 540 Q160 510 300 538 T400 528 V800 H0Z" fill="#7d8db3" opacity=".65"/>' +
      '<g fill="#4a3f5c"><path d="M82 560 Q86 400 98 330 L102 330 Q100 420 108 560Z"/></g><g stroke="#4a3f5c" stroke-width="4" stroke-linecap="round" fill="none"><path d="M100 332 Q60 300 30 322"/><path d="M100 332 Q70 280 48 270"/><path d="M100 332 Q100 280 104 250"/><path d="M100 332 Q140 290 170 300"/><path d="M100 332 Q132 312 160 338"/></g><ellipse cx="104" cy="352" rx="8" ry="11" fill="#b4623a"/>' +
      dots(9, 26, function (r) { return '<circle cx="' + (r() * 400) + '" cy="' + (560 + r() * 160) + '" r="' + (1.5 + r() * 2) + '" fill="#fff" opacity="' + (.4 + r() * .5) + '"/>'; });
  };
  S.boshonto = function () {
    return '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc9c0"/><stop offset=".6" stop-color="#ffe3d6"/><stop offset="1" stop-color="#fff2ea"/></linearGradient></defs>' +
      '<rect width="400" height="800" fill="url(#a)"/>' + cloud(280, 110, 1.3, '#fff', .6) + cloud(60, 330, 1, '#fff', .45) +
      '<path d="M420 40 Q300 90 250 190 Q220 250 150 280" stroke="#6a4631" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M300 100 Q250 110 220 160" stroke="#6a4631" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      dots(21, 60, function (r) { var t = r(), x = 420 - t * 270 + (r() - .5) * 70, y = 40 + t * 230 + (r() - .5) * 90; return '<circle cx="' + x + '" cy="' + y + '" r="' + (6 + r() * 8) + '" fill="' + (r() > .35 ? '#e8312f' : '#ff7a2f') + '" opacity="' + (.75 + r() * .25) + '"/>'; }) +
      dots(33, 14, function (r) { return '<circle cx="' + (r() * 400) + '" cy="' + (320 + r() * 220) + '" r="' + (4 + r() * 3) + '" fill="#e8312f" opacity=".55"/>'; }) +
      '<path d="M0 600 Q130 570 260 596 T400 584 V800 H0Z" fill="#9bcf8e" opacity=".7"/><path d="M0 650 Q140 622 280 646 T400 634 V800 H0Z" fill="#79b86e"/>' +
      dots(44, 18, function (r) { return '<circle cx="' + (r() * 400) + '" cy="' + (610 + r() * 120) + '" r="' + (3 + r() * 3) + '" fill="#ffd84a"/>'; });
  };
  window.AG = window.AG || {};
  AG.seasonArt = function (id) {
    var nt = /^night-/.test(id); id = id.replace(/^night-/, ''); if (!/^(grishmo|borsha|shorot|hemonto|shit|boshonto|ghor-day|ghor-night)$/.test(id)) id = 'boshonto'; if (nt) id = 'night-' + id;
    var u = window.AG_IMG_MAP && AG_IMG_MAP['season/' + id]; if (u) return "url('" + u + "')";
    try { u = new URL('img/season/' + id + '.webp', document.baseURI).href; } catch (e) { u = 'img/season/' + id + '.webp'; }
    return "url('" + u + "')";
  };
  AG.paintSeason = function () {
    try {
      var w = AG.wall.id(), six = /^(grishmo|borsha|shorot|hemonto|shit|boshonto)$/.test(w), id = six ? w : AG.season().id, de = document.documentElement;
      de.style.setProperty('--sc-img', AG.seasonArt(w === 'spring' ? 'ghor-day' : id)); de.style.setProperty('--sc-img-dk', AG.seasonArt(w === 'spring' ? 'ghor-night' : 'night-' + id)); de.setAttribute('data-scn', id);
      if (de.classList.contains('nr') && w !== 'custom') de.setAttribute('data-season', id);
    } catch (e) {}
  };

})();
(function () { function go() { AG.paintSeason(); } go(); document.addEventListener('visibilitychange', go); })();
