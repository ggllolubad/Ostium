# Animation (phase 4, from 2026-12-04)

Every Living Ink rig in a fight plays keyframed motions: the seven callings each have their own motion set, and every
foe plays the archetype set for its body plan until it gets a set of its own.

## How it fits together

| Piece | What it does |
|---|---|
| `data/motions/hero_<calling>.json` | A calling's motion set: idle, Death's Door idle, hit, heavy hit, death, step and its action clips, plus `slots` (which clips play which kind of card) |
| `data/motions/foe_<plan>.json` | Archetype sets for foes: `humanoid`, `beast`, `flier`, `coil`, `mass` (picked from the rig's bone names by `Motion.body_plan`) |
| `data/motions/foe_<key>.json` | Optional: one foe's own set (`"base": "foe_<plan>"` plus the clips it overrides). Rulers' signature moves go here |
| `data/motions/cards.json` | Optional: a clip named for one card (`{"card_id": "clip"}`) where the slot rule picks badly |
| `tools/anim/hero_motions.py`, `tools/anim/foe_motions.py` | The sources the JSON is generated from (edit these, then run them) |
| `scripts/motion.gd` | Loads sets, samples clips, two-bone leg IK |
| `scripts/motion_player.gd` | Plays a set on one rig: idle under one action, hit recoil, cloth that trails movement, levelled and floor-standing props, group channels for foes |
| `scripts/card_motion.gd` | Which slot (and so which clip) a card plays |
| `scripts/ui_unit.gd` | `play_card`, `play_clip`, `play_hit(heavy)`, `play_death`, `play_step` |
| `scripts/main.gd` `_motion_fx` | Effects timed to the clip: melee lands on `impact`, thrown things leave the hand on `release` and fly (flask arc, bolt, sand, light), flurries land on each of `hits` |

## Clip format

```json
"thrust": {"dur": 0.62, "impact": 0.48, "plant": true, "still": 0.8, "fx": "pierce",
  "keys": [
    {"t": 0.36, "e": "out",  "pel": [-14, 6], "off": [-6, 0], "lean": -3, "b": {"upperarm_n": 22, "forearm_n": 25}},
    {"t": 0.48, "e": "snap", "pel": [26, 14], "off": [30, 0], "lean": 4,  "b": {"upperarm_n": -28, "forearm_n": -18}}
  ],
  "z": [[0.38, 0.9, {"03_dagger": 21.7}]],
  "hide": [[0.47, 0.92, ["31_flask"]]]}
```

- Angles in degrees, positive turns clockwise on screen, authored facing right (foes are mirrored automatically).
  A bone that hangs down swings back with a positive angle and forward with a negative one.
- Every channel is its own track. One-shot clips start and end at rest unless they key t 0 or 1.
- `pel` moves the pelvis; with `plant` the legs bend by IK so the feet stay put. `off` moves the whole figure (a step).
- Eases: `io` (default), `in`, `out`, `snap` (a blow), `back` (overshoot), `lin`, `hold`.
- `still` calms the idle under the action (0 to 1). `hold` keeps the last pose (deaths).
- `z` changes draw order for a while (an arm crossing the face); `hide` hides layers (a thrown flask).
- Foe clips use group channels (`"g": {"reach": 80, "head": 10}`): `reach` is the striking chain, signed per bone so
  positive always carries the tip toward the heroes and down; also `oreach`, `head`, `jaw`, `wing`, `tail`, `legs`.

Set-level keys: `cloth` (bone -> looseness), `level` (bone -> how much of its carrier's turn it cancels: hanging
hourglass, sleeves, the Bulwark's door), `floor` (bones lifted so they never sink through the floor), `hand` (the bone
projectiles leave from), `sway` (foes: drift on unkeyed bones).

## Slots

A card picks a slot from its effects and target (`CardMotion.slot_for`): `strike`, `heavy` (cost 2+ or 12+ damage),
`sweep` (all foes), `hex` (a foe without damage), `guard`, `protect`, `aid`, `self`, `focus`, `dodge` (moves).
Each calling plays a slot its own way; a slot with several clips gives each card one of them for good.
Foe intents map the same way (`main.gd _intent_slot`).

## Reviewing motions

```
godot --path . --rendering-driver opengl3 --script res://tests/motion_preview.gd -- <out_dir> <rig> <hero|foe> <clip ...|all>
godot --headless --path . --script res://tests/motion_test.gd
```

The preview writes every frame at 30 fps and a strip per clip with the impact frame outlined. Every clip is checked
for figure logic before it ships: weapons and props held from the right side, hands meeting what they act on,
nothing sinking through the floor, no prop swinging like a plank. `motion_test` checks every rig has a set, every
clip samples cleanly, hero clips only key bones the rig has, and every card reaches a clip.
