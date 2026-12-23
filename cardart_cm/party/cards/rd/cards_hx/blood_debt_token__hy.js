'use strict';
// Blood Debt (blood_debt_token; new picture HX2, 2026-12-22; before: a stick on the forearm in ey). Close, in the vault where a hundred years of tally sticks lie tied in their racks. Her own debt is bound to her upper arm with the bandage of an old hurt from the fight -> the wound under it has opened again (it comes due when she can least afford it): the blood soaks through the linen, runs along the stick from notch to notch, fills each one and falls from its end. She looks at it, grey and tired.
// No blade, no cut shown. Anchor: the stick along the upper arm. Layers: vault -> her -> bare arm -> stick -> bandage -> blood.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), E6 = require('../parts_el6'), Z = require('../parts_hxt'), PV = require('../parts_pv'), X = require('../parts_x1'), N = require('../parts_hxu'), { hy } = K;
module.exports = () => {
  const C = hy.card('blood_debt_token', { land: [520, 380] }), lit = '#ffd090', sk = J.SK || '#b8967a'; N.tallyStore(C);
  const s = 2.36, o = { at: [196, 694], scale: s, hide: ['pin', 'poppet', 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = U.fit(C, 'hexweaver', { drained: true, torso: 4, head: 24 }, o, {});
  const sh = R.J('upperarm_n'), el = [sh[0] + 208, sh[1] + 118], wr = [el[0] + 212, el[1] + 90], arm = Z.bareArm(C, R, s, sh, el, wr, { sleeve: 0, w: 1.04, cap: 18, seed: 6 }), q = arm.at;
  J.litClean(C, R, { dx: -6, dy: 4, rim: lit });
  X.tableTop(C, 480, 626, { col: ['#2c1c12', '#7c5838', '#3a2618'] }); C.raw(`<ellipse cx="${wr[0] + 30}" cy="${wr[1] + 34}" rx="150" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
  J.litClean(C, { draw() { arm.put(); N.shawlCap(C, sh, el, s, { cap: 18 }); } }, { dx: -3, dy: 3, rim: lit }); N.armMend(C, q, { col: '#a89880', R: 12 });
  J.plain(C, () => E6.hand6(C, [wr[0] - 2, wr[1]], 10, 0.86, { sk, light: 0, side: 1, fg: { thumb: { d: -26, b: [16] }, index: { d: -6, b: [10, 12] }, middle: { d: 0, b: [10, 12] }, ring: { d: 6, b: [8, 12] }, little: { d: 13, b: [6, 10] } } }).draw());
  J.wristRag2(C, wr, 20, 28);
  // the stick, bound to the upper arm, its notched edge up, its long end standing free past the elbow
  const st = q(0.1, -0.1), an = 17 * Math.PI / 180, L = 408, en = [st[0] + Math.cos(an) * L, st[1] + Math.sin(an) * L];
  C.raw(`<path d="M${q(0.1, 0.5).join()}L${q(1.0, 0.1).join()}" stroke="#000" stroke-width="26" opacity="0.4" filter="url(#soft)"/>`);
  const nt = [[0.6, 24, 0.44], [0.685, 17, 0.3], [0.75, 27, 0.52], [0.86, 19, 0.36], [0.93, 23, 0.46]], P0 = N.tallyRod(C, en, st, 48, nt.map(([t, z, d]) => [1 - t, z, d]), 5), P = (t, o) => P0(1 - t, o);
  const tn = [[0.3, 0.02, 0.085], [0.39, -0.04, 0.08], [0.62, 0.03, 0.085], [0.71, -0.03, 0.08]]; Z.turns(C, q, tn);
  // it has opened again: the linen drenched, the blood on its way along the stick, notch by notch, and off its end
  { const id = 'ln' + C.id_(), d = (t0, t1) => 'M' + [q(t0, -0.95), q(t1, -0.95), q(t1 + 0.02, 0), q(t1, 0.95), q(t0, 0.95), q(t0 + 0.02, 0)].map(p => p.join()).join('L') + 'Z'; C.def(`<clipPath id="${id}"><path d="${d(0.25, 0.44)}${d(0.57, 0.75)}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); N.stain(C, q(0.68, 0.0), 46, 38, 5, 30); N.stain(C, q(0.41, 0.42), 26, 20, 8, 30); C.raw('</g>'); }
  N.unevenRun(C, [P(0.44, 0.2), P(0.56, 0.6), P(0.64, 0.42), P(0.7, 0.66), P(0.76, 0.3)], [[0, 10], [0.4, 13], [0.7, 7], [1, 9]], 3); N.unevenRun(C, [P(0.74, 0.2), P(0.82, 0.5), P(0.88, 0.36), P(0.94, 0.6), P(0.995, 0.3)], [[0, 6], [0.3, 11], [0.6, 6], [1, 9]], 4);
  for (const [t, z, d] of nt) { const l = L, e = z / l; C.raw(`<path d="${N.S([P(t - e * 0.44, 0.78), P(t - e * 0.1, 1.0 - 2 * d), P(t + e * 0.3, 0.8), P(t + e * 0.1, 0.4), P(t - e * 0.2, 0.45)], 0.6)}" fill="#a4180f"/>`); }
  for (const [t, o0, o1, w, k] of [[0.61, 0.1, -1.25, 8, 1], [0.75, -0.1, -1.7, 9.5, 2], [0.875, 0.2, -0.7, 7, 3], [0.94, 0.0, -1.5, 8, 4]]) { const a1 = P(t, o0), l = (o0 - o1) * 24; Z.trickle(C, [a1, [a1[0] - 2, a1[1] + l * 0.4], [a1[0] + 2, a1[1] + l * 0.75], [a1[0], a1[1] + l]], w, k + 3, { bead: true }); }
  { const b = P(1.0, -0.2); Z.trickle(C, [[b[0], b[1] - 6], [b[0] + 2, b[1] + 14], [b[0], b[1] + 34]], 8, 70, { bead: true }); }
  { const g = q(0.7, 1.02); Z.trickle(C, [[g[0], g[1] - 5], [g[0] + 1, g[1] + 10], [g[0] - 1, g[1] + 26]], 7.5, 50, { bead: true }); }
  PV.flipCard(C); return C.svg();
};
