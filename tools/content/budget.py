"""Card budget points (docs/design/GATE3_SPEC.md, GATE3_VOCAB.md section 6).

A guide, not a judge: it prices plain effects from the table, counts a conditional effect at 70%, and prices a scaled
effect at a typical value of its quantity. Legendaries, Rites, curses and afflictions are not budgeted."""
PTS = {"dmg": 1, "block": 0.85, "self_block": 0.85, "block_target": 0.85, "armor": 6, "ward": 1.5, "heal": 1.2,
       "prime": 0.9, "draw": 4, "energy": 6, "push": 2, "pull": 2, "advance": 1, "retreat": 1, "execute": 0.4,
       "omen": 1.5, "grit": 4, "cleanse": 1, "react": 2.5, "brew": 5, "refill": 4, "improve": 3, "unbind": 1.2,
       "guard": 4, "guard_weakest": 4, "delay": 7, "turn": 5, "steal_block": 3, "bash_stun": 5, "attune": 0.5,
       "attune_to": 1, "apply_missing": 3, "dmg_per_element": 3, "spread": 3, "convert": 2, "double": 4, "transfer": 3,
       "to_front": 2, "swap": 1, "add": 3, "stress_take": 0.5, "cap": 1,
       "bank": 3, "keep_held": 3,
       # the Pursuivant and the Billman (2026-12-17, design doc audit): a Span is the 1-vigour Windlass kit at the kit
       # rate (a Shot spends one, see report); Pierce 0.75 a point (a foe stands behind the target in most fights);
       # Confess about 4, like Vulnerable for one course; stripped Ward about 1 a point and stripped Block 0.8 a point
       # when present; broken Armor 3 a point
       "span": 4.2, "pierce": 0.75, "confess": 4, "stress_take_one": 0.5, "copy_courses": 3}   # Bank only keeps vigour that was left unspent, so a banked point is worth about half a vigour
# What a self-made curse costs its owner each time it is drawn, in points (the exhaust update, 2026-12-11): 2 HP; being
# Vulnerable for a round; 2 HP and 2 Toxin on yourself (Toxin alone only cuts healing and Armor, so it cost an Alchemist
# almost nothing: 2026-12-11 audit); a dead card in hand; 1 vigour, once (Lost Hour burns when drawn, so it is
# priced a little under a vigour for the fights that end before it comes round); a random discard.
SELF_CURSE = {"weld_burn": 2.5, "blood_debt_token": 2.5, "overreach": 3.0, "bad_batch": 3.5, "blotted_page": 2.0, "lost_hour": 5.0,
              "cracked_seal": 2.5, "pv_fouled_bolt": 2.5, "bm_cracked_haft": 2.5}
STATUS = {"bleed": 1.6, "mark": 2, "vulnerable": 4, "stun": 9, "might": 5, "thorns": 1.3, "taunt": 3, "dodge": 3,
          "regen": 1.5, "hex": 1.2, "doom": 1.4, "focus": 1, "momentum": 1.5, "riposte": 1.2, "fortify": 2, "anchor": 1,
          "tenacity": 2,
          "telltale": 4,   # every hero hit on the foe this round adds 1 Bleed: about three hits
          "thrift": 5,
          "shot_dmg": 0.9, "shot_pierce": 0.75, "empower": 0.9, "notch": 0.8, "exposed": 1.5, "stake": 2, "unfallen": 6,
          "lined": 4, "shot_cheap": 5}   # one Thrift is one vigour off a later card: about a vigour, a little less as it can go unused
TYPICAL = {"momentum": 3, "consumed": 4, "missing_hp": 14, "scars": 12, "hp_pct": 60, "armor": 3, "block": 8,
           "spectrum": 2, "elements": 2, "el_total": 4, "hex": 4, "doom": 4, "bleed": 4, "mark": 1, "x": 2, "omen": 2,
           "played": 2, "prime_count": 3, "primed_actions": 1, "reactions": 1, "enemies": 3, "allies": 4, "total_bleed": 6, "total_hex": 6,
           "total_doom": 6, "total_frost": 3, "ailments": 3, "flasks": 2, "flasks_used": 1, "stress": 40, "thorns": 3,
           "dealt": 8, "incoming": 15, "incoming_me": 8, "attackers": 1, "ward": 2, "focus": 1, "riposte": 2,
           # vigour and Ordo reads, for a 3-hero company with 6 vigour and about 4 cards a round
           "vigour_left": 1, "vigour_spent": 5, "vigour_pool": 6, "cost": 1, "ordo_pos": 2.5, "ordo_len": 4, "ordo_after": 1.5,
           "spent_before": 2.5, "heroes_before": 1, "handoff": 0.6, "first": 0.25, "last": 0.25, "lost": 3, "carried": 1, "base_cost": 1.5,
           # the exhaust update: typical cards exhausted earlier in the Ordo, and a hero's exhausted pile mid-fight
           "burnt": 1, "exhausted": 3,
           # the new callings' reads
           "ward_lost": 2, "ward_foes": 1, "armor_lost": 1, "pierce_killed": 0.3, "prime_on": 1, "foes_fire": 1, "foes_block": 1,
           "foes_armor": 0.6, "broke_block": 0.6, "moved_foes": 0.6, "spanned_start": 0.5, "targeted": 1, "spanned": 0.5,
           "handoff_front": 0.4, "vessel_kinds": 0.3, "moved": 0.6, "confessed": 0.5}
MULT = {"S": 0.95, "C": 1.0, "U": 1.15, "R": 1.3, "X": 1.2, "K": 0.7, "N": 1.0, "W": 1.1, "F": 1.0}


def _qty(name):
    n = name.lstrip("!")
    if n[:2] in ("t.", "m.", "f."):
        n = n[2:]
    return TYPICAL.get(n, 3)


def fx_points(fxs, card_target):
    total = 0.0
    for f in fxs:
        t = f["t"]
        n = float(f.get("n", 1) or 0)
        if "per" in f:
            # a card that takes its own tokens out of the deck (purge) finds about two of them
            n += float(f.get("k", 1)) * (2 if f["per"] == "consumed" and any(g["t"] == "purge" for g in fxs) else _qty(f["per"]))
        if "max" in f:
            n = min(n, float(f["max"]))
        if t == "dmg":
            v = n * f.get("times", 1)
        elif t in ("status", "self_status"):
            v = STATUS.get(f.get("s"), 1.5) * max(1, n)
        elif t == "clear":
            v = 1.5
        elif t in ("apply", "apply_attuned", "apply_next", "hold_choice"):
            v = n * (2 if f.get("attr") == "volatile" else 1.2)
        elif t == "apply_x":
            v = 0
        elif t == "stress":
            v = -0.5 * n  # negative n sheds stress (worth points); positive stress on a hero is a drawback
        elif t == "self_stress":
            v = -0.5 * n
        elif t == "self_dmg":
            v = -1.0 * n
        elif t == "consume" and f.get("s") in ("ward", "block"):
            # stripped Ward about 1 a point, stripped Block 0.8 a point, at what a foe typically holds (capped by up_to)
            # (a foe holds Block about 60% of the time it is struck: the strip is priced at that share)
            have = TYPICAL["ward" if f["s"] == "ward" else "block"]
            v = (1.0 if f["s"] == "ward" else 0.8 * 0.6) * min(have, float(f.get("up_to", have)))
        elif t == "lose_armor":
            v = 3 * (TYPICAL["armor"] if f.get("all") else max(1, n))
        elif t == "pierce":
            v = 0.75 * n * (1.5 if f.get("all") else 1) + (1.2 * float(f.get("en", 0)) if f.get("e") else 0)
        elif t == "confess":
            v = 4 * (0.5 if int(f.get("rounds", 2)) <= 1 else (1.25 if int(f.get("rounds", 2)) >= 3 else 1)) \
                * (1.6 if f.get("e") in ("all", "carried") else 1)
        elif t in ("consume", "purge", "summon", "discard_random"):
            v = 0
        elif t == "add" and f.get("card") in SELF_CURSE:
            v = -SELF_CURSE[f["card"]] * max(1, n)   # a curse shuffled into your own deck, paid each time it comes round
        else:
            v = PTS.get(t, 1) * max(1, n)
        if t == "dmg" and "times_per" in f:
            v *= 1 + _qty(f["times_per"])
        to = f.get("to", "")
        if t in ("pull", "push"):
            v = PTS[t] * min(max(1, n), 2)   # "into rank 1" moves a foe about two ranks
        # the line behind a target: a foe stands behind it in most fights, and about 1.2 foes on average
        v *= {"behind": 0.85, "and_behind": 1.85, "behind_all": 2.2, "only_behind_all": 1.2}.get(to, 1)
        if to == "ranks":
            v *= TYPICAL["x"] if f.get("r_x") else len(f.get("r", [1]))   # a sweep: each rank it reaches
        wide = to in ("all_enemies",) or (card_target == "all_enemies" and to in ("", "target"))
        allies = to in ("all_allies", "allies_other") or (card_target == "all_allies" and to in ("", "target"))
        if wide:
            v *= 2.2 if t == "dmg" else 2.5
        elif allies:
            v *= 3
        if "if" in f:
            # the player sets the Ordo, so a condition on its order is nearly always met when wanted
            v *= 0.9 if str(f["if"]).lstrip("!") in ("first", "last", "handoff") else 0.7
        total += v
    return total


def report(cards):
    rows = []
    for cid, c in cards.items():
        r = c["rarity"]
        if r not in MULT or "Rite" in c.get("kw", []) or c["cls"] == "shared":
            continue
        cost = c["cost"]
        pts = fx_points(c["fx"], c["target"])
        if "Shot" in c.get("kw", []):
            pts -= PTS["span"]   # a Shot spends a Span, bought with vigour elsewhere
        if "Kindled" in c.get("kw", []):
            pts *= 0.7   # it plays only after a card has been exhausted in the Ordo: priced like any condition
        if "Echo" in c.get("kw", []):
            pts *= 1.5   # an Echo replays the card at half value after the Ordo
        if c.get("cost_less"):
            cl = c["cost_less"]
            off = float(cl.get("k", 1)) * {"ordo": 2, "heroes": 1.5, "others": 1, "attacks": 1, "burnt": 1}.get(cl.get("per"), _qty(cl.get("per", "")))
            off = min(off, float(cl.get("max", off)), float(cost) if isinstance(cost, int) else 0)
            pts += 6 * off * 0.7   # vigour it saves, counted like a condition
        if r == "F":
            want = 5.0   # a flask is free to use; Brew prices it at 5 points (GATE3_VOCAB section 6)
        elif cost == "X" or not isinstance(cost, int) or cost < 0:
            want = 6 * TYPICAL["x"] * MULT[r]   # an X card is priced at a typical X
        elif cost == 0:
            want = 2.5
        else:
            want = 6 * cost * MULT[r]
        if "Exhaust" in c.get("kw", []) and r != "F":
            # Cole, 2026-12-11: a card that exhausts is worth 1.5 times a card that comes round again; a Kept card
            # ("Exhaust unless ...", it can be kept by its place in the Ordo) 1.25 times. It was 1.25 for both.
            want *= 1.25 if "keep" in c else 1.5
        if "Retain" in c.get("kw", []):
            want *= 0.95
        ratio = pts / want if want else 0
        rows.append({"id": cid, "cls": c["cls"], "rar": r, "cost": cost, "pts": round(pts, 1), "want": round(want, 1),
                     "ratio": round(ratio, 2), "flag": bool(want) and not 0.8 <= ratio <= 1.2})
    return rows


def print_rows(rows):
    for r in sorted(rows, key=lambda r: (r["cls"], r["ratio"])):
        mark = "  <-- " + ("over" if r["ratio"] > 1.2 else "under") if r["flag"] else ""
        print(f"  {r['cls']:12} {r['id']:28} {r['rar']} cost {r['cost']}  {r['pts']:5} / {r['want']:5} = {r['ratio']}{mark}")
