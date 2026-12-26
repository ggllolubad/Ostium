#!/bin/bash
# The release gate (2026-12-10): the content checker and the headless tests. The playtest workflow runs it before it
# exports, so a failing test stops a build from reaching players. Run it from the repository root, after an import:
#   GODOT=/path/to/godot tools/run_tests.sh
# A test fails the gate if it prints a FAIL line or a script error, prints no passing line at all, or exits with
# anything but 0 (a crash or a timeout counts). sim_test and ui_play are left out (minutes long), and dec08_check, which drives the mouse and needs a display.
set -u
python3 tools/content/check_data.py | tee /tmp/check.txt
grep -q "^problems: none" /tmp/check.txt || { echo "::error::check_data.py found problems"; exit 1; }
fail=0
for t in abbey_test card_test gate3_test map_test map_ways_test shape_test paths_test unlocks_test starter_decks_test new_cards_test audit_cards_test map_back_test road_test playdata_test tenacity_test abandon_test phase_enrage_test review_fixes_test delay_test rules_small_test save_backup_test hand_hover_test settings_test key_walk_test tips_test events_test fight_load_test relics_test relics2_test prime_test kept_test pay_test burn_test layer2_cards_test offer_ui_test audio_test stops_test ruler_spoils_test album_test flow_test feel_test phase1_test basic_swap_test press_on_test callings_test saints_test lent_test fit_test camp_test bag_test table_view_test table_shops_test held_weapon_test new_gear_test shrine_test; do
  timeout 900 "$GODOT" --headless --path . --script res://tests/$t.gd > /tmp/$t.log 2>&1
  rc=$?
  if [ $rc -ne 0 ] || grep -qE "FAIL |SCRIPT ERROR|Parse Error|[1-9][0-9]* (failed|failure)" /tmp/$t.log || ! grep -qE "^ok |PASS|passed|cards exercised" /tmp/$t.log; then
    echo "::error::$t failed (exit code $rc)"; grep -E "FAIL |SCRIPT ERROR|Parse Error|failed|failure" /tmp/$t.log | head -20; fail=1
  else
    echo "ok   $t"
  fi
done
# two copies that play one descent together: a host and its guest (once more at the camp, once handing things over, and once at the stone table in the church)
for t in coop camp_coop bag_coop shrine_coop; do
  timeout 1200 "$GODOT" --headless --path . --script res://tests/${t}_test.gd -- host > /tmp/${t}_host.log 2>&1 &
  sleep 4; timeout 1200 "$GODOT" --headless --path . --script res://tests/${t}_test.gd -- client > /tmp/${t}_client.log 2>&1; wait
  for w in host client; do
    if grep -q "^\[$w\] FAILS: 0$" /tmp/${t}_$w.log && ! grep -qE "SCRIPT ERROR|Parse Error" /tmp/${t}_$w.log; then
      echo "ok   ${t}_test ($w)"
    else
      echo "::error::${t}_test ($w) failed"; grep -E "FAIL |SCRIPT ERROR|Parse Error" /tmp/${t}_$w.log | head -20; fail=1
    fi
  done
done
# who is let in at the gate and who is turned away (by address; the way by name needs Epic's servers: .github/workflows/link-check.yml)
bash tools/gate_test.sh address || fail=1
exit $fail
