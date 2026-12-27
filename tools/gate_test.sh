#!/bin/bash
# gate_test.sh <address|name>: tests/gate_test.gd as it must be run, a host and its guest together (GODOT=/path/to/godot, from the repository root)
W=${1:-address}; D=$(mktemp -d); H=$(mktemp -d); bad=0
timeout 600 "$GODOT" --headless --path . --script res://tests/gate_test.gd -- host $W $D > /tmp/gate_host.log 2>&1 &
# by name: the guest gets a home of its own, or Epic would take both copies for one computer
[ $W = name ] && export HOME=$H XDG_DATA_HOME=$H/data XDG_CONFIG_HOME=$H/config
sleep 2; timeout 600 "$GODOT" --headless --path . --script res://tests/gate_test.gd -- client $W $D > /tmp/gate_client.log 2>&1; wait
for w in host client; do
  if grep -q "^\[$w\] FAILS: 0$" /tmp/gate_$w.log && ! grep -qE "SCRIPT ERROR|Parse Error" /tmp/gate_$w.log; then echo "ok   gate_test by $W ($w)"
  else echo "::error::gate_test by $W ($w) failed"; grep -E "FAIL |says|SCRIPT ERROR|Parse Error|Epic says" /tmp/gate_$w.log | head -30; echo '... the last lines:'; tail -25 /tmp/gate_$w.log; bad=1; fi
done
exit $bad
