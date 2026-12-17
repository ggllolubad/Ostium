'use strict';
// Font. Close, from the waist up, the elementalist stands at the RIGHT of the stone font facing left, his near hand held out flat over
// the water, two drops of fire ink falling from his inked fingertips; his far arm hangs at his side.
// Chain: the font stands full to the brim with water ink -> two drops of his own ink (fire) fall from his fingertips into
// it -> where they strike, the fire ink blooms through the water, and the font, already brim-full, brims over: the
// water, carrying threads of the fire, spills over its lip on both sides, runs down the bowl and falls to the floor
// left and right (apply 2 of your course; what the target holds spills on to the foes beside it).
// Anchors: the font stands on the floor by its foot (image point); the surface is the traced water ellipse
// (trace/el__el_brim_over.json: waterE) and the bloom, splash and ripples lie in it; the spills leave the ellipse's two
// ends and follow the bowl's traced outer edges (lines left/right) down to where the bowl tucks into the stem, then
// fall to the floor; his near hand is solved so his index fingertip is over the splash.
// Layers: floor and pools; font; water and bloom; spills; hero; falling drops.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_brim_over', C = hy.card(id, { land: [420, 240], course: 'fire' });
  P.inkDefs(C);
  const floor = 598, s = 0.29, rot = -8.2, footI = [350, 1188], footC = [420, floor], T = q => P.pinAt(footI, footC, rot, s, q);
  const TR = S.feats('el__' + id), W = TR.regions.waterE.map(T), Ld = TR.lines.left.map(T), Rd = TR.lines.right.map(T);
  const wc = [W.reduce((a, q) => a + q[0], 0) / W.length, W.reduce((a, q) => a + q[1], 0) / W.length];
  const wl = W.reduce((a, q) => (q[0] < a[0] ? q : a)), wr = W.reduce((a, q) => (q[0] > a[0] ? q : a));
  const wy = x => { const lo = W.filter(q => q[1] >= wc[1]); return lo.reduce((a, q) => (Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a))[1]; };   // the front lip under x
  const ic = EL.INKC.water, fc = EL.INKC.fire;
  P.ground(C, 460, 560, floor + 4);
  // the pools on the floor either side, where the spills land (drawn first: the font and the falls stand in them)
  const pool = (c, w, sd) => { const pts = []; for (let i = 0; i < 22; i++) { const t = i / 22 * Math.PI * 2, r = 1 + 0.14 * Math.sin(t * 3 + sd) + 0.08 * Math.sin(t * 7 + sd); pts.push([c[0] + Math.cos(t) * w * 0.5 * r, c[1] + Math.sin(t) * w * 0.1 * r]); }
    C.raw(`<path d="${smooth(pts, true, 0.4)}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="2.2"/><path d="${CK.pathD([[c[0] - w * 0.25, c[1] - 1], [c[0] + w * 0.05, c[1] + 3], [c[0] + w * 0.3, c[1]]], false)}" stroke="${fc.body}" stroke-width="3" fill="none" opacity="0.8"/><path d="M${f(c[0] - w * 0.32)},${f(c[1] - w * 0.05)}q${f(w * 0.2)},-4 ${f(w * 0.4)},-1" stroke="${ic.lit}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.85"/>`); };
  // where each spill leaves the bowl (the bowl's lowest outer point before it tucks into the stem) and lands
  const tuck = (Lc, side) => { const bowl = Lc.filter(q => q[1] < T([0, 560])[1] + 10 && q[1] > wc[1]); return bowl.reduce((a, q) => (side < 0 ? (q[0] < a[0] - 0.5 ? q : a) : (q[0] > a[0] + 0.5 ? q : a))); };
  const tl = Ld.filter(q => q[1] > wc[1] + 20 && q[1] < T([0, 540])[1]).pop(), tr = Rd.filter(q => q[1] > wc[1] + 20 && q[1] < T([0, 540])[1]).pop();
  const landL = [tl[0] - 30, floor + 2], landR = [tr[0] + 34, floor + 2];
  C.raw(`<ellipse cx="${f(footC[0])}" cy="${f(floor)}" rx="120" ry="12" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  pool([landL[0] - 10, landL[1] + 2], 130, 1); pool([landR[0] + 10, landR[1] + 2], 140, 2);
  // the font
  EL.pin(C, id, footI, footC, rot, s, { filter: 'url(#fig)' });
  // the water, brim-full: its surface standing a little proud of the lip; the fire ink blooming through it from where
  // the drops strike, in curling tendrils; the splash; two broken ripples
  const wid = 'wt' + C.id_(), hit = [wc[0] + (wr[0] - wc[0]) * 0.42, wc[1] + 4];
  C.def(`<clipPath id="${wid}"><path d="${smooth(W, true, 0.3)}"/></clipPath>`);
  C.raw(`<path d="${smooth(W.map(q => [q[0] + (q[0] - wc[0]) * 0.015, q[1] + (q[1] > wc[1] ? 3 : 0)]), true, 0.3)}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="2"/>`);
  C.raw(`<g clip-path="url(#${wid})">`);
  C.raw(`<ellipse cx="${f(wc[0] - 30)}" cy="${f(wc[1] - 8)}" rx="${f((wr[0] - wl[0]) * 0.36)}" ry="${f((wy(wc[0]) - wc[1]) * 0.55)}" fill="#4a86c4" opacity="0.6"/>`);
  for (const [k, pts, w] of [[0, [hit, [hit[0] - 40, hit[1] - 6], [hit[0] - 90, hit[1] + 2], [hit[0] - 120, hit[1] - 10]], 10], [1, [hit, [hit[0] + 20, hit[1] + 8], [hit[0] - 10, hit[1] + 16], [hit[0] - 60, hit[1] + 14]], 8], [2, [hit, [hit[0] + 26, hit[1] - 10], [hit[0] + 60, hit[1] - 4]], 7]])
    EL.inkStroke(C, pts, w, 'fire', { op: 0.78, drips: 0, pool: k === 0, tail: true });
  EL.glow(C, hit, 70, 'fire', 0.55);
  for (const [r, a0, a1] of [[26, 0.3, 2.5], [44, 3.6, 5.6]]) { const pts = []; for (let i = 0; i <= 10; i++) { const t = a0 + (a1 - a0) * i / 10; pts.push([hit[0] + Math.cos(t) * r * 1.6, hit[1] + Math.sin(t) * r * 0.32]); } C.raw(`<path d="${CK.pathD(pts, false)}" stroke="${ic.lit}" stroke-width="2.2" fill="none" opacity="0.8"/>`); }
  C.raw(`<path d="M${f(wl[0] + 40)},${f(wc[1] - 12)}q90,-14 180,-8" stroke="#d8ecf8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/></g>`);
  EL.crown(C, hit, 16, 'water', [0, -1], 2);
  // the spills: over the lip at each end, a sheet of water with a fire thread wound in it, down the bowl's outer edge
  // (the traced silhouette, a few px in so it lies ON the stone), off the bowl where it tucks into the stem, and down to
  // the floor in a falling stream that necks and breaks
  const spill = (Lc, side, lip, land, seed) => { const edge = Lc.filter(q => q[1] > lip[1] + 4 && q[1] < (side < 0 ? tl : tr)[1] + 2).map(q => [q[0] - side * 6, q[1]]);
    // the sheet over the lip: where the brim breaks, a broad tongue of water over the rim, widest at the lip
    const lipPts = W.filter(q => q[1] >= wc[1] - 2 && (side < 0 ? q[0] < lip[0] + 70 : q[0] > lip[0] - 70)).sort((p, q) => side * (q[0] - p[0]));
    const e0 = edge[Math.min(edge.length - 1, 3)], sheet = [...lipPts.map(q => [q[0], q[1] - 2]), [e0[0] + side * 3, e0[1]], [e0[0] - side * 16, e0[1] + 6], ...lipPts.slice().reverse().map((q, i, Ar) => [q[0] - side * 2, q[1] + 7 + 10 * (1 - i / Ar.length)])];
    EL.waterMass(C, sheet, ic, { lo: [lip[0], lip[1] + 30], hi: [lip[0], lip[1] - 4], flow: [lipPts.map(q => [q[0], q[1] + 3])], edge: 2 });
    // down the bowl: the main run hugging the edge, swelling and necking; a shorter run beside it ending in a bead; a
    // thread of the fire ink caught in the main run for part of its length
    const run1 = [[e0[0] - side * 4, e0[1] - 4], ...edge.slice(4).filter((q, i) => i % 2 === 0)], e = run1[run1.length - 1];
    EL.ribbon(C, run1, t => 8.5 * (1 - 0.3 * t) * (1 + 0.35 * Math.sin(t * 11 + seed)), 'water', { seed, ends: 'none', streaks: 2, edge: 1.6 });
    EL.ribbon(C, run1.slice(1, Math.ceil(run1.length * 0.55)).map(q => [q[0] - side * 1.5, q[1]]), t => 1.8 * Math.sin(Math.PI * t), 'fire', { seed: seed + 3, ends: 'taper', streaks: 0, edge: 1 });
    const r2 = lipPts[Math.floor(lipPts.length * 0.55)]; EL.run(C, [r2[0] + side * 2, r2[1] + 10], 30 + seed * 4, 3.6, 'water');
    // off the bowl where it tucks into the stem: a falling string that necks to a thread and breaks into drops before
    // it reaches the pool
    EL.strand(C, [e, [e[0] + side * 10, e[1] + 26], [land[0] - side * 4, (e[1] + land[1]) / 2 + 30], [land[0], land[1] - 2]], 7.5, 'water', { seed, brk: 0.72, neck: 0.34, thread: 2.2, beads: [[0.4, 0.3]], drops: [[0.78, 0.5], [0.88, 0.32], [0.96, 0.6]] });
    EL.crown(C, [land[0], land[1] - 2], 16, 'water', [0, -1], seed); };
  spill(Ld, -1, wl, landL, 1); spill(Rd, 1, wr, landR, 4);
  // brim-full all round: a film of water lies over the whole front lip, standing proud of the stone, lit along its crest
  { const lipF = W.filter(q => q[1] >= wc[1]).sort((p, q) => p[0] - q[0]).map(q => [q[0], q[1] + 4]);
    EL.ribbon(C, lipF, t => 4.5 + 1.5 * Math.sin(t * 13), 'water', { seed: 7, ends: 'taper', streaks: 3, edge: 1.4 }); }
  // the elementalist, facing left: near hand out flat over the water, the drops falling from his inked fingertips
  const cls = 'elementalist', ao = { mirror: true, hide: ['sign', 'book'] }, sc = 1.5, at = [850, 600];
  let pose = { torso: 2, head: 14, thigh_n: -6, shin_n: 6, thigh_f: 8, hand_n: -20, upperarm_f: -4, forearm_f: 6, hand_f: 0 };
  const tipT = [hit[0] + 6, hit[1] - 78];
  pose = EL.reachAlly(C, cls, pose, at, sc, ao, '_n', A => A.tipOf('index'), tipT, { sh: [-130, 20], el: [0, 120] }).pose;
  // turn the hand so it lies flat, fingers forward (its fingertips level with its palm)
  { let best = null; for (let h = -90; h <= 90; h += 4) { const p = Object.assign({}, pose, { hand_n: h }), A = EL.ally(C, cls, p, at, sc, ao), d = Math.abs(A.tipOf('index')[1] - A.palm()[1]) + Math.abs(A.tipOf('index')[0] - tipT[0]) * 0.3; if (!best || d < best.d) best = { d, h }; } pose.hand_n = best.h; }
  pose = EL.reachAlly(C, cls, pose, at, sc, ao, '_n', A => A.tipOf('index'), tipT, { sh: [-130, 20], el: [0, 120] }).pose;
  // the far arm let fall: its hand hung at his hip, behind him
  { const A0 = EL.ally(C, cls, pose, at, sc, ao), pv = A0.J('pelvis'); pose = EL.reachAlly(C, cls, pose, at, sc, ao, '_f', A1 => A1.J('hand_f'), [pv[0] + 10, pv[1] + 30], { sh: [-60, 120], el: [0, 72] }).pose; }
  const A = EL.ally(C, cls, pose, at, sc, ao), ti = A.tipOf('index'), tm = A.tipOf('middle');
  console.warn('fingertip off ' + Math.round(Math.hypot(ti[0] - tipT[0], ti[1] - tipT[1])) + ' pose ' + JSON.stringify(pose));
  A.put();
  // the two drops: the first just striking (the splash), the second in the air below his middle fingertip, a third
  // forming on his index tip
  EL.drop(C, [tm[0] - 2, (tm[1] + hit[1]) / 2 - 6], 5.5, 'fire', [0, 1]);
  EL.drop(C, [hit[0] + 1, hit[1] - 18], 4.5, 'fire', [0, 1]);
  C.raw(`<path d="${CK.pathD(CK.blob(C.r, [ti[0], ti[1] + 4], 4, 7, 0.3, 0.8), true)}" fill="${fc.body}" stroke="${fc.dark}" stroke-width="1.4"/>`);
  return C.svg();
};
