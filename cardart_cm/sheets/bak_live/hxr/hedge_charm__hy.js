'use strict';
// Hag Stone (urgent2 2026-12-22). A hill of standing stones, wind and pale light. She holds a great holed stone up between herself and the foe and looks at it through the hole -> the hex goes out of the foe's robe as black smoke, straight through the hole -> on this side it comes down on the wounded duelist
// beside her and sets, plate over plate, into a dark coat. Smoke only: nothing is tied to anybody. Anchor: the stone. Layers: hill -> foe -> smoke -> her -> stone, smoke through it -> duelist, plates.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), U = require('../parts_du2'), X = require('../parts_x1'), A3 = require('../parts_al3'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hedge_charm', { land: [640, 250] }), L = [760, 200], lit = '#f4f4c8'; Y.stoneHill(C);
  const M = Y.foe(C, [[966, 580], [972, 492], [970, 404], [954, 326], [934, 284]], 0.72, -1, { L, lit, eyes: 'wide', seed: 5, head: -8 }); M.arm([938, 340], [880, 402], [850, 340], 'open', true); M.sword([986, 344], [1048, 400], [1052, 462], 74, 112, 9);
  const sc = [530, 158], o = { at: [186, 440], scale: 1.16, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 2, head: -10 }, o, { n: [404, 178], f: [440, 240] }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  Y.hexGas(C, [[[[960, 430], [900, 330], [800, 220], [680, 170], [sc[0] + 10, 150]], 40, 26]], { seed: 5 });
  for (const [b, a, sd] of [['hand_f', -22, 1], ['hand_n', 8, 1]]) { require('../parts_hxu').palm6(C, R.J(b), a, 1.16, { side: sd, open: 0.3 }); }
  const H = Y.hagStone(C, [sc[0] - 14, sc[1] + 6], 72, 84, 8, { R: 0.42, hole: '#b4c0a4' }); H.inHole(() => Y.hexGas(C, [[[[620, 160], [H.c[0] + 10, H.c[1]], [470, 170]], 30, 34]], { seed: 6, tear: 18 })); H.lip();
  // the duelist, hurt, down on a knee under it; what comes out of the hole falls on his shoulders
  const oD = { at: [560, 486], scale: 0.96, hide: ['rapier', 'dagger'] }; C.raw('<ellipse cx="580" cy="596" rx="150" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); const D = U.fit(C, 'duelist', { torso: 24, head: -10, cape: 0, sash: 4 }, oD, { n: [640, 452], f: [690, 420], feet: { n: [660, 584], f: [470, 590] } }); K.lit(C, () => D.draw(), { dx: 5, dy: 3, rim: lit });
  const a = D.J('upperarm_n'), b = D.J('forearm_n'), e = D.J('torso'); require('../parts_hxu').lamePlates(C, (u, v) => [a[0] + 8 + u * 52 - v * 62, a[1] - 18 + v * 150 + u * 12], { rows: 6, cols: 3, seed: 4 }); D.top(['upperarm_n', 'forearm_n', 'hand_n']);
  require('../parts_hxu').lamePlates(C, (u, v) => { const t = v * 0.9, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] + dx * t - dy / l * u * 25, a[1] - 12 + dy * t + dx / l * u * 25]; }, { rows: 5, cols: 1, seed: 7 });
  Y.hexGas(C, [[[[H.c[0] - 4, H.c[1] + 6], [H.c[0] - 20, 220], [500, 290], [a[0] - 24, a[1] - 4]], 24, 38], [[[500, 280], [470, 330], [500, 400], [520, 440]], 16, 10, 5]], { seed: 8, tear: 34 });
  { const h = D.bbox('head'), p = [h[0] + (h[2] - h[0]) * 0.62, h[1] + (h[3] - h[1]) * 0.3]; for (const [dx, l, w] of [[0, 36, 4], [5, 22, 3]]) X.line(C, [[p[0] + dx, p[1]], [p[0] + dx + 2, p[1] + l * 0.5], [p[0] + dx - 1, p[1] + l]], w, '#a01c12'); }
  // the thumbs in front, on the stone; the fingers went behind its rim
  for (const [b, dx, dy, t] of [['hand_f', 26, -12, -14], ['hand_n', 40, 14, 6]]) { const h = R.J(b), Q = (x, y) => { const c = Math.cos(t * U.D2), z = Math.sin(t * U.D2); return [h[0] + dx + x * c - y * z, h[1] + dy + x * z + y * c]; }; X.body(C, smooth([Q(-16, -9), Q(8, -10), Q(24, -8), Q(33, -4), Q(35, 4), Q(25, 8), Q(8, 11), Q(-16, 10)], true, 0.8), { col: '#b8967a', dark: '#4c3428', lite: '#f0d8b8', w: 4, r: 4 }); C.raw(`<path d="${smooth([Q(25, -4), Q(33, -3), Q(33, 3), Q(26, 4)], true, 0.7)}" fill="#e0c8a4" stroke="#4c3428" stroke-width="1.4"/>`); X.line(C, [Q(15, -7), Q(17, 0), Q(15, 8)], 1.6, '#4c3428', 0.7); }
  Y.grass(C, [[-10, 560, 616, 612, 90, 40], [560, 1130, 614, 610, 90, 30]], { lit: '#e0e0a8', dark: '#0e1612', mid: '#4a5a44' });
  return C.svg();
};
