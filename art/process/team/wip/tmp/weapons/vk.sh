while true; do for i in 1 2; do exec 6>/home/claude/team/slots/shot$i; flock -n 6 && break 2; done; sleep 1; done
cd /home/claude/play; G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64; O=/home/claude/team/tmp/weapons
for t in motion_test fight_load_test coop_test; do [ -f tests/$t.gd ] && { echo "== $t"; timeout 400 /home/claude/team/r --godot $G --headless --path . --script res://tests/$t.gd 2>&1 | grep -vE "ALSA|^$" | tail -4 | cut -c1-200; }; done
FRAMES=34 SHOT_SIZE=1280x800 timeout 900 /home/claude/team/r --godot xvfb-run -a -s "-screen 0 1280x800x24" $G --path . --rendering-driver vulkan --fixed-fps 60 --script res://tests/held_weapon_shot.gd -- $O/blow_vk blow w_templar_hammer thornguard foundry_floor:75 wide_swing 2>&1 | grep -E "SCRIPT|Vulkan" | head -3
echo VK
