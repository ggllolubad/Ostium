'use strict';
// Hold Your Breath (WD, 2026-12-23). A ring of standing stones in the white. A foe is feeling its way through it, breath smoking, one hand out before it -> the Hexweaver stands against a stone with her eyes shut and lets no breath go -> the fingers pass a hand's breadth from her face.
// Anchor: hand and shut face. Layers: sky, far stones, field -> her stone -> foe, breath, arm -> her -> near snow.
const K = require('../r2kit'), PV = require('../parts_pv'), A5 = require('../parts_al5'), H = require('../parts_wo2'), U = require('../parts_du2'), N = require('../parts_hxu'), S1 = require('../parts_sh1'), I = require('../parts_wo3'), V4 = require('../parts_ve4a'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_silence_hold_your_breath', { land: [560, 230], course: 'frost' }), hz = 372, lit = '#e4f2fc';
  D.whiteSky(C, hz, { star: [140, 96, 40], seed: 9, hills: 2 }); D.snowField(C, hz, { seed: 11 });
  for (const [x, y, w, h, a, z, sd] of [[60, 392, 44, 130, -4, 0.66, 3], [470, 384, 38, 120, 5, 0.72, 5], [566, 388, 40, 96, -6, 0.7, 7], [1072, 396, 52, 150, 4, 0.6, 9]]) D.snowStone(C, [x, y], w, h, { a, haze: z, seed: sd });
  D.snowStone(C, [216, 440], 86, 262, { a: 3, haze: 0.36, seed: 4 }); D.snowStone(C, [884, 560], 214, 520, { a: 3, seed: 6, haze: 0.06 });
  const s = 1.0, o = { at: [724, 352], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: -8, head: 6, skirt: 0 }, o, { n: [660, 330], f: [640, 350], feet: { n: [748, 560], f: [690, 562] } });
  const J = R.J('head'); console.log('HEAD', J, R.bbox('head'));
  const k = 0.88, ft = [300, 596]; C.raw(`<ellipse cx="310" cy="600" rx="170" ry="15" fill="#4c7898" opacity="0.6" ${G.blur(C, 5)}/>`);
  H.armed(C, { rim: lit }, [250, 252], [162, 330], [118, 416], k, 128, { kind: 'axe', L: 92, side: 1 });
  const M = A5.foeTall(C, ft, 494, { k, face: 1, bend: [-20, -6, 10, 34, 52], head: 10, L: [560, 200], lit, glow: 0.1, eyes: 'slit', seed: 5, shadow: false, armN: [[434, 268], [534, 212], { hand: 'open' }] });
  C.raw(`<ellipse cx="730" cy="592" rx="130" ry="13" fill="#4c7898" opacity="0.6" ${G.blur(C, 5)}/>`);
  V4.bright(C, 1.14, () => K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: lit, solid: 1 })); N.farFist(C, R, s, { m: -1 }); R.top(['hand_n']);
  return C.svg(); };
