"""stages.py <foe> <clip> <bone> [u]: which step of the game's player turns or moves a bone away from what was keyed. Prints the bone's angle and shift before every step of a frame, at the moment u (0 to 1) of the clip.
It writes print lines into scripts/motion_player.gd for the run and puts the file back (do not start it in the second a film starts)."""
import os, re, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); os.chdir(ROOT)
foe, clip, bone = sys.argv[1:4]; u = float(sys.argv[4]) if len(sys.argv) > 4 else 0.55
P = "scripts/motion_player.gd"; was = open(P).read()
try:
    out = []; on = False
    for l in was.split("\n"):
        if l.startswith("func "):
            on = l.startswith("func apply(") or l.startswith("func _apply(") or "_put_hands(rig, pose)\n" in was[was.index(l):was.index(l) + was[was.index(l) + 5:].find("\nfunc ") + 5]
        m = re.match(r"^(\t+)(_[a-z_]+)\(rig.*\)(\s*#.*)?$", l)
        if on and m:
            out.append(f'{m[1]}if not act.is_empty() and act.name == "{clip}" and absf(float(act.t) / float(act.clip.dur) - {u}) < 0.012: print("STAGE before {m[2]}  ", snappedf(rig.angles.get("{bone}", 0.0), 0.1), "  ", rig.shifts.get("{bone}", Vector2.ZERO))')
        out.append(l)
    open(P, "w").write("\n".join(out))
    r = subprocess.run(["godot", "--headless", "--path", ".", "--script", "res://tests/blow_check.gd", "--", foe], capture_output=True, text=True).stdout
finally:
    open(P, "w").write(was)
seen = []
for l in r.split("\n"):
    if l.startswith("STAGE"):
        k = l.split()[2]
        if k in seen: break
        seen.append(k); print(l[6:])
