"""Alternate starting decks (Cole, 2026-12-08): one per path, 21 in all, beside each calling's standard starter.

Writes data/starter_decks.json. Each deck is 10 cards that lean into one path: the calling's own starters for its
floor (a basic attack and defence), with that path's commons in place of the starters that serve other paths, and,
where a path had no starter-level enabler, a new starter card (rarity S, never offered as a reward): Hold the Hour
(Chronomancer: a plain Delay) and Black Crape (Doomsayer: plain Doom). Each deck has its own task (scripts/unlocks.gd
kinds: tally, feat, progress) and, once the task is done, is bought at the Chapter House for COST Ostia. The Prepare
screen then lets each hero bring it (scripts/starter_decks.gd).

Run from the repo root: python3 tools/content/starter_decks.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
COST = 80


def deck(cls, path, cards, key, kind, need, text):
    flat = []
    for c in cards:
        n, cid = c if isinstance(c, tuple) else (1, c)
        flat += [cid] * n
    assert len(flat) == 10, (cls, path, len(flat))
    return f"{cls}:{path}", {"cls": cls, "path": path, "cards": flat, "cost": COST,
                             "task": {"key": key, "kind": kind, "need": need, "text": text}}


DECKS = dict([
    # Duelist: First Touch, Lunge, Sighting Cut, Parry and Close the Measure, two of each
    deck("duelist", "bladedancer", [(2, "du_first_touch"), (2, "du_two_step"), (2, "du_light_feet"), "du_turn_of_the_wrist",
                                    "du_parry", (2, "du_close_the_measure")],
         "buff_momentum", "tally", 150, "Gain 150 Momentum"),
    deck("duelist", "executioner", [(2, "du_sighting_cut"), (2, "du_parry"), "du_lunge", "du_haul_forward", "du_pronounce_sentence",
                                    "du_weigh_the_wound", "du_heading_stroke", "du_close_the_measure"],
         "execute", "tally", 15, "Execute 15 foes"),
    deck("duelist", "bloodletter", ["du_lancet", "du_letting_cut", "du_cupping_glass", (2, "du_parry"),
                                    "du_lunge", (2, "du_sighting_cut"), (2, "du_first_touch")],
         "status_bleed", "tally", 300, "Inflict 300 Bleed"),
    # Bulwark: Brace, Pillar, Interpose, Mace Blow, Overhand
    deck("bulwark", "ironwarden", [(2, "bw_brace"), "bw_hold_the_line", "bw_interpose", "bw_hoarfrost_blow", "bw_mace_blow",
                                   (2, "bw_cold_iron"), "bw_rime_coat", "bw_over_the_rim"],
         "apply_frost", "tally", 150, "Lay 150 Frost on foes"),
    deck("bulwark", "thornguard", [(2, "bw_brace"), (2, "bw_hold_the_line"), "bw_interpose", (2, "bw_barbed_plate"),
                                   "bw_penitents_blow", "bw_spiked_boss", "bw_mace_blow"],
         "buff_thorns", "tally", 250, "Gain 250 Thorns"),
    deck("bulwark", "last_bastion", [(2, "bw_brace"), "bw_hold_the_line", (2, "bw_interpose"), "bw_scar_tissue", "bw_still_standing",
                                     "bw_blood_for_iron", "bw_toll_of_the_tower", "bw_mace_blow"],
         "deaths_door_bulwark", "tally", 10, "Fall to Death's Door 10 times with the Bulwark"),
    # Alchemist: Brine Splash, Clean Linen, Decant, Hurled Pitch, Quicklime
    deck("alchemist", "apothecary", [(2, "al_clean_linen"), (2, "al_decant"), "al_chaser", "al_waxed_apron", (2, "al_hurled_pitch"),
                                     "al_quicklime", "al_field_dressing"],
         "flasks", "tally", 40, "Use 40 flasks"),
    deck("alchemist", "plaguewright", [(2, "al_plague_flask"), "al_black_bile", "al_miasma_jar", "al_sour_wick", "al_fume_hood",
                                       (2, "al_clean_linen"), "al_decant", "al_hurled_pitch"],
         "apply_toxin", "tally", 300, "Lay 300 Toxin on foes"),
    deck("alchemist", "transmuter", [(2, "al_brine_splash"), (2, "al_quicklime"), "al_greek_fire", "al_base_to_gold", "al_salt_spray",
                                     "al_reagent", "al_clean_linen", "al_waxed_apron"],
         "convert", "tally", 25, "Turn one course into another 25 times"),
    # Elementalist: Ink Bolt, Sigil Flick, Strike Across, Ward Sigil, Inking
    deck("elementalist", "accumulator", [(2, "el_ink_bolt"), (2, "el_ward_sigil"), "el_wet_the_nib", "el_lay_the_ground", "el_sigil_flick",
                                         "el_steep", "el_hold_the_breath", "el_seal_the_jar"],
         "buff_focus", "tally", 150, "Gain 150 Focus"),
    deck("elementalist", "catalyst", [(2, "el_sigil_flick"), (2, "el_strike_across"), (2, "el_ward_sigil"), "el_spark",
                                      "el_twin_sigil", "el_reaction_shield", "el_flung_ink"],
         "conj", "tally", 120, "Set off 120 Conjunctions"),
    deck("elementalist", "prismatic", [(2, "el_ink_bolt"), (2, "el_ward_sigil"), "el_sigil_flick", "el_spectrum_bolt", "el_second_ink",
                                       "el_split_nib", "el_count_the_colours", "el_strike_across"],
         "spectrum6", "tally", 3, "Leave a foe bearing all six courses, 3 times"),
    # Hexweaver: Pricked Thumb, Evil Eye, Graveyard Dirt, Knotted Cord, Pin the Poppet
    deck("hexweaver", "pactbound", [(2, "blood_price"), (2, "knotted_cord"), "pin_the_poppet", "evil_eye", "spite", "martyrs_pin",
                                    "drain", "tithe_of_blood"],
         "self_hp", "tally", 150, "Lose 150 HP to your own cards"),
    deck("hexweaver", "doomsayer", [(2, "evil_eye"), (2, "knotted_cord"), "pin_the_poppet", "graveyard_dirt", "handbell", "knell",
                                    "hasten_the_end", "black_crape"],
         "status_doom", "tally", 200, "Lay 200 Doom on foes"),
    deck("hexweaver", "mirrorhex", [(2, "knotted_cord"), (2, "pin_the_poppet"), "evil_eye", "mirror_mirror", "silver_lie",
                                    "echoing_hex", "mirror_shard", "cracked_glass"],
         "turned", "tally", 20, "Turn 20 foes' attacks onto their own"),
    # Oracle: Drawn Veil, Foretelling, Stall, Time Shear, Void Glimpse
    deck("oracle", "augur", [(2, "or_drawn_veil"), "or_foretelling", (2, "or_void_glimpse"), "or_ill_omen", "or_knucklebones",
                             "or_omen_bolt", "or_forewarn", "or_time_shear"],
         "omen", "tally", 100, "Gain 100 Omen"),
    deck("oracle", "chronomancer", [(2, "or_drawn_veil"), "or_foretelling", "or_stall", "or_hold_the_hour", "or_late_blow", "or_stutter",
                                    "or_hourglass", "or_void_glimpse", "or_time_shear"],
         "delay", "tally", 60, "Delay 60 foes"),
    deck("oracle", "fatebinder", [(2, "or_drawn_veil"), (2, "or_foretelling"), "or_knot", "or_red_letter", "or_bind_fate",
                                  "or_woven_shield", "or_void_glimpse", "or_time_shear"],
         "prime", "tally", 400, "Prime 400 damage"),
    # Vessel: Reliquary, Ewer, Open Hand, Six Breaths, Communion
    deck("vessel", "hearth", [(2, "ve_bear_it"), (2, "ve_take_into_me"), "ve_open_hand", "ve_lift", "ve_warm_hands", "ve_stand_near",
                              "ve_weight_of_it", "ve_come_to_me"],
         "taken_heroes", "tally", 200, "Take 200 course stacks off your company"),
    deck("vessel", "mouth", [(2, "ve_give_back"), (2, "ve_open_hand"), "ve_bear_it", "ve_take_into_me", "ve_spit", "ve_retch",
                             "ve_swallow", "ve_second_mouthful"],
         "given", "tally", 200, "Give 200 course stacks to foes"),
    deck("vessel", "whole", [(2, "ve_six_breaths"), (2, "ve_open_hand"), (2, "ve_bear_it"), "ve_rule_line", "ve_ink_band", "ve_nimbus",
                             "ve_balance_the_scale"],
         "whole", "tally", 15, "Become Whole 15 times"),
])

if __name__ == "__main__":
    cards = json.load(open(os.path.join(ROOT, "data", "cards.json")))
    heroes = json.load(open(os.path.join(ROOT, "data", "heroes.json")))
    locked = json.load(open(os.path.join(ROOT, "data", "card_unlocks.json")))
    keys = set()
    for k, d in DECKS.items():
        assert d["path"] in heroes[d["cls"]]["subclasses"], k
        for c in d["cards"]:
            assert c in cards, f"{k}: no card {c}"
            assert cards[c]["cls"] in (d["cls"], "shared"), f"{k}: {c} belongs to {cards[c]['cls']}"
            assert c not in locked, f"{k}: {c} is a locked card"
            assert cards[c]["rarity"] in ("S", "C"), f"{k}: {c} is rarity {cards[c]['rarity']}"
        assert d["task"]["key"] not in keys, f"{k}: task key {d['task']['key']} used twice"
        keys.add(d["task"]["key"])
    out = {"_doc": "Alternate starting decks, one per path. Written by tools/content/starter_decks.py; edit that, not this.",
           "decks": DECKS}
    json.dump(out, open(os.path.join(ROOT, "data", "starter_decks.json"), "w"), indent=1)
    print(f"{len(DECKS)} decks written")
