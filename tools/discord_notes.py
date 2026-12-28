#!/usr/bin/env python3
"""Post this build's patch notes to the Discord server's #patch-notes channel.

Usage: discord_notes.py <patch_notes.json>      env: DISCORD_WEBHOOK_URL, GITHUB_SHA

Reads the newest build that tools/patch_notes.py wrote and sends it as one embed through a channel webhook.
Builds with nothing player-facing ("Behind-the-scenes fixes") are not posted, so the channel only shows real changes.
Without the DISCORD_WEBHOOK_URL secret it does nothing. A failed post never fails the build.
"""
import datetime
import json
import os
import sys
import urllib.error
import urllib.request

ITCH = "https://greylanternproductions.itch.io/ostium"
GOLD = 0xD6AD52
LIMIT = 4000  # Discord allows 4096 characters in an embed description


def nice_date(iso):
    d = datetime.datetime.strptime(iso, "%Y-%m-%dT%H:%M:%SZ")
    return "%d %s %d" % (d.day, d.strftime("%B"), d.year)


def body(build):
    out = []
    for g in build["groups"]:
        out.append("**%s**" % g["name"])
        out += ["- " + it for it in g["items"]]
        out.append("")
    if build.get("more"):
        out.append("...and %d earlier changes." % build["more"])
    text = "\n".join(out).strip()
    if len(text) > LIMIT:
        text = text[: text.rfind("\n", 0, LIMIT - 60)] + "\n\n...more on the itch page and in the game's Patch notes."
    return text


def main(path):
    url = os.environ.get("DISCORD_WEBHOOK_URL", "").strip()
    if not url:
        print("No DISCORD_WEBHOOK_URL secret: skipping Discord")
        return
    builds = json.load(open(path, encoding="utf-8")).get("builds", [])
    if not builds or builds[0].get("commit") != os.environ.get("GITHUB_SHA", builds[0].get("commit")):
        print("No notes for this commit: skipping Discord")
        return
    b = builds[0]
    if not b.get("groups"):
        print("Nothing player-facing in this build: skipping Discord")
        return
    payload = {
        "username": "Ostium Builds",
        "allowed_mentions": {"parse": []},
        "embeds": [{
            "title": "New build, %s" % nice_date(b["built"]),
            "url": ITCH,
            "color": GOLD,
            "description": body(b),
            "footer": {"text": "Update through the itch app, or download from itch.io (Windows and Mac). Build %s"
                       % b["commit"][:7]},
        }],
    }
    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), method="POST",
                                 headers={"Content-Type": "application/json", "User-Agent": "ostium-build"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            print("Posted to Discord:", r.status)
    except urllib.error.HTTPError as e:
        print("::warning::Discord post failed: %s %s" % (e.code, e.read()[:200]))
    except Exception as e:  # network trouble must not fail the build
        print("::warning::Discord post failed: %s" % e)


if __name__ == "__main__":
    main(sys.argv[1])
