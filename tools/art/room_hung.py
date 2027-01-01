#!/usr/bin/env python3
"""The painting of a room with all that hangs in it put back in its place, as the game shows it at rest: a look at room_hang.py's pieces in a second, without the game.

    python3 tools/art/room_hung.py <room> out.png x0 y0 x1 y1 [scale] [names]      the painting's units (1480 x 480); names: write each thing's name beside it"""
import json, os, sys
import numpy as np, cv2
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")) + "/"; S = 3.5
room, out = sys.argv[1:3]; x0, y0, x1, y1 = [int(float(v) * S) for v in sys.argv[3:7]]; sc = float(sys.argv[7]) if len(sys.argv) > 7 else 1.; A = f"{R}assets/art/rooms/{room}_"
b = cv2.imread(A + "far.webp").astype(np.float32); m = json.load(open(f"{R}data/rooms/{room}_move.json")); sh = cv2.imread(A + "hang.webp", cv2.IMREAD_UNCHANGED).astype(np.float32); L = [e for e in m["hangs"] if not e["name"].startswith("near")]
for e in sorted(L, key=lambda e: -e["z"]):
    x, y, w, h = e["cut"]; X, Y = int(round(e["at"][0] * S)), int(round(e["at"][1] * S)); p = sh[y:y + h, x:x + w]; q = b[Y:Y + h, X:X + w]; p = p[:q.shape[0], :q.shape[1]]; a = p[..., 3:] / 255; q[:] = q * (1 - a) + p[..., :3] * a
b = np.ascontiguousarray((b + .5).clip(0, 255).astype(np.uint8))
if sys.argv[8:] == ["names"]:
    for e in L: cv2.putText(b, e["name"], (int(e["at"][0] * S), int(e["at"][1] * S) + e["cut"][3] - 12), 0, .9, (0, 255, 255), 2)
cv2.imwrite(out, cv2.resize(b[y0:y1, x0:x1], None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC))
