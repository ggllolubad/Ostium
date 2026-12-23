'use strict';
// Barrow Sickness (SC, 2026-12-23). Inside a passage grave, great slabs on both sides, a green lamp of the dead in the chamber behind. The Oracle has pushed her sleeve up over the elbow and holds the arm out to look at it -> what lies in this place has taken root in her skin: a grey-green patch like mould on the outside of the arm, furred, with small ones round it and dark threads going on -> cold breath comes off it, as off an open grave.
// Close. Anchor: the elbow. All of it in one enlarged group. Layers: passage -> her -> bare arm, hand -> mould -> sleeve -> cold.
const K = require('../r2kit'), Q = require('../parts_or4'), Z = require('../parts_hxt'), ZU = require('../parts_hxu'), E6 = require('../parts_el6'), U = require('../parts_du2'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_barrow', { land: [440, 440], course: 'toxin' }), z = 1.24;
  C.raw(`<g transform="translate(${-128 * z},${-116 * z}) scale(${z})">`); X.passageGrave(C, { v: [830, 280] }); const s = 1.62, lit = { dx: -5, dy: 4, rim: '#b8f8c0' };
  const el = [474, 506], wr = [606, 352], sh = [238, 474];
  const R = Q.seer(C, { at: [282, 706], scale: s, torso: 2, head: 16, lit }, { n: null, f: { to: [420, 720], hand: 'fist' } }); X.halo(C, 0.2, () => R.draw());
  const B = Z.bareArm(C, U.fit(C, 'hexweaver', {}, { at: [0, 0], scale: 1 }, {}), s, sh, el, wr, { sleeve: 0, w: 1.3, seed: 6, end: 11 }), at = B.at, T = Array.from({ length: 17 }, (_, i) => 0.4 + i * 0.1), limb = X.PL([...T.map(t => at(t, -1)), ...T.slice().reverse().map(t => at(t, 1))]);
  X.clip(C, X.PL([[at(0.3, -1)[0], 380], [1130, 200], [1130, 640], [at(0.3, 1)[0], 640]]), () => B.put()); ZU.armMend(C, at, { t: 1, o: -0.98, R: 13, col: '#a88c74' });
  E6.hand6(C, [wr[0] + 3, wr[1] - 4], -54, 0.76, { side: 1, sk: '#b8987c', light: 0, spread: 0.6, curl: [0.3, 0.2, 0.25, 0.35, 0.45] }).draw(); X.clip(C, limb, () => G.path(C, X.S([at(1.72, -0.8), at(1.98, -0.7), at(1.98, 0.6), at(1.72, 0.7)]), '#b0906e', X.blur(C, 5)));
  X.mould(C, limb, at, 0.96, 0.36, 0.78, { seed: 5, o0: 0.1 }); X.bunched(C, at, 0.04, 0.44, { k: 1.26 });
  for (const [q, a, b, sd] of [[[at(0.95, -0.4), [462, 440], [488, 396], [470, 340], [492, 270]], 8, 26, 3], [[at(1.12, -0.2), [508, 456], [530, 420], [520, 376]], 5, 17, 6]]) PV.steamJet(C, q, a, b, { op: 0.8, seed: sd, col: '#d8ffe0', cool: '#7cc49a' });
  C.raw('</g>'); return C.svg(); };
