'use strict';
// Midnight Oil (file id or_borrowed_time; Oracle, Chronomancer: next round +1 vigour, gain 7 stress, exhaust). The name
// drawn literally: burning the midnight oil. Chain: it is midnight: both hands of the clock on her chest stand at twelve
// -> the Chronomancer is still at her desk, writing on in an open book with a quill -> by an oil lamp whose oil is
// almost gone (the oil low in the glass font, a dark tide-line high above where it stood at dusk; the flame small and
// guttering, a thread of smoke off it) -> the strain on her: her head too heavy to hold up, propped on her far fist,
// bowed low over the page (the stress), and still she writes (the vigour borrowed from tomorrow).
// Anchor: her far fist under her chin (solved from the rig's head), and the desk is placed FROM that arm: its top's far
// edge just under the far elbow, so the elbow rests on it. The book lies on the desk top; the quill's nib is on its
// right page and her near fist is solved so the quill (square to the forearm, nib down) puts its nib there. The lamp
// stands on the desk top beyond the book. The clock's face is the rig's own (measured from the torso polygons).
// Layers: lamp glow -> the desk -> her (seated behind it: drawn clipped to above the desk's far edge plus her arms,
// which lie on the desk top) -> the dial at twelve on her chest -> the book -> the lamp -> the quill -> her near fist
// again over it.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), Kit = require('../kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('or_borrowed_time', { land: [860, 250] }); P.inkDefs(C); const r = C.r;
  const cls = 'oracle_chronomancer', o = { at: [330, 500], scale: 1.42, hide: ['staff', 'hourglass', 'robe_front'] }, base = { torso: 22, head: 24, hand_n: 0, hand_f: 0 };
  // ---- the far fist under her chin
  // (the chin: the lowest point of the head's drawing in its front half, i.e. the face, not the hood behind it)
  const R0 = X.fig(C, cls, base, o), hb = R0.bbox('head'), chin = R0.pts('head').filter(q => q[0] > hb[0] + (hb[2] - hb[0]) * 0.6).reduce((b, q) => (q[1] > b[1] ? q : b));
  const bf = X.reach2(cls, base, o, 'f', [chin[0] - 6, chin[1] + 15], { ua: [-170, 90], fa: [-160, 160] });
  const Rf = X.fig(C, cls, bf.pose, o), elb = Rf.J('forearm_f');
  // ---- the desk, placed from the far elbow: its top's far edge just below it
  const yFar = elb[1] + 14, yNear = yFar + 70, yTop = (yFar + yNear) / 2;
  // ---- the book on the desk top, the nib's point on its right page; the near fist solved to hold the quill there
  const spine = [452, yTop + 8], nib = [spine[0] + 40, spine[1] - 6], L = 56;
  const pick = R => { const a = R.J('forearm_n'), b = R.J('hand_n'), u = X.norm([b[0] - a[0], b[1] - a[1]]), ax = [u[1], -u[0]], dn = ax[1] > 0 ? ax : [-ax[0], -ax[1]]; return { c: R.fist('n'), dn }; };
  // (the near arm must not cross the clock on her chest: any of its points over the dial costs the pose)
  const KC0 = X.chestClock(Rf, cls), clear = (R2) => { let n = 0; for (const bn of ['upperarm_n', 'forearm_n', 'hand_n']) for (const q of R2.pts(bn)) if (Math.hypot(q[0] - KC0.cc[0], q[1] - KC0.cc[1]) < KC0.cr * 1.35 + 6) n++; return n * 12; };
  let best = null; for (let k = 0; k < 4; k++) { const tgt = best ? [nib[0] - best.dn[0] * L, nib[1] - best.dn[1] * L] : [nib[0] - 20, nib[1] - L];
    const b = X.reach2(cls, bf.pose, o, 'n', tgt, { ua: [-150, 90], fa: [-150, 150], score: clear }); const R = X.fig(C, cls, b.pose, o); best = Object.assign({ pose: b.pose, d: b.d }, pick(R)); }
  const R = X.fig(C, cls, best.pose, o);
  console.error('  midnight oil: chin', chin.map(Math.round), 'fist', Rf.fist('f').map(Math.round), 'err', bf.d.toFixed(1), 'elbow', elb.map(Math.round), 'nib err', best.d.toFixed(1), 'clock', KC0.cc.map(Math.round), KC0.cr.toFixed(1), 'tip', [best.c[0] + best.dn[0] * L, best.c[1] + best.dn[1] * L].map(Math.round), 'nib', nib.map(Math.round));
  // ---- the lamp's light over the scene, then her
  const lb = [800, yTop + 10];
  C.glow(lb[0], lb[1] - 160, 300, '#ffb050', 0.35);
  // ---- the desk first: an oak top seen a little from above, its front face below in shade, running off the frame
  { const x0 = 120, x1 = 1200, top = [[x0 + 40, yFar], [x1, yFar], [x1, yNear], [x0, yNear]], front = [[x0, yNear], [x1, yNear], [x1, 640], [x0, 640]];
    C.cel(poly(top), '#6a4a2c', { w: 4, light: poly([[x0 + 40, yFar], [x1, yFar], [x1, yFar + 12], [x0 + 30, yFar + 12]]), li: 'rgba(255,220,170,0.2)', hatch: 0, tone: 0.15 });
    for (let k = 0; k < 6; k++) { const y = yFar + 8 + k * 10 + (r() - 0.5) * 4; C.raw(`<path d="M${f(x0 + 40 + r() * 80)},${f(y)}C${f(400 + r() * 200)},${f(y + 2)} ${f(700 + r() * 200)},${f(y - 2)} ${f(x1 - r() * 100)},${f(y + 1)}" stroke="#3a2414" stroke-width="1.3" fill="none" opacity="0.5"/>`); }
    C.cel(poly(front), '#4a3220', { w: 4, tone: 0.1, hatch: 0 });
    for (let k = 0; k < 7; k++) { const y = yNear + 14 + k * 14 + (r() - 0.5) * 4; C.raw(`<path d="M${x0},${f(y)}C${f(400 + r() * 200)},${f(y + 2)} ${f(700 + r() * 200)},${f(y - 2)} ${x1},${f(y + 1)}" stroke="#24160c" stroke-width="1.4" fill="none" opacity="0.55"/>`); }
    for (const x of [380, 760]) C.raw(`<path d="M${x},${f(yNear + 2)}L${x},640" stroke="#1a1008" stroke-width="2.4" opacity="0.7"/>`);
    C.raw(`<path d="M${x0},${f(yNear + 1)}L${x1},${f(yNear + 1)}" stroke="#a07a52" stroke-width="2.4" opacity="0.6"/>`); }
  // ---- her, seated behind it: drawn once, clipped to what shows above the desk's far edge and to her arms, which rest
  // on the desk top in front of it
  const armB = ['upperarm_f', 'forearm_f', 'hand_f', 'upperarm_n', 'forearm_n', 'hand_n'], cid = 'mo' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="M-50,-50L1200,-50L1200,${f(yFar + 1)}L-50,${f(yFar + 1)}Z"/>${X.polysOf(R, cls, armB).map(pg => `<path d="${X.D(pg, true)}"/>`).join('')}</clipPath>`);
  K.lit(C, () => { C.raw(`<g clip-path="url(#${cid})">`); require('../rig').rigFig(C, cls, best.pose, Object.assign({ filter: 'url(#fig)' }, o)); C.raw('</g>'); });
  // the clock on her chest at twelve, both hands straight up (on the rig's own face, clear of her arms)
  const KC = X.chestClock(R, cls); X.clockDial(C, KC, 0, 0);
  X.openBook(C, spine, { W: 104, Dp: 64, ky: 0.42 });
  // ---- the lamp: its oil burnt almost to nothing, the flame low
  const Lm = X.oilLamp(C, lb, 1.22, { oil: 0.13 });
  P.dry(C, [[Lm.flame[0], Lm.flame[1] - 2], [Lm.flame[0] - 3, Lm.flame[1] - 22], [Lm.flame[0] + 4, Lm.flame[1] - 40]], 2.6, '#c8c4bc', { dry: 0.5, body: false, op: 0.7, bristles: 3 });
  S.smoke(C, [[Lm.top[0] + 2, Lm.top[1] - 6], [Lm.top[0] - 8, Lm.top[1] - 40], [Lm.top[0] + 8, Lm.top[1] - 80], [Lm.top[0] - 4, Lm.top[1] - 120]], 16, { op: 0.35 });
  // the quill: a goose quill through the fist, square to the forearm, its inked nib on the page, its vane above
  const c0 = best.c, dn = best.dn, nn = [-dn[1], dn[0]], tip = [c0[0] + dn[0] * L, c0[1] + dn[1] * L], tail = [c0[0] - dn[0] * 74, c0[1] - dn[1] * 74];
  C.raw(`<path d="M${f(tip[0])},${f(tip[1])}L${f(tail[0])},${f(tail[1])}" stroke="#140a06" stroke-width="5" stroke-linecap="round"/><path d="M${f(tip[0])},${f(tip[1])}L${f(tail[0])},${f(tail[1])}" stroke="#e8dcc0" stroke-width="2.6" stroke-linecap="round"/><path d="M${f(tip[0])},${f(tip[1])}L${f(tip[0] - dn[0] * 12)},${f(tip[1] - dn[1] * 12)}" stroke="#1a120c" stroke-width="3" stroke-linecap="round"/>`);
  { const v0 = [c0[0] - dn[0] * 18, c0[1] - dn[1] * 18], vane = [v0, [v0[0] - dn[0] * 20 + nn[0] * 10, v0[1] - dn[1] * 20 + nn[1] * 10], [tail[0] + nn[0] * 6, tail[1] + nn[1] * 6], tail, [tail[0] - nn[0] * 3, tail[1] - nn[1] * 3], [v0[0] - dn[0] * 24 - nn[0] * 5, v0[1] - dn[1] * 24 - nn[1] * 5]];
    C.cel(smooth(vane, true, 0.6), '#d8d2c4', { w: 2, tone: 0.15, hatch: 0 });
    for (let k = 1; k < 7; k++) { const t = k / 7, p = [v0[0] - dn[0] * 56 * t, v0[1] - dn[1] * 56 * t]; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(nn[0] * 9 - dn[0] * 5)},${f(nn[1] * 9 - dn[1] * 5)}" stroke="#8a8478" stroke-width="1" opacity="0.8"/>`); } }
  R.over(['hand_n']);
  // a wet stroke of ink just left behind the nib
  C.raw(`<path d="M${f(tip[0] - 22)},${f(tip[1] + 1)}Q${f(tip[0] - 10)},${f(tip[1] - 2)} ${f(tip[0])},${f(tip[1])}" stroke="#1a0e08" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  C._R = R; return C.svg();
};
