'use strict';
// Scapegoat. Chain: the Hexweaver has crowned a foe with a ram's skull and laid the company's sins on it (black sores
// weeping on its back, flies swarming them) -> she drives it out before her on a cord, walking -> it stumbles away
// into the dark, the goat that carries everything (ailments moved onto it, Hex, its blows turned aside).
// Anchor: the foe's measured head and eye line. The ram skull (trace/hx__scapegoat.json) is pinned by its traced eye
// sockets on the foe's head point, turned to the foe's eye line, larger than the hood it crowns (horns out either
// side); the foe's eyes are drawn in its sockets. The sores sit inside the foe's outline on its back (measured from the
// outline: foeSpan); the cord runs from a knot on its neck (hexCord) back to her measured near fist.
// Layers: foe -> sores on its back -> its Hex cord and knot -> ram skull -> eyes in the sockets -> flies -> hero ->
// cord from the knot to her fist -> near fist redrawn over the cord.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
module.exports = () => {
  const C = hy.card('scapegoat', { land: [720, 240] }); P.inkDefs(C);
  // the scapegoat: a foe stumbling away to the right, bowed, one arm thrown back
  const T = hy.foe(C, 'pulled', { at: [780, 614], h: 470, flip: true }), k = T.s;
  // the sins on its back: weeping black sores, inside its outline, on its back (the left side, it faces right)
  const ys = [T.collar[1] + 70 * k, T.collar[1] + 150 * k, T.collar[1] + 230 * k], sores = [];
  for (const [i, y] of ys.entries()) { const sp = X.foeSpan(T, y); if (!sp) continue; const c = [sp[0] + (24 + i * 8) * k, y]; sores.push(c);
    X.wetStain(C, c, (15 - i * 2) * k + 4, (9 - i) * k + 3, [[-4, 30 + i * 10, 5], [6, 18, 4]], { fill: '#1a0e1e', edge: '#040206', lite: '#6a4a7a', sheen: '#c8b0d8' }); }
  const hc = X.hexCord(C, T, { w: 6 });
  // the ram skull crowning its hood: sockets on the foe's eye line, larger than the hood
  const G = X.feats('scapegoat'), eL = G.points.eyeL, eR = G.points.eyeR;
  const fe = [[-20, -532], [8, -534]].map(([x, y]) => [T.head[0] - x * T.s, T.head[1] + (y + 530) * T.s]).sort((a, b) => a[0] - b[0]);
  const ang = X.deg([fe[1][0] - fe[0][0], fe[1][1] - fe[0][1]]) - X.deg([eR[0] - eL[0], eR[1] - eL[1]]);
  const gs = 0.2, gp = X.pin(C, 'scapegoat', X.lerp(eL, eR, 0.5), [T.head[0] + 6, T.head[1] + 4], ang, gs);
  for (const e of [gp.at(eL), gp.at(eR)]) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1] + 2)}" r="${f(8 * k)}" fill="${C.pal[3]}"/>`);
  // flies over the sores
  { const r = C.r; for (let i = 0; i < 12; i++) { const s0 = sores[i % sores.length], q = [s0[0] - 30 + r() * 70, s0[1] - 40 + r() * 60], a = r() * 360;
    C.raw(`<g transform="translate(${f(q[0])},${f(q[1])}) rotate(${f(a)})"><ellipse cx="-3.5" cy="-3" rx="5" ry="2.4" fill="#d8d0e4" opacity="0.65" transform="rotate(-30)"/><ellipse cx="3.5" cy="-3" rx="5" ry="2.4" fill="#d8d0e4" opacity="0.65" transform="rotate(30)"/><ellipse cx="0" cy="0" rx="2.8" ry="4.2" fill="#0a080c"/></g>`); } }
  // her: walking after it, in a stride, near arm swung forward holding the cord, far arm swung back
  const sc = 1.1, o = { at: [300, 384], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 4, head: 4, thigh_n: 30, shin_n: 10, thigh_f: -30, shin_f: 20 };
  const R0 = X.probe(base, o), pv = R0.J('pelvis');
  const near = X.reach(base, o, 'n', [pv[0] + 140, pv[1] - 40], { sh: [-150, 60], el: [-90, 90], step: 3 });
  const far = X.reach(near.pose, o, 'f', [pv[0] - 70, pv[1] - 10], { sh: [-60, 260], el: [-120, 90], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n');
  X.draw(C, pose, o);
  // the cord: from the knot on its neck, sagging, back to her fist; its tail hanging from her fist
  const kn = hc ? hc.knot : T.collar, sag = [(kn[0] + fn[0]) / 2, Math.max(kn[1], fn[1]) + 50];
  S.rope(C, [kn, X.lerp(kn, sag, 0.5), sag, X.lerp(sag, fn, 0.5), fn], 6, CORD);
  S.rope(C, [fn, [fn[0] - 4, fn[1] + 30], [fn[0] + 4, fn[1] + 56]], 5, CORD); X.fray(C, [fn[0] + 4, fn[1] + 56], 95, 9);
  X.draw(C, pose, o, { only: ['hand_n'] });
  if (process.env.HXDBG) console.warn('  HY scapegoat: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' head ' + T.head.map(Math.round) + ' knot ' + kn.map(Math.round) + ' fist ' + fn.map(Math.round) + ' skull ang ' + ang.toFixed(1));
  return C.svg();
};
