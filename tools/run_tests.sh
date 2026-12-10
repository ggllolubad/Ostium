#!/bin/bash
# The release gate (2026-12-10): the content checker and the headless tests. The playtest workflow runs it before it
# exports, so a failing test stops a build from reaching players. Run it from the repository root, after an import:
#   GODOT=/path/to/godot tools/run_tests.sh
# A test that loads the main scene aborts as the engine shuts down (a crash on exit, still being traced), so the gate
# reads what each test printed, never its exit code: any FAIL line or script error fails it, and so does a test that
# printed no passing line at all. sim_test, ui_play and coop_test are left out (minutes long, or two processes).
set -u
python3 tools/content/check_data.py | tee /tmp/check.txt
grep -q "^problems: none" /tmp/check.txt || { echo "::error::check_data.py found problems"; exit 1; }
fail=0
for t in abbey_test card_test gate3_test map_test shape_test paths_test unlocks_test starter_decks_test new_cards_test audit_cards_test map_back_test road_test playdata_test tenacity_test abandon_test phase_enrage_test review_fixes_test delay_test rules_small_test save_backup_test audio_test flow_test phase1_test; do
  timeout 900 "$GODOT" --headless --path . --script res://tests/$t.gd > /tmp/$t.log 2>&1 || true
  if grep -qE "FAIL |SCRIPT ERROR|Parse Error|[1-9][0-9]* (failed|failure)" /tmp/$t.log || ! grep -qE "^ok |PASS|passed|cards exercised" /tmp/$t.log; then
    echo "::error::$t failed"; grep -E "FAIL |SCRIPT ERROR|Parse Error|failed|failure" /tmp/$t.log | head -20; fail=1
  else
    echo "ok   $t"
  fi
done
exit $fail
