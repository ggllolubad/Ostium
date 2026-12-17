'use strict';
// Glint. Chain: the Hexweaver holds her rivet spectacles out at arm's length by the rivet that joins them, the glasses
// hanging from her fist between her and a foe -> the foe looks into the glass -> the glass looks back harder: in each
// lens its own hooded stare is thrown back at it, bigger and brighter -> a hard glint breaks off the rim, and its
// splinters of light fly into the foe's eyes: it throws its arms up over its hood (Ward; Thorns).
// Anchor: her near fist (solved straight out in front of her). The spectacles hang FROM it (trace point 'rivet' pinned
// in the fist). The reflections are drawn inside each traced lens (trace/hx__glint.json: lensL, lensR), clipped to it; the
// glint sits on the right lens's own rim, on the side toward the foe; the foe is placed from the lenses' height.
// Layers: foe -> hero -> spectacles -> her fist again, over the rivet -> reflections -> glint and its splinters.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('glint', { land: [640, 300] }); P.inkDefs(C);
  const sc = 1.24, o = { at: [196, 440], scale: sc, rot: 0, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const base = { torso: -20, head: -18, thigh_f: 24, shin_f: -24, thigh_n: 6, shin_n: -6 };
  const near = X.reach(base, o, 'n', [520, 236], { sh: [-120, 0], el: [0, 85] }), Fn = near.c, pose = near.pose;
  const id = 'glint', T = X.feats(id), gs = 0.33, sp = X.pinPlan(id, T.points.rivet, [Fn[0] + 5, Fn[1] + 7], -41, gs);
  const LL = X.region(sp, 'lensL'), LR = X.region(sp, 'lensR'), cL = X.centroid(LL), cR = X.centroid(LR);
  // the foe: its eyes level with the lenses, a little way off
  const m = hy.foe(C, 'cower', { at: [0, 0], h: 500, measure: true });
  const F = hy.foe(C, 'cower', { at: [cR[0] + 330 - m.head[0], cR[1] + 16 - m.head[1]], h: 500 });
  X.draw(C, pose, o);
  sp.put(C);
  X.draw(C, pose, o, { only: ['hand_n'] });
  // in each lens: the foe's own stare thrown back, larger: its hood as a dark shape, two eyes burning in it
  const refl = (L, c, dx, k) => { const cid = 'ln' + C.id_(), rx = (Math.max(...L.map(q => q[0])) - Math.min(...L.map(q => q[0]))) / 2; C.def(`<clipPath id="${cid}"><path d="${X.D(L, true)}"/></clipPath>`);
    const x = c[0] + dx * rx, y = c[1] + rx * 0.12, w = rx * 0.62 * k, er = rx * 0.14 * k;
    C.raw(`<g clip-path="url(#${cid})"><path d="M${f(x - w)},${f(y + rx * 1.4)}C${f(x - w * 1.05)},${f(y - w * 0.4)} ${f(x - w * 0.7)},${f(y - w * 1.25)} ${f(x)},${f(y - w * 1.3)}C${f(x + w * 0.7)},${f(y - w * 1.25)} ${f(x + w * 1.05)},${f(y - w * 0.4)} ${f(x + w)},${f(y + rx * 1.4)}Z" fill="#120a16" opacity="0.86"/>`
      + [-1, 1].map(sg => `<ellipse cx="${f(x + sg * w * 0.36 - w * 0.1)}" cy="${f(y - w * 0.36)}" rx="${f(er * 1.25)}" ry="${f(er)}" fill="${C.pal[3]}"/><ellipse cx="${f(x + sg * w * 0.36 - w * 0.1)}" cy="${f(y - w * 0.36)}" rx="${f(er * 2.2)}" ry="${f(er * 1.8)}" fill="${C.pal[3]}" opacity="0.28"/>`).join('')
      + `</g>`); };
  refl(LL, cL, 0.42, 0.8); refl(LR, cR, -0.06, 1.12);
  // the glint: on the right lens's own rim, at the point of it nearest the foe's eyes; its splinters fly at those eyes
  const aim = X.norm([F.head[0] - cR[0], F.head[1] - 6 - cR[1]]), g = LR.reduce((b, q) => ((q[0] - cR[0]) * aim[0] + (q[1] - cR[1]) * aim[1] > (b[0] - cR[0]) * aim[0] + (b[1] - cR[1]) * aim[1] ? q : b)), gp = [g[0] + aim[0] * 5, g[1] + aim[1] * 5 - 20];
  X.glint(C, gp, 84, -22);
  const eye = [F.head[0] - 26, F.head[1] + 2];
  for (const [t0, t1, dy, w] of [[0.2, 0.52, -16, 3.4], [0.36, 0.74, 8, 4], [0.58, 0.9, -5, 3]]) X.splinter(C, [gp[0] + (eye[0] - gp[0]) * t0, gp[1] + (eye[1] - gp[1]) * t0 + dy], [gp[0] + (eye[0] - gp[0]) * t1, gp[1] + (eye[1] - gp[1]) * t1 + dy * 0.6], w);
  if (process.env.HXDBG) console.warn('  HY glint: ' + ['near', near.a, near.b, near.d.toFixed(1), 'cL', cL.map(Math.round), 'cR', cR.map(Math.round), 'head', F.head.map(Math.round)].join(' '));
  return C.svg();
};
