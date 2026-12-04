"""Round 39: the sounds Cole sent back from rounds 37 and 38, rebuilt from the ground up (Cole, 2026-12-03: "just
total ground up restart"). Each has a new description (SFX_DESCRIPTIONS.md, section 10) and new library sources;
none reuses the source that carried the rejected take. Two carry his notes: block.gain ("metal shield noise is more
symbolic of a block") and status.regen ("no breath").

The hero voices are split by sex (Cole: "a male doesnt use a female sound"): voice.hero_male.* and
voice.hero_female.*, chosen per calling by data/audio_events.json "hero_voices".

python3 tools/audio/sfx_redo.py [event ...]   writes the recipes (locked ones are left alone).
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sfx_rest as s  # noqa: E402
from sfx_rest import A, L, I, Iv, R, pick, env, hp, lp, rv, REV, G, X  # noqa: E402

s.S.update({
    "buckler": G + "344 Audio - Historical Weapons Vol. 2/WEAPArmr_Metal Shield Spin On Floor, Buckler MKH_344 Audio_Medieval Weapons Vol 2.wav",
    "chainfence": X + "Robert Cordova - Base/Chain Link Fence 04.wav",
    "machete": X + "Soundopolis - Blades/Machete_Hit_Ring_Fienup_001.wav",
    "shelf16": X + "RDGSFX008 - The Metal Shelf/Metal Shelf Hit 16.wav",
    "cupwobble": X + "Eiravaein Works - Vaeyan I/Cup Wobbling,glass,abrupt attack,wide wobble,long release,extra hit.M.wav",
    "slide34": X + "Coll Anderson - Sliding Whoosh By/EFX SD Sliding Whoosh By 34.wav",
    "hk5": X + "NoizBoy - Hong Kong Action Kit - Hit Kit #2/HKAP2 Seq2.13 Whoosh 5.wav",
    "hk6": X + "NoizBoy - Hong Kong Action Kit - Hit Kit #2/HKAP2 Seq2.13 Whoosh 6.wav",
    "hk7": X + "NoizBoy - Hong Kong Action Kit - Hit Kit #2/HKAP2 Seq2.13 Whoosh 7.wav",
    "swirl42": X + "Mechanical Wave - Hits Whoosh/Swirl Whoosh_HW 42.wav",
    "scream_si": X + "Mechanical Wave - Sci-Fi-Invaders/Creature Scream_SI 07.wav",
    "robo_scream": X + "SoundMorph - Bloody Nightmare/Bloody Nightmare - Horror Impacts - Robotic Scream.wav",
    "bottles": X + "Sound Ex Machina - Kitchen Sounds 1.2/Arranging Bottles 01.wav",
    "ice_fissure": G + "Alexander Kopeikin - 100 kHz Designed Ice/ice, surface cracking, fissure, fast, hard-003.wav",
    "stalactite": X + "Mattia Cellotto - Crunch Mode/Ice,Impact,Throw,Snowball,Step,Snow,Stalactite,Various12.M.wav",
    "icecube_move": X + "Membrans - Ice Cold Sound Pack 01/Ice Cube Moving 04.wav",
    "crowd_soft": X + "Timothy McHugh - Crowd Laughter/WALLA - Crowd laugh and shout - Interior - Softer - 7.wav",
    "hall_tone": X + "Giorgio Riolo - SILENTSCAPES/SFXW001_indoor_roomtone_entrance hall.wav",
    "bracelet_shake": X + "Eiravaein Works - Vaeyan II/Apparel,bracelet,silver,ceramic,glass,leather,shake,single,bright,alternate.M.wav",
    "bracelet_adj": X + "Eiravaein Works - Vaeyan II/Apparel,bracelet,silver,ceramic,glass,leather,adjusting,clamorous,alternate.M.wav",
    "uc01": X + "Mechanical Wave - Undoing-Computer/Hit Impact Hard Metal Scrap Debris_UC 01.wav",
    "rocks_metal": X + "RDGSFX008 - The Metal Shelf/Falling Rocks on Metal 04.wav",
    "interference": X + "Soundopolis - Sci-Fi Electric/Texture_Interference_Grainy_LapsteelPickUps_Fienup_003.wav",
    "impulse_buzz": X + "Detunized - Newsreel Noises/Impulse_buzz tone.wav",
    "pearls": X + "Detunized - JustWater/Roeder_Pearls_01.wav",
    "dogfight": X + "Coll Anderson - Dog/EFX INT Dog Fight 01 A.M.wav",
    "waterpipe": X + "Soundopolis - Water 01/WaterPipe_Smoke_Fienup_003.wav",
    "f_cackle": X + "Sound Ex Machina - Laughs/Female hearty cackling laughter.M.wav",
    "mouse_ice": G + "Epic Stock Media - HD Game Materials/ICEFric_Dry Ice Squeak Metal Animal Mouse Imitation Short 07_ESM_HDGM.wav",
    "pig_snort12": X + "Coll Anderson - Pig/EFX SD Pig 02 Snort 12.wav",
    "wood_rattle": X + "Robert Cordova - Base/Wood Rattle 10.wav",
    "golf": X + "Soundopolis - Underwater/Underwater_Golfball_Bounce_Fienup_001.wav",
})
s.DESC.update(s.descriptions())


def build():
    B = {}
    W = -20.0
    # --- wind-ups
    B["act.block"] = R("act.block", [
        L("buckler", pick("buckler", lo=0.1, hi=0.35), 0, (-3, -1), [hp(150), lp(6000), env(0.01, 0.08, 0.15)]),
        L("chainfence", pick("chainfence", lo=0.08, hi=0.3), -7, (-2, 0), [hp(400), lp(7000), env(0.01, 0.05, 0.12)], start=0.02)],
        lufs=W, max_len=0.35)
    B["act.cast"] = R("act.cast", [
        L("cupwobble", pick("cupwobble", lo=0.3, hi=1.0), 0, (2, 5), [hp(300), lp(8000), REV, env(0.22, 0.06, 0.03)], len=0.36)]
        + Iv("FluteSusNV", [[0.0, 0.34, 84, 45]], [0, 2, -2, 3], gain=-10, dur=0.34, ring=0.04, attack=0.25, release=0.05),
        lufs=W, max_len=0.38)
    B["act.cleave"] = R("act.cleave", [
        L("hk5", None, 0, (-6, -4), [hp(70), lp(3000), env(0.18, 0.06, 0.06)], only=[0]),
        L("hk6", None, 0, (-6, -4), [hp(70), lp(3000), env(0.18, 0.06, 0.06)], only=[1]),
        L("hk7", None, 0, (-6, -4), [hp(70), lp(3000), env(0.18, 0.06, 0.06)], only=[2]),
        L("slide34", pick("slide34", lo=0.25, hi=0.45), 0, (-6, -4), [hp(70), lp(3000), env(0.18, 0.06, 0.06)], only=[3]),
        L("swirl42", pick("swirl42", lo=0.3, hi=0.45), -8, (-7, -5), [hp(50), lp(900), env(0.2, 0.05, 0.05)])],
        lufs=W, max_len=0.42)
    B["act.wail"] = R("act.wail", [
        L("scream_si", pick("scream_si", lo=0.3, hi=0.8, floor_db=-20), 0, (-2, 1), [hp(300), lp(8000), REV, env(0.28, 0.03, 0.02)], len=0.4),
        L("robo_scream", pick("robo_scream", lo=0.3, hi=0.8), -10, (-5, -3), [hp(200), lp(5000), REV, env(0.3, 0.02, 0.02)], len=0.4)],
        lufs=W, max_len=0.42)
    # --- block: a struck metal shield
    B["block.gain"] = R("block.gain", [
        L("machete", pick("machete", lo=0.15, hi=0.6), 0, (-4, -2), [hp(120), lp(7000), env(0, 0.08, 0.3)]),
        L("shelf16", pick("shelf16", lo=0.1, hi=0.5), -4, (-3, -1), [hp(80), lp(3000), env(0, 0.05, 0.25)]),
        L("buckler", pick("buckler", lo=0.05, hi=0.2), -9, (-2, 0), [hp(300), lp(6000), env(0, 0.03, 0.1)], start=0.01)],
        lufs=-19, max_len=0.55, fade=0.12)
    # --- card plays: the same laid-down card as the four accepted callings, a new identity on top
    base = [L("card_toss", None, 0, (-2, 0), [hp(200), lp(6000), env(0, 0.05, 0.12)])]
    B["card.play.bulwark"] = R("card.play.bulwark", base + [
        L("uc01", pick("uc01", lo=0.08, hi=0.3), -4, (-5, -3), [hp(100), lp(2500), env(0, 0.04, 0.15)], start=0.01)],
        lufs=-19, max_len=0.4)
    B["card.play.elementalist"] = R("card.play.elementalist", base + [
        L("lighter", pick("lighter", lo=0.1, hi=0.45), -4, (-1, 1), [hp(400), lp(8000), env(0, 0.08, 0.2)], start=0.02)],
        lufs=-19, max_len=0.45)
    B["card.play.vessel"] = R("card.play.vessel", base + [
        L("bottles", pick("bottles", lo=0.1, hi=0.4), -5, (-8, -6), [hp(120), lp(2200), env(0, 0.05, 0.25)], start=0.02)],
        lufs=-19, max_len=0.45)
    # --- statuses and states
    B["frozen"] = R("frozen", [
        L("ice_fissure", pick("ice_fissure", lo=0.2, hi=0.6), 0, (-2, 0), [hp(200), lp(10000), env(0, 0.15, 0.3)]),
        L("stalactite", pick("stalactite", lo=0.05, hi=0.3), -6, (0, 2), [hp(600), env(0, 0.05, 0.15)], start=0.15),
        L("icecube_move", pick("icecube_move", lo=0.05, hi=0.3), -10, (2, 4), [hp(1500), env(0, 0.05, 0.2)], start=0.3)],
        lufs=-16, max_len=0.9, fade=0.2)
    B["status.anchor"] = R("status.anchor", [
        L("uc01", pick("uc01", lo=0.2, hi=0.8), 0, (-7, -5), [hp(40), lp(1800), env(0, 0.15, 0.4)]),
        L("rocks_metal", pick("rocks_metal", lo=0.1, hi=0.4), -10, (-3, -1), [hp(150), lp(3000), env(0, 0.05, 0.2)], start=0.08)],
        lufs=-21, max_len=0.7, fade=0.15)
    B["status.might"] = R("status.might",
        Iv("FHornSus", [[0.0, 0.22, 48, 70], [0.16, 0.4, 55, 95]], [0, 2, -2, 3], dur=0.56, ring=0.25, attack=0.1, release=0.15)
        + [L("bracelet_adj", pick("bracelet_adj", lo=0.05, hi=0.2), -6, (-2, 0), [hp(300), lp(6000), env(0, 0.03, 0.08)], start=0.42)],
        lufs=-21, max_len=0.75, fade=0.15)
    B["status.neuro"] = R("status.neuro", [
        L("interference", "slice:0:9", 0, (0, 2), [hp(400), lp(9000), env(0.005, 0.05, 0.02)], len=0.08),
        L("interference", "slice:0:9", -2, (1, 3), [hp(400), lp(9000), env(0.005, 0.04, 0.02)], len=0.07, start=0.13),
        L("interference", "slice:0:9", -1, (-1, 1), [hp(400), lp(9000), env(0.005, 0.06, 0.03)], len=0.1, start=0.24),
        L("impulse_buzz", "slice:0:3", -9, (0, 2), [hp(200), lp(6000), env(0.005, 0.04, 0.03)], len=0.08, start=0.06)],
        lufs=-21, max_len=0.42)
    B["status.regen"] = R("status.regen",
        Iv("Harp", [[0.0, 0.5, 67, 50], [0.07, 0.5, 71, 55], [0.14, 0.5, 74, 60], [0.21, 0.6, 79, 55]], [0, 2, -3, 5],
           gain=0, dur=0.6, ring=0.5)
        + [L("pearls", "slice:0:25", -8, (2, 4), [hp(500), lp(9000), env(0.05, 0.25, 0.2)], len=0.5, start=0.05)],
        lufs=-21, max_len=0.9, fade=0.3)
    # --- hub and shop
    B["hub.building.enter.guesthouse"] = R("hub.building.enter.guesthouse", [
        L("wood_rattle", pick("wood_rattle", lo=0.05, hi=0.25), 0, (-3, -1), [hp(150), lp(5000), env(0, 0.05, 0.15)]),
        L("door_slide", pick("door_slide", lo=0.2, hi=0.7), -2, (-2, 0), [hp(80), lp(6000), env(0.01, 0.3, 0.3)], start=0.12),
        L("crowd_soft", "slice:0:7", -10, (-1, 1), [hp(200), lp(5000), env(0.25, 0.5, 0.4)], start=0.35, len=1.0),
        L("bracelet_shake", pick("bracelet_shake", lo=0.05, hi=0.25), -14, (2, 4), [hp(800), env(0, 0.05, 0.15)], start=0.7)],
        lufs=-19, max_len=1.4, fade=0.4)
    B["hub.church"] = R("hub.church", [
        L("shelf_creak", pick("shelf_creak", lo=0.3, hi=0.9), 0, (-6, -4), [hp(80), lp(3500), env(0.05, 0.4, 0.3)]),
        L("uc01", pick("uc01", lo=0.1, hi=0.4), -6, (-8, -6), [hp(60), lp(1500), env(0, 0.08, 0.3)], start=0.55),
        L("hall_tone", "slice:2:120", -6, (-1, 1), [hp(60), lp(6000), env(0.5, 0.8, 0.6)], start=0.5, len=1.7),
        I("OrganQuietPedal", [[0.0, 1.4, 36, 50], [0.0, 1.4, 43, 40]], gain=-9, dur=1.4, ring=0.6, attack=0.7, release=0.6,
          start=0.7)],
        lufs=-19, max_len=2.4, fade=0.7)
    B["reward.ostia"] = R("reward.ostia", [
        L("coin_flip", pick("coin_flip", lo=0.04, hi=0.25), 0, (-1, 1), [hp(500), lp(10000), env(0, 0.04, 0.15)]),
        L("coin_flip", pick("coin_flip", lo=0.04, hi=0.25)[1:] + pick("coin_flip", lo=0.04, hi=0.25)[:1], -2, (1, 3),
          [hp(500), lp(10000), env(0, 0.04, 0.15)], start=0.09),
        L("coin_flip", pick("coin_flip", lo=0.04, hi=0.25)[2:] + pick("coin_flip", lo=0.04, hi=0.25)[:2], -3, (-2, 0),
          [hp(500), lp(10000), env(0, 0.04, 0.2)], start=0.2),
        L("wood_piece", pick("wood_piece", lo=0.03, hi=0.1), -12, (-4, -2), [hp(150), lp(3000), env(0, 0.02, 0.06)])],
        lufs=-19, max_len=0.6, fade=0.15)
    B["shop.sell"] = R("shop.sell", [
        L("cloth_bag", pick("cloth_bag", lo=0.08, hi=0.3), 0, (-5, -3), [hp(100), lp(2500), env(0, 0.06, 0.15)]),
        L("bracelet_adj", pick("bracelet_adj", lo=0.08, hi=0.35), -5, (-3, -1), [hp(300), lp(4000), env(0, 0.08, 0.15)], start=0.02)],
        lufs=-19, max_len=0.5, fade=0.12)
    # --- camp: take 4 as Cole chose it, without the exhale (the fire layer draws the same cut as before)
    B["camp.rest"] = R("camp.rest", [L("campfire", "slice:30:600", 0, (-1, 1), [hp(150), lp(7000), env(0.3, 0.8, 0.6)], len=1.8)],
                       lufs=-19, max_len=2.2, fade=0.6)
    B["camp.rest"]["seed"] = 0   # replaced below by the original seed
    # --- voices
    vc = [hp(80), lp(9000)]
    e = lambda d: env(0.005, d * 0.5, d * 0.5)  # noqa: E731

    def V(ev, layers, max_len, lufs, fade=0.12):
        B[ev] = R(ev, layers, lufs=lufs, max_len=max_len, fade=fade)
    V("voice.canine.death", [
        L("dogfight", pick("dogfight", lo=0.25, hi=0.7, floor_db=-12), 0, (-1, 1), vc + [env(0.005, 0.15, 0.3)]),
        L("dogfight", pick("dogfight", lo=0.5, hi=1.2, floor_db=-12)[::-1], -6, (-5, -3), vc + [lp(3000), env(0.05, 0.3, 0.6)], start=0.25)],
        1.3, -17, fade=0.3)
    V("voice.elemental.death", [
        L("metal_moans", pick("metal_moans", lo=0.3, hi=1.3), 0, (-7, -4), [hp(50), lp(3000), env(0.02, 0.6, 0.8)]),
        L("rocks_metal", pick("rocks_metal", lo=0.2, hi=0.8), -4, (-3, -1), [hp(100), lp(5000), env(0, 0.3, 0.4)], start=0.3),
        L("waterpipe", "slice:0:2", -9, (-2, 0), [hp(800), lp(9000), env(0.1, 0.3, 0.4)], len=0.8, start=0.7)],
        1.6, -17, fade=0.3)
    V("voice.hero_male.attack", [
        L("v_m_boxer", pick("v_m_boxer", lo=0.12, hi=0.35, floor_db=-12), 0, (-2, 0), vc + [e(0.35)])], 0.4, -17)
    V("voice.hero_female.attack", [
        L("v_f_exhale", pick("v_f_exhale", lo=0.12, hi=0.4), 0, (-1, 1), vc + [e(0.35)], only=[0, 1]),
        L("v_f_idle", pick("v_f_idle", lo=0.12, hi=0.4, floor_db=-12), 0, (0, 2), vc + [e(0.35)], only=[2, 3])], 0.4, -17)
    V("voice.human_female.attack", [
        L("f_cackle", pick("f_cackle", lo=0.25, hi=0.6, floor_db=-10), 0, (-3, -1), vc + [lp(6000), e(0.55)])], 0.6, -17)
    V("voice.vermin.idle", [
        L("mouse_ice", pick("mouse_ice", lo=0.08, hi=0.3), 0, (0, 3), [hp(400), lp(8000), env(0.01, 0.1, 0.12)]),
        L("pig_snort12", pick("pig_snort12", lo=0.05, hi=0.2), -6, (6, 9), [hp(400), lp(6000), env(0.005, 0.05, 0.08)], start=0.22)],
        0.55, -26)
    round40(B, V, vc)
    round41(B, V, vc)
    round42(B, V, vc)
    round43(B, V, vc)
    round44(B, V, vc)
    import json
    old = json.load(open(os.path.join(HERE, "recipes", "camp.rest.json")))
    B["camp.rest"]["seed"] = old["seed"]
    for k in B:
        B[k]["by"] = "sfx_redo"
    return B


def round40(B, V, vc):
    """Round 39 feedback (Cole): frozen "refer to the conjunctions similar to this" (Freeze, frost + water, which
    sets it); might "make it like an iron fist closing"; elemental death "steam reads as a gargle, keep it more
    abstract"; the three attack voices "too short"."""
    B["frozen"] = R("frozen", [
        # takes 1-2: the chosen Freeze conjunction itself, smaller: higher, shorter, no rush in front
        A("conj/frost_water/frost_water_04.wav", [0.08, 0.75], 0, (2, 3), [hp(200), env(0, 0.15, 0.45)], only=[0]),
        A("conj/frost_water/frost_water_04.wav", [0.08, 0.75], 0, (3, 5), [hp(300), env(0, 0.1, 0.4)], only=[1]),
        # takes 3-4: the same family of recordings, new cuts: the ice breaking, a cube tinkle, chips settling
        L("freeze_shatter", [[0.40, 0.68], [0.0163, 0.4053]], 0, (1, 3), [hp(150), env(0, 0.08, 0.25)], only=[2, 3]),
        L("ice_cube", [[0.4857, 0.7787], [0.7737, 0.9233]], -7, (3, 5), [hp(1500), env(0, 0.05, 0.2)], start=0.12, only=[2, 3]),
        L("iceblocks", [[0.2617, 0.5333], [0.5283, 0.7253]], -8, (0, 2), [hp(500), env(0, 0.05, 0.2)], start=0.18, only=[2, 3])],
        lufs=-17, max_len=0.75, fade=0.2)
    B["status.might"] = R("status.might", [
        # an iron gauntlet closing: plate joints ratcheting shut, knuckles grinding inside, a final iron clench
        L("carabiner", pick("carabiner", lo=0.05, hi=0.15), 0, (-6, -4), [hp(200), lp(6000), env(0, 0.03, 0.06)]),
        L("lock_tinker", pick("lock_tinker", lo=0.05, hi=0.15), -2, (-5, -3), [hp(200), lp(6000), env(0, 0.03, 0.06)], start=0.07),
        L("carabiner", pick("carabiner", lo=0.05, hi=0.15)[2:] + pick("carabiner", lo=0.05, hi=0.15)[:2], -1, (-7, -5),
          [hp(200), lp(6000), env(0, 0.03, 0.06)], start=0.14),
        L("knuckles", [0.0, 0.3], -5, (-6, -4), [hp(150), lp(4000), env(0.02, 0.1, 0.1)], start=0.05),
        L("mech", [0.0163, 0.1323], 2, (-6, -4), [hp(80), lp(5000), env(0, 0.04, 0.12)], start=0.24),
        L("uc01", pick("uc01", lo=0.1, hi=0.3), -9, (-9, -7), [hp(60), lp(1500), env(0, 0.04, 0.15)], start=0.24)],
        lufs=-21, max_len=0.55, fade=0.12)
    V("voice.elemental.death", [
        L("metal_moans", pick("metal_moans", lo=0.3, hi=1.3), 0, (-7, -4), [hp(50), lp(3000), env(0.02, 0.6, 0.8)]),
        L("rocks_metal", pick("rocks_metal", lo=0.2, hi=0.8), -4, (-3, -1), [hp(100), lp(5000), env(0, 0.3, 0.4)], start=0.3),
        L("downer_tone", [0.027, 0.7787], -6, (-5, -3), [hp(40), lp(1800), env(0.05, 0.3, 0.45)], start=0.65)],
        1.6, -17, fade=0.35)
    V("voice.hero_male.attack", [
        L("v_m_boxer", [[4.03, 4.74], [1.69, 2.33], [2.6, 3.27], [3.0, 3.75]], 0, (-2, 0), vc + [env(0.005, 0.35, 0.3)])],
        0.8, -17, fade=0.2)
    V("voice.hero_female.attack", [
        L("v_f_exhale", [0.05, 0.67], 0, (-1, 1), vc + [env(0.005, 0.3, 0.3)], only=[0, 1]),
        L("v_f_idle", [0.02, 0.95], 0, (0, 2), vc + [env(0.005, 0.4, 0.4)], only=[2, 3])], 0.9, -17, fade=0.25)
    V("voice.human_female.attack", [
        L("f_cackle", [[7.5, 8.25], [8.05, 8.75], [0.75, 1.5], [1.2, 1.9]], 0, (-3, -1), vc + [lp(6000), env(0.005, 0.4, 0.3)])],
        0.85, -17, fade=0.2)


def round41(B, V, vc):
    """Round 40 feedback (Cole): the attack voices are "like sighs not a war cry with anger", "cartoony"; "look for
    hard and agressive grunts rather than screams". Men: single shouted grunts cut from a recorded melee (Coll
    Anderson, Battle Steady Fighting). Women: the raging woman's rasps (Coll Anderson, Female Ragging Creature),
    cut to their hard front, plus the attack of the aggressive yell without its held scream."""
    s.S.update({"fight": X + "Coll Anderson - Battle Crowd/EFX EXT GROUP Battle Steady Fighting 03 A.wav"})
    grunt = vc + [lp(7000), env(0.003, 0.18, 0.2)]
    V("voice.hero_male.attack", [
        L("fight", [[14.87, 15.3], [2.2, 2.52], [31.26, 31.56], [37.7, 38.06]], 0, (-2, -1), grunt)], 0.5, -17, fade=0.1)
    V("voice.hero_female.attack", [
        L("v_fem_creature", [[4.40, 4.78], [2.25, 2.63]], 0, (1, 2), vc + [lp(8000), env(0.008, 0.16, 0.2)], only=[0, 1]),
        L("v_f_yell", [0.05, 0.42], 0, (-1, 1), vc + [env(0.02, 0.18, 0.12)], only=[2, 3])], 0.45, -17, fade=0.1)
    V("voice.human_female.attack", [
        L("v_fem_creature", [[4.40, 4.95], [2.25, 2.8], [7.37, 7.9], [0.55, 1.05]], 0, (-2, -1), vc + [lp(6500), env(0.008, 0.28, 0.25)])],
        0.6, -17, fade=0.12)


def round42(B, V, vc):
    """Round 41 feedback (Cole): heroine "3 and 4 are better but less high pitched little girl sounding"; the woman foe
    redone. Both now come from the front of the aggressive yell only, pitched down into a grown woman's range: the
    heroine 3 to 4 semitones down, the foes further (5 to 7) with a little of the raging rasp under it for grit."""
    V("voice.hero_female.attack", [
        L("v_f_yell", [[0.05, 0.42], [0.07, 0.44], [0.05, 0.40], [0.09, 0.46]], 0, (-4, -3), vc + [lp(6000), env(0.015, 0.2, 0.14)])],
        0.45, -17, fade=0.1)
    V("voice.human_female.attack", [
        L("v_f_yell", [[0.05, 0.5], [0.08, 0.52], [0.06, 0.48], [0.1, 0.55]], 0, (-7, -5), vc + [lp(5000), env(0.015, 0.25, 0.18)]),
        L("v_fem_creature", [[4.40, 4.85], [2.25, 2.7], [7.37, 7.8], [0.55, 1.0]], -9, (-3, -2), vc + [lp(4000), env(0.01, 0.2, 0.2)])],
        0.55, -17, fade=0.12)


def round43(B, V, vc):
    """Round 42 (Cole): "both female heros arent melee so it doesnt make sense for them to have an effortful sound like
    theyre swinging a weapon. use female hero 1 for the human female creature attack and revise the hero sound".
    The Oracle and Hexweaver now voice an incantation as they cast: a woman's spoken syllables run backwards, low and
    quick, two to a take, with a little room on them. Played on every attack they make (scripts/main.gd)."""
    s.S["f_lines"] = (G + "Epic Stock Media - AAA Game Character British Female Detective/VOXFem_British Detective Custom Lines "
                      "Vocal Female In A World Of Lies And Deception Im The One They Turn To When They Need The Truth B_ESM_AAAGCBFD.wav")
    murmur = [hp(150), lp(5000), REV, env(0.04, 0.1, 0.12)]
    B["voice.hero_female.attack"] = R("voice.hero_female.attack", [
        L("f_lines", [[0.82, 1.19], [2.36, 2.65], [3.14, 3.39], [0.17, 0.34]], 0, (-2, -1), murmur),
        L("f_lines", [[1.19, 1.52], [2.64, 2.95], [3.39, 3.71], [0.34, 0.62]], -2, (-2, -1), murmur, start=0.2)],
        lufs=-20, max_len=0.75, fade=0.15, chain=[rv(0.35, 0.2)],
        note="A heroine casting: two syllables of a woman's voice murmured backwards, low and quick; an incantation, not an effort.")


def round44(B, V, vc):
    """Cole (2026-12-03): male casters get their own incantation, made the same way as the heroines'. A man's spoken
    syllables run backwards, low and quick: takes 1-3 from a deep, dry announcer voice, take 4 from a raised voice
    taken down. Plays when a man casts (the Elementalist); men still grunt on physical blows."""
    s.S.update({
        "m_police": G + "Epic Stock Media - AAA Game Character Police Officer/VOXMale_Police Officer Custom Lines Vocal Male Emergency Shots Fired Need Backup.wav",
        "m_obj": G + "Epic Stock Media - Shooter Game Announcer Voice/VOXMale_Announcer Vocal Male Dry Game Statement Objective Completed 04_ESM_SGAV.wav",
        "m_head": G + "Epic Stock Media - Shooter Game Announcer Voice/VOXMale_Announcer Vocal Male Dry Special Kill Headshot 01_ESM_SGAV.wav"})
    murmur = [hp(90), lp(4500), REV, env(0.04, 0.1, 0.12)]
    B["voice.hero_male.cast"] = R("voice.hero_male.cast", [
        L("m_obj", [0.02, 0.35], 0, (-1, 0), murmur, only=[0]),
        L("m_obj", [0.40, 0.74], -2, (-1, 0), murmur, start=0.22, only=[0]),
        L("m_head", [0.02, 0.27], 0, (-1, 0), murmur, only=[1]),
        L("m_head", [0.26, 0.68], -2, (-1, 0), murmur, start=0.18, only=[1]),
        L("m_obj", [0.53, 1.03], 0, (-1, 0), murmur, only=[2]),
        L("m_head", [0.41, 0.68], -2, (-1, 0), murmur, start=0.3, only=[2]),
        L("m_police", [0.47, 0.83], 0, (-5, -4), murmur, only=[3]),
        L("m_police", [1.14, 1.41], -2, (-5, -4), murmur, start=0.22, only=[3])],
        lufs=-20, max_len=0.8, fade=0.15, chain=[rv(0.35, 0.2)],
        note="A man casting: two syllables of a man's voice murmured backwards, low and quick; an incantation, not an effort.")


def round45(B, V, vc):   # withdrawn, not called: Cole removed the general button hover instead
    """Cole (2026-12-03): "the sound that plays when hovering over anything is kind of abrasive and gets
    old/repetitive fast". Each hover was one bright take (glossy paper, a scratch card) on every pointer move. Rebuilt
    softer, darker and quieter, six takes each so they rotate, in two families to choose between: takes 1-3 old soft
    paper (a page of an old book barely touched), takes 4-6 a fingertip across cloth. (scripts/audio.gd also gives all
    hovers one shared clock, so sweeping across a row plays one touch, not one per item.)"""
    soft = lambda lpf, a=0.02, d=0.07: [hp(250), lp(lpf), env(a, 0.015, d)]  # noqa: E731
    for ev, (paper, pk) in {"ui.hover": ("page_turns", 2600), "card.hover": ("cards_pick", 2400),
                            "map.node.hover": ("page_flick", 2600)}.items():
        # each cut starts 15 ms in, past the snap at the front of the touch: a hover should swell, never click
        cuts_a = [[c[0] + 0.015, c[1]] for c in pick(paper, n=3, lo=0.05, hi=0.25, floor_db=-18)]
        cuts_b = [[c[0] + 0.015, c[1]] for c in pick("cloth24", n=3, lo=0.05, hi=0.25, floor_db=-18)]
        B[ev] = R(ev, [
            L(paper, cuts_a + cuts_a, 0, (-2, 1), soft(pk), only=[0, 1, 2]),
            L("cloth24", cuts_b + cuts_b, 0, (-1, 2), soft(2300, 0.025, 0.08), only=[3, 4, 5])],
            lufs=-29, max_len=0.12, fade=0.04, variants=6,
            note={"ui.hover": "Hovering a button: barely there. Takes 1-3 an old book's page touched; 4-6 a fingertip across cloth.",
                  "card.hover": "Hovering a card: barely there. Takes 1-3 a card nudged on the deck; 4-6 a fingertip across cloth.",
                  "map.node.hover": "Hovering a map node: barely there. Takes 1-3 a page edge touched; 4-6 a fingertip across cloth."}[ev])
        B[ev]["chain"] = [hp(60)]   # no compressor: it only brings the click back up


if __name__ == "__main__":
    sys.path.insert(0, os.path.join(HERE, "sfx2015"))
    import write
    write.write(build(), sys.argv[1:])
