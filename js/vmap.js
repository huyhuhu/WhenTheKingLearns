// Ban do Nhat Ban cua muc Tu vung: ve SVG, phong to, keo, cham chon vung.
(function () {
  'use strict';
  var App = window.App, M = window.MAP_JAPAN;
  if (!M) return;
  var view = null, onTap = null, frame = 0, lastSvg = null, lastK = 0, boxes = null, polys = null, lakes = null, plans = {}, pending = 0, anim = 0;
  var LABEL_MAX = 22, LABEL_FS = 52, GOLD = '#d4a017', WOOD = '#b8874a';
  // BU: co toa nha chuan (don vi ban do); cum nha hien khi toa phu dat BLD_PX tren man hinh
  var BU = 40, MAIN_K = 1.25, SIDE_K = 0.85, BLD_PX = 22, BAN_PX = 10;
  var TINT = { war: 0.3, held: 0.55, annex: 0.85, peace: 0.85 };
  var BTINT = { build: 0.45, done: 0.75, mark: 0.85, thinh: 0.85 };
  var handlers = {}, MODE_DEF = { vocab: 'land', grammar: 'build' };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function full() { return [0, 0, M.w, M.h]; }
  function zoomed() { return view && view[2] < M.w - 1; }
  function clampView(v) {
    var w = Math.min(M.w, Math.max(M.w / 12, v[2])), h = w * M.h / M.w;
    return [Math.min(M.w - w, Math.max(0, v[0])), Math.min(M.h - h, Math.max(0, v[1])), w, h];
  }
  function apply() {
    var svg = document.getElementById('vMap');
    if (!svg) return;
    svg.setAttribute('viewBox', view.join(' '));
    // Chu lon dan theo do phong to den LABEL_MAX px tren man hinh roi giu nguyen
    var ppu = svg.getBoundingClientRect().width / view[2], k = Math.min(1, LABEL_MAX / (LABEL_FS * ppu));
    var build = svg.getAttribute('data-build'), bon = build && BU * SIDE_K * ppu >= BLD_PX;
    var cls = 'vmap' + (build ? ' build' : '') + (view[2] < M.w / 1.7 ? ' z2' : '') + (bon ? ' bon' : ''), ta = zoomed() ? 'none' : 'pan-y';
    if (svg.getAttribute('class') !== cls) svg.setAttribute('class', cls);
    if (svg.style.touchAction !== ta) svg.style.touchAction = ta;
    // Keo ngang khong doi ti le thi khong can dat lai nhan, tranh ve lai thua
    if (svg === lastSvg && k === lastK) return;
    lastSvg = svg; lastK = k;
    var labs = svg.querySelectorAll('.vlab, .gban'), kb = Math.min(1, BAN_PX / (BU * 0.42 * ppu));
    for (var i = 0; i < labs.length; i++) {
      var x = labs[i].getAttribute('data-x'), y = labs[i].getAttribute('data-y'), kk = labs[i].getAttribute('class') === 'gban' ? kb : k;
      labs[i].setAttribute('transform', kk < 1 ? 'translate(' + x + ' ' + y + ') scale(' + kk.toFixed(3) + ') translate(' + -x + ' ' + -y + ')' : '');
    }
  }
  function schedule() {
    if (frame) return;
    var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
    frame = raf(function () { frame = 0; apply(); });
  }
  function zoomAt(f, cx, cy) {
    var svg = document.getElementById('vMap');
    if (!svg) return;
    var r = svg.getBoundingClientRect(), fx = (cx - r.left) / r.width, fy = (cy - r.top) / r.height;
    var px = view[0] + fx * view[2], py = view[1] + fy * view[3], w = view[2] / f, h = w * M.h / M.w;
    view = clampView([px - fx * w, py - fy * h, w, h]);
    schedule();
  }
  function panBy(dx, dy) {
    var svg = document.getElementById('vMap');
    if (!svg) return;
    var s = view[2] / svg.getBoundingClientRect().width;
    view = clampView([view[0] - dx * s, view[1] - dy * s, view[2], view[3]]);
    schedule();
  }
  function regionAt(x, y) {
    var el = document.elementFromPoint(x, y);
    while (el && el.getAttribute) {
      var r = el.getAttribute('data-r');
      if (r) return parseInt(r, 10);
      el = el.parentNode;
    }
    return 0;
  }

  var passive = false;
  try { window.addEventListener('test', null, Object.defineProperty({}, 'passive', { get: function () { passive = true; return true; } })); } catch (e) { /* trinh duyet cu */ }
  var opt = passive ? { passive: false } : false;

  var down = null, mouseMoved = false;
  window.addEventListener('mousemove', function (e) {
    if (!down || !document.getElementById('vMap')) return;
    if (Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 4) mouseMoved = true;
    if (mouseMoved) { panBy(e.clientX - down[0], e.clientY - down[1]); down = [e.clientX, e.clientY]; }
  });
  window.addEventListener('mouseup', function (e) {
    if (down && !mouseMoved && onTap && document.getElementById('vMap')) {
      var n = regionAt(e.clientX, e.clientY);
      if (n) onTap(n);
    }
    down = null;
  });

  function bind(entry) {
    var svg = document.getElementById('vMap');
    if (!svg) return;
    onTap = handlers[mode(entry)] || null;
    if (!view) view = full();
    apply();
    if (pending) { var pr = pending; pending = 0; setTimeout(function () { focus(pr); }, 60); }
    var t0 = null, last = null, moved = false, dist = 0;
    function pts(e) { var out = []; for (var i = 0; i < e.touches.length; i++) out.push([e.touches[i].clientX, e.touches[i].clientY]); return out; }
    function gap(p) { return Math.sqrt(Math.pow(p[0][0] - p[1][0], 2) + Math.pow(p[0][1] - p[1][1], 2)); }
    svg.addEventListener('touchstart', function (e) {
      var p = pts(e);
      t0 = p[0]; last = p; moved = p.length > 1;
      if (p.length > 1) dist = gap(p);
    }, opt);
    svg.addEventListener('touchmove', function (e) {
      var p = pts(e);
      if (!last) return;
      if (p.length > 1 && last.length > 1) {
        e.preventDefault();
        var d = gap(p);
        if (dist) zoomAt(d / dist, (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2);
        dist = d; moved = true;
      } else if (p.length === 1 && zoomed()) {
        e.preventDefault();
        panBy(p[0][0] - last[0][0], p[0][1] - last[0][1]);
      }
      if (Math.abs(p[0][0] - t0[0]) + Math.abs(p[0][1] - t0[1]) > 8) moved = true;
      last = p;
      if (p.length < 2) dist = 0;
    }, opt);
    svg.addEventListener('touchend', function (e) {
      if (!e.touches.length) {
        if (!moved && t0 && onTap) {
          var n = regionAt(t0[0], t0[1]);
          if (n) { e.preventDefault(); onTap(n); }
        }
        last = null;
      } else { last = pts(e); dist = last.length > 1 ? gap(last) : 0; }
    }, opt);

    svg.addEventListener('mousedown', function (e) { down = [e.clientX, e.clientY]; mouseMoved = false; e.preventDefault(); });
    // Lan chuot chi phong to khi giu Ctrl hoac da phong to, de khong chan cuon trang
    svg.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !zoomed()) return;
      e.preventDefault();
      zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX, e.clientY);
    }, opt);
  }

  // Cac vong khep kin cua chuoi path M/l/h/v, moi vong la mang diem [x, y]
  function rings(d) {
    var re = /([MmLlHhVvZz])|(-?\d*\.?\d+)/g, m, cmd = 'M', x = 0, y = 0, sx = 0, sy = 0, nums = [], out = [], cur = null;
    function pt(px, py) {
      x = px; y = py;
      if (!cur) { cur = []; out.push(cur); }
      cur.push([x, y]);
    }
    function flush() {
      var i, rel = cmd === cmd.toLowerCase();
      if (cmd === 'M' || cmd === 'm') {
        for (i = 0; i + 1 < nums.length; i += 2) {
          if (i === 0) cur = null;
          pt(rel ? x + nums[i] : nums[i], rel ? y + nums[i + 1] : nums[i + 1]);
          if (i === 0) { sx = x; sy = y; }
        }
      } else if (cmd === 'L' || cmd === 'l') { for (i = 0; i + 1 < nums.length; i += 2) pt(rel ? x + nums[i] : nums[i], rel ? y + nums[i + 1] : nums[i + 1]); }
      else if (cmd === 'H' || cmd === 'h') { for (i = 0; i < nums.length; i++) pt(rel ? x + nums[i] : nums[i], y); }
      else if (cmd === 'V' || cmd === 'v') { for (i = 0; i < nums.length; i++) pt(x, rel ? y + nums[i] : nums[i]); }
      nums = [];
    }
    while ((m = re.exec(d))) {
      if (m[1]) { flush(); cmd = m[1]; if (cmd === 'Z' || cmd === 'z') { x = sx; y = sy; } }
      else nums.push(parseFloat(m[2]));
    }
    flush();
    return out;
  }
  function area(p) {
    var a = 0;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]);
    return Math.abs(a / 2);
  }
  function inside(p, x, y) {
    var c = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    }
    return c;
  }
  function edgeDist(p, x, y) {
    var best = Infinity;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      var ax = p[j][0], ay = p[j][1], dx = p[i][0] - ax, dy = p[i][1] - ay, l = dx * dx + dy * dy;
      var t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0, ex = ax + t * dx - x, ey = ay + t * dy - y;
      best = Math.min(best, ex * ex + ey * ey);
    }
    return Math.sqrt(best);
  }
  // Phan dat lon nhat cua vung
  function poly(n) {
    if (!polys) {
      polys = [];
      for (var i = 0; i < M.regions.length; i++) {
        var rs = rings(M.regions[i].d), best = rs[0] || [[0, 0]];
        for (var k = 1; k < rs.length; k++) if (area(rs[k]) > area(best)) best = rs[k];
        polys.push(best);
      }
    }
    return polys[n - 1];
  }
  function box(n) {
    if (!boxes) {
      boxes = [];
      for (var i = 1; i <= M.regions.length; i++) {
        var p = poly(i), b = [Infinity, Infinity, -Infinity, -Infinity];
        for (var k = 0; k < p.length; k++) { b[0] = Math.min(b[0], p[k][0]); b[1] = Math.min(b[1], p[k][1]); b[2] = Math.max(b[2], p[k][0]); b[3] = Math.max(b[3], p[k][1]); }
        boxes.push(b);
      }
    }
    return boxes[n - 1];
  }
  function hash(x, y) { var v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); }
  // Hai toa khong chong len nhau; elip det vi toa sau duoc phep khuat mot phan sau toa truoc
  function apart(a, sa, b, sb) {
    var ax = (sa + sb) * 0.36, dx = (a[0] - b[0]) / ax, dy = (a[1] - b[1]) / (ax * 0.55);
    return dx * dx + dy * dy >= 1;
  }
  // Tam nhin cua 6 vi tri [x, y, co]: toa chinh o diem xa bien nhat, toa phu xep sat quanh
  function plan(n) {
    if (plans[n]) return plans[n];
    var p = poly(n), b = box(n), step = Math.max(2, Math.min(BU / 4, (b[2] - b[0]) / 16, (b[3] - b[1]) / 16)), pts = [], best = null, x, y, i, j, k;
    if (!lakes) lakes = rings(M.lakes);
    for (y = b[1] + step / 2; y < b[3]; y += step) {
      for (x = b[0] + step / 2; x < b[2]; x += step) {
        if (!inside(p, x, y)) continue;
        var d = edgeDist(p, x, y), wet = false;
        for (k = 0; k < lakes.length && !wet; k++) { wet = inside(lakes[k], x, y); d = Math.min(d, edgeDist(lakes[k], x, y)); }
        if (wet) continue;
        pts.push([x, y, d]);
        if (!best || d > best[2]) best = pts[pts.length - 1];
      }
    }
    var c = best || [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0], spots = [[c[0], c[1], BU * MAIN_K]], s = BU * SIDE_K;
    for (i = 1; i < 6; i++) {
      var pick = null, cost = Infinity;
      for (k = 0; k < pts.length; k++) {
        var q = pts[k], ok = true;
        for (j = 0; j < spots.length && ok; j++) ok = apart(q, s, spots[j], spots[j][2]);
        if (!ok) continue;
        var dx = (q[0] - c[0]) / BU, dy = (q[1] - c[1]) / (BU * 0.6);
        var v = Math.sqrt(dx * dx + dy * dy) + hash(q[0], q[1]) * 0.35 + (q[2] < s * 0.4 ? 1.5 : 0);
        if (v < cost) { cost = v; pick = q; }
      }
      // Vung qua nho: xoay vong quanh tam, chap nhan tran ra ngoai bien
      for (k = 0; !pick && k < 80; k++) {
        var a = k * 2.4, rr = BU * (0.8 + k * 0.05), q2 = [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 0.6], ok2 = true;
        for (j = 0; j < spots.length && ok2; j++) ok2 = apart(q2, s, spots[j], spots[j][2]);
        if (ok2) pick = q2;
      }
      spots.push([(pick || c)[0] + (pick ? 0 : i * BU), (pick || c)[1], s]);
    }
    plans[n] = spots;
    return spots;
  }
  function animateTo(target) {
    var from = view.slice(), t0 = Date.now(), dur = reduced ? 0 : 450, id = ++anim;
    var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
    function step() {
      if (id !== anim) return;
      var t = dur ? Math.min(1, (Date.now() - t0) / dur) : 1, e = 1 - Math.pow(1 - t, 3);
      view = clampView([from[0] + (target[0] - from[0]) * e, from[1] + (target[1] - from[1]) * e, from[2] + (target[2] - from[2]) * e, 0]);
      apply();
      if (t < 1) raf(step);
    }
    step();
  }
  function focus(n) {
    var svg = document.getElementById('vMap');
    if (!svg || !n) return;
    if (!view) view = full();
    var b = box(n), c = plan(n)[0], px = svg.getBoundingClientRect().width || 350, need = BLD_PX / (BU * SIDE_K);
    var w = Math.min(M.w, px / need / 1.2, Math.max(px / need / 2.2, (b[2] - b[0]) * 1.4)), h = w * M.h / M.w;
    animateTo([c[0] - w / 2, c[1] - h / 2, w, h]);
  }
  function mode(entry) {
    var m = null;
    try { m = localStorage.getItem('wtkl.mapmode.' + entry); } catch (e) { /* che do an danh */ }
    return m === 'land' || m === 'build' ? m : MODE_DEF[entry] || 'land';
  }
  function toggle(entry) {
    var m = mode(entry), T = App.T;
    return '<div class="seg small vmode"><button class="' + (m === 'land' ? 'on' : '') + '" data-act="mapMode" data-e="' + entry + '" data-m="land">' + App.jp('疆') + ' ' + T('Bờ cõi', 'Frontier') + '</button>' +
      '<button class="' + (m === 'build' ? 'on' : '') + '" data-act="mapMode" data-e="' + entry + '" data-m="build">' + App.jp('築') + ' ' + T('Kiến thiết', 'Building') + '</button></div>';
  }
  App.actions.mapMode = function (el) {
    try { localStorage.setItem('wtkl.mapmode.' + el.getAttribute('data-e'), el.getAttribute('data-m')); } catch (e) { /* che do an danh */ }
    lastSvg = null;
    App.render();
  };

  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) {
    var x = hex(a), y = hex(b), out = '#';
    for (var i = 0; i < 3; i++) { var v = Math.round(x[i] * t + y[i] * (1 - t)); out += (v < 16 ? '0' : '') + v.toString(16); }
    return out;
  }

  // Trang thai chi the hien bang mau: dam dan theo mau an tin, Thai binh mau vang
  function fills() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var land = dark ? '#3b362e' : '#efe5cf', seal = App.hanko().bg;
    var out = { wild: '' };
    for (var st in TINT) out[st] = mix(st === 'peace' ? GOLD : seal, land, TINT[st]);
    return out;
  }

  function buildFills() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var land = dark ? '#3b362e' : '#efe5cf';
    return { empty: land, build: mix(WOOD, land, BTINT.build), done: mix('#c2452d', land, BTINT.done), mark: mix(GOLD, land, BTINT.mark), thinh: mix(GOLD, land, BTINT.thinh) };
  }
  function placeIn(svg, x, y, s) {
    return svg.replace('<svg ', '<svg x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + s.toFixed(1) + '" ');
  }
  // Day cua toa nam duoi tam nhin 0.3 co; anh 100x100 co mat dat o y = 92
  function buildingMarks(n, L, sel) {
    var P = plan(n), list = L.blds, items = [], out = '', side = 1, i, low = -Infinity, x0 = Infinity, x1 = -Infinity;
    for (i = 0; i < list.length; i++) {
      var sp = list[i].main ? P[0] : P[Math.min(side++, P.length - 1)];
      items.push({ b: list[i], x: sp[0], fy: sp[1] + sp[2] * 0.3, s: sp[2] });
    }
    items.sort(function (a, b) { return a.fy - b.fy; });
    for (i = 0; i < items.length; i++) {
      var it = items[i], s = it.s;
      low = Math.max(low, it.fy); x0 = Math.min(x0, it.x - s * 0.36); x1 = Math.max(x1, it.x + s * 0.36);
      out += '<ellipse class="gsh" cx="' + it.x.toFixed(1) + '" cy="' + it.fy.toFixed(1) + '" rx="' + (s * 0.38).toFixed(1) + '" ry="' + (s * 0.1).toFixed(1) + '"/>' +
        '<a href="#/grammar/p/' + it.b.pid + '">' + placeIn(it.b.svg, it.x - s / 2, it.fy - s * 0.92, s) + '</a>';
    }
    var fs = BU * 0.42, w = (L.kanji.length + L.name.length * 0.55 + 1.6) * fs, cx = (x0 + x1) / 2, by = low + BU * 0.32;
    out += '<g class="gban" data-x="' + cx.toFixed(1) + '" data-y="' + by.toFixed(1) + '"><rect x="' + (cx - w / 2).toFixed(1) + '" y="' + (by - fs * 0.75).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (fs * 1.5).toFixed(1) + '" rx="' + (fs * 0.35).toFixed(1) + '"/>' +
      '<text x="' + cx.toFixed(1) + '" y="' + (by + fs * 0.36).toFixed(1) + '" style="font-size:' + fs.toFixed(1) + 'px">' + App.h(L.kanji) + ' <tspan class="nm">' + App.h(L.name) + '</tspan></text></g>';
    return '<g class="gbld' + (sel ? ' sel' : '') + '" data-r="' + n + '">' + out + '</g>';
  }
  // Bieu tuong toa chinh + so toa, dat ngay tren chu kanji cua nhan vung
  function emblem(x, y0, fs, L) {
    var E = fs * 1.5, fy = y0 - fs * 0.6, r = fs * 0.26, bx = x + E * 0.36, bcy = fy - E * 0.62;
    return '<g class="vemb"><ellipse class="gsh" cx="' + x + '" cy="' + fy.toFixed(1) + '" rx="' + (E * 0.38).toFixed(1) + '" ry="' + (E * 0.1).toFixed(1) + '"/>' +
      placeIn(L.icon, x - E / 2, fy - E * 0.92, E) + '<circle class="vcnt" cx="' + bx.toFixed(1) + '" cy="' + bcy.toFixed(1) + '" r="' + r.toFixed(1) + '"/>' +
      '<text class="vcnt" x="' + bx.toFixed(1) + '" y="' + (bcy + r * 0.4).toFixed(1) + '" style="font-size:' + (r * 1.2).toFixed(1) + 'px">' + L.blds.length + '</text></g>';
  }

  // lands[i] = { st, due, kanji, name, moss, blds }; opts = { sel, locked, mode, wonders }
  function svg(lands, opts) {
    var h = App.h, build = opts.mode === 'build', F = build ? buildFills() : fills(), blds = '', moss = '';
    var i, s = '', regions = '', fog = '', labels = '', selLab = '', clips = '', peace = '', siege = '', tints = '', seal = App.hanko().bg;
    var r = 40, sea = '<pattern id="vSea" width="' + 2 * r + '" height="' + r + '" patternUnits="userSpaceOnUse">';
    [[0, 0], [2 * r, 0], [r, r / 2], [0, r], [2 * r, r]].forEach(function (c) {
      sea += '<g class="wave">';
      for (var k = 4; k >= 1; k--) sea += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (r * k / 4 - 1) + '"/>';
      sea += '</g>';
    });
    sea += '</pattern><pattern id="vFog" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path class="fogline" d="M0 0V22"/></pattern>' +
      '<pattern id="vSiege" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path class="siegeline" d="M0 0V26"/></pattern>' +
      '<pattern id="vMoss" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="mossline" d="M0 0V22"/></pattern>' +
      '<pattern id="vCloud" width="60" height="40" patternUnits="userSpaceOnUse"><path class="cloudline" d="M4 24q8-10 16 0q8-10 16 0q8-10 16 0"/></pattern>';

    for (i = 0; i < M.regions.length; i++) {
      var g = M.regions[i], L = lands[i], n = i + 1, st = opts.locked ? 'wild' : L.st;
      var fill = build && st === 'empty' ? '' : F[st];
      regions += '<path class="vr st-' + st + (fill ? ' tint' : '') + '" data-r="' + n + '" d="' + g.d + '"' + (fill ? ' style="--f:' + fill + '"' : '') + '/>';
      // Ghi thang d, khong dung <use>: Chrome 140 Android ve sai lop dia hinh
      clips += g.d;
      if (st === 'wild') fog += '<path class="vfog" d="' + g.d + '"/>';
      // Lop mau mong tren anh dia hinh, de cac muc van tach ro khi dia hinh lam toi mau
      else if (fill && build) tints += '<path class="vtint" d="' + g.d + '" style="fill:' + (st === 'build' ? WOOD : st === 'done' ? '#c2452d' : GOLD) + ';fill-opacity:' + (BTINT[st] * 0.6).toFixed(2) + '"/>';
      else if (fill) tints += '<path class="vtint" d="' + g.d + '" style="fill:' + (st === 'peace' ? GOLD : seal) + ';fill-opacity:' + (TINT[st] * 0.6).toFixed(2) + '"/>';
      if (st === 'peace' || st === 'mark' || st === 'thinh') peace += '<path class="vpeace" d="' + g.d + '"/>';
      if (st === 'thinh') peace += '<path class="vcloud" d="' + g.d + '"/>';
      if (opts.locked) continue;
      if (build) { if (L.moss) moss += '<path class="vmossfill" d="' + g.d + '"/>'; if (L.blds && L.blds.length) blds += buildingMarks(n, L, opts.sel === n); }
      else if (L.due) siege += '<path class="vsiegefill" d="' + g.d + '"/>';
      var chars = L.kanji.split(''), fs = chars.length > 2 ? 44 : 52, y0 = g.y - (chars.length - 1) * fs / 2;
      var hb = build && L.icon && L.blds && L.blds.length;
      var lab = '<g class="vlab' + (opts.sel === n ? ' on' : opts.sel ? ' dim' : '') + (hb ? ' hb' : '') + '" data-r="' + n + '" data-x="' + g.x + '" data-y="' + g.y + '">' + (hb ? emblem(g.x, y0, fs, L) : '');
      for (var c = 0; c < chars.length; c++) lab += '<text class="vk" x="' + g.x + '" y="' + (y0 + c * fs + fs * 0.36) + '" style="font-size:' + fs + 'px">' + chars[c] + '</text>';
      lab += '<text class="vn" x="' + g.x + '" y="' + (y0 + chars.length * fs + 8) + '">' + h(L.name) + '</text></g>';
      if (opts.sel === n) selLab = lab; else labels += lab;
    }
    labels += selLab;
    var sel = '';
    if (opts.sel && !opts.locked) {
      // Lop phu khoet lo dung vung dang chon (evenodd) de lam mo moi vung khac
      sel = '<path class="vdim" fill-rule="evenodd" d="M0 0H' + M.w + 'V' + M.h + 'H0Z' + M.regions[opts.sel - 1].d + '"/>' +
        '<path class="vsel" d="' + M.regions[opts.sel - 1].d + '"/>';
    }
    var ins = M.inset;
    var tx = 520, ty = 470;
    var title = '<g class="vtitle"><rect x="' + (tx - 46) + '" y="' + (ty - 50) + '" width="92" height="420" rx="4"/><rect class="in" x="' + (tx - 38) + '" y="' + (ty - 42) + '" width="76" height="404" rx="2"/>';
    var tt = '大日本国全図'.split('');
    for (i = 0; i < tt.length; i++) title += '<text x="' + tx + '" y="' + (ty + 14 + i * 62) + '">' + tt[i] + '</text>';
    title += '</g>';
    var cx = 1720, cy = 1330, cr = 92;
    var compass = '<g class="vcomp"><circle cx="' + cx + '" cy="' + cy + '" r="' + cr + '"/><circle class="in" cx="' + cx + '" cy="' + cy + '" r="' + (cr - 14) + '"/>' +
      '<path class="needle" d="M' + cx + ' ' + (cy - cr + 18) + 'L' + (cx + 16) + ' ' + cy + 'L' + cx + ' ' + (cy + cr - 18) + 'L' + (cx - 16) + ' ' + cy + 'Z"/>' +
      '<path class="north" d="M' + cx + ' ' + (cy - cr + 18) + 'L' + (cx + 16) + ' ' + cy + 'L' + (cx - 16) + ' ' + cy + 'Z"/>' +
      '<text x="' + cx + '" y="' + (cy - cr - 14) + '">北</text><text x="' + cx + '" y="' + (cy + cr + 46) + '">南</text>' +
      '<text x="' + (cx + cr + 32) + '" y="' + (cy + 14) + '">東</text><text x="' + (cx - cr - 32) + '" y="' + (cy + 14) + '">西</text></g>';

    var wm = '';
    if (build && opts.wonders) for (i = 0; i < opts.wonders.length; i++) wm += opts.wonders[i].svg.replace('<svg ', '<svg x="' + (opts.wonders[i].x - 13) + '" y="' + (opts.wonders[i].y - 24) + '" width="26" height="26" ');
    s += '<svg id="vMap" class="vmap' + (build ? ' build" data-build="1' : '') + '" viewBox="0 0 ' + M.w + ' ' + M.h + '" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">' +
      '<defs>' + sea + '<clipPath id="vLand"><path d="' + clips + M.wild + '"/></clipPath></defs>' +
      '<rect class="vsea" width="' + M.w + '" height="' + M.h + '"/><rect width="' + M.w + '" height="' + M.h + '" fill="url(#vSea)"/>' +
      '<rect class="vinset" x="' + ins[0] + '" y="' + ins[1] + '" width="' + ins[2] + '" height="' + ins[3] + '"/>' +
      '<path class="vother" d="' + M.others + '"/>' + regions + '<path class="vwild" d="' + M.wild + '"/>' +
      '<image class="vrelief" xlink:href="data/map-relief.webp?v=1" x="0" y="0" width="' + M.w + '" height="' + M.h + '" clip-path="url(#vLand)" preserveAspectRatio="none"/>' +
      fog + tints + siege + moss + '<path class="vlake" d="' + M.lakes + '"/><path class="vriver" d="' + M.rivers + '"/><path class="vpref" d="' + M.prefs + '"/>' +
      '<path class="vborder" d="' + M.borders + '"/><path class="vcoast" d="' + M.coast + '"/>' + peace + sel + title + compass + labels +
      (wm ? '<g class="gwm">' + wm + '</g>' : '') + blds + '</svg>';
    return s;
  }

  window.VocabMap = {
    svg: svg,
    bind: bind,
    fills: fills,
    buildFills: buildFills,
    mode: mode,
    toggle: toggle,
    onTap: function (m, fn) { handlers[m] = fn; },
    focus: focus,
    focusLater: function (n) { pending = n; },
    zoom: function (f) {
      var el = document.getElementById('vMap');
      if (!el || !view) return;
      var r = el.getBoundingClientRect();
      zoomAt(f, r.left + r.width / 2, r.top + r.height / 2);
    },
    reset: function () { view = full(); schedule(); }
  };
})();
