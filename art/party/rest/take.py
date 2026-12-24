#!/usr/bin/env python3
"""take.py rest_<id> ...: puts the finished picture of a figure into the work tree, whole (after `python3 art/process/render/fetch.py --wait rest_<id>`): what the branch holds of it (if anything), and laid over
that the newest hand-over with files of this figure, for a hand-over holds only what CHANGED. It looks at the files, not at the hand-over's name (that is cut short after two or three figures)."""
import json, os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")) + "/"
git = lambda *c: subprocess.run(["git", "-C", R, *c], capture_output=True, check=True).stdout
ls = lambda c, *p: [x for x in git("ls-tree", "-r", "-z", "--name-only", c, *p).decode().split("\0") if x]

subprocess.run(["git", "-C", R, "fetch", "-q", "origin", "sharp-4k:refs/art-fetch/branch"])
for k in sys.argv[1:]:
    D, J = f"assets/art/rigs_li/{k}/", f"data/rigs_li/{k}.json"
    for line in git("log", "--format=%H %s", "refs/art-fetch/hand").decode().splitlines():
        c, name = line.split(" ", 1)
        A = ls(c); F = [x for x in A if x.startswith(D) or x == J]
        if F and not name.startswith("look"):
            break
    else:
        print(k, "NO FINAL")
        continue
    gone = [q for q in git("cat-file", "blob", f"{c}:REMOVED.txt").decode().split("\n")] if "REMOVED.txt" in A else []
    os.makedirs(R + D, exist_ok=True)
    for x in os.listdir(R + D):
        if not x.endswith(".import"):
            os.remove(R + D + x)
    for x in ls("refs/art-fetch/branch", D, J):
        if x not in gone and not x.endswith(".import"):
            open(R + x, "wb").write(git("cat-file", "blob", f"refs/art-fetch/branch:{x}"))
    for x in F:
        open(R + x, "wb").write(git("cat-file", "blob", f"{c}:{x}"))
    d = json.load(open(R + J))
    miss = [l["name"] for l in d["layers"] if not os.path.exists(R + D + l["name"] + ".webp")]
    print(k, name, "px", d["px"], len(d["layers"]), "layers, ground", d["ground"], "MISSING " + str(miss) if miss else "whole")
