'use strict';
// Kill Shot (repair 2026-12-21). In a tithe barn, against the light of its open door: one bolt has come in with the daylight, gone
// through the far foe, which is buckling round the hole -> crossed the floor -> and gone in at the breast of the near one and out of
// its back, toward us, whole, huge, wet to the vanes; the foe is lifted onto its toes, arms flung wide, head thrown back.
// 3D: we stand behind the near foe, low; the line runs from the door at the far right to the lower left, over our shoulder.
// Layers: barn wall, door, straw -> far foe, streak -> near foe from behind -> torn cloth -> shaft, blood -> head.
const K = require('../r2kit'), P9 = require('../parts_pvz'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_kill_shot', { land: [900, 260] }), lit = '#ffeec4', LT = [930, 240], r = A.rng11(6);
  A.barn(C, { L: [900, 160], seed: 21, base: [104, 84, 60], posts: [], rails: [70], shafts: [330, 560] });
  A.barnDoor(C, { x0: 836, x1: 1040, y0: 112, fy: 440 });
  const u = [-0.925, 0.38], o0 = [566, 404], P1 = a => [o0[0] + u[0] * a, o0[1] + u[1] * a];
  const F2 = { spine: [[958, 468], [960, 396], [950, 326], [930, 268], [910, 234]], k: 0.55, face: -1, head: 6, L: [960, 120], lit, eyes: 'wide', seed: 6, glow: 0.2, rimW: 2.4, far: { el: [896, 348], wr: [870, 384], hand: 'open' } };
  A.cloak(C, F2);
  A.pierce(C, P1(-372), u, 0.45, { runs: [[0, 90], [10, 50]], lit, seed: 3 }); C.raw(`<path d="M${P1(-368).map(f)}L${P1(-60).map(f)}" stroke="#fff6dc" stroke-width="13" opacity="0.4" filter="url(#soft)"/><path d="M${P1(-368).map(f)}L${P1(-60).map(f)}" stroke="#fffaea" stroke-width="5" stroke-linecap="round"/>`);
  const F = { spine: [[690, 650], [676, 540], [640, 420], [622, 320], [636, 246]], k: 1.06, face: 1, head: 6, L: LT, lit, seed: 17, glow: 0.24, rear: true, wind: 0.1, near: { el: [806, 446], wr: [846, 506], hand: 'open' }, far: { el: [446, 262], wr: [402, 146], hand: 'open' } };
  A.cloak(C, F);
  // where it comes out: a ragged dark mouth in the cloth, wet, strips of cloak dragged out along the shaft
  C.raw(`<path d="${K.smooth([[600, 352], [622, 376], [616, 420], [592, 446], [560, 440], [546, 404], [562, 366]], true, 0.6)}" fill="#1c0504" stroke="#050101" stroke-width="6"/><path d="${K.smooth([[596, 364], [610, 384], [604, 418], [584, 434], [562, 426], [556, 402], [570, 374]], true, 0.6)}" fill="#6a120b"/>`);
  for (const [dx, l, w] of [[4, 170, 8], [-16, 110, 6], [18, 82, 6], [-30, 60, 5]]) A.bleed(C, [584 + dx, 436], l, w, dx + 31);
  const strip = (o, l, w, sag) => { const n = [-u[1], u[0]], b = [o0[0] + 22 + n[0] * o, o0[1] - 8 + n[1] * o], q = t => [b[0] + u[0] * l * t + n[0] * sag * t * t, b[1] + u[1] * l * t + n[1] * sag * t * t], up = [], dn = []; for (let i = 0; i <= 8; i++) { const t = i / 8, e = q(t), ww = w * (1 - t * 0.75) * (0.85 + r() * 0.3); up.push([e[0] - n[0] * ww, e[1] - n[1] * ww]); dn.unshift([e[0] + n[0] * ww, e[1] + n[1] * ww]); } C.raw(`<path d="${K.smooth([...up, ...dn], true, 0.6)}" fill="#0d0908" stroke="${lit}" stroke-width="1.8" stroke-opacity="0.5"/>`); };
  A.burstBolt(C, P1(-52), P1(276), P1(474), { w0: 13, w1: 24, W: 50 });
  // the shaft comes from inside: the torn cloth on the near side of the hole lies over it, wet along its lip
  const lip = [[606, 340], [586, 360], [598, 374], [580, 386], [593, 402], [576, 414], [590, 430], [582, 446], [594, 462]]; P9.clip(C, `M${lip.map(p => p.join(',')).join('L')}L700,470V330Z`, () => { C.raw('<g>'); A.cloak(C, { ...F, shadow: false }); C.raw('</g>'); C.raw('<path d="M600,340L640,340L640,470L590,470Z" fill="#1c0504" opacity="0.55" filter="url(#soft)"/>'); });
  C.raw(`<path d="${K.smooth(lip, false, 0.5)}" fill="none" stroke="#050101" stroke-width="9" stroke-linecap="round"/><path d="${K.smooth(lip, false, 0.5)}" fill="none" stroke="#a01c14" stroke-width="4.6" stroke-linecap="round"/><path d="${K.smooth(lip.slice(1, 5).map(p => [p[0] + 1, p[1] - 1]), false, 0.5)}" fill="none" stroke="#ff9a84" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>`);
  for (let i = 0; i < 26; i++) { const d = 60 + r() * 330, o = -r() * (35 + d * 0.31), n = [-u[1], u[0]]; if (Math.abs(o) < 34 + d * 0.06) continue; const p = P1(d); P.bloodDrop(C, [p[0] + n[0] * o, p[1] + n[1] * o], 2.4 + r() * 3 + d * 0.012); }
  return C.svg();
};
