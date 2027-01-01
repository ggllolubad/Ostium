"""trace.py foe clip every bone ... : angle, shift, height over the floor and x of each bone, every so many pictures, as the game's own player has it (physics, feet and ground included).
When a mend changes nothing, look here before a third."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); DESK = os.environ.get("DESK", "/tmp/ostium_desk"); os.makedirs(DESK + "/p", exist_ok=True); os.chdir(ROOT)
import subprocess,sys,os
s=open('tests/blow_check.gd').read()
s=s.replace("			if not feet.is_empty() and c.get(\"plant\", false) and not c.get(\"free\", false):","""			if clip == OS.get_environment("CLIP"):
				var line := ""
				for b in OS.get_environment("ALSO").split(",", false):
					if B.has(b): line += " %s a%.0f s%.0f,%.0f h%.0f(%.0f)" % [b, rig.angles.get(b, 0.0), rig.shifts.get(b, Vector2.ZERO).x, rig.shifts.get(b, Vector2.ZERO).y, (rig.ground() * rig.ds - mp._low_of(rig, b)) / rig.ds, (rig.bone_xform(String(b), {}) * Vector2(B[b].pivot[0], B[b].pivot[1])).x]
				print("T %.3f off %.0f,%.1f sunk %.1f%s" % [u, (rig.offset.x - rig.base_offset.x) / rig.ds, (rig.offset.y - rig.base_offset.y) / rig.ds, mp._sunk, line])
			if not feet.is_empty() and c.get("plant", false) and not c.get("free", false):""",1)
open('tests/_trace.gd','w').write(s)
e=dict(os.environ,CLIP=sys.argv[2],ALSO=",".join(sys.argv[4:]))
o=subprocess.run(['godot','--headless','--path','.','--script','res://tests/_trace.gd','--',sys.argv[1]],env=e,capture_output=True,text=True).stdout
L=[l for l in o.split("\n") if l.startswith("T ")]
print("\n".join(L[::int(sys.argv[3])])); os.remove('tests/_trace.gd')
