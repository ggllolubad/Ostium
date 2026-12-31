#!/usr/bin/env python3
"""Writes the "Web demo" export preset's exclude filter (Cole, 2026-12-06).

The browser demo is the church, the crypt tutorial and one Hunt in the first world (the Drowned Kingdom, after the
Drowned King). Everything the demo cannot reach is left out of the web build so it loads quickly in an itch.io page:
every other world's combat rooms, foes' rigs, music and ambience, the other two Drowned rulers, and the abbey's
buildings other than the church. Everything shared (the yard, heroes, keepers, folk, cards, interface, effects) stays.

The game never loads another world's files in demo mode (its doors stay shut, scripts/demo.gd), and the places that
could (the bestiary, the audio director) check ResourceLoader.exists first.

Run from the repository root after adding worlds or foes:  python3 tools/web_demo_filter.py
It rewrites exclude_filter in the preset named "Web demo" in export_presets.cfg and prints the size it leaves out.

itch.io takes files up to 200 MB in a browser game, and the painted art stored losslessly does not fit. Only in a
throwaway checkout (the playtest workflow's), `--web-assets` also packs the paintings (cards, abbey, combat rooms)
as smaller lossy WebP and the sound effects as QOA in their .import files; reimport before exporting. Never commit
that change: the desktop builds keep the full-quality files.
"""
import json
import os
import re
import sys

KEEP_WORLDS = {"drowned", "crypt"}
KEEP_RULER = "drowned_king"      # scripts/demo.gd RULER: the demo's one Hunt
SHOPKEEPERS = ("godric", "wenna", "ide", "lucan", "hild", "hosteller", "fenn")
OTHERS = {"alchemist", "oracle", "hexweaver", "vessel", "billman", "pursuivant"}
KEEP_BUILDING = "church"         # scripts/demo.gd BUILDING: the only building of the abbey the demo opens
# the last two in every build: the old painted rooms and the old cut-out figures, all replaced by the Living Ink art
# (2026-12-22: 296 MB nothing could show any more; the files stay in the repository)
BASE = "tests/*, tools/*, balance/*, art/*, docs/*, build/*, assets/art/rooms/*.png, assets/art/rigs/*"


def calling_of(rig):
    return (rig[5:] if rig.startswith("rest_") else rig).split("__")[0]


def size_of(path):
    if os.path.isfile(path):
        return os.path.getsize(path)
    total = 0
    for root, _, files in os.walk(path):
        for f in files:
            total += os.path.getsize(os.path.join(root, f))
    return total


def main():
    worlds = json.load(open("data/worlds.json"))
    enemies = json.load(open("data/enemies.json"))
    gone_worlds = sorted(k for k in worlds if k not in KEEP_WORLDS)
    gone_foes = sorted(k for k, e in enemies.items() if e.get("world") not in KEEP_WORLDS
                       or (e.get("tier") == "boss" and e.get("world") == "drowned" and k != KEEP_RULER))

    pats = ["assets/art/coop/*"]      # no co-op in the browser
    # combat rooms: the drowned rooms have bare names (stair, nave ...), every other world's start with its key
    rooms = "assets/art/rooms"
    for w in gone_worlds:
        if any(f.startswith(w + "_") for f in os.listdir(rooms)):
            pats.append(f"{rooms}/{w}_*")
    # foes' rigs (Living Ink and the old sepia drawings), alternates included (<key>__alt)
    for sub in ("assets/art/rigs_li", "assets/art/rigs"):
        if not os.path.isdir(sub):
            continue
        for d in sorted(os.listdir(sub)):
            if d.split("__")[0] in gone_foes:
                pats.append(f"{sub}/{d}/*")
    # music and ambience: per-world folders under each kind (combat/drowned, camp/barrow ...), one folder per ruler,
    # and the per-room ambience (amb/room/<room>) named like the rooms above
    def gone(name, kind):
        return (name in gone_worlds or any(name.startswith(w + "_") for w in gone_worlds)
                or (kind == "ruler" and name in gone_foes))
    for top in ("assets/audio/mus", "assets/audio/amb"):
        for d in sorted(os.listdir(top)):
            p = os.path.join(top, d)
            if not os.path.isdir(p):
                continue
            if gone(d, ""):
                pats.append(f"{top}/{d}/*")
                continue
            for sub in sorted(os.listdir(p)):
                if os.path.isdir(os.path.join(p, sub)) and gone(sub, d):
                    pats.append(f"{top}/{d}/{sub}/*")

    # the abbey's older lit interiors (hub/int; every room now has its painted still), and the stills, music and
    # ambience of every building but the church: the demo's yard opens only the church
    pats.append("assets/art/hub/int/*")
    for top in ("assets/art/hub/rooms", "assets/art/hub/tables", "assets/audio/mus/abbey", "assets/audio/amb/abbey"):
        for d in sorted(os.listdir(top)):
            if os.path.isdir(os.path.join(top, d)) and d not in (KEEP_BUILDING, KEEP_BUILDING + "_table"):   # the church with its stone table is the one shown (run_ui.gd CHURCH_T)
                pats.append(f"{top}/{d}/*")

    # the big art pass (2026-12-25): every other world's map, camp, floor after a fight, events and trophies; the demo has one ruler
    for w in gone_worlds:
        for q in (f"assets/art/map/worlds/{w}*", f"assets/art/map/worlds/back_{w}*", f"assets/art/map/land/{w}*", f"assets/art/camp/{w}_*",
                  f"assets/art/spoils/{w}_*", f"assets/art/hub/tables/church/near_{w}*", f"assets/art/hub/vistas/{w}_*", f"data/rooms/{w}_*"):
            if any(f.startswith(os.path.basename(q)[:-1]) for f in os.listdir(os.path.dirname(q))):
                pats.append(q)
    for e in json.load(open("data/run.json"))["events"]:
        if e.get("world") in gone_worlds:
            pats.append(f"assets/art/events/{e['id']}.*")
            if os.path.isdir(f"assets/art/events/places/{e['id']}"):   # the event as a place (scripts/event_place.gd)
                pats.append(f"assets/art/events/places/{e['id']}/*")
    for k in gone_foes:
        for d, q in (("assets/art/hub/tables/church/turn", k), ("assets/art/spoils/things", "rx_" + k)):
            if os.path.exists(f"{d}/{q}.webp"):
                pats.append(f"{d}/{q}.*")
                if os.path.exists(f"{d}/{q}_s.webp"):
                    pats.append(f"{d}/{q}_s.*")

    pats.append("assets/art/ui/panels/*.webp")   # the shops' painted sheets (scripts/shop_panel.gd): the shops are shut
    # the shops are shut, so their keepers' figures for the inside of a room are never seen (the small ones in the yard stay)
    for k in SHOPKEEPERS:
        pats += [f"assets/art/rigs_li/{d}/*" for d in sorted(os.listdir("assets/art/rigs_li")) if d.startswith(f"ky_{k}_")]
    # a company in the demo is always the starting three (the Chapter House is shut, the playtest switch is off): the other callings
    # keep the one whole picture that says who was earned, not the pieces they move with
    for d in sorted(os.listdir("assets/art/rigs_li")):
        if calling_of(d) in OTHERS:
            pats += [f"assets/art/rigs_li/{d}/{n}*" for n in range(10) if any(f.startswith(str(n)) for f in os.listdir(f"assets/art/rigs_li/{d}"))]

    left_out = 0
    for p in pats:
        base = p[:-2] if p.endswith("/*") else None
        if base:
            left_out += size_of(base)
        else:
            d, pre = os.path.split(p[:-1])
            left_out += sum(size_of(os.path.join(d, f)) for f in os.listdir(d) if f.startswith(pre))

    cfg = open("export_presets.cfg").read()
    m = re.search(r'(\[preset\.\d+\]\n\nname="Web demo"\n(?:.*\n)*?exclude_filter=")([^"]*)(")', cfg)
    if not m:
        sys.exit('No preset named "Web demo" in export_presets.cfg')
    cfg = cfg[: m.start(2)] + ", ".join([BASE] + pats) + cfg[m.end(2):]
    open("export_presets.cfg", "w").write(cfg)
    print(f"{len(pats)} patterns, {left_out / 1e6:.0f} MB of source files left out of the web demo")


# throwaway checkouts only (see the docstring): the paintings and sound effects packed smaller for the browser
WEB_TEXTURES = {"assets/art/cards": 0.7, "assets/art/hub/tables": 0.62, "assets/art/hub": 0.8, "assets/art/rooms": 0.85,
                # since the 4K pass (2026-12-25) the rest is stored without loss too, and is most of the pack
                "assets/art/spoils": 0.7, "assets/art/icons": 0.72, "assets/art/map": 0.75, "assets/art/camp": 0.7, "assets/art/merchant": 0.62,
                "assets/art/ui": 0.8, "assets/art/events": 0.72, "assets/art/rigs_li": 0.72}
KEEP_EXACT = ("mask", "depth", "occ", "norm")   # pictures that are read as numbers: never packed with loss
# no size limit on the abbey: the church still and the yard panorama are placed by their pixel sizes (door shadows, the
# view). The combat rooms are stored for 4K (tools/art/rooms_render.py): the browser gets them at the size it had before,
# and the figures, drawn at the size their data gives, may shrink the same way.
WEB_LIMIT = {"assets/art/rooms": 2960, "assets/art/events/places": 1920, "assets/art/cards": 420}   # cards: stored 840 wide for 4K since 2026-12-23
FAR_CARD = (260, 0.6)   # a card of a calling nobody in the demo plays: seen only small, on the sheet of cards a descent unsealed


def web_assets():
    n_tex = n_wav = 0
    cards = json.load(open("data/cards.json"))
    far = {str(c.get("art", k)) for k, c in cards.items() if c.get("cls") in OTHERS} - {str(c.get("art", k)) for k, c in cards.items() if c.get("cls") not in OTHERS}
    for root, _, files in os.walk("assets"):
        for f in files:
            if not f.endswith(".import"):
                continue
            p = os.path.join(root, f)
            t = open(p).read()
            old = t
            if 'importer="texture"' in t:
                if any(w in f for w in KEEP_EXACT):
                    continue
                top = next((d for d in WEB_TEXTURES if root == d or root.startswith(d + "/")), None)
                if top is None:
                    continue
                t = re.sub(r"compress/mode=[01]\b", "compress/mode=1", t)
                t = re.sub(r"compress/lossy_quality=[0-9.]+", f"compress/lossy_quality={WEB_TEXTURES[top]}", t)
                lim = next((v for d, v in WEB_LIMIT.items() if root == d or root.startswith(d + "/")), 0)
                if lim:
                    t = re.sub(r"process/size_limit=\d+", f"process/size_limit={lim}", t)
                if top == "assets/art/cards" and (f.split(".")[0] in far or f.split(".")[0].rsplit("_", 1)[0] in far):
                    t = re.sub(r"process/size_limit=\d+", f"process/size_limit={FAR_CARD[0]}", t)
                    t = re.sub(r"compress/lossy_quality=[0-9.]+", f"compress/lossy_quality={FAR_CARD[1]}", t)
                n_tex += t != old
            elif 'importer="wav"' in t:
                t = re.sub(r"compress/mode=\d", "compress/mode=2", t)   # QOA: about a fifth of the size
                n_wav += t != old
            if t == old:
                continue
            for dest in re.findall(r'"res://(\.godot/imported/[^"]+)"', t):
                for q in (dest, dest.rsplit(".", 1)[0] + ".md5"):
                    if os.path.exists(q):
                        os.remove(q)   # so the next --import redoes it
            open(p, "w").write(t)
    print(f"web demo: {n_tex} textures and {n_wav} sounds repacked smaller; reimport before exporting")


if __name__ == "__main__":
    main()
    if "--web-assets" in sys.argv:
        web_assets()
