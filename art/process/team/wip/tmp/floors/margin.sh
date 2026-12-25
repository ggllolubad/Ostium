#!/bin/bash
cp /home/claude/ostium/tests/margin_test.gd /home/claude/play/tests/; cd /home/claude/play
for i in 1 2 3; do timeout 300 /home/claude/team/r --godot /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --headless --path . --script res://tests/margin_test.gd > /home/claude/team/tmp/floors/margin.log 2>&1; grep "FAIL\|victory\|SCRIPT ERROR" /home/claude/team/tmp/floors/margin.log | cut -c1-200; done
