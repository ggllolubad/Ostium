'use strict';
// Death Watch (hx-J 2026-12-22). Up in a sickroom's roof by night. She leans over the old tie-beam at the left with a horn ear-trumpet between her ear and the wood -> along the beam, big and near, the death-watch beetle knocks its brow on it -> and below, in the box bed, a hooded foe lies propped and dying, its hand hanging, its cleaver dropped on the boards.
// Anchor: the beetle on the beam. Layers: roof, room -> bed, foe, blanket -> her -> beam -> trumpet, fist -> beetle, tick.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), HX = require('../parts_hx'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
// Second picture (2026-12-23): the first had beetle, listener and sleeper at three scales. Now: a piece of old beam right before our eyes with the beetle knocking on it; behind it, all at one scale, the chamber: she stands with her horn to the wall post, and on the other side of the post the foe lies sick in its bed.
module.exports = () => {
  const C = hy.card('death_watch', { land: [660, 300] }), lit = '#ffe0b0', W = require('../parts_pvr').patched('./parts_hxw', [ // no white button at the horn's small end: it read as an eyeglass
    ["C.raw(`<circle cx=\"${f(c[0][0])}\" cy=\"${f(c[0][1])}\" r=\"8\" fill=\"#e8d8b0\" stroke=\"${INK}\" stroke-width=\"3.6\"/>`); return t", 'return t']]), Z = require('../parts_hxz'), HV = require('../parts_hxv'), HU = require('../parts_hxu'), HR = require('../parts_hxr'); W.sickChamber(C, { post: 704 });
  // the bed, its head by the post
  const k = 1.5; let M; C.raw(`<g transform="translate(${764 + 1030 * k},-372) scale(${-k},${k})">`); J.sickBed(C, 640, 1010, 528, 588, 'back'); H.clip(C, 'M0,380H1120V556H0Z', () => { M = Y.foe(C, [[760, 556], [820, 540], [876, 520], [914, 494], [932, 470]], 0.48, -1, { L: [700, 400], lit, eyes: 'slit', seed: 5, rimW: 2.4, alw: 2.4, head: 6, shadow: false }); J.hollow4(C, M, 0.55); });
  J.sickBed(C, 640, 1010, 528, 588, 'front', { xa: 664, xb: 866, yt: 488 }); M.arm([886, 516], [848, 516], [820, 540], null); PV.foeHand(C, [820, 538], [-0.3, 0.95], 0.54, { type: 'open', col: '#0c0807', rim: M.rim, op: 0.9, lw: 1.8 }); C.raw('</g>');
  // she listens at the post
  const s = 0.86, o = { at: [500, 330], scale: s, hide: ['pin', 'poppet', 'hand_f'] }, m = [679, 246], ear = [592, 162], g = [630, 240], R = HV.fit(C, 'hexweaver', { torso: 14, head: 10, skirt: 20 }, o, { n: g, f: [658, 330], feet: { n: [540, 486], f: [444, 486] } }, {}); H.shade(C, 500, 486, 100); J.litClean(C, R, { dx: 6, dy: 3, rim: lit });
  { const w = R.J('hand_f'); HU.palm6(C, w, -34, s, { side: -1, k: 0.4 }); HR.wraps(C, w, U.ang(R.J('forearm_f'), w), 13 * s, { n: 3 }); }
  W.turned(C, m, -90, P => W.earHorn(C, [ear, [583, 194], [598, 230], [638, 246], m].map(P), 27)); Z.hairOver(C, [592, 160], 0.86); R.top(['hand_n']);
  W.wormBeam(C, 474); const B = J.watchBeetle(C, [190, 480], 410, 1, { bow: 26 }); J.tick(C, [B.brow[0] + 14, 474], -22, 84);
  if (process.env.HXDBG) console.log('head', R.J('head'), 'n', R.J('hand_n'), 'f', R.J('hand_f'));
  return C.svg();
};
