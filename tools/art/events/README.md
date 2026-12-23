# Drawing an event picture (kit2, 2026-12-23)
An event is **built in real space, in metres, then seen by a camera, then inked**. Nothing is placed "where it looks right": people have bones,
things stand on things, one light casts every shadow. The old way (plate.js, props.js, figure.js, plates/) is kept only until its last picture is redrawn.

    scenes/<event id>.cpp      one picture. Its header says what the moment is
    kit2/kit.h                 numbers, noise, shapes, at() / add(), camera, lights, thick air
    kit2/stuff.h               materials (WOOD STONE IRON CLOTH SKIN BONE ICE WATER ...) and what happens to them: bloodOn grime soak frostOn mossOn charOnS barnacleOn
    kit2/people.h              people: poses, faces, hands, hair, clothes, shrouds
    kit2/build.h, more.h       boards, ropes, chains, casks, wheels, walls, flags, rubble, candles, icicles | skulls, whole skeletons, lanterns, books, swords, coins, weed, frost needles, drawn words
    kit2/ev <scene> <scale> [x0 y0 x1 y1]    build, march, ink. Scale 1 = 600x540 (as players see it). Draft at .6, look closely at 2 with a crop
    kit2/final <scene>...      the game's file (1200x1080: 4K exact) into assets/art/events. Draw finals on GitHub: ship, then `/home/claude/team/render 'event a b c'`, then art/process/render/fetch.py
    kit2/prof <scene>          which things in it eat the time
    scenes/<world>.h           what a world is made of: its stone, its sky, its trees. Read it before drawing there

## Compose first (write it in the header)
1. Read title, text, options and "after" lines in data/run.json. Pick **one moment**, the second something turns: she reaches the lattice, he looks up.
2. We are in the picture, close: kneeling at the grille, leaning over the desk. Eye 1 to 2 m from the subject, fov 40-50. The subject fills half the frame, **off centre**, one thing nearer than it, something behind it going dark.
3. The thing the text names is large and lit. Every beat of the text can be found. Add one thing the text does not say but explains it (the bone he hides).
4. One light with a reason (a candle in the frame, a hole in the roof) and one weak cold one from the other side. Warm against cold. The brightest spot is the subject's face or hand.
5. Traps: a whole ring or oval with a dark middle reads as an eye (crop it by the frame); hard ruled horizon (put fog, `airz`, between); a floor with nothing on it.

## Build
- `at(pos, turn(yaw, pitch, roll), [&]{ ... })` makes a space of its own; everything inside is placed in it. `add(centre, radius, material, [=](v3 p){ return distance; })` makes a shape. **The ball must hold all of it**, or it is cut off.
- Return value: `.paint = [](Sf &s){ ... }` changes the surface (s.p world, s.q own space, s.al colour, s.ln pen line 0..1, s.wet, s.gl). `.k` is step care: .8 plain, .5 for thin cloth or strong folds. Holes, specks or a dotted edge mean `.k` is too high.
- `one([&]{ ... })`: pieces that are one thing, no ink where they meet.
- Turns: yaw + takes +X away from us; pitch + tips the top away; roll + lifts +X.

- `o.pen` 0..1 is the strength of a thing's outline (0 none: flakes, sparks, down; -1 none and a glow: lightning). `o.hat` 0..1 is the pen hatching in its shade, -1 what its material takes. Both can be set in paint (`s.pen`, `s.hat`): fade them where the light gives out.
- Thin things: `ribbon(points, w0, w1, side, mat, t)` for tape, silk, straps; `blade(a, b, c, r, mat)` for grass and tufts; `glove(wrist, R, i, mat, shape, s, L, flat, paint)` for an empty glove; `icicles(a, b, ...)` hang from a lip, so a..b must lie on the edge itself.
- Folds: `crease(v, seed, n)` round a hem, `drag_(v3)` across a sleeve or cuff. Never `|sin|` of the length: it is a ribbed hose.

## People
`person(pos, face, [&]{ Pose q = sit(.45f); ...; Person P = solve(q); head(P, F, skin); ... })`: face 0 looks at us, 90 to screen right. Own space: +X its **right**, +Y up, +Z ahead. [0] right, [1] left.
- Start from stand, sit, kneel, slump, `laid()` (lying) and change joints. `own(worldPoint)` turns a scene point into the person's space: `q.hand[0] = own({x,y,z})` puts a hand exactly on a thing. `headAt(q, point)` moves the trunk so the head is there. `elb`, `kne`: which way the joint points. `fing`, `back`: fingers and back of the hand. A wrist is 9 cm from the middle of the grip.
- A hand with no arm needs no elbow (left at zero it draws none). `Face.fem` 0..1 makes it a woman's face. Under a tight hood leave the hair out: it comes through.
- Face: `open` eyes, `mouth`, `brow` (+ angry, - pleading), `age`, `gaunt`, `gaze`, `stubble`. A face earns the picture: tilt it, light it from one side, give it somewhere to look.
- Dress from the skin out: head, neck, (bareTrunk with `starved`), hair, beard, `coat` (Coat.hem 0 hips .5 knees 1 ankles, .belt), belt, sleeve, trouser, boot or bareFoot, hood, cloak, hat. `shroud` + `bindCords` for the dead; `bones(P, ...)` for skeletons. Any of it can be carved: pass a WOOD or STONE material.
- Eat holes in cloth by wrapping its `.f` (see bone_scribe.cpp, starving_survivor.cpp).

## Look
`look("\"near\":1.9,...")` sets the ink: `near` = distance (m) of the subject, where lines have full weight; `amb`/`ambk` colour and strength of the dark; `air`, `airz` [from, to], `airk` = what distance fades to; `sun`, `fill`, `fillk`, `sheen`, `vig`, `expose`.
Look at every draft: at 600x540, then faces, hands and joins at scale 2 with a crop. Ask of each thing: what is it, what holds it, could it be something else? Two to four passes. Models: figurehead, bone_scribe, abbess_ghost.
Drafts at .45 take 10 to 40 s. Keep bounding balls tight and put noise behind an early return (`if (d > .06f) return d;`). A shape must never claim more room than there is
(a step in its value, a missing side): square blocks or specks in the picture mean one does.

## What went wrong most often
- A **lit lantern** throws its own bars over everything: set `shad = false` on its parts and put the lamp a hand's breadth from it.
- `frostOn` is grain now and may lie on clothes up to about .4; anything of your own at the scale of a hand (5 to 13 a metre) makes camouflage. Skin: tint it blue instead.
- `board`: `up` is the way its broad side lies. A slat lying flat along X needs `{0, 0, 1}`.
- The sky is a ball 54 m across and rays stop at 60: a far ship stands at 35 to 45 m, scaled down. `seaAt` bends the water up to the horizon.
- A head turned more than 60 degrees from the camera shows a hood. Check which side is lit before you turn it.
- An arm that comes straight from the eye is a black ball: bring it in from the side.
- Look at the full-size file, not only the draft: knots at the wrong place, balloon folds and doubled cloth show only there.

## What the kit itself had wrong (put right 2026-12-23; do not bring it back)
- **Never add a margin to the distance of a bounding ball or box** (`ask`): rays step past thin things, and roots, chains and quills come out in shreds.
- **A shadow ray asks once at its very end, and works out the nearest pass from the true length of its stride** (`shade`). Without that a lamp near anything draws wood-grain rings over snow, walls and faces.
- Lit air is worked out at half size: bring it up by depth (`lift_air`), or every pole in a glow gets a black fringe.
- A frame of three directions must be square before you measure in it (the torn knees).
- Water fills to its bounding ball unless it is told how deep the bowl is.
- `s.em` of exactly .001 marks a sky, which nothing lights; more than that lifts the shading and only from .25 takes its place.
- A slot narrower than a ray is a dotted line: give joints a bottom.
- JSON in `look()` wants 0.7, not .7.
