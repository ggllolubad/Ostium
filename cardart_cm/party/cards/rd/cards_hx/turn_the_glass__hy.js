'use strict';
// Glamour (turn_the_glass). Chain: the Hexweaver has tied her great red glamour mask over a foe's hood and still holds
// the ribbons' long tails -> blind to all but the glamour, the foe swings its cleaver -> the blow bites the foe beside
// it ("Show it its own face. Watch it flinch.").
// Anchor: the masked foe's measured head and blade. The mask (a third of the foe's height: a glamour mask, larger
// than the hood it covers) is pinned by its traced eye holes (trace/hx__turn_the_glass.json) on the foe's head point,
// turned to the foe's own eye line and squeezed across (the hood is turned to the right); the foe's eyes are drawn in
// the holes. The neighbour is placed so its chest takes the blade's measured bite point and stands whole in frame; the
// ribbons are knotted at the back of the hood (its measured left edge at the mask's eye height) and run to her measured
// near fist.
// Layers: neighbour -> masked foe -> steel cleaver over its stock blade -> the cut in the neighbour -> mask (its own
// hanging ribbons) -> the foe's eyes in the mask's holes -> ribbon knot -> hero -> ribbons to her fist -> near fist.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), DK = require('../../dyn_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('turn_the_glass', { land: [700, 260] }); P.inkDefs(C);
  // the masked foe faces right, away from her, chopping; its neighbour, whole in frame, takes the blow in its chest
  const TA = { at: [560, 612], h: 500, flip: true };
  const Tm = hy.foe(C, 'hack', Object.assign({ measure: true }, TA)), um = X.norm([Tm.hand[0] - Tm.elbow[0], Tm.hand[1] - Tm.elbow[1]]);
  const bite0 = [Tm.hand[0] + um[0] * 112 * Tm.s * 1.15, Tm.hand[1] + um[1] * 112 * Tm.s * 1.15];
  const Nb = hy.foeAt(C, 'recoil', 'collar', [bite0[0] + 22, bite0[1] + 14], { h: 440, feet: 612, fit: true });
  const T = hy.foe(C, 'hack', TA);
  const u = X.norm([T.hand[0] - T.elbow[0], T.hand[1] - T.elbow[1]]);
  // the striking arm given a firm rim of the light, so the blow reads against the dark (the stock rim is faint there)
  const body = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.1), shA = X.lerp(T.shoulder, T.collar, 0.4);
  const armD = K.capsule(shA, T.elbow, 30 * T.s, 24 * T.s) + K.capsule(T.elbow, T.hand, 24 * T.s, 18 * T.s);
  if (T.cloak) require('../parts_pv').sleeve(C, shA, T.elbow, T.hand, T.s * 0.86, { col: hy.cloakCol(C), rim: C.pal[3], op: 1, drop: 18 });
  else C.raw(`<path d="${armD}" fill="none" stroke="${C.pal[3]}" stroke-width="8" stroke-opacity="1" stroke-linejoin="round"/><path d="${armD}" fill="${body}"/>`);
  const cl = X.steelCleaver(C, T.hand, u, 1, T.s * 1.15);
  X.cut(C, [cl.bite[0] - 14, cl.bite[1] - 10], [cl.bite[0] + 30, cl.bite[1] + 22], 11, { col: '#c8a0ff', glow: 0.6, lip: true });
  // the mask: a third of the foe's height, its eye holes on the foe's head, turned to the foe's eye line
  const M = X.feats('turn_the_glass'), eL = M.points.eyeL, eR = M.points.eyeR, faceH = 656;
  const fe = [[-20, -532], [8, -534]].map(([x, y]) => [T.head[0] - x * T.s, T.head[1] + (y + 530) * T.s]).sort((a, b) => a[0] - b[0]);
  const eyeAng = X.deg([fe[1][0] - fe[0][0], fe[1][1] - fe[0][1]]), imgAng = X.deg([eR[0] - eL[0], eR[1] - eL[1]]);
  const sy = 0.34 * TA.h / faceH, sx = sy * 0.74, mid = X.lerp(eL, eR, 0.5);
  const mp = X.pin(C, 'turn_the_glass', mid, [T.head[0] + 4, T.head[1] - 2], eyeAng - imgAng, sx, { sy });
  const holes = [mp.at(eL), mp.at(eR)];
  for (const e of holes) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(8.5 * T.s)}" fill="${C.pal[3]}"/>`);
  // the ribbons: knotted at the back of the hood (the foe's measured left edge at the eye holes' height)
  const ey = (holes[0][1] + holes[1][1]) / 2, sp = X.foeSpan(T, ey + 6), kn = [Math.min(sp[0], mp.at([84, 330])[0]) - 2, mp.at([84, 330])[1] + 4];
  const sc = 1.22, o = { at: [215, 440], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -6, head: -2, thigh_n: -8, shin_n: 6, thigh_f: 12, shin_f: -4 };
  const pv = X.probe(base, o).J('pelvis');
  const near = X.reach(base, o, 'n', [pv[0] + 40, pv[1] - 40], { sh: [-60, 200], el: [-160, 160], step: 3 });
  const far = X.reach(near.pose, o, 'f', [pv[0] + 70, pv[1] + 120], { sh: [-80, 220], el: [-130, 100], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n');
  X.draw(C, pose, o);
  const RIB = { col: '#d8a838', back: '#9a7420', edge: '#3a2a0a', stain: '#d8a838' };
  for (const [dy, sg, tw] of [[0, 60, 0.35], [8, 84, 0.6]]) { const a = [kn[0] - 4, kn[1] + dy * 0.3], b = [fn[0] + 6, fn[1] - 4 + dy * 0.5], m = [(a[0] + b[0]) / 2 - 10, Math.max(a[1], b[1]) + sg];
    const qb = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const t = i / 8; return X.lerp(X.lerp(a, m, t), X.lerp(m, b, t), t); });
    X.strip(C, qb, 10, Object.assign({ tw, fray: false }, RIB)); }
  X.strip(C, [[fn[0] + 2, fn[1] + 6], [fn[0] - 6, fn[1] + 40], [fn[0] + 4, fn[1] + 74]], 10, Object.assign({ tw: 0.5 }, RIB));
  X.knot(C, kn, 10, 70, { col: '#d8a838', dark: '#5a4010', lite: '#f8e090' });
  X.draw(C, pose, o, { only: ['hand_n'] });
  if (process.env.HXDBG) console.warn('  HY turn_the_glass: near ' + near.d.toFixed(1) + ' head ' + T.head.map(Math.round) + ' blade ' + T.blade.map(Math.round) + ' mask sy ' + sy.toFixed(4) + ' nb outline x ' + Math.round(Math.min(...Nb.outline.map(p => p[0]))) + '..' + Math.round(Math.max(...Nb.outline.map(p => p[0]))) + ' nb top ' + Nb.top.map(Math.round));
  return C.svg();
};
