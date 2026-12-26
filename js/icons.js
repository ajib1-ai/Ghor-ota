/* নিজেদের আঁকা আইকন: নরম রঙের গোল-চৌকো বোতাম + সাদা নকশা */
(function () {
  var HEART = 'M0 -6C0 -14 -14 -14 -14 -4C-14 3 -6 8 0 14C6 8 14 3 14 -4C14 -14 0 -14 0 -6Z';
  var C = {
    chat: ['#ff8fb3', '#e5487f'], call: ['#7ec8ff', '#3d7be0'], gift: ['#ffb36b', '#ef5f6b'], game: ['#a58bff', '#6a4fe0'], shop: ['#ffcf6b', '#f08a3a'],
    secret: ['#7b8cff', '#3b3a9c'], days: ['#ff9aa8', '#d6456a'], magic: ['#ffd86b', '#f59a2f'], pulse: ['#ff7a8a', '#d6264d'], hug: ['#ffb27a', '#f06a5a'],
    kiss: ['#ff7aa8', '#c8264f'], rose: ['#ff8aa0', '#c0304f'], miss: ['#9cc9ff', '#6b8be8'],
    fight: ['#ff8a6b', '#d62f4f'], ludo: ['#ff8fb3', '#e5487f'], snl: ['#7fd68a', '#2f9e6a'], ttt: ['#8fb4ff', '#4a63d8'], c4: ['#ffd36b', '#ef8a3a'],
    mem: ['#c79bff', '#8250e0'], rps: ['#ffb08a', '#e8605a'], nim: ['#7fd0d8', '#2f8fa8'], war: ['#9aa6ff', '#5a48c8'], bstreak7: ['#ffb36b', '#ef5f3a'], bstreak30: ['#ffd86b', '#e8a020'], bmsg: ['#ff8fb3', '#e5487f'], bstar: ['#c79bff', '#8250e0'], know: ['#ffcf6b', '#f0883a'], ship: ['#7fb8ff', '#2457c9'], mine: ['#ffb36b', '#e0452f'], dots: ['#9be7c4', '#17977a'], quiz: ['#ff9fc4', '#cf3f86']
  };
  var W = '#fff';
  function h(x, y, s, f) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="' + HEART + '" fill="' + f + '"/>'; }
  var G = {
    chat: function (c) { return '<path d="M16 20a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8H31l-9 8v-8h-2a8 8 0 0 1-4-7z" fill="' + W + '"/>' + h(32, 27, .9, c[1]); },
    call: function (c) { return '<rect x="13" y="22" width="27" height="21" rx="6.5" fill="' + W + '"/><path d="M43 30l9-6.5v19L43 36z" fill="' + W + '"/>' + h(26.5, 32, .5, c[1]); },
    gift: function (c) { return '<rect x="16" y="29" width="32" height="22" rx="4" fill="' + W + '"/><rect x="13" y="22" width="38" height="9" rx="3.5" fill="' + W + '" opacity=".92"/><rect x="29" y="22" width="6" height="29" fill="' + c[1] + '" opacity=".85"/><path d="M32 22c-6-1-11-3-9-8s9 0 9 8zM32 22c6-1 11-3 9-8s-9 0-9 8z" fill="' + W + '"/>'; },
    game: function (c) { return '<rect x="10" y="21" width="44" height="24" rx="12" fill="' + W + '"/><path d="M22 28v10M17 33h10" stroke="' + c[1] + '" stroke-width="3.6" stroke-linecap="round"/><circle cx="41" cy="30" r="3" fill="' + c[1] + '"/><circle cx="47" cy="36" r="3" fill="' + c[0] + '"/>'; },
    shop: function (c) { return '<path d="M17 25h30l3 25a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" fill="' + W + '"/><path d="M25 29v-5a7 7 0 0 1 14 0v5" fill="none" stroke="' + W + '" stroke-width="3.4" stroke-linecap="round"/>' + h(32, 38, .8, c[1]); },
    secret: function () { return '<path d="M38 13a19 19 0 1 0 13 29 15 15 0 0 1-13-29z" fill="' + W + '"/><path d="M47 14l1.8 4.4 4.4 1.8-4.4 1.8L47 26.4l-1.8-4.4-4.4-1.8 4.4-1.8z" fill="#ffe9a8"/>'; },
    days: function (c) { return '<rect x="13" y="17" width="38" height="34" rx="7" fill="' + W + '"/><rect x="21" y="12" width="5" height="11" rx="2.5" fill="' + W + '"/><rect x="38" y="12" width="5" height="11" rx="2.5" fill="' + W + '"/><rect x="13" y="26" width="38" height="3" fill="' + c[0] + '" opacity=".55"/>' + h(32, 39, .85, c[1]); },
    magic: function () { return '<path d="M30 11l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="' + W + '"/><path d="M48 10l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8z" fill="#fff6d0"/><path d="M47 40l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff6d0"/>'; },
    pulse: function (c) { return h(32, 31, 1.5, W) + '<path d="M13 32h12l4-8 6 16 4-8h12" fill="none" stroke="' + c[1] + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'; },
    hug: function (c) {
      var face = function (x, y, rot, skin) { return '<g transform="rotate(' + rot + ' ' + x + ' ' + y + ')"><circle cx="' + x + '" cy="' + y + '" r="10" fill="' + skin + '"/><path d="M' + (x - 5) + ' ' + (y - 1) + 'q2.2 -2.6 4.4 0M' + (x + 0.6) + ' ' + (y - 1) + 'q2.2 -2.6 4.4 0" fill="none" stroke="' + c[1] + '" stroke-width="1.7" stroke-linecap="round"/><path d="M' + (x - 3) + ' ' + (y + 3.2) + 'q3 3 6 0" fill="none" stroke="' + c[1] + '" stroke-width="1.7" stroke-linecap="round"/><circle cx="' + (x - 6) + '" cy="' + (y + 2.5) + '" r="1.9" fill="#ff7a9a" opacity=".6"/><circle cx="' + (x + 6) + '" cy="' + (y + 2.5) + '" r="1.9" fill="#ff7a9a" opacity=".6"/></g>'; };
      return '<ellipse cx="22" cy="57" rx="12" ry="13" fill="#fff"/><ellipse cx="42" cy="57" rx="12" ry="13" fill="#ffe9dc"/>' + face(25, 35, -9, '#fff') + face(39, 35, 9, '#ffe9dc') + '<path d="M11 54c9-6 33-6 42 0" fill="none" stroke="' + c[1] + '" stroke-width="4.6" stroke-linecap="round"/><path d="M11 54c9-6 33-6 42 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>' + h(32, 14, .6, '#fff') + h(16, 18, .28, '#fff') + h(48, 20, .3, '#fff');
    },
    kiss: function (c) {
      return '<circle cx="30" cy="35" r="19" fill="#fff"/><path d="M19 31q3-4 7 0M33 31q3-4 7 0" fill="none" stroke="' + c[1] + '" stroke-width="2.4" stroke-linecap="round"/><path d="M20 28l-2-2.5M24.5 26.5l-.6-3M35 26.5l.6-3M39.5 28l2-2.5" stroke="' + c[1] + '" stroke-width="1.5" stroke-linecap="round"/><circle cx="17.5" cy="39" r="3" fill="#ff7a9a" opacity=".55"/><circle cx="42.5" cy="39" r="3" fill="#ff7a9a" opacity=".55"/><path d="M26 43.5c1.6-3 3-2.4 4-1.2 1-1.2 2.4-1.8 4 1.2-.6 3.4-3 4.8-4 4.8s-3.4-1.4-4-4.8z" fill="' + c[1] + '"/>' + h(50, 19, .85, '#fff') + h(44, 9, .35, '#fff');
    },
    rose: function (c) { return '<path d="M32 38v16" stroke="' + W + '" stroke-width="3.6" stroke-linecap="round"/><path d="M32 48c6-8 12-6 14-6-1 7-7 10-14 6z" fill="' + W + '" opacity=".9"/><circle cx="32" cy="26" r="14" fill="' + W + '"/><path d="M32 26m-8 0a8 8 0 1 1 8 8m-4-8a4 4 0 1 1 4 4" fill="none" stroke="' + c[1] + '" stroke-width="2.4" stroke-linecap="round"/>'; },
    miss: function (c) { return '<circle cx="32" cy="32" r="18" fill="' + W + '"/><ellipse cx="25.5" cy="29" rx="4" ry="4.8" fill="' + c[1] + '"/><ellipse cx="38.5" cy="29" rx="4" ry="4.8" fill="' + c[1] + '"/><circle cx="26.8" cy="27.4" r="1.5" fill="' + W + '"/><circle cx="39.8" cy="27.4" r="1.5" fill="' + W + '"/><path d="M27 41q5-4 10 0" fill="none" stroke="' + c[1] + '" stroke-width="2.4" stroke-linecap="round"/><path d="M46 36q3 4 0 7q-3-3 0-7z" fill="#8cc4ff"/>'; }
  };
  G.fight = function (c) { return '<path d="M20 14l24 28M44 14L20 42" stroke="' + W + '" stroke-width="5" stroke-linecap="round"/><path d="M15 44l7-7 5 5-7 7zM49 44l-7-7-5 5 7 7z" fill="' + W + '"/>' + h(32, 52, .45, W); };
  G.ludo = function (c) { var d = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="' + c[1] + '"/>'; }; return '<rect x="14" y="14" width="36" height="36" rx="9" fill="' + W + '"/>' + d(24, 24) + d(40, 24) + d(32, 32) + d(24, 40) + d(40, 40); };
  G.snl = function (c) { return '<path d="M20 50V14M34 50V14M20 22h14M20 32h14M20 42h14" stroke="' + W + '" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M46 16c-8 2-8 9 0 11s8 9 0 11" stroke="' + W + '" stroke-width="4.5" stroke-linecap="round" fill="none"/><circle cx="46" cy="16" r="3.4" fill="' + W + '"/>'; };
  G.ttt = function (c) { return '<path d="M25 13v38M39 13v38M13 25h38M13 39h38" stroke="' + W + '" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M15 15l8 8M23 15l-8 8" stroke="' + W + '" stroke-width="3.6" stroke-linecap="round"/><circle cx="46" cy="46" r="5" fill="none" stroke="' + W + '" stroke-width="3.6"/>'; };
  G.c4 = function (c) { var o = ''; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) o += '<circle cx="' + (20 + j * 12) + '" cy="' + (20 + i * 12) + '" r="4.6" fill="' + ((i + j) % 2 ? W : c[1]) + '" ' + ((i + j) % 2 ? '' : 'opacity=".9"') + '/>'; return '<rect x="11" y="11" width="42" height="42" rx="10" fill="' + W + '" opacity=".28"/>' + o; };
  G.mem = function (c) { return '<rect x="12" y="18" width="23" height="30" rx="5" fill="' + W + '" opacity=".6" transform="rotate(-10 23 33)"/><rect x="29" y="16" width="23" height="30" rx="5" fill="' + W + '" transform="rotate(8 40 31)"/>' + h(41, 30, .7, c[1]); };
  G.rps = function (c) { return '<circle cx="32" cy="32" r="17" fill="' + W + '"/><path d="M24 30h16M25 36h14" stroke="' + c[1] + '" stroke-width="2.6" stroke-linecap="round"/><path d="M26 30v-5M31 29v-6M36 29v-5M41 30v-4" stroke="' + c[1] + '" stroke-width="3.2" stroke-linecap="round"/>'; };
  G.nim = function (c) { return '<rect x="14" y="20" width="6" height="26" rx="3" fill="' + W + '"/><rect x="25" y="14" width="6" height="32" rx="3" fill="' + W + '"/><rect x="36" y="24" width="6" height="22" rx="3" fill="' + W + '"/><rect x="47" y="30" width="5" height="16" rx="2.5" fill="' + W + '" opacity=".7"/><rect x="11" y="48" width="42" height="4" rx="2" fill="' + W + '" opacity=".6"/>'; };
  G.war = function (c) { return '<path d="M32 11l17 6v14c0 11-8 18-17 22-9-4-17-11-17-22V17z" fill="' + W + '"/><path d="M32 20v24M24 30h16" stroke="' + c[1] + '" stroke-width="3.6" stroke-linecap="round"/>'; };
  G.ship = function (c) { return '<path d="M12 38h40l-6 11H18z" fill="' + W + '"/><path d="M30 14v22M30 16l14 16H30z" fill="' + W + '" opacity=".85"/><path d="M10 54q5-4 11 0t11 0t11 0t11 0" stroke="' + W + '" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>'; };
  G.mine = function (c) { return '<circle cx="32" cy="35" r="15" fill="' + W + '"/><path d="M32 14v8M16 22l6 5M48 22l-6 5M12 38h6M46 38h6" stroke="' + W + '" stroke-width="3.4" stroke-linecap="round"/><circle cx="27" cy="31" r="3.6" fill="' + c[1] + '" opacity=".35"/>'; };
  G.dots = function (c) { var o = ''; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) o += '<circle cx="' + (16 + j * 16) + '" cy="' + (16 + i * 16) + '" r="3.6" fill="' + W + '"/>'; return o + '<path d="M16 16h16M32 16v16M16 32V16" stroke="' + W + '" stroke-width="3" stroke-linecap="round" opacity=".7"/><rect x="18" y="18" width="12" height="12" rx="2" fill="' + W + '" opacity=".45"/>'; };
  G.know = function (c) { return '<circle cx="32" cy="27" r="14" fill="' + W + '"/><rect x="26" y="40" width="12" height="7" rx="3" fill="' + W + '"/><rect x="28" y="49" width="8" height="4" rx="2" fill="' + W + '" opacity=".8"/><path d="M26 28l4 4 8-9" stroke="' + c[1] + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'; };
  G.quiz = function (c) { return '<circle cx="32" cy="32" r="19" fill="' + W + '"/><path d="M26 27a6 6 0 1 1 9 5c-2 1.5-3 2.5-3 5" stroke="' + c[1] + '" stroke-width="3.8" stroke-linecap="round" fill="none"/><circle cx="32" cy="43.5" r="2.4" fill="' + c[1] + '"/>'; };
  G.bstreak7 = function () { return '<path d="M32 10c2 9 12 13 12 26a12 12 0 0 1-24 0c0-6 3-9 6-12 0 5 3 7 5 7-2-8 0-15 1-21z" fill="' + W + '"/>'; };
  G.bstreak30 = function (c) { return '<path d="M14 46l-3-22 12 10 9-16 9 16 12-10-3 22z" fill="' + W + '"/><rect x="14" y="48" width="36" height="5" rx="2.5" fill="' + W + '" opacity=".8"/>'; };
  G.bmsg = function (c) { return h(32, 31, 1.6, W); };
  G.bstar = function () { return '<path d="M32 10l6.5 14 15 1.8-11 10.2 3 15L32 43.5 18.5 51l3-15L10.5 25.8l15-1.8z" fill="' + W + '"/>'; };
  /* হার্ট-মাসকট: মুখের ভাব সংখ্যা অনুযায়ী */
  window.AG_MASCOT = function (i, hgt) {
    var m = i % 8, eyes, mouth;
    var open = '<ellipse cx="24" cy="38" rx="2.8" ry="3.6" fill="#4a1d2e"/><ellipse cx="40" cy="38" rx="2.8" ry="3.6" fill="#4a1d2e"/><circle cx="25" cy="36.8" r="1.1" fill="#fff"/><circle cx="41" cy="36.8" r="1.1" fill="#fff"/>';
    if (m === 3) eyes = '<path d="M21 38q3-3 6 0" stroke="#4a1d2e" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="40" cy="38" rx="2.8" ry="3.6" fill="#4a1d2e"/><circle cx="41" cy="36.8" r="1.1" fill="#fff"/>';
    else if (m === 5) eyes = '<path d="M21 38q3 3 6 0M37 38q3 3 6 0" stroke="#4a1d2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    else if (m === 6) eyes = '<path transform="translate(24 38) scale(.38)" d="' + HEART + '" fill="#e5254f"/><path transform="translate(40 38) scale(.38)" d="' + HEART + '" fill="#e5254f"/>';
    else eyes = open;
    if (m === 2) mouth = '<path d="M27 50q5-4 10 0" stroke="#4a1d2e" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M46 42q3 4 0 7q-3-3 0-7z" fill="#8cc4ff"/>';
    else if (m === 7) mouth = '<ellipse cx="32" cy="49" rx="2.6" ry="3" fill="#4a1d2e"/>';
    else if (m === 1 || m === 4 || m === 6) mouth = '<path d="M26 46q6 9 12 0z" fill="#4a1d2e"/><path d="M29 49q3 2.5 6 0" stroke="#ff7a9a" stroke-width="2" fill="none"/>';
    else mouth = '<path d="M27 47q5 5 10 0" stroke="#4a1d2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    var extra = m === 4 ? '<path d="M8 14l1.5 4 4 1.5-4 1.5L8 25l-1.5-4-4-1.5 4-1.5z" fill="#ffd86b"/><path d="M56 12l1.2 3 3 1.2-3 1.2L56 20l-1.2-3-3-1.2 3-1.2z" fill="#ffd86b"/>' : (m === 6 ? '<path d="M50 8l3 6 6 1-4.4 4 1 6-5.6-3-5.6 3 1-6L41 15l6-1z" fill="#ffd86b"/>' : '');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fb0"/><stop offset="1" stop-color="#e5487f"/></linearGradient></defs><g transform="translate(32 34) scale(2.05)"><path d="' + HEART + '" fill="url(#m)"/></g><ellipse cx="22" cy="21" rx="6" ry="3.4" fill="#fff" opacity=".35" transform="rotate(-25 22 21)"/>' + eyes + mouth + '<circle cx="18" cy="44" r="3.4" fill="#ff5c86" opacity=".45"/><circle cx="46" cy="44" r="3.4" fill="#ff5c86" opacity=".45"/>' + extra + '</svg>';
    return '<img class="mascot" alt="" style="height:' + (hgt || 96) + 'px" src="data:image/svg+xml,' + encodeURIComponent(svg) + '">';
  };
  var cache = {};
  /* ঋতুর নিজস্ব রং ও নকশা: প্রতি ঋতুতে বোতামের চেহারা আলাদা */
  /* প্রতিটা বোতামের নিজের আলাদা রং; ঋতু শুধু রঙের মেজাজ (উজ্জ্বলতা, গাঢ়ত্ব) বদলায় */
  var HUE = { gift: 350, game: 270, shop: 28, secret: 235, days: 328, magic: 46, pulse: 352, call: 195, chat: 158, hug: 36, kiss: 316, rose: 268, miss: 208 };
  var MOOD = { grishmo: [10, 92, 54], borsha: [-8, 66, 44], shorot: [0, 86, 58], hemonto: [12, 66, 48], shit: [-8, 62, 60], boshonto: [4, 84, 56] };
  var SP = {};
  Object.keys(MOOD).forEach(function (sc) { SP[sc] = function (n) { var m = MOOD[sc], h = ((HUE[n] || 330) + m[0] + 360) % 360, l = m[2]; if (h > 35 && h < 75) l -= 9; return ['hsl(' + (h - 6) + ',' + m[1] + '%,' + (l + 10) + '%)', 'hsl(' + (h + 8) + ',' + Math.min(100, m[1] + 6) + '%,' + (l - 11) + '%)']; }; });
  var MO = {
    grishmo: '<circle cx="56" cy="8" r="15" fill="#fff" opacity=".2"/><circle cx="56" cy="8" r="8" fill="#fff" opacity=".28"/><path d="M0 58q16-8 32 0t32 0v8H0z" fill="#fff" opacity=".16"/>',
    borsha: '<path d="M9 7l-3 8M19 3l-3 8M55 13l-3 8M45 5l-3 8M60 40l-3 8" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".42"/><ellipse cx="52" cy="9" rx="12" ry="5" fill="#fff" opacity=".22"/>',
    shorot: '<ellipse cx="50" cy="9" rx="13" ry="5" fill="#fff" opacity=".4"/><ellipse cx="43" cy="12" rx="8" ry="4.4" fill="#fff" opacity=".4"/><ellipse cx="9" cy="58" rx="3" ry="9" fill="#fff" opacity=".35"/><ellipse cx="16" cy="60" rx="2.6" ry="8" fill="#fff" opacity=".3"/>',
    hemonto: '<path d="M8 66q2-16 7-24M15 66q2-14 8-20M58 66q-1-14-5-20" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".38" fill="none"/><ellipse cx="15" cy="41" rx="2.2" ry="4.5" fill="#fff" opacity=".4"/><ellipse cx="23" cy="44" rx="2" ry="4" fill="#fff" opacity=".35"/><circle cx="55" cy="10" r="6" fill="#fff" opacity=".25"/>',
    shit: '<circle cx="9" cy="9" r="2.2" fill="#fff" opacity=".7"/><circle cx="52" cy="8" r="2.8" fill="#fff" opacity=".7"/><circle cx="58" cy="30" r="1.8" fill="#fff" opacity=".6"/><circle cx="6" cy="40" r="1.8" fill="#fff" opacity=".6"/><circle cx="46" cy="58" r="2" fill="#fff" opacity=".6"/><path d="M0 60q16-6 32 0t32 0v8H0z" fill="#fff" opacity=".25"/>',
    boshonto: '<ellipse cx="52" cy="10" rx="5" ry="2.8" fill="#fff" opacity=".5" transform="rotate(35 52 10)"/><ellipse cx="58" cy="19" rx="4" ry="2.4" fill="#fff" opacity=".45" transform="rotate(-20 58 19)"/><ellipse cx="9" cy="55" rx="5" ry="2.8" fill="#fff" opacity=".45" transform="rotate(-30 9 55)"/><circle cx="15" cy="9" r="3" fill="#ffe27a" opacity=".6"/>'
  };
  var ORDER = ['chat', 'call', 'gift', 'game', 'shop', 'secret', 'days', 'magic', 'pulse', 'hug', 'kiss', 'rose', 'miss'];
  var PNG = { chat: 1, call: 1, game: 1, days: 1, magic: 1, pulse: 1, hug: 1, kiss: 1, rose: 1, miss: 1 };
  window.AG_ICON = function (n, sc, round) {
    if (PNG[n]) { var pf = 'b_ic_' + (round && n === 'pulse' ? 'pulse2' : n) + '.png'; return (window.AG_UI && AG_UI[pf]) || ('img/ui/' + pf); }
    try { sc = sc || document.documentElement.getAttribute('data-scn') || ''; } catch (e) { sc = sc || ''; }
    var key = n + '|' + sc + (round ? '|r' : ''); if (cache[key]) return cache[key]; var c = C[n]; if (!c) return '';
    var motif = '';
    if (SP[sc] && HUE[n] != null) { c = SP[sc](n); motif = MO[sc]; }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient><clipPath id="k"><rect width="64" height="64" rx="' + (round ? 32 : 19) + '"/></clipPath></defs><rect width="64" height="64" rx="' + (round ? 32 : 19) + '" fill="url(#g)"/><g clip-path="url(#k)"><ellipse cx="22" cy="10" rx="20" ry="8" fill="#fff" opacity=".18"/>' + motif + '</g>' + (round ? '<circle cx="32" cy="32" r="29.2" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.8"/>' : '') + G[n](c) + '</svg>';
    return cache[key] = 'data:image/svg+xml,' + encodeURIComponent(svg);
  };
})();

/* হার্টের ভেতরে দুজনের নামের প্রথম অক্ষর */
window.AG_EMBLEM = function (a, b) {
  var P = 'M60 98C22 70 8 52 8 34C8 18 20 8 34 8C46 8 55 14 60 24C65 14 74 8 86 8C100 8 112 18 112 34C112 52 98 70 60 98Z';
  return '<svg class="emb" viewBox="0 0 120 108" width="112" height="100" aria-hidden="true"><defs><linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--rose-2, #e8657a)"/><stop offset="1" stop-color="var(--deep, #b32c44)"/></linearGradient></defs>' +
    '<path d="' + P + '" fill="url(#eg)"/><path d="M30 16C22 20 17 28 17 36" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>' +
    '<g fill="#fff" font-family="var(--f-display), sans-serif" font-weight="800" font-size="27" text-anchor="middle"><text x="39" y="53">' + a + '</text><text x="81" y="53">' + b + '</text></g>' +
    '<path transform="translate(60 40) scale(.62)" d="M0 -6C0 -14 -14 -14 -14 -4C-14 3 -6 8 0 14C6 8 14 3 14 -4C14 -14 0 -14 0 -6Z" fill="#fff" fill-opacity=".92"></path></svg>';
};
