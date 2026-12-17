'use strict';
// Fume Hood. Chain: a yellow-green fume rolls in on the alchemist from both sides -> he has the waxed hood on: its
// hem pulled down to his brow by his far fist, his eyes under it, its mantle over his shoulders and pack -> the fume
// parts round the hood and goes by (Gain 3 Ward, and Block in the back ranks).
// Anchors: the hood is placed from the rig's own head (its dome over his crown, measured from the head's box); the
// opening for his face is cut from the rig's own eye point (hem a brow's height above the eye); the far fist is
// solved onto the hem's front corner.
// Layers: fume behind -> the alchemist -> the hem's shadow on his face -> hood and mantle (face opening cut out) ->
// far forearm and fist over the hem -> fume in front, low, and the wisps.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_fume_hood', { land: [540, 240] });
  P.inkDefs(C);
  const scale = 1.2, at = [470, 716], base = { torso: 4, head: 4, upperarm_n: 4, forearm_n: 0 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), hb = R0.bbox('head'), E = R0.eye(), k = (hb[2] - hb[0]) / 117;
  // the hood: dome top a little above his crown and a little back of the middle of his head
  const id = 'al_fume_hood', hs = 0.39 * k, ha = 10, ipH = [468, 15], cpH = [(hb[0] + hb[2]) / 2 + 12 * k, hb[1] - 16 * k], cr = Math.cos(-ha * Math.PI / 180), sr = Math.sin(-ha * Math.PI / 180), inv = q => { const d = [(q[0] - cpH[0]) / hs, (q[1] - cpH[1]) / hs]; return [ipH[0] + d[0] * cr - d[1] * sr, ipH[1] + d[0] * sr + d[1] * cr]; };
  // the face opening, from his own eye: the hem from the hood's peak back along his brow, down behind his cheek, forward under his beard
  const KK = require('../../card_kit'), notchC = KK.catmull([[150, -52], [100, -36], [46, -22], [4, -15], [-22, 0], [-30, 36], [-26, 76], [-6, 112], [36, 136], [90, 150], [170, 168]].map(([x, y]) => [E[0] + x * k, E[1] + y * k]), 5), nI = notchC.map(inv);
  const hemGrip = [E[0] + 92 * k, E[1] - 30 * k];
  const bf = A.reach(C, base, 'f', hemGrip, o, { ua: [-90, 150, 4], fa: [-150, 90, 4] });
  const R = A.hero(C, bf.pose, o);
  require('fs').appendFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/alw/dbg.txt', `hood reach ${bf.d.toFixed(1)} E ${E.map(Math.round)} hb ${hb.map(Math.round)} k ${k.toFixed(3)} elbow ${R.J('forearm_f').map(Math.round)}\n`);
  const FU = { col: '#a9b04a', shade: '#4a5620', op: 0.8 }, top = [cpH[0], cpH[1]];
  // the fume behind him: two bodies of it, one from each side, lifting over the hood and away
  S.smoke(C, [[top[0] - 120, top[1] + 150], [top[0] - 150, top[1] + 50], [top[0] - 250, top[1] - 30], [top[0] - 470, top[1] - 20], [top[0] - 620, top[1] + 60]], 120, FU);
  S.smoke(C, [[top[0] + 190, top[1] + 150], [top[0] + 220, top[1] + 40], [top[0] + 320, top[1] - 40], [top[0] + 520, top[1] - 30], [top[0] + 680, top[1] + 40]], 120, FU);
  S.smoke(C, [[top[0] - 60, top[1] - 70], [top[0] - 10, top[1] - 130], [top[0] + 90, top[1] - 170], [top[0] + 220, top[1] - 200]], 60, Object.assign({}, FU, { op: 0.6 }));
  R.put();
  // the hem's shadow across his brow
  C.raw(`<path d="M${f(E[0] - 18 * k)},${f(E[1] - 6 * k)}L${f(E[0] + 44 * k)},${f(E[1] - 14 * k)}" stroke="#140c06" stroke-width="${f(13 * k)}" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/>`);
  A.shard(C, id, [[-600, -600], [1600, -600], [1600, nI[0][1]], ...nI, [1600, nI[nI.length - 1][1]], [1600, 1600], [-600, 1600]], ipH, cpH, ha, hs, { body: '#7a6048', band: 9 });
  R.over(['forearm_f', 'hand_f']);
  // the fume in front, low: he stands in it to the chest, and it goes by on both sides of him
  S.smoke(C, [[-30, 606], [220, 590], [470, 604], [720, 588], [1150, 600]], 84, FU);
  S.smoke(C, [[top[0] - 230, 560], [top[0] - 300, 520], [top[0] - 420, 500], [top[0] - 560, 540]], 110, FU);
  S.smoke(C, [[top[0] + 270, 560], [top[0] + 350, 520], [top[0] + 470, 510], [top[0] + 620, 550]], 110, FU);
  for (const w of [[[top[0] - 190, top[1] + 60], [top[0] - 150, top[1] - 10], [top[0] - 176, top[1] - 60]], [[top[0] + 214, top[1] + 40], [top[0] + 180, top[1] - 30], [top[0] + 206, top[1] - 80]]]) C.raw(`<path d="${smooth(w, false, 0.8)}" fill="none" stroke="#d2d88a" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/>`);
  return C.svg();
};
