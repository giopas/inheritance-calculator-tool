#!/usr/bin/env python3
"""Makes the presentation video from script.toml and pictures/. See "The video" in DEVELOPMENT.md.

    npm run video                            # everything: build, pictures, check, video
    python3 video/make_video.py --check      # do the words match the version? makes nothing
    python3 video/make_video.py --stills     # all the scenes on one sheet, and as a PDF
    python3 video/make_video.py --only 5     # one scene, for a quick look
    python3 video/make_video.py --anyway     # a draft, even if the check fails
    python3 video/make_video.py --poster     # the picture in the README, which has no version on it

Based on the video tools of Song Notation Tool, Barline and QLC+ Swiss Knife. The voice is
Microsoft's, through edge-tts: it receives the text of script.toml, and nothing else.
The music is made here, so there is nothing to license.
Needs Pillow, edge-tts and ffmpeg. None of this is part of the app.
"""
import argparse, array, asyncio, hashlib, json, math, os, pathlib, re, shutil, subprocess, sys, time, tomllib, wave
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = pathlib.Path(__file__).resolve().parent
PICS, OUT, CACHE = HERE / "pictures", HERE / "output", HERE / "output/.voice"
ICON, FONTS = HERE.parent / "src/icons/icon-512.png", HERE.parent / "src/fonts"
W, H, FPS, RATE = 1080, 1920, 30, 24000
BEAT = 60 / 76
FADE = 0.4
BG, CARD, LINE, TEXT, DIM = (23, 10, 22), (42, 20, 39), (77, 47, 72), (246, 233, 242), (191, 165, 185)
HOT, PINK = (255, 125, 92), (227, 169, 205)


def font(size, kind="text", _c={}):
    if (size, kind) not in _c:
        if kind == "title":
            f = ImageFont.truetype(str(FONTS / "young-serif.woff2"), size)
        else:
            f = ImageFont.truetype(str(FONTS / "instrument-sans.woff2"), size)
            try:
                f.set_variation_by_axes([{"text": 450, "bold": 700}[kind]] + [100] * (len(f.get_variation_axes()) - 1))
            except OSError:
                pass
        _c[size, kind] = f
    return _c[size, kind]


# ---------- does the text still match the app? ----------

def check(script):
    bad = []
    try:
        got = json.loads((PICS / "facts.json").read_text())
    except OSError:
        return ["There are no pictures yet: run take_pictures.py."], "?"
    v, app = got["version"], json.loads((HERE.parent / "package.json").read_text())["version"]
    print(f"App: version {app}. Pictures: {v}. Words last reread for: {script['reread_for']}.")
    if script["reread_for"] != app:
        bad.append(f"The words were last reread for {script['reread_for']}. Reread script.toml, then write {app} in reread_for.")
    if v != app:
        bad.append(f"The pictures show {v}. Take them again.")
    for n, sc in enumerate(script["scene"], 1):
        for c in sc["checks"]:
            if not got["facts"].get(c):
                bad.append(f"Scene {n} ({sc['title']}): the app no longer shows “{c}”, or it was not found.")
        for p in sc["pictures"]:
            if not (PICS / f"{p}.png").exists():
                bad.append(f"Scene {n}: the picture {p}.png is missing.")
    return bad, v


# ---------- voice ----------

def speak(text, script):
    """(samples, [(second, word)]). Kept in output/.voice, so an unchanged scene is not asked again."""
    import edge_tts
    said = text
    for a, b in script.get("spoken", {}).items():
        said = re.sub(rf"\b{re.escape(a)}\b", b, said)
    CACHE.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha256(f"{script['voice']}|{script['rate']}|{said}".encode()).hexdigest()[:16]
    mp3, words, wav = (CACHE / f"{key}.{e}" for e in ("mp3", "json", "wav"))
    if not (wav.exists() and words.exists()):
        async def go():
            ws, data = [], b""
            async for c in edge_tts.Communicate(said, script["voice"], rate=script["rate"], boundary="WordBoundary").stream():
                if c["type"] == "audio":
                    data += c["data"]
                else:
                    ws.append([c["offset"] / 1e7, c["duration"] / 1e7, c["text"]])
            return ws, data
        for wait in (1, 3, 6, None):                       # the service sometimes gives no answer
            try:
                ws, data = asyncio.run(go())
                if data and ws: break
            except Exception as e:
                why = e
            else:
                why = "an empty answer"
            if wait is None:
                raise RuntimeError(f"The voice did not answer ({why}). Is there a connection?")
            time.sleep(wait)
        mp3.write_bytes(data)
        words.write_text(json.dumps(ws))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-af",
                        "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150,loudnorm=I=-16:TP=-2:LRA=8",
                        "-ar", str(RATE), "-ac", "1", "-sample_fmt", "s16", str(wav)], check=True)
    ws = json.loads(words.read_text())
    with wave.open(str(wav)) as w:
        s = array.array("h", w.readframes(w.getnframes()))
    end = min(len(s), int((ws[-1][0] + ws[-1][1] + 0.35) * RATE))      # without the silence at the end
    return s[:end], ws


def captions(text, ws, start, length):
    """[(from, to, words)]: short pieces, each shown when the voice says it."""
    pieces, cur = [], []
    for w in text.split():
        cur.append(w)
        if w[-1] in ".?!:" or (w[-1] == "," and len(cur) >= 3) or len(cur) >= 7:
            if len(cur) == 1 and pieces and pieces[-1][-1][-1] not in ".?!:,": pieces[-1] += cur      # no word left alone
            else: pieces.append(cur)
            cur = []
    if cur:
        if len(cur) <= 2 and pieces: pieces[-1] += cur
        else: pieces.append(cur)
    # Where each piece starts, by its share of the letters among the words the voice reported.
    letters = lambda s: len(re.sub(r"\W", "", s))
    marks, acc = [], 0
    for t, d, w in ws:
        marks.append((acc, t)); acc += letters(w)
    total = sum(letters(w) for p in pieces for w in p)
    out, done = [], 0
    for p in pieces:
        at = done * acc / total
        t = min(marks, key=lambda m: abs(m[0] - at))[1]
        out.append([start + t, None, " ".join(p)]); done += sum(letters(w) for w in p)
    for a, b in zip(out, out[1:]): a[1] = b[0]
    out[-1][1] = start + length + 0.3
    return out


# ---------- music: slow chords and a few plucked notes, no drums ----------

def music(total):
    n = int(total * RATE)
    out = array.array("f", bytes(4 * n))
    chords = [(87.31, (261.63, 329.63, 440.0)), (130.81, (261.63, 329.63, 392.0)),
              (110.0, (261.63, 329.63, 440.0)), (98.0, (246.94, 293.66, 392.0))]
    bar = 4 * BEAT
    size = int((bar + 1.2) * RATE)
    two = 2 * math.pi
    for k, (root, notes) in enumerate(chords):
        buf = [0.0] * size
        for f, g in [(root, 0.055), (root * 2, 0.03)] + [(f, 0.016) for f in notes]:
            a, b = two * f / RATE, two * f * 1.003 / RATE
            for i in range(size):
                t = i / RATE
                env = min(1, t / 0.9) * min(1, (size / RATE - t) / 1.2)
                buf[i] += g * env * (math.sin(a * i) + math.sin(b * i))
        for j, f in enumerate((notes[0], notes[1], notes[2], notes[1] * 2, notes[2], notes[1])):
            s0 = int((j * BEAT / 2 + BEAT) * RATE)
            for i in range(min(int(1.6 * RATE), size - s0)):
                t = i / RATE
                buf[s0 + i] += 0.05 * min(1, t / 0.005) * math.exp(-3.2 * t) * (math.sin(two * f * t) + 0.3 * math.sin(2 * two * f * t))
        b = k
        while int(b * bar * RATE) < n:
            s0 = int(b * bar * RATE)
            for i in range(min(size, n - s0)):
                out[s0 + i] += buf[i]
            b += len(chords)
    for i in range(min(n, RATE)): out[i] *= i / RATE
    tail = int(3 * RATE)
    for i in range(max(0, n - tail), n): out[i] *= (n - i) / tail
    return out


def soundtrack(total, plan, path):
    n = int(total * RATE)
    voice = array.array("f", bytes(4 * n))
    for p in plan:
        s0 = int(p["voice_at"] * RATE)
        for i, v in enumerate(p["samples"]):
            if s0 + i < n: voice[s0 + i] = v / 32768
    m, env, block = music(total), 0.0, RATE // 100
    g, gains = 1.0, []
    for b in range(0, n, block):
        seg = voice[b:b + block]
        env = max(math.sqrt(sum(v * v for v in seg) / len(seg)), env * 0.985)
        g += ((1.0 - 0.6 * min(1, env / 0.04)) - g) * 0.12
        gains.append(g)
    out = [voice[i] + m[i] * gains[i // block] for i in range(n)]
    k = 0.84 / max(abs(v) for v in out)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(array.array("h", (int(v * k * 32767) for v in out)).tobytes())


# ---------- pictures ----------

ease = lambda x: 1 - (1 - max(0, min(1, x))) ** 3
smooth = lambda x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, x)))


def wrap(d, text, f, width):
    lines, cur = [], ""
    for w in text.split():
        t = f"{cur} {w}".strip()
        if cur and d.textlength(t, font=f) > width: lines.append(cur); cur = w
        else: cur = t
    return lines + [cur]


def faded(im, a):
    if a >= 0.999: return im
    im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a))); return im


def mask(w, h, r):
    m = Image.new("L", (w * 2, h * 2), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 2 - 1, h * 2 - 1], r * 2, 255)
    return m.resize((w, h), Image.LANCZOS)


class Scene:
    M = 56          # margin

    def __init__(self, sc, version, last):
        self.sc = sc
        base = Image.new("RGB", (W, H), BG)
        glow = Image.new("L", (W // 4, H // 4), 0)
        ImageDraw.Draw(glow).ellipse([-60, -110, W // 4 + 60, 170], fill=90)
        base.paste((92, 30, 84), (0, 0), glow.filter(ImageFilter.GaussianBlur(40)).resize((W, H)))
        d = ImageDraw.Draw(base); M = self.M
        icon = Image.open(ICON).convert("RGBA").resize((72, 72), Image.LANCZOS)
        base.paste(icon, (M, 58), icon)
        d.text((M + 92, 94), "Inheritance Calculator Tool", TEXT, font(34, "bold"), anchor="lm")
        y = 168
        d.text((M, y), sc["kicker"], HOT, font(27, "bold")); y += 48
        for ln in wrap(d, sc["title"], font(66, "title"), W - 2 * M):
            d.text((M, y), ln, TEXT, font(66, "title")); y += 80
        y += 18
        for ln in wrap(d, sc["sub"], font(35), W - 2 * M):
            d.text((M, y), ln, DIM, font(35)); y += 46
        top = y + 30
        self.cap_y = H - 160
        self.points, y = [], H - 262
        for text in reversed(sc["points"]):
            lines = wrap(d, text, font(34), W - 2 * M - 76)
            h = 40 + 46 * len(lines); y -= h
            c = Image.new("RGBA", (W - 2 * M, h), (0, 0, 0, 0)); cd = ImageDraw.Draw(c)
            c.paste(CARD + (255,), (0, 0), mask(W - 2 * M, h, 20))
            cd.ellipse([30, h // 2 - 7, 44, h // 2 + 7], fill=HOT)
            for i, ln in enumerate(lines): cd.text((66, 20 + 23 + 46 * i), ln, TEXT, font(34), anchor="lm")
            self.points.insert(0, (c, y)); y -= 16
        bottom = y - 14
        if last:
            d.text((W // 2, H - 36), f"Version {version} · Free and open (GNU GPL v3) · Made with AI", DIM, font(25), anchor="mm")
        self.base, self.box = base, (M, top, W - M, bottom)
        self.media = [self.card(PICS / f"{p}.png") for p in sc["pictures"]]

    def card(self, path):
        """The picture as wide as the box. A longer one scrolls, as on a phone."""
        x0, y0, x1, y1 = self.box
        w, h = x1 - x0, y1 - y0
        im = Image.open(path).convert("RGB")
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        if h < im.height <= h * 1.12:                                      # nearly fits: make it fit
            w2 = round(w * h / im.height); im = im.resize((w2, h), Image.LANCZOS)
        ch = min(h, im.height)
        return {"im": im, "h": ch, "x": x0 + (w - im.width) // 2, "y": y0 + (h - ch) // 2, "mask": mask(im.width, ch, 26)}

    def frame(self, t, dur):
        img = self.base.copy()
        n = len(self.media); share = dur / n; k = min(n - 1, int(max(0, t) / share))
        for i in ([k - 1, k] if k else [k]):
            m, lt = self.media[i], t - i * share
            a = ease(lt / 0.45) if i == k else 1 - ease((t - k * share) / 0.45)
            if a <= 0: continue
            off = round((m["im"].height - m["h"]) * smooth((lt - 0.9) / max(0.5, share - 2.0)))
            part = m["im"].crop((0, off, m["im"].width, off + m["h"]))
            img.paste(part, (m["x"], m["y"] + (int(30 * (1 - a)) if i == k else 0)), m["mask"] if a >= 0.999 else m["mask"].point(lambda v: int(v * a)))
        for i, (c, y) in enumerate(self.points):
            a = ease((t - 0.5 - 0.35 * i) / 0.45)
            if a > 0:
                c = faded(c, a); img.paste(c, (self.M, y + int(20 * (1 - a))), c)
        return img


def caption(img, text, y, _c={}):
    if text not in _c:
        f = font(42, "bold"); d = ImageDraw.Draw(img)
        lines = wrap(d, text, f, W - 180)
        w = int(max(d.textlength(l, font=f) for l in lines)) + 64; h = 54 * len(lines) + 36
        c = Image.new("RGBA", (w, h), (0, 0, 0, 0)); c.paste((8, 2, 8, 225), (0, 0), mask(w, h, 24))
        for i, l in enumerate(lines): ImageDraw.Draw(c).text((w // 2, 18 + 27 + 54 * i), l, (255, 255, 255), f, anchor="mm")
        _c[text] = c
    c = _c[text]
    img.paste(c, ((W - c.width) // 2, y - c.height // 2), c)


def bar(img, done):
    d = ImageDraw.Draw(img); n = len(done); gap = 8; w = (W - 112 - gap * (n - 1)) / n
    for i, x in enumerate(done):
        x0 = 56 + i * (w + gap)
        d.rounded_rectangle([x0, 26, x0 + w, 33], 3, LINE)
        if x > 0: d.rounded_rectangle([x0, 26, x0 + max(7, w * x), 33], 3, PINK)


def piece(job):
    """Frames `first` to `last` of the video, in a file of their own. Runs beside the others."""
    script, use, version, plan, caps, first, last, path = job
    near = [i for i, p in enumerate(plan) if p["start"] < last / FPS + 1 and p["start"] + p["dur"] > first / FPS - 1]
    scenes = {i: Scene(use[i], version, use[i] == script["scene"][-1]) for i in near}
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-threads", "2", "-preset", "medium", "-crf", "23", "-pix_fmt", "yuv420p", "-g", str(2 * FPS), str(path)],
                           stdin=subprocess.PIPE)
    for f in range(first, last):
        now = f / FPS
        k = max(i for i, p in enumerate(plan) if now >= p["start"] - 1e-9)
        p = plan[k]; lt = now - p["start"]
        img = scenes[k].frame(lt, p["dur"])
        if k and lt < FADE:
            img = Image.blend(scenes[k - 1].frame(plan[k - 1]["dur"], plan[k - 1]["dur"]), img, ease(lt / FADE))
        bar(img, [1] * k + [lt / p["dur"]] + [0] * (len(plan) - k - 1))
        c = next((c for c in caps if c[0] <= now < c[1]), None)
        if c: caption(img, c[2], scenes[k].cap_y)
        enc.stdin.write(img.tobytes())
    enc.stdin.close()
    if enc.wait(): raise RuntimeError("ffmpeg could not write a part of the video.")


def poster(path):
    img = Image.new("RGB", (1280, 720), BG)
    glow = Image.new("L", (320, 180), 0); ImageDraw.Draw(glow).ellipse([-40, -90, 360, 110], fill=110)
    img.paste((92, 30, 84), (0, 0), glow.filter(ImageFilter.GaussianBlur(35)).resize(img.size))
    icon = Image.open(ICON).convert("RGB").resize((150, 150), Image.LANCZOS); img.paste(icon, (565, 60), mask(150, 150, 34))
    d = ImageDraw.Draw(img)
    d.text((640, 272), "When someone dies, who gets what?", TEXT, font(62, "title"), anchor="mm")
    d.text((640, 340), "Inheritance Calculator Tool", DIM, font(34), anchor="mm")
    img.paste(HOT, (560, 400), mask(160, 160, 80)); d.polygon([(618, 440), (618, 520), (686, 480)], fill=BG)
    d.text((640, 622), "Watch the two-minute video", TEXT, font(36, "bold"), anchor="mm")
    img.save(path, optimize=True); print(path)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for o in ("--check", "--stills", "--anyway", "--poster"): ap.add_argument(o, action="store_true")
    ap.add_argument("--only", type=int, metavar="N")
    a = ap.parse_args()
    if a.poster: poster(HERE.parent / "screenshots/video-poster.png"); return
    script = tomllib.loads((HERE / "script.toml").read_text())
    bad, version = check(script)
    for b in bad: print("  ! " + b)
    if not bad: print("  The words match the app.")
    if a.check or (bad and not a.anyway): sys.exit(1 if bad else 0)

    all_ = script["scene"]
    use = [all_[a.only - 1]] if a.only else all_
    OUT.mkdir(exist_ok=True)
    if a.stills:
        scenes = [Scene(s, version, s is all_[-1]) for s in use]
        folder = OUT / "stills"; shutil.rmtree(folder, ignore_errors=True); folder.mkdir()
        sheet = Image.new("RGB", (4 * 550, math.ceil(len(scenes) / 4) * 970), (90, 90, 90))
        for i, s in enumerate(scenes):
            im = s.frame(1.8, 99); bar(im, [1] * (i + 1) + [0] * (len(scenes) - i - 1))
            im.save(folder / f"scene-{i + 1:02d}.png")
            sheet.paste(im.resize((540, 960), Image.LANCZOS), (i % 4 * 550 + 5, i // 4 * 970 + 5))
        sheet.save(OUT / "all-scenes.png")
        pages = [Image.open(f).convert("RGB") for f in sorted(folder.glob("*.png"))]
        pages[0].save(OUT / "Inheritance_Calculator_Tool.pdf", save_all=True, append_images=pages[1:], resolution=144)
        print(f"Pictures of the scenes: {folder}"); return

    print(f"Voice: {script['voice']}")
    t, plan, caps = 0.0, [], []
    with ThreadPoolExecutor(3) as ex:
        voices = list(ex.map(lambda s: speak(s["say"], script), use))
    for i, s in enumerate(use):
        samples, ws = voices[i]
        lead, tail = (1.4 if i == 0 else 0.7), (3.2 if i == len(use) - 1 else 0.9)
        length = len(samples) / RATE
        dur = math.ceil(max(6, lead + length + tail) / BEAT) * BEAT          # the scene changes on a beat
        plan.append({"start": t, "dur": dur, "voice_at": t + lead, "samples": samples})
        caps += captions(s["say"], ws, t + lead, length)
        t += dur
    total = t
    print(f"Sound and pictures, {total:.0f} seconds of video")
    name = OUT / (f"scene-{a.only}.mp4" if a.only else "Inheritance_Calculator_Tool.mp4")
    work = OUT / ".parts"; shutil.rmtree(work, ignore_errors=True); work.mkdir()
    snd = work / "sound.wav"
    frames = int(total * FPS)
    cuts = [round(p["start"] * FPS) for p in plan] + [frames]
    parts = [work / f"{i:02d}.mp4" for i in range(len(plan))]
    light = [{k: v for k, v in p.items() if k != "samples"} for p in plan]
    with ProcessPoolExecutor(max(2, (os.cpu_count() or 4) // 2)) as ex:       # leaves half the computer free
        jobs = [ex.submit(soundtrack, total, plan, snd)]
        jobs += [ex.submit(piece, (script, use, version, light, caps, x, y, f)) for x, y, f in zip(cuts, cuts[1:], parts)]
        for j in jobs: j.result()
    (work / "list.txt").write_text("".join(f"file '{f.name}'\n" for f in parts))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-i", str(work / "list.txt"), "-i", str(snd), "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-movflags", "+faststart", str(name)], check=True)
    shutil.rmtree(work)
    print(f"{name}  {name.stat().st_size / 1e6:.1f} MB, {total:.0f} seconds, version {version}")


if __name__ == "__main__":
    main()
