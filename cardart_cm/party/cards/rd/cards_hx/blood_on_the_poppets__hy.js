'use strict';
// Poppet (blood_on_the_poppets). Chain: the Hexweaver has opened her own wrist and flicks her near arm forward and up ->
// her blood flies off the fist in an arc -> it spatters across three poppets hung by their necks from a dead bough,
// each in a little black hood: one for each foe ("One for each of them. They all get a taste.").
// Anchor: her measured near fist. The blood's flight starts at the fist and falls in an arc; each poppet hangs so
// that its traced chest (trace/hx__blood_on_the_poppets.json) lies on that arc, its traced neck on a cord tied to the
// bough above; the hood is drawn on the traced head ellipse; the splats sit where the arc crosses each chest.
// Layers: bough -> cords -> poppets -> hoods -> knots at the necks -> hero -> the wound and its run down the forearm ->
// the flying drops -> splats and runs on the poppets.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#b39a6e', edge: '#2a1e10', lite: '#ecdcb4' };
module.exports = () => {
  const C = hy.card('blood_on_the_poppets', { land: [700, 240] }); P.inkDefs(C);
  // her: at the left, near arm swung forward and low (an underhand flick, just let go), far arm hanging with her pin
  const sc = 1.1, o = { at: [205, 372], scale: sc, rot: 0, hide: ['poppet'] };
  const base = { torso: 4, head: -4, thigh_n: -10, shin_n: 8, thigh_f: 18, shin_f: -4 };
  const near = X.reach(base, o, 'n', [400, 340], { sh: [-200, 40], el: [-90, 90], step: 3 });
  const far = X.reach(near.pose, o, 'f', [255, 470], { sh: [-60, 260], el: [-120, 90], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n'), fa = X.forearm(R, 'n');
  // the blood's flight: out of the fist, up a little, then falling away to the right
  const arc = [fn, [fn[0] + 80, fn[1] - 100], [fn[0] + 190, fn[1] - 150], [fn[0] + 310, fn[1] - 154], [fn[0] + 440, fn[1] - 118], [fn[0] + 600, fn[1] - 30], [fn[0] + 700, fn[1] + 60]];
  const yAt = x => { for (let i = 1; i < arc.length; i++) if (x <= arc[i][0]) { const t = (x - arc[i - 1][0]) / (arc[i][0] - arc[i - 1][0]); return arc[i - 1][1] + (arc[i][1] - arc[i - 1][1]) * t; } return arc[arc.length - 1][1]; };
  // the bough: in from the top right corner, drooping a little to its thin end
  const bg = [[1170, 10], [1000, 20], [830, 30], [680, 40], [560, 50], [490, 54]];
  const BF = X.feats('blood_on_the_poppets'), npt = BF.points.neck, cpt = BF.points.chest;
  const pops = [[700, 0.235, -7, false], [860, 0.22, 6, true], [1015, 0.205, -3, false]].map(([x, s, a, flip]) => {
    const chest = [x, yAt(x) + 6], dy = (cpt[1] - npt[1]) * s, neck = [x + (flip ? 1 : -1) * (cpt[0] - npt[0]) * s * 0.2, chest[1] - dy];
    return X.pinPlan('blood_on_the_poppets', npt, neck, a, s, { flip }); });
  const B = X.bough(C, bg, 30, 5);
  const bAt = x => { let best = B.bot[0]; for (const q of B.bot) if (Math.abs(q[0] - x) < Math.abs(best[0] - x)) best = q; return best; };
  for (const pp of pops) { const nk = pp.at(npt), tie = bAt(nk[0] + 4); X.thread(C, [[tie[0], tie[1] - 6], nk], 3.4, CORD); }
  for (const pp of pops) pp.put(C);
  pops.forEach((pp, i) => { const hc = pp.at(BF.points.headC), r0 = BF.headR, k = pp.s; X.popHood(C, hc, (r0[0] + r0[1]) / 2 * k * 1.02, (r0[0] + r0[1]) / 2 * k * 1.06, pp.a + (i - 1) * 4); });
  for (const pp of pops) { const nk = pp.at(npt), tie = bAt(nk[0] + 4); X.knot(C, nk, 7, 0, { col: CORD.col, dark: CORD.edge, lite: CORD.lite }); X.knot(C, [tie[0], tie[1] - 4], 8, 90, { col: CORD.col, dark: CORD.edge, lite: CORD.lite }); }
  X.draw(C, pose, o);
  // the wound: a cut opened across the inside of the near wrist, its blood running back down the raised forearm
  const w0 = fa.top(0.84, 0.9), w1 = fa.bot(0.84, 0.9);
  X.cut(C, w0, w1, 6, { col: '#e04a2a', glow: 0.35, lip: true });
  X.bloodRun(C, [fa.at(0.82, -0.1), fa.at(0.66, -0.35), fa.at(0.5, -0.2), fa.at(0.38, -0.45)], 6, 3.5);
  // the flight of drops and the splats where it crosses each poppet's chest
  // the flying drops: thick and close at the fist, strung out along the arc
  X.fling(C, [X.lerp(arc[0], arc[1], 0.18)].concat(arc.slice(1)), { n: 40, r0: 8.5, r1: 3 });
  pops.forEach((pp, i) => { const c = pp.at(cpt); P.blood(C, [c[0] + 4, yAt(c[0]) + 6], 11 - i, { runs: 2, run: 30 - i * 4, fleck: 4 }); });
  if (process.env.HXDBG) console.warn('  HY blood_on_the_poppets: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' fn ' + fn.map(Math.round) + ' necks ' + pops.map(p => p.at(npt).map(Math.round)).join(' | '));
  return C.svg();
};
