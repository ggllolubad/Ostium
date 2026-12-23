'use strict';
// The Pricking (pv-b2, 2026-12-22). A plain examiner's room at night, a candle on the table. Across the table from him the foe has laid down its arm, sleeve pushed back: ashen flesh with a black mark in it -> he drives the long needle straight down into the mark -> it bleeds, the fist clenches, the foe rears back, and the blue ward round it cracks away.
// Nothing ties or holds the arm. Anchor: the needle in the mark. Layers: room -> foe, ward -> him -> table, candle -> sleeve, forearm, mark -> blood, needle -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_du3'), { hy, f, smooth, INK } = K, S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), PR = require('../parts_pvr');
module.exports = () => {
  const C = hy.card('pv_the_pricking', { land: [680, 440] }), lit = '#ffdca0', L = [420, 300]; Z.examRoom(C); PV.halo(C, [230, 390], 460, 0.75, '#ffb858');
  C.raw('<g transform="translate(-84,0)">'); S.wardBreak(C, [930, 330], 196, 300, { open: [100, 240], seed: 9 }); const M = Y.foe(C, [[934, 740], [934, 600], [930, 460], [922, 344], [932, 286]], 1.06, -1, { L, lit, eyes: 'wide', seed: 6, head: -12, rimW: 4.4, alw: 4 }); M.arm([966, 356], [1064, 344], [1080, 232], 'open', true); C.raw('</g>');
  const o = { at: [318, 536], scale: 1.14, lit: { dx: -5, dy: 4, rim: lit } }, pose = { torso: 16, head: 10 }, g = [634, 330], pin = [742, 499], ga = Math.atan2(g[1] - pin[1], g[0] - pin[0]) * 57.3, arms = () => ({ f: { to: g, hand: 'fist', grip: ga, front: true }, n: { to: [392, 556], hand: 'fist', grip: 200 } }), farOnly = () => ({ f: arms().f }), him = x => G.man(C, pose, { ...o, ...x }, { ...(x.only ? farOnly() : arms()), top: H => { if (x.only) H.card(() => { PR.gloveFist(C, g, ga, 1.12, { fa: 150 }); }); } }).put(); him({});
  X.tableTop(C, 448, 660, { seed: 8 });
  Z.taperLit(C, [196, 486], 70, 26, { glow: 90, op: 0.6 });
  // its own arm, all one black limb, elbow on the table, sleeve pushed back in folds
  const el = [826, 495], wr = [648, 512]; G.soft(C, 740, 540, 190, 12, 0.55); G.soft(C, 590, 532, 70, 10, 0.5); S.pool(C, [762, 542], 58, 7.5); V.foeReach(C, [788, 350], el, wr, 1.06, { rim: '#f4cc94' }); S.flatHand(C, [642, 513], 176.5, 0.92, { rim: '#f4cc94', sq: 0.62, flip: -1, spread: 0.95 });
  C.raw('<ellipse cx="582" cy="486" rx="15" ry="4.5" transform="rotate(14 582 486)" fill="#0b0908"/>'); const mk = [742, 499];
  C.raw(`<ellipse cx="${f(mk[0])}" cy="${f(mk[1])}" rx="34" ry="17" fill="none" stroke="#b088c8" stroke-width="5" opacity="0.75" filter="url(#soft)"/><ellipse cx="${f(mk[0])}" cy="${f(mk[1])}" rx="24" ry="11" fill="#6a4484" opacity="0.7" filter="url(#soft)"/>`); PV.halo(C, mk, 50, 0.4, '#ff7a5a');
  // one thin run, down round the arm; under the arm it has made a small pool that touches it
  C.raw(`<path d="${V.taper([[mk[0] + 2, mk[1] + 2], [mk[0] + 7, mk[1] + 14], [mk[0] + 6, mk[1] + 27], [mk[0] + 12, mk[1] + 41]], [2.6, 3.4, 2.4, 3.6])}" fill="#b42218" stroke="#2c0403" stroke-width="1.8"/>`);
  C.raw('<path transform="translate(-84,0)" d="M868,322H966V384H880Z" fill="#0e0a09"/><path transform="translate(-84,0)" d="M852,305Q830,312 828,326Q826,346 832,372" fill="none" stroke="#f4cc94" stroke-width="3.6" stroke-linecap="round"/>');
  V.withRaw(C, t => /<circle/.test(t) && t.includes('fill="#e8dcbc"') ? t.replace(/r="[\d.]+"/, 'r="9.5"').replace('fill="#e8dcbc"', 'fill="#5a3a20"') : t, () => Z.pricker(C, g, mk)); C.raw(`<ellipse cx="${f(mk[0])}" cy="${f(mk[1])}" rx="9" ry="4.5" fill="#a81c12" stroke="#3a0604" stroke-width="2.4"/>`);
  him({ only: 'upper', glow: 0 });
  PV.wardPlates(C, [[672, 196, 18], [650, 250, 12], [708, 140, 15], [676, 300, 11], [786, 84, 17]], { seed: 5 });
  return C.svg();
};
