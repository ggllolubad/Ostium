"""A round of foe voices for the Listening Room: one row a foe, two versions, each played through (strikes twice, is hurt, dies).
python3 round.py ROUND FOES_OUT LISTEN_DIR   (from the repository root)
Cole, 2026-12-31: Claude chooses the sounds, he gets two versions of each and flags what is wrong; a row he leaves alone takes version 1."""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import dsp, measure  # noqa: E402
RID, fo, W = sys.argv[1:4]
ROUNDS = json.load(open(os.path.join(HERE, "rounds.json")))   # round: audio file, title, lead, foes
VER = json.load(open(os.path.join(HERE, "versions.json")))
R0 = ROUNDS[RID]
OUT = "audio/%s.flac" % R0["file"]
SAID = ("One row a foe, two versions. Each version plays the foe through: it strikes twice, is hurt, then dies. Keep the version you like better, or both. "
        "If you leave a row alone, version 1 goes in. If neither fits, press Neither is right.")
M = {(m["foe"], m["sound"], m["take"]): m for m in json.load(open(os.path.join(fo, "meta.json")))}
N = {m["foe"]: m for m in M.values()}
parts, n, ev, nm = [], 0, [], {}
for h in R0["foes"].split():
    vs = []
    for i, (at, hu, de) in enumerate(VER.get(h, [["AB", "A", "A"], ["CD", "B", "B"]])):
        T = [M[h, "attack", x] for x in at] + [M[h, "hurt", x] for x in hu] + [M[h, "death", x] for x in de]
        X = []
        for m in T:
            X += [dsp.load(os.path.join(fo, m["path"])), np.zeros((2, 16800))]
        x = np.concatenate(X[:-1], 1); q = measure.metrics(x)
        vs.append(dict(name="Version %d" % (i + 1), text=(N[h].get("say") or ["", ""])[i] or "%s, %s" % (T[0]["text"], T[-1]["text"][0].lower() + T[-1]["text"][1:]), file=OUT + "#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000),
                       dur=round(x.shape[1] / 48000, 3), lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0))
        parts += [x, np.zeros((2, 4800))]; n += x.shape[1] + 4800
    k = "foe." + h; nm[k] = N[h]["name"]
    ev.append(dict(id=k, desc="%s (%s)" % (nm[k], N[h]["who"]), bus="SFX", context="combat", pitch=[1, 1], vol_jitter_db=0, variants=vs, part=k, note="Strikes twice, is hurt, dies."))
# a picture of each foe beside its name (Cole, 2026-12-31): the game's own drawing, shrunk, all of a round in one sheet
from PIL import Image  # noqa: E402
CW, CH, COLS = 200, 170, 8
os.makedirs(os.path.join(W, "img"), exist_ok=True)
sheet = Image.new("RGB", (CW * COLS, CH * -(-len(ev) // COLS)), (112, 100, 82))
for i, h in enumerate(R0["foes"].split()):
    im = Image.open("assets/art/rigs_li/%s/full.webp" % h).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 * (a > 40)).getbbox())
    im.thumbnail((CW - 12, CH - 10), Image.LANCZOS)
    x, y = i % COLS * CW, i // COLS * CH
    sheet.paste(im, (x + (CW - im.width) // 2, y + CH - 5 - im.height), im)
    ev[i]["pic"] = [i % COLS, i // COLS]
sheet.save(os.path.join(W, "img", "foes%s.jpg" % RID), quality=84)
PIC = dict(file="img/foes%s.jpg" % RID, cols=COLS, rows=sheet.height // CH, ratio="%d/%d" % (CW, CH))
R = [r for r in json.load(open(os.path.join(W, "rounds.json"))) if r["id"] != RID]
first = os.environ.get("OPEN", RID)   # which round the page opens on
R.append(dict(id=RID, title=R0["title"], date="2026-12-31", events=ev, quick=True, pics=PIC, names=nm, brief=R0["lead"] + " " + SAID))
for r in R:
    r.pop("open", None)
    if r["id"] == first:
        r["open"] = True
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, OUT), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(ev), "foes", round(n / 48000 / 60, 1), "minutes", round(os.path.getsize(os.path.join(W, OUT)) / 1e6, 1), "MB")
