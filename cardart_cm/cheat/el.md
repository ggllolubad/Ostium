# Elementalist (batch "el") cheat sheet
- Rig: `elementalist`. The robe is a rigid skirt bone: no sitting or kneeling (it swings like a stiff sail). The near
  hand is an open palm; the far elbow hyperextends past forearm_f 72. When the torso leans, the far shoulder moves
  forward and the far fist cannot come within ~100 px of it.
- Allies: parts_el ally() (grip offset measured on the elementalist's fist: for other classes use the centre of
  hand_f's bbox); reachAlly for a mirrored left-facing hero; reachFine/holdTo are the fast solvers.
- Light on a figure: parts_el figMask / lightOn. Ink colours: INKC.
- Avoid hy.E.burst over foes, E.cling('lightning'), E.cling('water').
- Stances: look at all of CM/out/el/_full/*.png before planning; no stance more than twice.
- Passed references: CM/out/el/_full/el_brim_over.png, el_every_colour.png, el_pressure.png, el_double_flick.png.
