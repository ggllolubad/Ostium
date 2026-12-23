'use strict';
// Blood Debt (blood_debt_token; new picture HX2, 2026-12-22; before: a stick on the forearm in ey). Close, in the vault where a hundred years of tally sticks lie tied in their racks. Her own debt is bound to her upper arm with the bandage of an old hurt from the fight -> the wound under it has opened again (it comes due when she can least afford it): the blood soaks through the linen, runs along the stick from notch to notch, fills each one and falls from its end. She looks at it, grey and tired.
// No blade, no cut shown. Anchor: the stick along the upper arm. Layers: vault -> her -> bare arm -> stick -> bandage -> blood.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), E6 = require('../parts_el6'), Z = require('../parts_hxt'), PV = require('../parts_pv'), X = require('../parts_x1'), N = require('../parts_hxu'), { hy } = K;
module.exports = () => {
  const C = hy.card('blood_debt_token', { land: [520, 380] }), lit = '#ffd090', sk = J.SK || '#b8967a'; N.tallyStore(C);
  const s = 2.36, o = { at: [196, 694], scale: s, hide: ['pin', 'poppet', 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = U.fit(C, 'hexweaver', { drained: true, torso: 4, head: 24 }, o, {});
  const sh = R.J('upperarm_n'), el = [sh[0] + 200, sh[1] + 142], wr = [el[0] + 220, el[1] + 66], arm = Z.bareArm(C, R, s, sh, el, wr, { sleeve: 0, w: 1.04, cap: 18, seed: 6 }), q = arm.at;
  J.litClean(C, R, { dx: -6, dy: 4, rim: lit });
  X.tableTop(C, 480, 626, { col: ['#2c1c12', '#7c5838', '#3a2618'] }); C.raw(`<ellipse cx="${wr[0] + 30}" cy="${wr[1] + 34}" rx="150" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
  J.litClean(C, { draw: () => arm.put() }, { dx: -3, dy: 3, rim: lit }); N.armMend(C, q, { col: '#a89880', R: 12 });
  J.plain(C, () => E6.hand6(C, [wr[0] - 2, wr[1]], 10, 0.86, { sk, light: 0, side: 1, fg: { thumb: { d: -26, b: [16] }, index: { d: -6, b: [10, 12] }, middle: { d: 0, b: [10, 12] }, ring: { d: 6, b: [8, 12] }, little: { d: 13, b: [6, 10] } } }).draw());
  J.wristRag2(C, wr, 20, 28);
  // the stick, bound to the upper arm, its notched edge up, its long end standing free past the elbow
  const an = 9 * Math.PI / 180, L = 352, bd = q(0.62, -0.12), st = [bd[0] - Math.cos(an) * 74, bd[1] - Math.sin(an) * 74], en = [st[0] + Math.cos(an) * L, st[1] + Math.sin(an) * L];
  C.raw(`<path d="M${q(0.45, 0.4).join()}L${q(1.0, 0.1).join()}" stroke="#000" stroke-width="26" opacity="0.4" filter="url(#soft)"/>`);
  const nt = [[0.6, 24, 0.44], [0.685, 17, 0.3], [0.75, 27, 0.52], [0.86, 19, 0.36], [0.93, 23, 0.46]], P0 = N.tallyRod(C, en, st, 48, nt.map(([t, z, d]) => [1 - t, z, d]), 5), P = (t, o) => P0(1 - t, o);
  const HZ = require('../parts_hxz');
  HZ.underShawl(C, R, [[92, -46], [100, -16], [86, 20], [58, 58], [28, 92], [-10, 110]].map(p => [sh[0] + p[0], sh[1] + p[1]]), arm, s, { dx: -6, dy: 4, rim: lit }, { into: [-0.82, -0.57], deep: 62, ext: 6, w: 7, top: [0.3, 1.0], both: 1.1 });
  // it has opened again: the linen drenched, the blood on its way along the stick, notch by notch, and off its end
  HZ.linenTurns(C, q, [[0.42, 0.53, 0.05], [0.63, 0.74, -0.06], [0.52, 0.65, 0.03]], { s, soaks: [[0.66, 0.05, 30, 25], [0.5, 0.45, 15, 12]], bump: [-0.1, 0.34] });
  // it has sunk into the wood: a stain from the linen along the stick, a thin broken film in it; it stands in the notches and drops from two of them and from the linen
  HZ.soakRun(C, [P(0.27, 0.05), P(0.4, 0.22), P(0.54, 0.36), P(0.68, 0.3), P(0.82, 0.38), P(0.97, 0.3)], 13, [[0.2, 0.27], [0.45, 0.5], [0.66, 0.74], [0.88, 0.91]], { seed: 6 });
  nt.forEach(([t, z, d], i) => { const e = z / L, h = [1, 0.75, 1, 0.6, 0.85][i], q = [P(t - e * 0.36 * h, 0.8), P(t - e * 0.06, 1.02 - 2 * d), P(t + e * 0.34 * h, 0.82), P(t + e * 0.12, 0.62), P(t - e * 0.1, 0.66)]; C.raw(`<path d="${N.S(q, 0.5)}" fill="#7a150e"/>`); H.line(C, [P(t - e * 0.02, 1.0 - 2 * d + 0.12), P(t + e * 0.2 * h, 0.76)], 1.5, '#d8705c', 0.6); C.raw(`<path d="${N.S([P(t - e * 0.1, 1.0 - 2 * d), P(t + e * 0.08, 1.0 - 2 * d), P(t + e * 0.05, 0.3 - d * 0.5), P(t - e * 0.04, 0.34 - d * 0.4)], 0.6)}" fill="#7a150e" opacity="0.85"/>`); });
  for (const [t, o0, l, w, k] of [[0.75, -0.55, 21, 5.4, 2], [0.93, -0.6, 13, 4.6, 4]]) { const a1 = P(t, o0); Z.trickle(C, [a1, [a1[0] - 1, a1[1] + l * 0.4], [a1[0] + 1, a1[1] + l * 0.75], [a1[0], a1[1] + l]], w, k + 3, { bead: true }); }
  { const g = q(0.7, 1.02); Z.trickle(C, [[g[0], g[1] - 5], [g[0] + 1, g[1] + 8], [g[0] - 1, g[1] + 20]], 5.6, 50, { bead: true }); }
  PV.flipCard(C); return C.svg();
};
