// The abbey keepers out in the yard (Cole, 2026-12-05: the abbey rebuild; each keeper stands outside beside their own
// door, doing something). Same people as worlds/keepers.js, redrawn for the night yard: lit warm from their own doorway
// on the side they face, cool moonlight rimming the other side, breath in the cold. Facing right, toward their door.
// Human tier canvas 600 x 820, ground line 790. Render with render_rig.js worlds/keepers_yard <key>.
'use strict';
const KK = require('./kit_keepers');
const { K, E, B, INK, P, KB, T, HB, SC, SKN, elb, split, side, ropeBelt, keyRing, badgeOn, restHand, tableHand, penHand, hoseLegs, bootRig, waistSplit, folds, hemWear, patch, rubric } = KK;
const { chain, ring } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, Fig } = E;
const W = K.TIERS.human[0], H_ = K.TIERS.human[1];
// the yard's light: warm key from the door they face, cold blue shadow, a moonlit rim on the far side
const YB = (seed, o = {}) => KB(seed, Object.assign({ light: [0.6, -0.8], keyTint: '#ffcf90', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 700 }, o));
const breath = (f, p, dir = [1, -0.15]) => { // a slow cloud of breath in the cold, soft-edged
  for (const [k, rx, ry, op] of [[0.4, 6, 4, 0.42], [1.2, 10, 6, 0.3], [2.3, 14, 8.5, 0.18], [3.6, 18, 10, 0.09]]) KK.glow(f, add(p, mul(dir, k * 9)), rx, ry, '#e6eef4', op);
};

// The Hosteller, Lucan, Aldric, the Abbot and the seated folk are drawn in keeper_hosteller.js, keeper_lucan.js, keeper_aldric.js,
// keeper_abbot.js and keeper_seated.js (2026-12-23), each with its yard and room light in its own build().
module.exports = {
  heroes: [
    { key: 'fenn', name: 'Brother Fenn, the Almoner (yard)', tier: 'human', w: W, h: H_, build: () => require('./keeper_fenn').yard() },
    { key: 'hild', name: 'Mother Hild, the Smith (yard)', tier: 'human', w: W, h: H_, build: () => require('./keeper_hild').draw(false) },
    { key: 'hild_room', name: 'Mother Hild in her smithy', tier: 'human', w: W, h: H_, build: () => require('./keeper_hild').draw(true), flip: true },
    { key: 'godric', name: 'Godric, the Cellarer (yard)', tier: 'human', w: W, h: H_, build: () => require('./keeper_godric').draw(false) },
    { key: 'godric_room', name: 'Godric in his cellar', tier: 'human', w: W, h: H_, build: () => require('./keeper_godric').draw(true), flip: true },
    { key: 'wenna', name: 'Sister Wenna, the Infirmarer (yard)', tier: 'human', w: W, h: H_, build: () => require('./keeper_wenna').draw(false) },
    { key: 'wenna_room', name: 'Sister Wenna in her ward', tier: 'human', w: W, h: H_, build: () => require('./keeper_wenna').draw(true) },
    { key: 'wenna_table', name: 'Sister Wenna, her hands on the treatment table', tier: 'human', w: W, h: H_, build: () => require('./keeper_wenna').draw('table') },
    { key: 'fenn_table', name: 'Brother Fenn behind his own table', tier: 'human', w: W, h: H_, build: () => require('./keeper_fenn').atTable(), flip: true },
    { key: 'hosteller', name: 'The Hosteller (yard)', tier: 'human', w: W, h: H_, build: () => require('./keeper_hosteller').build('yard') },
    { key: 'hosteller_room', name: 'The Hosteller in his hall', tier: 'human', w: W, h: H_, build: () => require('./keeper_hosteller').build('room'), flip: true },
    ...[0, 1, 2, 3, 4, 5].map(v => ({ key: 'traveller' + v, name: v > 3 ? 'A brother at his carrel' : 'A traveller at the guesthouse table', tier: 'human', w: W, h: H_, build: () => require('./keeper_seated').build(v) })),
    { key: 'lucan', name: 'Brother Lucan, the Armarius (yard)', tier: 'human', w: W, h: H_, build: () => require('./keeper_lucan').build('yard') },
    { key: 'lucan_room', name: 'Brother Lucan in the scriptorium', tier: 'human', w: W, h: H_, build: () => require('./keeper_lucan').build('room') },
    { key: 'ide', name: 'Sister Ide, the Sacristan (yard)', tier: 'human', w: W, h: H_, build: () => require('./keeper_ide').draw(false) },
    { key: 'ide_room', name: 'Sister Ide in the sacristy', tier: 'human', w: W, h: H_, build: () => require('./keeper_ide').draw(true) },
    { key: 'aldric', name: 'Prior Aldric (yard)', tier: 'human', w: W, h: H_, build: () => require('./keeper_aldric').build('yard') },
    { key: 'aldric_room', name: 'Prior Aldric in the chapter house', tier: 'human', w: W, h: H_, build: () => require('./keeper_aldric').build('room') },
    { key: 'abbot_room', name: 'The Abbot at his vigil in the church', tier: 'human', w: W, h: H_, build: () => require('./keeper_abbot').build() },
    { key: 'fenn_counter', name: 'Brother Fenn at his counter (the Almonry inside)', tier: 'human', w: W, h: H_, build: () => require('./keeper_fenn').counter(), flip: true },
  ],
};
