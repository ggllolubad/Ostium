"""Which of the fourteen kinds of hit each fighter lands, by hand, from what they carry and what their attacks are called
(2026-12-30). build_events.py reads it; run this file by itself to put a change straight into data/audio_events.json.
A subclass rig takes its calling's kind unless it is listed. "bolt" is the crossbow's own hit."""
import json
import os

KINDS = {
 "fist": """alchemist aurora_moth ash_pardoner best_families bloated candle_wraith choir_of_eyes choirboy confessor elementalist ephemeris_clerk
   flower_strewer folk_beggar folk_kneeler folk_novice folk_porter folk_wounded frozen_saint fuse_imp gibbeted_wrecker keeper_aldric keeper_fenn
   keeper_godric keeper_hosteller keeper_ide keeper_wenna lamp_room_girl mead_bearer miasma_matriarch moth_witch oracle owner physic_of_the_waters
   pit_boy pond_swan powder_monkey pump_mule recanter recording_angel rime_shade silent_singers simmering_matron sin_eater skald snow_hare starless_eye
   steam_nymph steam_wraith storm_shade strand_wife vessel weeping_nun""",
 "hammer": """anchor_brute anvil_titan arc_smith automaton_tender barrow_mason barrow_thane bell_below bellows_sister bellringer bronze_automaton
   bulwark canary_priest censer_deacon clock_jack coke_heaver crucible cyclops_smith drowned_king folk_digger gravedigger great_copper great_refractor
   herald_of_heaven hypocaust_stoker iron_bull keeper_hild last_hour mole_catcher mould_sitter nail_wife old_sexton porter_of_heaven pyre_knight
   questioner ship_breaker speculum_bearer timberman tinker tub_hurrier turf_wife weigher_of_souls weighman""",
 "staff": """abbess barrow_chaplain bath_mistress beekeeper capstan_gang cauldron_bearer court_fool coven_mother cragsman dowser drowned_drummer
   drowned_merchant drum_seer fen_hag folk_crone folk_pilgrim folk_sweeper frostbit_leper gas_burner guild_warden hollow_wanderer horologist hush_child
   invalid_countess ladys_fool lighthouse_keeper lustral_priest orchard_picker patroness pest_house_watchman puppet_host rat_catcher rodwarden scarecrow
   scold shrine_bearer silence_stag spore_deer star_lighter stilt_fowler stopped_pilgrim struck_shepherd the_swollen tithe_reeve twin_seeress
   unburnt_inquisitor voiceless_chief votive_pilgrim wrecker familiar""",
 "crush": """antlered_mother bog_troll boiled_brute burning_lung charred_destrier cold_star dead_cart dray_horse firstbreaker gin_ox jotun_thane
   lantern_cow last_prize midden_sow musk_ox ore_hauler powder_mill powder_ogre rime_colossus shattered_god sledge_hauler sleeper_under_the_hold
   stilled_college stilt_hall the_broadside thunder_whale truffle_boar void_mammoth walrus_brute wheel_of_thrones""",
 "sword": "barnacle_knight barrow_king deck_hand fallen_angel icewed_captain mantis_duelist thorn_knight",
 "axe": "barrow_draugr berserker billman clock_sentry drowned_bosun faggot_bearer galley_cook riven_jarl warden",
 "dagger": "duelist hearth_grandmother hexweaver hive_drone keeper_lucan leech_barber pearl_diver rot_witch sailmaker snow_house_builder strigil_master",
 "spear": """eel_catcher fire_setter fleet_marine frog_catcher frozen_halberdier frozen_whaler gas_miner hive_queen ice_fisher obsidian_maiden old_heron
   pale_hunter pursuivant putto pyre_seraph rime_thrall road_warden skywreck_knight talos_sentinel the_shrouds thrall thunder_seraph""",
 "bite": """brood_mother cinder_hound college_tortoise eelkin fen_lurker fissure_worm frost_selkie gate_mastiff glacier_wolverine grave_worm ice_edge_orca
   ice_eel lamprey lapdog lead_dog leviathan_ice magma_hound ossuary_grub patroness_monkey pit_adder plague_wolf rift_crawler rift_hound rift_leviathan
   root_horror salamander shock_eel throne_lion venom_spider votive_lamp""",
 "swarm": """belfry_bats crypt_rats gallery_rats hypocaust_roaches lantern_gnats leech_swarm lemming_drift procession rat_king rime_gulls scorched_doves
   sea_lice sexton_beetles spark_swarm spire_termites spire_wasps storm_petrels undercroft_bats""",
 "claw": """bellows_imp blight_dryad bog_body cicada_under_the_road fourfold_beast fungal_husk green_lion harpy_matron hearth_cat kings_hawk mold_wight
   ships_surgeon storm_harpy unspoken_bear white_bear""",
 "pincer": "antlion crab galvanic_beetle gear_spider kettle_crab pit_crawler road_centipede the_gardener tide_crab",
 "lash": "ash_penitent courier hookline lady_of_the_bower mounted_overseer saint_unending scalded_attendant slag_slave storm_catcher wind_seller wire_drawer",
 "tentacle": "bath_leech blight_snails brimstone_toad kraken_arm mire_mother mire_toad mother_of_brine rock_octopus siren",
 "bolt": "highwayman",
}


def table(keys):
    out = {}
    for kind, names in KINDS.items():
        for n in names.split():
            if n in out:
                raise SystemExit("%s is listed as both %s and %s" % (n, out[n], kind))
            out[n] = kind
    miss = [k for k in keys if k.split("__")[0] not in out]
    extra = [n for n in out if n not in keys]
    if miss or extra:
        raise SystemExit("no kind for %s; not a fighter: %s" % (miss, extra))
    return {k: out.get(k, out[k.split("__")[0]]) for k in keys}


if __name__ == "__main__":
    repo = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
    ev = os.path.join(repo, "data", "audio_events.json")
    E = json.load(open(ev, encoding="utf-8"))
    E["weapons"] = table(list(E["weapons"]))
    json.dump(E, open(ev, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    n = {}
    for v in E["weapons"].values():
        n[v] = n.get(v, 0) + 1
    print(n)
