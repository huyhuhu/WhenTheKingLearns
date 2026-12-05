// Ve hai do vien chinh, thanh tri, tuong giu thanh, tran cong thanh va canh de nghe bang SVG. Cu phap ES5.
(function () {
  'use strict';

  function r2(n) { return Math.round(n * 10) / 10; }
  function rect(x, y, w, h, cls, extra) { return '<rect class="' + cls + '" x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(w) + '" height="' + r2(h) + '"' + (extra || '') + '/>'; }
  function path(d, cls, extra) { return '<path class="' + cls + '" d="' + d + '"' + (extra || '') + '/>'; }
  function circle(x, y, r, cls, extra) { return '<circle class="' + cls + '" cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + r2(r) + '"' + (extra || '') + '/>'; }
  function text(x, y, s, cls) { return '<text class="' + cls + '" x="' + r2(x) + '" y="' + r2(y) + '">' + s + '</text>'; }
  function rnd(seed) { var a = (seed * 9301 + 49297) % 233280; return function () { a = (a * 9301 + 49297) % 233280; return a / 233280; }; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function king() { return window.App && window.App.hanko ? window.App.hanko().bg : '#c2452d'; }

  // Bo bien rang cua: tong vai song sin + nhieu theo diem; off noi rong deu de ve cac net song quanh bo
  function coast(cx, cy, r, seed, sx) {
    var R = rnd(seed), n = 40, ph = [R() * 6.3, R() * 6.3, R() * 6.3], jit = [], i;
    sx = sx || 1.25;
    for (i = 0; i < n; i++) jit.push(R() - 0.5);
    return function (off) {
      var pts = [], j, d;
      for (j = 0; j < n; j++) {
        var a = j / n * Math.PI * 2, k = 1 + 0.16 * Math.sin(2 * a + ph[0]) + 0.1 * Math.sin(3 * a + ph[1]) + 0.06 * Math.sin(7 * a + ph[2]) + jit[j] * 0.14;
        pts.push([cx + Math.cos(a) * (r * k * sx + off), cy + Math.sin(a) * (r * k + off)]);
      }
      d = 'M' + r2((pts[0][0] + pts[n - 1][0]) / 2) + ' ' + r2((pts[0][1] + pts[n - 1][1]) / 2);
      for (j = 0; j < n; j++) {
        var p = pts[j], q = pts[(j + 1) % n];
        d += 'Q' + r2(p[0]) + ' ' + r2(p[1]) + ' ' + r2((p[0] + q[0]) / 2) + ' ' + r2((p[1] + q[1]) / 2);
      }
      return d + 'Z';
    };
  }
  function island(cx, cy, r, seed, sx, fog) {
    var c = coast(cx, cy, r, seed, sx), s = '';
    s += path(c(16), 'ripple r3') + path(c(10), 'ripple r2') + path(c(5), 'ripple r1');
    s += path(c(0), 'shore-shadow', ' transform="translate(3 4)"') + path(c(0), 'land' + (fog ? ' fog' : '')) + path(c(-r * 0.22), 'plateau');
    return s;
  }
  function islets(cx, cy, r, seed) {
    var R = rnd(seed + 50), s = '', k = 1 + Math.floor(R() * 3);
    for (var i = 0; i < k; i++) {
      var a = R() * Math.PI * 2, d = r * (1.75 + R() * 0.35), c = coast(cx + Math.cos(a) * d * 1.25, cy + Math.sin(a) * d, 4 + R() * 5, seed + i * 13, 1.2);
      s += path(c(4), 'ripple r1') + path(c(0), 'land');
    }
    return s;
  }
  function mountain(x, y, w) {
    return '<g class="mtn">' + path('M' + r2(x) + ' ' + r2(y - w * 0.9) + 'L' + r2(x + w) + ' ' + r2(y) + 'H' + r2(x) + 'Z', 'mtn-shade') +
      path('M' + r2(x - w) + ' ' + r2(y) + 'L' + r2(x) + ' ' + r2(y - w * 0.9) + 'L' + r2(x + w) + ' ' + r2(y), 'mtn-line') + '</g>';
  }
  function curl(x, y, s, dir) {
    return 'M' + r2(x - dir * s * 2.6) + ' ' + r2(y + s * 0.9) + 'Q' + r2(x - dir * s * 1.2) + ' ' + r2(y + s * 1.3) + ' ' + r2(x) + ' ' + r2(y + s) +
      'A' + r2(s) + ' ' + r2(s) + ' 0 1 ' + (dir > 0 ? 0 : 1) + ' ' + r2(x - dir * s * 0.6) + ' ' + r2(y - s * 0.4) +
      'A' + r2(s * 0.55) + ' ' + r2(s * 0.55) + ' 0 1 ' + (dir > 0 ? 0 : 1) + ' ' + r2(x + dir * s * 0.1) + ' ' + r2(y + s * 0.3);
  }
  // Vien sang, loi toi de may trong nhu giau thu gi ben trong; xoan may va lan suong troi nhe phia tren
  function cloud(cx, cy, r, seed) {
    var R = rnd(seed + 90), c = [[cx, cy, r * 0.8]], rim = '', core = '', sw = '', i;
    for (i = 0; i < 7; i++) c.push([cx + (R() - 0.5) * r * 2.2, cy + (R() - 0.5) * r * 1.1, r * (0.5 + R() * 0.35)]);
    for (i = 0; i < c.length; i++) {
      rim += circle(c[i][0], c[i][1], c[i][2], 'cl-rim');
      core += circle(c[i][0] + 1, c[i][1] + 3, c[i][2] * 0.62, 'cl-core');
    }
    for (i = 0; i < 3; i++) sw += curl(c[i + 1][0], c[i + 1][1] - 2, 4 + R() * 3, R() > 0.5 ? 1 : -1);
    var wisp = 'M' + r2(cx - r * 1.4) + ' ' + r2(cy + r * 0.35) + 'q' + r2(r * 0.7) + ' -6 ' + r2(r * 1.4) + ' 0t' + r2(r * 1.4) + ' 0' +
      'M' + r2(cx - r * 0.9) + ' ' + r2(cy - r * 0.4) + 'q' + r2(r * 0.5) + ' -5 ' + r2(r * 1) + ' 0t' + r2(r * 1) + ' 0';
    return '<g class="cloud" filter="url(#exCloud)">' + rim + core + '</g>' +
      '<g class="mist" style="animation-delay:-' + r2(R() * 8) + 's">' + path(sw, 'swirl') + path(wisp, 'wisp') + '</g>';
  }
  // Hoa gio 16 canh kieu hai do co: moi canh chia doi nua dam nua nhat
  function rose(cx, cy, R) {
    var s = circle(cx, cy, R * 1.18, 'rose-ring') + circle(cx, cy, R * 1.08, 'rose-ring'), ticks = '', layers = ['', '', ''], k;
    for (k = 0; k < 32; k++) {
      var t = k * Math.PI / 16, l = k % 2 ? 0.04 : 0.1;
      ticks += 'M' + r2(cx + Math.cos(t) * R * 1.08) + ' ' + r2(cy + Math.sin(t) * R * 1.08) + 'L' + r2(cx + Math.cos(t) * R * (1.08 + l)) + ' ' + r2(cy + Math.sin(t) * R * (1.08 + l));
    }
    for (k = 0; k < 16; k++) {
      var a = k * Math.PI / 8 - Math.PI / 2, tier = k % 4 === 0 ? 0 : k % 2 === 0 ? 1 : 2, len = R * [1, 0.68, 0.42][tier], b = R * [0.17, 0.13, 0.1][tier];
      var tip = r2(cx + Math.cos(a) * len) + ' ' + r2(cy + Math.sin(a) * len), o = cx + ' ' + cy;
      var p1 = r2(cx + Math.cos(a + 0.5) * b) + ' ' + r2(cy + Math.sin(a + 0.5) * b), p2 = r2(cx + Math.cos(a - 0.5) * b) + ' ' + r2(cy + Math.sin(a - 0.5) * b);
      layers[2 - tier] += path('M' + o + 'L' + tip + 'L' + p1 + 'Z', 'rose-lt') + path('M' + o + 'L' + tip + 'L' + p2 + 'Z', k === 0 ? 'rose-n' : 'rose-dk');
    }
    return '<g class="rose">' + s + path(ticks, 'rose-tick') + layers.join('') + circle(cx, cy, R * 0.07, 'rose-hub') +
      text(cx, cy - R * 1.3, '北', 'rose-lab') + '</g>';
  }
  function rhumbs(cx, cy) {
    var d = '';
    for (var k = 0; k < 16; k++) {
      var a = k * Math.PI / 8;
      d += 'M' + cx + ' ' + cy + 'L' + r2(cx + Math.cos(a) * 1000) + ' ' + r2(cy + Math.sin(a) * 1000);
    }
    return d;
  }
  function wave(x, y) {
    return path('M' + x + ' ' + y + 'q6 -7 12 0t12 0t12 0M' + (x + 8) + ' ' + (y + 7) + 'q6 -6 12 0t12 0', 'wave');
  }
  function seal(x, y, ch, color) {
    return '<g class="seal" transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(-8)"><rect x="-9" y="-9" width="18" height="18" rx="2" style="fill:' + color + '"/>' +
      '<text y="5">' + ch + '</text></g>';
  }

  // ---------- hai do ----------
  // [x, y, ban kinh dao]; o cuoi la vuong thanh
  var FORTS = [[290, 318, 34], [372, 228, 30], [462, 330, 36], [532, 196, 32], [612, 300, 34], [676, 150, 50]];
  var PORT = [96, 372];
  // Cho neo thuyen khi danh tung thanh, chon tay de nam tren mat nuoc
  var ANCHOR = [[200, 292], [300, 170], [392, 408], [455, 190], [585, 395], [575, 105]];

  // Trai ve quanh goc (0,0): tuong da, tuong trinh co cong, thap canh, thanh hai tang; dung chung cho hai do va trang thanh
  function castleBody() {
    var s = path('M-15 7Q-13.5 1 -12.5 -3H12.5Q13.5 1 15 7Z', 'cm-base') + path('M-14.2 3H14.2M-13.2 0H13.2M-9 7V3M-2 7V3M6 7V3M12 7V3M-6 3V0M2 3V0M9 3V0', 'cm-joint');
    s += path('M-15.5 -3V-15M-11.5 -3V-15M-15.5 -5L-11.5 -11M-11.5 -5L-15.5 -11', 'cm-post') + rect(-16.5, -17, 6, 2.2, 'cm-wood') + path('M-17.8 -16.8L-13.5 -20.5L-9.2 -16.8Z', 'cm-roof');
    s += rect(-11, -7, 22, 4, 'cm-wall') + path('M-12 -7.3H12', 'cm-cap') + rect(-2.6, -7, 5.2, 4, 'cm-gate') + path('M-4 -7.8L0 -10L4 -7.8Z', 'cm-roof');
    s += rect(-7.5, -14, 15, 6.5, 'cm-wall') + path('M-4.5 -12h2v2.5h-2zM2.5 -12h2v2.5h-2zM-1 -12h2v2.5h-2z', 'cm-win') +
      path('M-11.5 -13.4Q-6.5 -14 -4.5 -17.2H4.5Q6.5 -14 11.5 -13.4L9.5 -14.6H-9.5Z', 'cm-roof');
    s += rect(-4.6, -21.5, 9.2, 4.5, 'cm-wall') + path('M-2.5 -20.3h1.6v2h-1.6zM0.9 -20.3h1.6v2h-1.6z', 'cm-win') +
      path('M-8 -21Q-4 -21.5 -2.4 -24.6H2.4Q4 -21.5 8 -21Z', 'cm-roof') + circle(-2.4, -24.9, 0.9, 'cm-gold') + circle(2.4, -24.9, 0.9, 'cm-gold');
    return s;
  }
  function castlePoles() { return path('M0 -25V-46M15 7V-21M15 -20.5H20.5', 'cm-pole') + circle(0, -46.6, 0.9, 'cm-gold'); }
  function castleFlags(st, flag) {
    var fl = flag ? ' style="fill:' + flag + '"' : '';
    return '<g class="cm-wave">' + path('M0 -45.5Q4 -47 8 -45.5T16 -45.5L13 -42L16 -38.5Q12 -40 8 -38.5T0 -38.5Z', 'cm-flag ' + st, fl) + circle(6.5, -42, 2.1, 'cm-mon') + '</g>' +
      '<g class="cm-wave slow">' + path('M15.4 -20.3H20.3V-8Q19 -9.4 17.8 -8T15.4 -8Z', 'cm-flag ' + st, fl) + path('M16.4 -18v6', 'cm-stripe') + '</g>';
  }
  function fortMark(x, y, st, flag, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + castleBody() + (st === 'fog' ? '' : castlePoles() + castleFlags(st, flag)) + '</g>';
  }
  // forts: [{st: fog|open|taken|gold, name, href}], target: chi so thanh dang nham toi
  function chart(forts, opts) {
    opts = opts || {};
    var i, f, s = '<defs><pattern id="exSeigaiha" width="28" height="14" patternUnits="userSpaceOnUse">' +
      '<path class="sea-arc" d="M0 14a14 14 0 0 1 28 0M4 14a10 10 0 0 1 20 0M8 14a6 6 0 0 1 12 0M-14 7a14 14 0 0 1 28 0M14 7a14 14 0 0 1 28 0"/></pattern>' +
      '<radialGradient id="exVignette" cx="50%" cy="50%" r="65%"><stop offset="55%" stop-opacity="0"/><stop offset="100%" stop-opacity="1"/></radialGradient>' +
      '<filter id="exGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3"/><feColorMatrix type="saturate" values="0"/></filter>' +
      '<filter id="exStain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="8"/><feColorMatrix type="saturate" values="0"/></filter>' +
      '<filter id="exCloud" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.4"/></filter>' +
      '<clipPath id="exClip"><rect x="16" y="16" width="768" height="428"/></clipPath></defs>';
    s += rect(0, 0, 800, 460, 'frame') + '<g clip-path="url(#exClip)">' + rect(0, 0, 800, 460, 'seawash') + rect(0, 0, 800, 460, 'seapat', ' fill="url(#exSeigaiha)"');
    var grid = '';
    for (i = 112; i < 784; i += 96) grid += 'M' + i + ' 16V444';
    for (i = 108; i < 444; i += 92) grid += 'M16 ' + i + 'H784';
    s += path(grid, 'grid') + path(rhumbs(140, 120) + rhumbs(590, 420), 'rhumb');
    s += wave(196, 196) + wave(452, 96) + wave(560, 412) + wave(318, 414) + wave(744, 262) + wave(92, 236) + wave(212, 268);

    s += island(70, 410, 110, 3, 1.6) + mountain(64, 326, 12) + mountain(86, 336, 9) + mountain(150, 352, 10) + text(36, 432, opts.home || '本国', 'cl-name');
    var corners = [[745, 40, 11, opts.n4 || 'N4 · ？', 690, 56], [760, 440, 17, opts.n3 || 'N3 · ？', 700, 420]];
    for (i = 0; i < corners.length; i++) s += island(corners[i][0], corners[i][1], 70, corners[i][2], 1.4, true);

    var R = [];
    for (i = 0; i < FORTS.length; i++) {
      var F = FORTS[i], fog = !forts[i] || forts[i].st === 'fog', r = F[2] * 1.3;
      R.push(r);
      s += islets(F[0], F[1] + 6, r, 30 + i * 7) + island(F[0], F[1] + 6, r, 30 + i * 7, 1.25, fog);
      if (!fog) s += mountain(F[0] - r * 0.85, F[1] + 14, 8) + mountain(F[0] + r * 0.88, F[1] + 16, 7);
    }
    var route = 'M' + PORT[0] + ' ' + PORT[1], last = PORT, ship = PORT;
    for (i = 0; i < FORTS.length; i++) {
      f = forts[i];
      if (!f || (f.st !== 'taken' && f.st !== 'gold' && i !== opts.target)) continue;
      var qx = (last[0] + FORTS[i][0]) / 2, qy = (last[1] + FORTS[i][1]) / 2 + 40, ex = FORTS[i][0], ey = FORTS[i][1] + 10;
      route += 'Q' + r2(qx) + ' ' + r2(qy) + ' ' + ex + ' ' + ey;
      if (i === opts.target) ship = ANCHOR[i];
      last = FORTS[i];
    }
    if (last !== PORT) s += path(route, 'route-halo') + path(route, 'route');

    var marks = '', clouds = '';
    for (i = 0; i < FORTS.length; i++) {
      f = forts[i] || { st: 'fog' };
      var x = FORTS[i][0], y = FORTS[i][1], k = i === FORTS.length - 1 ? 1.9 : 1.5;
      var flag = f.st === 'gold' ? '#d4a017' : f.st === 'taken' ? king() : '';
      if (f.st === 'fog') {
        s += '<g class="cfort fog">' + fortMark(x, y, 'fog', '', k) + '</g>';
        clouds += cloud(x, y + 6, R[i] * 1.2, 60 + i * 11);
        continue;
      }
      var mark = (i === opts.target ? circle(x, y - 8, 30, 'tgt') : '') + fortMark(x, y, f.st, flag, k) +
        (f.st === 'gold' ? seal(x - 24, y - 40, '全', '#d4a017') : f.st === 'taken' ? seal(x - 24, y - 40, '落', king()) : '') +
        text(x, y + 34, esc(f.name), 'cl-fort');
      marks += f.href ? '<a href="' + f.href + '" class="cfort ' + f.st + (i === opts.target ? ' target' : '') + '">' + mark + '</a>' : '<g class="cfort ' + f.st + '">' + mark + '</g>';
    }
    for (i = 0; i < corners.length; i++) clouds += cloud(corners[i][0] - 20, corners[i][1], 84, corners[i][2]) + text(corners[i][4], corners[i][5], corners[i][3], 'cl-fog');
    s += clouds + marks;
    s += junk(ship[0], ship[1]) + rose(140, 120, 46);
    s += '<g class="cartouche"><rect class="roll" x="282" y="20" width="14" height="54" rx="5"/><rect class="roll" x="504" y="20" width="14" height="54" rx="5"/>' +
      '<rect x="292" y="25" width="216" height="44"/><rect class="in" x="298" y="30" width="204" height="34"/><text x="400" y="57">' + esc(opts.title || '蒼嶼国') + '</text></g>' +
      seal(496, 64, '征', king());
    s += rect(0, 0, 800, 460, 'vignette', ' fill="url(#exVignette)"') + rect(0, 0, 800, 460, 'stain', ' filter="url(#exStain)"') +
      rect(0, 0, 800, 460, 'grain', ' filter="url(#exGrain)"') + '</g>';
    s += rect(6, 6, 788, 448, 'border') + rect(11, 11, 778, 438, 'border-scale') + rect(16, 16, 768, 428, 'border');
    return '<svg class="exchart" viewBox="0 0 800 460" role="img" aria-label="' + esc(opts.label || '') + '">' + s + '</svg>';
  }
  // Thuyen chien atakebune: than boc giap co lo ban, lau chi huy hai tang, buom vuong mang ham, mai cheo va co doc
  function junk(x, y) {
    var oars = '', ports = '', panels = '', i, flag = ' style="fill:' + king() + '"';
    for (i = 0; i < 7; i++) oars += 'M' + (-22 + i * 7) + ' 5l-5 9';
    for (i = 0; i < 6; i++) { panels += 'M' + (-20 + i * 8) + ' -14V-4'; ports += 'M' + (-25.2 + i * 8) + ' -10.5h2.6v2.6h-2.6z'; }
    var s = path('M-46 7h12M-52 12h16M38 10h8M-30 15h10', 'wake') + path(oars, 'oar') +
      path('M-31 -4H27Q34 -5 38 -11L33 4Q27 8 18 8H-24Q-31 6 -31 -4Z', 'hull') + path('M-29 3H31', 'hull-line') +
      rect(-29, -14, 54, 10, 'armor') + path(panels, 'armor-line') + path(ports, 'port') +
      rect(-17, -22, 18, 8, 'cabin') + path('M-20 -21.5Q-15 -22.5 -13 -25.5H-3Q-1 -22.5 4 -21.5Z', 'roof') +
      rect(-12, -30, 8, 4.5, 'cabin') + path('M-14.5 -29.5Q-11 -30 -10 -33H-6Q-5 -30 -1.5 -29.5Z', 'roof') +
      path('M11 -14V-52M0 -49.5H22', 'mast') +
      path('M1 -49H21Q23.5 -35 21 -21H1Q3 -35 1 -49Z', 'sail', flag) + path('M1.6 -42H22.3M2 -35H22.8M1.6 -28H22.3', 'batten') +
      circle(11, -35, 4.6, 'mon') + circle(11, -35, 1.6, 'mon-in') +
      '<g class="cm-wave">' + path('M11 -52Q15 -53.5 19 -52T27 -52L11 -48Z', 'pennant', flag) + '</g>' +
      path('M-27 -14V-38M-27 -37.5H-21.5M32 -9V-31M32 -30.5H37.5', 'mast') +
      '<g class="cm-wave slow">' + path('M-26.6 -37.3H-21.7V-25Q-23 -26.4 -24.2 -25T-26.6 -25Z', 'sail', flag) +
      path('M32.4 -30.3H37.3V-18Q36 -19.4 34.8 -18T32.4 -18Z', 'sail', flag) + '</g>';
    return '<g class="ship" transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(0.85)">' + s + '</g>';
  }
  function ship2(x, y) {
    return '<g class="ship" transform="translate(' + r2(x) + ' ' + r2(y) + ')"><path class="hull" d="M-18 0H18L12 8H-12Z"/><path class="mast" d="M0 0V-26"/>' +
      '<path class="sail" d="M1 -25H16V-6H1Z" style="fill:' + king() + '"/></g>';
  }

  // ---------- thanh tri ----------
  function fortSvg(seed, flagState) {
    var s = path('M0 152Q100 142 200 150L200 160L0 160Z', 'f-ground') + '<g transform="translate(100 140) scale(2.6)">' + castleBody() + castlePoles() +
      '<g class="flag-enemy">' + castleFlags('open') + '</g><g class="flag-king">' + castleFlags('taken', king()) + '</g></g>';
    return '<g class="fort ' + (flagState || 'enemy') + '">' + s + '</g>';
  }
  function fort(seed, flagState) {
    return '<svg class="exfortsvg" viewBox="0 -4 200 164" aria-hidden="true">' + fortSvg(seed, flagState) + '</svg>';
  }

  // ---------- tuong giu thanh: ghep mat, mu giap, giap tru ----------
  var CREST = ['M38 26Q50 4 62 26', 'M34 30L26 10M66 30L74 10', 'M44 24A6 6 0 1 1 56 24', 'M50 26V6M44 12L50 6L56 12'];
  function general(seed, opts) {
    opts = opts || {};
    var R = rnd(seed * 3 + 1), armor = 'a' + (Math.floor(R() * 4) + 1), s = '';
    s += circle(50, 50, 48, 'g-bg');
    s += path('M14 100Q16 72 34 66L50 74L66 66Q84 72 86 100Z', 'g-armor ' + armor) + path('M30 76H70M28 86H72M27 95H73', 'g-lace');
    s += path('M38 64Q50 72 62 64V70Q50 78 38 70Z', 'g-neck');
    s += circle(50, 46, 15, 'g-face');
    var fierce = R() > 0.5;
    s += path(fierce ? 'M40 40L47 43M60 40L53 43' : 'M40 42H47M53 42H60', 'g-brow') + circle(44, 46, 1.6, 'g-eye') + circle(56, 46, 1.6, 'g-eye');
    var beard = Math.floor(R() * 3);
    if (beard === 1) s += path('M42 54Q50 50 58 54', 'g-brow');
    if (beard === 2) s += path('M40 52Q50 70 60 52Q50 58 40 52Z', 'g-beard');
    if (opts.king) {
      s += path('M33 36Q50 18 67 36Z', 'g-helm') + path('M36 30L40 18L46 28L50 14L54 28L60 18L64 30', 'g-crown');
    } else {
      s += path('M31 42Q32 24 50 24Q68 24 69 42L74 46Q50 38 26 46Z', 'g-helm ' + armor) + path(CREST[Math.floor(R() * CREST.length)], 'g-crest');
    }
    if (opts.yield) s += '<g class="g-yield"><circle cx="76" cy="78" r="16"/><text x="76" y="84">降</text></g>';
    return '<svg class="exgen" viewBox="0 0 100 100" aria-hidden="true">' + s + '</svg>';
  }

  // ---------- tran cong thanh: 3 giai doan noi tiep, moi giai doan ~2 giay ----------
  // res: {left: [phan con lai cua cong, tuong, tuong dich 0..1], broke: [mat tran 2, mat tran 3], pass}
  function battle(seed, res) {
    var s = rect(0, 0, 400, 230, 'b-sky') + '<svg x="190" y="40" width="200" height="164" viewBox="0 -4 200 164">' + fortSvg(seed, res.pass ? 'won' : 'enemy') + '</svg>';
    var labels = ['門', '壁', '将'];
    for (var i = 0; i < 3; i++) {
      var x = 20 + i * 126;
      s += '<g class="b-hp s' + (i + 1) + '">' + text(x, 22, labels[i], 'b-lab') + rect(x + 18, 12, 92, 10, 'b-hpbg') +
        rect(x + 18, 12, 92, 10, 'b-hpfill', ' style="transform:scaleX(' + r2(res.left[i]) + ')"') + '</g>';
    }
    var army = '';
    for (var j = 0; j < 5; j++) army += path('M' + (72 + j * 16) + ' 200l6-16l6 16z', 'b-soldier') + path('M' + (78 + j * 16) + ' 184v-12', 'b-spear');
    s += '<g class="b-army">' + army + '</g>';
    s += '<g class="b-ram"><rect x="150" y="186" width="44" height="10" rx="3"/><circle cx="158" cy="200" r="5"/><circle cx="186" cy="200" r="5"/></g>';
    s += '<g class="b-ladders"><path d="M236 196L250 120M246 196L260 120M238 184h10M241 168h10M244 152h10M247 136h10"/><path d="M330 196L318 120M340 196L328 120M332 184h10M329 168h10M326 152h10M323 136h10"/></g>';
    s += '<g class="b-clash"><path d="M262 92l10 10l-10 10l10 10M298 92l-10 10l10 10l-10 10"/><circle cx="280" cy="108" r="14"/></g>';
    if (res.broke[0]) s += '<g class="b-smoke s2"><circle cx="250" cy="150" r="14"/><circle cx="268" cy="140" r="18"/><circle cx="290" cy="152" r="12"/></g>';
    if (res.broke[1]) s += '<g class="b-smoke s3"><circle cx="270" cy="100" r="14"/><circle cx="290" cy="90" r="18"/><circle cx="310" cy="104" r="12"/></g>';
    if (!res.pass) s += '<g class="b-retreat">' + ship2(36, 214) + '</g>';
    return '<svg class="exbattle ' + (res.pass ? 'win' : 'lose') + '" viewBox="0 0 400 230" aria-hidden="true">' + s + '</svg>';
  }

  // ---------- canh de nghe (発話表現): noi chon, so nguoi, mui ten chi nguoi noi, do vat ----------
  var PLACE = {
    restaurant: function () { return rect(206, 30, 70, 46, 'sc-win') + path('M241 30V76M206 53H276', 'sc-line') + rect(40, 112, 110, 8, 'sc-wood') + path('M48 120V140M142 120V140', 'sc-line'); },
    classroom: function () { return rect(60, 24, 180, 60, 'sc-board') + rect(40, 118, 70, 8, 'sc-wood') + rect(190, 118, 70, 8, 'sc-wood'); },
    school: function () { return circle(262, 34, 16, 'sc-sun') + path('M20 140V60H120V140M20 60L70 30L120 60', 'sc-line') + rect(56, 100, 28, 40, 'sc-wood'); },
    house: function () { return path('M30 140V70L90 34L150 70V140Z', 'sc-wall') + rect(76, 96, 30, 44, 'sc-wood') + path('M20 72L90 28L160 72', 'sc-line'); },
    street: function () { return path('M0 140L120 96H180L300 140Z', 'sc-road') + circle(40, 60, 22, 'sc-tree') + path('M40 82V120', 'sc-line') + circle(262, 56, 18, 'sc-tree') + path('M262 74V110', 'sc-line'); }
  };
  var PROP = {
    menu: function (x, y) { return rect(x, y, 14, 18, 'sc-prop') + path('M' + (x + 3) + ' ' + (y + 5) + 'h8M' + (x + 3) + ' ' + (y + 9) + 'h8M' + (x + 3) + ' ' + (y + 13) + 'h6', 'sc-line'); },
    pen: function (x, y) { return path('M' + x + ' ' + (y + 18) + 'L' + (x + 16) + ' ' + y, 'sc-pen'); },
    box: function (x, y) { return rect(x - 4, y - 4, 26, 22, 'sc-box') + path('M' + (x - 4) + ' ' + (y + 4) + 'H' + (x + 22), 'sc-line'); }
  };
  function person(x, i, speaker) {
    return '<g class="sc-person p' + (i % 3 + 1) + (speaker ? ' speaker' : '') + '">' + circle(x, 92, 11, 'sc-head') +
      path('M' + (x - 14) + ' 140V118Q' + (x - 14) + ' 106 ' + x + ' 106Q' + (x + 14) + ' 106 ' + (x + 14) + ' 118V140Z', 'sc-body') + '</g>';
  }
  function scene(tok) {
    var who = Math.max(1, Math.min(3, parseInt(tok.who, 10) || 2)), arrow = Math.max(1, Math.min(who, parseInt(tok.arrow, 10) || 1));
    var s = rect(0, 0, 300, 150, 'sc-bg') + (PLACE[tok.place] || PLACE.street)() + rect(0, 140, 300, 10, 'sc-floor'), xs = [];
    for (var i = 0; i < who; i++) xs.push(who === 1 ? 150 : 110 + i * (80 / (who - 1)) + (who === 2 ? -10 : 0));
    for (i = 0; i < who; i++) s += person(xs[i], i, i === arrow - 1);
    var ax = xs[arrow - 1];
    s += path('M' + ax + ' 50V70M' + (ax - 8) + ' 62L' + ax + ' 72L' + (ax + 8) + ' 62', 'sc-arrow');
    if (tok.prop && PROP[tok.prop]) {
      var other = who > 1 ? xs[arrow === 1 ? 1 : 0] : ax;
      s += PROP[tok.prop](other + 12, 110);
    }
    return '<svg class="exscenesvg" viewBox="0 0 300 150" aria-hidden="true">' + s + '</svg>';
  }

  // ---------- le khai hoan ----------
  function triumph() {
    var s = rect(0, 0, 400, 220, 'b-sky'), conf = '', R = rnd(7);
    for (var i = 0; i < 40; i++) conf += rect(R() * 400, -10 - R() * 120, 4, 7, 'tr-c c' + (i % 4), ' style="animation-delay:' + r2(R() * 2) + 's"');
    var parade = '';
    for (var j = 0; j < 9; j++) parade += path('M' + (j * 44) + ' 196l7-18l7 18z', 'b-soldier') + path('M' + (j * 44 + 7) + ' 178v-22', 'b-spear') +
      (j % 3 === 1 ? path('M' + (j * 44 + 7) + ' 156l16 5l-16 5z', 'cm-flag', ' style="fill:' + king() + '"') : '');
    s += '<svg x="120" y="20" width="160" height="130" viewBox="0 -4 200 164">' + fortSvg(99, 'won') + '</svg>';
    s += '<g class="tr-parade">' + parade + '</g>' + '<g class="tr-conf">' + conf + '</g>';
    return '<svg class="extriumph" viewBox="0 0 400 220" aria-hidden="true">' + s + '</svg>';
  }

  window.EScene = { chart: chart, fort: fort, general: general, battle: battle, scene: scene, triumph: triumph, FORT_COUNT: FORTS.length };
})();
