#!/usr/bin/env python3
"""take.py rest_<id> ...: puts the finished picture of a figure that is NOT ON THE BRANCH YET into the work tree, whole, from the newest hand-over that holds it
(after `python3 art/process/render/fetch.py --wait rest_<id>`). The team's own take.py starts from the branch's files and empties the folder of a figure the branch does not have."""
import json, os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")) + "/"
git = lambda *c: subprocess.run(["git", "-C", R, *c], capture_output=True, check=True).stdout

for k in sys.argv[1:]:
    own = (f"assets/art/rigs_li/{k}/", f"data/rigs_li/{k}.json")
    for line in git("log", "--format=%H %s", "refs/art-fetch/hand").decode().splitlines():
        c, name = line.split(" ", 1)
        F = [x for x in git("ls-tree", "-r", "-z", "--name-only", c).decode().split("\0") if x.startswith(own)]
        if own[1] in F:
            break
    else:
        print(k, "NO FINAL")
        continue
    os.makedirs(R + own[0], exist_ok=True)
    for x in os.listdir(R + own[0]):
        if not x.endswith(".import"):
            os.remove(R + own[0] + x)
    for x in F:
        open(R + x, "wb").write(git("cat-file", "blob", f"{c}:{x}"))
    d = json.load(open(R + own[1]))
    miss = [l["name"] for l in d["layers"] if not os.path.exists(R + own[0] + l["name"] + ".webp")]
    print(k, name, "px", d["px"], len(d["layers"]), "layers, ground", d["ground"], "MISSING " + str(miss) if miss else "whole")
