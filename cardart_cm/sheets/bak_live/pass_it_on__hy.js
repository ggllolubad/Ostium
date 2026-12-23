'use strict';
// Transference. Chain: the Hexweaver has drawn a comrade's fever into her poppet -> she dunks the poppet head-first into
// the funnel's dark pool (her far fist holds it by the legs, straight over the mouth) -> the funnel, steadied by her
// near fist on its rim, runs down into a foe: its spout is planted in the crown of the foe's hood -> the rot comes out
// round the spout and runs down the hood: the fever is someone else's.
// Anchor: the funnel's traced pool (trace/hx__pass_it_on.json: poolE, tip, rimL). The far fist is solved to hang the poppet
// plumb over the pool's centre, the near fist to the rim's own left end, and the foe is placed FROM the spout's tip.
// Layers: funnel -> foe (covers the spout's tip: it is in the hood) -> ripple -> hero (near fist over the rim) ->
// poppet, cut at the pool's surface -> her far fist again, over the poppet's legs -> rot on the hood.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('pass_it_on', { land: [760, 270] }); P.inkDefs(C);
  const sc = 1.5, o = { at: [392, 530], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  // the funnel: its pool's centre is the anchor
  const id = 'pass_it_on', T = X.feats(id), pc0 = X.centroid(T.regions.poolE), Pc = [736, 204];
  const fn = X.pinPlan(id, pc0, Pc, -11, 0.25), tip = fn.at(T.points.tip), rim = fn.at([T.points.rimL[0] + 26, T.points.rimL[1] - 4]);
  // arms: far fist straight over the pool's centre (the poppet hangs 62 units from it to its head), near fist on the rim
  const base = { torso: -4, head: 0 };
  const far = X.reach(base, o, 'f', [Pc[0], Pc[1] - 71 * sc], { sh: [-30, 110], el: [-88, 40] });
  const near = X.reach(far.pose, o, 'n', rim, { sh: [-150, 30], el: [-85, 60] });
  const pose = near.pose, R0 = X.probe(pose, o), Ff = X.fist(R0, 'f');
  fn.put(C);
  // the foe, from the spout's tip: the tip stands a little way inside the crown of its hood
  const m = hy.foe(C, 'stand', { at: [0, 0], h: 580, measure: true });
  const F = hy.foe(C, 'stand', { at: [tip[0] - m.top[0] - 8, tip[1] - 14 - m.top[1]], h: 580 });
  // the pool's surface where the poppet's head goes in: rings on the pool's own outline, drawn small round the entry
  const pool = X.region(fn, 'poolE'), E = [Ff[0], Pc[1] + 2], ring = k => pool.map(q => [E[0] + (q[0] - Pc[0]) * k, E[1] + (q[1] - Pc[1]) * k]);
  C.raw(`<path d="${X.D(ring(0.44), true)}" fill="none" stroke="${X.ROT.lite}" stroke-width="2.2" opacity="0.55"/><path d="${X.D(ring(0.27), true)}" fill="#1a0c22" stroke="${X.ROT.lite}" stroke-width="2.6" opacity="0.9"/>`);
  // the poppet in the far fist, hanging plumb, cut off where it enters the pool (the near half of the inner ring)
  const r1 = ring(0.27), near1 = require('../surf').chainOf(r1, 'near'), cid = 'dunk' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${X.D([[0, 0], [1120, 0], [1120, near1[near1.length - 1][1]], ...near1.slice().reverse(), [0, near1[0][1]]], true)}"/></clipPath>`);
  X.draw(C, pose, o);
  const pv = R0.h.J.poppet.pivot, pel = R0.h.J.pelvis.pivot, pat = [Ff[0] - (pv[0] - pel[0]) * sc, Ff[1] - (pv[1] - pel[1]) * sc];
  X.lit(C, () => { C.raw(`<g clip-path="url(#${cid})">`); rigFig(C, X.CLS, { poppet: 180 }, { at: pat, scale: sc, only: ['poppet'] }); C.raw('</g>'); });
  C.raw(`<path d="${X.D(near1)}" fill="none" stroke="${X.ROT.glint}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`);
  X.draw(C, pose, o, { only: ['hand_f'] });
  // rot thrown up where the head goes in: a few drops of uneven size
  for (const [dx, dy, r] of [[-30, -16, 4.2], [34, -22, 3.2], [22, -40, 2.4]]) C.raw(`<path d="M${f(E[0] + dx)},${f(E[1] + dy - r * 2.2)}C${f(E[0] + dx + r)},${f(E[1] + dy - r * 0.6)} ${f(E[0] + dx + r)},${f(E[1] + dy + r)} ${f(E[0] + dx)},${f(E[1] + dy + r)}C${f(E[0] + dx - r)},${f(E[1] + dy + r)} ${f(E[0] + dx - r)},${f(E[1] + dy - r * 0.6)} ${f(E[0] + dx)},${f(E[1] + dy - r * 2.2)}Z" fill="${X.ROT.fill}" stroke="${X.ROT.edge}" stroke-width="1.4"/><circle cx="${f(E[0] + dx - r * 0.3)}" cy="${f(E[1] + dy)}" r="${f(r * 0.3)}" fill="${X.ROT.glint}" opacity="0.8"/>`);
  // the rot coming out round the spout where it stands in the hood, and running down the hood's own outline on both sides
  // each run starts under the spout and works down and outward over the dome of the hood, keeping inside its edge
  const run = (dir, len, k1, w) => { const y0 = F.top[1] + 9, pts = []; for (let k = 0; k <= 5; k++) { const t = k / 5, y = y0 + len * t, sp = X.foeSpan(F, y); if (!sp) break; const xe = dir < 0 ? sp[0] + 7 : sp[1] - 7; pts.push([tip[0] + (xe - tip[0]) * k1 * Math.pow(t, 0.7) + Math.sin(t * 7 + dir) * 1.5, y]); } X.bloodRun(C, pts, w, w * 0.55, { fill: '#6a3f8a', edge: '#160a1e', lite: '#c9a2ea', glint: '#f6eaff' }); };
  run(1, 118, 0.96, 9); run(1, 62, 0.5, 7); run(-1, 34, 0.9, 6.5);
  // the puddle of it round the spout's foot
  C.raw(`<path d="M${f(tip[0] - 19)},${f(F.top[1] + 10)}Q${f(tip[0] - 8)},${f(F.top[1] - 4)} ${f(tip[0] + 4)},${f(F.top[1] - 1)}Q${f(tip[0] + 19)},${f(F.top[1] + 2)} ${f(tip[0] + 20)},${f(F.top[1] + 11)}Q${f(tip[0] + 2)},${f(F.top[1] + 18)} ${f(tip[0] - 19)},${f(F.top[1] + 10)}Z" fill="#6a3f8a" stroke="#160a1e" stroke-width="1.6"/><path d="M${f(tip[0] - 11)},${f(F.top[1] + 6)}Q${f(tip[0] - 3)},${f(F.top[1] + 1)} ${f(tip[0] + 7)},${f(F.top[1] + 4)}" fill="none" stroke="#f6eaff" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>`);
  if (process.env.HXDBG > 1) for (const [q, c] of [[Pc, '#0f0'], [tip, '#f00'], [rim, '#ff0'], [Ff, '#0ff'], [near.c, '#f0f']]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="5" fill="${c}"/>`);
  if (process.env.HXDBG) console.warn('  HY pass_it_on: ' + ['far', far.a, far.b, far.d.toFixed(1), 'near', near.a, near.b, near.d.toFixed(1), 'tip', tip.map(Math.round), 'top', F.top.map(Math.round)].join(' '));
  return C.svg();
};
