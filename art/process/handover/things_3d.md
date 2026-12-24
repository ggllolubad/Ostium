# The things in 3D: where it stands (2026-12-23, 23:40). Everything is on sharp-4k.
Library: `tools/art/items3d/` (README.md there first). Pictures: `pics/things_*.jpg`. Reviews and the rulers' list with reasons: `things_3d_notes/` (review_things, review_rulers, spoils_rulers).

## State
- **133 loot things** (`rl_ fl_ food light medicine tools ostia cull`): all built. Third blind review: all at B+ or better but **Glass-Blower's Pipe** and **Pry-Bar Tip** (B). Pipe: bubble thin, hollow, clear, hotter at the iron, sagging like a pear (now a lollipop). Bar: dark steel, claw bent up out of the bar as on its icon, bevelled bright edges, narrow V (now a lath). Both in `relics_iron.py`.
- **35 gear and 8 runes** (`w_ a_ t_ r_`): all at B+ or better at the last grading. After it I touched only the kit's line rule, which gear does not use.
- **Rulers' 44** (`rx_<ruler>`, `rulers.py`; the Drowned King's crown is a 45th, drawn into his floor, not in this library): 12 built, 32 not begun.
  - Passed (7): riven_jarl A-, bell_below, old_heron, great_copper, stilt_hall, firstbreaker, best_families B+. Small faults the review named are mended since.
  - Made anew after the review, **not graded again** (5): burning_lung (the glowing sac), mother_of_brine (her hair), simmering_matron (piece of her tub), mire_mother (silver tooth, no hole), sleeper_under_the_hold (ribs).
  - For Cole to decide: mire_mother now shows the silver tooth in its gold collar, as the review asked; spoils' rule says the world's Tooth is never shown. If that tooth is the Tooth, leave the collar empty. The matron's neck chain ends in an empty gold cap for the same reason.
- **Pictures in the game are older than the models.** To do: `spoils_things.py` (loot; has no `rx_` yet: add `('rx_', .55)` to WIDE before `r_`) and the Smithy's places (`shoot.py`, about 5 s a thing and place). Ask of every shop table: drape only coats, never the robes, shroud or Saint's Plate.

## The missing 32: my idea for each, from their figures (`pics/things_rulers_figures_*.jpg`)
Test before drawing: covered up, would a player name this ruler? The one sign of the figure is the main thing; two small things beside it at most.
- **Pits** owner: black hat with red band, stove in; silver bead chain with the hammer-and-pick medal; his lantern. powder_mill: a wedge of the great black wheel, iron tyre, fire in its cracks; the horse's collar; tally board.
- **Barrow** barrow_king: the rust-red spiked crown, sprung open, over his rimed broken sword. rat_king: the knot of pink tails, frozen, stumps of fur, a bone. dead_cart: a quarter of the wheel, the crook with icicles, little lantern, tally plank.
- **Fleet** leviathan_ice: the lure, its glowing bulb on the broken stalk, and one long ice tooth. the_broadside: black hull planks, a red gun port with the iced muzzle in it. the_shrouds: a frozen piece of ratline net, blocks on edge (deadeyes from the front are faces), spyglass, red cap.
- **Coast** thunder_whale: a slab of mottled blue hide, three harpoons, ropes, sparks at their tips, a green glass float. last_prize: hull split in two, coins running out of it, stern lantern. wind_seller: the forked staff with its great knots, the third undone, tartan rag, gull feathers.
- **Foundry** anvil_titan: riveted gold gauntlet on the haft of the cracked hammer, its face still red. crucible: the pouring lip, brick and iron bands, fire between the bricks, a frozen tongue of metal. storm_catcher: the crossbar with copper coils, two open wrist irons, sparks.
- **Pyre** saint_unending: a piece of the gold sun disc with rays, burnt chain and padlock, black-violet flame. iron_bull: one great horn on its riveted plate, nose ring and chain. confessor: gothic gable with trefoils, violet stole with the cross, poor-box.
- **Silence** cold_star: a black shard with a burning white rim of frost hair, stones round it (no eye). unspoken_bear: white paw fur with one long claw, tooth necklace, broken spear, a clean round bite out of the hide. hearth_grandmother: the bone needle as long as an arm, thread in fur with the triangle border, bead fringe (no masks: faces).
- **Garden** antlered_mother: antler fork with ruffled pink and yellow fungus, moss, roses, crotch empty. lady_of_the_bower: a piece of the rose arch, violet and dusky, pearl string, mandolin neck. green_lion: a clipped leaf paw, wooden claws, shears, snail, blue ribbon. Leave out every eye their figures carry.
- **Spire** last_hour: both hands on the bent pivot over a shard of the dial with XII, frost hair. stilled_college: black gown sleeve, square cap, broken gavel, minute book, green lightning veins. great_refractor: cracked lens in the end of the brass barrel, from the side, icicles, green veins.
- **Sky** shattered_god: a third of the gold ring halo with one jewelled ray, gold shards, violet cracks. wheel_of_thrones: piece of the gold rim with runes, two turned spokes, dark banner (no eyes). fourfold_beast: gold wing with black-violet tips, curl of mane, broken chain.
- **Hive** hive_queen: the banded violet and green tail end with its sting, a green drop. procession: ORA NOBIS plinth piece grown over with grey paper comb, candles, bent halo rays. cicada_under_the_road: one green-veined wing across the split brown shell, milestone LXI.

## The second half of the rulers (rulers_b.py), 2026-12-24
**All 18 are built** (Pyre, Silence, Garden, Spire, Sky, Hive); grades and remarks: the table at the end of `things_3d_notes/lore_check.md`. Which idea was taken, and why (what a player who fought him names at once): 
halo with chain (Saint) and the bull's crowned head (Bull): their silhouettes; gable, grille and stole (Confessor): the booth is he; splinter of the disc with the shut lid (Star); clean-bitten paw (Bear): claws and void; needle in the beaded sleeve (Grandmother): no masks, they are faces; antler fork (Mother); arch and lute (Lady); yew paw with shears (Lion);
dial at one minute to twelve (Last Hour); the book of the vote (College); broken lens end (Refractor); halo and her empty hand (God); rim, spokes, sprung tyre (Wheel); burnt gold wing (Beast); tail and sting (Queen); ORA NOBIS and comb (Procession); split husk and wing (Cicada).
- **Makers worth using elsewhere** (in `rulers_b.py`): `dust` and `snow` (ash, earth, snow: thin broken edge, no line; the reviewer: "a clear gain: use it for all"), `crust` (snow lying on an edge), `slime`, `vflame` (black fire), `bolt` with `Cling` (burns that follow a body), `locks` and `fur` (a pelt without lines inside), `leafage`, `rose`, `shelf` (fungus in tiers), `leaf` (gold leaf cracked over black), `Top` (height of what lies there), `grad` (true outward direction of an sdf solid; guessing it from the middle buries leaves and hair).
- **Traps met:** `np` strokes laid on a gridded sheet vanish on one half (thick() pushes to one side: lift them .0017); icicles do not hang from things that lie; `ink` inside fur makes scales; a set stone in a ring, or a hole seen through, is an eye; high `shine` on split gold is cow's hide: .1 to .3; `ham=9` on a large plate gives facets, 60 to 70 is hammered.
- `sheet.py --round --sides 4` gives four sides for a quick look.

## How to build, look, shoot
- `@model('id')` functions add parts to `b`; copy a neighbour. `python3 tools/art/items3d/check.py 'rx_*'` builds without drawing: run it before queueing.
- Look, on GitHub: a line `cmd NAME python3 tools/art/items3d/sheet.py /tmp/shots/NAME [--floor|--table|--round] ids` in `art/process/render/queue.txt`, home with `python3 art/process/render/fetch.py --wait NAME`. `--floor` sets each beside its ruler. Quote globs.
- For the game: `shoot.py <table.json> --place a,b ids`. Sizes and lean of loot: `laid.py`. Same ids and json for ever: only pictures change.

## What the reviewer keeps finding
Two colours on one body with a line between them is camouflage (`b.whole = True` cures it; all rulers have it). Lines or needles in snow are hairs. Puddles need `wet()`, not `pool()`. Round dark hole with a rim, bead on a triangle, ring in a ring: eyes. Row of teeth and two legs: a creature. Flat iron facing the lamp turns to pale wood: use kind `food` in near-black. Too many equal small things and no main one. A thing on a mat is a tray.

## Traps
A flat glow or liquid that leans mirrors the lamp: `shine=0`, or let `kit._level` do it. `split` gives (f < 0, f > 0). A stain is cut out of the cloth with `split`, not laid on. `rust=0` is clean iron. Parts under y = 0 vanish: `low`, `sit`. Do not change arguments of `loaf taper bottle crumbs band` (`provisions.py` uses them). `gear.py` must define what it uses (TAU). Grade by someone else, blind; mark B+.

## Trophies in the Abbey, to be looked at closely and turned
- **Pictures round: works, tried tonight** with bell_below and riven_jarl (`pics/things_trophy_24_sides.jpg`): `sheet.py --round --px 1.2 'rx_*'` gives 24 clear pictures a thing, one size, 15 degrees apart, about 800 px wide and 1 MB a thing (45: near 50 MB, load one thing at a time). The lamp stays, the thing turns, the ink stays. Drag or stick changes the picture; 36 sides would be smoother. For a close look at 4K shoot at `--px 2.4` (about 3 to 4 times the size).
- Before it ships: a shadow for each side (`shoot` returns it, `--round` drops it), snow, ash and puddles left out on a shelf (parts of `snow`, `wet`, `grains`), and the things seen from behind once each: they were made for one side.
- **A live model:** 34 000 to 101 000 faces, 16 to 57 parts each. The stuffs and the ink are numba code, not materials: they would have to be baked to vertex colours and the outline made new in a Godot shader for both renderers. Free turning, but days of work and another look. My advice: pictures.
- The crown has no solid: it needs one (`rx_drowned_king`) to stand with the others.

## Cole, 2026-12-24, 00:11
The Mire Mother's silver tooth: "should go or be replaced, we want things to remain thematically consistent with lore". Pick another thing of hers, then hold all 45 against the lore.
