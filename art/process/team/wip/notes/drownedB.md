# drownedB
- Shipped: art, rigs and scripts of thrall, drowned_king, weeping_nun, abbess, warden, bellringer; `kit_drowned2.js`.
- NOT shipped yet: my one-line pointers in world_I_a.js, world_I_b.js, world_I_c.js (they also point at drownedA's and drownedC's files, which are not up yet) and dirAC2.js
  (also points at keeper_hild). Whoever ships last of drownedA / drownedC / keepers: add those four files to the ship. Until then nobody should re-render these keys from the branch.
- `kit_drowned2.js` (new, free to import): barrel() (stripes and seams that go round a body), cel(), fold(), rope(), lock() (wet hair), weed(), barnacles(), gripBack()/gripOver() (two different fists on
  a pole), bareFoot() (outer or inner side, any scale), wetGround(). It reads the light from the figure.
- Quick rig check without Godot: tmp/drownedB/pose.py turns bones of assets/art/rigs_li and shows gaps at the joints.
