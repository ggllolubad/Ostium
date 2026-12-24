#!/usr/bin/env python3
"""The company at rest by the fire: writes data/motions/rest_<id>.json. Each has "idle", a slow loop (they breathe, no two at the same pace), and "gesture", played
now and then (every 8 to 20 s, never two heroes at once): a small thing of their own. Only turns and shifts of a few bones; nothing is planted and nothing leaves the floor.
    python3 art/party/rest/motions.py [id ...]"""
import json, os, sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "data", "motions")


def key(t, e="io", s=None, **b):
    k = {"t": t, "e": e, "b": b}
    if s:
        k["s"] = s
    return k


def rest(idle, gesture, idur, gdur):
    return {"auto_dyn": False, "floor": [], "floor_props": False, "grips": [], "slots": {},
            "idle": {"dur": idur, "loop": True, "still": 1.0, "keys": idle}, "gesture": {"dur": gdur, "still": 1.0, "impact": 0.5, "keys": gesture}}


SETS = {
    # breath lifts the plates; the arms give way at the shoulder so that the hands stay on the mace. Now and then the helm sinks, catches itself and comes up
    "bulwark": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.45, torso=-0.7, head=0.9, upperarm_n=0.7, upperarm_f=0.7)],
                    [key(0.0), key(0.4, head=5.5, torso=0.8, upperarm_n=-0.8, upperarm_f=-0.8), key(0.5, "out", head=2, torso=0, upperarm_n=0, upperarm_f=0), key(0.66, head=-2.5), key(0.86, head=-1), key(1.0, head=0)], 5.2, 4.2),
    # the plait and the far hand move with the breath; the gesture draws the next knot tight and looks at it
    "hexweaver": rest([key(0.0, torso=0, head=0, plait=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.6, head=0.8, plait=0.8, upperarm_n=0.6, upperarm_f=0.6)],
                      [key(0.0), key(0.24, forearm_f=-5, hand_f=6, head=2.5), key(0.36, "out", forearm_f=2, hand_f=-3, forearm_n=1.5, head=3), key(0.5, forearm_f=-4, hand_f=5, head=2.5), key(0.62, "out", forearm_f=1.5, hand_f=-2, forearm_n=1.2, head=3.5), key(0.82, head=1.5, forearm_f=0, forearm_n=0, hand_f=0), key(1.0, head=0)], 4.4, 3.6),
    # holds still: a breath, the ring behind the head turning a hair. The gesture: the fingers of both hands lift and settle, and the head goes down to them
    "vessel": rest([key(0.0, torso=0, head=0, nimbus=-1.5), key(0.5, torso=-0.35, head=0.5, nimbus=1.5)],
                   [key(0.0), key(0.35, head=6, hand_n=-5, hand_f=-4, nimbus=3), key(0.6, head=6.5, hand_n=-4, hand_f=-5, nimbus=4), key(1.0, head=0, hand_n=0, hand_f=0, nimbus=0)], 6.4, 5.0),
}

SETS.update({
    # both palms are turned a little to the warmth and back
    "bulwark__ironwarden": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.48, torso=-0.6, head=0.8, upperarm_n=0.6, upperarm_f=0.6)],
                                [key(0.0), key(0.22, hand_n=9, hand_f=-8, head=2), key(0.4, hand_n=-6, hand_f=6, forearm_n=1.5, forearm_f=1.2), key(0.58, hand_n=8, hand_f=-6, forearm_n=0, forearm_f=0, head=2.5), key(0.78, hand_n=-3, hand_f=3), key(1.0, hand_n=0, hand_f=0, head=0)], 5.6, 4.4),
    # the breath catches at the wound; the helm sinks toward the breast and comes up again
    "bulwark__last_bastion": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.4, torso=-0.8, head=1.2, upperarm_n=0.8, upperarm_f=0.8), key(0.5, torso=-0.6, head=1.0, upperarm_n=0.6, upperarm_f=0.6)],
                                  [key(0.0), key(0.45, head=6, torso=0.4), key(0.6, head=6.5, torso=0.4), key(0.72, "out", head=-1.5, torso=-0.6), key(1.0, head=0, torso=0)], 4.8, 5.0),
    # one link of the chain, turned over
    "bulwark__thornguard": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.5, head=0.6, upperarm_n=0.5, upperarm_f=0.5)],
                                [key(0.0), key(0.25, hand_f=1.6, hand_n=-5, head=2.5), key(0.45, hand_f=-1.2, hand_n=4, head=3), key(0.65, hand_f=1.4, hand_n=-5), key(0.85, hand_f=-0.6, hand_n=2, head=1), key(1.0, hand_f=0, hand_n=0, head=0)], 6.0, 4.2),   # the chain hangs on the far hand: that one may turn only a hair, or the chain's ends leave the belt and the stone
})

SETS.update({
    # the point of the rapier stays where it is; the pommel goes round between finger and thumb
    "duelist": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.5, head=0.9, upperarm_n=0.5, upperarm_f=0.5)],
                    [key(0.0), key(0.2, rapier=1.1, forearm_n=1.2, hand_n=-3, head=1.5), key(0.4, rapier=-0.9, forearm_n=-1, hand_n=3), key(0.6, rapier=1.1, forearm_n=1.2, hand_n=-3, head=2.5), key(0.8, rapier=-0.6, forearm_n=-0.7, hand_n=2, head=1), key(1.0, rapier=0, forearm_n=0, hand_n=0, head=0)], 4.9, 4.4),
    # the cloth goes down the blade and comes back
    "duelist__bladedancer": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, plume=0), key(0.5, torso=-0.4, head=0.7, upperarm_n=0.4, upperarm_f=0.4, plume=1.6)],
                    [key(0.0), key(0.35, upperarm_n=-5, forearm_n=1.5, hand_n=3.5, head=2, plume=-2), key(0.5, "out", upperarm_n=-5.5, forearm_n=2, hand_n=3.5, head=2), key(0.85, upperarm_n=1.5, forearm_n=0, hand_n=-1, head=1, plume=1.5), key(1.0, upperarm_n=0, forearm_n=0, hand_n=0, head=0, plume=0)], 4.6, 4.0),
    # almost nothing: one long breath, the hood sinks against the grip and lifts again
    "duelist__executioner": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, noose=-0.8), key(0.5, torso=-0.35, head=0.35, upperarm_n=0.35, upperarm_f=0.35, noose=0.8)],
                    [key(0.0), key(0.4, head=2.2, noose=1.2), key(0.7, head=2.4, noose=-0.8), key(1.0, head=0, noose=0)], 6.8, 5.4),
    # three short strokes on the leather
    "duelist__bloodletter": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.45, head=0.6, upperarm_n=0.45, upperarm_f=0.45)],
                    [key(0.0), key(0.14, upperarm_n=2.5, forearm_n=-2, hand_n=-3), key(0.28, "out", upperarm_n=-3, forearm_n=2, hand_n=2, head=1), key(0.42, upperarm_n=2.5, forearm_n=-2, hand_n=-3), key(0.56, "out", upperarm_n=-3, forearm_n=2, hand_n=2, head=1.5), key(0.7, upperarm_n=2.5, forearm_n=-2, hand_n=-3), key(0.84, "out", upperarm_n=-3, forearm_n=2, hand_n=2), key(1.0, upperarm_n=0, forearm_n=0, hand_n=0, head=0)], 4.3, 3.8),
    # the bell is rubbed, three short strokes, and looked at; the clapper never strikes
    "hexweaver__doomsayer": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, veil=0), key(0.5, torso=-0.4, head=0.5, upperarm_n=0.4, upperarm_f=0.4, veil=0.2)],
                                 [key(0.0), key(0.14, forearm_n=-3.5, hand_n=-5), key(0.28, forearm_n=1.5, hand_n=4), key(0.42, forearm_n=-3.5, hand_n=-5), key(0.56, forearm_n=1.5, hand_n=4), key(0.7, forearm_n=0, hand_n=0, head=3), key(0.88, head=3), key(1.0, head=0)], 5.4, 4.6),
    # the glass is turned to find the fire, and held
    "hexweaver__mirrorhex": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.5, head=0.6, upperarm_n=0.5, upperarm_f=0.5)],
                                 [key(0.0), key(0.24, hand_f=-8, mirror=0, head=-2), key(0.44, hand_f=5, head=2), key(0.62, hand_f=-2, head=1.5), key(0.84, hand_f=-2, head=1.5), key(1.0, hand_f=0, head=0)], 4.7, 4.0),
    # the bandage drawn tight once more; the head goes down to it
    "hexweaver__pactbound": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.5, head=0.7, upperarm_n=0.5, upperarm_f=0.5)],
                                 [key(0.0), key(0.26, head=3, forearm_f=0), key(0.36, "out", forearm_f=3.5, bandage=-1.5, head=4), key(0.56, forearm_f=3, bandage=-1.3, head=4), key(0.8, forearm_f=0, bandage=0, head=1.5), key(1.0, head=0)], 5.0, 3.8),
})

SETS.update({
    # both hands turn a little in the warmth, never quite together
    "elementalist": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, ring=-1.2), key(0.5, torso=-0.5, head=0.7, upperarm_n=0.5, upperarm_f=0.5, ring=1.2)],
                    [key(0.0), key(0.22, hand_n=8, hand_f=-6, head=1.5), key(0.42, hand_n=-6, hand_f=8, forearm_n=1.5), key(0.62, hand_n=7, hand_f=-5, forearm_f=1.5, head=2.5), key(0.82, hand_n=-3, hand_f=4), key(1.0, hand_n=0, hand_f=0, forearm_n=0, forearm_f=0, head=0)], 4.8, 4.6),
    # the left hand works the tap a hair open and shut; the head goes back toward the vessel, listening
    "elementalist__accumulator": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, ring=-1), key(0.5, torso=-0.35, head=0.6, upperarm_n=0.35, upperarm_f=0.35, ring=1)],
                    [key(0.0), key(0.3, head=-4, hand_f=2.5), key(0.5, head=-4.5, hand_f=-2), key(0.7, head=-3, hand_f=2), key(1.0, head=0, hand_f=0)], 5.4, 4.8),
    # the spark goes from finger to finger
    "elementalist__catalyst": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, spark=-3), key(0.5, torso=-0.5, head=0.8, upperarm_n=0.5, upperarm_f=0.5, spark=3)],
                    [key(0.0), key(0.2, s={"spark": [-7, -4]}, hand_n=-2, head=1), key(0.4, "out", s={"spark": [6, 1]}, hand_n=3, head=2), key(0.6, s={"spark": [-5, -6]}, hand_n=-2), key(0.8, "out", s={"spark": [3, 1]}, hand_n=2, head=1), key(1.0, s={"spark": [0, 0]}, hand_n=0, head=0)], 4.5, 4.0),
    # on their feet, nearly asleep: the head sinks, and comes up again
    "elementalist__prismatic": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.3, head=0.6, upperarm_n=0.3, upperarm_f=0.3)],
                    [key(0.0), key(0.45, head=6), key(0.55, "out", head=1.5), key(0.75, head=-2), key(1.0, head=0)], 6.2, 5.0),
    # the mantle's edge is lifted a hand's breadth, as if for somebody, and let down again
    "vessel__hearth": rest([key(0.0, torso=0, head=0, nimbus=-1.5), key(0.5, torso=-0.3, head=0.5, nimbus=1.5)],
                           [key(0.0), key(0.35, mantle=-0.5, forearm_f=-0.6, head=2.5, nimbus=2.5), key(0.65, mantle=-0.5, forearm_f=-0.6, head=2.5, nimbus=2.5), key(1.0, mantle=0, forearm_f=0, head=0, nimbus=0)], 6.6, 5.2),
    # the finger goes along the line, the head after it
    "vessel__mouth": rest([key(0.0, torso=0, head=0, nimbus=-1.5), key(0.5, torso=-0.3, head=0.5, nimbus=1.5)],
                          [key(0.0), key(0.12, hand_n=-3), key(0.6, hand_n=5, head=2.5, nimbus=2), key(0.72, hand_n=5, head=2.5, nimbus=2), key(1.0, hand_n=0, head=0, nimbus=0)], 6.2, 5.0),
    # the pan is left to swing till it hangs still
    "vessel__whole": rest([key(0.0, torso=0, head=0, nimbus=-1.5), key(0.5, torso=-0.3, head=0.4, nimbus=1.5)],
                          [key(0.0), key(0.2, hand_n=4, head=2), key(0.36, hand_n=4, head=2), key(0.7, hand_n=2, head=2), key(1.0, hand_n=0, head=0)], 6.8, 5.6),
})

SETS.update({
    # the tap a hair open, a hair shut; the head goes down to watch the drop
    "alchemist": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.4, head=0.7, upperarm_n=0.4, upperarm_f=0.4)],
                    [key(0.0), key(0.2, head=2.5, hand_n=2.5), key(0.36, hand_n=-2, head=3), key(0.52, hand_n=2, head=3.5), key(0.75, hand_n=0, head=3), key(1.0, hand_n=0, head=0)], 4.6, 4.4),
    # the lower hand strips down the stalk twice, the tip gives a little
    "alchemist__apothecary": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.4, head=0.6, upperarm_n=0.4, upperarm_f=0.4)],
                    [key(0.0), key(0.14, forearm_n=-5, hand_n=4, head=1), key(0.32, "out", forearm_n=3.5, hand_n=-3, stalk=1.2, head=2.5), key(0.46, forearm_n=-5, hand_n=4, stalk=0), key(0.64, "out", forearm_n=3.5, hand_n=-3, stalk=1.2, head=3), key(0.82, forearm_n=0, hand_n=0, stalk=0, head=1.5), key(1.0, head=0)], 5.0, 4.4),
    # he does not move; then the beak goes slowly round to the fire and down
    "alchemist__plaguewright": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, pomander=-1.6), key(0.5, torso=-0.3, head=0.4, upperarm_n=0.3, upperarm_f=0.3, pomander=1.6)],
                    [key(0.0), key(0.25, head=-4, pomander=2), key(0.45, head=-4, pomander=-1.5), key(0.75, head=3, pomander=1), key(1.0, head=0, pomander=0)], 6.6, 5.4),
    # the alembic goes round, and he looks through it
    "alchemist__transmuter": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.35, head=0.5, upperarm_n=0.35, upperarm_f=0.35)],
                    [key(0.0), key(0.14, hand_f=4, forearm_f=-1.2, head=-1), key(0.28, hand_f=-4, forearm_f=1.2), key(0.42, hand_f=4, forearm_f=-1.2, head=-2), key(0.56, hand_f=-3, forearm_f=1), key(0.72, hand_f=0, forearm_f=-1.5, head=-2.5), key(0.88, forearm_f=-1.5, head=-2), key(1.0, forearm_f=0, head=0)], 5.4, 4.8),
})

SETS.update({
    # the glass on the palm: the fingers lift it a hair, the head goes down to the sand
    "oracle": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0), key(0.5, torso=-0.35, head=0.5, upperarm_n=0.35, upperarm_f=0.35)],
                    [key(0.0), key(0.3, head=3, hand_n=-3), key(0.5, head=3.5, hand_n=-3.5, hand_f=2), key(0.7, head=3.5, hand_n=1.5), key(1.0, head=0, hand_n=0, hand_f=0)], 6.0, 5.0),
    # the finger goes down the breast twice; the bird leans into it
    "oracle__augur": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, raven=0, hourglass=-1.4), key(0.5, torso=-0.35, head=0.5, upperarm_n=0.35, upperarm_f=0.35, raven=0.8, hourglass=1.4)],
                    [key(0.0), key(0.16, hand_n=-6, raven=-1.5, head=1), key(0.36, "out", hand_n=7, raven=1.5, head=2), key(0.5, hand_n=-6, raven=-1.5), key(0.72, "out", hand_n=7, raven=2, head=2.5), key(0.86, hand_n=1, raven=0.5), key(1.0, hand_n=0, raven=0, head=0)], 5.2, 4.6),
    # listening: the head goes over to the dial and stays there
    "oracle__chronomancer": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, hourglass=-1.8), key(0.5, torso=-0.35, head=0.4, upperarm_n=0.35, upperarm_f=0.35, hourglass=1.8)],
                    [key(0.0), key(0.24, head=-4.5, hand_n=1.5), key(0.62, head=-5, hand_n=2), key(0.8, "out", head=1, hand_n=0), key(1.0, head=0)], 5.8, 5.4),
    # three words, and the nib is lifted
    "oracle__fatebinder": rest([key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, hourglass=-1.2), key(0.5, torso=-0.3, head=0.4, upperarm_n=0.3, upperarm_f=0.3, hourglass=1.2)],
                    [key(0.0), key(0.12, hand_n=2.5, quill=2, head=1), key(0.22, hand_n=-1.5, quill=-2), key(0.34, hand_n=2.5, quill=2, head=1.5), key(0.44, hand_n=-1.5, quill=-2), key(0.56, hand_n=2.5, quill=2, head=2), key(0.7, forearm_n=-3, hand_n=-2, quill=0, head=-1), key(0.86, forearm_n=-3, hand_n=-2, head=-1), key(1.0, forearm_n=0, hand_n=0, head=0)], 5.4, 4.8),
})

if __name__ == "__main__":
    for k, d in SETS.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            json.dump(d, open(os.path.join(OUT, f"rest_{k}.json"), "w"), indent=1)
            print("wrote rest_" + k)
