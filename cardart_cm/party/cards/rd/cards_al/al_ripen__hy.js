'use strict';
// Overripe (al_ripen). Chain: the alchemist stands back with his arms folded, waiting (a plague is a harvest) -> on the
// middle foe the buboes have swollen to twice their size, tight and glossy as overripe fruit, the biggest split and
// running -> the reek of it drifts off the split to the foes either side -> they double over, coughing (Double the
// target's Toxin; copy it to the foes beside it).
// Stance FOLD (2nd and last; Red Work is the first, waist up): full figure, upright, small at the left; both forearms
// folded level across the chest.
// Anchors: the floor line y = 598; his feet measured onto it; the foes stand on it; the buboes are laid inside the
// target's drawn outline, the biggest at its measured chest moved in from its front edge (frontAt); the reek starts
// at the split's measured head and ends at each neighbour's measured head (where the cough comes from).
// Layers: floor shadows -> the three foes -> the buboes on the middle one (largest last) -> the run from the split ->
// the reek to each side -> the coughs -> foe eyes -> the alchemist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('al_ripen', { land: [660, 260] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  // ---- the foes: the target in the middle, big; its neighbours doubled over coughing
  const xs = [462, 676, 912];
  [[xs[0], 160], [xs[1], 230], [xs[2], 160]].forEach(([x, w]) => P.ground(C, x, w, floorY + 4, 0.45));
  const FL = hy.foe(C, 'doubled', { at: [xs[0], floorY + 10], h: 350 });
  const FR = hy.foe(C, 'doubled', { at: [xs[2], floorY + 10], h: 350 });
  const F = hy.foe(C, 'stand', { at: [xs[1], floorY + 10], h: 500 });
  // the buboes: a cluster over its chest and shoulder like fruit gone too far, the biggest split open
  // a point inside the drawn body at height y, t of the way from its front edge to its back edge
  const inside = (y, t) => { const a = A.frontAt(F, y), b = A.frontAt(F, y, true); return [a.p[0] + (b.p[0] - a.p[0]) * t, y]; };
  const c0 = inside(F.chest[1] - 4, 0.42);
  const small = [[-60, 0.72, 19, 0.5], [74, 0.3, 26, 0.6], [40, 0.8, 17, 0.4], [-86, 0.3, 15, 0.3], [140, 0.62, 18, 0.4], [118, 0.18, 13, 0.3]];
  for (const [dy, t, rr, rp] of small) { const q = inside(c0[1] + dy, t), a = A.frontAt(F, q[1]), b = A.frontAt(F, q[1], true), w = Math.abs(b.p[0] - a.p[0]);
    if (w > rr * 2.4) A.bubo(C, [Math.min(Math.max(q[0], Math.min(a.p[0], b.p[0]) + rr * 1.1), Math.max(a.p[0], b.p[0]) - rr * 1.1), q[1]], rr, { ripe: rp, lx: -1, sq: 0.92, a: (r() - 0.5) * 30 }); }
  const B = A.bubo(C, c0, 46, { ripe: 1, lx: -1, sq: 0.95, a: -6 });
  // it runs from the split
  A.run(C, [B.head[0] + 4, B.head[1] + 6], 58, 4.5, { body: '#c8a830', core: '#fff0a0' });   // thin: a fat run read as a tongue
  // ---- the reek: off the split, drifting to each neighbour's hood
  const RK = { col: '#c4bc6a', shade: '#4a4418', op: 0.7 };
  const hl = [FL.head[0] + 10, FL.head[1] - 6], hr = [FR.head[0] - 10, FR.head[1] - 6];
  S.smoke(C, [[B.head[0] - 10, B.head[1] - 8], [B.head[0] - 90, B.head[1] - 30], [hl[0] + 40, hl[1] - 30]], 26, RK);
  S.smoke(C, [[B.head[0] + 10, B.head[1] - 10], [B.head[0] + 80, B.head[1] - 34], [hr[0] - 10, hr[1] - 36]], 26, RK);
  // each neighbour has caught it: a first small swelling on its back
  for (const Fx of [FL, FR]) { const y = Fx.head[1] + 70, a2 = A.frontAt(Fx, y), b2 = A.frontAt(Fx, y, true); A.bubo(C, [a2.p[0] + (b2.p[0] - a2.p[0]) * 0.6, y], 14, { ripe: 0.2, lx: -1, sq: 0.9 }); }
  // the coughs: a short spray of spittle and a puff out of each bowed hood's front
  for (const [Fx, dir] of [[FL, -1], [FR, -1]]) { const m = [Fx.head[0] - 24, Fx.head[1] + 22];
    P.puffs(C, [m[0] - 20, m[1] + 10], 28, { n: 3, w: 30, op: 0.55, col: '#c8cc9a', shade: '#6a7040', drift: -0.6 });
    for (let k = 0; k < 4; k++) A.bead(C, [m[0] - 18 - r() * 40, m[1] + 4 + r() * 26], 1.8 + r() * 1.4, [-1, 0.4], { body: '#c8cc9a', core: '#ffffff', shade: '#6a7040' }); }
  [FL, F, FR].forEach(Fx => A.foeEyes(C, Fx));
  // ---- the alchemist, full figure at the left, arms folded, watching
  const scale = 0.84, base = { head: 2, torso: -3 }, o0 = { scale, hide: ['flask'], hand: 'hand_n' };
  const R00 = A.hero(C, base, Object.assign({ at: [170, 400] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 8;
  const o = Object.assign({ at: [170, 400 + floorY - low] }, o0), sh0 = A.hero(C, base, o).J('upperarm_n');
  const bf = A.reach(C, base, 'f', [sh0[0] + 46 * scale / 1.0, sh0[1] + 110 * scale], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [sh0[0] + 108 * scale, sh0[1] + 118 * scale], Object.assign({ bend: [-160, -60] }, o), { ua: [-180, 180, 3], fa: [-170, 60, 3] });
  const R = A.hero(C, bn.pose, o), hip = R.J('pelvis');
  P.ground(C, hip[0], 170, floorY + 4, 0.55);
  R.put();
  require('fs').appendFileSync(dbg, `ripen bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} c0 ${c0.map(Math.round)} head ${B.head.map(Math.round)} FL ${FL.head.map(Math.round)} FR ${FR.head.map(Math.round)}\n`);
  return C.svg();
};
