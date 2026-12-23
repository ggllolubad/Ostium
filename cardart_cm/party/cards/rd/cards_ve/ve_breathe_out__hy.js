'use strict';
// Breathe Out. Face to face on the mill pond ice, very close: one long breath of fire-haze leaves his lips, crosses the gap and curls up inside the foe's hood; its sword hand stops where it was.
// Anchor: the breath. Layers: pond, mill, sun -> foe -> him -> breath (goes INTO the hood).
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), E3 = require('../parts_el3'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_breathe_out', { land: [560, 300] }); V.millPond(C, { sun: [548, 352], mx: 560, wh: -1 }); const lit = '#ffb468';
  const F = V.foe(C, [930, 1660], 1590, -1, { k: 2.3, bend: [20, 14, 4, -6, -16], L: [560, 300], lit, eyes: 'wide', seed: 5, head: 0, far: null, rimW: 5 });
  F.sword(F.sh(-1), [1200, 640], [1086, 474], -90, 400, 17);
  const R = M.monk(C, { torso: 4, head: -2 }, { at: [170, 1000], scale: 2.62, lit: { dx: -6, rim: '#ffa850' }, legs: null }, { n: { to: [120, 1160], grip: 0, bend: 1 }, f: { to: [470, 1150], grip: 0, bend: 1 } });
  V.bright(C, 1.12, () => R.draw(), [1.06, 1, 0.92]);
  // his lips, rounded and parted round the breath
  const m = R.mouth(), h = F.H(44, -14), l = [m[0] - 30, m[1] - 2]; PV.halo(C, [m[0] - 4, m[1]], 80, 0.75, '#ff9a40');
  { const q = (x, y) => `${f(l[0] + x)},${f(l[1] + y)}`; C.raw(`<path d="M${q(-20, 0)}Q${q(-6, -9)} ${q(4, -10)}Q${q(13, -10)} ${q(13, -3)}L${q(0, 1)}L${q(12, 6)}Q${q(12, 13)} ${q(3, 14)}Q${q(-10, 13)} ${q(-20, 0)}Z" fill="#96604c"/><path d="M${q(-14, -5)}Q${q(-4, -10)} ${q(4, -10)}" stroke="#d8a48c" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M${q(4, -11)}Q${q(14, -11)} ${q(14, -3)}M${q(13, 6)}Q${q(13, 14)} ${q(3, 15)}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${q(14, -4)}L${q(-3, 1)}L${q(13, 6)}Z" fill="#ffb050" stroke="#3a120a" stroke-width="2.6" stroke-linejoin="round"/>`); }
  E3.faceClip(C, F, () => V.fireBreath(C, [[l[0] + 8, l[1] + 1], [l[0] + 110, l[1] + 16], [l[0] + 230, l[1] + 6], [h[0] - 120, h[1] + 26], [h[0] - 20, h[1] - 4], [h[0] + 50, h[1] - 22]], 70));
  return C.svg(); };
