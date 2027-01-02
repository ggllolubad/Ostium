# Animation (phase 4, from 2026-12-04)

Every Living Ink rig in a fight plays keyframed motions: the nine callings each have their own motion set, and every
foe plays the archetype set for its body plan until it gets a set of its own.

## How it fits together

| Piece | What it does |
|---|---|
| `data/motions/hero_<calling>.json` | A calling's motion set: idle, Death's Door idle, hit, heavy hit, death, step and its action clips, plus `slots` (which clips play which kind of card) |
| `data/motions/foe_<plan>.json` | Archetype sets for foes: `humanoid`, `beast`, `flier`, `coil`, `mass` (picked from the rig's bone names by `Motion.body_plan`) |
| `data/motions/foe_grip_<grip>.json` | The human-bodied regular foes and elites play their grip's set (`onehand`, `polearm`, `shield`, `caster`, `unarmed`, `load`, each with a `_rooted` version); `tools/anim/foe_grips.py` lists who holds what |
| `data/motions/foe_<key>.json` | Optional: one foe's own set (`"base": "foe_<plan>"` plus the clips it overrides). Every ruler has one: its signature moves plus `intents` (`{"Sceptre Backhand": "backhand"}`), which picks the clip for each of its named moves; moves it does not name play their kind's archetype clip |
| `data/motions/hero_<calling>__<path>.json` | A path's set (`"base": "hero_<calling>"` plus what it changes). Written by `hero_motions.py` for every path figure whose layers are numbered differently from its calling's: clips that redraw the arm behind the head or hide a thrown flask are copied with their layer names rewritten for that figure, so they work on it too |
| `data/motions/cards.json` | Optional: a clip named for one card (`{"card_id": "clip"}`) where the slot rule picks badly (Corked Bottle plays the Alchemist's `bottle_swing`, a blow that keeps hold of the bottle, not a throw) |
| `tools/anim/hero_a.py` (all nine heroes and their paths), `tools/anim/foe_motions.py`, `tools/anim/ruler_motions.py` | The sources the JSON is generated from (edit these, then run them). `hero_motions.py` holds the helpers and the heroes' clips of 2026: it no longer writes them unless told `--old` |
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
- A key can point the arms instead of turning them (`"aim": {"w": [-60, -140, -150], "o": [70, 40]}`): directions for
  the weapon arm's upper arm, forearm and the working end of what it holds, and for the other arm, in degrees (0
  toward the foe, 90 down, -90 up, 180 back). Each figure's own rest angles turn them into bone angles when it is set
  up (`MotionPlayer._resolve_aims`), so one clip suits every figure that holds things the same way: a halberd is
  levelled at the heroes whether it was drawn upright or across the body. The key's own body turn is allowed for, an
  elbow bends to the side its art was drawn bent, a shield is never the weapon, and a hand at the middle of a shaft
  points the heavier end (the head, the blade), not the butt.

Set-level keys: `dyn` (bone -> gravity preset, below), `level` (bone -> how much of its carrier's turn it cancels:
the Bulwark's door, the Elementalist's sign so its flame burns upward), `floor` (bones lifted so they never sink through
the floor), `hand` (the bone projectiles leave from), `sway` (foes: drift on unkeyed bones), `grips` (two-handed holds,
found automatically; `[]` turns them off, or name them: `[{"prop": "rapier", "side": "f"}]`), `base` (a path's set built on
its calling's), `swap` (a path plays one clip in place of another its figure cannot: the Executioner has no dagger).
Ruler sets may also set `floor_props`, `auto_dyn` and `sway` to switch those off where they fight the move.
A clip can also set `free` (it moves the legs itself: the step), `hits` (each blow of a flurry), `let_go` (`[from,
to]` as fractions of the clip: the off hand leaves its two-handed grip for that stretch, eased out and back, and plays
the clip's own keys for that arm; the Pursuivant points, throws and raises a hand with the hand that steadies his
crossbow) and `hand` (the bone a thrown thing leaves from in this clip, in place of the set's `hand`).
A grip may set `"slide": true`: when the prop swings out of the off hand's reach, that hand slides down the haft toward
the carrying hand (never nearer than a third of the way) instead of stretching for a point it cannot reach. The
Billman levels his bill from the hip this way; at rest and whenever the drawn grip is in reach it holds exactly there.
`motion_audit` judges a sliding hand where it slides to and skips a hand the clip has let go.

## Physics and logic (2026-12-04)

- **Gravity on loose things.** Every `dyn` bone is a damped pendulum in the figure's space: gravity pulls it back
  toward hanging as drawn, the acceleration of the point it hangs from throws it the other way. Presets: `hang`
  (hourglass, chains, lanterns: a free pendulum), `cape`, `cloth`, `sleeve`, `hair`, `skirt` (robes swing a little
  about the hips), `strap` (packs, satchels). Foes get theirs by bone name (cape, cloak, hair, rags, skirt, chain,
  lantern, censer, keys, sack...).
  Each loose bone has weight: the opaque art it carries (an anchor at the end of its chain) sets where the pendulum's
  centre of mass hangs, how hard the body can fling it and how quickly it settles. A heavy anchor lags the swing and
  comes to rest in about one return; a light hourglass swings two or three times; capes settle in under half a second.
- **Planted feet step.** While a clip plants the feet, a foot stays on its spot on the floor while the body moves
  (lunges, recoils); when it lags 15 px it lifts and steps, one foot at a time. Feet stay flat whatever the body leans.
- **Two-handed holds.** A long prop in one hand whose art lies under the other hand at rest (a staff, a boat hook, a
  greatsword) keeps that hand on it by arm IK. Such rigs swing shorter arcs.
- **Limits.** Elbows never bend backwards or fold through the upper arm. Long props a swing would drive into the floor
  come to rest on it (foes). Robes, skirts and the Bulwark's door are lifted rather than sink. The contact shadow
  stays flat on the floor.
- **Checks.** `python3 tools/anim/lint.py` (instant, forward kinematics on the hero sets: folded joints, props through
  the head or the floor, weapons not out in front at impact) and `tests/motion_audit.gd` (in engine, every clip of
  every rig: floor, joints, foot slide, prop snaps, grips, neck, props through the skull, aim). Both are run, and every
  clip reviewed by a logic pass and an art-direction pass, before a set ships.
- **Authoring aid.** `tools/anim/fk.py` places bones and props under a pose, so key poses are checked before they are
  rendered.

## Grips (2026-12-10)

The 156 human-bodied regular foes and elites used to share one set written for a one-handed swing. Each now has a
grip, by what it holds and how (`tools/anim/foe_grips.py`, checked against every figure at full size), and each grip
its own idle and seven actions, written once with `aim` keys; hits, death and the step stay shared:

- One-handed (45): a short draw over the shoulder and a straight blow; the heavy one from over the head.
- Polearm (40): a thrust from the hip with the shaft levelled, a short heavy chop, a level sweep with the body turning;
  the butt struck on the floor to curse; the shaft held upright in front to guard.
- Shield-bearer (5): the shield stays forward through every blow, which comes round or over it; guarding plants it.
- Caster (35): no step in; the held thing (or the hand) is thrust out and the effect flies from it.
- Unarmed (14): a lunge with a claw or a grab; both arms for the heavy blow; forearms up to guard.
- Load-bearer (17): the body heaves and the load is the blow; guarding is a crouch behind it.

Every clip keeps the old length and the moment its blow lands. On top of its grip a figure may have a small set of its
own (`foe_<key>.json`, written by `foe_motions.py`): kneeling, sitting, mounted or on all fours (the grip's rooted set,
no lunge), shooting (Frozen Whaler, Highwayman, Putto, the Pale Hunter play one shared draw-and-loose for every blow,
`shoot`), a weapon in each hand (`"dual": true`, both arms swing), or a hold the arm cannot keep (`"grips": []`).

Once the aims are turned into a figure's angles, `MotionPlayer` checks two more things per figure. `_clear_head`: at
each pose a clip holds, a held thing whose far end would sit in the face turns at the hand (the least it takes, up to
60 degrees) to clear it. `_settle_aims`: an arm that swung right round ends its clip a whole turn on, so the way back to
rest is the short way (the held thing by the short way on screen, whatever the arm does), and a stretch where the held
thing would turn more than 60 degrees in one frame gets a gentler ease over the same time. The audit counts frames with
a tip in the head (`skull` is now a frame count).

## Limb layers (2026-12-10)

The art pipeline draws a limb once and clips a copy for each bone; where a builder's clips overlapped (square cuts at a
bent elbow or knee), a whole segment sat in its own layer and its parent's and showed twice once the bones turned apart.
`tools/art/limb_dedupe.py` keeps one copy of each pixel drawn in both layers of an upper arm / forearm, forearm / hand,
thigh / shin or shin / foot pair (the side of the line bisecting the joint decides which; a disk round the joint keeps
both), clears small pieces left wholly on the wrong side, and puts back anything whose loss would change the rest pose
except thin ink lines. `import_living_ink.py` runs it on every rig it imports. Run alone: `python3
tools/art/limb_dedupe.py [key ...]` (`--dry` lists). `sailor()` in `art/party/worlds/kit_VII_b.js` also cuts a bent
elbow on its bisector at the source.

Since 2026-12-23 it also knows a beast's legs in numbered bones (`leg_hn_1` > `leg_hn_2`), and clears loose ink beside a joint.

## Redrawn figures in motion (2026-12-23)

- **Joints.** `tools/art/joint_rims.py` lays an ink line under the cut edge of every joint (`<bone>_rim` layers, hidden at rest),
  so a bent elbow has a contour. `figures_dense.py --redrawn` runs it; by hand: `python3 tools/art/joint_rims.py <key>`.
- **Jaws** always open downward on a positive `jaw` (`_jaw_weight`), and are not laid on the floor like a pole.
- **Long robes** (`_robed`): under a hem near the floor the feet go with the robe instead of standing where they were.
- **Far hands** (`_tuck_hands`): fingers drawn over what they steady go back behind the body once a swing carries the hand away.
- **Copes** hang like capes; a rosary hangs like a chain. Single corrections (`FIGURE` in `tools/anim/foe_motions.py`): the Grasping Deep's
  chain is fast at both ends, the Steam Wraith and the Mould-Sitter are rooted, the Weeping Nun's tears fall plumb.
- When drawing: nothing on a limb's layer that belongs to the floor or to another part (a shadow, a rope that ends on the hip).

## Rulers (2026-12-04)

All 45 rulers have a set of their own (`tools/anim/ruler_motions.py`), built on their body plan's archetype: the Drowned
King swings his sceptre backhand from the throne, the Bell Below is hauled up on its chain and swings into the front
rank, the Last Prize's guns kick back along the rail one after another, the Thunder Whale breaches and crashes down,
the Cold Star's lids draw apart while its rings turn, the Last Hour's hands sweep to midnight before the hammer
strikes, the Old Heron draws its neck into an S before the beak falls. Multi-figure rulers (the Stilled College, the
Shrouds, Best Families) move their figures together or in waves. Rulers move at 0.82 of normal speed, elites at 0.92.
A ruler's blow on the whole line uses the `quake` effect: it lands on every hero at once with a shake.

## Course hits and Conjunctions (rebuilt 2026-12-30)

Cole: the elements should look "more like a realistic thing of that rather than like a stylized version", water "like water being splashed instead of [...] blue goo", and everything should
"have the same effects with the environment and other characters so that they feel ingrained in the world instead of pasted on top". So nothing here is drawn as a sign of an element.

| What | From | Shader |
|---|---|---|
| Fire (held, thrown, bursting) and smoke, steam, cold, fumes | `tools/fx/gas_sim.py`: a 3D gas simulation, looked through from the side | `fx_fire`, `fx_smoke` |
| Water, venom, blood (splash, gout, crown on the floor, spurt, a wall of it, the fall that drowns) | `tools/fx/water_sim.py`: a particle liquid with its own skin's pull, broken on somebody with a head and a belly | `fx_water`; what lies on the floor `fx_pool` |
| Ice, and the floor's stone broken up (`stone`) | worked out at each pixel as solids: grown with a point, broken off, a broken piece, an icicle (`set_.w` 0 to 4) | `fx_ice` |
| A ring round somebody, its head what was thrown to him | `Elements.embrace`, `Body`, `_ice_ring` | `fx_band` |
| A wall of water or venom | worked out: a sheet that runs up, tears and falls; ropes that melt into each other | `fx_curtain` |
| A ball of water or venom in a hand | a lens with a trembling skin | `fx_orb` |
| The void | a throat that goes down and round, veils of dark pulled into it, light only on one side of its lip; nothing behind it is bent | `fx_void` |
| What the heroes carry (sand, yarn, pins, writs, glass, splinters of ice) | drawn by `scripts/power_fx.gd`, in the room's light | `fx_lit`, `fx_paper` |
| Lightning | `Elements.Stroke`: one broken path that flickers along itself, branches dying first | drawn |

`scripts/elements.gd` (`Elements`) plays them. The six hits are `Elements.hit`, the fifteen Conjunctions `Elements.conj` (reached as before through `Vfx.element` and `Vfx.conjunction`), what crosses
the room is in `spell_fx.gd`, what is held in `hand_course.gd`. Dust, sparks and blood of plain blows (`blow_fx.gd`) are made of the same things.

**What keeps them in the room. A new effect does all five:**

1. It takes the room's measured light (`shaders/fx_light.gdshaderinc`, the same six sides the figures take). A colour of its own is only how much of that light it keeps.
2. It throws its light on figures, walls and floor (`Elements.light`; kind 6 is a light close by, which models the face that holds it), and that light throws shadows on the floor. The void takes light (a negative one).
3. It marks whoever it touches (`UiUnit.touched`, `shaders/fx_touch.gdshaderinc`): burnt and glowing, rimed, wet, crawled over and seared, slimed, drained, lit, blighted, scalded, covered in foul ice.
4. It leaves something on the floor (`StageLight.stain`): water that mirrors them, soot, hoar, venom, blood.
5. It has weight and an end: it falls, drips, cools, thins. Nothing just fades where it stands.

Do not name a shader setting `tint`, `side`, `rim`, `soft`, `relief`, `glow` or `shadow`: `RoomLight` sets its own of those names on every material it lights (it turned the ice black).
Lightning is white with a blue-violet edge, as on the cards; the void is black with a deep plum edge and gives no light, so the two are never mistaken.

State, grades, tools: `docs/EFFECTS_HANDOFF.md`. `tests/elements_film.gd` films any of them in a real fight in any room. Look at a dark cold room (`nave`), a warm one (`foundry_floor`) and a bright one, on both renderers.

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

## The Billman and the Pursuivant (2026-12-17)

- **Billman** (`billman()` in `hero_motions.py`): the bill hangs from the near hand at his hip and the far hand rides
  the haft (a sliding grip). Its angle is the sum of torso, near upper arm, forearm and hand: about +45 lays it level
  at the foe. Thrust (the haft levelled and driven past the hero in front), hew (lifted back behind his head, `z`, then
  brought down level at a man's middle), hook (out level, bites, dragged back along the hip), brace (the haft stood up
  across him), ground (the butt set down), dodge. Pulling cards play the hook, Block-breaking and over-the-shoulder
  blows the hew (`data/motions/cards.json`).
- **Pursuivant** (`pursuivant()`): the crossbow hangs from the near hand at the stock, the far hand on the fore-end
  (a sliding grip). Shot and heavy shot bring the stock up under his cheek, hold the aim and kick him back; span
  stands the nose on the floor and hauls; accuse, fling and proclaim let the far hand go (a fist flung at the foe, a
  course thrown from the hand, a hand raised for writs and Rites) while the bow rides one-handed. Bolts leave from
  `hand_f` (the fore-end). Non-Shot attacks and course cards play accuse or fling, Rites proclaim, bow Rites span.
- Audit notes: the bill's `floor` findings (40 to 70 px) are the layer's used rectangle turned on the diagonal, not
  opaque art (the head lands at waist height); span's off hand stays at full stretch toward the fore-end at the floor.

## Second generation (from 2026-12-30, branch motion-revamp)

Cole: idles that only bob, attacks that all feel like one slash, effects that should be "big and powerful". Measured before: every hero idle was two or
three keys moving the body 1 to 3 degrees; 206 of 252 foe sets borrowed the idle of their kind; each hero's three commonest clips covered 46 to 64 % of
their cards; 468 of 945 cards landed as the same plain rings; a struck foe recoiled about a quarter of a second after the blow.

**What a set can now say** (`tools/anim/revamp.py` heroes, `tools/anim/revamp_foes.py` foes, laid over the old sets):

| Key | What it does |
|---|---|
| `"e": "flow"` | the channel passes through the key without stopping (every other ease halts at each key) |
| `life` | `breath` (rate a minute, depth; runs chest, shoulders, head; faster when hurt), `acts` (small clips with weights, every `gap` seconds, never the same twice running, never more than two figures at once), `stance` (`attack`, `guard`, `cast`: a loop it comes into when that is what it will do next: a hero by the first card in the Ordo, a foe by its intent) |
| `dash` | `[gone, there, leaving, home]`: the figure runs at its target and back. `stay` px left between them, `most` the furthest it goes, `hop` height, `stride` / `step` of the legs, `"to": "far"` for the last of the line |
| `edge` | `{"bone", "from"}` what it strikes with, for the stroke in the air (`"none"`: nothing) ; a clip can name its own |
| `feet` | `{"thigh_n": [[from, to, dx, dy]]}` a planted foot lifted and set down by the clip (a stamp) |
| `big` | the blow is shown as a heavy one whatever it deals |
| `robed` (heroes) | the feet go with the hem |
| `calm` in a clip | the clip is a pose of its own from first to last: the waiting is gone by a seventh of it and back only in the last fifth (with `hold`: never). Without it the waiting is still a sixth there at the blow, and arms that were up already go up twice. Every clip of the heroes' third pass has it |
| `about: [from, to]` in a clip | he is turned round as he stands (the whole picture mirrored) for that while: a gift to the friend behind him. Hide the turn under a bow or a step: `turned()` in `hero_a.py` |
| `folds: {bone: 1}` in a clip | these do not hold him off the floor, and what would be under it is cut off at it: a skirt or a shin under a man on his knees |
| `drops: true` in a clip | he lets go of what is `planted`; the clip says how it lies |
| `floor_free: [bone]` in a set | the floor leaves it alone. A hand named here is no fist that stands on the stones (the Prismatic's staff is painted on his hand) |
| `free_elbows: ["forearm_n"]` in a set | that elbow may bend either way: drawn with the arm thrown up, it shows its other side when it comes down |
| `posed: true` in a grip | the clips are made for both hands: the carrying arm is left where it was put, only the second hand looks for the haft |
| `"spare": ["vial"]` in a rig, `"show": [[from, to, ["@vial"]]]` in a clip | a picture that is not there unless a clip shows it: what he takes out of a pouch and throws (the Transmuter). Added by `tools/anim/cut_pieces.py` |
| `writes: "word"` in a set | that bone's picture is written from left to right, hangs, and is wiped away again, over and over (the Fatebinder); gone at once as she falls |
| `hand_at: [x, y]` in a set | the point of its `hand` bone (rig px as drawn) that things leave from, where the pivot is not it: the sand out of the glass, not out of the top of its chain |
| `throws: "res://..."` in a set | the picture that flies, where the thing in his hand is not it |
| `tether: {"stone": {"to": "ground"}}` | that piece lies on the ground whatever he does, goes along when he walks, and stays where it is when he falls |
| `"z_on": 0.3` in a stance | how far into the stance its `z` begins to count (0.5 without it) |
| the same with `"heel": "foot_n"` | going back he shoves it home before that heel, a step at a time (the Thornguard's stone) |
| `dyn: {"flame1": {"g": 1.0, "max": 180, "i": 0.35, "f": 6.0, "free": true}}` | a flame on a candle: a bone of its own (`flames()` in `tools/anim/cut_pieces.py`) that burns upward however its bearer leans; a clip blows it out with `hide` |
| `z` in a stance or a small act, `let_go` in a small act | as in a blow. An arm that goes up goes up behind the head |

**Flicking** (`tests/motion_jitter.gd`, 60 fps, every clip of every rig). Three causes, all in `MotionPlayer`: the floor argued with a swing each frame (now
`_floor_need` asks once, holds, lets go slowly, through a critically damped follow; what a hand holds may pass 30 px into the floor); an elbow folded past
180 degrees jumped to the other limit (now followed across it); a planted foot or a second hand jumped when its target did (`_settle_joints`, the feet's `lag`).
Counted the same way before and after over all 326 fight rigs (2026-12-30): snaps of 20 degrees or more 47 to 12, of 35 or more 24 to 2, of 12 or more 99 to 74; all
findings together 494 to 441; jumps 564 to 342. So the worst is gone but **it is not finished**: most of what is left is small and in old foe clips, chiefly `sweep`, `strike`
and `hit_heavy` (stilt_fowler, frozen_halberdier, highwayman, gas_burner, star_lighter first). A set is done when its own rig has none of 12 degrees or more.

**Where a blow lands** (`scripts/blow_fx.gd`, `blow_trail.gd`, `spell_fx.gd`; shaders `ink_blow`, `ink_trail`). The stroke is drawn along the
weapon's real path; the mark opens the way the weapon went; blood only when it wounds, sparks when it is blocked; both figures hang for 0.05 to 0.1 s; the struck one
recoils in that moment. Each calling has its own guard, power and mark (`BlowFx.STYLE`). No starbursts, no plain rings, no clean shapes: those were tried and looked like a comic.

**After Cole saw the first film (2026-12-30).** His words: "don't make people move like fluid, liquidy noodles [...] flair to their movement, but [not] flopping around aimlessly"; "every
person is a different weight and they move according to that weight"; "the head of the mace is what is hitting an enemy, the duelist is stabbing things [...] same logic goes for
enemies too"; the Thrall's "other hand isn't connected" to his pole. So:

| Rule | Where |
|---|---|
| **Poses are reached and held.** An idle is two to four ways of standing with a decisive change between them (`revamp.stand()`), not a drift. "flow" is for a tail or a wave, never for a man. The head takes back what the chest turns, so the eyes stay on the foe. Chest at most 3 degrees in an idle, about 14 in a blow. | `tools/anim/revamp.py` |
| **Bodies are not rubber.** `sq` is played at a quarter of what a clip asks (`SQUASH`); `sway` moves only what is loose on a man, not his own limbs; breath no longer runs up him late. | `motion_player.gd`, `motion_life.gd` |
| **Everyone has a weight** (`mass`; the Duelist 0.85, the Bulwark 1.9, the Barnacle Knight 2.8), in the set or from `data/motions/mass.json` (`tools/anim/mass.py`). It sets how fast unhanded clips run, how a run starts and stops, whether steps shake the floor, how far a blow throws whoever is hit. A heavy blow uses the "in" ease: it is fastest when it lands. | `_weigh`, `_dash`, `play_hit(heavy, by)` |
| **What strikes touches what is struck.** Before a blow the target's outline is read (`BoneRig.profile`) and the run, the shoulder and the knees are set so that the striking point lands on it (`meet`). Say what strikes with `"strike": {"bone", "at"}`, how high with `"aim"` (0 crown, 1 feet), how deep with `"depth"`. Clips written before runs existed go to their target too, unless the figure is rooted or the clip says `"stand": true`. | `meet`, `strike_of`, `_land_true` |
| **A blade that goes in is not drawn inside.** | `UiUnit._blade_in`, `BoneRig.sunk` |
| **Two hands on it means two hands.** The carrying arm gives way and the hand slides so both stay on the haft; worked out for each clip beforehand and smoothed. **Run `tests/bake_holds.gd` after changing a clip, a pivot or a grip of a two-handed figure.** | `bake_holds`, `data/motions/holds.json` |
| **Who moves how** is written down: a temper for every figure, and the rules, in `docs/MOVEMENT_RULES.md`. Steps are as long as the legs are, and the foot stays where it was put. | `tools/anim/character.py`, `_stride_out` |
| **What the Elementalist holds is alive** (`HandCourse`), and stands still in the palm. A clip feeds it with `"power": [[when, how much], ...]`. It is anchored on the `sign` bone's pivot, so a rebuilt figure needs that bone and may leave the picture out. | `scripts/hand_course.gd` |

`tests/motion_touch.gd` counts blows that miss, hands that leave what they hold and hands drawn on something no grip keeps them on.
Over all 326 fight rigs on 2026-12-30: 15 of 1,632 blows miss (8 rigs: bath_leech, charred_destrier, gin_ox, boiled_brute, tithe_reeve, stilt_fowler, lamprey, fallen_angel); a second hand
strays more than 12 px in 28 clips of 14 rigs (eel_catcher, hypocaust_stoker, star_lighter, turf_wife worst); 18 rigs have a hand drawn on something no grip holds. Fix these as each set is redone.

**Nothing bends the air.** A lens over a heavy blow was tried and taken out: it bent the fighters and their shields with the room, and that alone made them look like rubber. Weight is shown by the
gathering, a clean frame or two of contact, the body giving, dust and a short shake; blood comes a moment after contact, sized by the wound (`BlowFx.land`), and goes with the body it is on.
"heave" is the ease of a heavy fall: slow first, fastest as it lands; the hips and back get a key of their own before the arm. `"through": true` is a run past the whole line, each cut as he reaches them.
void can do some bending and warping (Cole, 2027-01-01)

**Before a set is done:** `python3 tools/anim/lint.py`, `tests/motion_touch.gd`, `motion_jitter.gd` on the rig, `tests/motion_sheet.gd` (nine moments of each clip with the stroke) looked over
for elbows, knees, blades through faces and feet, then a filmed fight (`tests/revamp_film.gd`), then a reviewer who did not make it.

## Waiting, for everyone (2026-12-31)

**The Abbey's people** (`tools/anim/abbey_motions.py` -> `data/motions/abbey_<name>.json`; `abbey.json` says who is drawn looking left). `LiveKeeper` and `YardLife` play them with a `MotionPlayer`, as the fighters are played.
Each has an idle of its trade, two or three small acts, and the keepers a stance `"guest"` for when the player points at them. Who walks the yard has a `"walk"` (a loop of two steps: the near foot passes at 0, is in front at 0.25) and a
`"round"` (he bows under his load; the picture is turned at the bottom of it).

**Every enemy without a life of its own** (`tools/anim/foe_waits.py` -> `data/motions/waits.json`, one line a figure). `Motion.waits_for(key)` is laid over any set that has no `"life"`: idle, one to three small acts, breath. A figure that gets a set
of its own (`revamp_foes.py`) loses its line there. All 290 were looked at whole before their line was written; the comment at the end of a line says who it is.

**What is coming can be read off all of them.** `MotionPlayer.ready_for(clip)` makes a stance out of the top of the swing a foe means to take (0.44 of it, held, let ease to 0.36), used when its set names no stances.

| Key or tool | What it does |
|---|---|
| `"hands": {"n": "room" or a bone or {"on", "elbow", "one", "swing"}}`, `"h": {"n": [dx, dy]}` in a clip's key | the hand stays where it is drawn, in the room (a table) or on a bone (a sack, a book), moved by `h`; the arm is worked out to it |
| `"knees": true` | both knees bend forward (the folk of the yard) |
| `"gait": {"step", "lift"}` with `walk_way(far, q)` | walking of one's own accord, along a way of so many rig px |
| `"spinning": {bone: degrees a second}` | what goes round by itself, never set back by a clip (the ring behind the Vessel's head) |
| `"bites": u` in a blow | the edge stops in the target and stays until u: no cut mark, a little blood at first and the rest when it is pulled out; the target is held down until then (`play_pinned`), then reels |
| `edge`: `"from"`, `"ink"` | where the stroke in the air begins on the weapon and how strong it is. Weapons longer than 200 rig px only ever draw their last 130 px |
| eases `"flick"`, `"settle"` | "snap" and "out" for someone at rest: a frame or two to get going. The generators for waiting put them in by themselves |
| `pel` on a beast without a pelvis | leans its weight to the fore or the hind feet, while it waits |
| group `"wing"` | wings spread to both sides rise together (`_wing_side`) |
| `_no_faster` | no joint turns faster than 2200 degrees a second, whatever a clip asks |

**Looking, cheapest first.** `tools/anim/pose.py out.png <rig> <set> <clips>`: a sheet in a second, without the engine (no groups, grips, breath or physics). `tests/waits_sheet.gd`: many figures on one picture from the engine, four places of the idle and
each small act, 100 figures in 40 s; `READY=1` shows how each stands before a strike, a heavy blow and a guard. Then `close_film.gd`, then `film.sh fight` or `film.sh abbey`. `fk.touch()` works out an arm so that the end of what it holds lies on a point of another bone.

## Blows of their own (2026-12-31, second half)

**Who.** All 45 rulers (`tools/anim/revamp_rulers.py`, `Ruler`), the common foes (`tools/anim/revamp_common.py`, `Foe`; the steady ones in `revamp_steady.py`, the stately in `revamp_stately.py`, the rooted in `revamp_rooted.py`, the flying in `revamp_flying.py`), the heroes (`revamp_more.py`). `python3 tools/anim/revamp_common.py <foe> ...` writes the sets; without a name, all. Each move of a figure is a clip of its own, tied to the move's name by `intents` in its set.

| Word | What it does |
|---|---|
| `s.to(pose, side, (x, y), prop, way)` | puts that hand at a place of the picture as drawn, the prop pointing `way`: 0 toward the heroes, 90 down, -90 up, 180 back. `turned=("pick",)` in `Ruler` when the head is nearer the hand than the butt |
| `cue("send", ..., what=...)` | something crosses the room: fire, water, venom, frost, lightning, void, hurl, gust (`of` steam cold fume smoke dust void spores), along (the floor: dust fire ice water), tether (`of` chain rope root cane weed tongue cable thread linen gut; `brings=True`: it comes back with something) |
| `back=(from, to, "n")` | that arm is drawn behind the head while it is raised |
| `over=[from, to]` | the figure is drawn in front of the heroes for that while |
| `covers=True` | it means to cover its face: `cover.py` does not ask |
| `top` | from when the wind-up is held (readiness) |
| `locked: ["head"]` in a set | that part never turns by itself, whatever asks |
| `tether: {"chain": {"to": "floor"}}` | the whole drawing keeps its place on the floor while its owner moves (the mastiff's block) |
| `stride`, `step` in a clip | how long and how high it steps when it runs up |
| slot `"pay"` of a hero | a card that costs her own blood; without one, `self` |
| `"rim": y`, `"behind": True` on a cue | drawn only above that line of the figure; drawn behind the whole figure |
| `cue("pour", t, lip, size=, way=)`, `send("molten", ..., of="bronze"/"wine")`, `send("flood", ...)`, `cue("grasp", ..., size=)` | `scripts/molten_fx.gd`: runs over a lip as long as it is tipped; one gout through the air; low along the floor under the whole line; five fingers of water close round them |
| `tether` of `linen` | a wet cloth: gathered in the fist, folds, a torn end |
| `free=True` in a clip | the legs go as the keys say; without it they are held where they are drawn |
| `hide=[[from, to, [layer]]]` | a painted piece is away for that while (the stream of the Crucible while the pot swings) |
| `short=0.5`, `lift` in a clip | shorter and more steps when it runs up; the whole figure carried that much higher |
| `"lie": 0.97` on a flame | the flame blown flat toward the heroes |
| `into=[x, y]` on `pour`; `cue("cup")`, `cue("seam", to=, w=)`, `cue("streaks", long=, n=)` | where the pour ends (in the figure's picture); metal standing in a cup; a glowing crack; runs of metal down a side |
| `"on": "root"` on a cue | the figure's own middle on the floor |
| `tether: {"cable_f": {"to": "root", "end": [x, y]}}`, `loose=[from, to]` in a clip | that end stays at a place of the picture that never moves, the rest turns with the hand and slides through it; loose: torn off for that while |
| `gait: {"glide": 1}` | what is its own in how it goes: here no steps are seen |
| `stays=True` in a set | the layers on no bone (a plank, rubble, a mound) lie on the floor for good: the figure may leap off them (`off`) and they stay |
| `send("fire", ..., black=True)` | the heretics' fire: black with a violet edge, no embers |
| `burrows=[bones]` in a set, `burrow_at=-26` | of these nothing is drawn below the floor; or below a line so many px under it (less than nothing: over it, where a heap in front ends higher) |
| `off=[x, y]` on a planted beast | it steps there (with `pel` alone it only leans); `feet={"leg_fn_1": [[t0, t1, x, y]]}` lifts a hoof |
| `strands: {"<layer>": {"line", "a", "b", "more", "wide"}}` in a set | a rope, chain or rein hung between two points that both move, each link or length of its own drawing set whole along the line (`scripts/strand.gd`; `line` from `tools/anim/strand.py`) |
| `tether: {"nose_chain": {"to": "heap", "end": [x, y]}}` | pulled out of a heap that stays where it is |
| `lands="black"`, `"steam"`, `"none"` in a clip | what stands on them at the hit looks like what was thrown. `calm()` sets it for the rulers; main.gd `_lands` |
| `stiff_legs=[...]` in a set | forelegs that hang before the breast (a beast on its hind legs): neither planted nor swung in the run; the keys say where they are |
| `lift=["leg_fn_1"]` in a clip | this leg is keyed by the clip while the others stay planted. Without it a foot drawn in the air is held in the air |
| `hide=[[a, b, ["@thigh_n"]]]` | `@bone`: every piece of that bone |
| `send("clang", ...)`, `cue("clang", size=, of="dust"/"water")` | the stroke of a bell, seen: a front that shakes the dust out of air and floor (`scripts/clang_fx.gd`) |
| `send("breaker", ...)`, `send("deluge", ...)` | a wave that runs and breaks over them; water that comes down on each (`scripts/breaker_fx.gd`) |
| `send("fissure", ...)` | the floor opens toward them (`scripts/fissure_fx.gd`) |
| `send("jet", ...)` | flame under pressure from one point; `black=True` |
| `pour` with `stands="start"`, `"end"`, `"both"`; `cue("beads", n=)` | the made stream in place of a painted one that is hidden or comes back; single drops |
| `feet_up(key)` in `tools/anim/feet_up.py` | for a leg of one piece: which way, and how far, it turns to lift its foot so many px |
| `as_one(s.d)` | a beast whose legs show their edges: legs and back nearly as drawn, and it leaps whole |

**Asking before filming.** `tools/anim/apart.py <foe> ...`: IDLE (what it holds is the way it waits), ALIKE (two moves of one figure are one pose). `godot --headless --script res://tests/shaders_check.gd`: every shader compiles. `tools/anim/cover.py <figure> ...`: FACE (own arm or prop over the face, how much, how long, from when), GAP (a joint open, where), AIR (nothing crosses the room). `godot --headless --script tests/blow_check.gd -- <foe> ...`: what goes under the floor in each clip, by the game's own player
(12 px for a body, 34 for what a hand holds). `tests/anim_check.gd` for the rest.

**Filming.** `CELL=900 tools/anim/film/film.sh close <name> 5 300 foe=clip,clip ...`: five foes, each on its own list, a minute; it draws no effects. `film.sh foes <name> <foe,foe> nave "<part of a move's name>"`: in the game, with effects; a ruler about six minutes, one move of it one minute.
