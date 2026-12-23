'use strict';
// Blood Debt (blood_debt_token; new picture HX2, 2026-12-22; before: a stick on the forearm in ey). Close, in the vault where a hundred years of tally sticks lie tied in their racks. Her own debt is bound to her upper arm with the bandage of an old hurt from the fight -> the wound under it has opened again (it comes due when she can least afford it): the blood soaks through the linen into the newest notch, close by it; the older ones are dry. She looks at it, grey and tired.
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
  const nt = [0.44, 0.515, 0.59, 0.665, 0.74, 0.815, 0.89].map((t, i) => [t, 11 + (i % 2), 0.17 + (i % 3) * 0.015]), P0 = N.tallyRod(C, en, st, 48, nt.map(([t, z, d]) => [1 - t, z, d]), 5), P = (t, o) => P0(1 - t, o);
  const HZ = require('../parts_hxz');
  HZ.underShawl(C, R, [[92, -46], [100, -16], [86, 20], [58, 58], [28, 92], [-10, 110]].map(p => [sh[0] + p[0], sh[1] + p[1]]), arm, s, { dx: -6, dy: 4, rim: lit }, { into: [-0.82, -0.57], deep: 62, ext: 6, w: 7, top: [0.3, 1.0], both: 1.1 });
  // it has opened again: the linen drenched, the blood on its way along the stick, notch by notch, and off its end
  HZ.linenTurns(C, q, [[0.42, 0.53, 0.05], [0.63, 0.74, -0.06], [0.52, 0.65, 0.03]], { s, soaks: [[0.66, 0.05, 30, 25], [0.5, 0.45, 15, 12]], bump: [-0.1, 0.34] });
  // only the newest notch, close by the bandage, keeps a small dark stain; the older ones are dry wood: narrow shallow cuts at even distance in a straight edge (wide teeth made a saw of it). Nothing falls on the forearm: the drops come off the linen at the elbow
  { const [t, z, d] = nt[0], e = z / L; C.raw(`<path d="${N.S([P(t - e * 0.4, 0.94), P(t, 1.0 - 2 * d), P(t + e * 0.55, 0.94), P(t + e * 0.3, 0.52), P(t - e * 0.1, 0.42), P(t - e * 0.4, 0.6)], 0.7)}" fill="#4c1a10" opacity="0.8" filter="url(#soft1)"/>`); }
  { const g = q(0.7, 1.02); Z.trickle(C, [[g[0], g[1] - 5], [g[0] + 1, g[1] + 8], [g[0] - 1, g[1] + 20]], 5.6, 50, { bead: true }); H.bloodDrop(C, [g[0], g[1] + 44], 3.6); }
  PV.flipCard(C); return C.svg();
};
