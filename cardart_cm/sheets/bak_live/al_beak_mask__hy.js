'use strict';
// Beak Mask. Chain (close crop, head and shoulders): the plaguewright -> grips the beak of his mask and pulls it down
// hard over his face -> the dried herbs packed in the beak are crushed and crumble out of its tip in a dusty fall of
// leaf and flower -> their sweet breath keeps the plague off (Gain Ward; remove ailments from every hero).
// Stance: MASK (new): extreme close crop, head and shoulders, head bowed a little, near forearm raised across the
// chest, the fist on the beak's root just in front of the face; far arm hidden. (Nearest existing silhouette: DRINK,
// but the head is bowed, not thrown back, and nothing goes to the mouth.)
// 3D: he faces right, his near (left) side toward us; the beak runs forward from the face; his near hand comes up in
// front of his chest and closes over the top of the beak's root, nearer to us than the beak.
// Anchors: the fist solved (reach) onto a point on the beak's measured upper edge near its root (head bbox); the beak's
// tip measured from the head's own drawn polygons (its right-most point below the brim); the crumbs fall from the tip.
// Layers: backdrop -> a faint herb dust behind -> the plaguewright -> his near arm again over the beak -> the crumbs
// and sprigs falling from the beak's tip -> a few motes in the light.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('al_beak_mask', { land: [700, 260] });
  P.inkDefs(C);
  const cls = 'alchemist_plaguewright', scale = 1.7, base = { newRest: true, torso: 4, head: 10 }, o = { cls, scale, hide: ['flask', 'cane', 'upperarm_f', 'forearm_f', 'hand_f'], at: [400, 670] };
  const R0 = A.hero(C, base, o), hb = R0.bbox('head');
  const bn = A.reach(C, base, 'n', [hb[2] - 104, hb[1] + (hb[3] - hb[1]) * 0.6], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, bn.pose, o);
  // the beak's tip: the head drawing's right-most point below the hat's brim
  const hp = R.pts('head'), brimY = hb[1] + (hb[3] - hb[1]) * 0.42;
  const tipB = hp.filter(q => q[1] > brimY).reduce((m, q) => q[0] > m[0] ? q : m, [-1e9, 0]);
  R.put(); R.over(['upperarm_n', 'forearm_n', 'hand_n']);
  // the herbs: crushed out of the beak's tip, falling and spreading as they fall; flakes of dry leaf (olive, straw,
  // faded green), crumbs of lavender-grey flower, now and then a broken sprig with two leaves; no two alike
  const flake = (p, a, k, col) => C.g(`translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})`, C2 => {
    C2.raw(`<path d="M-7,0C-4,-5 4,-6 8,-1C5,3 -2,5 -7,0Z" fill="${col}" stroke="${INK}" stroke-width="${g(1.4 / k)}"/><path d="M-6,0L7,-1" stroke="#20180c" stroke-width="${g(0.9 / k)}" opacity="0.6"/>`); });
  const sprig = (p, a, k) => C.g(`translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})`, C2 => {
    C2.raw(`<path d="M0,0L22,2" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M0,0L22,2" stroke="#8a7a46" stroke-width="1.8" stroke-linecap="round"/>`);
    for (const [x, sd] of [[9, -1], [16, 1]]) C2.raw(`<path d="M${x},1C${x + 2},${1 + sd * 9} ${x + 10},${1 + sd * 10} ${x + 12},${1 + sd * 4}C${x + 8},${1 + sd * 2} ${x + 4},${1 + sd * 1} ${x},1Z" fill="#7a8a4a" stroke="${INK}" stroke-width="1.3"/>`); });
  const cols = ['#8a8a4a', '#a89a5a', '#6e7a40', '#b8a870', '#7a6a3a', '#9a90a8'];
  for (let i = 0; i < 40; i++) { const t = i / 33, fall = 30 + t * 300, spread = 8 + t * 70, x = tipB[0] - 6 + (C.r() - 0.4) * spread * 2 + t * 30, y = tipB[1] + 8 + fall * (0.7 + C.r() * 0.5);
    if (y > 600) continue; flake([x, y], C.r() * 360, 1.0 + C.r() * 1.0 * (1 - t * 0.4), cols[i % cols.length]); }
  for (const [dx, dy, a] of [[10, 70, 40], [-24, 190, -20], [40, 260, 120]]) sprig([tipB[0] + dx, tipB[1] + dy], a, 1.1);
  // a puff of herb dust where it is crushed out of the tip
  C.raw(`<ellipse cx="${g(tipB[0] + 4)}" cy="${g(tipB[1] + 22)}" rx="40" ry="26" fill="${C.rad('rgba(200,190,140,0.45)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  // crumbs still caught at the tip, spilling over its lip
  for (const [dx, dy] of [[-8, 4], [-2, 10], [-14, 9]]) flake([tipB[0] + dx, tipB[1] + dy], C.r() * 360, 0.7, '#8a8a4a');
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `beak bn ${bn.d.toFixed(1)} tip ${tipB.map(Math.round)} fist ${R.fist('n').map(Math.round)}\n`);
  return C.svg();
};
