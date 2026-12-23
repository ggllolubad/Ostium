'use strict';
// Into the Gap (SA, 2026-12-22). A field under breaking cloud; a hedge of shields drawn up across it. The Bulwark's mace has just gone up through the line: one shield is flung high with the mace still on it, the next is beaten flat on the grass -> between the two the Duelist goes in flat out, low under the Bulwark's arm, blade first -> its point is in the breast of the foe who had held the first.
// Wide, whole figures. Anchor: the opening between the shields. Layers: field, the row -> second foe -> first foe -> its shield -> Bulwark, mace on it, chips -> Duelist -> blade in the breast.
const K = require('../r2kit'), U = require('../parts_du2'), W = require('../parts_bw'), Z = require('../parts_bw7'), E8 = require('../parts_el8'), PV = require('../parts_pv'), G = require('../parts_sh1'), GR = require('../parts_grip'), { hy } = K;
module.exports = () => { const C = hy.card('into_the_gap', { land: [760, 280] }), c = G.openField(C), lit = '#ffe8b0', L = [100, 120];
  for (const [z, x, sd] of [[11, 2.6, 1], [9, 2.5, 2], [7.4, 2.45, 3], [6.1, 2.4, 4], [5.1, 2.4, 5]]) { const p = c.P(x, 0, z), k = c.s(z); G.line(C, [[p[0] + 0.3 * k, p[1]], [p[0] + 0.12 * k, p[1] - 2.7 * k]], Math.max(3, 0.045 * k), '#2c2018', 1, 0); E8.foe8(C, c, [x + 0.25, z], { face: -1, lit, seed: sd, L, shadow: true }); G.heater(C, [p[0] - 0.12 * k, p[1] - 0.82 * k], 0.62 * k, 0.98 * k, 0, { sq: 0.72, seed: sd, c0: sd % 2 ? '#7c2c22' : '#3c4a58' }); }
  // the next in the line: its shield beaten down and aside
  { const q = E8.foe8(C, c, [2.12, 4.3], { face: -1, bend: [0, 4, 12, 24, 34], head: 10, lit, eyes: 'wide', seed: 8, L }); q.arm([-20, -240], [-62, -172], [-104, -128], 'open'); }
  // the far foe, open, its shield flung up and back
  const far = E8.foe8(C, c, [1.98, 3.35], { face: -1, bend: [-14, 4, 18, 40, 58], dy: [0, 0, 0, 4, 8], head: -4, lit, eyes: 'wide', seed: 3, L }), F = far.q;
  // Bulwark, behind the Duelist and clear of him: both fists on the haft, the mace under the shield it has knocked up
  const zb = 3.75, sb = c.s(zb) * 1.9 / 660, pb = c.P(-1.0, 0, zb), at = [pb[0], pb[1] - 290 * sb], sh = [776, 158], hd = [694, 170], bt = [440, 246], m = t => G.lerp(bt, hd, t), dg = Math.atan2(hd[1] - bt[1], hd[0] - bt[0]) * 57.2958;
  const B = W.him(C, { torso: 14, head: -10 }, { at, scale: sb, feet: { n: [pb[0] - 80, pb[1] - 50 * sb], f: [pb[0] + 66, pb[1] - 50 * sb] }, lit: { dx: 6, dy: 4, rim: '#fff0c0' } }, { n: { to: m(0.14), grip: dg, len: 1.3 }, f: { to: m(0.4), grip: dg, len: 1.6 } }); B.shadow(pb[1]);
  G.plainMace(C, bt, hd, 58); const SP = G.heaterBack(C, sh, 122, 190, 30, { sq: 0.78, seed: 7, crack: [[-0.5, 0.06], [-0.3, 0.0], [-0.2, 0.07], [-0.02, 0.0]] });
  { const fist = SP(0.04, -0.2), el = [852, 282], D5 = require('../parts_du5'); D5.limb5(C, far, F(8, -240), el, fist, far.k, { r: [42, 30, 16] }); PV.gripFist(C, fist, [Math.cos(0.54), Math.sin(0.54)], far.k * 1.1, { col: far.col, rim: far.rim, op: 0.9 }); }
  G.woodChips(C, [716, 160], -190, 20, 24, 120, { seed: 6 });
  G.halo(C, 0.3, () => B.draw()); G.plainMace(C, bt, hd, 58, { part: 'haft' }); G.plainMace(C, bt, hd, 58, { part: 'head' }); for (const t of [0.14, 0.4]) { const e = m(t); GR.overEdge(C, [e[0] - 1, e[1] - 9], dg + 90, 0.62); }
  // the second shield: beaten out of its line, flat on the grass
  G.shade(C, 884, 586, 122, 20, 0.6); G.group(C, 'transform="translate(882,572) scale(1,0.36)"', () => G.heater(C, [0, 0], 140, 214, 74, { seed: 9, side: -1, hits: [[-0.2, 0.2, 40, 30]] }));
  // Duelist
  const z = 3.0, s = c.s(z) * 1.8 / 633 * 1.04, p = c.P(0.16, 0, z), hip = [p[0] - 10, p[1] - 236 * s], g = [hip[0] + 176, hip[1] - 110];
  const d = U.fit(C, 'duelist', { torso: 32, head: -14, cape: 10, sash: 30 }, { at: hip, scale: s, rot: 2, hide: ['rapier', 'dagger'] }, { n: g, f: [hip[0] + 112, hip[1] - 58], feet: { n: [hip[0] + 142, p[1] - 47 * s], f: [hip[0] - 170, p[1] - 47 * s] }, heel: { f: 30 } });
  G.shade(C, p[0], p[1], 190, 10, 0.55); const hit = F(-34, -236), a = Math.atan2(hit[1] - g[1], hit[0] - g[0]) * 57.2958, l = Math.hypot(hit[0] - g[0], hit[1] - g[1]) + 5; G.clip(C, `M-10,-10H${hit[0]}V620H-10Z`, () => U.rapier(C, g, a, l + 60, { part: 'blade', k: 1 })); for (const [x, y] of [[30, 6], [22, 26]]) G.line(C, [hit, [hit[0] + x * 0.5, hit[1] + y * 0.4], [hit[0] + x, hit[1] + y]], 2.4, '#d8b078', 0.6); G.path(C, `M${hit[0] - 3},${hit[1] - 7}L${hit[0] + 5},${hit[1]}L${hit[0] - 2},${hit[1] + 8}Z`, '#8a140c', G.sk('#1c0403', 2)); U.runs(C, [[hit[0] + 1, hit[1] + 6, 40, 4.4], [hit[0] - 3, hit[1] + 7, 22, 3.4]], { seed: 4 }); G.halo(C, 0.2, () => K.lit(C, () => d.draw(), { dx: 6, dy: 4, rim: '#fff0c0', solid: 1 })); U.rapier(C, g, a, 236, { part: 'hilt', k: 0.86 }); d.top(['hand_n']);
  return C.svg(); };
