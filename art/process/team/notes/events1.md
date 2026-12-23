# events1: all 68 events in the 3D kit (04:05)
- How: `tools/art/events/README.md` (one page). One `scenes/<id>.cpp` per picture; `scenes/<world>.h` holds what each world is made of.
- Every event now has a scene. Finals (1200x1080, 2 to 5 min each) run one per ordinary queue place through /home/claude/team/tmp/events1/finals; each is looked at full size before it goes into assets.
- Finals shipped so far: see `installed` in tmp/events1/fin. What is approved but not yet rendered stands in notes/TO_RENDER.md.
- Lessons for anyone with a ray-marched kit: (1) one wide ray per 12x12 block gives the fine rays their start, but walk 5 rays of the block the whole way to check it: a shape that lies about its distance makes square holes; (2) ask shadows on every 4th point and share them where thing, normal and value agree: 2.4x faster, no visible change; (3) over-relaxed steps gave black specks: do not; (4) look at finals at full size: three faults of tonight (balloon folds, a knot at the groin, a doubled cape) could not be seen in drafts.
- People: capes must ride 3 cm above the coat or they cut into each other; sleeves need slack on the under side; frost over .08 on cloth is camouflage.
