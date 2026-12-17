'use strict';
// Pressure. Seen from the waist up behind a stone bench, the elementalist stands at the RIGHT of his screw press facing
// left: his far fist hauls the press's bar round, his near palm braced flat on the press's post.
// Chain: the elementalist hauls the bar round -> the screw drives the platen down -> onto a wad of cloth sodden with
// water ink (the target's largest course) -> the ink is wrung out of it: it wells out of the folds at both ends,
// floods over the bed's front edge, runs down it in thick runs and drips into a spreading pool on the bench (twice
// what the cloth seemed to hold: the course doubled; Pressure).
// Anchors: the press stands on the bench top by its base's lower edge (image point); the cloth fills the traced gap
// between the platen's lower edge and the bed (trace/el__el_pressure.json: platenLow, baseTop, paper), bulging out past
// the platen's ends; the runs leave the cloth's ends, follow the bed's traced front face (baseTop to baseLow) and end on
// the bench in the pool; his far fist is solved onto the bar's right end with the bar along the fist's axis, his near
// palm onto the press's right post.
// Layers: hero (body); bench; press; cloth; ink over the bed; pool; his arms again over the post and bar.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_pressure', C = hy.card(id, { land: [420, 330], course: 'void' });
  P.inkDefs(C);
  const topY = 556, s = 0.47, rot = -3.5, baseI = [418, 1006], baseC = [372, topY + 8], T = q => P.pinAt(baseI, baseC, rot, s, q);
  const TR = S.feats('el__' + id), L = n => TR.lines[n].map(T);
  // the hero, mirrored to face left, at the right of the press: far fist on the bar's right end, near palm on the post
  const cls = 'elementalist', ao = { mirror: true, hide: ['sign', 'book'] }, sc = 1.24, at = [752, 540];
  const barEnd = T([700, 484]), post = T([808, 770]);
  let pose = { torso: 2, head: 4, thigh_n: -6, shin_n: 6, thigh_f: 8, hand_n: 30, hand_f: 0 };
  pose = EL.reachAlly(C, cls, pose, at, sc, ao, '_f', A => A.grip(), barEnd, { sh: [-140, 20], el: [0, 72], step: 8 }).pose;
  // turn the fist (knuckles up) so the bar runs straight through it, then solve the reach again (the grip swings round
  // the wrist when the hand turns)
  for (let it = 0; it < 2; it++) { let best = null; for (let h = -70; h <= 70; h += 3) { const p = Object.assign({}, pose, { hand_f: h }), ax = EL.ally(C, cls, p, at, sc, ao).gripAxis(0), d = Math.abs(((Math.atan2(ax[1], ax[0]) * 180 / Math.PI - rot) % 180 + 270) % 180 - 90); if (!best || d < best.d) best = { d, h }; } pose.hand_f = best.h;
    pose = EL.reachAlly(C, cls, pose, at, sc, ao, '_f', A => A.grip(), barEnd, { sh: [-140, 20], el: [0, 72], step: 8 }).pose; }
  const rn = EL.reachAlly(C, cls, pose, at, sc, ao, '_n', A => A.palm(), post, { sh: [-120, 30], el: [0, 120], step: 8 }); pose = rn.pose;
  const A = EL.ally(C, cls, pose, at, sc, ao), g = A.grip();
  console.warn('grip off ' + Math.round(Math.hypot(g[0] - barEnd[0], g[1] - barEnd[1])) + ' palm off ' + Math.round(rn.d) + ' pose ' + JSON.stringify(pose));
  A.put();
  S.slab(C, -40, 1160, topY - 30, topY + 26, { col: '#6a6258', inset: 30 });
  // the press, its shadow on the bench first
  C.raw(`<ellipse cx="${f(baseC[0] + 20)}" cy="${f(baseC[1] - 2)}" rx="${f(470 * s)}" ry="14" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  EL.pin(C, id, baseI, baseC, rot, s, { filter: 'url(#fig)' });
  // ---- the cloth: a wad of linen folded on itself, sodden with water ink, squeezed between the platen and the bed. Its
  // top is the platen's own lower edge; its foot is the bed; at both ends it bulges out past the platen
  const pl = TR.lines.platenLow, bt = TR.lines.baseTop.filter(q => q[0] > 150 && q[0] < 760);
  const yb = x => { let b = bt[0]; for (const q of bt) if (Math.abs(q[0] - x) < Math.abs(b[0] - x)) b = q; return b[1] - 4; };
  const top = pl.filter(q => q[0] > 232 && q[0] < 688).map(q => [q[0], q[1] + 2]);
  const lx = 232, rx = 688, lyT = top[0][1], ryT = top[top.length - 1][1];
  const outlineI = [...top, [rx + 50, ryT + 20], [rx + 86, (ryT + yb(rx + 40)) / 2 + 4], [rx + 64, yb(rx + 40) - 8], [rx + 24, yb(rx + 20)],
    ...[640, 560, 480, 400, 320, 240].map(x => [x, yb(x)]), [lx - 24, yb(lx - 18)], [lx - 66, yb(lx - 30) - 8], [lx - 86, (lyT + yb(lx - 40)) / 2 + 2], [lx - 50, lyT + 20]];
  const cl = outlineI.map(T), cid = 'cl' + C.id_(), d = smooth(cl, true, 0.35), ic = EL.INKC.void;
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.cel(d, '#3a2448', { w: 3.5, tone: 0.08, hatch: 0 });
  C.raw(`<g clip-path="url(#${cid})">`);
  const ytAt = x => { let b = top[0]; for (const q of top) if (Math.abs(q[0] - x) < Math.abs(b[0] - x)) b = q; return b[1]; };
  // the cloth's folds: two lips of linen, each with the paler weave showing on its rolled edge and ink standing dark in
  // the crease under it; the whole wad darker toward its foot where the ink has sunk
  C.raw(`<path d="${CK.pathD(cl.map(q => [q[0], q[1] + 18]), true)}" fill="${ic.dark}" opacity="0.45"/>`);
  for (const [k, v] of [[0, 0.36], [1, 0.68]]) { const ln = []; for (let x = lx - 46; x <= rx + 46; x += 14) ln.push(T([x, ytAt(x) + (yb(x) - ytAt(x)) * v + Math.sin(x * 0.025 + k * 2) * 6]));
    C.raw(`<path d="${CK.pathD(ln.map(q => [q[0], q[1] + 4]), false)}" fill="none" stroke="${ic.dark}" stroke-width="7" opacity="0.8"/>`);
    C.raw(CK.drybrush(C.r, ln.map(q => [q[0], q[1] - 3]), 6, '#9a86a8', { dry: 0.8, body: false, op: 0.7, bristles: 3 })); }
  C.raw(CK.drybrush(C.r, top.filter((q, i) => i % 2 === 0).map(q => T([q[0], q[1] + 8])), 7, '#a898b4', { dry: 0.9, body: false, op: 0.5, bristles: 3 }));
  C.raw('</g>');
  C.cel(d, 'none', { w: 3.5, tone: 0 });
  // wet gloss where the cloth bulges out at each end
  for (const q of [T([rx + 66, (ryT + yb(rx)) / 2 - 6]), T([lx - 70, (lyT + yb(lx)) / 2 - 6])]) C.raw(`<path d="M${f(q[0] - 3)},${f(q[1] - 10)}q6,8 2,20" stroke="#e8d8f8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>`);
  // ---- the ink wrung out: it wells out of the squeezed ends in two thick gouts that pour over the bed's top edge and
  // down its front, a few thinner runs between where it seeps from the folds, and all of it pools on the bench
  const bl = L('baseLow'), near = (Lc, x) => Lc.reduce((a, q) => (Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a));
  // a curtain of ink pouring over the bed's front edge under the cloth: its top is the bed's traced top edge, it runs
  // down the bed's traced front face, its foot breaking into tongues of different length; the longest reach the bench
  // and spread there in a pool. Flow lines run down it; the ends, where the cloth bulges, pour heaviest.
  const xs = []; for (let x = lx - 58; x <= rx + 58; x += 5) xs.push(x);
  const TG = [[0.03, 1.06, 0.06], [0.24, 0.62, 0.035], [0.41, 0.42, 0.03], [0.58, 0.78, 0.04], [0.77, 0.5, 0.03], [0.97, 1.06, 0.06]];
  const reachK = x => { const t = (x - (lx - 58)) / (rx - lx + 116); return Math.min(1.06, 0.22 + TG.reduce((a, [c, h, w]) => a + (h - 0.22) * Math.exp(-(((t - c) / w) ** 2)), 0)); };
  const topE = xs.map(x => T([x, yb(x) + 3])), foot = xs.slice().reverse().map(x => { const a = T([x, yb(x) + 3]), b = near(bl, a[0]); return [a[0], a[1] + (b[1] + 6 - a[1]) * reachK(x)]; });
  const curtain = [T([lx - 66, yb(lx - 66) - 6]), ...topE, T([rx + 66, yb(rx + 66) - 6]), ...foot];
  const flow = []; for (let k = 0; k < 9; k++) { const x = lx - 40 + k * (rx - lx + 80) / 8, a = T([x, yb(x) + 6]), b = near(bl, a[0]); flow.push([a, [a[0] + 2, (a[1] + b[1]) / 2], [a[0] + 1, b[1]]]); }
  // the pool first, so the curtain falls into it
  { const b0 = near(bl, T([lx - 70, 0])[0]), b1 = near(bl, T([rx + 70, 0])[0]), pts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16, x = b0[0] - 30 + (b1[0] - b0[0] + 60) * t, y = b0[1] + (b1[1] - b0[1]) * t; pts.push([x, y + 4 + 10 * Math.sin(Math.PI * t) ** 0.4 + 5 * Math.sin(t * 17) + (t < 0.12 || t > 0.88 ? 6 : 0)]); }
    const pool = [[b0[0] - 34, b0[1] - 1], ...pts, [b1[0] + 34, b1[1] - 1], [b1[0], b1[1] - 3], [b0[0], b0[1] - 3]];
    C.raw(`<path d="${smooth(pool, true, 0.4)}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="2.2"/>`);
    for (const t of [0.15, 0.55, 0.85]) { const q = pts[Math.round(t * 16)]; C.raw(`<path d="M${f(q[0] - 26)},${f(q[1] - 5)}q16,-4 34,-1" stroke="${ic.lit}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.85"/>`); } }
  EL.waterMass(C, curtain, Object.assign({}, ic, { lit: '#a888c0' }), { lo: T([418, 990]), hi: T([418, 880]), flow, edge: 2.2 });
  // where the curtain crests the bed's edge it is lit, a broken line of light
  C.raw(CK.drybrush(C.r, topE.map(q => [q[0], q[1] + 3]), 4, '#c8b0e0', { dry: 0.7, body: false, op: 0.8, bristles: 2 }));
  // at the bulging ends the ink wells out of the cloth and over: a fat lip of ink where it leaves the cloth
  for (const x of [lx - 76, rx + 70]) { const q = T([x, yb(x) - 4]); C.raw(`<path d="${CK.pathD(CK.blob(C.r, q, 13, 9, 0.35, 0.6), true)}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.8"/><path d="M${f(q[0] - 6)},${f(q[1] - 6)}q6,-4 12,0" stroke="#d8c0f0" stroke-width="2.2" fill="none" stroke-linecap="round"/>`); }
  // his arms again, over the press's post and bar: the fist closing on the bar's end, the palm flat on the post
  A.put(['upperarm_f', 'forearm_f', 'hand_f']);
  A.put(['upperarm_n', 'forearm_n', 'hand_n']);
  if (process.env.DBG) { for (const [q, c] of [[A.palm(), 'red'], [post, 'cyan'], [g, 'yellow'], [barEnd, 'lime'], [A.J('hand_n'), 'magenta']]) C.raw(`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="${c}"/>`); }
  return C.svg();
};
