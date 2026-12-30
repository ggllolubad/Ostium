#!/usr/bin/env python3
"""Puts Epic Online Services into this checkout, for joining a companion by name (scripts/epic_link.gd).

The plugin (EOSG 3.1.0, about 500 MB with every platform) and the client secret are never committed: the repository is
public. A build runs this before it exports. Without it the game is whole except that co-op goes by address only.

  EOS_CLIENT_SECRET=... python3 tools/eos/install.py <folder or zip that holds the plugin>
  python3 tools/eos/install.py --remove        takes it all out again (the browser demo has no use for it)

It copies the plugin to addons/, writes the secret beside it, adds the plugin's autoloads to project.godot and tells
Godot of the extension, so that the next import knows its classes at once. addons/ is ignored by git; do not commit
the changed project.godot (--remove puts it back).
"""
import hashlib, json, os, pathlib, re, shutil, sys, tempfile, zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
NAME = "epic-online-services-godot"
ADDON = ROOT / "addons" / NAME
SECRET = ROOT / "addons" / "epic_secret.gd"
PROJECT = ROOT / "project.godot"
EXTENSIONS = ROOT / ".godot" / "extension_list.cfg"
LINE = "res://addons/%s/eosg.gdextension" % NAME
AUTOLOADS = [("EOSGRuntime", "runtime.gd")] + [(n, "heos/%s.gd" % n.lower()) for n in
    "HPlatform HAuth HAchievements HFriends HStats HLeaderboards HLobbies HP2P HSessions HPresence HStorage HMultiplayer HEcom HUI".split()]
# the libraries that go to players, as they were in the release this was built and tested against
PINS = json.loads((pathlib.Path(__file__).parent / "pins.json").read_text())


def fail(text):
    sys.exit("::error::" + text)


def without_autoloads(text):
    return re.sub(r'(?m)^\w+="\*?res://addons/%s/.*"\n' % re.escape(NAME), "", text)


def remove():
    shutil.rmtree(ADDON, ignore_errors=True)
    for f in (SECRET, EXTENSIONS):
        f.unlink(missing_ok=True)
    PROJECT.write_text(without_autoloads(PROJECT.read_text(encoding="utf-8")), encoding="utf-8", newline="\n")
    print("Epic Online Services taken out")


def install(src):
    secret = os.environ.get("EOS_CLIENT_SECRET", "").strip()
    if not secret:
        fail("EOS_CLIENT_SECRET is not set: add it under the repository's Settings > Secrets and variables > Actions")
    with tempfile.TemporaryDirectory() as tmp:
        src = pathlib.Path(src)
        for z in ([src] if src.is_file() else sorted(src.rglob("*.zip"))):
            with zipfile.ZipFile(z) as f:
                f.extractall(pathlib.Path(tmp) / z.stem)
        places = [src] if src.is_dir() else []
        found = [g.parent for p in places + [pathlib.Path(tmp)] for g in p.rglob("eosg.gdextension")
                 if all((g.parent / f).is_file() for f in PINS)]
        if not found:
            fail("no EOSG plugin with Windows and macOS libraries in %s" % src)
        for f, want in PINS.items():
            if hashlib.sha256((found[0] / f).read_bytes()).hexdigest() != want:
                fail("%s is not the file this was tested with" % f)
        shutil.rmtree(ADDON, ignore_errors=True)
        shutil.copytree(found[0], ADDON, ignore=shutil.ignore_patterns("ios", "android", "*.pdb"))
    SECRET.write_text("const CLIENT_SECRET := %s\n" % json.dumps(secret), encoding="utf-8")
    text = without_autoloads(PROJECT.read_text(encoding="utf-8"))
    lines = "".join('%s="*res://addons/%s/%s"\n' % (n, NAME, f) for n, f in AUTOLOADS)
    text, n = re.subn(r"(?m)^(\[autoload\]\n(?:\n|\w+=.*\n)*?)(?=\n\[)", lambda m: m.group(1) + lines, text, count=1)
    if n != 1:
        fail("no [autoload] section in project.godot")
    PROJECT.write_text(text, encoding="utf-8", newline="\n")
    EXTENSIONS.parent.mkdir(exist_ok=True)
    EXTENSIONS.write_text(LINE + "\n", encoding="utf-8")
    print("Epic Online Services put in place")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    remove() if sys.argv[1] == "--remove" else install(sys.argv[1])
