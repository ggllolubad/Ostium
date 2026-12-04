"""The rest of the sound effects, each built from its line in SFX_DESCRIPTIONS.md (Cole, 2026-12-03: "finish off
sounds, do verbal descriptions for each and then build the sound from that").

Each recipe's note is its description, so the review page shows what the sound was meant to be. Library cuts are
found automatically (segs(): onsets, each cut ended where the sound falls 30 dB below its own peak), so a recipe names
a source and how long a piece it wants rather than hand-typed times.

python3 tools/audio/sfx_rest.py [event ...]   writes recipes (locked ones are left alone); render.py renders them.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import catalog  # noqa: E402
import dsp  # noqa: E402
import numpy as np  # noqa: E402

SR = dsp.SR
G, X = "Sonniss GDC 2026/", "2015/"
S = {
    # paper, cards, interface
    "page_turns": G + "344 Audio - Antique Books/PAPRMisc_Antique Books Slow Page Turns 6_344 Audio_Antiques - Books.wav",
    "page_flick": G + "344 Audio - Antique Books/PAPRMisc_Antique Books Flicking Through Pages 11_344 Audio_Antiques - Books.wav",
    "books_fall": G + "344 Audio - Antique Books/PAPRMisc_Pile Of Antique Books Falling Over 8_344 Audio_Antiques - Books.wav",
    "paper_a4": G + "Cinematic Sound Design - Paper Foley/A4 Printing Paper Rattle Page Turn Tail.wav",
    "paper_gloss": G + "Cinematic Sound Design - Paper Foley/Encyclopedia Glossy Page Turn Muted.wav",
    "newspaper": G + "Cinematic Sound Design - Paper Foley/Newspaper Static Foley Rummage.wav",
    "wrapping": G + "344 Audio - Christmas Vol. 1/MAGMisc_Wrapping Paper, Opening Present 1_344 Audio_Christmas.wav",
    "type_paper": G + "344 Audio - Antique Typewriter/COMType_Typewriter Paper Movements, Typewriter 04_344 Audio_Antiques - Typewriter.wav",
    "type_key": G + "344 Audio - Antique Typewriter/COMType_Typewriter Space Key, Typewriter 05_344 Audio_Antiques - Typewriter.wav",
    "cards_deal": G + "344 Audio - Casino Cards Vol. 1/GAMECas_Dealing 3_344 Audio_Casino Cards Vol 1.wav",
    "cards_pick": G + "344 Audio - Casino Cards Vol. 1/GAMECas_Pick Up Multiple Cards At Once 5_344 Audio_Casino Cards Vol 1.wav",
    "card_toss": G + "Epic Stock Media - Board Game - Sound Set Kit for Tabletop and Digital Games/PAPRHndl_Game Play Cards Dry Show Flip Toss Disgard Near 12_ESM_BG.wav",
    "ui_click": G + "Epic Stock Media - Board Game - Sound Set Kit for Tabletop and Digital Games/UIClick_UI Button Analog Vintage Double Click Neutral Dry Press 11_ESM_BG.wav",
    "wood_pieces": G + "Epic Stock Media - Board Game - Sound Set Kit for Tabletop and Digital Games/GAMEBoard_Event Board Reset Organic Multiple Pieces Wood Small 02_ESM_BG.wav",
    "wood_piece": G + "Epic Stock Media - Board Game - Sound Set Kit for Tabletop and Digital Games/GAMEBoard_Game Play Piece Action Organic Connect Dots Fall Bounce 04_ESM_BG.wav",
    "scratch_card": G + "InMotionAudio - Scratch Card/OBJMisc_ScratchCard_CardMovement_09_InMotionAudio_ScratchCard.wav",
    "scratch_wipe": G + "InMotionAudio - Scratch Card/OBJMisc_ScratchCard_SurfaceWipe_04_InMotionAudio_ScratchCard.wav",
    "scratch_coin": G + "InMotionAudio - Scratch Card/OBJMisc_ScratchCard_CoinTapScratch_01_InMotionAudio_ScratchCard.wav",
    "tarot": G + "Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms/GAMEMisc_Source Card Tarot Deck Generic Neutral Dry Heavy Shuffle 01_ESM_FG2.wav",
    "cloth_bag": G + "Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms/CLOTHFlp_Action Inventory Open Flip Cloth Canvas Bag Slide Light 02_ESM_FG2.wav",
    "cloth24": G + "InMotionAudio - Foley T-Shirt/FOLYClth_ClothMovement24_InMotionAudio_FoleyT-Shirt.wav",
    "cloth29": G + "InMotionAudio - Foley T-Shirt/FOLYClth_ClothMovement29_InMotionAudio_FoleyT-Shirt.wav",
    "cloth_pat": G + "InMotionAudio - Foley T-Shirt/FOLYClth_SinglePats04_InMotionAudio_FoleyT-Shirt.wav",
    "case_latch": G + "InMotionAudio - Instrument Case/OBJLug_Case_Closed06_InMotionAudio_InstrumentCase.wav",
    "case_down": G + "InMotionAudio - Instrument Case/OBJLug_CaseDown_Concrete12_InMotionAudio_InstrumentCase.wav",
    "case_handle": G + "InMotionAudio - Instrument Case/OBJLug_Handle_Movement15_InMotionAudio_InstrumentCase.wav",
    "suitcase_oc": G + "344 Audio - Antique Luggage/OBJLug_Suitcase Opening and Closing, Antique Suitcase_344 Audio_Antiques - Luggage_01.wav",
    "suitcase_lock": G + "344 Audio - Antique Luggage/OBJLug_Suitcase Being Locked, Antique Suitcase 1_344 Audio_Antiques - Luggage.wav",
    "lid": G + "344 Audio - Antique Small Metals/METLMvmt_  Opening Lid Of Antique Blowtorch_344 Audio_Antique Small Metals.wav",
    "lock_tinker": G + "344 Audio - Antique Small Metals/METLMvmt_  Tinkering Antique Lock_344 Audio_Antique Small Metals.wav",
    "counting": G + "Epic Stock Media - HD Lock And Mechanism Sound Design Kit/MACHMech_Mechanism Counting Machine Interact Loose Container Short 01_ESM_HDLM.wav",
    "tape_measure": G + "Epic Stock Media - HD Lock And Mechanism Sound Design Kit/MECHMisc_Tool Tape Measure Pull Retract Spring Slide Spin Long 07_ESM_HDLM.wav",
    "mech": G + "Epic Stock Media - HD Lock And Mechanism Sound Design Kit/MECHLtch_Click Deep Mechanism Latch Button Nearfield Thunk 02_ESM_HDLM.wav",
    "spring_tap": G + "Epic Stock Media - HD Lock And Mechanism Sound Design Kit/METLTonl_Item Spring Wire Impact Flick Top Clatter Light Tap Roll Handling Short 01_ESM_HDLM.wav",
    "cupholder": G + "344 Audio - Car Foley Vol. 1/VEHInt_CUP HOLDER, RELEASE 1_344 Audio_Car Foley Vol 1.wav",
    "switch_car": G + "344 Audio - Car Foley Vol. 1/VEHInt_LIGHTING CONTROL, RELEASE, HEADLIGHT FLASH_344 Audio_Car Foley Vol 1.wav",
    "carabiner": G + "344 Audio - Climbing Gear Foley Vol. 1/EQUISprt_Climbing Gear, Carabiner, Screwing Lock 01_344 Audio_Climbing Gear Foley Vol 1.wav",
    "seat_creak": G + "344 Audio - Cinema Experience Vol. 1/FOLYProp_Sitting Down, Creaky Seat, Squeaks 3_344 Audio_CInema Experience.wav",
    "basket": G + "InMotionAudio - Washing Basket Foley/FOLYMisc_WashingBasket_Pats&Movement43_InMotionAudio_WashingBasketFoley.wav",
    "coin_flip": G + "Cinematic Sound Design - Hybrid Game & UI Elements/Foley Coin Flip Single Fast.wav",
    "ting_coins": G + "Cinematic Sound Design - UI Interaction Elements/Ting Coins.wav",
    "coins_cal": X + "Varazuvi - California Foley/coins2.wav",
    "key_cal": X + "Varazuvi - California Foley/Key19.wav",
    "door_cal": X + "Varazuvi - California Foley/door28.wav",
    "coin_scrape3": X + "RDGSFX009 - Twisted Zither/ZITHER Coin Scrapes 03 CNTCT.wav",
    "coin_scrape4": X + "RDGSFX009 - Twisted Zither/ZITHER Coin Scrapes 04 U87.wav",
    "zither_pluck1": X + "RDGSFX009 - Twisted Zither/ZITHER String Plucks 01 CNTCT.wav",
    "zither_pluck10": X + "RDGSFX009 - Twisted Zither/ZITHER String Plucks 10 CNTCT.wav",
    "zither_mallet": X + "RDGSFX009 - Twisted Zither/ZITHER Mallet Hits 14 CNTCT.wav",
    "zither_brush": X + "RDGSFX009 - Twisted Zither/ZITHER Metal Brush Scrapes 04 CNTCT.wav",
    "shaker": X + "RDGSFX009 - Twisted Zither/ZITHER African Shaker Movements 01 U87.wav",
    "paper_bag": X + "RDGSFX007 - Rips and Tears v.2/RIPS AND TEARS Paper Bag Rips 05.wav",
    "craft_paper": X + "RDGSFX007 - Rips and Tears v.2/RIPS AND TEARS Craft Paper Rip 02.wav",
    "leather": X + "RDGSFX005 - Squeaks and Creaks_v2/SQUEAKS AND CREAKS Leather Jacket Creaks 05.M.wav",
    "floor_creak": X + "RDGSFX005 - Squeaks and Creaks_v2/SQUEAKS AND CREAKS Hardwood Floor Creaks Long 01.M.wav",
    "zipper": X + "Mechanical Wave - Foley Session 01/Zipper Case_VS 02.wav",
    "chain_drop": X + "Mechanical Wave - Foley Session 01/Chain Metal Drop On Floor_VS 02.wav",
    "can_drop": X + "Mechanical Wave - Foley Session 01/Aluminum Can Drop On Floor_VS 02.wav",
    "glasses": X + "Sound Ex Machina - Kitchen Sounds 1.2/Arranging Glasses 06.wav",
    "glass_small1": X + "Secret Source - 003 Jaws Of Life/JOL_0707_GlassImpact_02_COMP.wav",
    "glass_small2": X + "Secret Source - 003 Jaws Of Life/JOL_0753_GlassImpact_07_Senn8020.wav",
    "glass_beer": X + "Soundopolis - Glass Smash Full/Glass_Break_BeerBottle_702T_Fienup_002.wav",
    "glass_champ": X + "Soundopolis - Glass Smash Full/Glass_Break_ChampagneBottle_D50_Fienup_003.wav",
    "glass_vase": X + "Soundopolis - Glass Smash Full/Glass_Break_Vase_D50_Fienup_003.wav",
    "ice_cube": X + "Membrans - Ice Cold Sound Pack 01/Ice Cube In The Glass 09.wav",
    "ice_crackle": X + "Eiravaein Works - Vaeyan II/AeroratedIce,crackle,three,pulses,gurgling,dynamic,harsh,medium.M.wav",
    "ice_creak": X + "Mattia Cellotto - Crunch Mode/Ice,Creak,Sheet,Crunch,Step,Snow,Various10.wav",
    "frozen_celery": X + "Mattia Cellotto - Crunch Mode/Frozen,Celery,Crunch,Break,Ice,Sheet,Various01.wav",
    "iceblocks": X + "Eiravaein Works - Vaeyan I/IceBlocks,impact,cracked,tinypieces,scatter,slide,concrete,chunky,ambiance.M.wav",
    "glass_pane": X + "Soundopolis - Glass Smash Full/Glass_Break_Pane_702T_Fienup_005.wav",
    "freeze_shatter": G + "Epic Stock Media - Tower Defense Game/ICEBrk_Skill Freeze Whoosh Break Impact Layered Movement Shatter 03_ESM_TDG.wav",
    "ice_crush": G + "Alexander Kopeikin - 100 kHz Designed Ice/ice, block of ice crushed, heavy-015.wav",
    "ice_snap": G + "Alexander Kopeikin - 100 kHz Designed Ice/ice, crack, ice block snapping-001.wav",
    # doors, wood, stone, metal
    "door_bedroom": X + "Coll Anderson - House/EFX INT HOUSE DOOR Bedroom Wood O_C Close Medium 01.wav",
    "door_front": X + "Coll Anderson - House/EFX INT HOUSE DOOR Front O_C Far Soft 01.wav",
    "door_bulkhead": X + "Coll Anderson - House/EFX EXT Bulkhead Door O_C Close Med 04.wav",
    "cupboard": X + "Coll Anderson - House/EFX INT HOUSE Kitchen Cupbord O_C Close Medium 01.wav",
    "wood_creek": X + "Coll Anderson - House/EFX INT HOUSE Clean Wood Creek 01.wav",
    "light_switch": X + "Coll Anderson - House/EFX INT HOUSE Wall Light Switch Close 07.wav",
    "deadbolt": X + "TheLibrarybyEmptySea - Gateway Part1/hotel_door_metal_deadbolt_unlock_02.wav",
    "door_slide": X + "TheLibrarybyEmptySea - Gateway Part1/wood_door_viewing_slide_speakeasy_open_close_01.wav",
    "door_hinge": X + "TheLibrarybyEmptySea - Gateway Part1/patio_door_wood_glass_INT_hinge_creak_open_close_08.wav",
    "metal_lid": X + "TheLibrarybyEmptySea - Gateway Part1/bearproof_trashcan_metal_open_close_10.wav",
    "scree": X + "Mechanical Wave - Rock Brick and Dirt/Scree Rock_RBD 06.wav",
    "rock_drop": X + "Mechanical Wave - Rock Brick and Dirt/Drop Rock On Rock Debris_RBD 03.wav",
    "rock_hit": X + "Mechanical Wave - Rock Brick and Dirt/Hit Rock Debris_RBD 02.wav",
    "rock_smash": X + "Mechanical Wave - Rock Brick and Dirt/Smash Rock On Debris_RBD 04.wav",
    "brick": X + "Mechanical Wave - Rock Brick and Dirt/Debris Brick_RBD 02.wav",
    "shelf_hit2": X + "RDGSFX008 - The Metal Shelf/Metal Shelf Hit 02.wav",
    "shelf_hit10": X + "RDGSFX008 - The Metal Shelf/Metal Shelf Hit 10.wav",
    "shelf_scrape": X + "RDGSFX008 - The Metal Shelf/Metal Shelf Scrape 14.wav",
    "shelf_low": X + "RDGSFX008 - The Metal Shelf/Metal Shelf Low Movement 02.wav",
    "shelf_creak": X + "RDGSFX008 - The Metal Shelf/Metal Shelf Creaking 01.wav",
    "metal_moans": X + "RDGSFX008 - The Metal Shelf/Metal Moans 04.wav",
    "plate_bang": X + "Coll Anderson - Metal Plate/EFX SD Metal plate bang 01 B.M.wav",
    "pulley": X + "Secret Source - 001 Boat Pulley/BOAT_011-PU003_Med_Pull_Drop_Hang_w_3_Pound_Weight_ST.wav",
    "hammer_ext": X + "Soundopolis - Tools_Construction 01/Hammer_Multiple_Exterior_Fienup_013.wav",
    "anvil": X + "Eiravaein Works - Ilmarinen/Ilmarinen,blacksmith,forge,hammer,anvil,strike,loose,ringing,splash,iron,thin.M.wav",
    "smith_shop": X + "Eiravaein Works - Ilmarinen/Ilmarinen,blacksmith,forge,lighthammer,anvil,hotiron,rattle,taphammer,belts,gears,ambiance.wav",
    "quench": X + "Eiravaein Works - Ilmarinen/Ilmarinen,blacksmith,forge,hotiron,water,squelch,sizzle,rough,popping.M.wav",
    "march_mud": X + "Coll Anderson - Battle Crowd/EFX EXT GROUP Marching Puddle Mud 01.wav",
    "metal_steps": X + "Timothy McHugh -  Barefoot on Metal/FOOTSTEP - Metal Plate Walk Barefoot Male - 1.wav",
    # percussion and design
    "timpani": X + "Soundopolis - Percussion 01/Timpani_Hit_Fienup_001.wav",
    "banjo_drum": X + "Soundopolis - Percussion 01/Banjo_Drum_Hit_Fienup_016.wav",
    "bell_waiter": X + "Soundopolis - Percussion 01/Bell_Waiter_Fienup_001.wav",
    "gyro": X + "Soundopolis - Percussion 01/Gyro_Fienup_002.wav",
    "bells_near": G + "Ivo Vicic - Church Bells/04 Church Bells, Near Distance, In Church Tower-3 Different Bell 02.wav",
    "bells_far": G + "Ivo Vicic - Church Bells/25 Church Bells, Far Distance, Rural Soundscape Distant, Hills Ridge, Spring 02.wav",
    "braam": G + "Cinematic Sound Design - Ultra Transitions & Impacts/Transition Braam Slow Dark Creepy.wav",
    "horn_braam": G + "Jake Fielding - Cinematic Horn Braams/DSGNBram____Cinematic Horn Braam, Epic, Cinematic, Dark, Instrument, Huge-32.wav",
    "bass_fast": G + "344 Audio - Bass Drops & Downers Vol. 1/DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Bass Drops & Downers.wav",
    "bass_med": G + "344 Audio - Bass Drops & Downers Vol. 1/DSGNBass_Bass Drop & Downer Medium 04_344 Audio_Bass Drops & Downers.wav",
    "downer_rattle": G + "344 Audio - Bass Drops & Downers Vol. 3/DSGNBass_Rattling Downer 3_344 Audio_Bass Drops and Downers Vol 3.wav",
    "downer_tone": G + "344 Audio - Bass Drops & Downers Vol. 3/DSGNBass_Tone Downer (Reverb)_344 Audio_Bass Drops and Downers Vol 3.wav",
    "stinger11": X + "SoundMorph - Sinematic/Sinematic - Stingers_11.wav",
    "zenith": X + "SoundMorph - Bloody Nightmare/Bloody Nightmare - Zenith Stingers_22.wav",
    "lfo_thunder": X + "SoundMorph - Bloody Nightmare/Bloody Nightmare - Horror Impacts - LFO Thunder.wav",
    "risers": X + "SoundMorph - Sinematic/Sinematic - Risers_02.wav",
    "spellbound": G + "Alexander Kopeikin - Emotion and Magic/magic, drone, tension, spellbound, evanescence-002.wav",
    "astonish": G + "Alexander Kopeikin - Emotion and Magic/magic, energy flow, astonishment-001.wav",
    "light_spell": G + "Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms/MAGAngl_Magic Light Spell Enchantment Potion Effect Tonal Bright 03_ESM_FG2.wav",
    "shimmer": G + "Epic Stock Media - Strange Game Ambient Loops 3/MAGShim_Shimmer Loop Small Bell Metal Taps_ESM_SGA3.wav",
    "whisper": G + "Epic Stock Media - Halloween Game - Haunted House and Horror Audio Scare Kit/DSGNEthr_Jumpscare Vocal Aggressive Whisper Harsh Distortion 02_ESM_HALG.wav",
    "debris": G + "Cinematic Sound Design - Colossal Impacts/Woosh Debris.wav",
    "cut_sweep": G + "Cinematic Sound Design - Colossal Impacts/Impact Cut Sweep.wav",
    "transition_soft": X + "Alexander Kopeikin - Transitions HD/transition t04 soft 016.wav",
    "pop31": X + "Membrans - Pops Sound Pack 01/Pop 31.wav",
    "pop41": X + "Membrans - Pops Sound Pack 01/Pop 41.wav",
    "ember_loop": G + "Epic Stock Media - Synthesized Nature Loops and Sounds/FIREBurn_Loop Elements Fire Crackling Crunchy Flame Burn 03_ESM_SNLS.wav",
    "campfire": G + "Ivo Vicic - Campfire - Bonfire FX/24 Campfire, Dropping Fresh Pine Branches in Fire, Crackling, Sizzling Strong, Close 02.wav",
    "lighter": X + "Soundopolis - Foley Plus_Full/Lighter_Blue Flame_E_Light_Fienup_001.wav",
    "bubbles": X + "Soundopolis - Underwater/Underwater_Bubbles_Fienup_026.wav",
    "arc": G + "InMotionAudio - Arc/ELECArc_ArcDesign15_InMotionAudio_Arc.wav",
    "zaps": X + "Soundopolis - Sci-Fi Electric/Electrical_Current_MouthNoises_Fienup_001.wav",
    "metal_whoosh": G + "344 Audio - Elemental Palette Designed Vol. 1/METLMisc_Metal, Slow Whoosh, Rattle, Pass By x4 01_344 Audio_Elemental Palette Designed Vol 1.wav",
    "wind_rush": G + "344 Audio - Elemental Palette Designed Vol. 1/WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audio_Elemental Palette Designed Vol 1.wav",
    # whooshes and weapons
    "slide06": X + "Coll Anderson - Sliding Whoosh By/EFX SD Sliding Whoosh By 06.wav",
    "slide15": X + "Coll Anderson - Sliding Whoosh By/EFX SD Sliding Whoosh By 15.wav",
    "swish02": X + "Mechanical Wave - Hits Whoosh/Action Swish_HW 02.wav",
    "fast_swish": X + "Mechanical Wave - Hits Whoosh/Fast Action Swish_HW 05.wav",
    "pole": X + "Soundopolis - Gore Toolkit HD/Whoosh_Swing_Fishing Pole_Full_Fienup_CLASSIC_001.wav",
    "knife_swing4": X + "Timothy McHugh - Gorification [HD]/gore - metal knife swing - 4.wav",
    "shing": X + "Soundopolis - Blades/Knife_Sword_Shing_Fienup_001.wav",
    "knife_ring": X + "Timothy McHugh - Gorification [HD]/gore - large metal knife ring - 8.wav",
    "muted_ring": X + "Timothy McHugh - Gorification [HD]/gore - large metal knife muted ring - 13.wav",
    "sword_slide": G + "344 Audio - Historical Weapons Vol. 2/WEAPSwrd_Sword Slide Cuts, Metallic, Impact CM4 2_344 Audio_Medieval Weapons Vol 2.wav",
    "dd_swing": G + "David Dumais Audio - Melee Weapons Sound Effects Pack 2/SWSH_SWING IMPACTS Quick Heavy Weapon Swing To Thud Impact Var 01_DDUMAIS_MWP2.wav",
    "metal_hit": G + "David Dumais Audio - Melee Weapons Sound Effects Pack 2/METLImpt_METAL SWING HIT Weapon Swing To Metallic Body Impact And Resonant Tail 01_DDUMAIS_MWP2.wav",
    "punch_body": G + "344 Audio - Cinematic Fight Vol. 1/FGHTImpt_4 x Punch, Body 02_344 Audio_Cinematic Fight Vol 1.wav",
    "thud_soft4": X + "Timothy McHugh - Gorification [HD]/gore - wood beating flesh wet blood splat - soft - 4.wav",
    "thud_med11": X + "Timothy McHugh - Gorification [HD]/gore - wood beating flesh wet blood splat - medium - 11.wav",
    "flesh_cut": X + "Soundopolis - Gore Toolkit HD/Flesh_Cut_Watermelon_Fienup_CLASSIC_001.wav",
    "punch_spurt": X + "Soundopolis - Gore Toolkit HD/Punch_Spurt Blood_Fienup_001.wav",
    "bramble": X + "Mechanical Wave - Vegetable Massacres/Break and Crack_VM 03.wav",
    "veg_tear": X + "Mechanical Wave - Vegetable Massacres/Tear and Break_VM 12.wav",
    "veg_juicy": X + "Mechanical Wave - Vegetable Massacres/Juicy Burst_VM 03.wav",
    "veg_drench": X + "Mechanical Wave - Vegetable Massacres/Drenched Manipulation_VM 03.wav",
    "leaves": X + "Mattia Cellotto - Crunch Mode/Bread,Pizza,Curst,Crunch,Focaccia,Baked,Burnt,Various02.wav",
    "celery": X + "Mattia Cellotto - Crunch Mode/Celery,Bite,Crunch,Slow,Bone,Break,Stick,Creak,Various07.wav",
    "crepitus": X + "Eiravaein Works - Crepitus/Crepitus,fingers,flex,pop,snap,crack,singles,variety.M.wav",
    "knuckles": X + "Eiravaein Works - Crepitus/Crepitus,knuckles,hand,multiple,dense,deep.M.wav",
    "slime05": X + "Mattia Cellotto - The Borax Experiment/Borax,Impact,Slime,Gore,Various05.wav",
    "slime16": X + "Mattia Cellotto - The Borax Experiment/Borax,Impact,Slime,Gore,Various16.wav",
    "slime63": X + "Mattia Cellotto - The Borax Experiment/Borax,Impact,Slime,Gore,Various63.wav",
    "slime_m13": X + "Mattia Cellotto - The Borax Experiment/Gore,Slime,Creature,Meat,Blood,Short,Movement,Various13.wav",
    "slime_m45": X + "Mattia Cellotto - The Borax Experiment/Gore,Slime,Creature,Meat,Blood,Short,Movement,Various45.wav",
    "slime_m56": X + "Mattia Cellotto - The Borax Experiment/Gore,Slime,Creature,Meat,Blood,Short,Movement,Various56.wav",
    "jelly": X + "Mattia Cellotto - The Borax Experiment/Jelly,Movement,Gore,Liquid,Splat,Impact,Slime,Various09.wav",
    "gristle": X + "Coll Anderson - Gore/EFX SD Flesh Pry Gristle 05.wav",
    # voices
    "v_m_yell": G + "344 Audio - Anime Fight Voices Vol. 1/VOXMale_Male Adventurer, Active Yell 19_344 Audio_Anime Fight Voices.wav",
    "v_m_aiyah": G + "344 Audio - Anime Fight Voices Vol. 1/VOXMale_Warrior Opponent Attack, 'Ai yah' 2_344 Audio_Anime Fight Voices.wav",
    "v_m_boxer": G + "344 Audio - Anime Fight Voices Vol. 1/VOXMale_Boxer Level Up 1_344 Audio_Anime Fight Voices.wav",
    "v_f_breaths": G + "344 Audio - Anime Fight Voices Vol. 2/VOXFem_Anime, Adult Warrior Breaths 40_344 Audio_Anime Fight Voices Vol 2.wav",
    "v_f_exhale": G + "344 Audio - Anime Fight Voices Vol. 2/VOXFem_Anime, Schoolgirl Fight Exhale 15_344 Audio_Anime Fight Voices Vol 2.wav",
    "v_f_yell": G + "344 Audio - Anime Fight Voices Vol. 2/VOXFem_Anime, Warrior Elf Princess Aggressive Yell_344 Audio_Anime Fight Voices Vol 2_14.wav",
    "v_f_idle": G + "Epic Stock Media - AAA Game Character British Female Detective/HMNBrth_British Detective Breathing Vocal Female Idle Annoyed Breath Grunt_ESM_AAAGCBFD.wav",
    "v_f_dying": G + "Epic Stock Media - AAA Game Character British Female Detective/VOXReac_British Detective Pain Vocal Female Dying High Grunt Breath_ESM_AAAGCBFD.wav",
    "v_f_weep": G + "Epic Stock Media - AAA Game Character British Female Detective/VOXCry_British Detective Crying Vocal Female Low Energy Weep_ESM_AAAGCBFD.wav",
    "v_m_gasp": G + "Epic Stock Media - AAA Game Character Police Officer/HMNBrth_Police Officer Gasp Vocal Male Shocked Alert 1.wav",
    "v_m_cough": G + "Epic Stock Media - AAA Game Character Police Officer/HMNCough_Police Officer Cough Vocal Male 11.wav",
    "v_m_pant": G + "SoundBits - Vox Hominis - Human Effort Voices/HMNBrth_Panting Male 02 04_SNDBTS_VH.wav",
    "v_orc": G + "Epic Stock Media - Humanoid Creatures Vol 4 - Monstrous and Undead Creature Vocalization Sound Sets/CREAHmn_Designed Orc Male Attack Long Heavy Hit Charged Up 03_ESM_HC4.wav",
    "v_seabeast": G + "Epic Stock Media - Humanoid Creatures Vol 4 - Monstrous and Undead Creature Vocalization Sound Sets/CREAMnstr_Designed Sea Beast Creature Pain Intense Yell Long 04_ESM_HC4.wav",
    "v_squeal_inhale": G + "Epic Stock Media - Humanoid Creatures Vol 4 - Monstrous and Undead Creature Vocalization Sound Sets/HMNBrth_Construction Kit Male Screeching Breath Inhale Weak Squeal 05_ESM_HC4.wav",
    "v_flutter_death": G + "Epic Stock Media - Humanoid Creatures Vol 4 - Monstrous and Undead Creature Vocalization Sound Sets/VOXReac_Construction Kit Male Flutter Death Vocal Stuttered Long 05_ESM_HC4.wav",
    "v_exhale": G + "SoundBits - Vox Bestiae - Source Elements/CREAHmn_Violent Humanoid Creature Exhale Short 4_SNDBTS_VB-SE.wav",
    "v_ethereal": G + "SoundBits - Vox Bestiae - Source Elements/CREAEthr_Ethereal Entity Grim Pain Long 4_SNDBTS_VB-SE.wav",
    "v_aquatic": G + "SoundBits - Vox Bestiae - Source Elements/CREAAqua_Aquatic Creature Gurgling 2_SNDBTS_VB-SE.wav",
    "v_insect": G + "SoundBits - Vox Bestiae - Source Elements/CREAInsc_Insectoid Creature Tremble Attack Long 1_SNDBTS_VB-SE.wav",
    "v_werewolf": G + "Epic Stock Media - Halloween Game - Haunted House and Horror Audio Scare Kit/CREABeast_Creature Werewolf Growl Menacing Monstrous 06_ESM_HALG.wav",
    "v_trex": G + "344 Audio - Dinosaurs Vol. 1/ANMLRept_T Rex_344 Audio_Dinosaurs.wav",
    "v_raptor": G + "344 Audio - Dinosaurs Vol. 1/ANMLRept_Raptor Flair_344 Audio_Dinosaurs.wav",
    "v_hatchling": G + "344 Audio - Dinosaurs Vol. 1/ANMLRept_Hatchling Calling Out_344 Audio_Dinosaurs.wav",
    "v_herbivore": G + "344 Audio - Dinosaurs Vol. 2/ANMLRept_Large Herbivore Roar 01_344 Audio_Dinosaurs Vol 2.wav",
    "v_dog_barks": G + "344 Audio - Dog Vocalisations Vol. 1/ANMLDog_Dog Barks, Multiple, Indoors, Perspective,_344 Audio_Dog Vocalisations_02.wav",
    "v_dog_grunt": G + "344 Audio - Dog Vocalisations Vol. 1/ANMLDog_Dog Shuffle, Grunt, Movement, Lying Down_344 Audio_Dog Vocalisations.wav",
    "v_dog_growl": X + "Coll Anderson - Dog/EFX INT Dog Growl 33 A.M.wav",
    "v_dog_snarl": X + "Coll Anderson - Dog/EFX INT Dog Snarling 24 C.wav",
    "v_dog_whimper6": X + "Coll Anderson - Dog/EFX INT Dog Wimper 06 A.M.wav",
    "v_dog_whimper26": X + "Coll Anderson - Dog/EFX INT Dog Wimper 26 A.M.wav",
    "v_mutt": X + "Coll Anderson - Dog/EFX INT Mutt Growl 42 B.wav",
    "v_zombie02": X + "Coll Anderson - Monster Zombie Vocal/EFX SD Aggressive Zombie 02 C.wav",
    "v_zombie32": X + "Coll Anderson - Monster Zombie Vocal/EFX SD Aggressive Zombie 32 C.wav",
    "v_zombie34": X + "Coll Anderson - Monster Zombie Vocal/EFX SD Aggressive Zombie 34 C.wav",
    "v_fem_creature": X + "Coll Anderson - Monster Zombie Vocal/EFX SD Female Ragging Creature 03 A.wav",
    "v_monster11": X + "Coll Anderson - Monster Zombie Vocal/EFX SD Monster Voices 11 A.wav",
    "v_rage13": X + "Coll Anderson - Monster Zombie Vocal/EFX SD Rage Monster 13 B.wav",
    "v_pig_snort": X + "Coll Anderson - Pig/EFX SD Pig 02 Snort 18.wav",
    "v_pig_sq8": X + "Coll Anderson - Pig/EFX SD Pig 07 Squeal 08.wav",
    "v_pig_sq3": X + "Coll Anderson - Pig/EFX SD Pig 08 Squeal 03.wav",
    "v_epona_bark": X + "Eiravaein Works - Epona/Epona,bark,light,vocalization,light,wavering.M.wav",
    "v_epona_chatter": X + "Eiravaein Works - Epona/Epona,bark,vocalization,light,close,complaining,choppy,elongated,teeth clicks.M.wav",
    "v_epona_agitated": X + "Eiravaein Works - Epona/Epona,barks,taper,vocalization,inhale,agitated.M.wav",
    "v_epona_growl": X + "Eiravaein Works - Epona/Epona,growling,gutteral,turning toward,exhale.M.wav",
    "v_epona_whine": X + "Eiravaein Works - Epona/Epona,vocalizations,medium,nasal,whiny,playful,wavering,elongated.M.wav",
    "v_mon20": X + "Membrans - Monster Pack 01/Monster 20.wav",
    "v_mon31": X + "Membrans - Monster Pack 01/Monster 31.wav",
    "v_alien": X + "RDGSFX002 - Creatures/Alien Creature 3.M.wav",
    "v_combo13": X + "RDGSFX002 - Creatures/Creature Combo 13.M.wav",
    "v_roar13": X + "RDGSFX002 - Creatures/Creature Roar 13.M.wav",
    "v_screech12": X + "RDGSFX002 - Creatures/Creature Screeches 12.M.wav",
    "v_growl14": X + "RDGSFX002 - Creatures/Growl Dry 14.M.wav",
    "v_hiss11": X + "RDGSFX002 - Creatures/Hisses Dry 11.M.wav",
    "v_hiss16": X + "RDGSFX002 - Creatures/Hisses Dry 16.M.wav",
    "v_chiss4": X + "RDGSFX002 - Creatures/Creature Hiss 4.M.wav",
    "v_roar5": X + "RDGSFX002 - Creatures/Roar Dry 5.M.wav",
    "v_groany": X + "TheLibrarybyEmptySea - SeaMonsters 2/TheLibrarybyMTC_GroanyMonster_Pain_118_96k.wav",
    "v_growl_effort": X + "TheLibrarybyEmptySea - SeaMonsters 2/TheLibrarybyMTC_GrowlMonster_Effort_92_96k.wav",
    "v_growl_roar": X + "TheLibrarybyEmptySea - SeaMonsters 2/TheLibrarybyMTC_GrowlMonster_Roar_26_96k.wav",
    "v_screech_roar": X + "TheLibrarybyEmptySea - SeaMonsters 2/TheLibrarybyMTC_ScreechMonster_Roar_34_96k.wav",
    "v_tiny_pain": X + "TheLibrarybyEmptySea - SeaMonsters 2/TheLibrarybyMTC_TinyMonster_Pain_199_96k.wav",
    "v_dragon_huff": X + "Varazuvi - Hollywood Dragons/Dragon Long Huff 2.wav",
    "v_dragon_flutter": X + "Varazuvi - Hollywood Dragons/Dragon Mouth Flutter 2.wav",
    "v_dragon_roar": X + "Varazuvi - Hollywood Dragons/Dragon Roaring 4.wav",
    "v_dragon_short": X + "Varazuvi - Hollywood Dragons/Dragon Short Huff.wav",
    "v_whale_low": X + "Varazuvi - Underwater Whale/Whale Call Low (echo) 9.wav",
    "v_whale_mid": X + "Varazuvi - Underwater Whale/Whale Call Mid (echo) 8.wav",
    "ants": X + "Varazuvi - Natural Variety/Insect-Ants.wav",
    "bugs": X + "Soundopolis - Sci-Fi Electric/Texture_Alien_Bugs_Fienup_003.wav",
    "uw_breath": X + "Soundopolis - Underwater/Underwater_Breathing_Fienup_002.wav",
    "uw_bubbles_deep": X + "Soundopolis - Underwater/Underwater_Bubbles_Deep_Fienup_016.wav",
    "water_hit": G + "Epic Stock Media - Elemental Mutation Whooshes and Impacts/WATRImpt_Impact Water Deep Submerge Bubble Drown Ship Hit 05_ESM_EMWI.wav",
    "fire_whoosh": G + "Epic Stock Media - Elemental Mutation Whooshes and Impacts/FIREWhsh_Whoosh Fire Deep Growl Monster Saturated Crisp 03_ESM_EMWI.wav",
    "whistle_drone": G + "InMotionAudio - The Death Whistle/CREAEthr_Aztec Death Whistle Drone_05_IMA_Death Whistle Samples.wav",
    "whistle_dry": G + "InMotionAudio - The Death Whistle/CREAEthr_Aztec Death Whistle DryPitch12_IMA_Death Whistle Samples.wav",
    "robo_joints": X + "TheLibrarybyEmptySea - Robobiotics/TheLibrarybyMTC_Robo_Foley_Joints_Mvmt_002.wav",
    "robo_hatch": X + "TheLibrarybyEmptySea - Robobiotics/TheLibrarybyMTC_Robo_Metal_HatchDeep_006.wav",
    "robo_servo": X + "TheLibrarybyEmptySea - Robobiotics/TheLibrarybyMTC_Robo_Servo_PowerWindow_035.wav",
    "mech_step1": X + "SoundMorph - Robotic Lifeforms/footstep_a_mech_mega_01.wav",
    "mech_step2": X + "SoundMorph - Robotic Lifeforms/footstep_a_mech_mega_02.wav",
    "tiny_bot": X + "SoundMorph - Robotic Lifeforms/mechanism_tiny_bot_layer_05.wav",
    "power_move": X + "SoundMorph - Robotic Lifeforms/power_move_mech_18.wav",
    "servo_ice": X + "SoundMorph - Robotic Lifeforms/servo_ice_lense_04.wav",
    "moan_screech": G + "The Noisery - Moaning Metal/DSGNTonl_Designed Metal Bowed Screech Tonal Reverb 7_The Noisery_Moaning Metal.wav",
    "moan_thud": G + "The Noisery - Moaning Metal/DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_The Noisery_Moaning Metal.wav",
    "moan_scrape": G + "The Noisery - Moaning Metal/DSGNTonl_Metal Scrape Low Tonal LFE 4_The Noisery_Moaning Metal.wav",
    "stone_grind": X + "Mechanical Wave - Rock Brick and Dirt/Scree Rock_RBD 06.wav",
}

# ------------------------------------------------------------------------------------------------- cutting
_a, _segs = {}, {}


def src(key):
    rel = S[key]
    if rel not in _a:
        p = catalog.local_path(rel)
        if p is None:
            raise FileNotFoundError(rel)
        _a[rel] = dsp.load(p)
    return _a[rel]


def segs(key, lo=0.05, hi=1.0, floor_db=-24.0, drop_db=-30.0, pre=0.005):
    """The distinct sounds in a source: from each onset to where it falls drop_db under its own peak (at most hi s),
    keeping pieces at least lo s long and within floor_db of the loudest piece. Loudest first."""
    k = (key, lo, hi, floor_db, drop_db)
    if k in _segs:
        return _segs[k]
    a = src(key)
    on = list(dsp.onsets(a)) or [0]
    env = np.convolve(np.abs(a).max(0), np.ones(480) / 480, "same")
    out = []
    for i, o in enumerate(on):
        e = on[i + 1] if i + 1 < len(on) else a.shape[1]
        e = min(e, o + int(hi * SR))
        if e - o < 32:
            continue
        seg = env[o:e]
        ip = int(seg.argmax())
        pk = float(seg[ip])
        below = np.where(seg[ip:] < pk * 10 ** (drop_db / 20))[0]
        end = o + ip + (int(below[0]) if len(below) else len(seg) - ip)
        if (end - o) / SR < lo:
            continue
        out.append((pk, [round(max(0, o / SR - pre), 4), round(end / SR, 4)]))
    if not out:
        out = [(1.0, [0.0, min(hi, a.shape[1] / SR)])]
    top = max(p for p, _ in out)
    keep = [r for p, r in sorted(out, key=lambda x: -x[0]) if 20 * np.log10(p / top + 1e-9) >= floor_db]
    _segs[k] = keep
    return keep


def pick(key, n=4, **kw):
    """n cuts for n takes, spread over the source's distinct sounds (the loudest ones first)."""
    s = segs(key, **kw)
    if len(s) >= n:
        step = len(s) / n
        return [s[int(i * step)] for i in range(n)] if len(s) > 2 * n else s[:n]
    return [s[i % len(s)] for i in range(n)]


def L(key, region=None, gain=0.0, pitch=(-1, 1), chain=(), start=0.0, **kw):
    d = {"src": S[key] if key in S else key, "gain_db": gain, "pitch": list(pitch), "chain": list(chain),
         "start": start}
    if isinstance(region, list) and region and isinstance(region[0], list):
        d["regions"] = region
    elif region is not None:
        d["region"] = region
    d.update(kw)
    return d


def A(path, region=None, gain=0.0, pitch=(0, 0), chain=(), start=0.0, **kw):
    """A finished game sound as a layer."""
    return L("asset:" + path, region, gain, pitch, chain, start, **kw)


def Iv(inst, notes, shifts, **kw):
    """The same sampler figure once per take, each take transposed by its shift (semitones), so takes differ."""
    return [I(inst, [[a, b, m + sh, v] for a, b, m, v in notes], only=[i], **kw) for i, sh in enumerate(shifts)]


def I(inst, notes, gain=0.0, dur=1.5, ring=1.0, chain=(), start=0.0, sustain=True, **kw):
    """Orchestral sampler notes: [start s, length s, midi, velocity]."""
    d = {"inst": inst, "notes": notes, "gain_db": gain, "dur": dur, "ring": ring, "chain": list(chain),
         "start": start, "sustain": sustain}
    d.update(kw)
    return d


env = lambda a, h, d, c=1.5: {"fx": "env", "attack": a, "hold": h, "decay": d, "curve": c}  # noqa: E731
hp = lambda hz: {"fx": "hpf", "hz": hz}  # noqa: E731
lp = lambda hz: {"fx": "lpf", "hz": hz}  # noqa: E731
REV = {"fx": "reverse"}
rv = lambda room=0.3, wet=0.12: {"fx": "reverb", "room": room, "damp": 0.6, "wet": wet, "dry": 1.0}  # noqa: E731


# ------------------------------------------------------------------------------------------------- descriptions
def descriptions():
    d = {}
    md = open(os.path.join(HERE, "SFX_DESCRIPTIONS.md"), encoding="utf-8").read()
    for m in re.finditer(r"^\| `([^`]+)` \| (.+?) \|$", md, re.M):
        d[m.group(1)] = m.group(2).strip()
    return d


DESC = descriptions()
INV = json.load(open(os.path.join(os.path.dirname(os.path.dirname(HERE)), "data", "audio_events.json"),
                     encoding="utf-8"))["events"]


def R(ev, layers, lufs=None, max_len=1.0, variants=4, seed=None, chain=(), fade=0.05, tail=0.2, note=None):
    bus = INV.get(ev, {}).get("bus", "SFX").lower()
    if lufs is None:
        lufs = {"ui": -20.0, "voice": -18.0}.get(bus, -16.0)
    return {"event": ev, "bus": bus, "variants": variants, "seed": seed or (int(__import__("hashlib").md5(ev.encode()).hexdigest()[:6], 16) % 997 + 3),
            "lufs": lufs, "note": note or DESC.get(ev, ""), "layers": layers,
            "chain": [hp(60)] + list(chain) + [{"fx": "comp", "thresh": -18, "ratio": 2.5, "attack": 4, "release": 80}],
            "tail": tail, "max_len": max_len, "fade_out": fade, "by": "sfx_rest"}


# ------------------------------------------------------------------------------------------------- the sounds
def build():
    B = {}
    TELL = -21.0
    # 1. wind-ups: motion only, quiet, 0.2-0.35 s
    W = -20.0
    B["act"] = R("act", [L("cloth24", pick("cloth24", lo=0.12, hi=0.35), 0, (-2, 1), [hp(150), env(0.03, 0.08, 0.12)]),
                         L("leather", pick("leather", lo=0.1, hi=0.3), -8, (-2, 0), [hp(200), env(0.02, 0.05, 0.1)])],
                 lufs=W, max_len=0.35)
    B["act.swing"] = R("act.swing", [L("slide15", pick("slide15", lo=0.15, hi=0.35), 0, (-4, -2), [hp(120), lp(5000), env(0.12, 0.05, 0.08)]),
                                     L("leather", pick("leather", lo=0.08, hi=0.2), -7, (-2, 0), [hp(200), env(0.01, 0.04, 0.08)])],
                       lufs=W, max_len=0.35)
    B["act.cleave"] = R("act.cleave", [L("slide06", pick("slide06", lo=0.2, hi=0.4), 0, (-6, -4), [hp(90), lp(3500), env(0.18, 0.05, 0.08)]),
                                       L("leather", pick("leather", lo=0.08, hi=0.2), -6, (-3, -1), [hp(200), env(0.01, 0.04, 0.1)])],
                        lufs=W, max_len=0.4)
    B["act.stab"] = R("act.stab", [L("fast_swish", pick("fast_swish", lo=0.08, hi=0.2), 0, (1, 3), [hp(400), lp(7000), env(0.04, 0.03, 0.06)]),
                                   L("knife_swing4", [0.1, 0.35], -8, (0, 2), [hp(300), env(0.02, 0.03, 0.06)])],
                      lufs=W, max_len=0.25)
    B["act.thrust"] = R("act.thrust", [L("swish02", pick("swish02", lo=0.15, hi=0.32), 0, (0, 2), [hp(300), lp(6500), env(0.15, 0.03, 0.06)])],
                        lufs=W, max_len=0.32)
    B["act.lash"] = R("act.lash", [L("pole", [0.0, 0.3], 0, (2, 4), [hp(500), lp(7000), env(0.1, 0.05, 0.08)])],
                      lufs=W, max_len=0.3)
    B["act.slam"] = R("act.slam", [L("wind_rush", "slice:0:5", 0, (-8, -5), [hp(60), lp(2000), env(0.25, 0.05, 0.08)], len=0.4),
                                   L("shelf_low", "slice:0:8", -8, (-6, -3), [hp(80), lp(1500), env(0.2, 0.05, 0.1)], len=0.4)],
                      lufs=W, max_len=0.45)
    B["act.throw"] = R("act.throw", [L("fast_swish", pick("fast_swish", lo=0.08, hi=0.2), 0, (0, 2), [hp(300), lp(6000), env(0.04, 0.03, 0.06)]),
                                     L("fast_swish", pick("fast_swish", lo=0.08, hi=0.2)[::-1], -3, (2, 4), [hp(400), lp(6000), env(0.03, 0.02, 0.08)], start=0.11)],
                       lufs=W, max_len=0.35)
    B["act.bite"] = R("act.bite", [L("v_exhale", [0.0, 0.25], 0, (-7, -5), [hp(80), lp(4000), REV, env(0.12, 0.05, 0.05)]),
                                   L("seat_creak", pick("seat_creak", lo=0.08, hi=0.25), -8, (-8, -5), [hp(150), lp(3000), env(0.02, 0.05, 0.08)], start=0.08)],
                      lufs=W, max_len=0.33)
    B["act.claw"] = R("act.claw", [L("fast_swish", pick("fast_swish", lo=0.08, hi=0.2), 0, (-1, 1), [hp(400), lp(6000), env(0.04, 0.03, 0.06)]),
                                   L("zither_brush", pick("zither_brush", lo=0.06, hi=0.18), -6, (-3, 0), [hp(800), lp(5000), env(0.01, 0.03, 0.06)], start=0.1)],
                      lufs=W, max_len=0.3)
    B["act.grab"] = R("act.grab", [L("cloth29", pick("cloth29", lo=0.1, hi=0.25), 0, (-1, 1), [hp(200), env(0.03, 0.05, 0.08)]),
                                   L("cloth_pat", pick("cloth_pat", lo=0.05, hi=0.15), -4, (-2, 0), [hp(200), env(0, 0.03, 0.06)], start=0.15)],
                      lufs=W, max_len=0.3)
    B["act.pinch"] = R("act.pinch", [L("knuckles", pick("knuckles", lo=0.03, hi=0.1), 0, (2, 5), [hp(500), env(0, 0.02, 0.04)]),
                                     L("knuckles", pick("knuckles", lo=0.03, hi=0.1)[::-1], -2, (3, 6), [hp(500), env(0, 0.02, 0.04)], start=0.09),
                                     L("fast_swish", pick("fast_swish", lo=0.06, hi=0.15), -8, (2, 4), [hp(800), env(0.02, 0.02, 0.05)], start=0.16)],
                       lufs=W, max_len=0.3)
    B["act.reel"] = R("act.reel", [L("tape_measure", "slice:0.2:3.5", 0, (-3, 0), [hp(200), lp(7000), env(0.02, 0.15, 0.08)], len=0.3),
                                   L("pulley", "slice:1:30", -6, (-2, 0), [hp(150), env(0.03, 0.1, 0.1)], len=0.3)],
                      lufs=W, max_len=0.35)
    B["act.raise"] = R("act.raise", [L("cloth24", pick("cloth24", lo=0.15, hi=0.35), 0, (-1, 1), [hp(150), env(0.1, 0.05, 0.1)]),
                                     L("light_spell", [0.0, 0.4], -12, (-7, -5), [hp(300), lp(5000), env(0.2, 0.05, 0.1)])],
                       lufs=W, max_len=0.38)
    B["act.cast"] = R("act.cast", [L("astonish", "slice:2:18", 0, (-5, -3), [hp(200), lp(6000), env(0.2, 0.05, 0.08)], len=0.35),
                                   L("cloth29", pick("cloth29", lo=0.1, hi=0.25), -8, (-1, 1), [hp(200), env(0.05, 0.05, 0.08)])],
                      lufs=W, max_len=0.35)
    B["act.ring"] = R("act.ring", [L("spring_tap", "slice:0.5:30", 0, (-3, 0), [hp(400), lp(8000), env(0.02, 0.1, 0.1)], len=0.3),
                                   L("bell_waiter", [0.0, 0.5], -12, (-5, -3), [hp(500), lp(6000), env(0.05, 0.05, 0.15)], start=0.1)],
                      lufs=W, max_len=0.35)
    B["act.wail"] = R("act.wail", [L("v_squeal_inhale", pick("v_squeal_inhale", lo=0.15, hi=0.35), 0, (-2, 0), [hp(200), lp(6000), env(0.05, 0.1, 0.08)])],
                      lufs=W, max_len=0.35)
    B["act.block"] = R("act.block", [L("case_handle", pick("case_handle", lo=0.08, hi=0.25), 0, (-3, -1), [hp(150), env(0.01, 0.05, 0.1)]),
                                     L("leather", pick("leather", lo=0.08, hi=0.2), -4, (-2, 0), [hp(200), env(0.01, 0.04, 0.08)], start=0.1)],
                       lufs=W, max_len=0.33)

    # 2. combat states
    B["hit"] = R("hit", [A("hit/blunt/blunt_03.wav", None, 0, (0, 0))], lufs=-19.5, max_len=0.6, variants=1)
    B["hit.zero"] = R("hit.zero", [L("punch_body", pick("punch_body", lo=0.1, hi=0.3), 0, (-4, -2), [hp(90), lp(1500), env(0, 0.03, 0.15)]),
                                   L("cloth_pat", pick("cloth_pat", lo=0.05, hi=0.15), -6, (-3, -1), [hp(150), lp(3000), env(0, 0.02, 0.08)])],
                      lufs=-22, max_len=0.3)
    B["block.gain"] = R("block.gain", [L("wood_piece", pick("wood_piece", lo=0.05, hi=0.2), 0, (-7, -5), [hp(120), lp(5000), env(0, 0.03, 0.12)]),
                                       L("leather", pick("leather", lo=0.1, hi=0.3), -5, (-2, 0), [hp(200), env(0.01, 0.06, 0.1)], start=0.06)],
                        lufs=-19, max_len=0.4)
    B["armor.gain"] = R("armor.gain", [L("shelf_hit2", pick("shelf_hit2", lo=0.1, hi=0.4), 0, (-3, -1), [hp(150), lp(7000), env(0, 0.05, 0.25)]),
                                       L("shelf_hit10", pick("shelf_hit10", lo=0.1, hi=0.4), -4, (-2, 0), [hp(200), lp(7000), env(0, 0.05, 0.2)], start=0.12),
                                       L("chain_drop", [0.18, 0.5], -10, (-2, 0), [hp(400), env(0, 0.05, 0.15)], start=0.05)],
                        lufs=-18, max_len=0.6)
    B["dodge"] = R("dodge", [L("fast_swish", pick("fast_swish", lo=0.08, hi=0.25), 0, (1, 3), [hp(300), lp(7000), env(0.02, 0.05, 0.1)]),
                             L("cloth_pat", pick("cloth_pat", lo=0.05, hi=0.15), -6, (0, 2), [hp(200), env(0, 0.02, 0.06)], start=0.12)],
                   lufs=-18, max_len=0.35)
    B["riposte"] = R("riposte", [L("shing", [P for P in pick("shing", lo=0.1, hi=0.5)], 0, (0, 2), [hp(500), lp(10000), env(0, 0.05, 0.2)]),
                                 L("sword_slide", [[4.32, 4.6]], -3, (0, 2), [hp(400), env(0, 0.03, 0.15)], start=0.14)],
                     lufs=-17, max_len=0.5)
    B["thorns"] = R("thorns", [L("bramble", pick("bramble", lo=0.06, hi=0.2), 0, (0, 2), [hp(400), env(0, 0.03, 0.1)]),
                               L("crepitus", pick("crepitus", lo=0.03, hi=0.1), -4, (-2, 0), [hp(600), env(0, 0.02, 0.05)], start=0.05)],
                     lufs=-18, max_len=0.3)
    B["stun"] = R("stun", [L("wood_piece", pick("wood_piece", lo=0.05, hi=0.2), 0, (-10, -8), [hp(80), lp(3000), env(0, 0.03, 0.1)]),
                           L("bell_waiter", [0.0, 1.0], -8, (-2, 0), [hp(400), lp(6000), {"fx": "chorus", "rate": 6, "depth": 0.6, "mix": 0.6}, env(0, 0.2, 0.5)], start=0.03)],
                   lufs=-18, max_len=0.8)
    B["frozen"] = R("frozen", [L("ice_crackle", "slice:0:6.5", 0, (-2, 0), [hp(300), env(0.05, 0.25, 0.25)], len=0.6),
                               L("ice_creak", pick("ice_creak", lo=0.1, hi=0.3), -5, (-3, -1), [hp(200), env(0, 0.05, 0.15)], start=0.4)],
                     max_len=0.8)
    B["shatter"] = R("shatter", [L("glass_vase", pick("glass_vase", lo=0.2, hi=0.6), 0, (0, 2), [hp(300), lp(10000), env(0, 0.05, 0.35)]),
                                 L("iceblocks", pick("iceblocks", lo=0.1, hi=0.3), -4, (-2, 0), [hp(200), env(0, 0.03, 0.2)])],
                     max_len=0.6)
    B["move"] = R("move", [L("march_mud", "slice:1:60", 0, (-1, 1), [hp(100), lp(6000), env(0.03, 0.3, 0.12)], len=0.5),
                           L("chain_drop", [0.2, 0.45], -14, (-2, 0), [hp(500), env(0.02, 0.05, 0.1)], start=0.1)],
                   lufs=-20, max_len=0.5)
    B["summon"] = R("summon", [L("risers", [0.0, 0.9], 0, (-2, 0), [hp(80), lp(4000), env(0.5, 0.1, 0.2)]),
                               L("rock_drop", pick("rock_drop", lo=0.2, hi=0.6), -4, (-3, -1), [hp(100), env(0, 0.05, 0.3)], start=0.75)],
                     max_len=1.3)
    B["death.foe"] = R("death.foe", [L("case_down", pick("case_down", lo=0.1, hi=0.4), 0, (-8, -6), [hp(70), lp(3000), env(0, 0.05, 0.3)]),
                                     L("thud_med11", [0.0, 0.5], -3, (-4, -2), [hp(70), lp(1800), env(0, 0.05, 0.3)]),
                                     L("chain_drop", [0.18, 0.6], -9, (-3, -1), [hp(300), env(0, 0.05, 0.25)], start=0.08)],
                        max_len=0.8)
    B["death.hero"] = R("death.hero", [L("thud_med11", [0.0, 0.5], 0, (-4, -2), [hp(70), lp(1800), env(0, 0.05, 0.3)]),
                                       L("knife_ring", [0.1, 1.2], -6, (-5, -3), [hp(300), env(0, 0.1, 0.8)], start=0.25),
                                       L("bells_far", [0.0, 9.0], -8, (-4, -3), [lp(1500), env(0.05, 0.6, 1.4)], start=0.55)],
                         max_len=2.6, fade=0.5)
    B["deaths_door"] = R("deaths_door", [I("Timpani", [[0.0, 0.3, 36 + sh, 90], [g, 0.3, 36 + sh, 60], [0.9 + d, 0.3, 36 + sh, 85], [0.9 + d + g, 0.3, 36 + sh, 55]],
                                           0, dur=1.6, ring=0.6, chain=[lp(500)], sustain=False, only=[i])
                                         for i, (sh, g, d) in enumerate([(0, 0.22, 0), (-1, 0.2, 0.08), (1, 0.24, -0.06), (-2, 0.21, 0.12)])] + [
                                         L("glass_small2", pick("glass_small2", lo=0.05, hi=0.3), -6, (2, 4), [hp(1500), env(0, 0.03, 0.2)], start=0.5)],
                         max_len=1.8, fade=0.3)
    B["phase"] = R("phase", [L("horn_braam", "slice:6:12", 0, (-3, -1), [lp(2500), env(0.4, 0.5, 0.8)], len=2.0),
                             I("Timpani", [[0.45, 1.0, 31, 115]], -2, dur=2.0, chain=[lp(1200)], sustain=False),
                             L("downer_rattle", [0.0, 2.0], -8, (-2, 0), [hp(60), env(0.2, 0.5, 0.8)])],
                     lufs=-15, max_len=2.6, fade=0.6)
    B["round.start"] = R("round.start", Iv("Timpani", [[0.0, 0.6, 43, 70]], [0, -2, 2, -4], gain=0, dur=1.0, chain=[lp(2000)], sustain=False) + [
                                         L("shimmer", "slice:2:60", -16, (-2, 0), [hp(2000), lp(9000), env(0.02, 0.1, 0.4)], len=0.6)],
                         lufs=-20, max_len=0.9, fade=0.2)
    B["intent.attack"] = R("intent.attack", [L("shing", pick("shing", lo=0.1, hi=0.4), 0, (-3, -1), [hp(600), lp(8000), env(0.02, 0.05, 0.15)], len=0.3)],
                           lufs=TELL, max_len=0.35)
    B["intent.buff"] = R("intent.buff", [L("v_m_pant", pick("v_m_pant", lo=0.15, hi=0.5), 0, (-3, -1), [hp(150), lp(3000), env(0.1, 0.1, 0.15)]),
                                         I("FHornSus", [[0.0, 0.5, 50, 45]], -6, dur=0.6, attack=0.15, chain=[lp(2500)])],
                         lufs=TELL, max_len=0.55)
    B["intent.debuff"] = R("intent.debuff", [L("whisper", [0.0, 0.6], 0, (-4, -2), [hp(400), lp(5000), env(0.05, 0.1, 0.2)]),
                                             L("light_spell", [0.0, 0.5], -8, (-8, -6), [hp(300), lp(4000), REV, env(0.25, 0.05, 0.05)])],
                           lufs=TELL, max_len=0.55)
    B["vigour.spend"] = R("vigour.spend", [L("ember_loop", "slice:1:40", 0, (-1, 1), [hp(400), lp(7000), env(0.03, 0.1, 0.2)], len=0.4),
                                           L("v_f_exhale", pick("v_f_exhale", lo=0.1, hi=0.4), -10, (-5, -3), [hp(300), lp(2500), env(0.02, 0.05, 0.15)])],
                          lufs=TELL, max_len=0.4)
    B["course.pick"] = R("course.pick", [L("glasses", pick("glasses", lo=0.05, hi=0.4), 0, (0, 2), [hp(500), lp(9000), env(0, 0.05, 0.3)])],
                         lufs=-20, max_len=0.45)

    # 3. statuses
    def tell(ev, layers, max_len=0.45, lufs=TELL):
        B[ev] = R(ev, layers, lufs=lufs, max_len=max_len, fade=0.08)
    tell("status", [L("paper_gloss", None, 0, (0, 2), [hp(300), lp(8000), env(0.01, 0.05, 0.1)], len=0.25),
                    L("type_key", pick("type_key", lo=0.03, hi=0.1), -8, (2, 4), [hp(500), env(0, 0.02, 0.05)], start=0.08)], 0.3)
    tell("status.buff", Iv("Harp", [[0.0, 0.4, 67, 70], [0.09, 0.4, 74, 75]], [0, 2, -3, 5], gain=0, dur=0.5, ring=0.5, sustain=False))
    tell("status.debuff", [L("zither_pluck10", pick("zither_pluck10", lo=0.1, hi=0.5), 0, (-5, -3), [hp(150), lp(5000), env(0, 0.1, 0.3)]),
                           I("CelloEnsPizz", [[0.0, 0.4, 50, 75], [0.1, 0.4, 49, 70]], -4, dur=0.5, ring=0.5, sustain=False)])
    tell("status.might", [L("leather", pick("leather", lo=0.1, hi=0.3), 0, (-3, -1), [hp(150), env(0.02, 0.05, 0.1)]),
                          I("TromboneSus", [[0.05, 0.35, 46, 70]], -4, dur=0.45, attack=0.08, chain=[lp(2500)])])
    tell("status.empower", [L("fast_swish", pick("fast_swish", lo=0.08, hi=0.2), 0, (3, 5), [hp(500), lp(8000), REV, env(0.08, 0.02, 0.02)]),
                            I("Glockenspiel", [[0.13, 0.5, 84, 55]], -6, dur=0.6, sustain=False)])
    tell("status.focus", [L("glasses", pick("glasses", lo=0.1, hi=0.6), 0, (3, 5), [hp(1200), lp(9000), env(0, 0.1, 0.35)])])
    tell("status.fortify", [L("rock_hit", pick("rock_hit", lo=0.1, hi=0.35), 0, (-4, -2), [hp(100), lp(5000), env(0, 0.05, 0.2)]),
                            L("scree", "slice:0:5", -8, (-3, -1), [hp(200), env(0.02, 0.1, 0.12)], start=0.08, len=0.3)])
    tell("status.momentum", [L("march_mud", "slice:1:60", 0, (1, 3), [hp(150), lp(6000), env(0.02, 0.2, 0.08)], len=0.3),
                             L("fast_swish", pick("fast_swish", lo=0.08, hi=0.2), -6, (2, 4), [hp(500), env(0.03, 0.02, 0.06)], start=0.2)])
    tell("status.riposte", [L("shing", pick("shing", lo=0.1, hi=0.4), 0, (1, 3), [hp(600), lp(9000), env(0, 0.05, 0.2)], len=0.35),
                            L("muted_ring", [0.11, 0.35], -6, (0, 2), [hp(800), env(0, 0.03, 0.15)], start=0.1)])
    tell("status.taunt", [L("metal_hit", "hit:*", 0, (-1, 1), [hp(250), lp(8000), env(0, 0.08, 0.3)], len=0.5)], 0.55, lufs=-19)
    tell("status.thorns", [L("bramble", pick("bramble", lo=0.08, hi=0.3), 0, (-2, 0), [hp(300), env(0, 0.05, 0.15)]),
                           L("wood_creek", "slice:0:30", -6, (-1, 1), [hp(300), env(0.03, 0.1, 0.1)], len=0.3)])
    tell("status.thrift", [L("coins_cal", pick("coins_cal", lo=0.04, hi=0.2), 0, (-2, 0), [hp(800), lp(9000), env(0, 0.03, 0.12)]),
                           L("coins_cal", pick("coins_cal", lo=0.04, hi=0.2)[::-1], -3, (-1, 1), [hp(800), lp(9000), env(0, 0.03, 0.12)], start=0.14)])
    tell("status.regen", [L("v_f_exhale", pick("v_f_exhale", lo=0.15, hi=0.4), 0, (-3, -1), [hp(200), lp(3500), env(0.08, 0.1, 0.15)]),
                          L("bubbles", "slice:0:3.5", -6, (3, 5), [hp(400), lp(6000), env(0.05, 0.15, 0.15)], len=0.4)], 0.5)
    tell("status.dodge", [L("cloth_pat", pick("cloth_pat", lo=0.05, hi=0.15), 0, (1, 3), [hp(200), env(0, 0.02, 0.06)]),
                          L("fast_swish", pick("fast_swish", lo=0.06, hi=0.15), -4, (4, 6), [hp(800), lp(8000), env(0.02, 0.02, 0.05)], start=0.05)], 0.3)
    tell("status.anchor", [L("chain_drop", [0.17, 0.6], 0, (-6, -4), [hp(150), lp(6000), env(0, 0.05, 0.25)]),
                           L("mech", [0.0, 0.25], -3, (-6, -4), [hp(60), lp(2000), env(0, 0.05, 0.15)])], 0.5)
    tell("status.charge", [I("CelloEnsTrem", [[0.0, 0.5, 38, 60]], 0, dur=0.55, attack=0.25, chain=[lp(2500)]),
                           L("risers", [0.4, 0.9], -8, (2, 4), [hp(200), lp(5000), env(0.3, 0.1, 0.05)])], 0.55)
    tell("status.bleed", [L("punch_spurt", [0.1, 0.4], 0, (-3, -1), [hp(300), lp(7000), env(0, 0.05, 0.15)]),
                          L("flesh_cut", pick("flesh_cut", lo=0.08, hi=0.25), -6, (-2, 0), [hp(400), lp(7000), env(0, 0.03, 0.1)])], 0.4)
    tell("status.blight", [L("leaves", pick("leaves", lo=0.1, hi=0.4), 0, (-4, -2), [hp(300), lp(6000), env(0.01, 0.1, 0.2)]),
                           L("v_hiss16", pick("v_hiss16", lo=0.1, hi=0.4), -10, (-5, -3), [hp(400), lp(5000), env(0.05, 0.05, 0.15)])], 0.5)
    tell("status.doom", [L("bells_far", [0.0, 9.0], 0, (-6, -5), [lp(1200), env(0.02, 0.3, 0.9)])], 1.2, lufs=-20)
    tell("status.hex", [L("whisper", [0.0, 0.5], 0, (-3, -1), [hp(400), lp(5000), env(0.02, 0.1, 0.2)]),
                        L("braam", [2.3, 2.9], -6, (-4, -2), [hp(100), lp(2000), REV, env(0.2, 0.05, 0.05)])], 0.55)
    tell("status.lockdown", [L("deadbolt", pick("deadbolt", lo=0.08, hi=0.4), 0, (-3, -1), [hp(150), env(0, 0.05, 0.2)]),
                             L("key_cal", pick("key_cal", lo=0.05, hi=0.25), -6, (-2, 0), [hp(500), env(0, 0.03, 0.1)], start=0.1)], 0.5)
    tell("status.mark", [L("scratch_wipe", pick("scratch_wipe", lo=0.08, hi=0.3), 0, (-2, 0), [hp(600), lp(7000), env(0.01, 0.08, 0.1)])], 0.35)
    tell("status.neuro", [L("zaps", [[1.235, 1.33], [2.44, 2.53]], 0, (-3, 0), [hp(800), lp(7000), env(0, 0.02, 0.05)]),
                          L("zaps", [[2.44, 2.53], [1.235, 1.33]], -3, (0, 3), [hp(800), lp(7000), env(0, 0.02, 0.05)], start=0.13),
                          L("ants", "slice:0:7", -8, (-2, 0), [hp(1000), lp(7000), env(0.05, 0.15, 0.1)], len=0.35)], 0.4)
    tell("status.stun", [L("wood_piece", pick("wood_piece", lo=0.05, hi=0.2), 0, (-8, -6), [hp(100), lp(4000), env(0, 0.03, 0.1)]),
                         I("Glockenspiel", [[0.04, 0.6, 88, 45], [0.04, 0.6, 89, 35]], -6, dur=0.6, sustain=False,
                           chain=[{"fx": "chorus", "rate": 7, "depth": 0.5, "mix": 0.5}])], 0.6)
    tell("status.vulnerable", [L("carabiner", pick("carabiner", lo=0.05, hi=0.25), 0, (-3, -1), [hp(300), env(0, 0.04, 0.12)]),
                               L("leather", pick("leather", lo=0.08, hi=0.2), -4, (0, 2), [hp(300), env(0.01, 0.03, 0.08)], start=0.08)], 0.4)

    # 4. the mind
    B["stress.gain"] = R("stress.gain", Iv("CelloEnsTrem", [[0.0, 0.7, 47, 85], [0.2, 0.5, 48, 90]], [0, 3, -2, 5], gain=0, dur=0.8, attack=0.05) +
                                        Iv("SViolinTrem", [[0.0, 0.7, 71, 70], [0.2, 0.5, 72, 75]], [0, 3, -2, 5], gain=-5, dur=0.8, attack=0.05) + [
                                         L("v_m_gasp", [0.0, 0.4], -10, (-2, 0), [hp(200), lp(4000), env(0.02, 0.1, 0.15)])],
                         max_len=1.0, fade=0.25)
    B["stress.relief"] = R("stress.relief", [L("v_m_pant", pick("v_m_pant", lo=0.3, hi=0.8), 0, (-3, -2), [hp(150), lp(3000), env(0.1, 0.2, 0.4)]),
                                             I("CelloEnsSusVib-Quiet", [[0.15, 1.2, 50, 50], [0.15, 1.2, 57, 45]], -3, dur=1.4, attack=0.3),
                                             I("FHornSus", [[0.2, 1.1, 62, 40]], -8, dur=1.4, attack=0.35)],
                           lufs=-19, max_len=1.6, fade=0.4)
    B["affliction"] = R("affliction", [I("SViolinTrem", [[0.0, 1.6, 70, 95], [0.0, 1.6, 71, 90], [0.1, 1.5, 76, 85]], 0, dur=1.8, attack=0.4),
                                       I("CelloEnsTrem", [[0.0, 1.6, 41, 95], [0.05, 1.6, 42, 90]], -2, dur=1.8, attack=0.3),
                                       I("Timpani", [[0.9, 0.4, 33, 110]], -2, dur=1.4, chain=[lp(600)], sustain=False),
                                       L("whisper", [0.0, 1.0], -10, (-5, -3), [hp(400), lp(5000), env(0.3, 0.3, 0.3)], start=0.3)],
                        lufs=-15, max_len=2.2, fade=0.5, variants=1)
    B["virtue"] = R("virtue", [I("TrumpetSus", [[0.15, 1.4, 67, 85], [0.15, 1.4, 72, 85]], 0, dur=1.8, attack=0.2),
                               I("TromboneSus", [[0.1, 1.5, 48, 85], [0.1, 1.5, 55, 80]], -2, dur=1.8, attack=0.25),
                               I("OrganQuiet", [[0.0, 1.7, 60, 60], [0.0, 1.7, 64, 55], [0.0, 1.7, 67, 55]], -8, dur=1.9, attack=0.4),
                               I("Timpani", [[0.12, 0.6, 36, 90]], -4, dur=1.5, sustain=False)],
                    lufs=-15, max_len=2.2, fade=0.5, variants=1)
    B["levelup"] = R("levelup", [I("Harp", [[0.0, 0.5, 55, 70], [0.07, 0.5, 59, 72], [0.14, 0.5, 62, 75], [0.21, 0.5, 67, 78], [0.28, 0.9, 71, 82]],
                                   0, dur=1.2, ring=0.8, sustain=False),
                                 I("FHornSus", [[0.35, 1.0, 67, 75]], -3, dur=1.4, attack=0.12)],
                     lufs=-16, max_len=1.6, fade=0.4, variants=1)

    # 5. cards
    q1, q3 = "card/queue/queue_01.wav", "card/queue/queue_03.wav"
    B["card.hover"] = R("card.hover", [L("scratch_card", pick("scratch_card", lo=0.05, hi=0.15), 0, (2, 4), [hp(500), lp(6000), env(0.01, 0.02, 0.06)])],
                        lufs=-24, max_len=0.12, fade=0.03)
    B["card.pick"] = R("card.pick", [L("cards_pick", [0.0, 0.3], 0, (0, 2), [hp(300), lp(6000), env(0, 0.05, 0.1)]),
                                     L("scratch_card", pick("scratch_card", lo=0.05, hi=0.2), -6, (0, 2), [hp(400), lp(6000), env(0.01, 0.03, 0.08)])],
                       lufs=-21, max_len=0.25)
    B["card.play"] = R("card.play", [L("card_toss", None, 0, (-2, 0), [hp(200), lp(6000), env(0, 0.05, 0.12)]),
                                     L("wood_piece", pick("wood_piece", lo=0.05, hi=0.15), -8, (-6, -4), [hp(150), lp(4000), env(0, 0.02, 0.08)])],
                       lufs=-19, max_len=0.3)
    base = [L("card_toss", None, 0, (-2, 0), [hp(200), lp(6000), env(0, 0.05, 0.12)])]
    B["card.play.bulwark"] = R("card.play.bulwark", base + [L("shelf_hit2", pick("shelf_hit2", lo=0.08, hi=0.3), -5, (-4, -2), [hp(150), lp(5000), env(0, 0.04, 0.15)], start=0.01)], lufs=-19, max_len=0.4)
    B["card.play.duelist"] = R("card.play.duelist", base + [L("shing", pick("shing", lo=0.1, hi=0.4), -6, (0, 2), [hp(800), lp(9000), env(0.02, 0.05, 0.15)], start=0.02, len=0.3)], lufs=-19, max_len=0.4)
    B["card.play.elementalist"] = R("card.play.elementalist", base + [L("campfire", "hit:*", -5, (0, 2), [hp(500), lp(8000), env(0, 0.05, 0.2)], start=0.02, len=0.3, hit0=12)], lufs=-19, max_len=0.4)
    B["card.play.alchemist"] = R("card.play.alchemist", base + [L("glasses", pick("glasses", lo=0.05, hi=0.3), -5, (1, 3), [hp(600), lp(9000), env(0, 0.04, 0.15)], start=0.02),
                                                                L("bubbles", "slice:0:3.5", -12, (2, 4), [hp(300), env(0.02, 0.1, 0.1)], start=0.08, len=0.25)], lufs=-19, max_len=0.4)
    B["card.play.hexweaver"] = R("card.play.hexweaver", base + [L("whisper", [0.0, 0.4], -8, (-4, -2), [hp(500), lp(5000), env(0.03, 0.08, 0.15)], start=0.02),
                                                                L("shaker", pick("shaker", lo=0.08, hi=0.25), -8, (-2, 0), [hp(800), env(0.01, 0.05, 0.1)], start=0.04)], lufs=-19, max_len=0.4)
    B["card.play.oracle"] = R("card.play.oracle", base + [L("bell_waiter", [0.0, 1.0], -8, (-5, -3), [hp(600), lp(7000), env(0, 0.1, 0.4)], start=0.02)], lufs=-19, max_len=0.55)
    B["card.play.vessel"] = R("card.play.vessel", base + [L("whistle_drone", "slice:1:30", -10, (-12, -10), [hp(150), lp(1500), env(0.05, 0.1, 0.2)], start=0.02, len=0.4)], lufs=-19, max_len=0.45)
    B["card.invalid"] = R("card.invalid", [L("wood_piece", pick("wood_piece", lo=0.05, hi=0.15), 0, (-9, -7), [hp(120), lp(3000), env(0, 0.03, 0.08)]),
                                           L("wood_piece", pick("wood_piece", lo=0.05, hi=0.15)[::-1], -2, (-10, -8), [hp(120), lp(3000), env(0, 0.03, 0.08)], start=0.11)],
                          lufs=-21, max_len=0.3)
    B["card.unqueue"] = R("card.unqueue", [A(q1, None, 0, (0, 1), [REV, hp(200), lp(5000), env(0.02, 0.1, 0.05)]),
                                           A(q3, None, 0, (-1, 0), [REV, hp(200), lp(5000), env(0.02, 0.1, 0.05)], only=[2, 3])],
                          lufs=-21, max_len=0.35)
    B["card.reorder"] = R("card.reorder", [L("scratch_card", pick("scratch_card", lo=0.08, hi=0.25), 0, (-2, 0), [hp(300), lp(5000), env(0.01, 0.05, 0.08)])],
                          lufs=-22, max_len=0.25)

    # 6. interface
    U = -22.0
    B["ui.hover"] = R("ui.hover", [L("paper_gloss", None, 0, (3, 5), [hp(800), lp(7000), env(0.005, 0.02, 0.04)], len=0.08)],
                      lufs=-26, max_len=0.08, fade=0.02, variants=3)
    B["ui.press"] = R("ui.press", [L("type_key", pick("type_key", lo=0.03, hi=0.12), 0, (-2, 0), [hp(300), lp(7000), env(0, 0.02, 0.05)]),
                                   L("wood_piece", pick("wood_piece", lo=0.03, hi=0.1), -8, (-3, -1), [hp(200), env(0, 0.02, 0.04)])],
                      lufs=U, max_len=0.12, variants=3)
    B["ui.back"] = R("ui.back", [L("page_turns", pick("page_turns", lo=0.15, hi=0.35), 0, (1, 3), [hp(400), lp(6500), REV, env(0.03, 0.05, 0.08)])],
                     lufs=U, max_len=0.3, variants=3)
    B["ui.close"] = R("ui.close", [L("paper_a4", None, 0, (-2, 0), [hp(250), lp(6000), env(0, 0.05, 0.12)], len=0.25),
                                   L("cloth_pat", pick("cloth_pat", lo=0.05, hi=0.15), -6, (-3, -1), [hp(150), lp(3000), env(0, 0.02, 0.06)], start=0.08)],
                      lufs=U, max_len=0.3, variants=3)
    B["ui.open"] = R("ui.open", [L("wrapping", pick("wrapping", lo=0.12, hi=0.35), 0, (0, 2), [hp(300), lp(6500), env(0.02, 0.08, 0.12)])],
                     lufs=U, max_len=0.35, variants=3)
    B["ui.tab"] = R("ui.tab", [L("page_turns", pick("page_turns", lo=0.12, hi=0.3), 0, (2, 4), [hp(400), lp(7000), env(0.01, 0.05, 0.08)])],
                    lufs=U, max_len=0.25, variants=3)
    B["ui.toggle"] = R("ui.toggle", [L("cupholder", pick("cupholder", lo=0.03, hi=0.12), 0, (-3, -1), [hp(300), lp(7000), env(0, 0.02, 0.05)])],
                       lufs=U, max_len=0.12, variants=3)
    B["ui.tooltip"] = R("ui.tooltip", [L("paper_gloss", "slice:0:1.4", 0, (4, 6), [hp(1000), lp(6000), env(0.02, 0.03, 0.06)], len=0.12)],
                        lufs=-27, max_len=0.12, fade=0.03, variants=3)
    B["ui.error"] = R("ui.error", [L("wood_piece", pick("wood_piece", lo=0.05, hi=0.15), 0, (-10, -8), [hp(100), lp(2500), env(0, 0.03, 0.08)]),
                                   L("wood_piece", pick("wood_piece", lo=0.05, hi=0.15)[::-1], -2, (-11, -9), [hp(100), lp(2500), env(0, 0.03, 0.08)], start=0.12)],
                      lufs=U, max_len=0.3, variants=3)

    # 7. road, abbey, stops
    B["map.node.hover"] = R("map.node.hover", [L("scratch_wipe", pick("scratch_wipe", lo=0.04, hi=0.1), 0, (3, 5), [hp(1000), lp(7000), env(0.005, 0.02, 0.04)])],
                            lufs=-26, max_len=0.1, variants=3)
    B["map.node.select"] = R("map.node.select", [L("scratch_wipe", pick("scratch_wipe", lo=0.1, hi=0.3), 0, (0, 2), [hp(500), lp(7000), env(0.01, 0.08, 0.08)]),
                                                 L("type_key", pick("type_key", lo=0.03, hi=0.1), -8, (-2, 0), [hp(300), env(0, 0.02, 0.05)])],
                             lufs=-21, max_len=0.3)
    B["map.travel"] = R("map.travel", [L("march_mud", "slice:1:60", 0, (-1, 1), [hp(100), lp(6000), env(0.1, 1.0, 0.3)], len=1.4),
                                       L("shaker", "slice:0:12", -12, (-3, -1), [hp(1500), env(0.1, 0.8, 0.3)], len=1.2)],
                        lufs=-21, max_len=1.5, fade=0.3)
    B["event.open"] = R("event.open", [L("books_fall", pick("books_fall", lo=0.15, hi=0.4), 0, (-5, -3), [hp(120), lp(4000), env(0, 0.05, 0.2)]),
                                       L("page_turns", pick("page_turns", lo=0.2, hi=0.5), -3, (-1, 1), [hp(300), lp(6500), env(0.02, 0.1, 0.2)], start=0.12)],
                        lufs=-20, max_len=0.7)
    B["door.open"] = R("door.open", [L("door_bulkhead", pick("door_bulkhead", lo=0.5, hi=1.3, floor_db=-18), 0, (-8, -6), [hp(50), lp(2500), env(0.2, 1.2, 0.8)], len=2.2),
                                     L("scree", "slice:0:5", -6, (-6, -4), [hp(60), lp(2000), env(0.3, 0.8, 0.6)], len=1.8),
                                     L("wind_rush", "slice:0:5", -6, (-5, -3), [hp(60), lp(1800), env(0.8, 0.4, 1.0)], start=1.0, len=2.0)],
                     lufs=-17, max_len=3.2, fade=0.8)
    B["door.unlock"] = R("door.unlock", [L("deadbolt", None, 0, (-6, -4), [hp(60), lp(5000), env(0, 0.3, 0.3)], len=0.7),
                                         L("mech", [0.0, 0.3], -2, (-7, -5), [hp(50), lp(1500), env(0, 0.05, 0.2)], start=0.35),
                                         L("chain_drop", [0.15, 0.7], -6, (-5, -3), [hp(150), env(0, 0.1, 0.35)], start=0.6)],
                       lufs=-17, max_len=1.4, fade=0.3)
    B["hub.building.hover"] = R("hub.building.hover", [L("cloth29", pick("cloth29", lo=0.08, hi=0.2), 0, (0, 2), [hp(400), lp(6000), env(0.02, 0.03, 0.06)])],
                                lufs=-27, max_len=0.15, variants=3)
    B["hub.building.enter"] = R("hub.building.enter", [L("door_bedroom", pick("door_bedroom", lo=0.5, hi=1.3, floor_db=-18), 0, (-2, 0), [hp(80), lp(6000), env(0.02, 0.5, 0.3)], len=0.9),
                                                       L("march_mud", "slice:1:60", -10, (-1, 1), [hp(150), env(0.02, 0.1, 0.1)], start=0.6, len=0.25)],
                                lufs=-19, max_len=1.1, fade=0.25)
    rooms = {
        "smithy": [L("door_bulkhead", pick("door_bulkhead", lo=0.5, hi=1.3, floor_db=-18), 0, (-4, -2), [hp(60), lp(4000), env(0.02, 0.6, 0.3)], len=1.0),
                   L("anvil", None, -10, (-2, 0), [hp(300), env(0, 0.1, 0.3)], start=0.6)],
        "infirmarium": [L("door_front", pick("door_front", lo=0.5, hi=1.3, floor_db=-18), 0, (-1, 1), [hp(80), lp(5000), env(0.02, 0.5, 0.3)], len=0.9),
                        L("glasses", pick("glasses", lo=0.05, hi=0.3), -8, (0, 2), [hp(600), env(0, 0.05, 0.15)], start=0.55)],
        "almonry": [L("door_bedroom", pick("door_bedroom", lo=0.5, hi=1.3, floor_db=-18), 0, (-2, 0), [hp(80), lp(6000), env(0.02, 0.5, 0.3)], len=0.9),
                    L("coin_scrape3", "slice:0:20", -8, (-1, 1), [hp(700), env(0.02, 0.15, 0.15)], start=0.5, len=0.35)],
        "cellarium": [L("door_hinge", pick("door_hinge", lo=0.5, hi=1.3, floor_db=-18), 0, (-5, -3), [hp(60), lp(4000), env(0.02, 0.6, 0.3)], len=1.0),
                      L("floor_creak", "slice:0:40", -6, (-3, -1), [hp(100), lp(4000), env(0.05, 0.2, 0.2)], start=0.5, len=0.5)],
        "sacristy": [L("door_bedroom", pick("door_bedroom", lo=0.5, hi=1.3, floor_db=-18), 0, (-3, -1), [hp(80), lp(5500), env(0.02, 0.5, 0.3)], len=0.9),
                     L("chain_drop", [0.17, 0.5], -12, (2, 4), [hp(800), env(0, 0.05, 0.2)], start=0.5)],
        "scriptorium": [L("door_bedroom", pick("door_bedroom", lo=0.5, hi=1.3, floor_db=-18), 0, (-2, 0), [hp(80), lp(6000), env(0.02, 0.5, 0.3)], len=0.9),
                        L("page_flick", "slice:0:5", -6, (-1, 1), [hp(400), lp(7000), env(0.03, 0.2, 0.2)], start=0.5, len=0.45)],
        "chapter": [L("door_bulkhead", pick("door_bulkhead", lo=0.5, hi=1.3, floor_db=-18), 0, (-7, -5), [hp(60), lp(3500), env(0.05, 0.8, 0.4)], len=1.2)],
        "guesthouse": [L("door_front", pick("door_front", lo=0.5, hi=1.3, floor_db=-18), 0, (0, 2), [hp(100), lp(6000), env(0.02, 0.5, 0.3)], len=0.8),
                       L("campfire", "hit:*", -10, (0, 2), [hp(500), env(0, 0.1, 0.3)], start=0.5, len=0.4, hit0=20)],
    }
    for r, lay in rooms.items():
        B["hub.building.enter." + r] = R("hub.building.enter." + r, lay, lufs=-19, max_len=1.3, fade=0.3,
                                         note=DESC["hub.building.enter.<room>"].split(": ", 1)[1].split("; ")[["smithy", "infirmarium", "almonry", "cellarium", "sacristy", "scriptorium", "chapter", "guesthouse"].index(r)])
    B["hub.building.exit"] = R("hub.building.exit", [L("door_cal", None, 0, (-3, -1), [hp(100), lp(6000), env(0, 0.1, 0.25)]),
                                                     L("cupboard", "slice:0:20", -6, (-3, -1), [hp(100), lp(5000), env(0.01, 0.1, 0.15)], len=0.3, start=0.1)],
                               lufs=-20, max_len=0.6)
    B["hub.hero.hover"] = R("hub.hero.hover", [L("cloth24", pick("cloth24", lo=0.08, hi=0.2), 0, (0, 2), [hp(300), lp(5000), env(0.02, 0.03, 0.06)])],
                            lufs=-27, max_len=0.15, variants=3)
    B["hub.hero.select"] = R("hub.hero.select", [L("march_mud", "slice:1:60", 0, (-1, 1), [hp(120), env(0.01, 0.12, 0.1)], len=0.25),
                                                 L("carabiner", pick("carabiner", lo=0.05, hi=0.2), -6, (-2, 0), [hp(400), env(0, 0.03, 0.1)], start=0.1)],
                             lufs=-21, max_len=0.4)
    B["hub.church"] = R("hub.church", [L("door_bulkhead", pick("door_bulkhead", lo=0.5, hi=1.3, floor_db=-18), 0, (-6, -4), [hp(60), lp(3500), env(0.05, 0.8, 0.4)], len=1.2),
                                       L("march_mud", "slice:1:60", -8, (-1, 1), [hp(150), lp(5000), env(0.05, 0.6, 0.4)], start=0.8, len=1.0)],
                        lufs=-19, max_len=2.2, chain=[rv(0.85, 0.3)], fade=0.6)
    B["forge.upgrade"] = R("forge.upgrade", [L("anvil", None, 0, (-1, 0), [hp(250), env(0, 0.1, 0.3)]),
                                             L("anvil", None, -2, (-2, -1), [hp(250), env(0, 0.1, 0.3)], start=0.32),
                                             L("anvil", None, 0, (0, 1), [hp(250), env(0, 0.15, 0.4)], start=0.64),
                                             L("quench", [0.085, 1.2], -8, (-1, 1), [hp(800), env(0.01, 0.2, 0.5)], start=1.0)],
                         lufs=-17, max_len=2.0, fade=0.4)
    B["infirmary.treat"] = R("infirmary.treat", [L("cloth29", pick("cloth29", lo=0.2, hi=0.5), 0, (-2, 0), [hp(200), env(0.02, 0.2, 0.15)]),
                                                 L("paper_bag", "slice:0:20", -5, (-4, -2), [hp(400), lp(6000), env(0.01, 0.1, 0.1)], start=0.35, len=0.25),
                                                 L("lid", pick("lid", lo=0.1, hi=0.4), -6, (0, 2), [hp(400), env(0, 0.05, 0.2)], start=0.6)],
                           lufs=-19, max_len=1.1)
    B["recruit"] = R("recruit", [L("scratch_wipe", pick("scratch_wipe", lo=0.15, hi=0.4), 0, (-2, 0), [hp(500), lp(7000), env(0.01, 0.2, 0.1)]),
                                 L("wood_piece", pick("wood_piece", lo=0.05, hi=0.15), -2, (-8, -6), [hp(100), lp(3000), env(0, 0.03, 0.12)], start=0.5)],
                     lufs=-19, max_len=0.8)
    B["camp.rest"] = R("camp.rest", [L("campfire", "slice:30:600", 0, (-1, 1), [hp(150), lp(7000), env(0.3, 0.8, 0.6)], len=1.8),
                                     L("v_m_pant", pick("v_m_pant", lo=0.4, hi=1.0), -6, (-3, -2), [hp(150), lp(3000), env(0.15, 0.3, 0.5)], start=0.6)],
                     lufs=-19, max_len=2.2, fade=0.6)
    B["shop.buy"] = R("shop.buy", [L("coins_cal", pick("coins_cal", lo=0.04, hi=0.2), 0, (-1, 1), [hp(600), lp(9000), env(0, 0.03, 0.1)]),
                                   L("coins_cal", pick("coins_cal", lo=0.04, hi=0.2)[1:] + pick("coins_cal", lo=0.04, hi=0.2)[:1], -2, (0, 2), [hp(600), lp(9000), env(0, 0.03, 0.1)], start=0.13),
                                   L("coins_cal", pick("coins_cal", lo=0.04, hi=0.2)[2:] + pick("coins_cal", lo=0.04, hi=0.2)[:2], -3, (-2, 0), [hp(600), lp(9000), env(0, 0.03, 0.12)], start=0.25)],
                      lufs=-19, max_len=0.55)
    B["shop.sell"] = R("shop.sell", [L("coins_cal", [r], -i * 1.5, (-1 + i * 0.5, 1 + i * 0.5), [hp(600), lp(8000), env(0, 0.03, 0.12)], start=0.06 * i)
                                     for i, r in enumerate(segs("coins_cal", lo=0.04, hi=0.2)[:5])] +
                                    [L("ting_coins", None, -10, (-3, -1), [hp(800), lp(8000), env(0, 0.05, 0.2)], start=0.15)],
                       lufs=-19, max_len=0.6)
    B["shop.cant_afford"] = R("shop.cant_afford", [L("basket", pick("basket", lo=0.1, hi=0.3), 0, (-2, 0), [hp(200), lp(5000), env(0.01, 0.05, 0.1)]),
                                                   L("coin_flip", None, -6, (-3, -1), [hp(800), lp(7000), env(0, 0.05, 0.15)], start=0.12, len=0.3)],
                              lufs=-21, max_len=0.45)
    B["relic.gain"] = R("relic.gain", [L("case_down", pick("case_down", lo=0.1, hi=0.3), 0, (-5, -3), [hp(120), lp(3000), env(0, 0.05, 0.15)]),
                                       L("cloth_bag", None, -6, (-2, 0), [hp(200), lp(4000), env(0.01, 0.1, 0.15)], len=0.35),
                                       I("Glockenspiel", [[0.06, 0.6, 79, 40]], -10, dur=0.7, sustain=False, chain=[lp(6000)])],
                        lufs=-19, max_len=0.8)
    B["reward.card"] = R("reward.card", [L("scratch_card", pick("scratch_card", lo=0.12, hi=0.3), 0, (-2, 0), [hp(300), lp(6000), env(0.02, 0.08, 0.1)]),
                                         L("cards_pick", [0.0, 0.25], -6, (-2, 0), [hp(300), lp(6000), env(0, 0.05, 0.1)], start=0.15)],
                         lufs=-20, max_len=0.45)
    B["reward.ostia"] = R("reward.ostia", [L("coin_scrape3", "slice:0:20", 0, (-1, 1), [hp(600), lp(9000), env(0.02, 0.15, 0.15)], len=0.35),
                                           L("ting_coins", None, -8, (-3, -1), [hp(800), lp(9000), env(0, 0.05, 0.2)])],
                          lufs=-19, max_len=0.5)

    # 8. stingers
    B["victory"] = R("victory", [I("TromboneSus", [[0.0, 0.35, 43, 90], [0.4, 1.6, 48, 95], [0.4, 1.6, 55, 90]], 0, dur=2.2, attack=0.04),
                                 I("TrumpetSus", [[0.0, 0.35, 67, 85], [0.4, 1.6, 72, 95], [0.4, 1.6, 76, 85]], -2, dur=2.2, attack=0.04),
                                 I("FHornSus", [[0.4, 1.6, 64, 80], [0.4, 1.6, 60, 75]], -4, dur=2.2, attack=0.08),
                                 I("Timpani", [[0.0, 0.2, 43, 90], [0.2, 0.2, 43, 80], [0.4, 1.0, 36, 115]], -2, dur=2.2, sustain=False)],
                     lufs=-15, max_len=2.8, fade=0.6, variants=1, tail=0.8)
    B["defeat"] = R("defeat", [I("CelloEnsSusVib", [[0.0, 1.0, 50, 85], [1.0, 1.0, 48, 80], [2.0, 2.0, 45, 75]], 0, dur=4.0, attack=0.3),
                               I("ContrabassSusVB", [[0.0, 2.0, 38, 85], [2.0, 2.0, 33, 80]], -2, dur=4.0, attack=0.4),
                               L("bells_far", [0.0, 9.0], -6, (-5, -4), [lp(1500), env(0.05, 1.0, 2.0)], start=1.9),
                               I("Timpani", [[1.95, 1.0, 33, 100]], -4, dur=3.5, chain=[lp(800)], sustain=False)],
                    lufs=-16, max_len=4.6, fade=1.0, variants=1, tail=1.0)

    # 9. voices: attack, hurt, death, idle per family. Hurts are short and plain (they repeat), deaths longer.
    def V(fam, kind, layers, max_len, lufs=None):
        ev = "voice.%s.%s" % (fam, kind)
        if ev not in INV:
            return
        lv = {"attack": -17, "hurt": -20, "death": -17, "idle": -23}[kind] if lufs is None else lufs
        B[ev] = R(ev, layers, lufs=lv, max_len=max_len, fade=0.12 if kind != "death" else 0.3,
                  note="%s %s: %s" % (fam.replace("_", " ").capitalize(), kind, FAM[fam]))
    FAM = {m.group(1): m.group(2) for m in re.finditer(r"^\| `(\w+)` \| (.+?) \|$", open(os.path.join(HERE, "SFX_DESCRIPTIONS.md"), encoding="utf-8").read().split("## 9.")[1], re.M)}
    vc = [hp(80), lp(9000)]
    e = lambda d: env(0.005, d * 0.5, d * 0.5)  # noqa: E731
    # aquatic
    V("aquatic", "attack", [L("v_growl_roar", pick("v_growl_roar", lo=0.3, hi=0.8), 0, (-4, -2), vc + [lp(4000), e(0.7)]),
                            L("water_hit", [0.0, 0.6], -8, (-1, 1), [hp(100), e(0.5)])], 0.8)
    V("aquatic", "hurt", [L("v_groany", pick("v_groany", lo=0.15, hi=0.45), 0, (-2, 0), vc + [lp(4000), e(0.4)]),
                          L("v_aquatic", "slice:0.5:3.8", -8, (-2, 0), [hp(150), e(0.3)], len=0.3)], 0.45)
    V("aquatic", "death", [L("v_seabeast", [0.0, 1.5], 0, (-5, -3), vc + [lp(4000), env(0.01, 0.6, 0.8)]),
                           L("uw_bubbles_deep", "slice:0:2.6", -6, (-1, 1), [hp(80), env(0.2, 0.5, 0.6)], start=0.3, len=1.1)], 1.5)
    V("aquatic", "idle", [L("v_aquatic", "slice:0.2:3.8", 0, (-4, -2), [hp(100), lp(3000), env(0.1, 0.3, 0.3)], len=0.8)], 0.9)
    # beast
    V("beast", "attack", [L("v_roar5", pick("v_roar5", lo=0.3, hi=0.8), 0, (-4, -2), vc + [e(0.7)]),
                          L("v_dragon_short", None, -6, (-3, -1), vc + [e(0.6)], len=0.6)], 0.8)
    V("beast", "hurt", [L("v_growl14", pick("v_growl14", lo=0.15, hi=0.45), 0, (-3, -1), vc + [e(0.4)])], 0.45)
    V("beast", "death", [L("v_dragon_roar", pick("v_dragon_roar", lo=0.6, hi=1.5), 0, (-5, -3), vc + [env(0.01, 0.6, 0.8)]),
                         L("v_dragon_huff", "slice:0:3", -6, (-4, -2), vc + [env(0.2, 0.4, 0.6)], start=0.6, len=0.9)], 1.5)
    V("beast", "idle", [L("v_epona_growl", None, 0, (-6, -4), vc + [lp(3000), env(0.1, 0.3, 0.3)], len=0.7)], 0.8)
    # bird
    V("bird", "attack", [L("v_screech12", pick("v_screech12", lo=0.25, hi=0.7), 0, (0, 2), vc + [e(0.6)])], 0.7)
    V("bird", "hurt", [L("v_hatchling", pick("v_hatchling", lo=0.1, hi=0.35), 0, (2, 4), vc + [e(0.35)])], 0.4)
    V("bird", "death", [L("v_screech_roar", pick("v_screech_roar", lo=0.6, hi=1.3), 0, (1, 3), vc + [env(0.01, 0.5, 0.7)]),
                        L("cloth_bag", None, -8, (2, 4), [hp(300), env(0.01, 0.2, 0.3)], start=0.5, len=0.5)], 1.3)
    V("bird", "idle", [L("v_raptor", pick("v_raptor", lo=0.15, hi=0.5), 0, (3, 5), vc + [lp(6000), e(0.5)])], 0.6, lufs=-25)
    # canine
    V("canine", "attack", [L("v_dog_snarl", pick("v_dog_snarl", lo=0.25, hi=0.7), 0, (-2, 0), vc + [e(0.7)]),
                           L("v_dog_barks", pick("v_dog_barks", lo=0.1, hi=0.3), -4, (-3, -1), vc + [e(0.3)], start=0.2)], 0.75)
    V("canine", "hurt", [L("v_dog_whimper6", pick("v_dog_whimper6", lo=0.1, hi=0.35), 0, (-2, 0), vc + [e(0.35)])], 0.4)
    V("canine", "death", [L("v_dog_whimper26", pick("v_dog_whimper26", lo=0.4, hi=1.2), 0, (-3, -1), vc + [env(0.01, 0.5, 0.7)])], 1.2)
    V("canine", "idle", [L("v_dog_growl", "slice:0:15", 0, (-2, 0), vc + [lp(3000), env(0.1, 0.4, 0.3)], len=0.8)], 0.9)
    # celestial
    V("celestial", "attack", [L("v_ethereal", [0.0, 0.7], 0, (2, 4), vc + [rv(0.6, 0.2), e(0.7)]),
                              I("OrganQuiet", [[0.0, 0.6, 72, 60], [0.0, 0.6, 79, 50]], -8, dur=0.7, attack=0.05)], 0.8)
    V("celestial", "hurt", [L("v_ethereal", [0.0, 0.4], 0, (4, 6), vc + [rv(0.5, 0.2), e(0.4)]),
                            L("glasses", pick("glasses", lo=0.05, hi=0.3), -8, (5, 7), [hp(1500), e(0.3)])], 0.45)
    V("celestial", "death", [L("v_ethereal", [0.0, 1.4], 0, (0, 2), vc + [rv(0.8, 0.3), env(0.01, 0.5, 0.9)]),
                             L("light_spell", [0.0, 1.4], -6, (-5, -3), [hp(300), REV, env(0.4, 0.3, 0.6)])], 1.5)
    V("celestial", "idle", [L("whistle_drone", "slice:1:30", 0, (2, 4), [hp(300), lp(6000), env(0.3, 0.3, 0.3)], len=0.9)], 1.0, lufs=-26)
    # construct
    V("construct", "attack", [L("power_move", pick("power_move", lo=0.3, hi=0.8), 0, (-2, 0), [hp(80), e(0.7)]),
                              L("robo_servo", None, -6, (-2, 0), [hp(300), e(0.5)], len=0.5)], 0.8)
    V("construct", "hurt", [L("shelf_hit10", pick("shelf_hit10", lo=0.1, hi=0.35), 0, (-4, -2), [hp(150), e(0.35)]),
                            L("metal_moans", pick("metal_moans", lo=0.1, hi=0.4), -6, (-2, 0), [hp(200), e(0.3)])], 0.4)
    V("construct", "death", [L("robo_hatch", "slice:0:15", 0, (-4, -2), [hp(60), env(0.01, 0.5, 0.7)], len=1.3),
                             L("can_drop", "slice:0:15", -4, (-6, -4), [hp(150), env(0.01, 0.4, 0.6)], start=0.3, len=1.0)], 1.4)
    V("construct", "idle", [L("robo_joints", "slice:0:20", 0, (-3, -1), [hp(150), lp(6000), env(0.1, 0.3, 0.3)], len=0.7)], 0.8)
    # elemental
    V("elemental", "attack", [L("fire_whoosh", [0.2, 1.0], 0, (-4, -2), [hp(80), env(0.1, 0.3, 0.3)]),
                              L("rock_smash", pick("rock_smash", lo=0.2, hi=0.6), -6, (-4, -2), [hp(100), e(0.5)], start=0.3)], 0.8)
    V("elemental", "hurt", [L("rock_hit", pick("rock_hit", lo=0.1, hi=0.35), 0, (-3, -1), [hp(100), e(0.35)]),
                            L("campfire", "hit:*", -6, (-2, 0), [hp(500), e(0.3)], len=0.3, hit0=5)], 0.4)
    V("elemental", "death", [L("fire_whoosh", [0.6, 1.8], 0, (-6, -4), [hp(60), lp(3000), env(0.01, 0.5, 0.7)]),
                             L("rock_drop", pick("rock_drop", lo=0.3, hi=1.0), -4, (-5, -3), [hp(80), env(0.01, 0.4, 0.6)], start=0.4)], 1.5)
    V("elemental", "idle", [L("ember_loop", "slice:1:40", 0, (-3, -1), [hp(200), lp(5000), env(0.2, 0.4, 0.3)], len=0.9)], 1.0, lufs=-26)
    # fungal
    V("fungal", "attack", [L("pop41", None, 0, (-6, -4), [hp(100), e(0.2)]),
                           L("slime63", pick("slime63", lo=0.2, hi=0.6), -2, (-4, -2), [hp(100), e(0.6)], start=0.05),
                           L("bubbles", "slice:0:3.5", -10, (-3, -1), [hp(200), e(0.4)], start=0.15, len=0.4)], 0.7)
    V("fungal", "hurt", [L("slime16", pick("slime16", lo=0.1, hi=0.35), 0, (-5, -3), [hp(150), lp(3500), e(0.35)]),
                         L("pop31", None, -8, (-6, -4), [hp(150), lp(3000), e(0.15)])], 0.4)
    V("fungal", "death", [L("veg_tear", pick("veg_tear", lo=0.4, hi=1.2), 0, (-5, -3), [hp(100), env(0.01, 0.5, 0.6)]),
                          L("veg_drench", "slice:0:1.3", -4, (-4, -2), [hp(100), env(0.05, 0.4, 0.5)], start=0.3, len=0.9)], 1.3)
    V("fungal", "idle", [L("slime_m45", "slice:0:0.7", 0, (-6, -4), [hp(100), lp(4000), env(0.1, 0.2, 0.2)], len=0.6)], 0.7, lufs=-26)
    # giant
    V("giant", "attack", [L("v_orc", pick("v_orc", lo=0.4, hi=0.9), 0, (-7, -5), vc + [lp(3500), e(0.8)])], 0.9)
    V("giant", "hurt", [L("v_growl_effort", pick("v_growl_effort", lo=0.15, hi=0.5), 0, (-7, -5), vc + [lp(3500), e(0.45)])], 0.5)
    V("giant", "death", [L("v_herbivore", pick("v_herbivore", lo=0.8, hi=1.6), 0, (-8, -6), vc + [lp(3000), env(0.02, 0.6, 0.9)])], 1.6)
    V("giant", "idle", [L("v_dragon_huff", "slice:0:3.5", 0, (-9, -7), vc + [lp(2000), env(0.15, 0.4, 0.4)], len=0.9)], 1.0)
    # heroes and humans
    V("hero", "attack", [L("v_m_aiyah", pick("v_m_aiyah", lo=0.2, hi=0.6), 0, (-3, -1), vc + [e(0.6)], only=[0, 2]),
                         L("v_f_yell", pick("v_f_yell", lo=0.2, hi=0.6), 0, (-2, 0), vc + [e(0.6)], only=[1, 3])], 0.6)
    V("hero", "hurt", [L("v_m_gasp", None, 0, (-3, -1), vc + [e(0.35)], only=[0, 2], len=0.35),
                       L("v_f_dying", pick("v_f_dying", lo=0.12, hi=0.35), 0, (-1, 1), vc + [e(0.35)], only=[1, 3])], 0.4)
    V("hero", "death", [L("v_m_cough", pick("v_m_cough", lo=0.3, hi=1.0), 0, (-3, -2), vc + [env(0.01, 0.4, 0.6)], only=[0, 2]),
                        L("v_f_dying", pick("v_f_dying", lo=0.5, hi=1.2), 0, (-1, 0), vc + [env(0.01, 0.4, 0.6)], only=[1, 3])], 1.2)
    V("human_male", "attack", [L("v_m_yell", None, 0, (-2, 0), vc + [e(0.6)], len=0.6, only=[0, 2]),
                               L("v_m_aiyah", pick("v_m_aiyah", lo=0.2, hi=0.6), 0, (-4, -2), vc + [e(0.6)], only=[1, 3])], 0.65)
    V("human_male", "hurt", [L("v_m_gasp", None, 0, (-4, -2), vc + [e(0.35)], len=0.35),
                             L("v_exhale", None, -8, (-2, 0), vc + [e(0.25)], len=0.25)], 0.4)
    V("human_male", "death", [L("v_flutter_death", pick("v_flutter_death", lo=0.6, hi=1.4), 0, (-2, 0), vc + [env(0.01, 0.5, 0.7)])], 1.4)
    V("human_male", "idle", [L("v_m_pant", pick("v_m_pant", lo=0.3, hi=0.8), 0, (-3, -1), vc + [lp(4000), env(0.1, 0.2, 0.3)])], 0.8)
    V("human_female", "attack", [L("v_f_yell", pick("v_f_yell", lo=0.2, hi=0.65), 0, (-1, 1), vc + [e(0.65)])], 0.7)
    V("human_female", "hurt", [L("v_f_breaths", pick("v_f_breaths", lo=0.1, hi=0.35), 0, (-1, 1), vc + [e(0.35)])], 0.4)
    V("human_female", "death", [L("v_f_dying", pick("v_f_dying", lo=0.6, hi=1.4), 0, (-1, 0), vc + [env(0.01, 0.5, 0.7)])], 1.4)
    V("human_female", "idle", [L("v_f_idle", pick("v_f_idle", lo=0.2, hi=0.7), 0, (-1, 1), vc + [lp(5000), env(0.05, 0.2, 0.3)])], 0.8)
    # insect
    V("insect", "attack", [L("v_insect", [0.0, 0.7], 0, (-1, 1), [hp(200), e(0.7)]),
                           L("knuckles", pick("knuckles", lo=0.03, hi=0.1), -6, (3, 5), [hp(600), e(0.1)], start=0.05)], 0.75)
    V("insect", "hurt", [L("v_hiss11", pick("v_hiss11", lo=0.1, hi=0.35), 0, (1, 3), [hp(300), e(0.35)]),
                         L("crepitus", pick("crepitus", lo=0.03, hi=0.1), -6, (2, 4), [hp(600), e(0.1)])], 0.4)
    V("insect", "death", [L("bugs", "slice:1:30", 0, (-2, 0), [hp(200), env(0.01, 0.6, 0.6)], len=1.2),
                          L("celery", pick("celery", lo=0.1, hi=0.3), -4, (-3, -1), [hp(400), e(0.3)], start=0.1)], 1.3)
    V("insect", "idle", [L("ants", "slice:0:7", 0, (-2, 0), [hp(800), lp(7000), env(0.1, 0.3, 0.3)], len=0.8)], 0.9, lufs=-26)
    # undead
    V("undead", "attack", [L("v_zombie32", pick("v_zombie32", lo=0.3, hi=0.8), 0, (-3, -1), vc + [e(0.75)])], 0.8)
    V("undead", "hurt", [L("v_zombie02", pick("v_zombie02", lo=0.12, hi=0.4), 0, (-3, -1), vc + [e(0.4)])], 0.45)
    V("undead", "death", [L("v_zombie34", pick("v_zombie34", lo=0.7, hi=1.5), 0, (-4, -2), vc + [env(0.01, 0.5, 0.8)]),
                          L("knuckles", pick("knuckles", lo=0.05, hi=0.3), -6, (-4, -2), [hp(300), e(0.3)], start=0.6)], 1.5)
    V("undead", "idle", [L("v_monster11", pick("v_monster11", lo=0.3, hi=0.9), 0, (-5, -3), vc + [lp(4000), env(0.1, 0.3, 0.3)])], 0.9)
    # vermin
    V("vermin", "attack", [L("v_pig_sq3", pick("v_pig_sq3", lo=0.15, hi=0.5), 0, (4, 6), vc + [e(0.5)]),
                           L("v_epona_chatter", "slice:0:2.4", -6, (3, 5), vc + [e(0.4)], len=0.4)], 0.55)
    V("vermin", "hurt", [L("v_tiny_pain", pick("v_tiny_pain", lo=0.1, hi=0.3), 0, (3, 5), vc + [e(0.3)])], 0.35)
    V("vermin", "death", [L("v_pig_sq8", pick("v_pig_sq8", lo=0.3, hi=1.0, floor_db=-30), 0, (4, 7), vc + [env(0.01, 0.4, 0.6)], only=[0, 2]),
                          L("v_pig_sq3", pick("v_pig_sq3", lo=0.3, hi=1.0, floor_db=-30), 0, (5, 8), vc + [env(0.01, 0.4, 0.6)], only=[1, 3])], 1.0)
    V("vermin", "idle", [L("v_epona_chatter", "slice:0:2.4", 0, (4, 6), vc + [lp(7000), env(0.05, 0.2, 0.2)], len=0.5)], 0.6, lufs=-26)
    TAME = {"act.block": 5000, "act.reel": 5000, "block.gain": 4000, "card.hover": 4000, "card.play": 4500,
            "forge.upgrade": 7000, "hub.hero.select": 4500, "map.node.hover": 4500, "recruit": 4500,
            "status.focus": 6000, "status.lockdown": 5000, "status.vulnerable": 4500, "thorns": 5500,
            "voice.fungal.hurt": 5000, "voice.insect.idle": 5000, "relic.gain": 5000}
    for k, hz in TAME.items():
        B[k]["chain"][1:1] = [lp(hz), lp(hz * 1.5)]   # the lowpass is gentle (6 dB/oct): two of them
    return B


if __name__ == "__main__":
    sys.path.insert(0, os.path.join(HERE, "sfx2015"))
    import write
    R_ = build()
    # sounds rebuilt in sfx_redo.py (round 39) belong to that file now
    for ev in list(R_):
        rp = os.path.join(HERE, "recipes", ev + ".json")
        if os.path.exists(rp) and json.load(open(rp, encoding="utf-8")).get("by") == "sfx_redo":
            del R_[ev]
    only = sys.argv[1:]
    write.write(R_, only)
    print("%d recipes" % len(R_))
