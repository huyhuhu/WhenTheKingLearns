// Kiem tra bo go romaji: moi cach doc N5, go theo nhieu kieu, phai ra dung kana.
// Cach dung: node tools/test_romaji.js
var fs = require('fs'), path = require('path');
var root = path.join(__dirname, '..');
var src = fs.readFileSync(path.join(root, 'js/vocab.js'), 'utf8');
var start = src.indexOf('var ROMA'), end = src.indexOf('// ---------- noi dung theo ngon ngu');
if (start < 0 || end < 0) throw new Error('Khong tim thay bo go trong js/vocab.js');
var window = { Speech: {} };
var sp = fs.readFileSync(path.join(root, 'js/speech.js'), 'utf8');
eval(sp.slice(sp.indexOf('function norm'), sp.indexOf('function fileName')) + 'window.Speech.norm = norm;');
eval(src.slice(start, end) + 'window.R = { toKana: toKana, strictKey: strictKey, matches: matches };');
global.window = { VOCAB_DATA: {} };
require(path.join(root, 'data/vocab-n5.js'));
var words = global.window.VOCAB_DATA.n5.words, R = window.R;

var BASE = {
  'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o',
  'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko', 'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go',
  'さ': 'sa', 'し': ['shi', 'si'], 'す': 'su', 'せ': 'se', 'そ': 'so', 'ざ': 'za', 'じ': ['ji', 'zi'], 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo',
  'た': 'ta', 'ち': ['chi', 'ti'], 'つ': ['tsu', 'tu'], 'て': 'te', 'と': 'to', 'だ': 'da', 'ぢ': ['ji', 'di'], 'づ': ['zu', 'du'], 'で': 'de', 'ど': 'do',
  'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no', 'は': 'ha', 'ひ': 'hi', 'ふ': ['fu', 'hu'], 'へ': 'he', 'ほ': 'ho',
  'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo', 'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po',
  'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo', 'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
  'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro', 'わ': 'wa', 'を': ['wo', 'o'],
  'ぁ': 'xa', 'ぃ': 'xi', 'ぅ': 'xu', 'ぇ': 'xe', 'ぉ': 'xo', 'ゃ': 'xya', 'ゅ': 'xyu', 'ょ': 'xyo', 'ゔ': 'vu'
};
var DI = {
  'しゃ': ['sha', 'sya'], 'しゅ': ['shu', 'syu'], 'しょ': ['sho', 'syo'], 'しぇ': ['she', 'sye'],
  'じゃ': ['ja', 'zya', 'jya'], 'じゅ': ['ju', 'zyu', 'jyu'], 'じょ': ['jo', 'zyo', 'jyo'], 'じぇ': ['je', 'zye'],
  'ちゃ': ['cha', 'tya'], 'ちゅ': ['chu', 'tyu'], 'ちょ': ['cho', 'tyo'], 'ちぇ': ['che', 'tye'],
  'ぢゃ': ['ja', 'dya'], 'ぢゅ': ['ju', 'dyu'], 'ぢょ': ['jo', 'dyo'],
  'てぃ': 'thi', 'でぃ': 'dhi', 'でゅ': 'dhu', 'ふぁ': 'fa', 'ふぃ': 'fi', 'ふぇ': 'fe', 'ふぉ': 'fo',
  'うぃ': 'wi', 'うぇ': 'we', 'うぉ': 'who', 'ゔぁ': 'va', 'ゔぃ': 'vi', 'ゔぇ': 've', 'ゔぉ': 'vo', 'つぁ': 'tsa'
};
'きぎにひびぴみり'.split('').forEach(function (k) {
  var c = BASE[k].slice(0, -1);
  DI[k + 'ゃ'] = c + 'ya'; DI[k + 'ゅ'] = c + 'yu'; DI[k + 'ょ'] = c + 'yo';
});

function pick(r, style) { return Array.isArray(r) ? r[style.alt ? r.length - 1 : 0] : r; }
function tokens(s) {
  var out = [];
  for (var i = 0; i < s.length; ) {
    if (DI[s.substr(i, 2)]) { out.push(s.substr(i, 2)); i += 2; } else { out.push(s.charAt(i)); i++; }
  }
  return out;
}
// "matsugu" (t thay っ truoc "su") trung voi まつぐ nen khong the ho tro
function romaji(kana, style) {
  var t = tokens(kana), out = '';
  for (var i = 0; i < t.length; i++) {
    var k = t[i], nx = t[i + 1] ? pick(DI[t[i + 1]] || BASE[t[i + 1]] || t[i + 1], style) : '';
    if (k === 'っ') out += !nx || !/^[a-z]/.test(nx) || /^[aiueo]/.test(nx) ? 'xtu' : style.tsu === 't' && !/^su/.test(nx) ? 't' : /^ch/.test(nx) ? 't' : nx.charAt(0);
    else if (k === 'ん') out += style.nn ? 'nn' : /^[aiueoyn]/.test(nx) && !style.bareN ? "n'" : 'n';
    else if (k === 'ー') out += '-';
    else {
      var r = DI[k] || BASE[k];
      if (!r) throw new Error('Thieu romaji cho "' + k + '" trong ' + kana);
      out += pick(r, style);
    }
  }
  return out;
}
function typeLive(s) {
  var v = '';
  for (var i = 0; i < s.length; i++) v = R.toKana(v + s.charAt(i), false);
  return R.toKana(v, true);
}

var STYLES = [
  { name: 'hepburn' }, { name: 'kunrei', alt: true }, { name: 'n khong dau nhay', bareN: true },
  { name: 'nn', nn: true }, { name: 't-tsu', tsu: 't' }, { name: 't-tsu kunrei', tsu: 't', alt: true, nn: true }
];
var fail = 0, total = 0, seen = {};
words.forEach(function (w) {
  var kana = window.Speech.norm(w[1].replace(/～/g, ''));
  STYLES.forEach(function (st) {
    var r = romaji(kana, st);
    if (seen[r + '|' + w[1]]) return;
    seen[r + '|' + w[1]] = 1;
    [['go mot lan', R.toKana(r, true)], ['go tung phim', typeLive(r)]].forEach(function (x) {
      total++;
      if (R.matches(x[1], w)) return;
      fail++;
      console.log('SAI [' + st.name + ', ' + x[0] + '] ' + w[1] + ' <- "' + r + '" -> ' + x[1]);
    });
  });
});
console.log(total + ' lan thu, ' + fail + ' loi');
process.exit(fail ? 1 : 0);
