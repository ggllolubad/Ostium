'use strict';
// Rat Swarm (al_rat_swarm). Chain: the alchemist plays a rat-catcher's pipe -> out from under his coat the rats come
// in a swarm, a river of them along the floor, all following the tune -> they run the length of the line, one or two
// at the feet of every foe -> on the nearest foe they heap up and climb, the first already on its shoulder (Apply 1
// Toxin to every foe, then 3 more to the target). Not the Rat Bag (a sack carried low, rats spilling in a file from a
// split seam): here no sack, the piper's tune, and a crowded swarm.
// Stance PIPE (new): full figure, head bowed a little over the pipe; near fist at the mouth on the pipe, far fist
// further down it; the pipe runs forward and down from his lips.
// Anchors: the floor line y = 560 (raised so the swarm has floor to run on); his feet measured onto it; the pipe's mouthpiece is set at his measured mouth and
// runs forward-down at a set angle; both fists are solved onto points along it, and the pipe is then laid THROUGH the
// two measured fists from the mouth; the rats on the floor sit on the floor line (feet on it), the climbing rats
// inside the near foe's drawn outline (frontAt), the shoulder rat on its measured edge.
// Layers: floor shadows -> the foes -> the climbing rats on the near foe -> foe eyes -> the alchemist -> the pipe -> his
// fists again round it -> the swarm on the floor, back rows first (the near rows pass in front of his boots and the
// foes' hems).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
const A2 = require('../parts_al2');
module.exports = () => {
  const C = hy.card('al_rat_swarm', { land: [560, 330] });
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 560;
  // ---- the foes in a line; the near one the target
  const xs = [590, 790, 980];
  xs.forEach((x, i) => P.ground(C, x, 170, floorY + 4, 0.45));
  const F2 = hy.foe(C, 'stand', { at: [xs[2], floorY + 10], h: 360, near: [[-104, -340], [-52, -430]], far: [[96, -340], [118, -240]] });
  const F1 = hy.foe(C, 'stand', { at: [xs[1], floorY + 10], h: 390, near: [[-88, -320], [-10, -330]], far: [[104, -390], [138, -490]] });
  const F0 = hy.foe(C, 'recoil', { at: [xs[0], floorY + 10], h: 380, far: [[92, -330], [40, -250]] });
  // the rats climbing the near foe: up its front, head up, clinging; one on its shoulder
  const fr = (y, t) => { const a = A.frontAt(F0, y), b = A.frontAt(F0, y, true); return [a.p[0] + (b.p[0] - a.p[0]) * t, y]; };
  for (const [y, t, a, k] of [[floorY - 96, 0.34, -70, 0.46], [floorY - 190, 0.56, -62, 0.42]]) A.rat(C, fr(y, t), a, k, { leap: true });
  { const sh = A.frontAt(F0, F0.head[1] + 70, true); A.rat(C, [sh.p[0] - 34, sh.p[1] - 10], -28, 0.4, { flip: true, leap: false }); }
  [F0, F1, F2].forEach(F => A.foeEyes(C, F));
  // ---- the alchemist at the left, piping
  const scale = 0.9, base = { head: 10, torso: 2 }, o0 = { scale, hide: ['flask'], hand: 'hand_n' };
  const R00 = A.hero(C, base, Object.assign({ at: [190, 400] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 8;
  const o = Object.assign({ at: [190, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), m0 = R0.mouth(), hip = R0.J('pelvis');
  const pa = 38 * Math.PI / 180, pu = [Math.cos(pa), Math.sin(pa)], along = d => [m0[0] + pu[0] * d, m0[1] + pu[1] * d];
  const bn = A.reach(C, base, 'n', along(40), Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const bf = A.reach(C, bn.pose, 'f', along(96), Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, bf.pose, o), nf = R.fist('n'), ff = R.fist('f'), m = R.mouth();
  require('fs').appendFileSync(dbg, `rats bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} mouth ${m.map(Math.round)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)}\n`);
  P.ground(C, hip[0], 190, floorY + 4, 0.55);
  R.put(); for (const [sd, to] of [['f', 0.8], ['n', 0.6]]) A2.elbowSleeve(C, R, sd, { from: 0.25, to });
  // the pipe: from his lips through both measured fists, on to a flared bell
  const v = [ff[0] - m[0], ff[1] - m[1]], vl = Math.hypot(v[0], v[1]), vu = [v[0] / vl, v[1] / vl], bell = [m[0] + vu[0] * (vl + 70), m[1] + vu[1] * (vl + 70)];
  A.tube(C, [[m[0] - vu[0] * 4, m[1] - vu[1] * 4], nf, ff, [bell[0] - vu[0] * 16, bell[1] - vu[1] * 16]], 8, 11, { col: '#8a5a30', dark: '#2a160a', lite: '#d8a470', spec: '#ffe8c8', w: 2.4, bands: 10 });
  { const n = [-vu[1], vu[0]], b0 = [bell[0] - vu[0] * 18, bell[1] - vu[1] * 18];
    C.raw(`<path d="${smooth([[b0[0] + n[0] * 6, b0[1] + n[1] * 6], [bell[0] + n[0] * 15, bell[1] + n[1] * 15], [bell[0] + vu[0] * 3 + n[0] * 4, bell[1] + vu[1] * 3 + n[1] * 4], [bell[0] + vu[0] * 3 - n[0] * 4, bell[1] + vu[1] * 3 - n[1] * 4], [bell[0] - n[0] * 15, bell[1] - n[1] * 15], [b0[0] - n[0] * 6, b0[1] - n[1] * 6]], true, 0.5)}" fill="#a06a38" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${f(bell[0])}" cy="${f(bell[1])}" rx="5" ry="15" transform="rotate(${f(Math.atan2(vu[1], vu[0]) * 180 / Math.PI)} ${f(bell[0])} ${f(bell[1])})" fill="#2a160a" stroke="${INK}" stroke-width="2"/>`);
    for (const d of [vl * 0.62, vl * 1.2, vl * 1.36]) { const q = [m[0] + vu[0] * d, m[1] + vu[1] * d]; C.raw(`<ellipse cx="${f(q[0] - n[0] * 3)}" cy="${f(q[1] - n[1] * 3)}" rx="2.6" ry="2" fill="#1a0c04"/>`); } }
  require('../rig').rigFig(C, 'alchemist', bf.pose, { at: o.at, scale, rot: C.tilt, hide: o.hide, only: ['hand_n', 'hand_f'] });
  // ---- the swarm along the floor: from under his coat to the foes, thick near the target, thinning past it
  const rats = [];
  // three rows in depth (the far row smaller and higher), crowded and overlapping, never two alike in angle and gait
  for (let k = 0; k < 24; k++) { const t = Math.pow(k / 23, 0.9), x = hip[0] + 60 + t * (xs[2] + 40 - hip[0] - 60) + (r() - 0.5) * 50;
    if (x > xs[0] + 110 && r() < 0.5) continue;
    const row = k % 3, y = floorY - 14 + row * 22 + (r() - 0.5) * 6, kk = 0.4 + row * 0.1 + r() * 0.04; const u = r(); rats.push([x, y, kk, u < 0.25 ? -22 - r() * 18 : (r() - 0.5) * 16, r() < 0.65, u > 0.9]); }   // some scrambling over the others, one or two turned back
  // a heap at the target's foot: rats over rats, the top ones scrambling up its hem
  for (const [dx, dy, a, kk] of [[-110, 4, -10, 0.5], [-56, -20, -34, 0.46], [-150, 14, -4, 0.56], [-80, -46, -52, 0.42]]) rats.push([xs[0] + dx, floorY + dy, kk, a, true]);
  rats.sort((p, q) => p[2] - q[2]).forEach(([x, y, kk, a, leap, back]) => A.rat(C, [x, y - 30 * kk], back ? -a : a, kk, { leap, flip: !!back }));
  return C.svg();
};
