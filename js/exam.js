// Muc Luyen de: moi de thi thu la mot tran cong thanh. Cu phap ES5.
(function () {
  'use strict';

  var App = window.App, T = App.T, h = App.h, jp = App.jp;
  var DATA = window.EXAM_DATA || {};
  var RUN_KEY = 'wtkl.exam.run', LAST_KEY = 'wtkl.exam.last';
  // Thang diem JLPT N5: kien thuc ngon ngu va doc hieu 0-120, nghe 0-60
  var MAX = [120, 60], FLOOR = [38, 19], PASS = 80;
  // Mo muc: bac Tan vuong, 8 bai ngu phap, 300 tu tu Binh si; tran danh tung giai doan phai xong trong 7 ngay
  var NEED_RANK = 3, NEED_LESSONS = 8, NEED_SOLDIERS = 300, SOLDIER = 5, RETRY_OPEN = 3, RUN_MS = 7 * 86400000;
  var PHASES = [['Phá cổng', 'Break the gate', '文字・語彙'], ['Công thành', 'Storm the walls', '文法・読解'], ['Quyết chiến', 'Final battle', '聴解']];
  var GUIDE = {
    kanji: ['＿＿の ことばは ひらがなで どう かきますか。', 'Từ gạch chân viết bằng hiragana thế nào?', 'How is the underlined word written in hiragana?'],
    hyoki: ['＿＿の ことばは どう かきますか。', 'Từ gạch chân viết bằng chữ nào?', 'How is the underlined word written?'],
    bunmyaku: ['（　　）に なにが はいりますか。', 'Chọn từ điền vào chỗ trống.', 'Choose the word for the blank.'],
    iikae: ['＿＿の ぶんと だいたい おなじ いみの ぶんは どれですか。', 'Chọn câu gần nghĩa nhất với câu gạch chân.', 'Choose the sentence closest in meaning.'],
    bunpou: ['（　　）に なにを いれますか。', 'Chọn từ điền vào chỗ trống.', 'Choose what goes in the blank.'],
    kumitate: ['★に はいる ものは どれですか。', 'Sắp xếp câu và chọn mảnh ở vị trí ★.', 'Order the sentence and pick the piece at ★.'],
    bunshou: ['ぶんしょうを よんで、［　］に はいる ものを えらんで ください。', 'Đọc đoạn văn và chọn từ điền vào ô trống.', 'Read the passage and fill each blank.'],
    tanbun: ['ぶんしょうを よんで、しつもんに こたえて ください。', 'Đọc đoạn văn ngắn và trả lời.', 'Read the short passage and answer.'],
    chuubun: ['ぶんしょうを よんで、しつもんに こたえて ください。', 'Đọc đoạn văn và trả lời.', 'Read the passage and answer.'],
    jouhou: ['おしらせを よんで、しつもんに こたえて ください。', 'Đọc thông báo và trả lời.', 'Read the notice and answer.'],
    kadai: ['しつもんを きいて、はなしを きいて ください。', 'Nghe câu hỏi rồi nghe hội thoại, chọn đáp án.', 'Hear the question, then the talk, and choose.'],
    point: ['しつもんを きいて、はなしを きいて ください。', 'Nghe câu hỏi rồi nghe hội thoại, chọn đáp án.', 'Hear the question, then the talk, and choose.'],
    hatsuwa: ['やじるしの ひとは なんと いいますか。', 'Người được chỉ mũi tên sẽ nói gì?', 'What does the person with the arrow say?'],
    sokuji: ['ぶんを きいて、いちばん いい へんじを えらんで ください。', 'Nghe câu nói và chọn câu đáp hợp nhất.', 'Hear the line and choose the best reply.']
  };
  // Giay danh cho viec chon dap an sau moi doan nghe
  var PAUSE = { kadai: 12, point: 12, hatsuwa: 8, sokuji: 8 };
  var LISTEN = { kadai: 1, point: 1, hatsuwa: 1, sokuji: 1 };
  var READ = { bunshou: 1, tanbun: 1, chuubun: 1, jouhou: 1 };
  var KIND_NAME = {
    kanji: ['漢字読み', 'Đọc chữ Hán', 'Kanji reading'], hyoki: ['表記', 'Cách viết', 'Orthography'],
    bunmyaku: ['文脈規定', 'Chọn từ theo ngữ cảnh', 'Words in context'], iikae: ['言い換え類義', 'Câu đồng nghĩa', 'Paraphrases'],
    bunpou: ['文法形式の判断', 'Chọn mẫu ngữ pháp', 'Grammar form'], kumitate: ['文の組み立て', 'Sắp xếp câu ★', 'Sentence building ★'],
    bunshou: ['文章の文法', 'Ngữ pháp trong đoạn văn', 'Text grammar'], tanbun: ['内容理解（短文）', 'Đọc hiểu đoạn ngắn', 'Short passages'],
    chuubun: ['内容理解（中文）', 'Đọc hiểu đoạn vừa', 'Mid-length passages'], jouhou: ['情報検索', 'Tìm thông tin', 'Information retrieval'],
    kadai: ['課題理解', 'Nghe hiểu nhiệm vụ', 'Task-based listening'], point: ['ポイント理解', 'Nghe ý chính', 'Key-point listening'],
    hatsuwa: ['発話表現', 'Nói theo tình huống', 'Utterance expressions'], sokuji: ['即時応答', 'Đáp nhanh', 'Quick response']
  };
  var RAID_MAX = 8, RAID_READ_MIN = 4, WEAK_MIN = 5;

  var run = loadRun(), expired = 0, live = null, raid = null, player = null, tickTimer = null, waitTimer = null, wrongOnly = false, animated = null;
  var ES = window.EScene;

  // ---------- du lieu ----------
  function D() { return DATA.n5; }
  function EX(id) { return D().exams[id - 1]; }
  function validId(n) { return n >= 1 && n <= D().exams.length; }
  function fortName(id) { return App.L(EX(id).fort); }
  function phaseName(p) { return App.L(PHASES[p]) + ' · ' + PHASES[p][2]; }
  function loadRun() {
    try { return JSON.parse(localStorage.getItem(RUN_KEY)); } catch (e) { return null; }
  }
  // Tran dang do chi luu tren thiet bi; phan dang lam khong luu, thoat ra phai lam lai
  function saveRun() {
    try {
      if (run) localStorage.setItem(RUN_KEY, JSON.stringify({ id: run.id, t0: run.t0, phase: run.phase, stage: run.stage === 'doing' ? 'ready' : run.stage, done: run.done, result: run.result }));
      else localStorage.removeItem(RUN_KEY);
    } catch (e) { /* che do an danh */ }
  }
  function G() {
    var p = App.progress();
    if (!p.exam) p.exam = {};
    if (!p.exam.f) p.exam.f = {};
    return p.exam;
  }
  // Ban ghi thanh: [so sao, diem cao nhat, so lan danh, luc ha lan dau]
  function fort(id) { return G().f[id] || [0, 0, 0, 0]; }
  // Ti le dung theo dang: [so cau dung, tong so cau, so luot]
  function raidStat(k) { if (!G().raid) G().raid = {}; return G().raid[k] || [0, 0, 0]; }
  function kindsOf(sec) { var out = []; for (var i = 0; i < D().kinds.length; i++) if (D().kinds[i][1] === sec) out.push(D().kinds[i][0]); return out; }
  function mondaiNo(k) { for (var s = 0; s < 3; s++) { var ks = kindsOf(s); if (ks.indexOf(k) >= 0) return ks.indexOf(k) + 1; } return 1; }
  // Kho Dot kich cong voi cau cua cac thanh da ha; thanh chua ha thi khong dung, de de thanh van moi
  function raidPool(k) {
    var out = [];
    function add(m) {
      if (!m) return;
      for (var j = 0; j < m.q.length; j++) out.push({ k: k, q: m.q[j], m: mondaiNo(k), p: m.q[j].p !== undefined ? m.p[m.q[j].p] : null });
    }
    add(D().raid && D().raid.m[k]);
    for (var id = 1; id <= D().exams.length; id++) if (fort(id)[3]) add(EX(id).m[k]);
    return out;
  }
  function raidPick(k) {
    var pool = raidPool(k);
    if (!READ[k]) return App.shuffle(pool).slice(0, RAID_MAX);
    var groups = [], byP = [], out = [], i;
    for (i = 0; i < pool.length; i++) {
      var at = byP.indexOf(pool[i].p);
      if (at < 0) { byP.push(pool[i].p); groups.push([pool[i]]); } else groups[at].push(pool[i]);
    }
    groups = App.shuffle(groups);
    for (i = 0; i < groups.length && out.length < RAID_READ_MIN; i++) out = out.concat(groups[i]);
    return out;
  }
  function weakKinds() {
    var list = [];
    for (var i = 0; i < D().kinds.length; i++) {
      var k = D().kinds[i][0], st = raidStat(k);
      if (st[1] >= WEAK_MIN) list.push([k, st[0] / st[1]]);
    }
    list.sort(function (a, b) { return a[1] - b[1]; });
    return list.slice(0, 3);
  }
  function soldiers() {
    var p = App.progress(), w = (p.vocab && p.vocab.w) || {}, n = 0;
    for (var k in w) if (w[k][0] >= SOLDIER) n++;
    return n;
  }
  function needs() {
    var rank = App.king ? App.king.rankOf(App.king.totalXp()) : 0, lessons = App.grammar && App.grammar.stats ? App.grammar.stats().lessons : 0;
    return [
      [T('Đăng quang Tân vương', 'Be crowned New King'), rank >= NEED_RANK ? 1 : 0, 1],
      [T('Học xong bài ngữ pháp', 'Grammar lessons finished'), lessons, NEED_LESSONS],
      [T('Từ vựng đạt Binh sĩ trở lên', 'Words at Soldier or above'), soldiers(), NEED_SOLDIERS]
    ];
  }
  // Mo roi thi giu mo, ke ca khi tu vung tut bac ve sau
  function sectionOpen() {
    if (G().open) return true;
    var list = needs();
    for (var i = 0; i < list.length; i++) if (list[i][1] < list[i][2]) return false;
    G().open = Date.now();
    App.saveProgress();
    App.emit('exam:open', {});
    return true;
  }
  function fortLock(n) {
    if (!sectionOpen()) return T('Hạm đội chưa đủ để vượt biển', 'Your fleet is not ready to cross the sea');
    if (n === ES.FORT_COUNT) {
      var taken = 0;
      for (var i = 1; i < ES.FORT_COUNT; i++) if (fort(i)[3]) taken++;
      return taken >= ES.FORT_COUNT - 1 ? '' : T('Hạ đủ 5 thành để tiến đánh vương thành (đã hạ ' + taken + ')', 'Take all 5 fortresses before the capital (' + taken + ' taken)');
    }
    if (n === 1) return '';
    var prev = fort(n - 1);
    if (prev[3] || prev[2] >= RETRY_OPEN) return '';
    return T('Hạ ' + fortName(n - 1) + ', hoặc đánh thành đó ' + RETRY_OPEN + ' lần (đã đánh ' + prev[2] + ')',
      'Take ' + fortName(n - 1) + ', or attack it ' + RETRY_OPEN + ' times (' + prev[2] + ' so far)');
  }
  function checkExpired() {
    if (!run || live || run.stage === 'done') return;
    if (!run.t0) { run.t0 = Date.now(); saveRun(); return; }
    if (Date.now() - run.t0 <= RUN_MS) return;
    expired = run.id;
    run = null;
    saveRun();
  }
  function expiredNote(id) {
    if (!expired || (id && expired !== id)) return '';
    return '<p class="exbroke">' + T('Trận ở ' + fortName(expired) + ' kéo dài quá 7 ngày nên quân đã tan. Bệ hạ hãy xuất quân lại từ đầu.',
      'The battle at ' + fortName(expired) + ' lasted over 7 days and the army disbanded. March out again from the start.') + '</p>';
  }
  function lockCard() {
    var list = needs(), rows = '';
    for (var i = 0; i < list.length; i++) {
      var x = list[i], ok = x[1] >= x[2];
      rows += '<li class="' + (ok ? 'ok' : '') + '"><b>' + (ok ? '✓ ' : '') + h(x[0]) + '</b><span>' + (x[2] > 1 ? Math.min(x[1], x[2]) + '/' + x[2] : ok ? T('xong', 'done') : T('chưa', 'not yet')) + '</span>' +
        (x[2] > 1 ? App.bar(Math.min(x[1], x[2]), x[2]) : '') + '</li>';
    }
    return '<div class="card narrow exlock"><h3>' + T('ĐIỀU KIỆN ĐÓNG HẠM ĐỘI', 'TO BUILD THE FLEET') + '</h3><ul class="exphases">' + rows + '</ul>' +
      '<p class="note">' + T('Đề thi thử dùng từ vựng, ngữ pháp và Kanji N5, nên cần học đủ trước khi vượt biển.', 'Mock exams use N5 vocabulary, grammar and kanji, so study enough before crossing the sea.') + '</p></div>';
  }
  function lastRuns() {
    try { return JSON.parse(localStorage.getItem(LAST_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveLast(id, done) {
    var all = lastRuns();
    all[id] = { done: done, at: Date.now() };
    try { localStorage.setItem(LAST_KEY, JSON.stringify(all)); } catch (e) { /* che do an danh */ }
  }
  function phaseQs(id, sec) {
    var ex = EX(id), kinds = D().kinds, out = [], no = 0;
    for (var i = 0; i < kinds.length; i++) {
      if (kinds[i][1] !== sec) continue;
      var k = kinds[i][0], m = ex.m[k];
      no++;
      for (var j = 0; j < m.q.length; j++) out.push({ k: k, q: m.q[j], m: no, p: m.q[j].p !== undefined ? m.p[m.q[j].p] : null });
    }
    return out;
  }
  function listenSteps(qs) {
    var steps = [];
    for (var i = 0; i < qs.length; i++) {
      if (!i || qs[i].k !== qs[i - 1].k) steps.push({ intro: qs[i].k, m: qs[i].m });
      steps.push({ qi: i });
    }
    return steps;
  }
  function rightCount(qs, ans) {
    var n = 0;
    for (var i = 0; i < qs.length; i++) if (ans[i] === qs[i].q.a) n++;
    return n;
  }
  function score(id, done) {
    var qa = phaseQs(id, 0).concat(phaseQs(id, 1)), ql = phaseQs(id, 2);
    var a = Math.round(rightCount(qa, done[0].a.concat(done[1].a)) * MAX[0] / qa.length);
    var l = Math.round(rightCount(ql, done[2].a) * MAX[1] / ql.length);
    var total = a + l, broke = [a < FLOOR[0], l < FLOOR[1]], pass = total >= PASS && !broke[0] && !broke[1];
    var timeout = done[0].auto || done[1].auto || done[2].auto;
    return { a: a, l: l, total: total, broke: broke, pass: pass, stars: !pass ? 0 : total >= 150 && !timeout ? 3 : total >= 120 ? 2 : 1 };
  }
  // Tu va mau ngu phap cua cau sai den han on ngay
  function queueWrong(id, done) {
    var words = {}, pats = {}, w = [], g = [], k;
    for (var p = 0; p < 3; p++) {
      var qs = phaseQs(id, p);
      for (var i = 0; i < qs.length; i++) {
        if (done[p].a[i] === qs[i].q.a) continue;
        for (k = 0; k < (qs[i].q.w || []).length; k++) words[qs[i].q.w[k]] = 1;
        for (k = 0; k < (qs[i].q.g || []).length; k++) pats[qs[i].q.g[k]] = 1;
      }
    }
    for (k in words) w.push(+k);
    for (k in pats) g.push(+k);
    return { w: App.vocabApi && App.vocabApi.dueNow ? App.vocabApi.dueNow(w) : 0, g: App.grammar && App.grammar.dueNow ? App.grammar.dueNow(g) : 0 };
  }
  function finish() {
    var r = score(run.id, run.done), f = fort(run.id).slice(), prev = f[0], first = r.pass && !f[3];
    f[0] = Math.max(f[0], r.stars);
    f[1] = Math.max(f[1], r.total);
    f[2]++;
    if (first) f[3] = Date.now();
    G().f[run.id] = f;
    r.first = first;
    r.newStars = f[0] - prev;
    r.queued = queueWrong(run.id, run.done);
    var taken = 0;
    for (var i = 1; i <= ES.FORT_COUNT; i++) if (fort(i)[3]) taken++;
    r.triumph = first && taken === ES.FORT_COUNT;
    run.result = r;
    saveLast(run.id, run.done);
    App.saveProgress();
    App.emit('exam:end', { id: run.id, pass: r.pass, stars: r.stars, total: r.total, a: r.a, l: r.l, first: first, newStars: r.newStars, triumph: r.triumph,
      timeout: run.done[0].auto || run.done[1].auto || run.done[2].auto, secs: [run.done[0].s, run.done[1].s, run.done[2].s],
      name: fortName(run.id), attempts: f[2], p0: rightCount(phaseQs(run.id, 0), run.done[0].a) / phaseQs(run.id, 0).length });
  }

  // ---------- chu Nhat tren de: khong furigana, <..> gach chan, () cho trong, [n] o trong, 《..》 sap xep ----------
  function exText(raw, opts) {
    opts = opts || {};
    var s = '', i = 0;
    while (i < raw.length) {
      var c = raw.charAt(i);
      if (c === '{') {
        var end = raw.indexOf('}', i), bits = raw.slice(i + 1, end).split('|');
        s += opts.furi ? '<ruby>' + h(bits[0]) + '<rt>' + h(bits[1].replace(/^!/, '')) + '</rt></ruby>' : h(bits[0]);
        i = end + 1; continue;
      }
      if (c === '<') { s += '<u>'; i++; continue; }
      if (c === '>') { s += '</u>'; i++; continue; }
      if (c === '(' && raw.charAt(i + 1) === ')') { s += '<span class="exblank">（　　）</span>'; i += 2; continue; }
      if (c === '[' && /^\[\d\]/.test(raw.slice(i))) {
        var n = raw.charAt(i + 1);
        s += '<span class="exnum' + (opts.mark === '[' + n + ']' ? ' on' : '') + '">' + n + '</span>';
        i += 3; continue;
      }
      if (c === '《') {
        var close = raw.indexOf('》', i);
        for (var k = 1; k <= 4; k++) {
          if (opts.full) s += '<span class="exslot full' + (k === opts.full[1] ? ' star' : '') + '">' + exText(opts.full[0][k - 1], { furi: opts.furi }) + '</span>';
          else s += '<span class="exslot' + (k === opts.star ? ' star' : '') + '">' + (k === opts.star ? '★' : '') + '</span>';
        }
        i = close + 1; continue;
      }
      s += h(c);
      i++;
    }
    return '<span lang="ja" class="jp">' + s + '</span>';
  }
  function guide(k, m) {
    var g = GUIDE[k];
    return '<div class="exguide"><b lang="ja" class="jp">もんだい' + m + '</b> ' + jp(g[0]) + '<small>' + h(T(g[1], g[2])) + '</small></div>';
  }
  function passageHtml(p, k, mark, furi, extra) {
    if (!p) return '';
    var body = p.title ? '<h4>' + exText(p.title, { furi: furi }) + '</h4>' : '';
    for (var i = 0; i < p.p.length; i++) body += '<p>' + exText(p.p[i], { mark: mark, furi: furi }) + '</p>';
    return '<div class="expassage' + (k === 'jouhou' ? ' notice' : '') + '">' + body + (extra || '') + '</div>';
  }
  function clock(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60;
  }

  // ---------- tran dau ----------
  function stopAll() {
    clearInterval(tickTimer); clearTimeout(waitTimer);
    tickTimer = waitTimer = null;
    if (player) { player.onended = player.onerror = null; player.pause(); }
    window.onbeforeunload = null;
  }
  function begin() {
    var qs = phaseQs(run.id, run.phase), ans = [];
    for (var i = 0; i < qs.length; i++) ans.push(-1);
    run.stage = 'doing';
    live = { qs: qs, ans: ans, flag: {}, cur: 0, t0: Date.now(), tok: 0 };
    window.onbeforeunload = function () { return T('Rời trang thì phần này phải làm lại.', 'Leaving means redoing this part.'); };
    if (run.phase < 2) {
      live.endsAt = live.t0 + D().time[run.phase] * 60000;
      tickTimer = setInterval(tick, 1000);
      App.render();
    } else {
      live.steps = listenSteps(qs);
      live.li = -1;
      nextStep();
    }
    window.scrollTo(0, 0);
  }
  function tick() {
    if (!live || run.phase >= 2) return;
    var left = live.endsAt - Date.now(), el = document.getElementById('exClock');
    if (left <= 0) { submit(true); return; }
    if (el) { el.textContent = clock(left); el.className = 'exclock' + (left <= 60000 ? ' low' : ''); }
  }
  function submit(auto) {
    if (!live) return;
    stopAll();
    var right = rightCount(live.qs, live.ans);
    run.done.push({ a: live.ans, s: Math.round((Date.now() - live.t0) / 1000), auto: !!auto });
    App.emit('exam:phase', { id: run.id, phase: run.phase, right: right, total: live.qs.length, auto: !!auto });
    run.phase++;
    run.stage = run.phase < 3 ? 'break' : 'done';
    live = null;
    if (run.stage === 'done') finish();
    saveRun();
    App.render();
    window.scrollTo(0, 0);
  }
  function retreat() {
    stopAll();
    live = null;
    run.stage = 'ready';
    saveRun();
  }

  // ---------- phan nghe: phat lan luot, moi doan mot lan ----------
  function play(id, done) {
    var tok = ++live.tok;
    if (!player) player = new Audio();
    player.onended = function () { if (live && live.tok === tok) done(); };
    player.onerror = function () { if (live && live.tok === tok) { live.audioErr = true; done(); } };
    player.src = 'audio/exam/' + id + '.mp3';
    var started = player.play();
    // Trinh duyet chan tu phat: doi nguoi hoc bam phat lai
    if (started && started['catch']) started['catch'](function (e) {
      if (live && live.tok === tok && e && e.name === 'NotAllowedError') { live.state = 'blocked'; App.render(); }
    });
  }
  function nextStep() {
    clearTimeout(waitTimer);
    clearInterval(tickTimer);
    live.li++;
    if (live.li >= live.steps.length) { submit(false); return; }
    var st = live.steps[live.li];
    live.state = 'audio';
    if (st.qi !== undefined) live.cur = st.qi;
    App.render();
    playStep();
  }
  function playStep() {
    var st = live.steps[live.li];
    if (st.intro) play(D().intro[st.intro], function () { waitTimer = setTimeout(nextStep, 800); });
    else play(live.qs[st.qi].q.au, startWait);
  }
  function startWait() {
    var k = live.qs[live.cur].k;
    live.state = 'wait';
    live.waitEnd = Date.now() + PAUSE[k] * 1000;
    waitTimer = setTimeout(nextStep, PAUSE[k] * 1000);
    tickTimer = setInterval(function () {
      var el = document.getElementById('exWait');
      if (el && live) el.textContent = Math.max(0, Math.ceil((live.waitEnd - Date.now()) / 1000));
    }, 250);
    App.render();
  }

  // ---------- giao dien ----------
  function viewHome() {
    var html = '<div class="hero">' + jp('征', 'glyph big-glyph') + '<h1>' + T('Viễn chinh', 'Campaigns') + '</h1><p class="sub">' +
      T('Mỗi đề thi thử N5 là một trận công thành ở Thương Dữ quốc', 'Every N5 mock exam is a siege in the Azure Isles') + '</p></div>';
    if (run && run.stage !== 'done' && validId(run.id)) {
      html += '<a class="card kcard vhome" href="#/exam/run">' + jp('陣', 'glyph') + '<span class="body"><small>' + T('Trận đang dở', 'Battle in progress') + '</small><b>' +
        h(fortName(run.id)) + ' · ' + h(App.L(PHASES[run.phase])) + '</b></span><i>→</i></a>';
    }
    html += expiredNote();
    var open = sectionOpen(), forts = [], target = -1;
    for (var n = 1; n <= ES.FORT_COUNT; n++) {
      var fr = fort(n);
      if (n > D().exams.length || (!fr[2] && fortLock(n))) { forts.push({ st: 'fog' }); continue; }
      forts.push({ st: fr[0] >= 3 ? 'gold' : fr[3] ? 'taken' : 'open', name: fortName(n), href: '#/exam/f/' + n });
      if (target < 0 && !fr[3]) target = n - 1;
    }
    html += '<div class="exmap">' + ES.chart(forts, { target: target, label: T('Hải đồ viễn chinh', 'Campaign sea chart') }) + '</div>';
    if (!open) return html + lockCard();
    var weak = weakKinds(), bars = '';
    for (var w = 0; w < weak.length; w++) {
      bars += '<a class="exweak" href="#/exam/raid/' + weak[w][0] + '"><span>' + jp(KIND_NAME[weak[w][0]][0]) + '<small>' + h(T(KIND_NAME[weak[w][0]][1], KIND_NAME[weak[w][0]][2])) + '</small></span>' +
        '<b>' + Math.round(weak[w][1] * 100) + '%</b>' + App.bar(Math.round(weak[w][1] * 100), 100) + '</a>';
    }
    html += '<a class="card kcard vhome" href="#/exam/raid">' + jp('襲', 'glyph') + '<span class="body"><small>' + T('Đột kích', 'Raids') + '</small><b>' +
      T('Luyện từng dạng câu, có giải thích ngay', 'Drill one question type, with instant explanations') + '</b></span><i>→</i></a>' +
      (bars ? '<div class="card narrow"><h3>' + T('DẠNG CẦN LUYỆN THÊM', 'TYPES TO PRACTISE') + '</h3>' + bars + '</div>' : '');
    html += '<div class="rows">';
    for (var i = 1; i <= ES.FORT_COUNT; i++) {
      var f = fort(i), lock = i > D().exams.length ? T('Đề đang được soạn', 'Exam in preparation') : !f[2] && fortLock(i);
      if (lock) {
        html += '<div class="card exfort locked"><b>' + T('Thành trì ', 'Fortress ') + i + '</b><small>' + h(lock) + '</small></div>';
        continue;
      }
      html += '<a class="card exfort' + (f[3] ? ' taken' : '') + '" href="#/exam/f/' + i + '"><b>' + h(fortName(i)) + '</b><small>' + h(App.L(EX(i).gen)) + '</small>' +
        (f[2] ? stars(f[0]) : '') + '<i>→</i></a>';
    }
    return html + '</div>';
  }
  function armyCard() {
    var p = App.progress(), w = (p.vocab && p.vocab.w) || {}, foot = 0, k;
    for (k in w) if (w[k][0] >= 5) foot++;
    var kd = window.KANJI_DATA && window.KANJI_DATA.n5, sages = kd ? App.countKnown(Object.keys(kd.kanji)) : 0;
    var siege = App.grammar && App.grammar.stats ? App.grammar.stats().learned : 0;
    var items = [['兵', T('Bộ binh', 'Infantry'), foot, T('từ vựng từ Binh sĩ trở lên', 'words at Soldier or above')],
      ['梯', T('Công thành khí', 'Siege engines'), siege, T('mẫu ngữ pháp đã học', 'grammar patterns learned')],
      ['師', T('Quân sư', 'Strategists'), sages, T('chữ Kanji đã thuộc', 'kanji learned')]];
    var html = '';
    for (var i = 0; i < items.length; i++) {
      html += '<div class="exarmy-i">' + jp(items[i][0], 'glyph') + '<b>' + items[i][2] + '</b><span>' + h(items[i][1]) + '</span><small>' + h(items[i][3]) + '</small></div>';
    }
    return '<div class="card narrow"><h3>' + T('QUÂN SỐ CỦA BỆ HẠ', 'YOUR ARMY') + '</h3><div class="exarmy">' + html + '</div>' +
      '<p class="note">' + T('Quân số lấy từ việc học thật, chỉ để ngắm; điểm trận đánh chỉ tính theo bài làm.', 'Your army comes from real study and is for show; the battle score depends only on your answers.') + '</p></div>';
  }
  function record(id) {
    var f = fort(id);
    if (!f[2]) return '';
    return stars(f[0]) + '<p class="note">' + T('Điểm cao nhất ', 'Best score ') + f[1] + '/180 · ' + f[2] + T(' lần đánh', ' attempts') +
      (lastRuns()[id] ? ' · <a href="#/exam/review/' + id + '">' + T('xem lại trận gần nhất', 'review last battle') + '</a>' : '') + '</p>';
  }
  function viewPrep(id) {
    var ex = EX(id), rows = '', kinds = D().kinds;
    for (var p = 0; p < 3; p++) {
      var n = 0;
      for (var i = 0; i < kinds.length; i++) if (kinds[i][1] === p) n += kinds[i][2];
      rows += '<li><b>' + (p + 1) + '. ' + h(phaseName(p)) + '</b><span>' + n + T(' câu · ', ' questions · ') + D().time[p] + T(' phút', ' min') + '</span></li>';
    }
    var lock = fortLock(id), resuming = run && run.id === id && run.stage !== 'done';
    var html = '<div class="hero slim"><p class="eyebrow">' + T('Thành trì ', 'Fortress ') + id + '</p><h1>' + h(App.L(ex.fort)) + '</h1>' + record(id) + '</div>' + expiredNote(id) +
      '<div class="exfoe card narrow"><div class="exfoe-art">' + ES.fort(id, fort(id)[3] ? 'won' : 'enemy') + '</div><div class="exfoe-gen">' + ES.general(id, { king: id === ES.FORT_COUNT }) +
      '<p><b>' + h(App.L(ex.gen)) + '</b>“' + h(App.L(ex.taunt)) + '”</p></div></div>' + armyCard() +
      '<div class="card narrow"><h3>' + T('CHIẾN LƯỢC', 'BATTLE PLAN') + '</h3><ul class="exphases">' + rows + '</ul>' +
      '<p class="note">' + T('Giữa các giai đoạn được nghỉ, có thể đóng web và quay lại sau. Thoát khi đang làm thì phải làm lại giai đoạn đó.',
        'You may rest between stages and come back later. Leaving in the middle of a stage means redoing it.') + '</p></div><div class="row">';
    if (lock && !resuming) {
      html += '<p class="exbroke">🔒 ' + h(lock) + '</p>';
    } else if (resuming) {
      var left = Math.max(1, Math.ceil((run.t0 + RUN_MS - Date.now()) / 86400000));
      html += '<p class="note">' + T('Còn ' + left + ' ngày để đánh xong các giai đoạn còn lại.', left + ' days left to finish the remaining stages.') + '</p>';
      html += '<a class="btn primary" href="#/exam/run">' + T('Tiếp tục trận', 'Resume battle') + '</a> <button class="btn" data-act="exStart" data-id="' + id + '">' + T('Đánh lại từ đầu', 'Start over') + '</button>';
    } else html += '<button class="btn primary" data-act="exStart" data-id="' + id + '">' + T('Xuất quân', 'March out') + '</button>';
    return html + '</div>';
  }
  function board() {
    var html = '<div class="exboard">', last = 0;
    for (var i = 0; i < live.qs.length; i++) {
      if (live.qs[i].m !== last) { last = live.qs[i].m; html += (i ? '</div>' : '') + '<div class="exgroup"><small lang="ja">もんだい' + last + '</small>'; }
      var cls = (live.ans[i] >= 0 ? ' done' : '') + (live.flag[i] ? ' flag' : '') + (i === live.cur ? ' cur' : '');
      html += '<button class="exno' + cls + '" data-act="exGo" data-i="' + i + '">' + (i + 1) + '</button>';
    }
    return html + '</div></div>';
  }
  function optsHtml(item, sel, numbersOnly) {
    var html = '<div class="opts exopts' + (numbersOnly ? ' nums' : '') + '">', list = numbersOnly ? [1, 2, 3] : item.q.o;
    for (var i = 0; i < list.length; i++) {
      html += '<button class="opt' + (sel === i ? ' sel' : '') + '" data-act="exPick" data-i="' + i + '">' + (numbersOnly ? '<span class="exn">' + list[i] + '</span>' : exText(list[i])) + '</button>';
    }
    return html + '</div>';
  }
  function viewQuestion() {
    var item = live.qs[live.cur], q = item.q, k = item.k, stem = '';
    if (k === 'bunshou') stem = '<p class="exstem">' + T('Ô trống ', 'Blank ') + exText(q.s) + '</p>';
    else if (k === 'kumitate') stem = '<p class="exstem">' + exText(q.s, { star: q.k[1] }) + '</p>';
    else stem = '<p class="exstem">' + exText(q.s) + '</p>';
    var left = live.endsAt - Date.now(), unanswered = 0;
    for (var i = 0; i < live.ans.length; i++) if (live.ans[i] < 0) unanswered++;
    return '<div class="exbar"><span>' + h(phaseName(run.phase)) + '</span><b id="exClock" class="exclock' + (left <= 60000 ? ' low' : '') + '">' + clock(left) + '</b>' +
      '<button class="btn small" data-act="exSubmit">' + T('Nộp bài', 'Submit') + '</button></div>' +
      '<div class="quiz exam" id="exQ">' + guide(k, item.m) + passageHtml(item.p, k, k === 'bunshou' ? q.s : '') +
      '<div class="exq"><span class="exqn">' + (live.cur + 1) + '</span>' + stem + '</div>' + optsHtml(item, live.ans[live.cur]) +
      '<div class="exnav"><button class="btn small" data-act="exPrev"' + (live.cur ? '' : ' disabled') + '>‹ ' + T('Câu trước', 'Previous') + '</button>' +
      '<button class="btn small' + (live.flag[live.cur] ? ' on' : '') + '" data-act="exFlag">⚑ ' + T('Xem lại sau', 'Mark') + '</button>' +
      (live.cur < live.qs.length - 1 ? '<button class="btn small" data-act="exNext">' + T('Câu sau', 'Next') + ' ›</button>'
        : '<button class="btn small primary" data-act="exSubmit">' + T('Nộp bài', 'Submit') + '</button>') + '</div></div>' +
      board() + '<p class="note center">' + T('Còn ', '') + unanswered + T(' câu chưa làm · phím 1–4 chọn, ← → chuyển câu', ' unanswered · keys 1–4 choose, ← → move') + '</p>';
  }
  function viewListen() {
    var st = live.steps[live.li], head = '<div class="exbar"><span>' + h(phaseName(2)) + '</span><b class="exclock">' +
      (st.intro ? '—' : (live.cur + 1) + '/' + live.qs.length) + '</b></div>';
    if (st.intro) {
      return head + '<div class="quiz exam">' + guide(st.intro, st.m) + '<p class="exstate">♪ ' + T('Đang phát hướng dẫn…', 'Playing instructions…') + '</p>' +
        '<div class="exnav"><button class="btn small" data-act="exSkipIntro">' + T('Bỏ qua hướng dẫn', 'Skip instructions') + ' ›</button></div></div>';
    }
    var item = live.qs[live.cur], q = item.q, numbersOnly = !q.o, state = '';
    if (live.state === 'blocked') state = '<button class="btn primary" data-act="exPlay">▶ ' + T('Phát', 'Play') + '</button>';
    else if (live.state === 'audio') state = '♪ ' + T('Đang phát… chỉ nghe được một lần', 'Playing… you hear it once');
    else state = T('Chọn đáp án · còn ', 'Choose an answer · ') + '<b id="exWait">' + Math.max(0, Math.ceil((live.waitEnd - Date.now()) / 1000)) + '</b>' + T(' giây', 's left');
    var scene = q.sc ? '<div class="exscene">' + ES.scene(q.sc[0]) + '<small>' + h(App.L(q.sc[1])) + '</small></div>' : '';
    return head + '<div class="quiz exam">' + guide(item.k, item.m) +
      '<div class="exq"><span class="exqn">' + (live.cur + 1) + '</span></div>' + scene + optsHtml(item, live.ans[live.cur], numbersOnly) +
      (live.audioErr ? '<p class="note">' + T('Không phát được âm thanh, có thể do mất mạng.', 'Audio could not play; you may be offline.') + '</p>' : '') +
      '<p class="exstate">' + state + '</p>' +
      (live.state === 'wait' ? '<div class="exnav"><button class="btn small" data-act="exNext"' + (live.ans[live.cur] >= 0 ? '' : ' disabled') + '>' + T('Câu tiếp', 'Next') + ' ›</button></div>' : '') + '</div>';
  }
  function viewBreak() {
    var last = run.done[run.done.length - 1], answered = 0;
    for (var i = 0; i < last.a.length; i++) if (last.a[i] >= 0) answered++;
    return '<div class="hero slim"><p class="eyebrow">' + h(fortName(run.id)) + '</p><h1>' + T('Nghỉ giữa trận', 'Rest between stages') + '</h1>' +
      '<p class="sub">' + h(App.L(PHASES[run.phase - 1])) + T(' xong: đã làm ', ' done: answered ') + answered + '/' + last.a.length + T(' câu', '') +
      (last.auto ? T(' (hết giờ, tự nộp)', ' (time ran out)') : '') + '</p><p class="note">' +
      T('Có thể nghỉ và quay lại sau, nhưng cả trận phải xong trong 7 ngày kể từ lúc xuất quân.', 'You may rest and come back, but the whole battle must end within 7 days of marching out.') + '</p></div>' + viewStageCard();
  }
  function viewStageCard() {
    var p = run.phase, n = phaseQs(run.id, p).length;
    return '<div class="card narrow"><h3>' + T('GIAI ĐOẠN ', 'STAGE ') + (p + 1) + '</h3><p><b>' + h(phaseName(p)) + '</b></p><p>' + n + T(' câu', ' questions') +
      (p < 2 ? ' · ' + D().time[p] + T(' phút', ' min') : T(' · mỗi đoạn chỉ nghe một lần, nên đeo tai nghe', ' · each clip plays once; headphones help')) + '</p>' +
      '<p class="note">' + (p < 2 ? T('Bắt đầu rồi thì đồng hồ chạy; thoát giữa chừng phải làm lại giai đoạn này.', 'Once started the clock runs; leaving means redoing this stage.')
        : T('Âm thanh phát liền một mạch như thi thật; thoát giữa chừng phải làm lại giai đoạn này.', 'Audio runs straight through like the real test; leaving means redoing this stage.')) + '</p></div>' +
      '<div class="row"><button class="btn primary" data-act="exBegin">' + T('Bắt đầu', 'Begin') + '</button></div>';
  }
  function stars(n) {
    var out = '';
    for (var i = 1; i <= 3; i++) out += '<i class="' + (i <= n ? 'on' : '') + '">★</i>';
    return '<span class="exstars">' + out + '</span>';
  }
  function viewDone() {
    var r = run.result, rows = '', msgs = '';
    if (!r) return '';
    var lines = [
      [T('Kiến thức ngôn ngữ · Đọc hiểu', 'Language knowledge · Reading'), r.a, MAX[0], FLOOR[0], r.broke[0]],
      [T('Nghe hiểu', 'Listening'), r.l, MAX[1], FLOOR[1], r.broke[1]]
    ];
    for (var i = 0; i < lines.length; i++) {
      var x = lines[i];
      rows += '<tr class="' + (x[4] ? 'bad' : '') + '"><td>' + h(x[0]) + '</td><td><b>' + x[1] + '</b>/' + x[2] + '</td><td>' + T('sàn ', 'min ') + x[3] + '</td></tr>';
      if (x[4]) msgs += '<p class="exbroke">' + T('Mặt trận vỡ: ', 'Front collapsed: ') + h(x[0]) + ' ' + x[1] + '/' + x[3] + T(' (dưới điểm sàn)', ' (below the minimum)') + '</p>';
    }
    rows += '<tr class="total"><td>' + T('Tổng', 'Total') + '</td><td><b>' + r.total + '</b>/180</td><td>' + T('đỗ ', 'pass ') + PASS + '</td></tr>';
    var detail = '';
    for (var p = 0; p < 3; p++) {
      var qs = phaseQs(run.id, p), d = run.done[p];
      detail += '<li><b>' + h(phaseName(p)) + '</b><span>' + rightCount(qs, d.a) + '/' + qs.length + T(' câu', '') + (d.auto ? T(' · hết giờ', ' · timed out') : '') + '</span></li>';
    }
    var q = r.queued || { w: 0, g: 0 };
    var queued = q.w || q.g ? '<p class="note">' + T('Đã đưa vào lịch ôn: ', 'Sent to your reviews: ') + (q.w ? q.w + T(' từ vựng', ' words') : '') +
      (q.w && q.g ? T(' và ', ' and ') : '') + (q.g ? q.g + T(' mẫu ngữ pháp', ' grammar patterns') : '') + T(' liên quan tới câu sai.', ' tied to wrong answers.') + '</p>' : '';
    var sub = r.pass ? (r.first ? T('Cờ của Bệ hạ đã cắm trên ', 'Your banner now flies over ') + h(fortName(run.id)) + '.'
      : r.newStars > 0 ? T('Thêm sao chiến công mới.', 'New battle stars earned.') : T('Thành vẫn trong tay Bệ hạ.', 'The fortress remains yours.'))
      : T('Quân ta lui về cảng. Thành vẫn đứng đó chờ trận sau.', 'Your army sails home. The fortress awaits the next attempt.');
    var left = [];
    for (var b = 0; b < 3; b++) { var bq = phaseQs(run.id, b); left.push(1 - rightCount(bq, run.done[b].a) / bq.length); }
    var still = animated === r;
    animated = r;
    var art = '<div class="exresult-art' + (still ? ' still' : '') + '">' + ES.battle(run.id, { left: left, broke: r.broke, pass: r.pass }) +
      (r.pass ? '<div class="exresult-gen">' + ES.general(run.id, { king: run.id === ES.FORT_COUNT, yield: true }) + '</div>' : '') + '</div>';
    var tri = r.triumph && !still ? '<div class="extri" data-act="exTriumphClose">' + ES.triumph() + '<h2>' + T('Bình định Thương Dữ quốc!', 'The Azure Isles are pacified!') + '</h2>' +
      '<button class="btn primary">' + T('Khải hoàn', 'Return in triumph') + '</button></div>' : '';
    return tri + art + '<div class="hero slim"><p class="eyebrow">' + h(fortName(run.id)) + '</p><h1>' + (r.pass ? T('Hạ thành!', 'Fortress taken!') : T('Rút quân', 'Retreat')) + '</h1>' +
      (r.pass ? stars(r.stars) : '') + '<p class="sub">' + sub + '</p></div>' +
      '<div class="card narrow"><h3>' + T('ĐIỂM ƯỚC TÍNH THEO THANG JLPT', 'ESTIMATED JLPT SCORE') + '</h3><table class="exscore">' + rows + '</table>' + msgs +
      '<ul class="exphases">' + detail + '</ul>' + queued +
      '<p class="note">' + T('JLPT không công bố điểm từng câu; điểm ở đây quy đổi theo tỉ lệ câu đúng.', 'JLPT does not publish per-question points; this score scales your share of correct answers.') + '</p></div>' +
      '<div class="row"><a class="btn primary" href="#/exam/review/' + run.id + '">' + T('Xem lại đáp án', 'Review answers') + '</a>' +
      '<button class="btn" data-act="exStart" data-id="' + run.id + '">' + T('Đánh lại', 'Fight again') + '</button>' +
      '<button class="btn" data-act="exClose">' + T('Về doanh trại', 'Back to camp') + '</button></div>';
  }
  function reviewItem(item, mine, n) {
    var q = item.q, k = item.k, ok = mine === q.a, html = '', i;
    if (LISTEN[k]) {
      if (q.ask) html += '<p class="exline">' + exText(q.ask[0], { furi: true }) + '<small>' + h(App.L(q.ask[1])) + '</small></p>';
      if (q.sc) html += '<div class="exscene">' + ES.scene(q.sc[0]) + '<small>' + h(App.L(q.sc[1])) + '</small></div>';
      for (i = 0; i < q.ln.length; i++) {
        html += '<p class="exline"><b>' + (q.ln[i][0].charAt(0) === 'm' ? T('Nam', 'M') : T('Nữ', 'F')) + '</b>' + exText(q.ln[i][1], { furi: true }) + '<small>' + h(App.L(q.ln[i][2])) + '</small></p>';
      }
      html += '<button class="btn small" data-act="exReplay" data-au="' + q.au + '">▶ ' + T('Nghe lại', 'Play again') + '</button>';
    } else if (k === 'bunshou') html += '<p class="exstem">' + T('Ô trống ', 'Blank ') + exText(q.s) + '</p>';
    else if (k === 'kumitate') html += '<p class="exstem">' + exText(q.s, { furi: true, full: q.k }) + '</p>';
    else html += '<p class="exstem">' + exText(q.s, { furi: true }) + '</p>';
    if (q.t) html += '<p class="note">' + h(App.L(q.t)) + '</p>';
    var list = q.o || q.op, opts = '';
    for (i = 0; i < list.length; i++) {
      var cls = i === q.a ? 'right' : i === mine ? 'wrong' : '';
      opts += '<li class="' + cls + '"><span class="exn">' + (i + 1) + '</span>' + exText(q.o ? list[i] : list[i][0], { furi: true }) +
        (q.op ? '<small>' + h(App.L(list[i][1])) + '</small>' : '') + '</li>';
    }
    html += '<ul class="exrev-opts">' + opts + '</ul>';
    if (q.x) html += '<p class="exexplain">' + h(App.L(q.x)) + '</p>';
    var links = '';
    for (i = 0; i < (q.w || []).length; i++) {
      var w = App.vocabApi && App.vocabApi.word(q.w[i]);
      if (w) links += '<a class="gchip" href="' + App.vocabApi.wordLink(q.w[i]) + '">' + jp(w[0]) + '</a>';
    }
    for (i = 0; i < (q.g || []).length; i++) {
      var gl = App.grammar && App.grammar.patternLink(q.g[i]);
      if (gl) links += '<a class="gchip" href="' + gl + '">' + jp(App.grammar.patternName(q.g[i])) + '</a>';
    }
    if (links) html += '<div class="exlinks">' + links + '</div>';
    return '<div class="card exrev ' + (ok ? 'ok' : 'bad') + '"><div class="exrev-head"><span class="exqn">' + n + '</span><small lang="ja">もんだい' + item.m + '</small><b>' +
      (ok ? '✓' : mine < 0 ? T('Bỏ trống', 'Blank') : '✗') + '</b></div>' + html + '</div>';
  }
  function viewReview(id) {
    var last = lastRuns()[id];
    if (!last) return '<div class="hero slim"><h1>' + T('Chưa có trận nào để xem lại', 'No battle to review yet') + '</h1></div>';
    var html = '<div class="hero slim"><p class="eyebrow">' + h(fortName(id)) + '</p><h1>' + T('Xem lại đáp án', 'Answer review') + '</h1></div>' +
      '<div class="row">' + App.furiBtn() + '<button class="btn small' + (wrongOnly ? ' on' : '') + '" data-act="exWrongOnly">' + T('Chỉ câu sai', 'Wrong only') + '</button></div>';
    for (var p = 0; p < 3; p++) {
      var qs = phaseQs(id, p), a = last.done[p].a, shownP = null, body = '';
      for (var i = 0; i < qs.length; i++) {
        if (wrongOnly && a[i] === qs[i].q.a) continue;
        if (qs[i].p && qs[i].p !== shownP) {
          shownP = qs[i].p;
          body += passageHtml(qs[i].p, qs[i].k, '', true, '<details><summary>' + T('Bản dịch', 'Translation') + '</summary><p>' + h(App.L(qs[i].p.tr)) + '</p></details>');
        }
        body += reviewItem(qs[i], a[i], i + 1);
      }
      html += '<h3 class="heading">' + h(phaseName(p)) + ' · ' + rightCount(qs, a) + '/' + qs.length + '</h3>' + (body || '<p class="note">' + T('Không có câu sai.', 'No wrong answers.') + '</p>');
    }
    return '<div class="exreview' + App.furiCls() + '">' + html + '</div>';
  }
  function viewRaidHome() {
    if (!sectionOpen()) return '<div class="hero slim"><h1>' + T('Đột kích', 'Raids') + '</h1></div>' + lockCard();
    var html = '<div class="hero slim">' + jp('襲', 'glyph big-glyph') + '<h1>' + T('Đột kích', 'Raids') + '</h1><p class="sub">' +
      T('Mỗi lượt vài câu cùng một dạng, không tính giờ, xem giải thích ngay sau mỗi câu.', 'A few questions of one type, untimed, with an explanation after each.') + '</p></div>';
    for (var sec = 0; sec < 3; sec++) {
      var ks = kindsOf(sec), cards = '';
      for (var i = 0; i < ks.length; i++) {
        var k = ks[i], n = raidPool(k).length, st = raidStat(k), pct = st[1] ? Math.round(st[0] * 100 / st[1]) : -1;
        var body = jp(KIND_NAME[k][0]) + '<small>' + h(T(KIND_NAME[k][1], KIND_NAME[k][2])) + '</small><em>' +
          (n ? n + T(' câu', ' questions') + (pct >= 0 ? ' · ' + T('đúng ', 'correct ') + pct + '%' : '') : T('Chưa có câu', 'No questions yet')) + '</em>';
        cards += n ? '<a class="card exkind" href="#/exam/raid/' + k + '">' + body + (pct >= 0 ? App.bar(pct, 100) : '') + '</a>' : '<div class="card exkind locked">' + body + '</div>';
      }
      html += '<h3 class="heading">' + h(phaseName(sec)) + '</h3><div class="grid exkinds">' + cards + '</div>';
    }
    return html + '<p class="note center">' + T('Hạ thêm thành thì câu của thành đó cũng vào kho Đột kích.', 'Each fortress you take adds its questions to the raid pool.') + '</p>';
  }
  function raidQuestion(item) {
    var q = item.q, k = item.k, html = guide(k, item.m);
    if (LISTEN[k]) {
      if (q.sc) html += '<div class="exscene">' + ES.scene(q.sc[0]) + '<small>' + h(App.L(q.sc[1])) + '</small></div>';
      html += '<p class="exstate"><button class="btn small" data-act="exReplay" data-au="' + q.au + '">▶ ' + T('Nghe', 'Play') + '</button></p>';
      return html + optsHtml(item, -1, !q.o).replace(/exPick/g, 'exRaidPick');
    }
    html += passageHtml(item.p, k, k === 'bunshou' ? q.s : '');
    var stem = k === 'bunshou' ? T('Ô trống ', 'Blank ') + exText(q.s) : k === 'kumitate' ? exText(q.s, { star: q.k[1] }) : exText(q.s);
    return html + '<div class="exq"><p class="exstem">' + stem + '</p></div>' + optsHtml(item, -1).replace(/exPick/g, 'exRaidPick');
  }
  function viewRaid() {
    var k = raid.k, head = '<div class="exbar"><span>' + jp(KIND_NAME[k][0]) + ' · ' + h(T(KIND_NAME[k][1], KIND_NAME[k][2])) + '</span><b class="exclock">' +
      Math.min(raid.i + 1, raid.items.length) + '/' + raid.items.length + '</b></div>';
    if (raid.i >= raid.items.length) {
      return '<div class="hero slim"><p class="eyebrow">' + T('Đột kích', 'Raid') + '</p><h1>' + raid.right + '/' + raid.items.length + '</h1><p class="sub">' +
        h(T(KIND_NAME[k][1], KIND_NAME[k][2])) + '</p></div><div class="row"><button class="btn primary" data-act="exRaidAgain">' + T('Đột kích tiếp', 'Raid again') + '</button>' +
        '<a class="btn" href="#/exam/raid">' + T('Chọn dạng khác', 'Pick another type') + '</a></div>';
    }
    var item = raid.items[raid.i], mine = raid.ans[raid.i];
    if (mine === undefined) return head + '<div class="quiz exam">' + raidQuestion(item) + '</div>';
    return head + '<div class="quiz exam' + App.furiCls() + '">' + (item.p && READ[k] ? passageHtml(item.p, k, '', true) : '') + reviewItem(item, mine, raid.i + 1) +
      '<div class="exnav"><span></span><button class="btn primary" data-act="exRaidNext">' + (raid.i + 1 < raid.items.length ? T('Câu tiếp', 'Next') + ' ›' : T('Xem kết quả', 'See result')) + '</button></div></div>';
  }
  function startRaid(k) {
    var items = raidPick(k);
    raid = items.length ? { k: k, items: items, i: 0, ans: [], right: 0, autoplay: true } : null;
  }
  function viewRun() {
    if (run.stage === 'done') return viewDone();
    if (run.stage === 'break') return viewBreak();
    if (!live) return '<div class="hero slim"><p class="eyebrow">' + h(fortName(run.id)) + '</p><h1>' + T('Sẵn sàng xuất quân', 'Ready to march') + '</h1></div>' + viewStageCard();
    return run.phase < 2 ? viewQuestion() : viewListen();
  }

  // ---------- hanh dong ----------
  var A = App.actions;
  A.exStart = function (el) {
    var id = parseInt(el.getAttribute('data-id'), 10);
    if (fortLock(id)) return;
    if (run && run.stage !== 'done' && !confirm(T('Bỏ trận đang dở và đánh lại từ đầu?', 'Abandon the current battle and start over?'))) return;
    stopAll();
    live = null;
    run = { id: id, t0: Date.now(), phase: 0, stage: 'ready', done: [] };
    expired = 0;
    saveRun();
    App.emit('exam:start', { id: id });
    if (location.hash === '#/exam/run') App.render(); else location.hash = '#/exam/run';
  };
  A.exBegin = function () { if (run && !live && run.stage !== 'done') begin(); };
  A.exPick = function (el) {
    if (!live || live.state === 'blocked' || (run.phase === 2 && live.steps[live.li].intro)) return;
    live.ans[live.cur] = parseInt(el.getAttribute('data-i'), 10);
    App.render();
  };
  function go(i) {
    if (!live || run.phase === 2 || i < 0 || i >= live.qs.length) return;
    live.cur = i;
    live.jump = true;
    App.render();
  }
  A.exGo = function (el) { go(parseInt(el.getAttribute('data-i'), 10)); };
  A.exPrev = function () { if (live) go(live.cur - 1); };
  A.exNext = function () {
    if (!live) return;
    if (run.phase < 2) go(live.cur + 1);
    else if (live.state === 'wait' && live.ans[live.cur] >= 0) nextStep();
  };
  A.exFlag = function () { if (live) { live.flag[live.cur] = !live.flag[live.cur]; App.render(); } };
  A.exSubmit = function () {
    if (!live) return;
    var n = 0;
    for (var i = 0; i < live.ans.length; i++) if (live.ans[i] < 0) n++;
    if (n && !confirm(T('Còn ' + n + ' câu chưa làm. Vẫn nộp giai đoạn này?', n + ' questions unanswered. Submit this stage anyway?'))) return;
    submit(false);
  };
  A.exSkipIntro = function () { if (live && run.phase === 2 && live.steps[live.li].intro) { live.tok++; if (player) player.pause(); nextStep(); } };
  A.exPlay = function () { if (live && live.state === 'blocked') { live.state = 'audio'; App.render(); playStep(); } };
  A.exClose = function () { run = null; saveRun(); location.hash = '#/exam'; };
  A.exRaidPick = function (el) {
    if (!raid || raid.ans[raid.i] !== undefined) return;
    var a = parseInt(el.getAttribute('data-i'), 10);
    raid.ans[raid.i] = a;
    if (a === raid.items[raid.i].q.a) raid.right++;
    if (player) player.pause();
    App.render();
  };
  A.exRaidNext = function () {
    if (!raid || raid.ans[raid.i] === undefined) return;
    raid.i++;
    raid.autoplay = true;
    if (raid.i >= raid.items.length) {
      var st = raidStat(raid.k).slice();
      st[0] += raid.right; st[1] += raid.items.length; st[2]++;
      G().raid[raid.k] = st;
      App.saveProgress();
      App.emit('exam:raid', { kind: raid.k, right: raid.right, total: raid.items.length });
    }
    App.render();
    window.scrollTo(0, 0);
  };
  A.exRaidAgain = function () { if (raid) { startRaid(raid.k); App.render(); window.scrollTo(0, 0); } };
  A.exTriumphClose = function (el) { el.parentNode.removeChild(el); };
  A.exWrongOnly = function () { wrongOnly = !wrongOnly; App.render(); };
  A.exReplay = function (el) {
    if (!player) player = new Audio();
    player.onended = player.onerror = null;
    player.src = 'audio/exam/' + el.getAttribute('data-au') + '.mp3';
    var started = player.play();
    if (started && started['catch']) started['catch'](function () { /* bo qua */ });
  };

  // Dang lam bai ma bam link ra ngoai thi hoi truoc, vi phan dang lam se mat
  document.addEventListener('click', function (e) {
    if (!live) return;
    var el = e.target;
    while (el && el !== document && !(el.tagName === 'A' && el.getAttribute('href'))) el = el.parentNode;
    if (!el || el === document || el.getAttribute('href') === '#/exam/run') return;
    if (!confirm(T('Rút quân? Giai đoạn đang làm sẽ phải làm lại.', 'Retreat? You will have to redo this stage.'))) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || App.route()[0] !== 'exam') return;
    var k = e.key || '', n = parseInt(k, 10);
    if (!live) {
      var opt2 = raid && App.route()[1] === 'raid' && document.querySelectorAll('.exopts .opt')[n - 1];
      if (opt2) { e.preventDefault(); opt2.click(); }
      return;
    }
    if (n >= 1 && n <= 4) {
      var opt = document.querySelectorAll('.exopts .opt')[n - 1];
      if (opt) { e.preventDefault(); opt.click(); }
    } else if (k === 'ArrowLeft' && run.phase < 2) { e.preventDefault(); go(live.cur - 1); }
    else if (k === 'ArrowRight' && run.phase < 2) { e.preventDefault(); go(live.cur + 1); }
  });

  // ---------- dieu huong ----------
  function route(parts, changed) {
    if (!D()) return null;
    checkExpired();
    if (changed && live && parts[0] !== 'run') retreat();
    var home = { back: 'exam', backLabel: T('Viễn chinh', 'Campaigns') };
    if (!parts.length) return { html: viewHome(), title: T('Luyện đề N5', 'N5 Mock exams'), back: '', backLabel: T('Trang chủ', 'Home') };
    var n = parseInt(parts[1], 10);
    if (parts[0] === 'f' && parts.length === 2 && validId(n)) return { html: viewPrep(n), title: fortName(n), back: home.back, backLabel: home.backLabel };
    if (parts[0] === 'raid' && parts.length === 1) return { html: viewRaidHome(), title: T('Đột kích', 'Raids'), back: home.back, backLabel: home.backLabel };
    if (parts[0] === 'raid' && parts.length === 2 && KIND_NAME[parts[1]] && sectionOpen()) {
      if (changed || !raid || raid.k !== parts[1]) startRaid(parts[1]);
      if (!raid) return { html: '<div class="hero slim"><h1>' + T('Chưa có câu cho dạng này', 'No questions for this type yet') + '</h1></div>', title: T('Đột kích', 'Raids'), back: 'exam/raid', backLabel: T('Đột kích', 'Raids') };
      return { html: viewRaid(), title: T('Đột kích', 'Raids'), back: 'exam/raid', backLabel: T('Đột kích', 'Raids'), transient: true, after: true };
    }
    if (parts[0] === 'review' && parts.length === 2 && validId(n)) {
      if (changed && lastRuns()[n]) App.emit('exam:review', { id: n, at: lastRuns()[n].at });
      return { html: viewReview(n), title: T('Xem lại đáp án', 'Answer review'), back: 'exam/f/' + n, backLabel: fortName(n) };
    }
    if (parts[0] === 'run' && parts.length === 1) {
      if (!run || !validId(run.id)) { setTimeout(function () { location.replace('#/exam'); }, 0); return { html: '', title: '', transient: true }; }
      return { html: viewRun(), title: fortName(run.id), back: live ? 'exam/f/' + run.id : home.back, backLabel: live ? T('Rút quân', 'Retreat') : home.backLabel, transient: true, after: true };
    }
    return null;
  }
  function pageLabel(parts) {
    if (!D()) return '';
    if (!parts.length) return T('Viễn chinh', 'Campaigns');
    var n = parseInt(parts[1], 10);
    if (parts[0] === 'f' && validId(n)) return fortName(n);
    return '';
  }

  // Moi thanh: sao, diem, so lan lay lon nhat; luc ha lan dau lay som nhat
  App.addMerger('exam', function (a, b) {
    var out = { f: {} }, af = (a && a.f) || {}, bf = (b && b.f) || {}, k;
    for (k in af) out.f[k] = af[k].slice();
    for (k in bf) {
      var x = out.f[k], y = bf[k];
      out.f[k] = !x ? y.slice() : [Math.max(x[0], y[0]), Math.max(x[1], y[1]), Math.max(x[2], y[2]), !x[3] ? y[3] : !y[3] ? x[3] : Math.min(x[3], y[3])];
    }
    var ar = (a && a.raid) || {}, br = (b && b.raid) || {};
    for (k in ar) { if (!out.raid) out.raid = {}; out.raid[k] = ar[k].slice(); }
    for (k in br) { if (!out.raid) out.raid = {}; if (!out.raid[k] || br[k][1] > out.raid[k][1]) out.raid[k] = br[k].slice(); }
    var ao = a && a.open, bo = b && b.open;
    if (ao || bo) out.open = !ao ? bo : !bo ? ao : Math.min(ao, bo);
    return out;
  });

  App.section({
    id: 'exam',
    name: ['Luyện đề', 'Mock exams'],
    glyph: '征',
    desc: ['Viễn chinh: mỗi đề thi thử là một trận công thành', 'Campaigns: every mock exam is a siege'],
    ready: !!D(),
    planned: [['Đề thi thử theo cấp độ', 'Practice tests by level'], ['Tính giờ làm bài', 'Timed sessions'], ['Chấm điểm và xem lại đáp án', 'Scoring and answer review']],
    route: route,
    label: pageLabel,
    busy: function () { return !!live; },
    afterRender: function (mine) {
      if (mine && raid && raid.autoplay && App.route()[1] === 'raid') {
        raid.autoplay = false;
        var item = raid.items[raid.i], btn = document.querySelector('.quiz [data-act=exReplay]');
        if (item && LISTEN[item.k] && btn && raid.ans[raid.i] === undefined) A.exReplay(btn);
      }
      if (!mine || !live || !live.jump) return;
      live.jump = false;
      var q = document.getElementById('exQ');
      if (q && q.getBoundingClientRect().top < 0) q.scrollIntoView();
    },
    stat: function () {
      if (!D()) return '';
      if (!sectionOpen()) return T('Cần bậc Tân vương, 8 bài ngữ pháp, 300 binh sĩ', 'Needs New King, 8 grammar lessons, 300 soldiers');
      var n = 0;
      for (var i = 1; i <= D().exams.length; i++) if (fort(i)[3]) n++;
      return T('Đã hạ ', 'Taken ') + n + '/' + D().exams.length + T(' thành trì', ' fortresses');
    }
  });
})();
