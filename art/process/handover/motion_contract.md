# What the motions need from a rebuilt figure (2026-12-30)
For the 3D pass (`art-3d`). Fights move a flat rig of cut parts, and the second-generation motions (branch `motion-revamp`, docs/ANIMATION.md) swing it much further than the old ones. A figure that keeps to this plays them at once.

1. **Same bone names and parents** as today's `data/rigs_li/<key>.json`. New loose parts may be added. Layer names and numbers are free: motions name bones (`"@hand_f"`).
2. **Same resting pose, same side-on angle**, or nearly. Pivots may move with better proportions: run `tools/anim/hero_motions.py` (foes: `revamp_foes.py`) and the poses given as directions are worked out again. Then `lint.py`, `tests/motion_jitter.gd`, `tests/motion_sheet.gd`, and look.
3. **Finish what a big swing uncovers:** round the shoulder and elbow caps right round; the chest and flank under both arms; the armpit; the inside of the upper arm; the neck under the chin and the nape; the hip under a skirt; the back and the lower edge of the Bulwark's door; both sides of a grip.
4. **Shadows:** nothing painted that another part throws (an arm's shadow on the chest stays on the chest when the arm has gone). A part may carry its own form shading; the room's light does the rest.
5. **How far each joint goes:** `python3 tools/anim/ranges.py bulwark duelist ...`. The widest today: Bulwark mace arm -162 to 170 at the shoulder, -61 to 124 at the elbow; Duelist dagger arm -107 to 178, sword arm -76 to 108; Elementalist near arm -93 to 116. Torsos turn about 20 each way, 32 in a death.
6. **One arm worth a second drawing:** where a swing turns the arm past about 120 degrees, a second render of forearm and hand from behind, swapped in at the top of the swing, would look better than the turned one. The rig can do it (`hide` and an extra layer); not needed to begin with.

## Added after Cole's notes of 2026-12-30
- The `sign` bone of the Elementalist and his paths: keep it, as a child of `hand_n`, its pivot over the open palm. The course itself is drawn by the game now (`scripts/hand_course.gd`); its picture is no longer shown, but keep one for menus and the album.
- `hand_n` of the Elementalist must stay above everything else in the z order, by itself: the living course is drawn between it and the rest.
- After a two-handed figure's pivots change, run `tests/bake_holds.gd -- <rig>`; after any figure changes, `python3 tools/anim/mass.py`.
- `strike` points in a set are rig px on the drawn thing (the Bulwark's door edge, the Knight's shield face, the Thrall's palm): move them with the art.
