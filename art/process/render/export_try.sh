#!/bin/bash
# export_try.sh   the playtest build's exports (Windows, Mac, itch pack, web demo) without publishing anything: sizes against the limits, and the exported pack is started once.
# As a queue line:   cmd export_try bash art/process/render/export_try.sh      The report comes home as art/process/shots/export_try/report.txt
set +e
O=/tmp/shots/export_try; mkdir -p $O dist/web; R=$O/report.txt; G=~/godot/Godot_v4.3-stable_linux.x86_64; B=https://github.com/godotengine/godot-builds/releases/download/4.3-stable
say() { echo "[$((SECONDS/60)) min] $*" | tee -a $R; }
mkdir -p ~/godot ~/.local/share/godot/export_templates/4.3.stable
[ -x $G ] || { wget -q $B/Godot_v4.3-stable_linux.x86_64.zip -O /tmp/g.zip; unzip -q /tmp/g.zip -d ~/godot; }
wget -q $B/Godot_v4.3-stable_export_templates.tpz -O /tmp/t.tpz; unzip -q /tmp/t.tpz -d /tmp/t; mv /tmp/t/templates/* ~/.local/share/godot/export_templates/4.3.stable/; rm -rf /tmp/t /tmp/t.tpz
disk() { df -h / | tail -1 | awk '{print $4" free"}'; }
sz() { stat -c %s "$1" 2>/dev/null || echo 0; }
lim() { s=$(sz "$1"); [ "$s" -gt 0 ] && [ "$s" -lt "$3" ] && say "OK    $2: $((s/1000000)) MB (limit $(($3/1000000)))" || say "FAIL  $2: $((s/1000000)) MB (limit $(($3/1000000)))"; }
say "start, $(disk)"; $G --headless --path . --import > /tmp/i1.log 2>&1; $G --headless --path . --import > /tmp/i2.log 2>&1; say "imported, $(disk)"
if [ "$1" != web ]; then   # "web": only the browser demo
$G --headless --path . --export-release "Windows Desktop" dist/Ostium.exe > $O/win.log 2>&1; lim dist/Ostium.exe "Windows exe (GitHub release file)" 2147483648
(cd dist && zip -q -9 Ostium_playtest.zip Ostium.exe); lim dist/Ostium_playtest.zip "Windows zip" 2147483648
$G --headless --path . --export-release "macOS" dist/Ostium_mac.zip > $O/mac.log 2>&1; lim dist/Ostium_mac.zip "Mac zip" 2147483648; unzip -l dist/Ostium_mac.zip | tail -1 | tee -a $R
$G --headless --path . --export-pack "Windows Desktop" dist/Ostium.pck > $O/pck.log 2>&1; lim dist/Ostium.pck "itch pack" 4294967296; say "$(disk)"
mkdir -p /tmp/run && cp dist/Ostium.pck /tmp/run/ && (cd /tmp/run && timeout 90 $G --headless --main-pack Ostium.pck > $O/start.log 2>&1); say "exported game started, errors: $(grep -cE 'SCRIPT ERROR|ERROR: Failed|Cannot open file|No loader' $O/start.log)"
grep -hE 'SCRIPT ERROR|ERROR' $O/win.log $O/mac.log $O/start.log | sort | uniq -c | sort -rn | head -12 | tee -a $R
rm -f dist/Ostium*; fi; python3 tools/web_demo_filter.py --web-assets 2>&1 | tail -3 | tee -a $R; $G --headless --path . --import > /tmp/i3.log 2>&1
$G --headless --path . --export-release "Web demo" dist/web/index.html > $O/web.log 2>&1; lim dist/web/index.pck "web demo pack (itch file limit)" 199000000; ls -la dist/web | tee -a $R
xvfb-run -h > /dev/null 2>&1 || { sudo apt-get update -qq; sudo apt-get install -y -qq xvfb libgl1-mesa-dri libglx-mesa0 > /dev/null 2>&1; }
python3 - <<'P' | tee -a $R
# what weighs in the pack: the imported files, by the folder of their source
import struct, collections
f = open("dist/web/index.pck", "rb"); f.read(4); v = struct.unpack("<4I", f.read(16)); fl, base = struct.unpack("<IQ", f.read(12)); f.read(64); n = struct.unpack("<I", f.read(4))[0]; d = collections.Counter(); imp = {}
E = []
for _ in range(n):
    l = struct.unpack("<I", f.read(4))[0]; p = f.read(l).rstrip(b"\0").decode(); o, z = struct.unpack("<QQ", f.read(16)); f.read(20); E.append((p, z, o))
for p, z, o in E:
    if p.endswith(".import"):
        f.seek(base + o); t = f.read(z).decode(errors="ignore")
        for q in t.split('"'):
            if q.startswith("res://.godot/imported/"): imp[q[6:]] = p[:-7]
for p, z, o in E:
    q = imp.get(p.replace("res://", ""), p.replace("res://", "")).replace("res://", ""); d["/".join(q.split("/")[:4]) if q.startswith("assets/art") and q.count("/") > 3 else q.rsplit("/", 1)[0]] += z
for k, z in d.most_common(26): print("  %6.1f MB %s" % (z / 1e6, k))
P
mkdir -p /tmp/runw && cp dist/web/index.pck /tmp/runw/ && (cd /tmp/runw && timeout 60 $G --headless --main-pack index.pck > $O/start_web.log 2>&1); say "demo pack started, errors: $(grep -cE 'SCRIPT ERROR|ERROR: Failed|Cannot open file|No loader' $O/start_web.log)"
for l in $O/*.log; do tail -c 20000 $l > $l.t; mv $l.t $l; done; say done; exit 0
