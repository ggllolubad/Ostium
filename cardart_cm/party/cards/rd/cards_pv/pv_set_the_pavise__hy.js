'use strict';
// Set the Pavise. Wide, no foe. Chain: the Pursuivant, bow slung (hidden), leans his weight down on the top of his
// pavise with both fists -> its iron foot spike is driven into the ground, clods of earth thrown up round its foot ->
// it stands before him and the Duelist, who crouches behind its right half, only his head over the rim, clear of the Pursuivant, its painted face toward the foes off the
// right edge (Block for both).
// 3D: the pavise stands a stride before him, face toward the foes (and turned to us), as in pv_pavise; its top is under
// his fists. The Duelist crouches on the near side of its left edge, lower than its top, his red sash and pale shirt
// against the Pursuivant's black leather (a clear value gap). Anchors: both fists solved onto the pavise's measured top
// edge; the Duelist's feet on the floor line.
// Layers: floor (fades) -> clods behind -> figure (bow and slung pavise hidden) -> pavise -> fists over its top ->
// Duelist -> clods in front, the spike's dirt heap.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_set_the_pavise', { land: [880, 180] });
  P.inkDefs(C);
  const floorY = 600; S.floorFade(C, 490, { col: '#3e3226', op: 0.85, band: 90 });
  const s = 0.82, base = { torso: 34, head: 4, thigh_f: -34, shin_f: 24, thigh_n: 14, shin_n: 4 }, o = { at: [230, 360], scale: s, hide: ['crossbow'], skip: [A.RUN.pavise, A.RUN.guige] };
  const R0 = A.hero(C, base, o), pv = R0.J('torso');
  // the pavise: its top a little below his chest, a stride ahead
  const Wp = 2.4 * 101.28 * s * 0.97, xL = pv[0] + 165, topY = floorY - 3.9 * 101.28 * s * 0.92, rimY = x => topY + (x - xL) * 0.035;
  const rn = A.reach(C, base, 'n', [xL + Wp * 0.12, rimY(xL + Wp * 0.12) + 4], o, { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const rf = A.reach(C, rn.pose, 'f', [xL + Wp * 0.4, rimY(xL + Wp * 0.4) + 4], o, { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const R = A.hero(C, rf.pose, o);
  // clods thrown up behind it
  const clod = (p, r) => { const pts = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, rr = r * (0.7 + 0.4 * Math.abs(Math.sin(i * 2.1 + p[0]))); pts.push([p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr * 0.8]); } C.cel(K.smooth(pts, true, 0.5), '#4a3626', { w: 2, hatch: 0, tone: 0.15, rough: true }); C.raw(`<path d="M${f(p[0] - r * 0.5)},${f(p[1] - r * 0.4)}Q${f(p[0])},${f(p[1] - r * 0.8)} ${f(p[0] + r * 0.5)},${f(p[1] - r * 0.4)}" stroke="#8a6c4c" stroke-width="1.4" fill="none"/>`); };
  for (const [dx, dy, r] of [[-30, -60, 8], [Wp + 30, -80, 10], [Wp + 60, -40, 6], [Wp * 0.5, -110, 7]]) clod([xL + dx, floorY + dy], r);
  // the Duelist crouched in the shield's lee
  const DP = { newRest: true, torso: 12, head: 4, thigh_f: -70, shin_f: 70, thigh_n: -30, shin_n: 40 }, Dk = 0.62, Dh = ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'];   // the dagger arm hidden (behind him), the rapier held low
  const D0 = hy.heroProbe(C, 'duelist', DP, { at: [0, 0], scale: Dk, hide: Dh }), dLow = Math.max(...['shin_n', 'shin_f'].flatMap(b => { try { return D0.pts(b).map(q => q[1]); } catch (e) { return [-1e9]; } }));
  const hb0 = D0.bbox('head'), Dx = xL + 10 - (D0.bbox('torso')[2] - 0) * 0.5, Dy = topY - 58 - hb0[1];   // only his hat-less crown and eyes over the rim; the rest behind the shield
  const Du = hy.heroProbe(C, 'duelist', DP, { at: [xL + Wp * 0.62 - (hb0[0] + hb0[2]) / 2, Dy], scale: Dk, hide: Dh });   // behind the shield's far (right) half, clear of the Pursuivant   // his knee and boot on the floor
  Du.draw();   // behind the shield's right half: the shield covers all but his head
  R.put();
  A.paviseFace(C, xL, Wp, rimY, floorY);
  // contact shadows where the fists press on the rim, then the fists over the rim
  for (const fs of [R.fist('n'), R.fist('f')]) C.raw(`<ellipse cx="${f(fs[0] + 2)}" cy="${f(rimY(fs[0]) + 5)}" rx="20" ry="5" fill="#000" opacity="0.45" filter="url(#soft)"/>`);
  R.over(['hand_n']); R.over(['hand_f']);
  // the spike driven in: earth burst up round its foot, clods flying in front
  for (const [dx, dy, r] of [[Wp * 0.3, -30, 7], [Wp * 0.8, -52, 9], [Wp + 10, -20, 6]]) clod([xL + dx, floorY + dy], r);
  A.log('pv_set_the_pavise', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} pav ${[xL, topY].map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
