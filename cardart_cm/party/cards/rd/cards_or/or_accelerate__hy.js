'use strict';
// Whip (urgent2 2026-12-22). A post road at evening. A foe bars it with its sword up -> from the verge she sends the long whip out over everybody's heads: it cracks round the raised BLADE and jerks it aside -> the stroke is held up, and the Duelist and the Bulwark go surging past under it, down the road.
// The lash is on the steel, a good way above the foe. Anchor: the coil on the blade. Layers: sky, inn, road -> foe, sword -> lash -> her, handle -> the two running.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_accelerate', { land: [560, 260] }), L = [470, 330], lit = '#ffd4a4'; Y.postRoad(C);
  const wr = [622, 226], a = -76, l = 186, u = [Math.cos(a / 57.2958), Math.sin(a / 57.2958)], B = d => [wr[0] + u[0] * d, wr[1] + u[1] * d];
  const M = Y.foe(C, [[520, 538], [528, 462], [530, 388], [520, 322], [506, 284]], 0.62, 1, { L: [420, 300], lit, eyes: 'wide', seed: 5, head: -10 }); M.arm([500, 336], [452, 390], [424, 344], 'open', true);
  const lash = [[414, 142], [470, 82], [520, 62], [576, 80], [B(124)[0] - 6, B(124)[1] + 4]];
  M.arm([548, 332], [614, 320], wr, null); W.sword(C, wr, B(l), { w: 11 }); M.grip(wr, a);
  Y.whipLash(C, lash, 6.5, 4.6); for (const d of [116, 126, 136]) { const p = B(d), n = [-u[1], u[0]]; X.line(C, [[p[0] - n[0] * 15, p[1] - n[1] * 15 + 4], [p[0], p[1] + 5], [p[0] + n[0] * 15, p[1] + n[1] * 15 - 3]], 13, INK); X.line(C, [[p[0] - n[0] * 15, p[1] - n[1] * 15 + 4], [p[0], p[1] + 5], [p[0] + n[0] * 15, p[1] + n[1] * 15 - 3]], 8, '#6a4028'); X.line(C, [[p[0] - n[0] * 13, p[1] - n[1] * 13 + 2], [p[0], p[1] + 3], [p[0] + n[0] * 12, p[1] + n[1] * 12 - 5]], 2, '#ffdca8', 0.8); }
  { const p = B(136); Y.whipLash(C, [[p[0] + 14, p[1] - 2], [p[0] + 50, p[1] - 22], [p[0] + 74, p[1] + 4], [p[0] + 104, p[1] - 14]], 4, 1.4, { n: 40 }); const e = [p[0] + 106, p[1] - 15]; for (let i = 0; i < 7; i++) { const t = (i * 51 - 150) / 57.3; X.line(C, [[e[0] + Math.cos(t) * 12, e[1] + Math.sin(t) * 12], [e[0] + Math.cos(t) * (26 + (i % 3) * 9), e[1] + Math.sin(t) * (26 + (i % 3) * 9)]], 4.4, '#fff6dc', 0.95); } }
  // her, on the verge
  const g = [368, 196], o = { at: [150, 470], scale: 1.18 }, R = O.orac(C, 'oracle_chronomancer', { torso: 2, head: -4 }, o, { n: [236, 400], f: g }); R.draw(); A.tube(C, [[346, 218], [382, 180], [416, 140]], 17, 13, { col: '#5a3420', dark: '#1a0c06', lite: '#e8b080', w: 4 }); for (const t of [0.52, 0.74, 0.92]) { const p = [346 + 70 * t, 218 - 78 * t]; X.line(C, [[p[0] - 8, p[1] - 6], [p[0] + 8, p[1] + 7]], 4, '#c8a064'); } R.topF();
  // the two who go past
  const him = W.him(C, { torso: 14, head: 0 }, { at: [1000, 318], scale: 0.66, feet: { n: [1070, 494], f: [908, 482] } }, { n: { to: [1078, 268], grip: -64, mace: true }, f: { to: [1072, 320], grip: 0 } }); C.raw('<ellipse cx="976" cy="534" rx="130" ry="13" fill="#000" opacity="0.5" filter="url(#soft)"/>'); him.draw();
  const hg = [914, 330], o2 = { at: [790, 370], scale: 0.82, hide: ['rapier', 'dagger'] }, D = U.fit(C, 'duelist', { torso: 26, head: -12, cape: 12, sash: 30 }, o2, { n: hg, f: [716, 350], feet: { n: [880, 562], f: [668, 536] }, heel: { f: 30 } }); C.raw('<ellipse cx="820" cy="606" rx="140" ry="13" fill="#000" opacity="0.55" filter="url(#soft)"/>'); K.lit(C, () => D.draw(), { dx: -5, dy: 3, rim: lit }); U.rapier(C, hg, -70, 176, { k: 0.95 }); D.top(['hand_n']);
  for (const [x, y, w] of [[640, 566, 60], [600, 590, 80], [690, 596, 50]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="13" fill="#f0c8a0" opacity="0.5" filter="url(#soft)"/>`); for (const [x, y, z] of [[600, 470, 60], [620, 500, 80], [590, 530, 70]]) X.line(C, [[x + 60, y], [x + 60 - z * 0.5, y + 1]], 3.4, '#ffe8c4', 0.55);
  PV.flipCard(C); return C.svg();
};
