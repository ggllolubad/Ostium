#!/usr/bin/env python3
"""The Billman, the Pursuivant and their paths at rest: their two clips each, written as motions.py writes the others'. A file of its own because several helpers work on motions.py at once.
    python3 art/party/rest/motions_soldier.py [id ...]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motions import key, rest, OUT

def breath(a=0.4, h=0.6, **more):
    """the trunk rises; the arms give way at the shoulder so that the hands stay on what they hold"""
    return [key(0.0, torso=0, head=0, upperarm_n=0, upperarm_f=0, **{k: -v for k, v in more.items()}), key(0.5, torso=-a, head=h, upperarm_n=a, upperarm_f=a, **more)]

SETS = {
    # nearly asleep on his feet: the hat sinks against the haft, catches itself, comes up, settles
    "billman": rest(breath(0.3, 0.5), [key(0.0), key(0.42, head=4), key(0.5, "out", head=1), key(0.62, head=-1.5), key(1.0, head=0)], 5.8, 4.6),
    # the thumb goes over the broken teeth, and he turns the head of the hammer a little to see
    "billman__breaker": rest(breath(0.4, 0.6), [key(0.0), key(0.2, hand_f=3, head=2), key(0.36, hand_f=-2, head=2.5), key(0.52, hand_f=3, head=3), key(0.7, hand_f=-1.5, head=2), key(1.0, hand_f=0, head=0)], 5.0, 4.4),
    # the rope is drawn a hand's breadth on; the grapnel swings out
    "billman__hookman": rest(breath(0.4, 0.6, grapnel=1.2), [key(0.0), key(0.2, hand_n=-4, head=1.5, grapnel=3), key(0.4, "out", hand_n=3, head=2.5, grapnel=-3), key(0.58, hand_n=-3, grapnel=2), key(0.78, hand_n=1.5, head=1, grapnel=-1.4), key(1.0, hand_n=0, head=0, grapnel=0)], 4.8, 4.2),
    # round and round on the buckler
    "billman__shieldmate": rest(breath(0.35, 0.5), [key(0.0), key(0.14, forearm_n=1.6, hand_n=-3, head=1), key(0.28, forearm_n=-1.4, hand_n=3), key(0.42, forearm_n=1.6, hand_n=-3, head=2), key(0.56, forearm_n=-1.4, hand_n=3), key(0.72, forearm_n=1, hand_n=-1.5, head=1), key(1.0, forearm_n=0, hand_n=0, head=0)], 5.4, 4.0),
    # under the hat he is awake: one hand taps, three times
    "pursuivant": rest(breath(0.4, 0.5), [key(0.0), key(0.12, hand_n=-3), key(0.18, "out", hand_n=0.6), key(0.3, hand_n=-3), key(0.36, "out", hand_n=0.6), key(0.5, hand_n=-3), key(0.56, "out", hand_n=0), key(0.75, head=-2), key(1.0, head=0)], 6.0, 4.2),
    # finger and thumb go along the string and back
    "pursuivant__arbalester": rest(breath(0.35, 0.6), [key(0.0), key(0.4, forearm_n=-1.6, hand_n=2, head=1.5), key(0.55, forearm_n=-1.6, hand_n=2, head=2), key(1.0, forearm_n=0, hand_n=0, head=0)], 5.2, 4.4),
    # the eyes go down the page; the leaf is lifted a little and let lie
    "pursuivant__inquisitor": rest(breath(0.25, 0.4), [key(0.0), key(0.3, head=2), key(0.5, hand_n=-4, head=2.5), key(0.65, hand_n=-4, head=2.5), key(0.8, "out", hand_n=0, head=1), key(1.0, head=0)], 6.6, 5.4),
    # he bends to the match, blows, and draws back from the smoke
    "pursuivant__pyrewarden": rest(breath(0.35, 0.5), [key(0.0), key(0.25, head=-2), key(0.42, head=4, torso=0.6, upperarm_n=-0.6, upperarm_f=-0.6), key(0.66, head=4.5, torso=0.6, upperarm_n=-0.6, upperarm_f=-0.6), key(0.84, "out", head=-1.5, torso=0, upperarm_n=0, upperarm_f=0), key(1.0, head=0)], 5.0, 4.6),
}
if __name__ == "__main__":
    for k, d in SETS.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            json.dump(d, open(os.path.join(OUT, f"rest_{k}.json"), "w"), indent=1); print("wrote rest_" + k)
