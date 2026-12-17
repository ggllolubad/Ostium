'use strict';
// Ironbark Rub, redo 3 (medium two-shot). Chain: the bulwark stands braced at right, facing the foes off the right
// edge, roaring, his near arm bent with the gauntleted fist clenched at his waist -> the alchemist at left, behind his
// near side, dips his fingers in the open salve pot held at his chest and smears the dark salve onto the bulwark's
// near shoulder -> from the smear, furrowed bark spreads over the bulwark's pauldron and upper arm and on down over the
// vambrace, its ragged front partway down the forearm with a wet band of salve soaking ahead of it; bare steel
// beyond (A hero gains Block). No foes: one idea.
// Stance RUB (redo 3; the bare-forearm crop is dropped): from the thighs up; near arm raised and bent, the fist on the
// bulwark's pauldron; far fist at the chest with the pot.
// Anchors: the bulwark's rig (measured: his near shoulder, elbow and wrist joints, and the drawn polygons of
// upperarm_n and forearm_n); the bark is each limb's own hull (barkSheath), clipped on the forearm at a ragged front
// placed in the forearm's own frame (elbow -> wrist); the smear point is on the upper arm's hull, a third of the way
// from shoulder to elbow; the alchemist's near fist is solved (reach) onto the smear point; the pot is placed from his
// far fist.
// Layers: floor shadow -> the alchemist (whole) -> his pot -> his far fist again -> the bulwark (whole) -> the bark
// on his upper arm (pauldron) -> the bark on his forearm (clipped to its ragged front) -> the wet salve band at the
// front -> the smear under the alchemist's fist -> the alchemist's near forearm and fist again -> salve squeezed out
// round the knuckles.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_ironbark_rub', { land: [600, 60] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // ---- the bulwark, braced, facing right, roaring; his near fist raised clenched in front of his shoulder
  const bo = { cls: 'bulwark', at: [730, 520], scale: 1.25, hide: ['door', 'mace', 'bedroll'] };
  const bpose = { head: -16, torso: -10, upperarm_n: -4, forearm_n: 62 }, B = A.hero(C, bpose, bo), bb = { d: 0 };
  const sh = B.J('upperarm_n'), el = B.J('forearm_n'), wr = B.J('hand_n');
  // a limb's frame (t along ja -> jb, k across, k > 0 the upper side) and its measured half-widths along it
  const frame = (a, b, bone) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let n = [-u[1], u[0]]; if (n[1] > 0) n = [-n[0], -n[1]];
    const F = (t, k) => [a[0] + u[0] * L * t + n[0] * k, a[1] + u[1] * L * t + n[1] * k], pr = B.pts(bone).map(q => [((q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1]) / L, (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]]);
    const bins = 12, t0 = Math.min(...pr.map(q => q[0])), t1 = Math.max(...pr.map(q => q[0])), up = [], lo = [];
    for (let i = 0; i < bins; i++) { const s0 = t0 + (t1 - t0) * i / bins, s1 = t0 + (t1 - t0) * (i + 1) / bins, inb = pr.filter(q => q[0] >= s0 && q[0] <= s1); up.push(inb.length ? Math.max(...inb.map(q => q[1])) : 20); lo.push(inb.length ? -Math.min(...inb.map(q => q[1])) : 20); }
    const at = (arr, t) => { const x = Math.max(0, Math.min(bins - 1, (t - t0) / (t1 - t0) * bins - 0.5)), i = Math.floor(x), w = x - i; return arr[i] * (1 - w) + arr[Math.min(bins - 1, i + 1)] * w; };
    return { F, u, n, L, t0, t1, kU: t => Math.max(8, at(up, t)), kL: t => Math.max(8, at(lo, t)) }; };
  const UA = frame(sh, el, 'upperarm_n'), FA = frame(el, wr, 'forearm_n');
  // the smear point: on the upper arm, a third of the way from shoulder to elbow, a little above its middle
  // the smear point: on the pauldron's back (the drawing's point furthest toward the alchemist, up and back), 22 px in
  const pb = B.most('upperarm_n', [-0.8, -0.6]), smear = A.lerp2(pb, sh, 22 / Math.hypot(sh[0] - pb[0], sh[1] - pb[1]));
  // ---- the alchemist at left, behind the bulwark's near side
  const scale = 1.05, oP = { at: [428, 548], scale, hide: ['flask'], hand: 'hand_n' };
  const base0 = { torso: 20, head: -14 };
  const A0 = A.hero(C, base0, oP), potAt = [A0.J('torso')[0] + 60, A0.J('torso')[1] - 40];
  const bfar = A.reach(C, base0, 'f', potAt, oP, { ua: [-180, 180, 10], fa: [-150, 150, 10] });
  const bn = A.reach(C, bfar.pose, 'n', smear, Object.assign({ bend: [-150, -35] }, oP), { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const R = A.hero(C, bn.pose, oP), nf = R.fist('n'), ff = R.fist('f');
  P.ground(C, 560, 760, 612, 0.4);
  R.put();
  // the salve pot in his far fist
  const SAL = '#12160a';
  { const pc = [ff[0] + 34, ff[1] + 34];
    const pot = A.lathe(C, pc, [[0, 34], [10, 44], [30, 50], [52, 45], [64, 38], [70, 41]], { lx: -1, e: 0.34, col: '#8a5a38', dark: '#2a160a', lite: '#d8a070', spec: '#fff0d8', top: 'open', inside: SAL, w: 3, rimLit: '#ffd8a8' });
    C.raw(`<path d="M${f(pot.top.c[0] - pot.top.rx * 0.5)},${f(pot.top.c[1])}q${f(pot.top.rx * 0.4)},${f(-pot.top.ry * 0.5)} ${f(pot.top.rx * 0.9)},${f(-pot.top.ry * 0.1)}" stroke="#8a9a6a" stroke-width="2.4" fill="none" opacity="0.8"/>`);
    R.over(['hand_f']); }
  B.put();
  // ---- the bark, laid on the limbs' own drawing (masks of upperarm_n and forearm_n)
  const mU = A.limbMask(C, bpose, Object.assign({}, bo, { only: ['upperarm_n'] })), mF = A.limbMask(C, bpose, Object.assign({}, bo, { only: ['forearm_n'] }));
  const BK = { rows: 8, col: '#86704f', dark: '#241a10', lite: '#ecd8b0' };
  C.raw(`<g mask="url(#${mU})">`); A.ironbark(C, UA.F, UA.t0 - 0.05, UA.t1 + 0.05, t => UA.kU(t) + 4, t => UA.kL(t) + 4, BK); C.raw('</g>');
  // the armour's own plates show through the bark (it has grown ON the steel): the upper arm drawn again, faint
  C.raw('<g opacity="0.3" style="mix-blend-mode:multiply">'); B.over(['upperarm_n']); C.raw('</g>');
  // the forearm: bark from the elbow to a ragged front at tf; ahead of it a wet band of salve soaking down the steel
  const tf = 0.4, NE = 13, edge = [];
  for (let i = 0; i <= NE; i++) { const k = -72 + 144 * i / NE, dt = (i % 3 === 1 ? 0.12 + r() * 0.08 : (r() - 0.5) * 0.05); edge.push(FA.F(tf + dt, k)); }
  const fcid = 'fc' + C.id_(); C.def(`<clipPath id="${fcid}"><path d="${smooth([FA.F(-0.6, -90), ...edge, FA.F(-0.6, 90)], true, 0.3)}"/></clipPath>`);
  C.raw(`<g mask="url(#${mF})">`);
  // ahead of the bark: the wet salve band soaking down the steel (its far edge ragged too), a glint, a bead hanging
  { const fr = edge.map((q, i) => [q[0] + FA.u[0] * (20 + (i % 2) * 6), q[1] + FA.u[1] * (20 + (i % 2) * 6)]), band = [...edge.map(q => [q[0] - FA.u[0] * 8, q[1] - FA.u[1] * 8]), ...fr.slice().reverse()];
    C.raw(`<path d="${smooth(band, true, 0.4)}" fill="${SAL}" stroke="#030402" stroke-width="2"/>`);
    const g0 = FA.F(tf + 0.16, FA.kU(tf) * 0.55), g1 = FA.F(tf + 0.24, FA.kU(tf) * 0.5);
    C.raw(`<path d="M${f(g0[0])},${f(g0[1])}L${f(g1[0])},${f(g1[1])}" stroke="#e4f0cc" stroke-width="3" stroke-linecap="round" opacity="0.9"/>`); }
  // the bark, and the shadow its thick lip casts on the steel just ahead
  C.raw(`<path d="${smooth(edge.map(q => [q[0] + FA.u[0] * 6 + 2, q[1] + FA.u[1] * 6 + 4]), false, 0.3)}" stroke="#000" stroke-width="9" fill="none" opacity="0.45"/>`);
  C.raw(`<g clip-path="url(#${fcid})">`); A.ironbark(C, FA.F, FA.t0 - 0.05, tf + 0.3, t => FA.kU(t) + 4, t => FA.kL(t) + 4, BK); C.raw('</g>');
  C.raw(`<path d="${smooth(edge, false, 0.3)}" stroke="${INK}" stroke-width="3" fill="none"/>`);
  // a few small plates of new bark already set on the wet steel ahead of the front
  for (let j = 0; j < 3; j++) { const t = tf + 0.08 + r() * 0.08, k = (j - 1) * 30 + (r() - 0.5) * 10, c = FA.F(t, k), pl = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; pl.push([c[0] + Math.cos(a) * (7 + r() * 3), c[1] + Math.sin(a) * (4 + r() * 3)]); }
    C.raw(`<path d="${smooth(pl, true, 0.6)}" fill="#5c4b3a" stroke="${INK}" stroke-width="1.6"/><path d="M${f(c[0] - 5)},${f(c[1] - 2)}l8,-1" stroke="#c9b898" stroke-width="1.4"/>`); }
  C.raw('</g>');
  // the smear under his fist: a glossy dark patch of fresh salve on the upper arm
  C.raw(`<g mask="url(#${mU})">`);
  { // one broad swipe of salve dragged from under the fist down the pauldron: ragged edges, two finger grooves in it
    const dn = UA.u, nn = UA.n, Ls = 96, W2 = 19, Lq = [], Rq = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10, c = [smear[0] + dn[0] * Ls * t, smear[1] + dn[1] * Ls * t], w = W2 * (1 - 0.35 * t) + (r() - 0.5) * 5; Lq.push([c[0] + nn[0] * w, c[1] + nn[1] * w]); Rq.push([c[0] - nn[0] * w, c[1] - nn[1] * w]); }
    C.raw(`<path d="${smooth([...Lq, ...Rq.reverse()], true, 0.5)}" fill="${SAL}" stroke="#030402" stroke-width="2.2"/>`);
    let gr = ''; for (const o of [-6, 7]) { const a0 = [smear[0] + nn[0] * o + dn[0] * 8, smear[1] + nn[1] * o + dn[1] * 8], e = [a0[0] + dn[0] * Ls * 0.8, a0[1] + dn[1] * Ls * 0.8]; gr += `M${f(a0[0])},${f(a0[1])}L${f(e[0])},${f(e[1])}`; }
    C.raw(`<path d="${gr}" stroke="#000" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>`);
    const h0 = [smear[0] + nn[0] * 12 + dn[0] * 14, smear[1] + nn[1] * 12 + dn[1] * 14], h1 = [smear[0] + nn[0] * 9 + dn[0] * 64, smear[1] + nn[1] * 9 + dn[1] * 64];
    C.raw(`<path d="M${f(h0[0])},${f(h0[1])}L${f(h1[0])},${f(h1[1])}" stroke="#e4f0cc" stroke-width="3" stroke-linecap="round" stroke-dasharray="26 7 10 200" opacity="0.9"/>`); }
  C.raw('</g>');
  R.over(['forearm_n', 'hand_n']);
  require('fs').appendFileSync(dbg, `rub sh ${sh.map(Math.round)} el ${el.map(Math.round)} wr ${wr.map(Math.round)} bb ${bb.d.toFixed(1)} smear ${smear.map(Math.round)} nf ${nf.map(Math.round)} bn ${bn.d.toFixed(1)} bfar ${bfar.d.toFixed(1)} pose ${JSON.stringify(bn.pose)} bpose ${JSON.stringify(bpose)}\n`);
  return C.svg();
};
