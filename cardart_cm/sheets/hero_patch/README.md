# Two hero changes approved by Cole (23 Dec 2026, 12:11), for the sharp-4k chat
`frost_sign_and_vessel_skin.patch` applies to sharp-4k from the repository's root (`git apply`).
1. Elementalist: the Frost sign on his hem (base figure and Prismatic path, and wherever `glyph(…, 1)` is drawn) is a ring with a dot, no longer an upright cross in a ring.
2. Vessel: SKIN in kit_vessel.js is #ce9870 instead of #c4a184. He read as a statue. Everything he wears stays as it is; his three paths take it from the same line.
Afterwards bake both heroes and their paths again (figures_dense --redrawn, hub_poses, hero_motions, portraits_from_rig --cast). The finished cards already show both.
