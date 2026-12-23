'use strict';
// Ledger (redrawn 2026-12-23 with a place of its own). The back room of a pawnbroker's by lamplight, every pledge on the shelves with its ticket. The Pactbound's great ledger lies on a writing slope, open to HER -> with the bloodied tip of her bone knife she draws a line through an entry, her other hand flat on the page -> the struck line is wet blood and smokes: the debt it records goes up; three older struck lines still smoke a little (each affliction that leaves pays).
// Anchor: the knife's tip on the entry. Layers: shop -> desk -> ledger, struck lines -> her far hand -> her -> knife, fist -> smoke. Turned round at the end (she sits at the right; no real letters on it).
const K = require('../r2kit'), PV = require('../parts_pv'), Z = require('../parts_pv3'), Y = require('../parts_ey'), HV = require('../parts_hxv'), HU = require('../parts_hxu'), HR = require('../parts_hxr'), N8 = require('../parts_hx8'), U = require('../parts_du2'), G = require('../parts_dub'), { hy } = K;
module.exports = () => {
  const C = hy.card('ledger', { land: [560, 300] }); Y.defs(C); G.pawnShop(C, { lamp: [760, 104] }); const lit = '#ffd090';
  // the desk: a sloping top that rises away from her, its side toward us boarded
  const s = [446, 456], ex = [26, 82], ey = [360, -74], ez = [-7, -30], D = (x, y) => [s[0] + ex[0] * x + ey[0] * y, s[1] + ex[1] * x + ey[1] * y + 8];
  { const a = D(1.34, -0.1), b = D(1.34, 1.14), d = D(-1.3, 1.14), e = D(-1.3, -0.1); G.el(C, 660, 600, 330, 20, '#000', 0.6, G.SOFT); G.body(C, G.PL([[a[0], a[1] + 14], [b[0], b[1] + 14], [b[0] - 6, 640], [a[0] + 6, 640]]), { col: '#5c3e26', dark: '#120a05', lite: '#d8965a', w: 6, r: 16, inside: () => { for (let i = 1; i < 6; i++) { const x = a[0] + (b[0] - a[0]) * i / 6; G.line(C, [[x, 400], [x, 640]], 3.4, '#170c06', 0.9); G.line(C, [[x + 3, 400], [x + 3, 640]], 1.6, '#c88a50', 0.35); } } });
    G.body(C, G.PL([e, d, b, a]), { col: '#8a5c36', dark: '#1e1008', lite: '#ffd49a', w: 6, r: 12 }); G.body(C, G.PL([a, b, [b[0], b[1] + 16], [a[0], a[1] + 16]]), { col: '#9a6a40', dark: '#1e1008', lite: '#ffd49a', w: 5, r: 5 }); Z.grain(C, [e, d, b, a], 16); }
  const B = Z.book3(C, s, ex, ey, ez, { bow: 0.8, cover: '#3a1e22' });
  // the entries: lines that run as she reads, a column of sums; three struck long ago
  for (const sd of [-1, 1]) { Z.script(C, (u, v) => sd > 0 ? B(1, u, v) : B(-1, 1 - u, v), { rows: 9, seed: 5 + sd, u0: 0.1, u1: 0.72, v0: 0.08, v1: 0.94, h: 0.03, step: 0.024, w: 1.8, col: '#2c1a10' }); Z.script(C, (u, v) => sd > 0 ? B(1, u, v) : B(-1, 1 - u, v), { rows: 9, seed: 9 + sd, u0: 0.78, u1: 0.95, v0: 0.08, v1: 0.94, h: 0.03, step: 0.024, w: 1.8, col: '#2c1a10', ragged: 0 }); }
  const row = j => 0.08 + 0.86 * (j + 0.5) / 9, strike = (sd, j, u0, u1, w, col) => { const q = [0, 0.3, 0.65, 1].map((t, i) => B(sd, sd > 0 ? u0 + (u1 - u0) * t : 1 - (u0 + (u1 - u0) * t), row(j) + [0, -0.006, 0.005, 0][i])); G.line(C, q, w + 1.6, '#2c0403', 0.7); G.line(C, q, w, col); return q; };
  const old = [strike(1, 1, 0.08, 0.94, 3.4, '#6a1a12'), strike(-1, 2, 0.08, 0.92, 3.4, '#6a1a12'), strike(1, 3, 0.08, 0.9, 3.4, '#6a1a12')], cut = strike(1, 5, 0.06, 0.72, 8, '#b81c12'), tip = cut[3]; G.line(C, cut.map(p => [p[0] - 1, p[1] - 1]), 1.8, '#ff9a80', 0.8);
  // she leans over it
  const sc = 1.2, ka = 11, L = 150, g = [tip[0] - Math.cos(ka * G.D2) * (L - 4), tip[1] - Math.sin(ka * G.D2) * (L - 4)], fp = B(-1, 0.86, 0.8);
  const o = { at: [232, 420], scale: sc, hide: ['pin', 'poppet', 'hand_f'] }, R = HV.fit(C, 'hexweaver', { torso: 12, head: 16 }, o, { n: g, f: [446, 346] });
  G.crisp(C, () => R.draw());
  const hf = R.J('hand_f'), ef = R.J('forearm_f'); HU.palm6(C, hf, 4, 1.05, {}); HR.wraps(C, hf, U.ang(ef, hf), 15, { n: 3 });
  { const b = R.bbox('hand_n'), h = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; Y.boneKnife(C, h, U.ang(h, tip), Math.hypot(tip[0] - h[0], tip[1] - h[1])); const u = [tip[0] - h[0], tip[1] - h[1]], l = Math.hypot(...u), P = d => [tip[0] - u[0] / l * d, tip[1] - u[1] / l * d]; G.line(C, [P(20), P(11), P(2)], 4.6, '#a3170f'); G.line(C, [P(18), P(9)], 1.6, '#ff9a88', 0.8); } R.top(['hand_n']);
  // the smoke: it climbs off the wet line in two soft threads that lean together; a breath off each old one
  for (const [t, h, w, sw, sd] of [[0.1, 230, 20, 30, 1.1], [0.5, 290, 26, 34, 1.35], [0.9, 180, 16, 22, 0.9]]) { const p = [cut[0][0] + (tip[0] - cut[0][0]) * t, cut[0][1] + (tip[1] - cut[0][1]) * t]; G.smokeThread(C, p, h, { w, sw, ph: sd }); }
  for (const q of old) { const p = q[1]; G.smokeThread(C, p, 80, { w: 9, sw: 12, op: 0.6 }); }
  console.error('hand_n', R.J('hand_n').map(Math.round), 'g', g.map(Math.round), 'tip', tip.map(Math.round), 'hf', hf.map(Math.round), fp.map(Math.round));
  PV.flipCard(C); return C.svg();
};
