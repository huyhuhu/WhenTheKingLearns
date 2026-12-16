"""Tao file doc tieng Nhat cho moi cach doc trong data/*.js bang edge-tts.

Cach dung: python tools/build_audio.py [kana can tao lai ...]
Chi tao cac file con thieu (va cac kana truyen vao), roi ghi lai data/audio.js.
Cau vi du cua tu vung o audio/ex, tao lai khi cau doi, ghi data/audio-ex.js.
Cau ngu phap o audio/gr, ghi data/audio-gr.js.
"""
import asyncio, glob, json, os, re, sys

import edge_tts

VOICE = "ja-JP-NanamiNeural"
# Kana tran de bi doc thanh than tu; them dau cau de may doc nhu mot tu.
# Doi van ban o day thi tang so phien ban de trinh duyet tai lai file.
OVERRIDES = {
    "うお": ("うお。", 2),
    "てん": ("てん。", 2),
}
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_dir = os.path.join(root, "audio", "ja")
ex_dir = os.path.join(root, "audio", "ex")
ex_index = os.path.join(root, "tools", "audio_ex.json")


# Phai giong het ham norm() trong js/speech.js
def norm(text):
    text = re.sub(r"[.\-\s]", "", text)
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in text)


# Phai giong het ham spoken() trong tools/build_grammar.py
SPEAK_KANA = {"何時"}


def spoken(s):
    return re.sub(r"\{([^|}]+)\|([^}]+)\}", lambda m: m.group(2) if m.group(1) in SPEAK_KANA else m.group(1),
                  re.sub(r"[\[\]<>]", "", s))


def file_name(key):
    return "".join("%04x" % ord(c) for c in key) + ".mp3"


def load(path):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    return json.loads(text[text.index("{", text.index("=", text.index("\n"))):text.rindex("}") + 1])


def collect():
    keys = set()
    for path in glob.glob(os.path.join(root, "data", "n*.js")):
        for k in load(path)["kanji"].values():
            for r in k["on"] + k["kun"]:
                keys.add(norm(r))
            for v in k["vocab"]:
                keys.add(norm(v[1]))
    for path in glob.glob(os.path.join(root, "data", "vocab-*.js")):
        for w in load(path)["words"]:
            keys.add(norm(w[1].replace("～", "")))
    # Cach doc so dem 1-10 cua tro choi Quoc kho nam trong bang COUNTERS
    with open(os.path.join(root, "js", "vocab.js"), encoding="utf-8") as f:
        for row in re.findall(r"\[((?:'[ぁ-ん]+', ){9}'[ぁ-ん]+')\]", f.read()):
            keys.update(re.findall(r"[ぁ-ん]+", row))
    keys.discard("")
    return sorted(keys)


# Tu dang hoc doc bang kana de may khong doc nham chu Han nhieu cach doc (一日, 二十日...)
def speech_text(word, ex):
    def pick(m):
        base, ruby = m.group(1), m.group(2)
        w = word.replace("～", "")
        if not (w in base or base in w):
            return base
        # Kana dinh vao tro tu dung truoc se bi doc nham (今朝はれいど -> はれ)
        prev = m.string[m.start() - 1] if m.start() else ""
        if not "ぁ" <= prev <= "ゖ":
            return ruby
        # は/へ dau tu sau kana bi doc nhu tro tu (お はし -> おわし), nen viet katakana
        if ruby[0] in "はへ":
            return "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in ruby)
        return " " + ruby
    return re.sub(r"\{([^|}]+)\|([^}]+)\}", pick, ex)


def collect_ex():
    items = {}
    for path in glob.glob(os.path.join(root, "data", "vocab-*.js")):
        for w in load(path)["words"]:
            items[w[0] + "|" + w[1]] = speech_text(w[0], w[6])
    return items


async def make(key, sem, failed, force, path=None, text=None):
    path = path or os.path.join(out_dir, file_name(key))
    if not force and os.path.exists(path) and os.path.getsize(path) > 0:
        return
    text = text or OVERRIDES.get(key, (key, 1))[0]
    async with sem:
        for attempt in range(3):
            try:
                await edge_tts.Communicate(text, VOICE).save(path)
                if os.path.getsize(path) > 0:
                    return
            except Exception:
                await asyncio.sleep(1 + attempt)
        if os.path.exists(path):
            os.remove(path)
        failed.append(key)


async def main():
    os.makedirs(out_dir, exist_ok=True)
    keys = collect()
    failed = []
    sem = asyncio.Semaphore(6)
    force = set(sys.argv[1:])
    await asyncio.gather(*(make(k, sem, failed, k in force) for k in keys))
    done = [k for k in keys if os.path.exists(os.path.join(out_dir, file_name(k)))]
    with open(os.path.join(root, "data", "audio.js"), "w", encoding="utf-8") as f:
        f.write("window.AUDIO_SET = ")
        json.dump({k: OVERRIDES.get(k, (k, 1))[1] for k in done}, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print("%d/%d file, %d loi" % (len(done), len(keys), len(failed)))

    os.makedirs(ex_dir, exist_ok=True)
    old = {}
    if os.path.exists(ex_index):
        with open(ex_index, encoding="utf-8") as f:
            old = json.load(f)
    items = collect_ex()
    jobs = []
    for key, text in items.items():
        stale = key in old and old[key][0] != text
        jobs.append(make(key, sem, failed, stale, os.path.join(ex_dir, file_name(key)), text))
    await asyncio.gather(*jobs)
    index = {}
    for key, text in items.items():
        if os.path.exists(os.path.join(ex_dir, file_name(key))):
            prev = old.get(key)
            index[key] = [text, prev[1] + (prev[0] != text) if prev else 1]
    with open(ex_index, "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, indent=0, sort_keys=True)
    with open(os.path.join(root, "data", "audio-ex.js"), "w", encoding="utf-8") as f:
        f.write("window.AUDIO_EX = ")
        json.dump({k: v[1] for k, v in index.items()}, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print("cau vi du: %d/%d file" % (len(index), len(items)))

    # Cau ngu phap: ten file la ma bam cua cau nen doi cau thi tu ra file moi
    gr_dir = os.path.join(root, "audio", "gr")
    os.makedirs(gr_dir, exist_ok=True)
    gr = {}
    for path in glob.glob(os.path.join(root, "data", "grammar-*.js")):
        for st in load(path)["s"]:
            gr[st[8]] = spoken(st[0])
    await asyncio.gather(*(make(k, sem, failed, False, os.path.join(gr_dir, k + ".mp3"), t) for k, t in gr.items()))
    have = sorted(k for k in gr if os.path.exists(os.path.join(gr_dir, k + ".mp3")))
    with open(os.path.join(root, "data", "audio-gr.js"), "w", encoding="utf-8") as f:
        f.write("window.AUDIO_GR = ")
        json.dump({k: 1 for k in have}, f, separators=(",", ":"))
        f.write(";\n")
    print("cau ngu phap: %d/%d file" % (len(have), len(gr)))

    # Cau dien cua tro Phan bien: ten file la ma bam build_vocab.py ghi trong du lieu
    cf_dir = os.path.join(root, "audio", "cf")
    os.makedirs(cf_dir, exist_ok=True)
    cf = {}
    for path in glob.glob(os.path.join(root, "data", "vocab-*.js")):
        for g in load(path).get("confuse", []):
            for line in g[4]:
                if line[5]:
                    cf[line[5]] = re.sub(r"\{([^|}]+)\|[^}]+\}", r"\1", line[0]).replace("＿", line[2][line[1]])
    await asyncio.gather(*(make(k, sem, failed, False, os.path.join(cf_dir, k + ".mp3"), t) for k, t in cf.items()))
    have = sorted(k for k in cf if os.path.exists(os.path.join(cf_dir, k + ".mp3")))
    with open(os.path.join(root, "data", "audio-cf.js"), "w", encoding="utf-8") as f:
        f.write("window.AUDIO_CF = ")
        json.dump({k: 1 for k in have}, f, separators=(",", ":"))
        f.write(";\n")
    print("cau dien: %d/%d file" % (len(have), len(cf)))
    if failed:
        sys.stdout.buffer.write(("\n".join(failed) + "\n").encode("utf-8"))


asyncio.run(main())
