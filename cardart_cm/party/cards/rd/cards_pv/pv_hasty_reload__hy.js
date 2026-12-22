'use strict';
// Hasty Reload (repair 2026-12-21). Close at the right, facing left, foes already in the doorway: spanning in a rush, he has let
// the goat's-foot slip -> the string has cracked home, still quivering -> the lever has kicked up out of its hold and its
// edge has opened his knuckles -> and the bolt he had ready is tumbling away in front of him.
// 3D: the bow lies nose-down to the left, its butt against his belly, far fist round the stock; the near fist, up, still has the lever.
// Layers: wall, doorway, foes -> him, bow3 (loosed), string blur -> far fist -> lever -> near fist, blood -> bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_hasty_reload', { land: [420, 300] }), s = 1.06, base = { torso: 6, head: 12 }, o = { at: [858, 496], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] };
  A.stoneRoom(C, { floorY: 486, L: [150, 300], R: 760, warm: '#80582f', cold: '#141010', seed: 71, bw: 100, bh: 48 });
  A.doorLit(C, { x0: 46, x1: 286, y0: 84, y1: 204, fy: 490, spill: 120, lean: 60 });
  A.cloak(C, { spine: [[232, 500], [234, 430], [236, 360], [240, 314], [248, 288]], k: 0.42, face: 1, head: 4, L: [120, 200], lit: '#ffc070', eyes: 'slit', seed: 3, glow: 0.3, rimW: 2.6, far: { el: [212, 270], wr: [204, 214], hand: 'fist' } });
  A.cloak(C, { spine: [[104, 524], [104, 430], [104, 330], [112, 254], [122, 208]], k: 0.6, face: 1, head: 6, L: [60, 200], lit: '#ffc070', eyes: 'slit', seed: 9, glow: 0.3, rimW: 2.8, near: { el: [66, 372], wr: [104, 420], hand: 'open' } });
  // the bow's line, then both arms solved onto it
  const a = 157 * Math.PI / 180, B = { butt: [822, 372], dir: [Math.cos(a), Math.sin(a)] }, b3 = { s, state: 'loosed', cant: 50, span: 1.22, drop: 0 }, X = A.bow3(C, B, b3), gF = X.P(1.2, -10, 0), gN = [672, 292];
  const Qf = A.reach(C, base, 'f', gF, Object.assign({ bend: [-150, 0] }, o)), Qn = A.reach(C, Qf.pose, 'n', gN, Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qn.pose, o), hn = R.fist('n'), hf2 = R.fist('f');
  A.log('pv_hasty_reload', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)} hn ${hn.map(Math.round)} hf ${hf2.map(Math.round)} rest ${X.rest.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  R.put(); A.armUp(C, R, Qn.pose, ['forearm_n'], o, { 22: [[772, 322], [792, 336], [860, 330], [860, 270], [800, 270]] }); X.back(); A.figDraw(C, R, Qn.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f'], filter: null }); X.front();
  // the string still quivering: pale ghosts of it either side of its line
  { const t0 = X.tipF, t1 = X.tipN, m = [(t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2]; for (const [k, op] of [[-34, 0.5], [-20, 0.6], [22, 0.55], [38, 0.4]]) C.raw(`<path d="M${t0.map(f)}Q${f(m[0] + X.u[0] * k * 1.6)},${f(m[1] + X.u[1] * k * 1.6)} ${t1.map(f)}" stroke="#f4e8c8" stroke-width="2.6" fill="none" opacity="${op}"/>`); }
  // the lever: kicked up, its fork off the string, the sweep it made behind it
  const ld = [-0.72, -0.694], tipL = [hn[0] + ld[0] * 200, hn[1] + ld[1] * 200], st = X.P(2.5, 26, 0);
  { const q = A.curve([st, [st[0] - 74, st[1] - 60], [tipL[0] - 62, tipL[1] + 80], [tipL[0] - 26, tipL[1] + 20]], 24); for (const [d, w, op] of [[0, 9, 0.5], [16, 5, 0.38], [-14, 4, 0.3]]) { const L2 = [], R2 = []; q.forEach((p, i) => { const k = w * Math.sin(Math.PI * Math.min(1, i / 24 * 0.9 + 0.05)); L2.push([p[0] + d - k / 2, p[1]]); R2.unshift([p[0] + d + k / 2, p[1]]); }); C.raw(`<path d="${K.smooth([...L2, ...R2], true, 0.7)}" fill="#ffe8c0" opacity="${op}"/>`); } }
  C.raw('<g filter="url(#fig)">'); A.goatLever(C, hn, ld, 132, { k: 1.18 }); C.raw('</g>'); A.armUp(C, R, Qn.pose, ['hand_n'], o);
  // the knuckles laid open: a red gash across them, blood thrown the way the lever went and running down his wrist
  { const k0 = [hn[0] - 13, hn[1] - 2], r = A.rng11(5); C.raw(`<path d="${K.smooth([[k0[0] - 5, k0[1] - 17], [k0[0] + 6, k0[1] - 10], [k0[0] + 5, k0[1] + 5], [k0[0] + 2, k0[1] + 19], [k0[0] - 6, k0[1] + 5]], true, 0.8)}" fill="#b01e12" stroke="#3a0605" stroke-width="2.4"/><path d="M${f(k0[0] - 1)},${f(k0[1] - 10)}q4,8 1,18" stroke="#ff9a84" stroke-width="2" fill="none"/>`); A.bleed(C, [k0[0] + 2, k0[1] + 14], 66, 5.4, 3); A.bleed(C, [k0[0] + 14, k0[1] + 18], 40, 4.4, 6); for (let i = 0; i < 15; i++) { const an = -2.5 + (r() - 0.5) * 1.5, d = 40 + r() * 105, p = [k0[0] + Math.cos(an) * d, k0[1] + Math.sin(an) * d + d * d * 0.0012]; if (Math.abs((p[0] - hn[0]) * ld[1] - (p[1] - hn[1]) * ld[0]) < 24) continue; P.bloodDrop(C, p, 2.6 + r() * 3.6); } }
  // the bolt, tumbling: end over end in front of him, the turn it has made shown by two arcs and a ghost of itself
  { const c = [380, 372], an = 58 * Math.PI / 180, d = [Math.cos(an), Math.sin(an)], L = 218, d0 = [Math.cos(an - 0.62), Math.sin(an - 0.62)]; C.raw('<g opacity="0.26">'); A.bolt(C, [c[0] - 26 + d0[0] * L / 2, c[1] - 44 + d0[1] * L / 2], d0, L, { w: 14, vane: '#e8dcb8' }); C.raw('</g>');
    for (const [R0, a0, a1, w] of [[124, 1.62, 2.3, 5], [140, 1.7, 2.2, 3], [124, -1.52, -0.86, 5], [140, -1.42, -0.95, 3]]) { const q = Array.from({ length: 9 }, (_, i) => { const t = a0 + (a1 - a0) * i / 8; return [c[0] + Math.cos(t) * R0, c[1] + Math.sin(t) * R0]; }); C.raw(`<path d="${K.smooth(q, false, 0.9)}" stroke="#ffe8c0" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.5"/>`); }
    C.raw('<g filter="url(#fig)">'); A.bolt(C, [c[0] + d[0] * L / 2, c[1] + d[1] * L / 2], d, L, { w: 16, head: 'heavy', vane: '#f0e4c0' }); C.raw('</g>'); C.raw(`<ellipse cx="${c[0] + 20}" cy="560" rx="66" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  return C.svg();
};
