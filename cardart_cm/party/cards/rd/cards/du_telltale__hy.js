'use strict';
// Telltale (hybrid): no blade and no blow: the bloodletter flicks two fingers at the foe and a smear of blood flies off
// them and lands on its hood, a red mark with thin threads hanging from it, for every cut after to find.
const hy = require('../hy');
const { smooth } = require('../kit');
module.exports = () => {
  const C = hy.card('du_telltale', { land: [820, 230] });
  const F = hy.foe(C, 'stand', { at: [880, 610], h: 520 });
  const pose = { torso: 4, head: -4, upperarm_n: -58, forearm_n: 6, hand_n: -26, upperarm_f: 10, forearm_f: -10, thigh_n: -18, shin_n: 14, thigh_f: 16, shin_f: 2, cape: -16 };
  const R = hy.heroProbe(C, 'duelist_bloodletter', pose, { at: [300, 420], scale: 1.0, hide: ['rapier', 'dagger'], hand: 'hand_n' });
  R.draw();
  // two gloved fingers straight out of the fist, the other two curled under it
  const el = R.J('forearm_n'), wr = R.J('hand_n'), d0 = [wr[0] - el[0], wr[1] - el[1]], L0 = Math.hypot(d0[0], d0[1]), u0 = [d0[0] / L0, d0[1] / L0];
  const tA = -0.42, u = [u0[0] * Math.cos(tA) - u0[1] * Math.sin(tA), u0[0] * Math.sin(tA) + u0[1] * Math.cos(tA)], n = [-u[1], u[0]];
  const kn = R.most('hand_n', u), base = [kn[0] - u[0] * 16 - n[0] * 4, kn[1] - u[1] * 16 - n[1] * 4];
  for (const [o, len] of [[-9, 52], [8, 58]]) { const a = [base[0] + n[0] * o, base[1] + n[1] * o], b = [a[0] + u[0] * len, a[1] + u[1] * len];
    C.cel(require('../kit').capsule(a, b, 9, 7.5), '#3a2a24', { w: 3.5, rough: false }); }
  const tipF = [base[0] + u[0] * 60, base[1] + u[1] * 60];
  // the flick's path: a thin arc of droplets from the fingertips rising and falling onto the hood
  const mk = [F.head[0] - 10, F.head[1] - 50], mid = [(tipF[0] + mk[0]) / 2, Math.min(tipF[1], mk[1]) - 90];
  const bez = t => [(1 - t) * (1 - t) * tipF[0] + 2 * (1 - t) * t * mid[0] + t * t * mk[0], (1 - t) * (1 - t) * tipF[1] + 2 * (1 - t) * t * mid[1] + t * t * mk[1]];
  for (let i = 0; i < 10; i++) { const t = 0.06 + i * 0.085, p = bez(t), q = bez(t + 0.02), dv = [q[0] - p[0], q[1] - p[1]];
    C.drops([[p[0], p[1], 0.4 + i * 0.05]], '#a8160e', { r: 8, dir: dv }); }
  // the mark: a smear across the hood's front, and threads of blood hanging from it, each ending in a bead
  const sm = smooth([[mk[0] - 30, mk[1] + 8], [mk[0] - 14, mk[1] - 8], [mk[0] + 18, mk[1] - 12], [mk[0] + 34, mk[1] - 2], [mk[0] + 14, mk[1] + 8], [mk[0] - 10, mk[1] + 14]], true, 0.7);
  C.fill(sm, '#a8160e', 1, 'stroke="#140604" stroke-width="2.4" stroke-linejoin="round"');
  for (const [dx, len] of [[-24, 64], [-12, 104], [22, 34], [30, 58]]) { const x = mk[0] + dx, y = mk[1] + 8 + Math.abs(dx) * 0.1;
    C.line(`M${x},${y}C${x + 2},${y + len * 0.4} ${x - 2},${y + len * 0.7} ${x + 1},${y + len}`, { w: 2.6, col: '#a8160e' });
    C.raw(`<circle cx="${x + 1}" cy="${y + len + 3}" r="3.6" fill="#a8160e" stroke="#140604" stroke-width="1.6"/>`); }
  return C.svg();
};
