"""Gop tools/<level>_exam/*.txt thanh data/exam-<level>.js va tao am thanh phan nghe.

Cach dung: tools/.venv/Scripts/python tools/build_exam.py n5           kiem tra va sinh du lieu
           tools/.venv/Scripts/python tools/build_exam.py n5 --audio   them tao am thanh con thieu (audio/exam)
           tools/.venv/Scripts/python tools/build_exam.py n5 --check 03.txt   chi kiem tra mot file, khong ghi gi
Moi file la mot de (mot thanh tri). Dinh dang xem dau file 01.txt.
"""
import asyncio, glob, hashlib, json, os, re, subprocess, sys

args = [a for a in sys.argv[1:] if not a.startswith("--")]
level = args[0] if args else "n5"
make_audio = "--audio" in sys.argv
check_only = sys.argv[sys.argv.index("--check") + 1] if "--check" in sys.argv else None
if check_only in args:
    args.remove(check_only)
    level = args[0] if args else "n5"
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# So cau moi dang theo de JLPT N5 tu ky 12/2020
MONDAI = [
    ("kanji", 0, 7, 4), ("hyoki", 0, 5, 4), ("bunmyaku", 0, 6, 4), ("iikae", 0, 3, 4),
    ("bunpou", 1, 9, 4), ("kumitate", 1, 4, 4), ("bunshou", 1, 4, 4),
    ("tanbun", 1, 2, 4), ("chuubun", 1, 2, 4), ("jouhou", 1, 1, 4),
    ("kadai", 2, 7, 4), ("point", 2, 6, 4), ("hatsuwa", 2, 5, 3), ("sokuji", 2, 6, 3),
]
KIND = {k: (sec, n, opts) for k, sec, n, opts in MONDAI}
READING = ("bunshou", "tanbun", "chuubun", "jouhou")
LISTEN = ("kadai", "point", "hatsuwa", "sokuji")
TIME = [20, 40, 30]
VOICE = {
    "n": ("ja-JP-NanamiNeural", "-12%", "-6Hz"),
    "f": ("ja-JP-NanamiNeural", "-8%", "+0Hz"),
    "m": ("ja-JP-KeitaNeural", "-8%", "+0Hz"),
    "f2": ("ja-JP-NanamiNeural", "-8%", "+10Hz"),
    "m2": ("ja-JP-KeitaNeural", "-8%", "-12Hz"),
}
INTRO = {
    "kadai": "もんだい1では、はじめに しつもんを きいて ください。それから はなしを きいて、"
             "1から4の なかから、いちばん いい ものを ひとつ えらんで ください。",
    "point": "もんだい2では、はじめに しつもんを きいて ください。それから はなしを きいて、"
             "1から4の なかから、いちばん いい ものを ひとつ えらんで ください。",
    "hatsuwa": "もんだい3では、えを みながら しつもんを きいて ください。やじるしの ひとは なんと いいますか。"
               "1から3の なかから、いちばん いい ものを ひとつ えらんで ください。",
    "sokuji": "もんだい4は、えなどが ありません。ぶんを きいて、1から3の なかから、"
              "いちばん いい へんじを ひとつ えらんで ください。",
}
NUM = ["いち", "に", "さん", "よん"]

is_kanji = lambda c: "一" <= c <= "鿿" or c == "々"
RUBY = re.compile(r"\{([^|}]+)\|([^}]+)\}")
SPLIT = re.compile(r"\|(?![^{]*\})")
ENDS = "。？！」"


def load_js(path):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    return json.loads(text[text.index("{", text.index("=", text.index("\n"))):text.rindex("}") + 1])


def base(s):
    return RUBY.sub(r"\1", s)


def kana(s):
    return RUBY.sub(lambda m: m.group(2).lstrip("!"), s)


def plain(s):
    return base(re.sub(r"[<>《》]", "", s))


def speech(s):
    return RUBY.sub(lambda m: m.group(2)[1:] if m.group(2).startswith("!") else m.group(1), re.sub(r"[<>《》/]", "", s))


kanji_ok = set(c for s in load_js(os.path.join(root, "data", level + ".js"))["sessions"] for c in s)
vocab = load_js(os.path.join(root, "data", "vocab-" + level + ".js"))["words"]
word_at = {}
for i, w in enumerate(vocab):
    word_at.setdefault(w[0], i)
grammar = load_js(os.path.join(root, "data", "grammar-" + level + ".js"))["lessons"]

errors, seen = [], {}


def check_ja(s, where, end=False):
    if s.count("<") != s.count(">") or s.count("《") != s.count("》"):
        errors.append("%s: dau <> hoac 《》 sai" % where)
    p = RUBY.sub("", s)
    for c in p:
        if is_kanji(c):
            errors.append("%s: chu Han thieu furigana: %s" % (where, c))
    for b, r in RUBY.findall(s):
        if not any(is_kanji(c) for c in b):
            errors.append("%s: furigana tren chu khong phai Han: %s" % (where, b))
        bad = [c for c in b if is_kanji(c) and c not in kanji_ok]
        if bad:
            errors.append("%s: chu Han ngoai %s, viet bang kana: %s" % (where, level.upper(), "".join(bad)))
    if end and plain(s)[-1:] not in ENDS:
        errors.append("%s: cau phai ket thuc bang dau cau" % where)


def parts_of(raw, where):
    parts = [p.strip() for p in SPLIT.split(raw)]
    head, fields = parts[0], {}
    for p in parts[1:]:
        m = re.match(r"(\w+):\s*(.*)$", p)
        if not m or m.group(1) in fields:
            errors.append("%s: truong la hoac lap: %s" % (where, p))
            continue
        fields[m.group(1)] = m.group(2).strip()
    return head, fields


def pair(fields, a, b, where, need=True):
    # Ban dich va giai thich hien dang chu thuong, nen bo furigana neu nguoi soan lo viet
    if fields.get(a) and fields.get(b):
        return [base(fields[a]), base(fields[b])]
    if need or fields.get(a) or fields.get(b):
        errors.append("%s: can ca %s: va %s:" % (where, a, b))
    return 0


def vi_en(v, where, key):
    p = [x.strip() for x in SPLIT.split(v)]
    if len(p) != 2 or not all(p):
        errors.append("%s: %s can 'VI | EN'" % (where, key))
        return 0
    return [base(x) for x in p]


def options(raw, n, where):
    opts = [x.strip() for x in raw.split("/")]
    right = [i for i, o in enumerate(opts) if o.startswith("*")]
    opts = [o.lstrip("*").strip() for o in opts]
    if len(opts) != n or len(right) != 1 or len(set(plain(o) for o in opts)) != n or not all(opts):
        errors.append("%s: o: can %d phuong an khac nhau, dung mot dau *" % (where, n))
        return opts, 0
    for o in opts:
        check_ja(o, where + " (o)")
    return opts, right[0]


def links(fields, where):
    w, g = [], []
    for x in fields.get("w", "").split("/"):
        x = x.strip()
        if x:
            if x in word_at:
                w.append(word_at[x])
            else:
                errors.append("%s: w: khong co tu %s" % (where, x))
    for x in fields.get("g", "").split("/"):
        x = x.strip()
        if not x:
            continue
        m = re.match(r"(\d+)-(\d+)$", x)
        if m and 0 < int(m.group(1)) <= len(grammar) and 0 < int(m.group(2)) <= len(grammar[int(m.group(1)) - 1]):
            g.append(grammar[int(m.group(1)) - 1][int(m.group(2)) - 1])
        else:
            errors.append("%s: g: khong co mau %s" % (where, x))
    return w, g


def unique(text, where):
    key = plain(text)
    if key in seen:
        errors.append("%s: trung voi %s" % (where, seen[key]))
    seen[key] = where


def question(kind, raw, where, passage):
    stem, f = parts_of(raw, where)
    q = {"x": pair(f, "x", "xe", where)}
    q["o"], q["a"] = options(f.get("o", ""), 4, where)
    q["w"], q["g"] = links(f, where)
    if kind == "bunshou":
        if not re.match(r"\[\d\]$", stem) or stem not in "".join(passage["p"]):
            errors.append("%s: cau bunshou phai la [so] co trong doan van" % where)
        q["s"] = stem
        return q
    check_ja(stem, where, end=kind not in READING)
    q["s"], q["t"] = stem, pair(f, "t", "te", where, kind not in READING)
    if kind not in READING:
        unique(stem, where)
    m = re.search(r"<([^>]*)>", stem)
    if kind in ("kanji", "hyoki", "iikae") and not m:
        errors.append("%s: can gach chan <...>" % where)
    if kind == "kanji" and m:
        if not any(is_kanji(c) for c in base(m.group(1))) or plain(q["o"][q["a"]]) != kana(m.group(1)):
            errors.append("%s: dap an phai la cach doc cua doan <...>" % where)
        if any(is_kanji(c) for o in q["o"] for c in plain(o)):
            errors.append("%s: phuong an doc chu Han phai la kana" % where)
    if kind == "hyoki" and m:
        if any(is_kanji(c) for c in plain(m.group(1))) or kana(q["o"][q["a"]]) != m.group(1):
            errors.append("%s: doan <...> phai la kana va dap an phai doc dung nhu vay" % where)
    if kind == "bunpou" and "()" not in stem:
        errors.append("%s: can cho trong ()" % where)
    if kind == "kumitate":
        m = re.search(r"《([^》]*)》", stem)
        star = f.get("star", "")
        if not m or len(m.group(1).split("/")) != 4 or star not in "1234" or not star:
            errors.append("%s: kumitate can 《a/b/c/d》 dung thu tu va star: 1-4" % where)
            return q
        pieces = [x.strip() for x in m.group(1).split("/")]
        if len(set(plain(x) for x in pieces)) != 4:
            errors.append("%s: 4 manh phai khac nhau" % where)
        right = pieces[int(star) - 1]
        q["o"] = q["o"] if q["o"] and sorted(plain(x) for x in q["o"]) == sorted(plain(x) for x in pieces) else 0
        if not q["o"] or plain(q["o"][q["a"]]) != plain(right):
            errors.append("%s: o: phai la 4 manh, dau * o manh vi tri star" % where)
        q["k"] = [pieces, int(star)]
    return q


def listen(kind, block, where):
    q = {"ln": [], "op": []}
    ask = None
    for k, v, w in block:
        if k == "ask":
            head, f = parts_of(v, w)
            check_ja(head, w, True)
            ask = [head, pair(f, "v", "e", w)]
        elif k == "line":
            spk, f = parts_of(v, w)
            ja = f.pop("ja", "")
            if spk not in VOICE or spk == "n" or not ja:
                errors.append("%s: line: can nguoi noi (%s) va ja:" % (w, "/".join(k for k in VOICE if k != "n")))
                continue
            check_ja(ja, w, True)
            q["ln"].append([spk, ja, pair(f, "v", "e", w)])
        elif k == "opt":
            head, f = parts_of(v, w)
            right = head.startswith("*")
            head = head.lstrip("*").strip()
            check_ja(head, w, True)
            q["op"].append([head, pair(f, "v", "e", w), right])
        elif k == "o":
            q["o"], q["a"] = options(v, 4, w)
        elif k == "x":
            _, f = parts_of("|x: " + v, w)
            q["x"] = pair(f, "x", "xe", w)
        elif k == "scene":
            head, f = parts_of(v, w)
            toks = dict(t.split(":", 1) for t in head.split() if ":" in t)
            if not toks.get("place") or not toks.get("who") or not toks.get("arrow"):
                errors.append("%s: scene: can place: who: arrow:" % w)
            q["sc"] = [toks, pair(f, "v", "e", w)]
        else:
            errors.append("%s: khoa la trong @l: %s" % (w, k))
    if "x" not in q:
        errors.append("%s: thieu x:" % where)
    if kind in ("kadai", "point"):
        if not ask or not q["ln"] or "o" not in q:
            errors.append("%s: %s can ask:, line: va o:" % (where, kind))
    else:
        rights = [i for i, o in enumerate(q["op"]) if o[2]]
        if len(q["op"]) != 3 or len(rights) != 1:
            errors.append("%s: %s can 3 opt:, dung mot dau *" % (where, kind))
        else:
            q["a"] = rights[0]
        q["op"] = [o[:2] for o in q["op"]]
        if kind == "hatsuwa" and (not ask or "sc" not in q or q["ln"]):
            errors.append("%s: hatsuwa can ask: va scene:, khong co line:" % where)
        if kind == "sokuji" and (ask or len(q["ln"]) != 1):
            errors.append("%s: sokuji can dung mot line:, khong co ask:" % where)
    if ask:
        q["ask"] = ask
    unique(" ".join([ask[0] if ask else ""] + [l[1] for l in q["ln"]]), where)
    q["tts"] = tts_plan(kind, q)
    return q


def tts_plan(kind, q):
    say = lambda spk, text: [VOICE[spk][0], VOICE[spk][1], VOICE[spk][2], speech(text)]
    plan = []
    if "ask" in q:
        plan += [say("n", q["ask"][0]), 1.0]
    for spk, ja, _ in q["ln"]:
        plan += [say(spk, ja), 0.6]
    if kind in ("kadai", "point"):
        plan += [0.6, say("n", q["ask"][0])]
    for i, (ja, _) in enumerate(q["op"]):
        spk = "m" if q["ln"] and q["ln"][0][0].startswith("f") else "f"
        plan += [say("n", NUM[i] + "。"), 0.3, say(spk, ja), 0.9]
    while plan and not isinstance(plan[-1], list):
        plan.pop()
    return plan


def finish(exam, name):
    global raid
    if not exam:
        return
    # Kho Dot kich (co the nhieu file raid*.txt): khong co ten thanh, khong rang buoc so cau
    if exam.pop("raid"):
        for kind, m in exam["m"].items():
            dst = raid["m"].setdefault(kind, {"q": [], "p": []})
            for q in m["q"]:
                if "p" in q:
                    q["p"] += len(dst["p"])
            dst["q"] += m["q"]
            dst["p"] += m["p"]
        return
    for k in ("fort", "gen", "taunt"):
        if not exam.get(k):
            errors.append("%s: thieu %s" % (name, k))
    spread = {}
    for kind, (sec, n, opts) in KIND.items():
        got = exam["m"].get(kind, {"q": []})["q"]
        if len(got) != n:
            errors.append("%s: %s can %d cau, co %d" % (name, kind, n, len(got)))
        for q in got:
            spread.setdefault((sec, opts), []).append(q.get("a", 0))
    # Dap an dung khong duoc don vao mot vi tri, de doan mo khong an diem
    for (sec, opts), ans in spread.items():
        top = max(ans.count(i) for i in range(opts))
        if top > -(-len(ans) * 2 // 5):
            errors.append("%s: phan %d co %d/%d dap an cung mot vi tri, hay xao lai" % (name, sec + 1, top, len(ans)))
    exams.append(exam)


exams, raid = [], {"m": {}}
files = sorted(glob.glob(os.path.join(root, "tools", level + "_exam", "*.txt")))
if check_only:
    files = [f for f in files if os.path.basename(f) == check_only]
    if not files:
        sys.exit("khong co file " + check_only)
for path in files:
    name = os.path.basename(path)
    exam, kind, passage, block = None, None, None, None

    def close_block():
        global block
        if block is not None:
            exam["m"][kind]["q"].append(listen(kind, block[1], block[0]))
        block = None

    with open(path, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            where = "%s:%d" % (name, n)
            if line in ("@exam", "@raid"):
                if exam:
                    errors.append("%s: moi file mot de" % where)
                exam = {"m": {}, "raid": line == "@raid"}
                continue
            if not exam:
                errors.append("%s: thieu @exam hoac @raid" % where)
                continue
            m = re.match(r"@m\s+(\w+)$", line)
            if m:
                close_block()
                kind, passage = m.group(1), None
                if kind not in KIND or kind in exam["m"]:
                    errors.append("%s: dang la hoac lap: %s" % (where, kind))
                    kind = None
                    continue
                exam["m"][kind] = {"q": [], "p": []}
                continue
            if line == "@text":
                if kind not in READING:
                    errors.append("%s: @text chi dung cho bai doc" % where)
                    continue
                passage = {"p": [], "tr": 0}
                exam["m"][kind]["p"].append(passage)
                continue
            if line == "@l":
                close_block()
                if kind not in LISTEN:
                    errors.append("%s: @l chi dung cho bai nghe" % where)
                    continue
                block = (where, [])
                continue
            m = re.match(r"(\w+):\s*(.*)$", line)
            if not m:
                errors.append("%s: dong khong hop le" % where)
                continue
            k, v = m.group(1), m.group(2)
            if block is not None:
                block[1].append((k, v, where))
            elif k in ("fort", "gen", "taunt") and not kind:
                exam[k] = vi_en(v, where, k)
            elif k == "p" and passage is not None:
                check_ja(v, where)
                passage["p"].append(v)
            elif k == "title" and passage is not None:
                check_ja(v, where)
                passage["title"] = v
            elif k == "tr" and passage is not None:
                passage["tr"] = vi_en(v, where, k)
            elif k == "q" and kind and kind not in LISTEN:
                if kind in READING and passage is None:
                    errors.append("%s: cau doc hieu can @text truoc" % where)
                    continue
                q = question(kind, v, where, passage)
                if passage is not None:
                    q["p"] = len(exam["m"][kind]["p"]) - 1
                exam["m"][kind]["q"].append(q)
            else:
                errors.append("%s: khoa la: %s" % (where, k))
        close_block()
    for kind in READING:
        for i, p in enumerate(exam["m"].get(kind, {"p": []})["p"] if exam else []):
            if not p["p"] or not p["tr"]:
                errors.append("%s: %s doan %d thieu p: hoac tr:" % (name, kind, i + 1))
            unique("".join(p["p"]), "%s %s doan %d" % (name, kind, i + 1))
    finish(exam, name)

if errors:
    sys.stdout.buffer.write(("\n".join(errors) + "\n").encode("utf-8"))
    sys.exit(1)
if check_only:
    print("OK: %s hop le" % check_only)
    sys.exit(0)

intro = {k: [[VOICE["n"][0], VOICE["n"][1], VOICE["n"][2], t]] for k, t in INTRO.items()}


def audio_id(plan):
    return hashlib.sha1(json.dumps(plan, ensure_ascii=False).encode("utf-8")).hexdigest()[:10]


plans = {audio_id(p): p for p in intro.values()}
for ex in exams + [raid]:
    for kind in LISTEN:
        for q in ex["m"].get(kind, {"q": []})["q"]:
            q["au"] = audio_id(q["tts"])
            plans[q["au"]] = q.pop("tts")

audio_dir = os.path.join(root, "audio", "exam")
if make_audio:
    import edge_tts, imageio_ffmpeg, miniaudio
    import numpy as np

    SR = 24000
    cache_dir = os.path.join(root, "tools", ".cache", "exam")
    for d in (audio_dir, cache_dir):
        os.makedirs(d, exist_ok=True)

    def clip_path(job):
        return os.path.join(cache_dir, hashlib.sha1("|".join(job).encode("utf-8")).hexdigest()[:20] + ".mp3")

    async def synth(job, sem):
        path = clip_path(job)
        if os.path.exists(path):
            return
        voice, rate, pitch, text = job
        async with sem:
            for attempt in range(6):
                try:
                    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(path + ".tmp")
                    if os.path.getsize(path + ".tmp") > 0:
                        os.replace(path + ".tmp", path)
                        return
                except Exception:
                    pass
                await asyncio.sleep(2 + attempt * 3)
        raise RuntimeError("TTS loi: %s" % text)

    def load_clip(job):
        with open(clip_path(job), "rb") as f:
            snd = miniaudio.decode(f.read(), output_format=miniaudio.SampleFormat.SIGNED16, nchannels=1, sample_rate=SR)
        x = np.frombuffer(snd.samples, dtype=np.int16).astype(np.float32) / 32768
        win = SR // 100
        n = len(x) // win
        rms = np.sqrt((x[:n * win].reshape(n, win) ** 2).mean(axis=1))
        voiced = np.nonzero(rms > 10 ** (-45 / 20))[0]
        x = x[max(0, voiced[0] * win - int(0.03 * SR)):min(len(x), (voiced[-1] + 1) * win + int(0.08 * SR))]
        level_ = np.sqrt((rms[voiced] ** 2).mean())
        return x * min(10 ** (-20 / 20) / level_, 10 ** (-1 / 20) / max(np.abs(x).max(), 1e-6))

    todo = {k: p for k, p in plans.items() if not os.path.exists(os.path.join(audio_dir, k + ".mp3"))}
    jobs = {tuple(s) for p in todo.values() for s in p if isinstance(s, list)}
    sem = asyncio.Semaphore(3)

    async def run_all():
        await asyncio.gather(*(synth(j, sem) for j in jobs))

    asyncio.run(run_all())
    for k, p in todo.items():
        parts = [load_clip(tuple(s)) if isinstance(s, list) else np.zeros(int(s * SR), dtype=np.float32) for s in p]
        pcm = (np.clip(np.concatenate(parts), -1, 1) * 32767).astype(np.int16).tobytes()
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR),
                        "-ac", "1", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "32k",
                        os.path.join(audio_dir, k + ".mp3")], input=pcm, check=True)
    print("am thanh: tao %d file" % len(todo))

missing = [k for k in plans if not os.path.exists(os.path.join(audio_dir, k + ".mp3"))]
stale = [f for f in glob.glob(os.path.join(audio_dir, "*.mp3")) if os.path.basename(f)[:-4] not in plans]
out = {
    "level": level.upper(), "time": TIME,
    "kinds": [[k, sec, n] for k, sec, n, _ in MONDAI],
    "intro": {k: audio_id(p) for k, p in intro.items()},
    "exams": exams,
    "raid": raid,
}
with open(os.path.join(root, "data", "exam-" + level + ".js"), "w", encoding="utf-8") as f:
    f.write("window.EXAM_DATA = window.EXAM_DATA || {};\n")
    f.write("window.EXAM_DATA.%s = " % level)
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("OK: %d de, %d cau; kho Dot kich %d cau" % (len(exams), sum(len(m["q"]) for e in exams for m in e["m"].values()),
                                                 sum(len(m["q"]) for m in raid["m"].values())))
if missing:
    print("Thieu %d file am thanh: chay lai voi --audio" % len(missing))
if stale:
    print("%d file am thanh khong con dung trong audio/exam" % len(stale))
