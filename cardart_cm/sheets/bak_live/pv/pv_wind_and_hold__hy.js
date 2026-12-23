'use strict';
// Wind and Hold (repair 2026-12-21). Winter daylight in a timbered tower loft, him close at the right, facing left. The bow is wound:
// the windlass is still hooked on at its butt, its two cords run taut to the hooks on the string, the string hard back on the nut, the
// steel bent -> with his free hand he lays a thick war-bolt down into the groove (Pierce for the next Shot).
// 3D: the bow lies level before him, nose to the left, rolled toward us so its top face, groove, string and nut show.
// Layers: loft, window -> him -> bow3 (spanned, empty) -> windlass cords, drum, cranks -> far fist -> near limb -> bolt -> near fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_wind_and_hold', { land: [300, 200] }), s = 1.16, base = { torso: 6, head: 16 }, o = { at: [868, 510], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] };
  A.loft(C, { win: [96, 60, 176, 250], seed: 4 });
  const a = 176 * Math.PI / 180, B = { butt: [872, 396], dir: [Math.cos(a), Math.sin(a)] }, S2 = 1.3, b3 = { s: S2, state: 'empty', cant: 56, span: 1.3, drop: 0 }, X = A.bow3(C, B, b3), gF = X.P(1.28, -12, 0), bt = [X.P(2.35, 46, 0), X.P(4.3, 46, 0)], gN = [650, 334];
  const Qf = A.reach(C, base, 'f', gF, Object.assign({ bend: [-150, 0] }, o)), Qn = A.reach(C, Qf.pose, 'n', gN, Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qn.pose, o), hn = R.fist('n');
  A.log('pv_wind_and_hold', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)} hn ${hn.map(Math.round)} nut ${X.nutP.map(Math.round)} el ${R.J('forearm_n').map(Math.round)} head ${R.bbox('head').map(Math.round)} nose ${X.nose.map(Math.round)}`);
  R.put(); X.back(); A.windlassOn(C, X, { s: S2, nutAt: 2.2 });
  A.figDraw(C, R, Qn.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f'], filter: null }); X.front();
  { const d = [X.u[0], X.u[1]], L = 322, tip = [hn[0] + d[0] * 214, hn[1] + d[1] * 214 + 2]; C.raw('<g filter="url(#fig)">'); A.bolt(C, tip, d, L, { w: 21, head: 'heavy', vane: ['#f4ead0', '#c8ac78'] }); C.raw('</g>'); }
  { const e = R.J('forearm_n'), w = R.J('hand_n'), l = Math.hypot(e[0] - w[0], e[1] - w[1]), v = [(e[0] - w[0]) / l, (e[1] - w[1]) / l], n = v[0] > 0 ? [v[1], -v[0]] : [-v[1], v[0]], q = (a, b) => [e[0] + v[0] * a + n[0] * b, e[1] + v[1] * a + n[1] * b], SP = [q(-52, 25), q(60, 25), q(60, 160), q(-52, 160)]; A.armUp(C, R, Qn.pose, ['upperarm_n', 'forearm_n', 'hand_n'], o, { 22: SP }); A.figDraw(C, R, Qn.pose, { hide: ['crossbow'], bow: 'loosed', skip: [...Array.from({ length: 24 }, (_, i) => i), 25], filter: null }); }   // the sleeve's stray point cut away (THE SPIKE)
  return C.svg();
};
