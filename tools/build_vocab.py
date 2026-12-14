"""Gop tools/<level>_words/*.txt thanh data/vocab-<level>.js.

Cach dung: python tools/build_vocab.py n5
Moi file la mot buoi. Dinh dang moi dong xem dau file 01.txt.
Nhom tu de nham: tools/<level>_confuse.txt (dinh dang o dau file).
"""
import glob, hashlib, json, os, re, sys

level = sys.argv[1] if len(sys.argv) > 1 else "n5"
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

POS = {"n", "pron", "v1", "v2", "v3", "adj-i", "adj-na", "adv", "conj", "int", "exp", "num", "ctr", "suf", "pre", "adn"}
TAGS = {"song", "gia", "na", "am", "trung"}
is_kanji = lambda c: "一" <= c <= "鿿" or c == "々"
is_kata = lambda w: re.fullmatch(r"[ァ-ヶー・]+", w) is not None

hv = {}
with open(os.path.join(root, "tools", level + "_vi.txt"), encoding="utf-8") as f:
    for line in f:
        line = line.strip()
        if line.startswith("@hv"):
            for item in line.split()[1:]:
                k, v = item.split("=")
                hv[k] = v
        elif line and not line.startswith("#"):
            k, k_hv = line.split("|")[:2]
            hv[k] = k_hv

kdata_path = os.path.join(root, "data", level + ".js")
with open(kdata_path, encoding="utf-8") as f:
    text = f.read()
known_kanji = set(json.loads(text[text.index("{", text.index("=", text.index("\n"))):text.rindex("}") + 1])["kanji"])

errors, words, sessions, seen = [], [], [], {}


def check_sentence(ex, where):
    plain = re.sub(r"\{([^|}]+)\|[^}]+\}", "", ex)
    bad = [c for c in plain if is_kanji(c)]
    if bad:
        errors.append("%s: chu Han thieu furigana: %s" % (where, "".join(bad)))
    for base, ruby in re.findall(r"\{([^|}]+)\|([^}]+)\}", ex):
        if not any(is_kanji(c) for c in base):
            errors.append("%s: furigana tren chu khong phai Han: %s" % (where, base))


files = sorted(glob.glob(os.path.join(root, "tools", level + "_words", "*.txt")))
for path in files:
    ids = []
    name = os.path.basename(path)
    # @hv trong mot file chi ap dung cho file do: 楽 la NHAC trong 音楽 nhung LAC trong 楽しい
    fhv = dict(hv)
    with open(path, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("@hv"):
                for item in line.split()[1:]:
                    k, v = item.split("=")
                    fhv[k] = v
                continue
            where = "%s:%d" % (name, n)
            parts = re.split(r"\|(?![^{]*\})", line)
            if len(parts) != 10:
                errors.append("%s: can 10 truong, co %d" % (where, len(parts)))
                continue
            w, r, pos, vi, en, ex, ex_vi, ex_en, tags, tip = [p.strip() for p in parts]
            key = w + "|" + r
            if key in seen:
                errors.append("%s: trung voi %s: %s" % (where, seen[key], w))
                continue
            seen[key] = where
            if pos not in POS:
                errors.append("%s: tu loai la: %s" % (where, pos))
            if not (vi and en and ex and ex_vi and ex_en):
                errors.append("%s: thieu nghia hoac cau vi du" % where)
            if re.search(r"[^ぁ-ゖァ-ヶー～]", r):
                errors.append("%s: cach doc co ky tu la: %s" % (where, r))
            missing = [c for c in w if is_kanji(c) and c != "々" and c not in fhv]
            if missing:
                errors.append("%s: thieu Han-Viet: %s trong %s" % (where, "".join(missing), w))
                continue
            tag_list = tags.split()
            for t in tag_list:
                if t.split("=")[0] not in TAGS:
                    errors.append("%s: the la: %s" % (where, t))
            if "na" in tag_list and not tip:
                errors.append("%s: the na can meo nho" % where)
            check_sentence(ex, where)
            kanji_in_w = [c for c in w if is_kanji(c) and c != "々"]
            if kanji_in_w and all(c in known_kanji for c in kanji_in_w):
                tag_list.insert(0, "ghep")
            if is_kata(w):
                tag_list.insert(0, "su")
            word_hv = " ".join(fhv[c] for c in kanji_in_w)
            ids.append(len(words))
            words.append([w, r, word_hv, pos, vi, en, ex, ex_vi, ex_en, " ".join(tag_list), tip])
    sessions.append(ids)

for w in words:
    for t in w[9].split():
        if "=" in t:
            other = t.split("=", 1)[1]
            if not any(x[0] == other for x in words):
                errors.append("cap %s cua %s khong co trong danh sach" % (other, w[0]))

first_id = {}
for i, w in enumerate(words):
    first_id.setdefault(w[0], i)
KINDS = {"tt", "gan", "am", "trung"}
kana_tail = lambda s: len(s) - len(re.sub(r"[ぁ-ゖ]+$", "", s))


def short(s):
    return s.split(";")[0].strip()


def plain(s):
    return re.sub(r"\{([^|}]+)\|[^}]+\}", r"\1", s)


def kanji_part(w):
    # 熱い -> (熱, あつ): the kanji stem and its reading, or None for kana words
    word, read = w[0].replace("～", ""), w[1].replace("～", "")
    tail = kana_tail(word)
    stem = word[:len(word) - tail]
    if not stem or not any(is_kanji(c) for c in stem) or not read.endswith(word[len(stem):]):
        return None
    return stem, read[:len(read) - tail]


def auto_rule(ids, kind):
    sep = " ↔ " if kind == "am" else " · "
    vi = sep.join("%s%s: %s" % (words[i][0], " " + words[i][2] if kind == "trung" and words[i][2] else "", short(words[i][4])) for i in ids)
    en = sep.join("%s: %s" % (words[i][0], short(words[i][5])) for i in ids)
    return vi, en


groups, am_pairs = [], set()
for i, w in enumerate(words):
    for t in w[9].split():
        if t.startswith("am="):
            am_pairs.add(frozenset((i, first_id[t[3:]])))

confuse_path = os.path.join(root, "tools", level + "_confuse.txt")
authored = {}
if os.path.exists(confuse_path):
    cur = None
    with open(confuse_path, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            where = "%s:%d" % (os.path.basename(confuse_path), n)
            parts = re.split(r"\|(?![^{]*\})", line)
            if line.startswith("@"):
                cur = None
                if len(parts) != 3:
                    errors.append("%s: dau nhom can 3 truong" % where)
                    continue
                head = parts[0][1:].split()
                kind, members = head[0], head[1:]
                if kind not in {"tt", "gan", "am"} or len(members) < 2:
                    errors.append("%s: dau nhom sai: %s" % (where, parts[0]))
                    continue
                if any(m not in first_id for m in members):
                    errors.append("%s: tu khong co trong danh sach: %s" % (where, parts[0]))
                    continue
                ids = [first_id[m] for m in members]
                if kind == "tt" and any(not words[i][3].startswith("v") for i in ids):
                    errors.append("%s: nhom tu/tha chi gom dong tu" % where)
                if kind == "am" and (len(ids) != 2 or frozenset(ids) not in am_pairs):
                    errors.append("%s: khong phai cap am= trong du lieu tu" % where)
                key = (kind, frozenset(ids))
                if key in authored:
                    errors.append("%s: nhom bi lap" % where)
                rule_vi, rule_en = parts[1].strip(), parts[2].strip()
                if kind != "am" and not (rule_vi and rule_en):
                    errors.append("%s: thieu quy tac" % where)
                cur = authored[key] = {"kind": kind, "ids": ids, "vi": rule_vi, "en": rule_en, "lines": [], "where": where}
                continue
            if cur is None:
                continue
            k = len(cur["ids"])
            if len(parts) != k + 4:
                errors.append("%s: can %d truong, co %d" % (where, k + 4, len(parts)))
                continue
            sent, ans, opts, ex_vi, ex_en = parts[0].strip(), parts[1].strip(), [p.strip() for p in parts[2:2 + k]], parts[-2].strip(), parts[-1].strip()
            check_sentence(sent, where)
            if re.sub(r"\{[^}]*\}", "", sent).count("＿") != 1:
                errors.append("%s: can dung mot dau ＿ ngoai furigana" % where)
            members = [words[i][0] for i in cur["ids"]]
            if ans not in members:
                errors.append("%s: dap an khong thuoc nhom: %s" % (where, ans))
                continue
            if len(set(opts)) != k or not all(opts) or any(re.search(r"[{}]", o) for o in opts):
                errors.append("%s: lua chon trong, trung nhau hoac co furigana" % where)
            if not (ex_vi and ex_en):
                errors.append("%s: thieu ban dich" % where)
            text = plain(sent).replace("＿", opts[members.index(ans)])
            cur["lines"].append([sent, members.index(ans), opts, ex_vi, ex_en, hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]])

for p in am_pairs:
    if not any(g["kind"] == "am" and frozenset(g["ids"]) == p for g in authored.values()):
        errors.append("cap am thieu cau dien: %s" % " ".join(words[i][0] for i in p))
for g in authored.values():
    answered = sorted(l[1] for l in g["lines"])
    if answered != list(range(len(g["ids"]))):
        errors.append("%s: moi tu trong nhom phai lam dap an dung mot lan" % g["where"])
    if g["kind"] == "am":
        g["vi"], g["en"] = auto_rule(g["ids"], "am")
    groups.append([g["kind"], g["ids"], g["vi"], g["en"], g["lines"]])

# Nhom dong am: gop cac tu noi voi nhau bang the trung=, cau dien sinh tu cau vi du
parent = list(range(len(words)))


def find(i):
    while parent[i] != i:
        parent[i] = parent[parent[i]]
        i = parent[i]
    return i


linked = set()
for i, w in enumerate(words):
    for t in w[9].split():
        if t.startswith("trung="):
            j = first_id[t[6:]]
            parent[find(i)] = find(j)
            linked.update((i, j))
comps = {}
for i in sorted(linked):
    comps.setdefault(find(i), []).append(i)
for ids in comps.values():
    lines, stems = [], [kanji_part(words[i]) for i in ids]
    for a, i in enumerate(ids):
        if not stems[a]:
            continue
        stem, read = stems[a]
        token = "{%s|%s}" % (stem, read)
        if token not in words[i][6]:
            continue
        opts = [p[0] if p and p[1] == read else None for p in stems]
        if sum(1 for o in opts if o) < 2 or len(set(o for o in opts if o)) != sum(1 for o in opts if o):
            continue
        lines.append([words[i][6].replace(token, "{＿|%s}" % read, 1), a, opts, words[i][7], words[i][8], ""])
    vi, en = auto_rule(ids, "trung")
    groups.append(["trung", ids, vi, en, lines])

if errors:
    sys.stdout.buffer.write(("\n".join(errors) + "\n").encode("utf-8"))
    sys.exit(1)

out = {"level": level.upper(), "sessions": sessions, "words": words, "confuse": groups}
with open(os.path.join(root, "data", "vocab-" + level + ".js"), "w", encoding="utf-8") as f:
    f.write("window.VOCAB_DATA = window.VOCAB_DATA || {};\n")
    f.write("window.VOCAB_DATA.%s = " % level)
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("OK: %d tu, %d buoi, %d nhom de nham, %d cau dien" % (len(words), len(sessions), len(groups), sum(len(g[4]) for g in groups)))
