# Art files nothing in the game loads (uiB, 2026-12-23 13:45)

Found by reading every path in scripts, scenes, shaders, project.godot and data, with the pieces paths are built from (`%s`, DIR + name, state suffixes) worked out for each loader; then each group's loader read by eye.
Nothing was deleted. Sizes are the source files, not the imported copies.

| Group | Files | Size | Why it is not loaded |
|---|---|---|---|
| rooms/*.png (each has a .webp of the same name) | 147 | 234.5 MB | every loader asks for the .webp first (main.gd 547, fight_load.gd 38, run_ui show_prepare/_writ/_room_art); not in the Windows, macOS or web exports (exclude_filter) |
| rigs/* (all folders) | 930 | 58.6 MB | ui_unit.gd, fight_load.gd and shop_panel.gd reach them only for a key with no data/rigs_li/<key>.json; every hero and foe has one. Also left out of the exports. data/rigs/*.json (137) go with them; enemies.json `art` still names them (a string only, never loaded) |
| hub/int/* | 164 | 34.4 MB | hub.gd show_room returns after _still_room when hub/rooms/<room>/room.json exists: it does for all eight rooms. The code after that return is dead too |
| hub/garth/* but crow_0/1/2.png | 36 | 6.6 MB | the first yard. party_N.png is asked for only when a hero has no figure |
| hub/*.png of the first church and title (door_*, church_front, crypt_sel, title_shade, chains) | 20 | 5.9 MB | no script, scene, shader or data names them; the church reads hub/rooms/church/ |
| rigs_li: layers left over from redraws | 752 | 3.7 MB | the rig's json in data/rigs_li does not list the layer (or lists it and is not relit, for _s) |
| ui/portraits/*_full.png | 6 | 0.4 MB | no path is built with _full |
| ui loose | 12 | 5.1 MB | replaced by ui/ink ribbons, ui/ink/tongue, tools' webp versions of the album and desk, and the shrine's own screen (assets/art/shrine) |

Together 2067 files, 349 MB. What a player's download would lose: hub/int, hub/garth, the loose hub pictures, rigs_li leftovers and ui, about 56 MB (rooms/*.png and rigs are already kept out of the exports; removing them only lightens the repository and the import).

Keep: hub/hub_bg.png (the last fallback of RunUI._screen), hub/garth/crow_0..2.png, hub/title_sky.png, and note hub/church_bg.png: run_ui.gd tests for its name but nothing asks for it.

## Every file

### rooms/*.png (each has a .webp of the same name)
- rooms/ (234.47 MB): barrow_hall_far.png, barrow_hall_fore.png, barrow_hall_mid.png, barrow_mound_far.png, barrow_mound_fore.png, barrow_mound_mid.png, barrow_tomb_far.png, barrow_tomb_fore.png, barrow_tomb_mid.png, baths_cistern_far.png, baths_cistern_fore.png, baths_cistern_mid.png, baths_furnace_far.png, baths_furnace_fore.png, baths_furnace_mid.png, baths_pool_far.png, baths_pool_fore.png, baths_pool_mid.png, belfry_far.png, belfry_fore.png, belfry_mid.png, coast_cliffs_far.png, coast_cliffs_fore.png, coast_cliffs_mid.png, coast_cove_far.png, coast_cove_fore.png, coast_cove_mid.png, coast_light_far.png, coast_light_fore.png, coast_light_mid.png, crypt_stair_far.png, crypt_stair_fore.png, crypt_stair_mid.png, crypt_vault_far.png, crypt_vault_fore.png, crypt_vault_mid.png, fleet_deck_far.png, fleet_deck_fore.png, fleet_deck_mid.png, fleet_hold_far.png, fleet_hold_fore.png, fleet_hold_mid.png, fleet_ice_far.png, fleet_ice_fore.png, fleet_ice_mid.png, foundry_floor_far.png, foundry_floor_fore.png, foundry_floor_mid.png, foundry_mould_far.png, foundry_mould_fore.png, foundry_mould_mid.png, foundry_roof_far.png, foundry_roof_fore.png, foundry_roof_mid.png, garden_grove_far.png, garden_grove_fore.png, garden_grove_mid.png, garden_heart_far.png, garden_heart_fore.png, garden_heart_mid.png, garden_hedge_far.png, garden_hedge_fore.png, garden_hedge_mid.png, hive_brood_far.png, hive_brood_fore.png, hive_brood_mid.png, hive_comb_far.png, hive_comb_fore.png, hive_comb_mid.png, hive_spires_far.png, hive_spires_fore.png, hive_spires_mid.png, mire_bog_far.png, mire_bog_fore.png, mire_bog_mid.png, mire_drown_far.png, mire_drown_fore.png, mire_drown_mid.png, mire_hut_far.png, mire_hut_fore.png, mire_hut_mid.png, nave_far.png, nave_fore.png, nave_mid.png, ossuary_far.png, ossuary_fore.png, ossuary_mid.png, pits_chapel_far.png, pits_chapel_fore.png, pits_chapel_mid.png, pits_shaft_far.png, pits_shaft_fore.png, pits_shaft_mid.png, pits_vent_far.png, pits_vent_fore.png, pits_vent_mid.png, pyre_crypt_far.png, pyre_crypt_fore.png, pyre_crypt_mid.png, pyre_nave_far.png, pyre_nave_fore.png, pyre_nave_mid.png, pyre_stake_far.png, pyre_stake_fore.png, pyre_stake_mid.png, rime_crevasse_far.png, rime_crevasse_fore.png, rime_crevasse_mid.png, rime_glacier_far.png, rime_glacier_fore.png, rime_glacier_mid.png, rime_hall_far.png, rime_hall_fore.png, rime_hall_mid.png, silence_rift_far.png, silence_rift_fore.png, silence_rift_mid.png, silence_shrine_far.png, silence_shrine_fore.png, silence_shrine_mid.png, silence_tundra_far.png, silence_tundra_fore.png, silence_tundra_mid.png, sky_choir_far.png, sky_choir_fore.png, sky_choir_mid.png, sky_gate_far.png, sky_gate_fore.png, sky_gate_mid.png, sky_ruins_far.png, sky_ruins_fore.png, sky_ruins_mid.png, spire_orrery_far.png, spire_orrery_fore.png, spire_orrery_mid.png, spire_stair_far.png, spire_stair_fore.png, spire_stair_mid.png, spire_top_far.png, spire_top_fore.png, spire_top_mid.png, stair_far.png, stair_fore.png, stair_mid.png, throne_far.png, throne_fore.png, throne_mid.png

### rigs/* (all folders)
- rigs/abbess/ (0.50 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/alchemist/ (0.31 MB): arm.png, body.png, farm.png, full.png, head.png, legs.png, shadow.png
- rigs/anchor_brute/ (0.49 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/antlered_mother/ (0.57 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/anvil_titan/ (0.60 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/arc_smith/ (0.37 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/ash_penitent/ (0.31 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/aurora_moth/ (0.44 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/barnacle_knight/ (0.40 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/barrow_draugr/ (0.32 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/barrow_king/ (0.69 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/barrow_thane/ (0.48 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/bath_leech/ (0.29 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/bath_mistress/ (0.47 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/bell_below/ (0.83 MB): arm.png, back.png, full.png, shadow.png
- rigs/bellows_imp/ (0.39 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/bellringer/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/blight_dryad/ (0.38 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/bloated/ (0.44 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/bog_body/ (0.27 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/bog_troll/ (0.50 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/boiled_brute/ (0.38 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/brimstone_toad/ (0.36 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/bronze_automaton/ (0.37 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/brood_mother/ (0.47 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/bulwark/ (0.61 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png, shield.png
- rigs/burning_lung/ (0.65 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/canary_priest/ (0.35 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/candle_wraith/ (0.68 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/cauldron_bearer/ (0.57 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/censer_deacon/ (0.34 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/choir_of_eyes/ (0.21 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/choirboy/ (0.25 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/cinder_hound/ (0.30 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/clock_sentry/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/cold_star/ (1.03 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/coven_mother/ (0.58 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/crab/ (0.21 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/cyclops_smith/ (0.53 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/deck_hand/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/drowned_bosun/ (0.37 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/drowned_king/ (0.76 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/duelist/ (0.36 MB): arm.png, back.png, body.png, farm.png, full.png, head.png, legs.png, shadow.png
- rigs/eelkin/ (0.29 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/elementalist/ (0.43 MB): arm.png, body.png, full.png, fx.png, head.png, near.png, near.staff.png, shadow.png
- rigs/fallen_angel/ (0.61 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/fen_hag/ (0.34 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/fen_lurker/ (0.23 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/fissure_worm/ (0.30 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/frost_selkie/ (0.37 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/frostbit_leper/ (0.31 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/frozen_halberdier/ (0.34 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/frozen_saint/ (0.49 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/frozen_whaler/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/fungal_husk/ (0.31 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/fuse_imp/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/galvanic_beetle/ (0.34 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/gas_miner/ (0.35 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/gear_spider/ (0.41 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/grave_worm/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/harpy_matron/ (0.64 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/hexweaver/ (0.41 MB): arm.png, body.png, full.png, head.png, near.png, shadow.png
- rigs/hive_drone/ (0.45 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/hive_queen/ (0.63 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/hollow_wanderer/ (0.32 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/hookline/ (0.32 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/horologist/ (0.48 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/ice_eel/ (0.31 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/icewed_captain/ (0.52 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/jotun_thane/ (0.55 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/kettle_crab/ (0.34 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/kraken_arm/ (0.44 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/lamprey/ (0.18 MB): arm.png, body.png, full.png, shadow.png
- rigs/last_hour/ (0.58 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/leech_swarm/ (0.14 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/leviathan_ice/ (0.58 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/lighthouse_keeper/ (0.52 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/magma_hound/ (0.28 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/mantis_duelist/ (0.40 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/miasma_matriarch/ (0.47 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/mire_mother/ (0.54 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/mire_toad/ (0.36 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/mold_wight/ (0.31 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/moth_witch/ (0.42 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/mother_of_brine/ (0.68 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/obsidian_maiden/ (0.35 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/oracle/ (0.39 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, near.png, shadow.png
- rigs/pale_hunter/ (0.45 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/pearl_diver/ (0.43 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/pit_crawler/ (0.23 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/plague_wolf/ (0.29 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/powder_ogre/ (0.50 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/puppet_host/ (0.29 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/pyre_knight/ (0.34 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/pyre_seraph/ (0.69 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/rift_hound/ (0.28 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/rift_leviathan/ (0.40 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/rime_colossus/ (0.59 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/rime_gulls/ (0.17 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/rime_shade/ (0.32 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/rime_thrall/ (0.32 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/riven_jarl/ (0.64 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/root_horror/ (0.29 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/rot_witch/ (0.46 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/saint_unending/ (0.85 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/scalded_attendant/ (0.32 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/shattered_god/ (1.12 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/shock_eel/ (0.31 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/silence_stag/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/simmering_matron/ (0.74 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/siren/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/skywreck_knight/ (0.40 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/slag_slave/ (0.34 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/spark_swarm/ (0.21 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/spire_wasps/ (0.13 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/spore_deer/ (0.29 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/starless_eye/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/steam_nymph/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/steam_wraith/ (0.32 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/stopped_pilgrim/ (0.37 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/storm_harpy/ (0.42 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/storm_shade/ (0.67 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/talos_sentinel/ (0.51 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/the_gardener/ (0.50 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/thorn_knight/ (0.38 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/thrall/ (0.30 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/thunder_seraph/ (0.74 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/thunder_whale/ (0.69 MB): arm.png, back.png, body.png, full.png, head.png, shadow.png
- rigs/tide_crab/ (0.32 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/twin_seeress/ (0.48 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/unburnt_inquisitor/ (0.50 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/venom_spider/ (0.36 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/void_mammoth/ (0.70 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/walrus_brute/ (0.33 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/warden/ (0.47 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/weeping_nun/ (0.34 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png
- rigs/wrecker/ (0.35 MB): arm.png, back.png, body.png, full.png, head.png, legs.png, shadow.png

### hub/int/*
- hub/int/almonry/ (4.11 MB): almonry.light.json, bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, mid.png, mid_d.png, mid_e.png, mid_n.png, mid_p.png, room.json
- hub/int/almonry/hover/ (0.06 MB): exit_outline.png, keeper_outline.png, ledger_outline.png
- hub/int/cellarium/ (4.18 MB): bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, cellarium.light.json, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, mid.png, mid_d.png, mid_e.png, mid_n.png, mid_p.png, room.json
- hub/int/cellarium/hover/ (0.09 MB): exit_outline.png, keeper_outline.png, tally_outline.png
- hub/int/chapter/ (4.61 MB): bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, chapter.light.json, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, mid.png, mid_d.png, mid_e.png, mid_n.png, mid_p.png, room.json
- hub/int/chapter/hover/ (0.08 MB): charter_outline.png, exit_outline.png, keeper_outline.png
- hub/int/guesthouse/ (4.28 MB): bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, guesthouse.light.json, hero_0.png, hero_0_n.png, hero_1.png, hero_1_n.png, hero_2.png, hero_2_n.png, mid.png, mid_d.png, mid_e.png, mid_n.png, mid_p.png, room.json
- hub/int/guesthouse/hover/ (0.16 MB): exit_outline.png, guestbook_outline.png, hero_0_outline.png, hero_1_outline.png, hero_2_outline.png, keeper_outline.png
- hub/int/infirmarium/ (4.39 MB): bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, infirmarium.light.json, mid.png, mid_d.png, mid_e.png, mid_n.png, mid_p.png, room.json
- hub/int/infirmarium/hover/ (0.07 MB): exit_outline.png, keeper_outline.png, table_outline.png
- hub/int/sacristy/ (3.73 MB): bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, mid.png, mid_d.png, mid_e.png, mid_n.png, mid_p.png, room.json, sacristy.light.json
- hub/int/sacristy/hover/ (0.09 MB): exit_outline.png, keeper_outline.png, reliquary_outline.png
- hub/int/scriptorium/ (4.16 MB): bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, mid.png, mid_d.png, mid_e.png, mid_n.png, mid_p.png, room.json, scriptorium.light.json
- hub/int/scriptorium/hover/ (0.08 MB): codex_outline.png, exit_outline.png, keeper_outline.png
- hub/int/smithy/ (4.22 MB): bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, room.json, smithy.light.json
- hub/int/smithy/hover/ (0.08 MB): anvil_outline.png, exit_outline.png, keeper_outline.png

### hub/garth/* but crow_0/1/2.png
- hub/garth/ (6.39 MB): bg.png, bg_d.png, bg_e.png, bg_n.png, bg_p.png, fg.png, fg_d.png, fg_e.png, fg_n.png, fg_p.png, garth.light.json, garth_hotspots.json, monument.png, monument_d.png, monument_e.png, monument_n.png, monument_p.png, party.json, party_0.png, party_0_n.png, party_1.png, party_1_n.png, party_2.png, party_2_n.png, party_3.png, party_3_n.png
- hub/garth/folk/ (0.00 MB): folk.json
- hub/garth/hover/ (0.19 MB): almonry_outline.png, cellarium_outline.png, chapter_outline.png, church_outline.png, guesthouse_outline.png, infirmarium_outline.png, sacristy_outline.png, scriptorium_outline.png, undercroft_outline.png

### hub/*.png of the first church and title (door_*, church_front, crypt_sel, title_shade, chains)
- hub/ (5.94 MB): church_front.png, crypt_sel.png, door_barrow.png, door_baths.png, door_chains.png, door_coast.png, door_drowned.png, door_fleet.png, door_foundry.png, door_garden.png, door_hive.png, door_mire.png, door_pits.png, door_pyre.png, door_rime.png, door_sel.png, door_silence.png, door_sky.png, door_spire.png, title_shade.png

### rigs_li: layers left over from redraws
- rigs_li/coven_mother/ (0.27 MB): 06_shin_f.webp, 06_shin_f_s.webp, 07_foot_f.webp, 07_foot_f_s.webp, 08_shin_n.webp, 08_shin_n_s.webp, 09_foot_n.webp, 09_foot_n_s.webp, 10_torso.webp, 10_torso_s.webp, 11_skirt.webp, 11_skirt_s.webp, 12_pelvis.webp, 12_pelvis_s.webp, 13_charms.webp, 13_charms_s.webp, 14_upperarm_n.webp, 14_upperarm_n_s.webp, 15_forearm_n.webp, 15_forearm_n_s.webp, 17_head.webp, 17_head_s.webp, 18_antlers.webp, 18_antlers_s.webp, 19_staff.webp, 19_staff_s.webp, 20_forearm_n.webp, 20_forearm_n_s.webp, 21_hand_n.webp, 21_hand_n_s.webp
- rigs_li/crab/ (0.12 MB): 19_claw_f_3.webp, 19_claw_f_3_s.webp, 20_claw_f_4.webp, 20_claw_f_4_s.webp, 23_eyes.webp, 23_eyes_s.webp, 24_leg_n4_4.webp, 24_leg_n4_4_s.webp, 25_leg_n4_3.webp, 25_leg_n4_3_s.webp, 26_leg_n4_2.webp, 26_leg_n4_2_s.webp, 27_leg_n4_1.webp, 27_leg_n4_1_s.webp, 28_leg_n3_4.webp, 28_leg_n3_4_s.webp, 29_leg_n3_3.webp, 29_leg_n3_3_s.webp, 30_leg_n3_2.webp, 30_leg_n3_2_s.webp, 31_leg_n3_1.webp, 31_leg_n3_1_s.webp, 32_leg_n2_4.webp, 32_leg_n2_4_s.webp, 33_leg_n2_3.webp, 33_leg_n2_3_s.webp, 34_leg_n2_2.webp, 34_leg_n2_2_s.webp, 35_leg_n2_1.webp, 35_leg_n2_1_s.webp, 36_leg_n1_4.webp, 36_leg_n1_4_s.webp, 37_leg_n1_3.webp, 37_leg_n1_3_s.webp, 38_leg_n1_2.webp, 38_leg_n1_2_s.webp, 39_leg_n1_1.webp, 39_leg_n1_1_s.webp, 40_claw_n_1.webp, 40_claw_n_1_s.webp, 41_claw_n_2.webp, 41_claw_n_2_s.webp, 42_claw_n_3.webp, 42_claw_n_3_s.webp, 43_claw_n_4.webp, 43_claw_n_4_s.webp
- rigs_li/crypt_rats/ (0.07 MB): 04_rat_1.webp, 04_rat_1_s.webp, 05_rat_1_head.webp, 05_rat_1_head_s.webp, 06_rat_2_tail.webp, 06_rat_2_tail_s.webp, 07_rat_2.webp, 07_rat_2_s.webp, 08_rat_2_head.webp, 08_rat_2_head_s.webp, 09_rat_2.webp, 09_rat_2_s.webp, 10_rat_2_head.webp, 10_rat_2_head_s.webp, 11_rat_3.webp, 11_rat_3_s.webp, 12_rat_3_head.webp, 12_rat_3_head_s.webp, 14_rat_3_head.webp, 14_rat_3_head_s.webp, 15_box.webp, 15_box_s.webp, 16_rat_4_tail.webp, 16_rat_4_tail_s.webp, 17_rat_4.webp, 17_rat_4_s.webp, 18_rat_4_head.webp, 18_rat_4_head_s.webp, 25_rat_5_head.webp, 25_rat_5_head_s.webp, 26_root.webp, 26_root_s.webp
- rigs_li/crypt_rats__alt/ (0.10 MB): 04_rat_1.webp, 04_rat_1_s.webp, 05_rat_1_head.webp, 05_rat_1_head_s.webp, 06_rat_2_tail.webp, 06_rat_2_tail_s.webp, 07_rat_2.webp, 07_rat_2_s.webp, 08_rat_2_head.webp, 08_rat_2_head_s.webp, 09_rat_2.webp, 09_rat_2_s.webp, 10_rat_2_head.webp, 10_rat_2_head_s.webp, 11_rat_3.webp, 11_rat_3_s.webp, 12_rat_3_head.webp, 12_rat_3_head_s.webp, 13_rat_3.webp, 13_rat_3_s.webp, 14_rat_3_head.webp, 14_rat_3_head_s.webp, 15_box.webp, 15_box_s.webp, 16_rat_4_tail.webp, 16_rat_4_tail_s.webp, 17_rat_4.webp, 17_rat_4_s.webp, 18_rat_4_head.webp, 18_rat_4_head_s.webp, 19_rat_4.webp, 19_rat_4_s.webp, 20_rat_4_head.webp, 20_rat_4_head_s.webp, 21_rat_5_tail.webp, 21_rat_5_tail_s.webp, 22_rat_5.webp, 22_rat_5_s.webp, 23_rat_5_head.webp, 23_rat_5_head_s.webp, 24_rat_5.webp, 24_rat_5_s.webp, 25_rat_5_head.webp, 25_rat_5_head_s.webp, 26_root.webp, 26_root_s.webp
- rigs_li/drum_seer/ (0.14 MB): 32_headdress.webp, 32_headdress_s.webp, 33_drum.webp, 33_drum_s.webp, 34_hand_n.webp, 34_hand_n_s.webp, 35_drum.webp, 35_drum_s.webp
- rigs_li/elementalist/ (0.21 MB): 07_torso__frost.webp, 07_torso__frost_s.webp, 07_torso__lightning.webp, 07_torso__lightning_s.webp, 07_torso__toxin.webp, 07_torso__toxin_s.webp, 07_torso__void.webp, 07_torso__void_s.webp, 07_torso__water.webp, 07_torso__water_s.webp, 14_head__frost.webp, 14_head__frost_s.webp, 14_head__lightning.webp, 14_head__lightning_s.webp, 14_head__toxin.webp, 14_head__toxin_s.webp, 14_head__void.webp, 14_head__void_s.webp, 14_head__water.webp, 14_head__water_s.webp, 16_book__frost.webp, 16_book__frost_s.webp, 16_book__lightning.webp, 16_book__lightning_s.webp, 16_book__toxin.webp, 16_book__toxin_s.webp, 16_book__void.webp, 16_book__void_s.webp, 16_book__water.webp, 16_book__water_s.webp, 18_forearm_n__frost.webp, 18_forearm_n__frost_s.webp, 18_forearm_n__lightning.webp, 18_forearm_n__lightning_s.webp, 18_forearm_n__toxin.webp, 18_forearm_n__toxin_s.webp, 18_forearm_n__void.webp, 18_forearm_n__void_s.webp, 18_forearm_n__water.webp, 18_forearm_n__water_s.webp, 23_sign__frost.webp, 23_sign__frost_s.webp, 23_sign__lightning.webp, 23_sign__lightning_s.webp, 23_sign__toxin.webp, 23_sign__toxin_s.webp, 23_sign__void.webp, 23_sign__void_s.webp, 23_sign__water.webp, 23_sign__water_s.webp, 24_hand_n__frost.webp, 24_hand_n__frost_s.webp, 24_hand_n__lightning.webp, 24_hand_n__lightning_s.webp, 24_hand_n__toxin.webp, 24_hand_n__toxin_s.webp, 24_hand_n__void.webp, 24_hand_n__void_s.webp, 24_hand_n__water.webp, 24_hand_n__water_s.webp
- rigs_li/elementalist__accumulator/ (0.51 MB): 00_back__frost.webp, 00_back__frost_s.webp, 00_back__lightning.webp, 00_back__lightning_s.webp, 00_back__toxin.webp, 00_back__toxin_s.webp, 00_back__void.webp, 00_back__void_s.webp, 00_back__water.webp, 00_back__water_s.webp, 11_torso__frost.webp, 11_torso__frost_s.webp, 11_torso__lightning.webp, 11_torso__lightning_s.webp, 11_torso__toxin.webp, 11_torso__toxin_s.webp, 11_torso__void.webp, 11_torso__void_s.webp, 11_torso__water.webp, 11_torso__water_s.webp, 12_torso__frost.webp, 12_torso__frost_s.webp, 12_torso__lightning.webp, 12_torso__lightning_s.webp, 12_torso__toxin.webp, 12_torso__toxin_s.webp, 12_torso__void.webp, 12_torso__void_s.webp, 12_torso__water.webp, 12_torso__water_s.webp, 13_head__frost.webp, 13_head__frost_s.webp, 13_head__lightning.webp, 13_head__lightning_s.webp, 13_head__toxin.webp, 13_head__toxin_s.webp, 13_head__void.webp, 13_head__void_s.webp, 13_head__water.webp, 13_head__water_s.webp, 14_forearm_f__frost.webp, 14_forearm_f__frost_s.webp, 14_forearm_f__lightning.webp, 14_forearm_f__lightning_s.webp, 14_forearm_f__toxin.webp, 14_forearm_f__toxin_s.webp, 14_forearm_f__void.webp, 14_forearm_f__void_s.webp, 14_forearm_f__water.webp, 14_forearm_f__water_s.webp, 15_book__frost.webp, 15_book__frost_s.webp, 15_book__lightning.webp, 15_book__lightning_s.webp, 15_book__toxin.webp, 15_book__toxin_s.webp, 15_book__void.webp, 15_book__void_s.webp, 15_book__water.webp, 15_book__water_s.webp, 20_forearm_n__frost.webp, 20_forearm_n__frost_s.webp, 20_forearm_n__lightning.webp, 20_forearm_n__lightning_s.webp, 20_forearm_n__toxin.webp, 20_forearm_n__toxin_s.webp, 20_forearm_n__void.webp, 20_forearm_n__void_s.webp, 20_forearm_n__water.webp, 20_forearm_n__water_s.webp, 22_sign__frost.webp, 22_sign__frost_s.webp, 22_sign__lightning.webp, 22_sign__lightning_s.webp, 22_sign__toxin.webp, 22_sign__toxin_s.webp, 22_sign__void.webp, 22_sign__void_s.webp, 22_sign__water.webp, 22_sign__water_s.webp, 23_hand_n__frost.webp, 23_hand_n__frost_s.webp, 23_hand_n__lightning.webp, 23_hand_n__lightning_s.webp, 23_hand_n__toxin.webp, 23_hand_n__toxin_s.webp, 23_hand_n__void.webp, 23_hand_n__void_s.webp, 23_hand_n__water.webp, 23_hand_n__water_s.webp
- rigs_li/elementalist__catalyst/ (0.38 MB): 01_forearm_f__frost.webp, 01_forearm_f__frost_s.webp, 01_forearm_f__lightning.webp, 01_forearm_f__lightning_s.webp, 01_forearm_f__toxin.webp, 01_forearm_f__toxin_s.webp, 01_forearm_f__void.webp, 01_forearm_f__void_s.webp, 01_forearm_f__water.webp, 01_forearm_f__water_s.webp, 11_torso__frost.webp, 11_torso__frost_s.webp, 11_torso__lightning.webp, 11_torso__lightning_s.webp, 11_torso__toxin.webp, 11_torso__toxin_s.webp, 11_torso__void.webp, 11_torso__void_s.webp, 11_torso__water.webp, 11_torso__water_s.webp, 12_torso__frost.webp, 12_torso__frost_s.webp, 12_torso__lightning.webp, 12_torso__lightning_s.webp, 12_torso__toxin.webp, 12_torso__toxin_s.webp, 12_torso__void.webp, 12_torso__void_s.webp, 12_torso__water.webp, 12_torso__water_s.webp, 13_head__frost.webp, 13_head__frost_s.webp, 13_head__lightning.webp, 13_head__lightning_s.webp, 13_head__toxin.webp, 13_head__toxin_s.webp, 13_head__void.webp, 13_head__void_s.webp, 13_head__water.webp, 13_head__water_s.webp, 14_forearm_f__frost.webp, 14_forearm_f__frost_s.webp, 14_forearm_f__lightning.webp, 14_forearm_f__lightning_s.webp, 14_forearm_f__toxin.webp, 14_forearm_f__toxin_s.webp, 14_forearm_f__void.webp, 14_forearm_f__void_s.webp, 14_forearm_f__water.webp, 14_forearm_f__water_s.webp, 16_upperarm_n__frost.webp, 16_upperarm_n__frost_s.webp, 16_upperarm_n__lightning.webp, 16_upperarm_n__lightning_s.webp, 16_upperarm_n__toxin.webp, 16_upperarm_n__toxin_s.webp, 16_upperarm_n__void.webp, 16_upperarm_n__void_s.webp, 16_upperarm_n__water.webp, 16_upperarm_n__water_s.webp, 17_forearm_n__frost.webp, 17_forearm_n__frost_s.webp, 17_forearm_n__lightning.webp, 17_forearm_n__lightning_s.webp, 17_forearm_n__toxin.webp, 17_forearm_n__toxin_s.webp, 17_forearm_n__void.webp, 17_forearm_n__void_s.webp, 17_forearm_n__water.webp, 17_forearm_n__water_s.webp, 19_forearm_n__frost.webp, 19_forearm_n__frost_s.webp, 19_forearm_n__lightning.webp, 19_forearm_n__lightning_s.webp, 19_forearm_n__toxin.webp, 19_forearm_n__toxin_s.webp, 19_forearm_n__void.webp, 19_forearm_n__void_s.webp, 19_forearm_n__water.webp, 19_forearm_n__water_s.webp, 20_sign__frost.webp, 20_sign__frost_s.webp, 20_sign__lightning.webp, 20_sign__lightning_s.webp, 20_sign__toxin.webp, 20_sign__toxin_s.webp, 20_sign__void.webp, 20_sign__void_s.webp, 20_sign__water.webp, 20_sign__water_s.webp, 21_hand_n__frost.webp, 21_hand_n__frost_s.webp, 21_hand_n__lightning.webp, 21_hand_n__lightning_s.webp, 21_hand_n__toxin.webp, 21_hand_n__toxin_s.webp, 21_hand_n__void.webp, 21_hand_n__void_s.webp, 21_hand_n__water.webp, 21_hand_n__water_s.webp, 22_hand_f__frost.webp, 22_hand_f__frost_s.webp, 22_hand_f__lightning.webp, 22_hand_f__lightning_s.webp, 22_hand_f__toxin.webp, 22_hand_f__toxin_s.webp, 22_hand_f__void.webp, 22_hand_f__void_s.webp, 22_hand_f__water.webp, 22_hand_f__water_s.webp
- rigs_li/elementalist__prismatic/ (0.20 MB): 06_torso__frost.webp, 06_torso__frost_s.webp, 06_torso__lightning.webp, 06_torso__lightning_s.webp, 06_torso__toxin.webp, 06_torso__toxin_s.webp, 06_torso__void.webp, 06_torso__void_s.webp, 06_torso__water.webp, 06_torso__water_s.webp, 10_hand_f__frost.webp, 10_hand_f__frost_s.webp, 10_hand_f__lightning.webp, 10_hand_f__lightning_s.webp, 10_hand_f__toxin.webp, 10_hand_f__toxin_s.webp, 10_hand_f__void.webp, 10_hand_f__void_s.webp, 10_hand_f__water.webp, 10_hand_f__water_s.webp, 15_forearm_n__frost.webp, 15_forearm_n__frost_s.webp, 15_forearm_n__lightning.webp, 15_forearm_n__lightning_s.webp, 15_forearm_n__toxin.webp, 15_forearm_n__toxin_s.webp, 15_forearm_n__void.webp, 15_forearm_n__void_s.webp, 15_forearm_n__water.webp, 15_forearm_n__water_s.webp, 16_sign__frost.webp, 16_sign__frost_s.webp, 16_sign__lightning.webp, 16_sign__lightning_s.webp, 16_sign__toxin.webp, 16_sign__toxin_s.webp, 16_sign__void.webp, 16_sign__void_s.webp, 16_sign__water.webp, 16_sign__water_s.webp, 17_hand_n__frost.webp, 17_hand_n__frost_s.webp, 17_hand_n__lightning.webp, 17_hand_n__lightning_s.webp, 17_hand_n__toxin.webp, 17_hand_n__toxin_s.webp, 17_hand_n__void.webp, 17_hand_n__void_s.webp, 17_hand_n__water.webp, 17_hand_n__water_s.webp
- rigs_li/hearth_grandmother/ (0.58 MB): 08_pelvis.webp, 08_pelvis_s.webp, 09_torso.webp, 09_torso_s.webp, 10_hood.webp, 10_hood_s.webp, 11_head.webp, 11_head_s.webp, 12_mask.webp, 12_mask_s.webp, 14_hand_f.webp, 14_hand_f_s.webp, 15_forearm_f.webp, 15_forearm_f_s.webp, 16_pelvis.webp, 16_pelvis_s.webp, 17_masks.webp, 17_masks_s.webp, 20_thread.webp, 20_thread_s.webp, 21_needle.webp, 21_needle_s.webp, 22_hand_n.webp, 22_hand_n_s.webp, 23_forearm_n.webp, 23_forearm_n_s.webp, 24_torso.webp, 24_torso_s.webp, 25_braid_n.webp, 25_braid_n_s.webp, 26_torso.webp, 26_torso_s.webp
- rigs_li/kraken_arm/ (0.38 MB): 02_chain.webp, 02_chain_s.webp, 03_arm_2.webp, 03_arm_2_s.webp, 04_hand.webp, 04_hand_s.webp, 05_little_3.webp, 05_little_3_s.webp, 06_little_2.webp, 06_little_2_s.webp, 07_little_1.webp, 07_little_1_s.webp, 08_ring_3.webp, 08_ring_3_s.webp, 09_ring_2.webp, 09_ring_2_s.webp, 10_ring_1.webp, 10_ring_1_s.webp, 11_middle_3.webp, 11_middle_3_s.webp, 12_middle_2.webp, 12_middle_2_s.webp, 13_middle_1.webp, 13_middle_1_s.webp, 14_index_3.webp, 14_index_3_s.webp, 15_index_2.webp, 15_index_2_s.webp, 16_index_1.webp, 16_index_1_s.webp, 17_ring_3.webp, 17_ring_3_s.webp, 20_kelp.webp, 20_kelp_s.webp, 22_hand.webp, 22_hand_s.webp, 23_little_2.webp, 23_little_2_s.webp, 24_index_1.webp, 24_index_1_s.webp, 25_middle_1.webp, 25_middle_1_s.webp, 26_index_2.webp, 26_index_2_s.webp, 27_little_1.webp, 27_little_1_s.webp, 28_little_3.webp, 28_little_3_s.webp, 29_middle_3.webp, 29_middle_3_s.webp, 30_index_3.webp, 30_index_3_s.webp, 31_thumb_2.webp, 31_thumb_2_s.webp, 32_floor.webp, 32_floor_s.webp
- rigs_li/old_sexton/ (0.19 MB): 00_rat.webp, 00_rat_s.webp, 01_lantern.webp, 01_lantern_s.webp, 02_upperarm_f.webp, 02_upperarm_f_s.webp, 03_forearm_f.webp, 03_forearm_f_s.webp, 04_upperarm_f.webp, 04_upperarm_f_s.webp, 05_forearm_f.webp, 05_forearm_f_s.webp, 07_upperarm_f.webp, 07_upperarm_f_s.webp, 08_thigh_f.webp, 08_thigh_f_s.webp, 09_shin_f.webp, 09_shin_f_s.webp, 10_thigh_f.webp, 10_thigh_f_s.webp, 11_shin_f.webp, 11_shin_f_s.webp, 12_foot_f.webp, 12_foot_f_s.webp, 13_skirt.webp, 13_skirt_s.webp, 14_torso.webp, 14_torso_s.webp, 15_keys.webp, 15_keys_s.webp, 16_cage.webp, 16_cage_s.webp, 17_hood.webp, 17_hood_s.webp, 18_head.webp, 18_head_s.webp, 19_thigh_n.webp, 19_thigh_n_s.webp, 20_shin_n.webp, 20_shin_n_s.webp, 21_thigh_n.webp, 21_thigh_n_s.webp, 22_shin_n.webp, 22_shin_n_s.webp, 23_foot_n.webp, 23_foot_n_s.webp, 25_spade.webp, 25_spade_s.webp, 26_upperarm_n.webp, 26_upperarm_n_s.webp, 27_forearm_n.webp, 27_forearm_n_s.webp, 32_forearm_n.webp, 32_forearm_n_s.webp, 33_hand_f.webp, 33_hand_f_s.webp, 34_hand_n.webp, 34_hand_n_s.webp, 35_rat.webp, 35_rat_s.webp, 36_root.webp, 36_root_s.webp
- rigs_li/ossuary_grub/ (0.17 MB): 00_root.webp, 00_root_s.webp, 01_heap.webp, 01_heap_s.webp, 02_seg_1.webp, 02_seg_1_s.webp, 03_seg_2.webp, 03_seg_2_s.webp, 04_seg_3.webp, 04_seg_3_s.webp, 05_seg_4.webp, 05_seg_4_s.webp, 06_seg_5.webp, 06_seg_5_s.webp, 08_seg_1.webp, 08_seg_1_s.webp, 09_seg_6.webp, 09_seg_6_s.webp, 10_head.webp, 10_head_s.webp, 11_jaw_f.webp, 11_jaw_f_s.webp, 12_jaw_n.webp, 12_jaw_n_s.webp, 13_heap.webp, 13_heap_s.webp
- rigs_li/pearl_diver/ (0.23 MB): 04_thigh_f.webp, 04_thigh_f_s.webp, 05_shin_f.webp, 05_shin_f_s.webp, 06_upperarm_f.webp, 06_upperarm_f_s.webp, 07_forearm_f.webp, 07_forearm_f_s.webp, 08_upperarm_f.webp, 08_upperarm_f_s.webp, 10_forearm_f.webp, 10_forearm_f_s.webp, 11_weight.webp, 11_weight_s.webp, 12_hand_f.webp, 12_hand_f_s.webp, 13_foot_n.webp, 13_foot_n_s.webp, 14_thigh_n.webp, 14_thigh_n_s.webp, 15_shin_n.webp, 15_shin_n_s.webp, 18_torso.webp, 18_torso_s.webp, 19_loincloth.webp, 19_loincloth_s.webp, 20_pelvis.webp, 20_pelvis_s.webp, 21_thigh_n.webp, 21_thigh_n_s.webp, 22_head.webp, 22_head_s.webp, 26_forearm_n.webp, 26_forearm_n_s.webp, 27_upperarm_n.webp, 27_upperarm_n_s.webp, 28_forearm_n.webp, 28_forearm_n_s.webp, 29_knife.webp, 29_knife_s.webp, 30_hand_n.webp, 30_hand_n_s.webp
- rigs_li/sailmaker/ (0.00 MB): 31_needle.webp, 31_needle_s.webp
- rigs_li/salamander/ (0.05 MB): 03_leg_ff_1.webp, 03_leg_ff_1_s.webp, 04_leg_ff_2.webp, 04_leg_ff_2_s.webp, 05_tail_1.webp, 05_tail_1_s.webp, 06_tail_2.webp, 06_tail_2_s.webp, 08_tail_1.webp, 08_tail_1_s.webp, 09_tail_3.webp, 09_tail_3_s.webp, 12_spine_2.webp, 12_spine_2_s.webp, 13_root.webp, 13_root_s.webp, 14_leg_hn_1.webp, 14_leg_hn_1_s.webp, 15_leg_hn_2.webp, 15_leg_hn_2_s.webp, 17_jaw.webp, 17_jaw_s.webp, 18_head.webp, 18_head_s.webp, 19_leg_fn_1.webp, 19_leg_fn_1_s.webp, 20_leg_fn_2.webp, 20_leg_fn_2_s.webp, 21_leg_fn_2.webp, 21_leg_fn_2_s.webp
- rigs_li/spark_swarm/ (0.10 MB): 01_core.webp, 01_core_s.webp, 02_spark_2.webp, 02_spark_2_s.webp, 03_spark_4.webp, 03_spark_4_s.webp, 04_spark_6.webp, 04_spark_6_s.webp, 05_spark_8.webp, 05_spark_8_s.webp, 06_core.webp, 06_core_s.webp, 07_core.webp, 07_core_s.webp, 08_spark_1.webp, 08_spark_1_s.webp, 09_spark_3.webp, 09_spark_3_s.webp, 10_spark_5.webp, 10_spark_5_s.webp, 11_spark_7.webp, 11_spark_7_s.webp
- rigs_li/undercroft_bats/ (0.03 MB): 04_bat_3.webp, 04_bat_3_s.webp, 05_bat_3_wing_n.webp, 05_bat_3_wing_n_s.webp, 16_bat_1.webp, 16_bat_1_s.webp, 17_bat_1_wing_n.webp, 17_bat_1_wing_n_s.webp

### ui/portraits/*_full.png
- ui/portraits/ (0.43 MB): alchemist_full.png, bulwark_full.png, duelist_full.png, elementalist_full.png, hexweaver_full.png, oracle_full.png

### ui loose
- ui/ (0.03 MB): btn.png, btn_down.png, btn_hover.png, btn_off.png, tab.png, tab_sel.png
- ui/album/ (3.10 MB): album.png, desk.jpg
- ui/tex/ (0.10 MB): btn_red.png, btn_red_down.png, btn_red_hover.png
- ui/vignettes/ (1.86 MB): shrine.png

### Superseded by the interface work (uiA, 2026-12-23): nothing loads these any more
ui/btn*.png, ui/tab*.png, ui/tex/btn_parch*.png, ui/tex/btn_red*.png, ui/tex/slip_sel.png, ui/tex/bar_*.png (20 files, small). Not deleted.
