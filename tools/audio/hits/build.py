"""Physical hits (2026-12-30): what strikes, and what is struck. Licensed recordings only.

Before this every blunt fighter (178 of 340) shared one thud, and a hit sounded the same on plate, bone or slime. A blow is
now two sounds together: hit.<weapon>, and quieter over it struck.<body>, so ten weapons on eleven bodies are 110 different
blows before the takes rotate. sel.json maps each key to its file in C:\\Ostium Audio Files; onsets.json (an.py) lists
where each separate hit in a file begins: [start, rise ms, brightness, % low, tail, dB].

python3 build.py SRC_DIR COURSES_SRC_DIR OUT_DIR
"""
import json
import os
import re
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HERE), os.path.join(os.path.dirname(HERE), "lightning_clean")]
import build as LC  # noqa: E402

SR = 48000
SRC, SRC1, OUT = sys.argv[1:4]
ON = json.load(open(os.path.join(HERE, "onsets.json")))
_c = {}


def raw(k):
    if k not in _c:
        p = os.path.join(SRC, k + ".flac")
        x, _ = sf.read(p if os.path.exists(p) else os.path.join(SRC1, k + ".flac"))
        x = x.T.astype(np.float64)
        if k[0] in "pbltsmw":   # most punches are sub-bass that small speakers never play: hold it back so the knock carries
            x = 0.22 * x + 0.78 * LC.f(x, "highpass", 150)
        _c[k] = x
    return _c[k]


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def K(k, n=0, tau=0.10, lo=50, hi=10000, r=1.0, hold=0.03, lead=0.012):
    """The n-th hit in a recording, begun just before its height so it lands at once."""
    x = raw(k)
    if k in ON:
        a, rise = ON[k][n][0], ON[k][n][1] / 1000
        at = max(a, a + rise - lead)
    else:   # a course recording: its loudest moment
        e = np.convolve((x ** 2).mean(0), np.ones(480) / 480, "same")
        at = max(0, np.argmax(e) / SR - lead - 0.01)
    y = x[:, int(at * SR):int((at + 0.9 * r) * SR)]
    y = LC.band(LC.speed(y, r), lo, hi)
    return norm(LC.decay(y, tau, 0.002, hold))


def B(k, n=0, tau=0.10, lo=280, hi=9000, r=1.0):
    """The body's answer: its thump is left out, because the weapon brings that."""
    return K(k, n, tau, lo, hi, r)


STRIKE = {
 "hit.fist": ("Fists and bodies (punches, kicks, shoves by the unarmed)", [
  ("Solid punch, close and heavy", [(K("p_body"), 0, 0), (K("p_deep"), 0, -2)]),
  ("Gut punch: soft and deep", [(K("p_lb", hi=4000), 0, 0), (K("p_let"), 0, -3)]),
  ("Rough blow with cloth in it", [(K("p_grit"), 0, 0), (K("z_glove"), 0, -7)]),
  ("Slap and thump: quick", [(K("p_perc"), 0, 0), (K("p_slap", tau=0.04), 0, -9)]),
  ("Knock: a hard, bony hit", [(K("p_head", 3), 0, 0), (K("p_thud"), 0, -4)])]),
 "hit.hammer": ("Maces, hammers and heavy iron", [
  ("Hammer: a hard crack with weight under it", [(K("p_ham", 0, 0.12), 0, 0), (K("p_huge"), 0, -3)]),
  ("Iron head: a short clank inside the thud", [(K("p_ham", 2, 0.10), 0, 0), (K("b_iron", 0, 0.05), 0, -14), (K("p_body"), 0, -2)]),
  ("Bludgeon: dull and crushing", [(K("b_bat", 0, 0.10, hi=3500), 0, 0), (K("b_shov", 0, 0.10), 0, -4)]),
  ("Maul: big and low", [(K("b_orc", 0, 0.12), 0, 0), (K("m_door", 0, 0.08), 0, -9)]),
  ("Pounding: the deepest", [(K("p_dthud", 0, 0.12), 0, -2), (K("p_head", 0, 0.12), 0, 0)])]),
 "hit.staff": ("Staves, clubs and wooden poles", [
  ("Staff across the body", [(K("b_wood1", 0, 0.05), 0, -2), (K("p_body"), 0, 0)]),
  ("Cudgel: a woody crack", [(K("b_wood2", 0, 0.07), 0, 0), (K("p_deep"), 0, -1)]),
  ("Pole: light and quick", [(K("b_spst", 0, 0.05), 0, -1), (K("p_light"), 0, 0)]),
  ("Thick club: duller, heavier wood", [(K("b_wsw", 0, 0.05, hi=4500), 0, -3), (K("w_hard", 0, 0.06, hi=3500), 0, -4), (K("p_thud"), 0, 0)]),
  ("Crook: a hollow knock", [(K("w_saw", 0, 0.06), 0, -1), (K("p_perc"), 0, -1)])]),
 "hit.crush": ("Giants and great beasts (a stamp, a slam, a whole body)", [
  ("A great body landing", [(K("p_fall", 0, 0.16), 0, 0), (K("p_dthud", 0, 0.18), 0, 0)]),
  ("Stamp: the floor takes it", [(K("p_slam", 0, 0.14, r=0.8), 0, 0), (K("p_huge", 0, 0.16, r=0.8), 0, 0), (K("p_stomp", 4, 0.12), 0, -10)]),
  ("Falling tree: wood, dust and weight", [(K("w_crea", 0, 0.18), 0, 0), (K("p_dthud", 0, 0.18), 0, -1)]),
  ("Siege blow: slow and iron-heavy", [(K("m_barrel", 0, 0.16, hi=1800, r=0.6), 0, -4), (K("p_ham", 0, 0.16, r=0.7), 0, 0)]),
  ("Earth-shaker: the lowest", [(K("p_huge", 0, 0.22, r=0.62), 0, 0), (K("k_dirt", 0, 0.15), 0.02, -13)])]),
 "hit.blade": ("Swords, axes and cleavers", [
  ("Clean cut into flesh", [(K("s_blade1"), 0, 0), (K("p_body"), 0, -5)]),
  ("Axe: it bites and stops", [(K("b_axe", 1, 0.12), 0, 0), (K("p_light"), 0, -6)]),
  ("Slash: a fast, tearing sweep", [(K("s_holl", 0, 0.10), 0, 0), (K("s_rip", 0, 0.08), 0.01, -5)]),
  ("Steel: a short ring under a deep wound", [(K("s_deep", 0, 0.12), 0, 0), (K("s_mach", 0, 0.08, hi=7000), 0, -16)]),
  ("Cleaver: a thick chop", [(K("s_chop", 0, 0.09), 0, 0), (K("s_blade4", 0, 0.08), 0, -4), (K("p_deep"), 0, -3)])]),
 "hit.pierce": ("Rapiers, spears and daggers", [
  ("Dagger: small, sharp and close", [(K("t_dag", 0, 0.06), 0, 0), (K("p_light", 0, 0.05), 0, -4)]),
  ("Run through: a push, then wet", [(K("t_scrw", 2, 0.09), 0, 0), (K("t_pmbb", 0, 0.07), 0.01, -4)]),
  ("Spear: heavier, with a body behind it", [(K("t_punch", 0, 0.10), 0, 0), (K("t_dag", 3, 0.06), 0, -5)]),
  ("Stab: the quickest", [(K("t_stab", 0, 0.05), 0, 0), (K("p_thud", 0, 0.05), 0, -9)]),
  ("In and out: a thin steel edge on it", [(K("s_blade14", 0, 0.08), 0, 0), (K("t_dag", 1, 0.05), 0, -7)])]),
 "hit.bite": ("Great jaws", [
  ("Maul: teeth, then bone", [(K("e_mon", 0, 0.14), 0, 0), (K("e_hard5", 0, 0.06), 0.02, -4)]),
  ("Wet bite", [(K("e_juicy", 0, 0.12), 0, 0), (K("p_light"), 0, -4)]),
  ("Snap: jaws closing hard", [(K("n_b34", 0, 0.05), 0, -4), (K("e_mon", 0, 0.10, r=1.15), 0, 0)]),
  ("Crunch: gristle", [(K("e_celb", 0, 0.12), 0, -1), (K("e_cf", 0, 0.08), 0, -3), (K("p_body", 0, 0.07), 0, -2)]),
  ("Tearing: it holds on and pulls", [(K("e_juicy", 4, 0.18), 0, 0), (K("n_leek", 0, 0.08), 0.03, -5)])]),
 "hit.nip": ("Swarms and small mouths (rats, wasps, lice)", [
  ("Many small bites at once", [(K("e_apple", 0, 0.03, r=1.3), 0, 0), (K("e_egg", 4, 0.02), 0.05, -4), (K("e_apple", 0, 0.03, r=1.6), 0.10, -3), (K("e_egg", 0, 0.03), 0.16, -7)]),
  ("Gnawing: wet little teeth", [(K("e_juicy", 5, 0.05, r=1.6), 0, 0), (K("n_crep", 0, 0.02), 0.05, -4), (K("e_juicy", 2, 0.05, r=1.8), 0.11, -3)]),
  ("Stings: tiny and sharp", [(K("e_wet4", 0, 0.02, r=1.3), 0, 0), (K("n_cel", 1, 0.02, r=1.4), 0.06, -2), (K("n_cel", 5, 0.02, r=1.5), 0.13, -4)]),
  ("Crawling over them: chitin and nibbling", [(K("h_bread", 0, 0.05), 0, -3), (K("e_egg", 2, 0.05), 0.04, -4), (K("n_crep", 0, 0.02), 0.09, -2), (K("e_egg", 3, 0.03), 0.15, -5)])]),
 "hit.claw": ("Claws, talons and pincers", [
  ("Rake: one tearing pass", [(K("c_crr", 0, 0.10), 0, 0), (K("s_rip", 0, 0.08), 0, -3)]),
  ("Rip: cloth and skin", [(K("c_fast", 0, 0.10), 0, 0), (K("p_light"), 0, -4)]),
  ("Three talons, one after another", [(K("s_rip", 0, 0.03), 0, 0), (K("s_rip", 0, 0.03, r=1.1), 0.045, -1), (K("s_rip", 0, 0.06, r=0.92), 0.09, 0)]),
  ("Swipe: a heavy paw with claws in it", [(K("c_crr", 3, 0.08), 0, -2), (K("p_body"), 0, 0)]),
  ("Pincer: it closes and cracks", [(K("n_b18", 1, 0.06), 0, -2), (K("h_crab", 0, 0.10), 0, 0)])]),
 "hit.lash": ("Whips, chains and tentacles", [
  ("Whip: a crack on leather", [(K("l_flog", 5, 0.08), 0, 0), (K("l_rope", 0, 0.06), 0, -4), (K("p_slap", 0, 0.03), 0, -7)]),
  ("Tail: long and heavy", [(K("l_tail", 1, 0.14), 0, 0), (K("l_flog", 1, 0.08), 0, -4)]),
  ("Wet slap: a tentacle", [(K("g_b22", 0, 0.08), 0, 0), (K("p_slap", 0, 0.04, r=0.8), 0, -5), (K("l_flog", 3, 0.07), 0, -4)]),
  ("Chain: links biting in", [(K("l_flog", 2, 0.08), 0, 0), (K("l_chain", 0, 0.08, hi=7500), 0, -11), (K("l_rope", 0, 0.05), 0, -6)])]),
}
STRUCK = {
 "struck.flesh": ("Flesh: beasts, bare skin", [("Meat", [(B("p_let", hi=6000), 0, 0)]), ("Wet flesh", [(B("g_b05", 0, 0.09), 0, 0)]), ("Heavy and juicy", [(B("p_smash", 0, 0.10), 0, 0)]), ("Skin and gristle", [(B("e_jcrk", 0, 0.07, hi=6000), 0, 0)])]),
 "struck.cloth": ("Cloth and leather: robes, coats, aprons", [("Thick coat", [(B("z_cloth", 0, 0.10, lo=200), 0, 0)]), ("Robe", [(B("z_cm", 0, 0.10, lo=200), 0, 0)]), ("Leather apron", [(B("m_leath", 0, 0.10, lo=200), 0, 0), (B("z_glove", 0, 0.08), 0, -4)]), ("Belts and buckles", [(B("m_drop", 0, 0.10), 0, 0)])]),
 "struck.plate": ("Plate and mail: knights, wardens", [("Breastplate", [(B("m_plhit", 0, 0.12), 0, 0)]), ("Heavy plate, a dull ring", [(B("m_shield", 1, 0.14, hi=6000), 0, 0)]), ("Mail: rings jumping", [(B("m_mail", 0, 0.10), 0, 0), (B("m_drop", 0, 0.10, lo=900), 0, -4)]), ("Glancing off", [(B("m_fpw", 1, 0.14, hi=6000), 0, 0)]), ("Dented", [(B("m_plate", 0, 0.12), 0, 0), (B("m_barrel", 4, 0.07), 0, -6)])]),
 "struck.metal": ("Machines and bells: automata, titans", [("Boiler", [(B("m_barrel", 0, 0.12), 0, 0)]), ("Thick iron", [(B("b_iron", 2, 0.10, hi=6500), 0, -2), (B("m_barrel", 5, 0.10), 0, 0)]), ("Brass shell", [(B("m_cap", 0, 0.16, hi=5500), 0, 0)]), ("Works rattling inside", [(B("m_hub", 0, 0.12, hi=6500), 0, 0), (B("l_chain", 1, 0.08, hi=7000), 0.02, -9)])]),
 "struck.bone": ("Bone: skeletons, the long dead", [("Dry crack", [(B("n_b34", 0, 0.06), 0, 0)]), ("Splintering", [(B("n_leek", 0, 0.08), 0, 0), (B("n_poly", 1, 0.05), 0.02, -5)]), ("Hollow ribs", [(B("n_poly", 1, 0.07, hi=5000), 0, 0), (B("w_saw", 2, 0.04), 0, -5)]), ("Rattle", [(B("n_b18", 1, 0.09, hi=8000), 0, 0)])]),
 "struck.wood": ("Wood: dryads, scarecrows, puppets", [("Board", [(B("w_short", 0, 0.07), 0, 0)]), ("Split timber", [(B("w_pile", 1, 0.09), 0, 0)]), ("Hollow trunk", [(B("w_fence", 0, 0.10, lo=180, hi=3500), 0, 0)]), ("Chips flying", [(B("w_deb", 0, 0.12), 0, 0)])]),
 "struck.stone": ("Stone: statues, gargoyles, golems", [("Chipped", [(B("k_ham", 0, 0.09, hi=7000), 0, 0)]), ("Rubble falling off", [(B("k_deb", 0, 0.09), 0, 0), (B("k_dirt", 5, 0.05), 0.09, -7)]), ("Dull rock", [(B("k_dirt", 2, 0.07, hi=4500), 0, 0)]), ("Grit", [(B("k_grav", 0, 0.10, hi=7500), 0, 0)])]),
 "struck.shell": ("Shell and chitin: crabs, beetles, hive foes", [("Carapace cracking", [(B("h_crab", 0, 0.10), 0, 0)]), ("Brittle husk", [(B("h_bread", 0, 0.08, hi=8000), 0, 0)]), ("Thick shell", [(B("h_pep", 0, 0.06), 0, 0), (B("h_brk", 0, 0.08), 0, -4)]), ("Crushed open", [(B("h_brk", 1, 0.12, hi=8000), 0, 0)])]),
 "struck.slime": ("Wet and soft: bog bodies, slugs, fungus", [("Mud", [(B("g_mud", 0, 0.12, lo=180), 0, 0)]), ("Slime", [(B("g_b22", 0, 0.10), 0, 0)]), ("Pulp bursting", [(B("g_tom", 0, 0.10), 0, 0), (B("g_orng", 0, 0.05), 0, -3)]), ("Jelly", [(B("g_jel", 0, 0.07), 0, 0), (B("g_b63", 1, 0.05), 0.03, -4)])]),
 "struck.ice": ("Ice: rime foes", [("Ice chipping", [(B("i_p1", 0, 0.08), 0, 0)]), ("Frozen crust", [(B("i_dd", 0, 0.10), 0, 0)]), ("Deep crack", [(B("i_i2", 0, 0.10), 0, 0)])]),
 "struck.spirit": ("Spirit: ghosts, wraiths, shades", [("Passing through: a breath", [(B("v_gf5", 0, 0.16, hi=4000), 0, 0)]), ("Cold air parting", [(B("a_buf", 0, 0.14, hi=3000, r=1.3), 0, 0)]), ("A sigh torn out", [(B("v_gm10", 0, 0.18, hi=4500, r=1.2), 0, 0)])]),
}
OTHER = {
 "hit.blocked": ("Blocked: the shield takes all of it", [
  ("Shield, flat on", [(K("m_shield", 0, 0.16), 0, 0)]),
  ("Shield, deeper", [(K("m_shield", 3, 0.16), 0, 0), (K("p_blk"), 0, -4)]),
  ("Wood and iron", [(K("m_parry", 0, 0.12), 0, 0), (K("b_wood1", 0, 0.05), 0, -5)]),
  ("Turned aside: steel sliding off", [(K("m_sw2", 0, 0.12, hi=6500), 0, -5), (K("m_plate", 0, 0.10), 0, 0)]),
  ("Braced: heavy, no ring", [(K("p_blk", 0, 0.09), 0, 0), (K("m_plate", 0, 0.08), 0, -1)])]),
 "hit.zero": ("No damage: it lands and does nothing", [
  ("A soft, dead thud", [(K("p_thud", 0, 0.06), 0, 0), (K("z_cm", 0, 0.07), 0, -4)]),
  ("Shrugged off", [(K("m_leath", 0, 0.09), 0, 0), (K("p_light", 0, 0.05, hi=1500), 0, -3)]),
  ("Dull tap", [(K("p_blk", 0, 0.05, hi=2200, r=0.85), 0, 0)])]),
}
SPEC = {"hit.crush": (0.75, -15.0), "hit.zero": (0.4, -22.0), "hit.blocked": (0.6, -17.0)}


def main():
    meta = []
    for group in (STRIKE, STRUCK, OTHER):
        for ev, (desc, takes) in group.items():
            n, lufs = SPEC.get(ev, (0.5, -21.0) if ev.startswith("struck") else (0.5, -16.0))
            for i, (text, layers) in enumerate(takes):
                p = os.path.join(OUT, "%s_%s.wav" % (ev.replace(".", "_"), "ABCDE"[i]))
                LC.dsp.save(p, LC.build(n, layers, lufs, fade=0.12, top=9500))
                meta.append({"event": ev, "take": "ABCDE"[i], "desc": desc, "text": text, "path": os.path.basename(p)})
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
