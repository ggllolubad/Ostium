cd /home/claude/ostium/art/abbey_mock/ink3; for w in "$@"; do /home/claude/team/r python3 shrine.py dust $w 2>&1 | grep -E "pieces|Error"; done
