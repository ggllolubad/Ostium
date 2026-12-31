#!/usr/bin/env python3
"""Patch notes for the rolling playtest build (2026-12-03).

Run by .github/workflows/playtest-build.yml before the export. It reads the previous build's patch_notes.json from
the current "playtest-latest" release, lists the commits pushed since that build, and writes:

  patch_notes.json  (repo root) packed into the exe: the in-game Patch Notes page and the new-build check read it;
                    builds[0] is always this build, so its commit doubles as the build stamp.
  <notes.md>        the release page text: the newest builds' notes, newest first.

Each commit becomes one line under a section picked from the files it touched. Commits that touch nothing shipped
in the game (sims, docs, tools, tests) are left out. A commit can word its own line with a trailer:

    Patch-Note: Foes' Fortify now keeps Block for one action, matching the heroes'.

(repeat the trailer for several lines; "Patch-Note: none" leaves the commit out). Without one, the subject is used.

Usage: patch_notes.py <out_json> <out_md>      env: GH_TOKEN, GITHUB_REPOSITORY, GITHUB_SHA
"""
import datetime
import json
import os
import re
import sys
import urllib.error
import urllib.request

REPO = os.environ.get("GITHUB_REPOSITORY", "ggllolubad/ostium")
SHA = os.environ["GITHUB_SHA"]
TOKEN = os.environ.get("GH_TOKEN", "")
KEEP_BUILDS = 30        # builds kept in the history packed into the game
BODY_BUILDS = 12        # builds shown on the release page
MAX_COMMITS = 80        # commits looked at per build (older ones are summarised as a count)

# (section, path prefixes) in tie-break order; a commit goes where most of its shipped files are
SECTIONS = [
    ("Cards and balance", ["data/cards.json", "data/card_unlocks.json", "data/enemies.json", "data/encounters.json",
                           "data/worlds.json", "data/heroes.json", "data/run.json", "data/commissions.json",
                           "data/archetypes.json", "data/shapes.json", "data/abbey.json", "scripts/combat.gd",
                           "scripts/enemy_ai.gd"]),
    ("Story and tutorial", ["data/story.json", "data/tutorial.json", "scripts/tutor.gd"]),
    ("Sound and music", ["assets/audio/", "data/audio_events.json", "scripts/audio.gd", "scripts/sfx.gd"]),
    ("Art", ["assets/art/", "shaders/", "data/rigs", "data/hub_poses.json", "data/rooms", "data/lighting.json"]),
    ("Gameplay and interface", ["scripts/", "scenes/", "project.godot", "data/", "assets/"]),
]
NOT_SHIPPED = ("tests/", "tools/", "balance/", "art/", "docs/", "build/", ".github/")


def api(path):
    req = urllib.request.Request("https://api.github.com/repos/%s/%s" % (REPO, path),
                                 headers={"Accept": "application/vnd.github+json", "User-Agent": "ostium-notes"})
    if TOKEN:
        req.add_header("Authorization", "Bearer " + TOKEN)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def previous():
    """(commit of the build now on the release page, its notes history) or (None, [])."""
    try:
        rel = api("releases/tags/playtest-latest")
    except urllib.error.HTTPError:
        return None, []
    for a in rel.get("assets", []):
        if a["name"] == "patch_notes.json":
            req = urllib.request.Request(a["browser_download_url"], headers={"User-Agent": "ostium-notes"})
            try:
                with urllib.request.urlopen(req, timeout=30) as r:
                    d = json.load(r)
                return d["builds"][0]["commit"], d["builds"]
            except Exception as e:  # unreadable notes: start the history again from this release's commit
                print("previous patch_notes.json unreadable:", e)
    return rel.get("target_commitish"), []


def repaired(history):
    """History with any build listed in tools/patch_notes_history.json restored from it (2026-12-11).

    A build that finds no previous release starts its history again and can only guess at its own notes. That file
    holds notes rebuilt from the Actions run history; a build it lists replaces the same build in the release's
    history, and builds the release has lost are put back. Newest first, as before."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "patch_notes_history.json")
    try:
        with open(path, encoding="utf-8") as f:
            kept = json.load(f)["builds"]
    except (OSError, ValueError, KeyError):
        return history
    by_commit = {b["commit"]: b for b in kept if b.get("commit") and b.get("built")}
    out = [by_commit.pop(b.get("commit"), b) for b in history]
    out += by_commit.values()
    out.sort(key=lambda b: b.get("built", ""), reverse=True)
    return out


def section_of(files):
    counts = {}
    for f in files:
        if f.startswith(NOT_SHIPPED) or "/" not in f and f != "project.godot":
            continue
        for name, prefixes in SECTIONS:
            if any(f.startswith(p) for p in prefixes):
                counts[name] = counts.get(name, 0) + 1
                break
    if not counts:
        return None
    order = [s[0] for s in SECTIONS]
    return max(counts, key=lambda k: (counts[k], -order.index(k)))


def written(prev):
    """The notes written by hand for a big merge (tools/release_notes.json, 2026-12-25), or None.

    A merge of a long-lived branch brings more commits than anybody reads, or than this script looks at. The file names
    the build it follows ("after"); once a newer build is out it no longer matches, and the commits speak again."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "release_notes.json")
    try:
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
    except (OSError, ValueError):
        return None
    if not prev or not d.get("after") or not prev.startswith(d["after"]):
        return None
    return {g["name"]: list(g["items"]) for g in d["groups"]}


def lines_of(message):
    trailers = [m.strip() for m in re.findall(r"^Patch-Note:\s*(.+)$", message, re.M)]
    if trailers:
        return [] if any(t.lower() == "none" for t in trailers) else trailers
    subject = message.split("\n", 1)[0].strip().rstrip(".")
    return [subject] if subject and "[skip ci]" not in subject else []      # housekeeping between branches, unless it words a line of its own


def main(out_json, out_md):
    prev, history = previous()
    history = [b for b in repaired(history) if b.get("commit") != SHA]
    commits = []
    if prev and prev != SHA:
        try:
            commits = api("compare/%s...%s" % (prev, SHA)).get("commits", [])
        except urllib.error.HTTPError as e:
            print("compare failed:", e)
    elif not prev:
        commits = list(reversed(api("commits?sha=%s&per_page=20" % SHA)))
    skipped = max(0, len(commits) - MAX_COMMITS)
    commits = commits[-MAX_COMMITS:]
    groups = {}
    for c in reversed(commits):  # newest first
        if len(c.get("parents", [])) > 1:
            continue
        lines = lines_of(c["commit"]["message"])
        if not lines:
            continue
        files = [f["filename"] for f in api("commits/" + c["sha"]).get("files", [])]
        sec = section_of(files)
        if sec is None:
            continue
        for ln in lines:
            if ln not in groups.setdefault(sec, []):
                groups[sec].append(ln)
    order = [s[0] for s in SECTIONS]
    own = written(prev)
    if own:
        groups, skipped = own, 0
        order = list(own)
    build = {
        "commit": SHA,
        "built": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "groups": [{"name": n, "items": groups[n]} for n in order if n in groups],
    }
    if skipped:
        build["more"] = skipped
    if prev == SHA and history:  # a re-run of the same commit keeps its notes
        builds = history
    else:
        builds = [build] + history
    builds = builds[:KEEP_BUILDS]
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump({"builds": builds}, f, ensure_ascii=False, indent=1)
    with open(out_md, "w", encoding="utf-8") as f:
        f.write(markdown(builds[:BODY_BUILDS]))
    print(markdown(builds[:1]))


def nice_date(iso):
    d = datetime.datetime.strptime(iso, "%Y-%m-%dT%H:%M:%SZ")
    return "%d %s %d, %s UTC" % (d.day, d.strftime("%B"), d.year, d.strftime("%H:%M"))


def markdown(builds):
    out = ["Windows: download **Ostium_playtest.zip** below, unzip the whole folder and run Ostium.exe. Mac: "
           "**Ostium_mac.zip**, unzip it and open Ostium.app. Saves and settings carry over between builds.", "", "# Patch notes", ""]
    for i, b in enumerate(builds):
        out.append("## %s%s" % (nice_date(b["built"]), "  (this build)" if i == 0 else ""))
        out.append("<sub>%s</sub>" % b["commit"][:8])
        out.append("")
        if not b["groups"]:
            out.append("Behind-the-scenes fixes and tidying.")
            out.append("")
        for g in b["groups"]:
            out.append("**%s**" % g["name"])
            out += ["- " + it for it in g["items"]]
            out.append("")
        if b.get("more"):
            out.append("...and %d earlier changes." % b["more"])
            out.append("")
    return "\n".join(out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
