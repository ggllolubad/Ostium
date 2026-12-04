"""Every ambience in the game as an ambient.py spec (see the ambience half of MUSIC_VIBES.md).

Each world has a bed (amb.<world>): the road, and events on it. Every fight room is the world's bed heard in that
room's space plus the room's own sounds (amb.room.<room>). The merchant, shrines and camps are the world's bed,
pulled back, with the stop's own sounds in front (amb.merchant.<world>, amb.shrine.<world>, amb.camp.<world>).
The abbey rooms are the garth heard through walls with each room's work in front. The six world beds made by hand
earlier (abbey, coast, drowned, foundry, rime, silence) are kept and used as the beds of their rooms and stops.
"""
import copy

# ------------------------------------------------------------------------------------------------- sources
S = {
    # the 2015 Sonniss bundle (paths start "2015/")
    "ilm_shop": "2015/Eiravaein Works - Ilmarinen/Ilmarinen,blacksmith,forge,lighthammer,anvil,hotiron,rattle,taphammer,belts,gears,ambiance.wav",
    "ilm_anvil": "2015/Eiravaein Works - Ilmarinen/Ilmarinen,blacksmith,forge,hammer,anvil,strike,loose,ringing,splash,iron,thin.M.wav",
    "ilm_grind": "2015/Eiravaein Works - Ilmarinen/Ilmarinen,blacksmith,forge,handgrinder,blade,gritty,scrape,slow,shudder,buzz,wide.wav",
    "whale_low": "2015/Varazuvi - Underwater Whale/Whale Call Low (echo) 9.wav",
    "whale_mid": "2015/Varazuvi - Underwater Whale/Whale Call Mid (echo) 8.wav",
    "whale_high": "2015/Varazuvi - Underwater Whale/Whale Call High (echo) 14.wav",
    "whale_answer": "2015/Varazuvi - Underwater Whale/Whale Call-Answer Close (echo) 7.wav",
    "storm_eye": "344 Audio - Extreme Winds Vol. 1/WINDDsgn_EXT, Eye Of The Storm_344 Audio_Extreme Winds Vol 1.wav",
    "chimney": "InMotionAudio - Chimney Wind/WINDInt_ChimneyWind05_InMotionAudio_ChimneyWind.wav",
    "whip": "Epic Stock Media - Synthesized Nature Loops and Sounds/WINDInt_Loop Weather Wind Whipping Constricted Flow Turbulent 01_ESM_SNLS.wav",
    "rattle": "The Noisery - City Rain/WINDInt_Wind Strong Metal Rattle_The Noisery_City Rain.wav",
    "gusts": "The Noisery - City Rain/WINDTonl_Wind Strong Gusts Hurricane Vents Rattle 06_The Noisery_City Rain.wav",
    "storm11": "InMotionAudio - Back Garden Storm/STORM_StormAmbience11_InMotionAudio_BackGardenStorm.wav",
    "storm13": "InMotionAudio - Back Garden Storm/STORM_StormAmbience13_InMotionAudio_BackGardenStorm.wav",
    "texas": "Epic Stock Media - Public Spaces - Storms Lakes Parks and Rural Nature Exteriors/STORM_Texas Rain Thunder Initial Crash Boom Storm 01 Clap Lightning_ESM_CPS.wav",
    "thunder": "Jake Fielding - Interior Wind Rain and Storms/THUN_Interior Thunder Rumble_JF_INT Storm_01.wav",
    "rain_heavy": "Jake Fielding - Interior Wind Rain and Storms/RAINInt_Heavy Rain on Window,  Constant _JF_INT Storm.wav",
    "rain_light": "The Noisery - City Rain/RAINInt_Rain Light Interior Hail Storm_The Noisery_City Rain.wav",
    "hail": "Jake Fielding - Interior Wind Rain and Storms/HAIL_Hail on Door Window, UVPC_JF_INT Storm.wav",
    "waves": "Just Sound Effects - Rocky Coast of Norway/WATRWave_Soft Waves Cliffs_JSE_RCoN_Stereo.wav",
    "pebbles": "Just Sound Effects - Rocky Coast of Norway/WATRWave_Medium Waves at Pebble Beach_JSE_RCoN_Stereo.wav",
    "lake": "Just Sound Effects - Highlands of Norway/WATRLap_Small Waves sloshing onto Rock Slabs at huge Glacial Lake _JSE_HoN_Quad.wav",
    "dock": "Epic Stock Media - Public Spaces - Storms Lakes Parks and Rural Nature Exteriors/WATRLap_Summer Tennessee Lake Dock Water Ripples Wake Wave Gentle 05 Distant_ESM_CPS.wav",
    "bubble": "344 Audio - Elemental Palette Designed Vol. 1/WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, Hit 04_344 Audio_Elemental Palette Designed Vol 1.wav",
    "gurgle": "SoundBits - Vox Bestiae - Source Elements/CREAAqua_Aquatic Creature Gurgling 2_SNDBTS_VB-SE.wav",
    "cauldron": "344 Audio - Haunting Ambiences Vol. 5/FIRECrkl_Fire Crackling, Popping, Witch's Cauldron_344 Audio_Haunting Ambiences Vol 5.wav",
    "campfire": "Ivo Vicic - Campfire - Bonfire FX/24 Campfire, Dropping Fresh Pine Branches in Fire, Crackling, Sizzling Strong, Close 02.wav",
    "campfire2": "Ivo Vicic - Campfire FX - Ambisonic/Camp fire, crackling, putting oil in fire, close, night_B-format, Ambix.wav",
    "fireloop": "Epic Stock Media - Synthesized Nature Loops and Sounds/FIREBurn_Loop Elements Fire Crackling Crunchy Flame Burn 03_ESM_SNLS.wav",
    "evil": "344 Audio - Ghostly Presences Vol. 1/AMBDsgn_Evil Spell Ambience_344 Audio_Ghostly Presences.wav",
    "bangs": "344 Audio - Haunting Ambiences Vol. 3/METLImpt_Metal Bangs, Metal Hits, Banging On Doors_344 Audio_Haunting Ambiences Vol 3.wav",
    "prison": "344 Audio - Haunting Ambiences Vol. 3/WOODImpt_Wooden Hit, Dark, Heavy Hit, Vampire's Prison_344 Audio_Haunting Ambiences Vol 3.wav",
    "breath": "344 Audio - Haunting Ambiences Vol. 5/HMNBrth_Respirator, Specimen Breathing, Mad Scientist Lab_344 Audio_Haunting Ambiences Vol 5.wav",
    "whistle": "InMotionAudio - The Death Whistle/CREAEthr_Aztec Death Whistle Drone_05_IMA_Death Whistle Samples.wav",
    "spellbound": "Alexander Kopeikin - Emotion and Magic/magic, drone, tension, spellbound, evanescence-002.wav",
    "astral": "Alexander Kopeikin - Emotion and Magic/magic, energy flow, astral travel-015.wav",
    "industrial": "Cinematic Sound Design - Sci-Fi Drones/Dark Industrial Ambience.wav",
    "roomtone": "Cinematic Sound Design - Sci-Fi Drones/Roomtone Space Ship Interior Muted.wav",
    "forest_synth": "Epic Stock Media - Strange Game Ambient Loops 3/DSGNSynth_Dark Loop Mystic Forest Tonal Steady Synth_ESM_SGA3.wav",
    "reactor": "Epic Stock Media - Strange Game Ambient Loops 3/DSGNSynth_Scifi Loop Ship Reactor Synth Layer Layered Saw Buzz_ESM_SGA3.wav",
    "shimmer": "Epic Stock Media - Strange Game Ambient Loops 3/MAGShim_Shimmer Loop Small Bell Metal Taps_ESM_SGA3.wav",
    "factory": "Epic Stock Media - Strange Game Ambient Loops 3/AMBRoom_Factory Loop Heavy Machinery Tonal Roomtone Dark Wind Vent_ESM_SGA3.wav",
    "jungle": "Epic Stock Media - Synthesized Nature Loops and Sounds/AMBTrop_Loop Ambience Jungle Night Humid Birds Bug Chirps 01_ESM_SNLS.wav",
    "frog": "Epic Stock Media - Synthesized Nature Loops and Sounds/ANMLAmph_Animal Frog Echo Short Squished Frequency Formant 03_ESM_SNLS.wav",
    "crickets": "344 Audio - East Coast America Vol. 1/AMBSubn_Ambience, Forest Crickets, Birds, Connecticut 02_344 Audio_East Coast America.wav",
    "meadow": "Just Sound Effects - Highlands of Norway/AMBSwmp_Meadow Pipits calling many Insects humming Wind blowing through Grass_JSE_HoN_Stereo.wav",
    "clock1": "344 Audio - Antique Clocks/CLOCKTick_Crooked Antique Clock_344 Audio_Antique Clocks.wav",
    "clock2": "344 Audio - Antique Clocks/CLOCKTick_You're Running Late _344 Audio_Antique Clocks.wav",
    "pages": "344 Audio - Antique Books/PAPRMisc_Antique Books Slow Page Turns 6_344 Audio_Antiques - Books.wav",
    "lock": "344 Audio - Antique Small Metals/METLMvmt_  Tinkering Antique Lock_344 Audio_Antique Small Metals.wav",
    "cloth": "Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms/CLOTHFlp_Action Inventory Open Flip Cloth Canvas Bag Slide Light 02_ESM_FG2.wav",
    "spring": "Epic Stock Media - HD Lock And Mechanism Sound Design Kit/METLTonl_Item Spring Wire Impact Flick Top Clatter Light Tap Roll Handling Short 01_ESM_HDLM.wav",
    "bells_near": "Ivo Vicic - Church Bells/04 Church Bells, Near Distance, In Church Tower-3 Different Bell 02.wav",
    "bells_far": "Ivo Vicic - Church Bells/25 Church Bells, Far Distance, Rural Soundscape Distant, Hills Ridge, Spring 02.wav",
    "hum_deep": "Jake Fielding - Fridge Hums Vol.2/MACHAppl_Deep Fridge Hum, Buzz, Electric Tone, Deep_Jake Fielding_Fridge Hums Pt2.wav",
    "hum_rhythm": "Jake Fielding - Fridge Hums Vol.2/MACHAppl_Rhythmic Electric Fridge Hum, Buzz, Static,_Jake Fielding_Fridge Hums Pt2.wav",
    "elec": "344 Audio - East Coast America Vol. 1/AMBSubn_Electricity Hum, Lightbulb,  Coil Pickup 01_344 Audio_East Coast America.wav",
    "arc": "InMotionAudio - Arc/ELECArc_ArcDesign15_InMotionAudio_Arc.wav",
    "buzz": "InMotionAudio - Arc/ELECBuzz_Buzz27_InMotionAudio_Arc.wav",
    "screech": "The Noisery - Moaning Metal/DSGNTonl_Designed Metal Bowed Screech Tonal Reverb 7_The Noisery_Moaning Metal.wav",
    "scrape": "The Noisery - Moaning Metal/DSGNTonl_Metal Scrape Low Tonal LFE 4_The Noisery_Moaning Metal.wav",
    "thud": "The Noisery - Moaning Metal/DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_The Noisery_Moaning Metal.wav",
    "drag": "344 Audio - Extreme Winds Vol. 1/METLFric_Large Metal Box, Drag, Geofon_344 Audio_Extreme Winds Vol 1.wav",
    "crane": "Victor Ermakov - Industrial Ambiences - Ship Repair Factory/MACHInd_Crane Onboard Ride Squeaks Motors_CW.wav",
    "ice": "Alexander Kopeikin - 100 kHz Designed Ice/ice, movement, ice drift, ice field cracking up, initial, wide-001.wav",
    "ice_snap": "Alexander Kopeikin - 100 kHz Designed Ice/ice, crack, ice block snapping-001.wav",
    "ice_fissure": "Alexander Kopeikin - 100 kHz Designed Ice/ice, surface cracking, fissure, fast, hard-003.wav",
    "braam": "Jake Fielding - Cinematic Horn Braams/DSGNBram____Cinematic Horn Braam, Epic, Cinematic, Dark, Instrument, Huge-32.wav",
    "noisebox": "InMotionAudio - Sinister Textures 4/DSGNErie_NoiseBoxHit_10_InMotionAudio_SinisterTextures4.wav",
    "insect": "SoundBits - Vox Bestiae - Source Elements/CREAInsc_Insectoid Creature Tremble Attack Long 1_SNDBTS_VB-SE.wav",
    "ethereal": "SoundBits - Vox Bestiae - Source Elements/CREAEthr_Ethereal Entity Grim Pain Long 4_SNDBTS_VB-SE.wav",
    "musicbox_a": "Sonic Bat - Music Boxes/SBmb_Music Box A 013.wav",
    "musicbox_c": "Sonic Bat - Music Boxes/SBmb_Music Box C 059.wav",
    "metal_hit": "David Dumais Audio - Melee Weapons Sound Effects Pack 2/METLImpt_METAL SWING HIT Weapon Swing To Metallic Body Impact And Resonant Tail 01_DDUMAIS_MWP2.wav",
    "shield": "344 Audio - Historical Weapons Vol. 2/WEAPArmr_Metal Shield Spin On Floor, Buckler MKH_344 Audio_Medieval Weapons Vol 2.wav",
}


def lp(hz):
    return {"fx": "lpf", "hz": hz}


def hp(hz):
    return {"fx": "hpf", "hz": hz}


def rv(room=.8, wet=.3, damp=.5):
    return {"fx": "reverb", "room": room, "wet": wet, "dry": 1.0, "damp": damp}


def B(key, gain=0.0, pitch=0, chain=(), sway=None, **kw):
    d = {"src": S.get(key, key), "gain_db": gain, "chain": list(chain)}
    if pitch:
        d["pitch"] = pitch
    if sway:
        d["sway"] = sway
    d.update(kw)
    return d


def E(key, every, gain=0.0, pitch=(0, 0), chain=(), cuts="onsets", **kw):
    d = {"src": S.get(key, key), "every": list(every), "gain_db": gain, "pitch": list(pitch), "chain": list(chain),
         "cuts": cuts}
    d.update(kw)
    return d


def T(inst, note, every=None, gain=0.0, **kw):
    d = {"inst": inst, "note": note, "gain_db": gain}
    if every:
        d["every"] = list(every)
    else:
        d["hold"] = True
    d.update(kw)
    return d


BOWED = lambda every=(18, 34), gain=-8: T("GM-StylePerc", [101, 102, 103, 104], every, gain, dur=10, sustain=False,  # noqa: E731
                                          release=5, vel=40, chain=[hp(300)])


# ------------------------------------------------------------------------------------------------- world beds
# The six made by hand earlier stay; the other worlds get beds here, written to MUSIC_VIBES.md's "Ambience" lines.
OLD = {"abbey": "amb/abbey/abbey_01.ogg", "coast": "amb/coast/coast_01.ogg", "drowned": "amb/drowned/drowned_02.ogg",
       "foundry": "amb/foundry/foundry_01.ogg", "rime": "amb/rime/rime_02.ogg", "silence": "amb/silence/silence_01.ogg"}

WORLD = {
    "baths": dict(  # boiling pools in a marble temple: simmer, steam hiss, drips, a hall that rings
        beds=[B("dock", -2, -5, [hp(80), lp(2500)], sway=(11, 3)), B("cauldron", -8, -3, [hp(80), lp(1800)]),
              B("rain_light", -16, 0, [hp(3000), lp(9000)])],
        noise=[{"color": "pink", "gain_db": -14, "chain": [hp(4000), lp(11000)], "sway": (7, 6)}],
        events=[E("bubble", (4, 9), -10, (-9, -3), [lp(3000)]), E("prison", (14, 26), -16, (2, 5), [lp(2500)], len=2.0)],
        chain=[rv(.88, .34, .35)]),
    "mire": dict(  # a poison fen at dusk: low insects, frogs, slow water, stilts creaking
        beds=[B("jungle", -3, -4, [lp(3500)]), B("dock", -6, -7, [lp(1400)]),
              B("meadow", -14, -5, [lp(3000), hp(200)])],
        events=[E("frog", (2.5, 6), -8, (-6, 2), [lp(4000)], cuts=[[0, 2.0]]),
                E("gurgle", (9, 18), -10, (-7, -3), [lp(2000)]),
                E("crane", (16, 30), -18, (-8, -5), [lp(1500)], len=3.0)],
        chain=[rv(.6, .2, .75)]),
    "pits": dict(  # brimstone mines; the air burns; the mine breathes; picks far off
        beds=[B("industrial", -2, -5, [hp(70), lp(900)]), B("breath", -6, -9, [hp(80), lp(1200)], sway=(13, 4)),
              B("cauldron", -12, -7, [lp(1500)])],
        events=[E("metal_hit", (7, 15), -14, (-9, -5), [lp(2000), hp(300)]),
                E("drag", (20, 40), -14, (-5, -2), [lp(1500)], len=4.0)],
        chain=[rv(.7, .3, .8)]),
    "fleet": dict(  # a war fleet frozen into the sea: wind over the ice, timbers groaning, rigging rattling
        beds=[B("storm_eye", -2, -2, [lp(3500)], sway=(17, 4)), B("ice", -8, -5, [lp(1200)]),
              B("rattle", -14, -3, [hp(800), lp(6000)])],
        events=[E("crane", (8, 16), -10, (-12, -7), [lp(1800)], len=3.0),
                E("ice_snap", (18, 34), -14, (-5, -1), [lp(5000)])],
        chain=[rv(.95, .3, .3)]),
    "barrow": dict(  # burial mounds under cold wind; a low dirge tone; something knocking inside
        beds=[B("chimney", -2, -4, [lp(2500)], sway=(19, 4)), B("whistle", -14, -12, [lp(800)])],
        tones=[BOWED((20, 36), -10)],
        events=[E("prison", (12, 24), -12, (-6, -2), [lp(1500)], len=2.0),
                E("bangs", (25, 45), -18, (-7, -4), [lp(1000)], len=2.5)],
        chain=[rv(.85, .3, .7)]),
    "spire": dict(  # an observatory where time was stopped: clocks ticking inside ice, a thin cold air, swells
        beds=[B("clock1", -13, 0, [hp(400), lp(4000)]), B("clock2", -17, -3, [hp(300), lp(3500)]),
              B("whip", -12, -5, [hp(1500), lp(7000)], sway=(9, 5)), B("elec", -18, -12, [lp(400)])],
        tones=[T("ViolinEnsSusVib-Quiet", [88, 91, 95], (16, 28), -10, dur=6, attack=3, release=3,
                 chain=[hp(2000)])],
        events=[E("shimmer", (10, 20), -12, (-2, 2), [hp(1500)], len=3.0, reverse=True)],
        chain=[rv(.9, .32, .2)]),
    "hive": dict(  # hive towers on a lightning plain: a living buzz, chitter, distant thunder, sparks
        beds=[B("hum_rhythm", -4, 5, [hp(150), lp(2500)], sway=(5, 4)), B("jungle", -12, 7, [hp(1500), lp(6000)]),
              B("reactor", -14, 0, [hp(400), lp(3000)])],
        events=[E("insect", (5, 11), -10, (-3, 6), [hp(500)]), E("thunder", (20, 40), -12, (-3, 0), [lp(900)], len=6),
                E("arc", (12, 24), -16, (-2, 3), [hp(800)])],
        chain=[rv(.6, .2, .5)]),
    "sky": dict(  # a heaven torn open: a vast wind, the flow of the tears, far thunder, chimes in the ruins
        beds=[B("storm_eye", -2, -5, [lp(4000)], sway=(23, 5)), B("astral", -6, -2, [lp(6000)]),
              B("shimmer", -14, -5, [hp(1200)])],
        tones=[T("GM-StylePerc", [42], (22, 40), -12, dur=6, sustain=False, release=4, vel=45, chain=[lp(4000)])],
        events=[E("texas", (18, 34), -10, (-6, -3), [lp(1200)], cuts=[[0, 9], [40, 50], [90, 100]]),
                E("braam", (35, 55), -18, (-7, -5), [lp(1500)], cuts=[[0, 12]])],
        chain=[rv(.97, .36, .25)]),
    "pyre": dict(  # a cathedral of black fire that gives no light: a low roar, evil air, far bells pitched down
        beds=[B("cauldron", -2, -9, [hp(70), lp(1400)], sway=(9, 3)), B("evil", -6, -3, [hp(60), lp(5000)]),
              B("fireloop", -16, -12, [lp(800)])],
        events=[E("bells_far", (20, 36), -12, (-7, -5), [lp(2000)], cuts=[[0, 12], [30, 42], [60, 72]]),
                E("bangs", (24, 40), -18, (-6, -4), [lp(900)], len=2.5)],
        chain=[rv(.95, .34, .6)]),
    "garden": dict(  # a fey garden gone to rot: a humming grove, odd birds, a music box that slips
        beds=[B("forest_synth", -4, -2, [lp(6000)], sway=(14, 3)), B("crickets", -6, 3, [hp(500)]),
              B("meadow", -12, 2, [hp(800)])],
        events=[E("musicbox_a", (12, 22), -10, (-4, 1), [lp(6000)], cuts=[[0, 3]]),
                E("musicbox_c", (16, 28), -12, (-6, -1), [lp(5000)], cuts=[[0, 3]], reverse=True),
                E("gurgle", (14, 26), -14, (3, 7), [hp(400)])],
        chain=[rv(.82, .28, .4)]),
}


def world_bed(wk, gain=0.0, chain=(), pitch=0):
    """The world's bed as one layer: the hand-made file for the six older worlds, else a fresh render later."""
    if wk in OLD:
        return [B("asset:" + OLD[wk], gain, pitch, chain)]
    return [B("asset:amb/%s/%s_01.ogg" % (wk, wk), gain, pitch, chain)]


# ------------------------------------------------------------------------------------------------- accents
ACC = {
    # water
    "drips": [E("bubble", (1.5, 4), -6, (2, 9), [hp(600), lp(7000)], tail=1.0)],
    "lapping": [B("dock", -6, -3, [lp(2500)])],
    "deep_water": [B("lake", -6, -9, [lp(900)], sway=(12, 4))],
    # whale song far off through the water (2015 Varazuvi recordings)
    "whales": [E("whale_low", (34, 56), 0, (-3, 0), [lp(1500)], cuts=[[0, 4.65]]),
               E("whale_mid", (40, 64), -2, (-2, 0), [lp(2500)], cuts=[[0, 5.78]]),
               E("whale_answer", (50, 80), -3, (-3, -1), [lp(2500)], cuts=[[0, 9.05]])],
    "surf": [B("waves", -4, 0, [lp(5000)])],
    "rain": [B("rain_heavy", -8, -2, [lp(5000)])],
    "gurgles": [E("gurgle", (6, 12), -10, (-6, -2), [lp(2500)])],
    # air
    "wind_high": [B("whip", -8, 0, [hp(1200)], sway=(8, 6))],
    "wind_howl": [B("gusts", -6, -2, [lp(4000)], sway=(13, 5))],
    "draught": [B("chimney", -8, 0, [hp(500)], sway=(10, 5))],
    "storm": [B("storm11", -4, 0, [lp(6000)])],
    "thunder": [E("thunder", (14, 26), -6, (-3, 0), [lp(1200)], len=6.0)],
    # fire
    "fire": [B("campfire", -4, 0, [lp(7000)])],
    "furnace": [B("cauldron", -2, -6, [lp(2000)], sway=(6, 3))],
    "embers": [B("fireloop", -10, -5, [lp(2500)])],
    "candles": [B("fireloop", -14, 4, [hp(2500), lp(9000)])],
    # stone, wood, metal
    "creaks": [E("crane", (6, 14), -10, (-10, -6), [lp(2000)], len=3.0)],
    "knocks": [E("prison", (8, 16), -10, (-4, 0), [lp(2500)], len=2.0)],
    "clanks": [E("metal_hit", (5, 11), -10, (-7, -2), [hp(300)])],
    "chains": [E("shield", (12, 22), -14, (-5, -1), [lp(3000)], len=3.0)],
    "machinery": [B("factory", -4, -2, [lp(3000)])],
    "hammering": [E("metal_hit", (1.2, 2.6), -6, (-3, 1), [hp(400)])],
    "bellows": [B("breath", -6, -10, [lp(900)], sway=(5, 6))],
    # a working smith (2015 Ilmarinen recordings): taps on the anvil with the shop's belts and rattle, a full strike
    # now and then, a blade on the grinder (the quench hiss is left out: Cole heard it as a whoosh on the strike)
    "smithing": [E("ilm_shop", (1.0, 2.4), 4, (-2, 1), [hp(200)], len=0.45),
                 E("ilm_anvil", (7, 14), 2, (-3, 0), [hp(300)], cuts=[[0, 0.43]]),
                 E("ilm_grind", (26, 44), -6, (-3, 0), [hp(400)], cuts=[[0, 1.42]])],
    "sparks": [E("arc", (5, 12), -12, (-2, 4), [hp(1000)])],
    "electric": [B("elec", -10, -5, [lp(3000)])],
    "rumble": [B("industrial", -6, -8, [lp(500)])],
    "metal_groan": [E("screech", (14, 26), -14, (-9, -5), [lp(2000)], len=4.0)],
    # ice
    "ice_creak": [B("ice", -6, -3, [lp(2500)])],
    "ice_snaps": [E("ice_snap", (6, 14), -10, (-4, 2), [lp(6000)])],
    "ice_fissures": [E("ice_fissure", (9, 18), -12, (-5, 0))],
    # sacred and strange
    "bells_drowned": [E("bells_near", (14, 26), -8, (-5, -3), [lp(1200)], cuts=[[0, 9], [20, 29], [40, 49]])],
    "bells_near": [E("bells_near", (16, 28), -6, (-2, 0), [lp(4000)], cuts=[[0, 9], [20, 29], [40, 49]])],
    "bells_far": [E("bells_far", (20, 34), -10, (-3, -1), [lp(3000)], cuts=[[0, 12], [30, 42]])],
    "choir": [T("TromboneSus", [46, 53], None, -14, vel=35, attack=4, chain=[lp(1500)]),
              T("FHornMute", [58], None, -18, vel=30, attack=5)],
    "organ": [T("OrganQuietPedal", [36, 43], None, -12, vel=40, attack=4)],
    "dread": [B("spellbound", -8, -3, [lp(4000)])],
    "evil": [B("evil", -6, 0, [lp(6000)])],
    "whispers": [E("ethereal", (16, 30), -16, (-5, 0), [hp(400)])],
    "braam": [E("braam", (30, 50), -14, (-5, -3), [lp(1500)], cuts=[[0, 12]])],
    "bowed": [BOWED((14, 26), -8)],
    "shimmer": [B("shimmer", -10, 0, [hp(1000)])],
    "astral": [B("astral", -6, 0, [lp(7000)])],
    "breathing": [B("breath", -6, -5, [lp(1500)], sway=(7, 4))],
    "bones": [E("prison", (3, 7), -12, (5, 9), [hp(800), lp(6000)], len=0.6)],
    "clocks": [B("clock2", -6, 0, [hp(300)])],
    "big_clock": [B("clock1", -4, -12, [lp(1500)])],
    "gears": [E("spring", (4, 9), -12, (-4, 2), [hp(600)])],
    "bugs": [B("jungle", -6, 0, [hp(800)])],
    "buzz": [B("hum_rhythm", -6, 7, [hp(300)], sway=(4, 5))],
    "chitter": [E("insect", (3, 7), -10, (0, 8), [hp(600)])],
    "frogs": [E("frog", (2, 5), -8, (-5, 3), cuts=[[0, 2.0]])],
    "birds": [B("crickets", -6, 0, [hp(1200)])],
    "music_box": [E("musicbox_a", (8, 16), -10, (-5, 2), [lp(5000)], cuts=[[0, 3]])],
    "grove": [B("forest_synth", -6, 0, [lp(5000)])],
    "hush": [B("roomtone", -8, -2, [lp(1500)])],
    "pages": [E("pages", (8, 16), -10, (-1, 1), [hp(300)], len=2.0)],
    "cloth": [E("cloth", (7, 14), -12, (-3, 2), cuts=[[0, 1.0]])],
    "coins": [E("lock", (6, 12), -12, (2, 6), [hp(1500)])],
    # the crypt beneath the church: the church's organ heard through the floor; its oak joists over the undercroft
    "organ_above": [T("OrganQuietPedal", [38, 45], None, -16, vel=35, attack=6, chain=[lp(500)])],
    "joists": [E("crane", (16, 30), -22, (-10, -7), [lp(1000)], len=2.5)],
    "votive": [B("fireloop", -20, 4, [hp(2000), lp(6000)])],   # a rack of small candles: softer, darker than "candles"
}


def acc(*names):
    beds, events, tones = [], [], []
    for n in names:
        for x in ACC[n]:
            (tones if "inst" in x else events if "every" in x and "src" in x else beds).append(copy.deepcopy(x))
    return beds, events, tones


SPACES = {   # how a world's bed is heard in a room: (gain dB, chain, room reverb)
    "open": (0, [], rv(.8, .22, .5)),
    "hall": (-4, [lp(5000)], rv(.92, .34, .5)),
    "interior": (-9, [lp(1800)], rv(.6, .22, .6)),
    "deep": (-8, [lp(1200)], rv(.85, .34, .75)),
    "tight": (-12, [lp(1200)], rv(.4, .15, .7)),
    "high": (-2, [hp(400)], rv(.9, .26, .3)),
}

# every fight room: world, space, accents
ROOMS = {
    "nave": ("drowned", "hall", ["bells_drowned", "organ", "drips"]),
    "ossuary": ("drowned", "interior", ["bones", "drips", "whispers"]),
    "belfry": ("drowned", "high", ["bells_drowned", "creaks", "deep_water"]),
    "brine_grotto": ("drowned", "deep", ["lapping", "gurgles", "whales"]),
    "stair": ("drowned", "interior", ["drips", "deep_water"]),
    "throne": ("drowned", "hall", ["choir", "bells_drowned", "braam"]),
    "baths_cistern": ("baths", "deep", ["drips", "deep_water"]),
    "baths_furnace": ("baths", "interior", ["furnace", "bellows", "clanks"]),
    "baths_pool": ("baths", "hall", ["lapping", "drips"]),
    "baths_boss": ("baths", "hall", ["furnace", "lapping", "choir"]),
    "mire_bog": ("mire", "open", ["frogs", "gurgles"]),
    "mire_drown": ("mire", "open", ["deep_water", "gurgles", "whispers"]),
    "mire_hut": ("mire", "interior", ["embers", "creaks", "rain"]),
    "mire_boss": ("mire", "open", ["frogs", "dread", "knocks"]),
    "foundry_floor": ("foundry", "open", ["hammering", "furnace", "machinery"]),
    "foundry_mould": ("foundry", "interior", ["furnace", "metal_groan", "embers"]),
    "foundry_roof": ("foundry", "high", ["storm", "thunder", "sparks"]),
    "foundry_boss": ("foundry", "hall", ["machinery", "thunder", "sparks", "hammering"]),
    "pits_shaft": ("pits", "deep", ["drips", "creaks", "rumble"]),
    "pits_vent": ("pits", "interior", ["breathing", "furnace"]),
    "pits_chapel": ("pits", "interior", ["candles", "bells_far", "breathing"]),
    "pits_boss": ("pits", "deep", ["breathing", "rumble", "braam"]),
    "coast_cliffs": ("coast", "high", ["wind_howl", "surf"]),
    "coast_cove": ("coast", "open", ["surf", "drips"]),
    "coast_light": ("coast", "interior", ["embers", "wind_howl", "creaks"]),
    "coast_boss": ("coast", "open", ["storm", "thunder", "surf"]),
    "rime_glacier": ("rime", "open", ["ice_creak", "wind_high"]),
    "rime_crevasse": ("rime", "deep", ["ice_snaps", "drips", "embers"]),
    "rime_hall": ("rime", "hall", ["fire", "wind_howl", "creaks"]),
    "rime_breach": ("rime", "open", ["furnace", "ice_fissures"]),
    "rime_boss": ("rime", "hall", ["furnace", "ice_snaps", "braam"]),
    "fleet_deck": ("fleet", "open", ["creaks", "wind_howl", "chains"]),
    "fleet_hold": ("fleet", "interior", ["creaks", "drips", "knocks"]),
    "fleet_ice": ("fleet", "open", ["ice_creak", "ice_snaps"]),
    "fleet_boss": ("fleet", "open", ["ice_creak", "metal_groan", "braam"]),
    "barrow_mound": ("barrow", "open", ["draught", "knocks"]),
    "barrow_hall": ("barrow", "hall", ["embers", "bowed", "chains"]),
    "barrow_tomb": ("barrow", "tight", ["bones", "drips", "whispers"]),
    "barrow_boss": ("barrow", "hall", ["choir", "bowed", "knocks"]),
    "spire_stair": ("spire", "interior", ["clocks", "draught"]),
    "spire_orrery": ("spire", "hall", ["gears", "big_clock", "shimmer"]),
    "spire_dome": ("spire", "hall", ["big_clock", "wind_high", "bowed"]),
    "spire_top": ("spire", "high", ["wind_howl", "clocks", "shimmer"]),
    "spire_boss": ("spire", "hall", ["big_clock", "gears", "dread"]),
    "silence_tundra": ("silence", "open", ["wind_high"]),
    "silence_camp": ("silence", "open", ["embers"]),
    "silence_rift": ("silence", "deep", ["dread", "whispers"]),
    "silence_shrine": ("silence", "interior", ["bowed", "candles"]),
    "silence_boss": ("silence", "open", ["dread", "bowed", "braam"]),
    "hive_spires": ("hive", "high", ["buzz", "thunder"]),
    "hive_comb": ("hive", "interior", ["buzz", "chitter", "drips"]),
    "hive_brood": ("hive", "interior", ["chitter", "breathing", "gurgles"]),
    "hive_road": ("hive", "open", ["bugs", "thunder"]),
    "hive_boss": ("hive", "hall", ["buzz", "chitter", "braam"]),
    "sky_gate": ("sky", "open", ["wind_howl", "shimmer"]),
    "sky_ruins": ("sky", "open", ["astral", "creaks", "thunder"]),
    "sky_choir": ("sky", "hall", ["choir", "shimmer", "bells_far"]),
    "sky_throne": ("sky", "hall", ["organ", "astral", "braam"]),
    "sky_boss": ("sky", "open", ["storm", "astral", "braam"]),
    "pyre_nave": ("pyre", "hall", ["organ", "bells_near", "furnace"]),
    "pyre_crypt": ("pyre", "tight", ["bones", "candles", "whispers"]),
    "pyre_stake": ("pyre", "open", ["fire", "furnace", "bells_far"]),
    "pyre_boss": ("pyre", "hall", ["furnace", "choir", "bells_near"]),
    "garden_walk": ("garden", "open", ["birds", "music_box"]),
    "garden_hedge": ("garden", "open", ["bugs", "creaks"]),
    "garden_grove": ("garden", "open", ["grove", "frogs", "music_box"]),
    "garden_heart": ("garden", "hall", ["grove", "breathing", "whispers"]),
    "garden_boss": ("garden", "open", ["grove", "music_box", "braam"]),
    # the crypt beneath the church (Cole, 2026-12-03): the abbey heard through the stone overhead
    "crypt_stair": ("abbey", "tight", ["bones", "drips", "draught"]),        # the Charnel Gallery: bones settle, a draught down the stair
    "crypt_vault": ("abbey", "tight", ["votive", "organ_above", "joists"]),  # the Undercroft Chapel: votive candles, the church over it
}

# the stops on the road: the world pulled back, the stop's own sounds in front
STOPS = {
    "merchant": ((-6, [lp(3500)]), ["embers", "cloth", "coins", "creaks"]),
    "shrine": ((-9, [lp(2500)]), ["candles", "bowed", "hush"]),
    "camp": ((-7, [lp(3000)]), ["fire"]),
}

# the abbey rooms: the garth through walls (the hand-made garth ambience), each room's work in front
HUB = {
    "smithy": ["furnace", "smithing", "bellows"],
    "infirmarium": ["embers", "cloth", "drips"],
    "almonry": ["cloth", "coins", "creaks"],
    "cellarium": ["drips", "creaks", "hush"],
    "sacristy": ["candles", "bowed", "hush"],
    "scriptorium": ["pages", "candles", "clocks"],
    "chapter": ["hush", "draught", "embers"],
    "guesthouse": ["fire", "draught", "creaks"],
}


def specs():
    out = {}
    for wk, W in WORLD.items():
        out["amb." + wk] = dict(copy.deepcopy(W), len=64.0)
    for room, (wk, space, accs) in ROOMS.items():
        g, ch, room_rv = SPACES[space]
        beds, events, tones = acc(*accs)
        out["amb.room." + room] = {"len": 60.0, "beds": world_bed(wk, g, ch) + beds, "events": events,
                                   "tones": tones, "chain": [room_rv]}
    for stop, ((g, ch), accs) in STOPS.items():
        for wk in list(WORLD) + list(OLD):
            if wk == "abbey":
                continue
            beds, events, tones = acc(*accs)
            out["amb.%s.%s" % (stop, wk)] = {"len": 60.0, "beds": world_bed(wk, g, ch) + beds, "events": events,
                                             "tones": tones, "chain": [rv(.6, .2, .6)],
                                             "lufs": -25 if stop == "camp" else -26}
    for r, accs in HUB.items():
        beds, events, tones = acc(*accs)
        out["amb.abbey." + r] = {"len": 60.0, "beds": world_bed("abbey", -10, [lp(1500)]) + beds, "events": events,
                                 "tones": tones, "chain": [rv(.5, .18, .6)]}
    beds, events, tones = acc("draught", "dread", "whispers")
    out["amb.doors"] = {"len": 60.0, "beds": world_bed("abbey", -8, [lp(2000)]) + beds, "events": events,
                        "tones": tones, "chain": [rv(.92, .32, .4)]}
    return out
