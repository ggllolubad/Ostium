# rooms3: shared shapes for fire, brick, iron and vaults (foot of art/party/scenes/room3/things.h)
Look at them at work: crypt_stair (vault, ribs, bone shelves), crypt_vault (diaphragm arches, joists), foundry_floor (hearths, hammers, trusses),
foundry_mould (shaft furnace, runner), foundry_boss (great hearth, dome), foundry_roof (slates, bellows, timber spire), baths_furnace (stacks, low arches).
- Masonry: `brick(u, v, wear, seed)` -> Rel{out, edge, h, h2}; colour with `brickSurf(s, r, dark, light, burnt)`. Same use as ashlar: `d -= r.out`.
- Iron: `plates(u, v, W, H, seed)` riveted lapped plates; `blackIron(s, rust)`, `bronzeHot(s, verdigris)`.
- Hanging: `chain(p, a, b, halflink, wire, sag)`, `rope(p, a, b, r, sag)`, `lantern(p, part)`, `candle(p, h, r, seed, part)` + `waxSurf`.
- Fire: `tongue(p, h, r, seed)` one flame; `fire(p, halfwidth, halfdepth, h, n, seed, heat)` a whole fire; `flameSurf(s, up)` with up = 0 foot .. 1 tip.
  `coals(x, z, size, seed, glow)` height of a bed of coals, `coalSurf(s, glow, hot)`. `moltenSurf(s, q, heat)` running metal under a broken skin.
  A furnace mouth reads deep when: the back wall glows by itself (s.em, darker upward), one fire stands inside and a second, lower one leans out over the lip.
  A fire needs a Lamp just in front of it (shadows 1) and a second weak one inside (shadows 0, short reach).
- Things: `boneEnds(u, v, seed)` stacked long bones, `coffin`, `anvil`, `bell(p, h)`, `slates(u, v, course, width, wear, seed)`.
- Look options in ink.py (fx.py): `emline: .2` no black pen on flames; `bloom: [.25..0.4, 80]` glow in the air (.4 is the most; more washes out what stands before the fire);
  `streaks: [...]` rain and sparks that stand at real depths (see the head of fx.py).
- Lamp colour: 1,.70,.38 for fire and 1,.80,.54 for candles. More orange than that turns every stone orange.
- FARZ is measured along the ray: a sky plane at Z 38 needs FARZ about 72, or the corners of the picture go black.
- Undersides of arches: use only a third of the voussoir relief there, or grazing light draws zebra stripes.
- Two materials in one floor (dust on flags): one id, take the higher, and decide the colour in surf. Two ids draw a pen line round every patch.
- voussoir(a, ...) wants METRES along the arch: give angle x radius, and n = stones per metre. With a bare angle on a big arch the joints become wide dark bands.
- Own shape files, each made for one world, free for any: barrow_things.h (dead trees `tree`/`treeD`, roots, dead, slabs), hive_things.h (paper, cells, silk, cocoons, `strike` + `burned` lightning burns), mire_things.h (reeds, `pile` oak posts, thatch, daub, moss, peat, shelf fungus, toads, `fenSky`), sky_things.h (`kneel` colossus, `giltSurf` leaf over black, flutes, `billow` cloud, `voidEye`, `stormSky`, balusters), garden_things.h (`leaves` relief + `leafSurf`, yew, roses, giant caps, brackets, puffballs, fern-like fronds, eyes, bark, `paleSky`).
- A flat, even ring pattern reads as a shell or a coil. Break ribs (missing pieces, uneven spacing, leaning) and put lobes and holes between them.
- Water falling: thin sheets with gaps over ledges and a dark wet stain behind. One solid column reads as a ghost.
- rooms2, finals checked at 1:1 (04:25): crypt_stair, crypt_vault, foundry_mould clean and very good. Nothing back.
- rooms2, finals checked at 1:1 (04:50): foundry_boss, baths_furnace clean and strong.
  BACK (worst first): `baths_pool`: the painted figures on the red walls are pin men (a round head, a bean for a body, one leg). Give them robes, a stance and a fold or two, or let the plaster have lost them down to the hems.
  `baths_cistern`: the outer corners of the wall piers (units about x 340-360, 1075-1100, 1165-1175, y 170-330) break into a comb of loose stone chips. The stone's relief jumps where the corner turns: fade the relief to 0 within 5 cm of an outer corner.
  `foundry_roof`, small: the same chips at the ends of the parapet's merlons (about x 385, 490, 1100, y 250-265).
- rooms2: baths_boss clean at 1:1 (04:55).
