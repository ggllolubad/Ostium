'use strict';
// Hag Stone (urgent2 2026-12-22). A hill of standing stones, wind and pale light. She holds a great holed stone up between herself and the foe and looks at it through the hole -> the hex goes out of the foe's robe as black smoke, straight through the hole -> on this side it comes down on the wounded duelist
// beside her and sets, plate over plate, into a dark coat. Smoke only: nothing is tied to anybody. Anchor: the stone. Layers: hill -> foe -> smoke -> her -> stone, smoke through it -> duelist, plates.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), U = require('../parts_du2'), X = require('../parts_x1'), A3 = require('../parts_al3'), Y = require('../parts_x2'), HR = require('../parts_hxr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hedge_charm', { land: [640, 250] }), L = [760, 200], lit = '#f4f4c8'; Y.stoneHill(C);
  const M = Y.foe(C, [[966, 580], [972, 492], [970, 404], [954, 326], [934, 284]], 0.72, -1, { L, lit, eyes: 'wide', seed: 5, head: -8 }); M.arm([938, 340], [892, 424], [832, 440], 'open', true); M.sword([986, 344], [1048, 400], [1052, 462], 74, 112, 9);
  const sc = [530, 158], o = { at: [186, 440], scale: 1.16, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 2, head: -10 }, o, { n: [404, 208], f: [434, 138] }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit, solid: 1 });
  Y.hexGas(C, [[[[960, 430], [900, 330], [800, 220], [680, 170], [sc[0] + 10, 150]], 40, 26]], { seed: 5 });
  const GR = [[R.J('hand_f'), [459, 116], -26, 0.62], [R.J('hand_n'), [446, 214], -8, 0.66]]; for (const [w, p, d, k] of GR) HR.gripBack(C, w, p, d, k);
  const H = Y.hagStone(C, [sc[0] - 14, sc[1] + 6], 72, 84, 8, { R: 0.42, hole: '#b4c0a4' }); H.inHole(() => Y.hexGas(C, [[[[620, 160], [H.c[0] + 10, H.c[1]], [470, 170]], 30, 34]], { seed: 6, tear: 18 })); H.lip();
  // the duelist, hurt, down on a knee under it; what comes out of the hole falls on his shoulders
  const oD = { at: [560, 486], scale: 0.96, hide: ['rapier', 'dagger'] }; C.raw('<ellipse cx="580" cy="596" rx="150" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); const D = U.fit(C, 'duelist', { torso: 24, head: -10, cape: 0, sash: 4 }, oD, { n: [640, 452], f: [690, 420], feet: { n: [660, 584], f: [470, 590] } }); K.lit(C, () => D.draw(), { dx: 5, dy: 3, rim: lit, solid: 1 });
  const a = D.J('upperarm_n'), b = D.J('forearm_n'), e = D.J('torso'); require('../parts_hxu').lamePlates(C, (u, v) => [a[0] + 8 + u * 52 - v * 62, a[1] - 18 + v * 150 + u * 12], { rows: 6, cols: 3, seed: 4 }); D.top(['upperarm_n', 'forearm_n', 'hand_n']);
  require('../parts_hxu').lamePlates(C, (u, v) => { const t = v * 0.9, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] + dx * t - dy / l * u * 25, a[1] - 12 + dy * t + dx / l * u * 25]; }, { rows: 5, cols: 1, seed: 7 });
  Y.hexGas(C, [[[[H.c[0] - 4, H.c[1] + 6], [H.c[0] - 20, 220], [500, 290], [a[0] - 24, a[1] - 4]], 24, 38], [[[500, 280], [470, 330], [500, 400], [520, 440]], 16, 10, 5]], { seed: 8, tear: 34 });
  // four fingers of each hand come over the stone's rim; the back of the hand stays behind it
  for (const [, p, d, k] of GR) require('../parts_hx6').overTop(C, p, d, k, -1);
  Y.grass(C, [[-10, 560, 616, 612, 90, 40], [560, 1130, 614, 610, 90, 30]], { lit: '#e0e0a8', dark: '#0e1612', mid: '#4a5a44' });
  return C.svg();
};
