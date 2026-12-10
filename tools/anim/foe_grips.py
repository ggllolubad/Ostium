#!/usr/bin/env python3
"""Grip motion sets (2026-12-10): the 156 human-bodied regular foes and elites, split by how each holds itself.

The one shared humanoid set was written for a figure swinging a weapon in one hand, so a halberdier, a nun with a
rosary and a man dragging an ore sled all struck with the same short one-armed blow. Each foe now has a grip, and each
grip its own idle and seven actions; the hit reactions, the death and the step stay shared (foe_motions.base()).

  onehand   a weapon or tool short enough to swing with one arm
  polearm   anything long: halberd, pike, spade, crook, staff, musket with bayonet (thrusts and level sweeps)
  shield    a shield, plus a weapon (the blow comes round or over it; the shield never drops)
  caster    a small thing that is not a weapon, or empty hands on a figure that acts at a distance
  unarmed   empty hands on a figure that fights up close: claws, fists, grabs
  load      carries, drags or pushes a load: the body heaves and the load is the blow

Arms are posed by direction ("aim", see scripts/motion_player.gd _resolve_aims): 0 toward the heroes, 90 down, -90 up,
180 back, for the weapon arm (w: upper arm, forearm, the longest thing in the hand) and the other arm (o). Each
figure's own rest angles turn them into bone angles when it is set up, so one clip suits every figure in its grip.
An elbow bends the natural way when the forearm's direction is the upper arm's minus 0 to 150.

Every clip keeps the shared set's length and the moment its blow lands (effects, numbers and sound fire then).
"""
import copy

from hero_motions import clip

# ------------------------------------------------------------------ who holds what (confirmed at full size, 2026-12-10)
# The outline's sorting, by display name, with the corrections made at full size (2026-12-10):
#  Ash Pardoner polearm -> caster (the pole is strapped to his back; he begs with open hands)
#  Boiled Brute, Gas-Lung Miner, Rimeburnt Thrall, The Swollen polearm -> onehand (a club or pick swung in one hand)
#  Pest-House Watchman polearm -> onehand (a cudgel; his sentry box is worn, not wielded)
#  Orchard Picker, Snow-House Builder, The Shrine-Bearer polearm -> load (a ladder, a block of ice, a shrine on the back)
#  Powder Ogre onehand -> load (a keg under the arm)
#  Lamp-Room Girl, Powder Monkey caster -> load (a yoke of lamps, a powder case)
BY_NAME = {
    "polearm": "Abbess of Salt, Barrow Chaplain, Clock Sentry, Coven Mother, Cragsman, Drowned Thrall, Eel-Catcher, "
               "Fen Hag, Fire-Setter, Fleet Marine, Frog-Catcher, Frozen Halberdier, Frozen Whaler, Fuse Imp, Gas-Burner, "
               "Gravedigger, Highwayman, Hollow Tidewarden, Hollow Wanderer, Hypocaust Stoker, Mole-Catcher, Old Sexton, "
               "Puppet Host, Putto, Rat-Catcher, Road-Warden, Skywreck Knight, Star-Lighter, Stilt-Fowler, Stopped Pilgrim, "
               "Struck Shepherd, The Bath-Mistress, The Gardener, The Lighthouse Keeper, The Pale Hunter, The Rodwarden, "
               "The Tithe Reeve, Thunder Seraph, Twinflame Seeress, Votive Pilgrim",
    "onehand": "Anchor Brute, Arc-Smith, Ash Penitent, Automaton Tender, Barrow Draugr, Barrow Mason, Barrow Thane, "
               "Beekeeper, Berserker, Boiled Brute, Clock Jack, Coke-Heaver, Drowned Bosun, Drowned Deckhand, Fallen Angel, "
               "Fungal Husk, Gas-Lung Miner, Guild Warden, Hookline Fisher, Ice-Fisher, Jötun Thane, Nail-Wife, Pearl Diver, "
               "Pest-House Watchman, Rimeburnt Thrall, Scalded Attendant, Ship-Breaker, Slag Slave, The Courier, "
               "The Galley Cook, The Ice-Wed Captain, The Lady's Fool, The Mounted Overseer, The Questioner, The Sailmaker, "
               "The Ship's Surgeon, The Sparkblind Smith, The Strand-Wife, The Strigil-Master, The Swollen, The Tinker, "
               "The Wire-Drawer, Thorn Knight, Timberman, Wrecker",
    "caster": "Ash Pardoner, Canary Priest, Censer Deacon, Court Fool, Drowned Bell-Ringer, Drowned Choirboy, "
              "Drowned Drummer, Ephemeris Clerk, Flower-Strewer, Frostbitten Leper, Frozen Saint, Herald of Heaven, "
              "Leech-Barber, Lustral Priest, Mead-Bearer, Miasma Matriarch, Moth Witch, Physic of the Waters, Pyre Seraph, "
              "Recanter, Rot Witch, Sin-Eater, Steam Nymph, Steam Wraith, The Dowser, The Drum-Seer, The Horologist, "
              "The Patroness, The Recording Angel, The Silent Singers, The Skald, The Unburnt Inquisitor, "
              "The Voiceless Chief, Weeping Nun, Weighman",
    "unarmed": "Blight Dryad, Bloated Corpse, Bog Body, Bog Troll, Brine Siren, Bronze Automaton, Frost Selkie, "
               "Mould Wight, Mould-Sitter, Rime Colossus, Storm Shade, The Invalid Countess, The Patroness's Monkey, "
               "The Scold",
    "shield": "Barnacle Knight, Obsidian Shieldmaiden, Porter of Heaven, Pyre Knight, Talos Sentinel",
    "load": "Capstan Gang, Cauldron Bearer, Drowned Merchant, Faggot-Bearer, Lamp-Room Girl, Orchard Picker, Ore-Hauler, "
            "Pit Boy, Powder Monkey, Powder Ogre, Sledge Hauler, Snow-House Builder, Speculum Bearer, The Bellows Sister, "
            "The Shrine-Bearer, Tub Hurrier, Turf-Wife",
}

# The hold on a long prop that these figures' other hand cannot keep through the grip's swings (motion_audit,
# 2026-12-10: 40 to 150 px off the shaft): they hold it in one hand, like foe_motions.NO_GRIPS.
ONE_HAND_HOLD = ["Hookline Fisher", "The Lighthouse Keeper", "Guild Warden", "Coke-Heaver"]

# Figures whose pose the grip's clips do not suit as written; each keeps its grip and changes only what breaks.
SEATED = ["Court Fool", "Frozen Saint", "Gas-Burner", "Hypocaust Stoker", "Ice-Fisher", "Mole-Catcher", "Ore-Hauler",
          "Pearl Diver", "The Courier", "The Mounted Overseer"]   # kneeling, sitting, on all fours, in the saddle: no lunge
SHOOTERS = ["Frozen Whaler", "Highwayman", "Putto", "The Pale Hunter"]   # draw and loose instead of a blow
DUAL = ["Berserker", "Twinflame Seeress"]   # a weapon in each hand: both arms swing


def A(t, e="io", aim=None, **kw):
    """A key with arm directions (aim) besides the usual channels."""
    k = {"t": t, "e": e}
    for name in ("pel", "off", "lean", "sq", "s", "g", "b"):
        if name in kw:
            k[name] = kw[name]
    if aim:
        k["aim"] = aim
    return k


def idle(reach=3, oreach=2, pel=3, torso=1.2, head=-1.5):
    return clip(2.8, [
        A(0.0, pel=[0, 0], g={"reach": 0, "oreach": 0}, b={"torso": 0, "head": 0}),
        A(0.5, pel=[0, pel], g={"reach": reach, "oreach": oreach}, b={"torso": torso, "head": head}),
    ], loop=True, plant=True)


ATTACK = dict(plant=True, fx="melee")


# ------------------------------------------------------------------ one-handed: the shared set, retouched
def onehand():
    d = {"idle": idle()}
    # a short draw over the shoulder and a straight blow from it
    d["strike"] = clip(0.62, [
        A(0.34, "out", pel=[-6, 6], lean=-2, b={"torso": -6, "head": 2}, aim={"w": [-40, -120, -135], "o": [70, 40]}),
        A(0.46, "lin", pel=[10, 12], off=[26, 0], lean=4, b={"torso": 8, "head": 4}, aim={"w": [-5, -20, 10], "o": [110, 80]}),
        A(0.7, "out", pel=[8, 10], off=[22, 0], lean=3, b={"torso": 6, "head": 3}, aim={"w": [25, 5, 45], "o": [105, 75]}),
    ], impact=0.46, still=0.85, **ATTACK)
    # wound up over the head, then brought all the way down
    d["heavy"] = clip(0.95, [
        A(0.3, "out", pel=[-10, 6], lean=-5, sq=1.01, b={"torso": -12, "head": -8}, aim={"w": [-105, -170, -165], "o": [40, 0]}),
        A(0.46, "io", pel=[-11, 6], lean=-6, sq=1.01, b={"torso": -13, "head": -9}, aim={"w": [-108, -173, -168], "o": [38, -2]}),
        A(0.6, "lin", pel=[18, 16], off=[40, 0], lean=7, b={"torso": 14, "head": 6}, aim={"w": [35, 20, 55], "o": [120, 90]}),
        A(0.8, "out", pel=[12, 12], off=[32, 0], lean=4, b={"torso": 10, "head": 4}, aim={"w": [70, 50, 95], "o": [115, 85]}),
    ], impact=0.6, still=0.9, **ATTACK)
    # wound right back with the body turned away, then swung level through the line and carried across
    d["sweep"] = clip(0.95, [
        A(0.4, "out", pel=[-10, 10], lean=-6, b={"torso": -16, "head": -4}, aim={"w": [150, 125, 165], "o": [40, 0]}),
        A(0.48, "lin", pel=[-10, 10], lean=-6, b={"torso": -17, "head": -4}, aim={"w": [152, 127, 168], "o": [38, -2]}),
        A(0.6, "lin", pel=[14, 14], off=[18, 0], lean=6, b={"torso": 18, "head": 6}, aim={"w": [10, -10, 0], "o": [130, 100]}),
        A(0.8, "out", pel=[10, 10], off=[14, 0], lean=3, b={"torso": 14, "head": 4}, aim={"w": [-25, -55, -40], "o": [125, 95]}),
    ], impact=0.6, still=0.9, **ATTACK)
    # the free hand lifts and points; the weapon stays low
    d["hex"] = clip(0.8, [
        A(0.4, "out", pel=[-2, 2], off=[0, -4], sq=1.01, b={"torso": -5, "head": -8}, aim={"o": [-20, -90], "w": [80, 60]}),
        A(0.55, "snap", pel=[6, 4], off=[8, -2], lean=3, b={"torso": 4, "head": -2}, aim={"o": [-10, -25], "w": [85, 65]}),
        A(0.78, "out", pel=[4, 3], off=[4, 0], b={"torso": 2}, aim={"o": [0, -20], "w": [85, 65]}),
    ], impact=0.55, release=0.55, plant=True, still=0.85, fx="hex")
    # the weapon arm across the body, a half step back
    d["guard"] = clip(0.7, [
        A(0.3, "io", pel=[-4, 10], off=[-12, 0], lean=-2, sq=0.98, b={"torso": 8, "head": 8}, aim={"w": [75, -30, -45], "o": [80, 20]}),
        A(0.7, "io", pel=[-3, 8], off=[-10, 0], lean=-2, b={"torso": 7, "head": 7}, aim={"w": [77, -28, -43], "o": [82, 22]}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    # back toward the one it covers, the free arm thrown out behind
    d["protect"] = clip(0.75, [
        A(0.35, "out", pel=[-8, 8], off=[-20, -4], lean=-3, b={"torso": -6, "head": -6}, aim={"w": [70, -30, -60], "o": [160, 150]}),
        A(0.7, "io", pel=[-6, 6], off=[-12, 0], lean=-2, b={"torso": -4, "head": -4}, aim={"w": [72, -28, -58], "o": [155, 145]}),
    ], impact=0.35, plant=True, still=0.9, fx="ward")
    # the weapon raised high
    d["rouse"] = clip(0.85, [
        A(0.4, "out", pel=[0, -2], off=[0, -4], lean=-3, b={"torso": -6, "head": -12}, aim={"w": [-70, -95, -95], "o": [60, 10]}),
        A(0.65, "io", pel=[0, -2], lean=-3, b={"torso": -6, "head": -12}, aim={"w": [-72, -98, -97], "o": [62, 12]}),
    ], impact=0.45, plant=True, still=0.85, fx="buff")
    return d


# ------------------------------------------------------------------ two-handed or polearm
def polearm():
    d = {"idle": idle(reach=2, oreach=1.5, pel=2.5, torso=1.0)}
    # drawn back to the hip, shaft levelled, then driven straight in
    d["strike"] = clip(0.62, [
        A(0.34, "out", pel=[-8, 6], off=[-6, 0], lean=-2, b={"torso": -6, "head": 2}, aim={"w": [110, 15, 2]}),
        A(0.46, "lin", pel=[12, 10], off=[30, 0], lean=4, b={"torso": 6, "head": 3}, aim={"w": [20, 0, 0]}),
        A(0.7, "out", pel=[10, 9], off=[26, 0], lean=3, b={"torso": 5, "head": 2}, aim={"w": [30, 8, 6]}),
    ], impact=0.46, still=0.85, **ATTACK)
    # the head raised up and brought down in a short, heavy chop
    d["heavy"] = clip(0.95, [
        A(0.3, "out", pel=[-8, 6], lean=-4, sq=1.01, b={"torso": -10, "head": -6}, aim={"w": [-55, -110, -100]}),
        A(0.46, "io", pel=[-9, 6], lean=-5, sq=1.01, b={"torso": -11, "head": -7}, aim={"w": [-58, -114, -104]}),
        A(0.6, "lin", pel=[16, 14], off=[34, 0], lean=6, b={"torso": 12, "head": 5}, aim={"w": [30, 5, 28]}),
        A(0.8, "out", pel=[12, 12], off=[28, 0], lean=4, b={"torso": 9, "head": 4}, aim={"w": [45, 20, 42]}),
    ], impact=0.6, still=0.9, **ATTACK)
    # the body turned away with the shaft trailing level behind, then swung round through the line
    d["sweep"] = clip(0.95, [
        A(0.4, "out", pel=[-10, 10], lean=-5, b={"torso": -18, "head": -4}, aim={"w": [140, 110, 175]}),
        A(0.48, "lin", pel=[-10, 10], lean=-5, b={"torso": -19, "head": -4}, aim={"w": [142, 112, 177]}),
        A(0.6, "lin", pel=[14, 14], off=[16, 0], lean=5, b={"torso": 16, "head": 5}, aim={"w": [20, -10, 5]}),
        A(0.8, "out", pel=[10, 10], off=[12, 0], lean=3, b={"torso": 14, "head": 4}, aim={"w": [-10, -40, -25]}),
    ], impact=0.6, still=0.9, **ATTACK)
    # the shaft raised, then its butt struck on the floor
    d["hex"] = clip(0.8, [
        A(0.4, "out", pel=[-2, 0], off=[0, -6], sq=1.02, b={"torso": -6, "head": -10}, aim={"w": [-30, -85, -90]}),
        A(0.55, "snap", pel=[4, 8], off=[6, 0], lean=2, sq=0.98, b={"torso": 6, "head": 2}, aim={"w": [55, -20, -90]}),
        A(0.78, "out", pel=[3, 5], off=[4, 0], b={"torso": 3}, aim={"w": [60, -15, -88]}),
    ], impact=0.55, release=0.55, plant=True, still=0.85, fx="hex")
    # the shaft held upright across the front
    d["guard"] = clip(0.7, [
        A(0.3, "io", pel=[-4, 10], off=[-12, 0], lean=-2, sq=0.98, b={"torso": 8, "head": 8}, aim={"w": [55, -35, -70]}),
        A(0.7, "io", pel=[-3, 8], off=[-10, 0], lean=-2, b={"torso": 7, "head": 7}, aim={"w": [57, -33, -68]}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["protect"] = clip(0.75, [
        A(0.35, "out", pel=[-8, 8], off=[-20, -4], lean=-3, b={"torso": -6, "head": -6}, aim={"w": [60, -30, -75]}),
        A(0.7, "io", pel=[-6, 6], off=[-12, 0], lean=-2, b={"torso": -4, "head": -4}, aim={"w": [62, -28, -73]}),
    ], impact=0.35, plant=True, still=0.9, fx="ward")
    # the shaft raised high overhead
    d["rouse"] = clip(0.85, [
        A(0.4, "out", pel=[0, -2], off=[0, -6], lean=-3, b={"torso": -6, "head": -12}, aim={"w": [-75, -100, -95]}),
        A(0.65, "io", pel=[0, -2], lean=-3, b={"torso": -6, "head": -12}, aim={"w": [-77, -102, -97]}),
    ], impact=0.45, plant=True, still=0.85, fx="buff")
    d["shoot"] = shoot()
    return d


def shoot():
    """Draw and loose (bow, crossbow, harpoon). The four who shoot are drawn already aiming, so this works about their
    own pose: the draw tightens, the string hand flies back on the release and the body takes the kick. What they
    shoot flies from the hand (fx bolt)."""
    return clip(0.62, [
        A(0.2, "out", pel=[-2, 2], lean=-1, g={"oreach": -10}, b={"torso": -3}),
        A(0.42, "io", pel=[-3, 3], off=[-2, 0], lean=-2, g={"oreach": -14}, b={"torso": -4, "head": 1}),
        A(0.46, "lin", pel=[-6, 3], off=[-10, 0], lean=-3, g={"oreach": -32, "reach": 6}, b={"torso": -7, "head": -2}),
        A(0.7, "out", pel=[-3, 2], off=[-6, 0], lean=-2, g={"oreach": -20, "reach": 3}, b={"torso": -4}),
    ], impact=0.46, release=0.46, plant=True, still=0.85, fx="bolt")


# ------------------------------------------------------------------ shield-bearer
def shield():
    """The shield arm is left where it was drawn (a buckler held out, a tower shield planted at the side) and the
    shield kept upright as drawn ("rest") whatever the body does; guarding and protecting push it out a little."""
    d = {"idle": idle(reach=2, oreach=0.5, pel=2.5, torso=0.8)}
    sh = lambda dx=0: {"o": [None, None, "rest"]}
    d["strike"] = clip(0.62, [
        A(0.34, "out", pel=[-6, 3], lean=-2, b={"torso": -5, "head": 2}, aim=dict(sh(), w=[-75, -150, -150])),
        A(0.46, "lin", pel=[10, 3], off=[24, 0], lean=4, b={"torso": 7, "head": 4}, aim=dict(sh(-5), w=[-15, -30, 5])),
        A(0.7, "out", pel=[8, 3], off=[20, 0], lean=3, b={"torso": 5, "head": 3}, aim=dict(sh(-4), w=[10, -10, 30])),
    ], impact=0.46, still=0.85, **ATTACK)
    # over the top of the shield
    d["heavy"] = clip(0.95, [
        A(0.3, "out", pel=[-10, 3], lean=-4, sq=1.01, b={"torso": -10, "head": -6}, aim=dict(sh(), w=[-110, -172, -165])),
        A(0.46, "io", pel=[-11, 3], lean=-5, sq=1.01, b={"torso": -11, "head": -7}, aim=dict(sh(), w=[-112, -175, -168])),
        A(0.6, "lin", pel=[16, 3], off=[34, 0], lean=6, b={"torso": 12, "head": 5}, aim=dict(sh(-8), w=[-10, -25, 15])),
        A(0.8, "out", pel=[12, 3], off=[28, 0], lean=4, b={"torso": 9, "head": 4}, aim=dict(sh(-6), w=[20, 0, 45])),
    ], impact=0.6, still=0.9, **ATTACK)
    # round the side of the shield
    d["sweep"] = clip(0.95, [
        A(0.4, "out", pel=[-10, 3], lean=-5, b={"torso": -14, "head": -4}, aim=dict(sh(), w=[150, 125, 165])),
        A(0.48, "lin", pel=[-10, 3], lean=-5, b={"torso": -15, "head": -4}, aim=dict(sh(), w=[152, 127, 168])),
        A(0.6, "lin", pel=[14, 3], off=[16, 0], lean=5, b={"torso": 16, "head": 5}, aim=dict(sh(-6), w=[10, -10, 0])),
        A(0.8, "out", pel=[10, 3], off=[12, 0], lean=3, b={"torso": 12, "head": 4}, aim=dict(sh(-4), w=[-20, -50, -35])),
    ], impact=0.6, still=0.9, **ATTACK)
    # the weapon raised behind the shield
    d["hex"] = clip(0.8, [
        A(0.4, "out", pel=[-2, 2], off=[0, -4], sq=1.01, b={"torso": -5, "head": -8}, aim=dict(sh(), w=[-80, -130, -115])),
        A(0.55, "snap", pel=[4, 3], off=[6, -2], lean=2, b={"torso": 3, "head": -2}, aim=dict(sh(-4), w=[-70, -110, -95])),
        A(0.78, "out", pel=[3, 3], off=[3, 0], b={"torso": 2}, aim=dict(sh(-2), w=[-60, -100, -90])),
    ], impact=0.55, release=0.55, plant=True, still=0.85, fx="hex")
    # the signature: the shield planted and the body crouched behind it
    d["guard"] = clip(0.7, [
        A(0.3, "io", pel=[-2, 3], off=[-4, 0], lean=2, sq=0.97, b={"torso": 10, "head": 10}, aim={"o": [None, None, "rest"], "w": [-40, -110, -120]}, g={"oreach": 8}),
        A(0.7, "io", pel=[-2, 3], off=[-4, 0], lean=2, b={"torso": 9, "head": 9}, aim={"o": [None, None, "rest"], "w": [-38, -108, -118]}, g={"oreach": 7}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    # back to the one it covers, the shield pushed out before them
    d["protect"] = clip(0.75, [
        A(0.35, "out", pel=[-8, 3], off=[-22, -4], lean=-2, b={"torso": -4, "head": -4}, aim={"o": [None, None, "rest"], "w": [70, -20, -60]}, g={"oreach": 22}),
        A(0.7, "io", pel=[-6, 3], off=[-14, 0], lean=-2, b={"torso": -3, "head": -3}, aim={"o": [None, None, "rest"], "w": [72, -18, -58]}, g={"oreach": 18}),
    ], impact=0.35, plant=True, still=0.9, fx="ward")
    d["rouse"] = clip(0.85, [
        A(0.4, "out", pel=[0, -2], off=[0, -4], lean=-3, b={"torso": -6, "head": -12}, aim=dict(sh(-10), w=[-75, -100, -95])),
        A(0.65, "io", pel=[0, -2], lean=-3, b={"torso": -6, "head": -12}, aim=dict(sh(-10), w=[-77, -102, -97])),
    ], impact=0.45, plant=True, still=0.85, fx="buff")
    d["floor_rotate"] = False   # a planted tower shield is lifted with the body, never tipped over
    return d


# ------------------------------------------------------------------ caster
def caster():
    d = {"idle": idle(reach=3, oreach=3.5, pel=2, torso=1.0, head=-2.5)}
    # the held thing drawn to the chest, then thrust out at the heroes; the effect leaves it (no step in)
    d["strike"] = clip(0.62, [
        A(0.34, "out", pel=[-4, 3], lean=-2, b={"torso": -6, "head": -3}, aim={"w": [100, -30, -60], "o": [95, -20]}),
        A(0.46, "lin", pel=[6, 4], off=[8, 0], lean=3, b={"torso": 6, "head": 2}, aim={"w": [5, -5, -10], "o": [100, 40]}),
        A(0.7, "out", pel=[4, 3], off=[6, 0], lean=2, b={"torso": 4, "head": 1}, aim={"w": [15, 0, 0], "o": [100, 50]}),
    ], impact=0.46, release=0.46, plant=True, still=0.85, fx="bolt")
    # both arms raised high, then thrown out together
    d["heavy"] = clip(0.95, [
        A(0.3, "out", pel=[-4, -2], off=[0, -6], lean=-4, sq=1.02, b={"torso": -10, "head": -12}, aim={"w": [-75, -120, -110], "o": [-65, -110]}),
        A(0.46, "io", pel=[-5, -2], off=[0, -6], lean=-5, sq=1.02, b={"torso": -11, "head": -13}, aim={"w": [-78, -124, -114], "o": [-68, -114]}),
        A(0.6, "lin", pel=[8, 6], off=[12, 0], lean=5, b={"torso": 9, "head": 3}, aim={"w": [0, -10, -10], "o": [10, -5]}),
        A(0.8, "out", pel=[6, 4], off=[10, 0], lean=3, b={"torso": 6, "head": 2}, aim={"w": [10, -5, 0], "o": [20, 0]}),
    ], impact=0.6, release=0.6, plant=True, still=0.9, fx="bolt_big")
    # the arms swept up and back, then flung out over the whole line
    d["sweep"] = clip(0.95, [
        A(0.4, "out", pel=[-6, 4], lean=-5, b={"torso": -12, "head": -8}, aim={"w": [-140, -165, -160], "o": [-125, -150]}),
        A(0.48, "lin", pel=[-6, 4], lean=-5, b={"torso": -13, "head": -8}, aim={"w": [-143, -168, -163], "o": [-128, -153]}),
        A(0.6, "lin", pel=[8, 8], off=[10, 0], lean=5, b={"torso": 10, "head": 4}, aim={"w": [20, 0, 10], "o": [35, 15]}),
        A(0.8, "out", pel=[6, 6], off=[8, 0], lean=3, b={"torso": 7, "head": 3}, aim={"w": [35, 15, 25], "o": [50, 30]}),
    ], impact=0.6, release=0.6, plant=True, still=0.9, fx="bolt_big")
    # a larger, slower version of the same gesture: the held thing raised, the free hand pointing
    d["hex"] = clip(0.8, [
        A(0.4, "out", pel=[-2, 0], off=[0, -6], sq=1.02, b={"torso": -8, "head": -10}, aim={"w": [-60, -100, -95], "o": [-30, -90]}),
        A(0.55, "snap", pel=[4, 4], off=[6, -2], lean=3, b={"torso": 4, "head": -2}, aim={"w": [-50, -90, -85], "o": [-10, -25]}),
        A(0.78, "out", pel=[3, 3], off=[4, 0], b={"torso": 2}, aim={"w": [-45, -85, -80], "o": [-5, -15]}),
    ], impact=0.55, release=0.55, plant=True, still=0.85, fx="hex")
    # the arms drawn in, the thing held close, a lean away
    d["guard"] = clip(0.7, [
        A(0.3, "io", pel=[-6, 8], off=[-12, 0], lean=-4, sq=0.98, b={"torso": -8, "head": 8}, aim={"w": [100, -60, -80], "o": [95, -55]}),
        A(0.7, "io", pel=[-5, 6], off=[-10, 0], lean=-4, b={"torso": -7, "head": 7}, aim={"w": [100, -58, -78], "o": [95, -53]}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["protect"] = clip(0.75, [
        A(0.35, "out", pel=[-8, 4], off=[-20, -4], lean=-3, b={"torso": -6, "head": -6}, aim={"w": [-60, -100, -95], "o": [160, 130]}),
        A(0.7, "io", pel=[-6, 3], off=[-12, 0], lean=-2, b={"torso": -4, "head": -4}, aim={"w": [-58, -98, -93], "o": [158, 128]}),
    ], impact=0.35, plant=True, still=0.9, fx="ward")
    d["rouse"] = clip(0.85, [
        A(0.4, "out", pel=[0, -3], off=[0, -6], lean=-4, b={"torso": -8, "head": -14}, aim={"w": [-95, -110, -100], "o": [-80, -100]}),
        A(0.65, "io", pel=[0, -3], lean=-4, b={"torso": -8, "head": -14}, aim={"w": [-97, -112, -102], "o": [-82, -102]}),
    ], impact=0.45, plant=True, still=0.85, fx="buff")
    return d


# ------------------------------------------------------------------ unarmed
def unarmed():
    d = {"idle": idle(reach=4, oreach=4, pel=4, torso=1.5, head=-2)}
    # a lunge with a claw or a grab
    d["strike"] = clip(0.62, [
        A(0.34, "out", pel=[-8, 10], off=[-4, 0], lean=-3, b={"torso": -6, "head": 4}, aim={"w": [160, 70], "o": [70, 10]}),
        A(0.46, "lin", pel=[14, 14], off=[34, 0], lean=6, b={"torso": 10, "head": 6}, aim={"w": [10, 0], "o": [90, 40]}),
        A(0.7, "out", pel=[10, 12], off=[28, 0], lean=4, b={"torso": 8, "head": 4}, aim={"w": [35, 15], "o": [95, 45]}),
    ], impact=0.46, still=0.85, **ATTACK)
    # both arms up and brought down together
    d["heavy"] = clip(0.95, [
        A(0.3, "out", pel=[-10, 4], lean=-5, sq=1.02, b={"torso": -12, "head": -8}, aim={"w": [-105, -150], "o": [-95, -140]}),
        A(0.46, "io", pel=[-11, 4], lean=-6, sq=1.02, b={"torso": -13, "head": -9}, aim={"w": [-108, -153], "o": [-98, -143]}),
        A(0.6, "lin", pel=[18, 18], off=[40, 0], lean=7, b={"torso": 16, "head": 6}, aim={"w": [45, 30], "o": [55, 40]}),
        A(0.8, "out", pel=[12, 14], off=[32, 0], lean=4, b={"torso": 12, "head": 4}, aim={"w": [70, 55], "o": [75, 60]}),
    ], impact=0.6, still=0.9, **ATTACK)
    # both arms thrown back, then raked forward and across
    d["sweep"] = clip(0.95, [
        A(0.4, "out", pel=[-10, 10], lean=-5, b={"torso": -16, "head": -4}, aim={"w": [160, 140], "o": [165, 145]}),
        A(0.48, "lin", pel=[-10, 10], lean=-5, b={"torso": -17, "head": -4}, aim={"w": [162, 142], "o": [167, 147]}),
        A(0.6, "lin", pel=[14, 14], off=[20, 0], lean=6, b={"torso": 16, "head": 6}, aim={"w": [10, -15], "o": [20, -5]}),
        A(0.8, "out", pel=[10, 10], off=[16, 0], lean=3, b={"torso": 12, "head": 4}, aim={"w": [-25, -55], "o": [-15, -45]}),
    ], impact=0.6, still=0.9, **ATTACK)
    # head back, chest out, arms spread
    d["hex"] = clip(0.8, [
        A(0.4, "out", pel=[-4, -2], off=[0, -4], lean=-5, sq=1.02, b={"torso": -12, "head": -16}, aim={"w": [150, 130], "o": [160, 140]}),
        A(0.55, "snap", pel=[2, 2], off=[4, 0], lean=-3, b={"torso": -8, "head": -12}, aim={"w": [140, 120], "o": [150, 130]}),
        A(0.78, "out", pel=[2, 2], off=[2, 0], lean=-2, b={"torso": -5, "head": -8}, aim={"w": [130, 110], "o": [140, 120]}),
    ], impact=0.55, release=0.55, plant=True, still=0.85, fx="hex")
    # forearms up in front of the head
    d["guard"] = clip(0.7, [
        A(0.3, "io", pel=[-4, 12], off=[-10, 0], lean=2, sq=0.97, b={"torso": 10, "head": 10}, aim={"w": [60, -95], "o": [50, -105]}),
        A(0.7, "io", pel=[-3, 10], off=[-8, 0], lean=2, b={"torso": 9, "head": 9}, aim={"w": [62, -93], "o": [52, -103]}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["protect"] = clip(0.75, [
        A(0.35, "out", pel=[-8, 8], off=[-20, -4], lean=-3, b={"torso": -6, "head": -6}, aim={"w": [60, -90], "o": [160, 140]}),
        A(0.7, "io", pel=[-6, 6], off=[-12, 0], lean=-2, b={"torso": -4, "head": -4}, aim={"w": [62, -88], "o": [158, 138]}),
    ], impact=0.35, plant=True, still=0.9, fx="ward")
    d["rouse"] = clip(0.85, [
        A(0.4, "out", pel=[0, -3], off=[0, -6], lean=-4, b={"torso": -10, "head": -14}, aim={"w": [-120, -135], "o": [-105, -125]}),
        A(0.65, "io", pel=[0, -3], lean=-4, b={"torso": -10, "head": -14}, aim={"w": [-122, -137], "o": [-107, -127]}),
    ], impact=0.45, plant=True, still=0.85, fx="buff")
    return d


# ------------------------------------------------------------------ load-bearer: the body heaves, the load is the blow
def load():
    d = {"idle": clip(3.2, [
        A(0.0, pel=[0, 0], g={"reach": 0, "oreach": 0}, b={"torso": 0, "head": 0}),
        A(0.45, pel=[0, 4], g={"reach": 2, "oreach": 2}, b={"torso": 2.5, "head": 2}),
    ], loop=True, plant=True)}
    # set the feet, then heave forward into the line
    d["strike"] = clip(0.62, [
        A(0.34, "out", pel=[-8, 10], off=[-6, 0], lean=-4, sq=0.98, g={"reach": -6, "oreach": -6}, b={"torso": -8, "head": 4}),
        A(0.46, "lin", pel=[14, 4], off=[28, 0], lean=6, sq=1.02, g={"reach": 10, "oreach": 10}, b={"torso": 12, "head": 6}),
        A(0.7, "out", pel=[10, 6], off=[24, 0], lean=4, g={"reach": 8, "oreach": 8}, b={"torso": 9, "head": 4}),
    ], impact=0.46, still=0.85, **ATTACK)
    # crouched deep under the load, then driven up and forward with all of it
    d["heavy"] = clip(0.95, [
        A(0.3, "out", pel=[-12, 16], off=[-8, 0], lean=-6, sq=0.96, g={"reach": -8, "oreach": -8}, b={"torso": -14, "head": 6}),
        A(0.46, "io", pel=[-13, 17], off=[-8, 0], lean=-6, sq=0.96, g={"reach": -9, "oreach": -9}, b={"torso": -15, "head": 6}),
        A(0.6, "lin", pel=[20, 0], off=[38, -6], lean=8, sq=1.04, g={"reach": 14, "oreach": 14}, b={"torso": 18, "head": 8}),
        A(0.8, "out", pel=[14, 6], off=[30, 0], lean=5, g={"reach": 10, "oreach": 10}, b={"torso": 12, "head": 5}),
    ], impact=0.6, still=0.9, **ATTACK)
    # turned away, then the whole load swung round through the line
    d["sweep"] = clip(0.95, [
        A(0.4, "out", pel=[-10, 10], lean=-6, g={"reach": -10, "oreach": -10}, b={"torso": -18, "head": -2}),
        A(0.48, "lin", pel=[-10, 10], lean=-6, g={"reach": -11, "oreach": -11}, b={"torso": -19, "head": -2}),
        A(0.6, "lin", pel=[16, 10], off=[20, 0], lean=7, g={"reach": 14, "oreach": 14}, b={"torso": 20, "head": 6}),
        A(0.8, "out", pel=[12, 8], off=[16, 0], lean=4, g={"reach": 10, "oreach": 10}, b={"torso": 14, "head": 4}),
    ], impact=0.6, still=0.9, **ATTACK)
    # straightened up under the load, which is shaken at the heroes
    d["hex"] = clip(0.8, [
        A(0.4, "out", pel=[-2, -4], off=[0, -6], lean=-3, sq=1.03, g={"reach": -4, "oreach": -4}, b={"torso": -10, "head": -10}),
        A(0.55, "snap", pel=[4, 4], off=[6, 0], lean=3, sq=0.98, g={"reach": 6, "oreach": 6}, b={"torso": 6, "head": 2}),
        A(0.78, "out", pel=[3, 3], off=[4, 0], b={"torso": 3}),
    ], impact=0.55, release=0.55, plant=True, still=0.85, fx="hex")
    # crouched down behind the load
    d["guard"] = clip(0.7, [
        A(0.3, "io", pel=[-4, 18], off=[-6, 0], lean=3, sq=0.96, g={"reach": -6, "oreach": -6}, b={"torso": 14, "head": 12}),
        A(0.7, "io", pel=[-3, 16], off=[-6, 0], lean=3, b={"torso": 13, "head": 11}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["protect"] = clip(0.75, [
        A(0.35, "out", pel=[-8, 12], off=[-22, -4], lean=-2, sq=0.98, b={"torso": 8, "head": 6}),
        A(0.7, "io", pel=[-6, 10], off=[-14, 0], lean=-2, b={"torso": 6, "head": 5}),
    ], impact=0.35, plant=True, still=0.9, fx="ward")
    # the load hoisted up, the head thrown back
    d["rouse"] = clip(0.85, [
        A(0.4, "out", pel=[0, -4], off=[0, -8], lean=-4, sq=1.03, g={"reach": -8, "oreach": -8}, b={"torso": -12, "head": -12}),
        A(0.65, "io", pel=[0, -3], lean=-4, b={"torso": -11, "head": -11}),
    ], impact=0.45, plant=True, still=0.85, fx="buff")
    return d


BUILD = {"onehand": onehand, "polearm": polearm, "shield": shield, "caster": caster, "unarmed": unarmed, "load": load}


def sets(base, scaled):
    """{name: set} for every grip and its rooted version (a base fixed to the world: no lunge, no lean)."""
    out = {}
    for g, fn in BUILD.items():
        d = copy.deepcopy(base)
        d.update(fn())
        out["grip_" + g] = d
        r = scaled(copy.deepcopy(d), lean=0.0, off=0.0)
        r["floor_lift"] = False
        out["grip_" + g + "_rooted"] = r
    return out


def assign(enemies, rig_plan):
    """{rig key: set name} for every regular foe and elite in a grip. enemies: data/enemies.json; rig_plan(key) gives
    the body plan (a rooted figure takes its grip's rooted set)."""
    by_name = {}
    for k, e in enemies.items():
        if e.get("tier") in ("foe", "elite"):
            by_name.setdefault(e["name"], []).append(k)
    out, missing = {}, []
    for g, names in BY_NAME.items():
        for n in [x.strip() for x in names.split(",")]:
            if n not in by_name:
                missing.append(n)
                continue
            for k in by_name[n]:
                out[k] = "foe_grip_" + g + ("_rooted" if rig_plan(k).endswith("_rooted") else "")
    if missing:
        raise SystemExit("foe_grips: no foe named " + ", ".join(missing))
    return out


def specials(enemies):
    """{rig key: the extra its own set file carries} for the figures that change something on top of their grip."""
    key = {e["name"]: k for k, e in enemies.items() if e.get("tier") in ("foe", "elite")}
    out = {}
    for n in SEATED:
        out.setdefault(key[n], {})["seated"] = True
    for n in SHOOTERS:
        out.setdefault(key[n], {})["slots"] = {"strike": ["shoot"], "heavy": ["shoot"], "sweep": ["shoot"]}
    for n in DUAL:
        out.setdefault(key[n], {})["dual"] = True
    for n in ONE_HAND_HOLD:
        out.setdefault(key[n], {})["grips"] = []
    return out
