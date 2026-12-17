'use strict';
// Ash Reading (exhaust set; Oracle: Omen and Prime, more with the pile). Chain: an iron brazier has been knocked over and
// lies on its side, its legs in the air -> its ash has spilt out of its mouth across the flags in a low lumpy heap,
// a few specks still glowing (the burnt pile) -> the Oracle kneels at it, close -> with a bone stylus in her fist she
// cuts a sign into the ash, an eye: its lower lid and iris already cut, the upper lid
// being drawn back to the inner corner now -> she reads what is coming in it.
// Anchor: the stylus's point, at the eye's inner corner, at the furthest place on the floor her kneeling reach allows
// (measured over every arm pose). The eye is placed from it, the heap round the eye, the brazier's low lip in the
// heap's far end on a domed pile (the brazier placed from its own lip, which rests on the pile's far shoulder). Her near fist is then solved so the stylus (square to the
// forearm, point down) puts its point on the anchor.
// Layers: floor -> the thin spread -> the brazier's far legs -> the brazier -> the pile in front of its mouth -> ash
// still falling off its lip -> clinker
// and live specks -> the eye's grooves -> the Oracle (kneeling) -> the stylus -> her fist again over its grip -> the
// ash pushed up at the point.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), Kit = require('../kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('or_ash_reading', { land: [700, 380] }); P.inkDefs(C); const r = C.r;
  const cls = 'oracle', o = { at: [230, 330], scale: 1.7, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 40, head: 30, hand_n: 0 };
  const K0 = X.kneel(C, cls, base, o, { ky: 0.3, kx: 1.2 }); o.at = [o.at[0], o.at[1] + (566 - K0.floor)];
  const yFl = 566, yBack = 318;
  // ---- the floor: flagstones seen from a low, close camera, joints running back in perspective (faint: they lie
  // under the ash)
  C.raw(`<path d="M-20,${yBack}L1140,${yBack}L1140,640L-20,640Z" fill="#2a2420"/>`);
  for (const y of [yBack + 26, yBack + 66, yBack + 128, yBack + 220]) C.raw(`<path d="M-20,${f(y)}L1140,${f(y + 2)}" stroke="#140e0a" stroke-width="2.4" opacity="0.55"/>`);
  for (let k = -6; k <= 12; k++) { const x0 = 560 + k * 80, x1 = 560 + k * 190; C.raw(`<path d="M${f(x0)},${yBack}L${f(x1)},640" stroke="#140e0a" stroke-width="2.2" opacity="0.45"/>`); }
  C.raw(`<path d="M-20,${yBack + 1}L1140,${yBack + 1}" stroke="#6a5e52" stroke-width="2" opacity="0.5"/>`);
  // ---- where her stylus can reach on the floor: every arm pose's stylus point (held square to the forearm, point down,
  // L px past the fist), keeping those that land on the floor in front of her knees; the furthest of them is the iris's
  // open end, and the eye, the heap and the brazier are placed from it
  const L = 92, pick = R => { const a = R.J('forearm_n'), b = R.J('hand_n'), u = X.norm([b[0] - a[0], b[1] - a[1]]), ax = [u[1], -u[0]], dn = ax[1] > 0 ? ax : [-ax[0], -ax[1]], c = X.cen(R.pts('hand_n')); return { c, dn }; };
  let reachPt = null; { const { rigFig } = require('../rig'); for (let ua = -150; ua <= 60; ua += 6) for (let fa = -120; fa <= 60; fa += 6) { const pose = Object.assign({}, base, { upperarm_n: ua, forearm_n: fa }), R = rigFig(new Kit.Card('x', { back: false }), cls, pose, o), g = pick(R), tp = [g.c[0] + g.dn[0] * L, g.c[1] + g.dn[1] * L];
    if (tp[1] < 494 || tp[1] > 512 || g.dn[1] < 0.75) continue; if (!reachPt || tp[0] > reachPt[0]) reachPt = tp; } }
  const pt = [reachPt[0] - 12, reachPt[1]];
  // ---- the eye, from that point: pt is its inner (left) corner, where the upper lid, cut right to left, ends now
  const EW = 124, EH = 32, E = [pt[0] + EW, pt[1]], IR = 31, IRy = 18, a0 = 0, a1 = 2 * Math.PI;
  // ---- the spilt ash round the eye, running back to the knocked-over brazier, whose low lip rests in its far end
  const sc = [E[0] + 40, E[1] + 2], RX = 250, ky = 0.26, nb = 48, lm = S.lumps(r, nb, 3), lg = S.lumps(r, nb, 11);
  const basePts = []; for (let i = 0; i < nb; i++) { const a = (i / nb) * 2 * Math.PI, rr = RX * (0.86 + 0.16 * lm[i] + 0.08 * lg[i]); basePts.push([sc[0] + Math.cos(a) * rr, sc[1] + Math.sin(a) * rr * ky]); }
  // the pile: where the ash came out of the brazier it lies in a dome; the brazier's low lip rests on the pile's
  // far shoulder (the brazier placed from its own lip)
  const pc = [sc[0] + RX * 0.56, sc[1] - 14], PR = 150, pb = []; { const lp2 = S.lumps(r, 40, 3); for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * Math.PI, rr = PR * (0.86 + 0.22 * lp2[i]); pb.push([pc[0] + Math.cos(a) * rr, pc[1] + Math.sin(a) * rr * 0.26]); } }
  const dang = 142, dk = 0.96, g0 = X.brazierDish(new Kit.Card('x', { back: false }), [0, 0], dang, dk);
  const HP = X.ashSpill(C, basePts, 16, { mounds: [[0.35, 0.6], [0.7, 1]] });
  const Hp0 = X.ashSpill(new Kit.Card('x', { back: false }), pb, 56, { mounds: [[0.5, 1]], wide: 2.6 }), lipT = [pc[0] + PR * 0.5, Hp0.surf(pc[0] + PR * 0.5, 0.05) + 6], dm = [lipT[0] - g0.lowLip[0], lipT[1] - g0.lowLip[1]];
  P.ground(C, dm[0] + 60, 170, pc[1] + 30, 0.55);
  X.brazierDish(C, dm, dang, dk, 'legsBack');
  const Db = X.brazierDish(C, dm, dang, dk);
  const HPp = X.ashSpill(C, pb, 56, { mounds: [[0.5, 1]], wide: 2.6 });
  // ash still pouring over the dish's low lip into the heap: a short fall of it from the lip down onto the crest
  const lip = Db.lowLip; X.sift(C, [lip[0] - 6, lip[1] - 4], [lip[0] - 14, HPp.surf(lip[0] - 14, 0.1)], { w0: 10, w1: 18, n: 60, col: '#a8abb0', dark: '#5a5c60' });
  // clinker in it; a few specks still alight near the dish
  for (let k = 0; k < 7; k++) { const x = sc[0] + (r() - 0.5) * RX * 1.4, q = [x, HP.surf(x, 0.3 + r() * 0.5)]; C.raw(`<path d="${X.D(CK.blob(r, q, 3 + r() * 3.5, 6, 0.5, 0.6), true)}" fill="${r() < 0.5 ? '#3a342e' : '#6a655e'}" stroke="#1a1410" stroke-width="1.1"/>`); }
  for (const [dx, fr, z] of [[-40, 0.4, 4.4], [10, 0.6, 3.6], [44, 0.3, 3.2], [-70, 0.75, 3]]) S.ember(C, [pc[0] + dx, HPp.surf(pc[0] + dx, fr)], z);
  // ---- the eye cut into the heap's top: two lids (the upper run on past the outer corner into a hook), the iris
  // inside, a pit for the pupil
  const lid = s2 => Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [E[0] - EW + 2 * EW * t, E[1] + s2 * EH * Math.sin(Math.PI * t)]; });
  X.ashGroove(C, lid(1).concat([[E[0] + EW + 20, E[1] + 6]]), 7.5, { sq: 0.6 });
  X.ashGroove(C, [[E[0] + EW + 20, E[1] - 2]].concat(lid(-1).reverse()), 7.5, { sq: 0.6 });
  const iris = Array.from({ length: 25 }, (_, i) => { const t = a0 + (a1 - a0) * i / 24; return [E[0] + Math.cos(t) * IR, E[1] + Math.sin(t) * IRy]; });
  X.ashGroove(C, iris, 6.5, { sq: 0.6 });
  C.raw(`<path d="${X.D(CK.blob(r, [E[0] + 2, E[1] + 1], 7, 8, 0.4, 0.6).map(q => [q[0], E[1] + (q[1] - E[1]) * 0.6]), true)}" fill="#141212" stroke="#5a5a5e" stroke-width="1.6"/>`);
  // ---- her: kneeling at the heap, close; her near fist solved so the stylus's point lands on the iris's open end
  let best = null; for (let k = 0; k < 4; k++) { const tgt = best ? [pt[0] - best.dn[0] * L, pt[1] - best.dn[1] * L] : [pt[0], pt[1] - L];
    const b = X.reach2(cls, base, o, 'n', tgt, { ua: [-170, 140], fa: [-120, 150] }); const R = X.fig(C, cls, b.pose, o), g = pick(R); best = Object.assign({ pose: b.pose, d: b.d }, g); }
  const Kf = X.kneel(C, cls, best.pose, o, { ky: 0.3, kx: 1.2 });
  Kf.draw();
  // the stylus: a slim bone rod through the fist, square to the forearm, its point in the ash
  const g0s = [best.c[0] - best.dn[0] * 30, best.c[1] - best.dn[1] * 30], tip = [best.c[0] + best.dn[0] * L, best.c[1] + best.dn[1] * L], nn = [-best.dn[1], best.dn[0]];
  C.cel(poly([[g0s[0] + nn[0] * 5, g0s[1] + nn[1] * 5], [tip[0] - best.dn[0] * 18 + nn[0] * 3.5, tip[1] - best.dn[1] * 18 + nn[1] * 3.5], tip, [tip[0] - best.dn[0] * 18 - nn[0] * 3.5, tip[1] - best.dn[1] * 18 - nn[1] * 3.5], [g0s[0] - nn[0] * 5, g0s[1] - nn[1] * 5]]), '#d6c8a6', { w: 3, tone: 0.12, hatch: 0, light: poly([[g0s[0] + nn[0] * 5, g0s[1] + nn[1] * 5], [tip[0] + nn[0] * 1, tip[1] + nn[1] * 1], [g0s[0], g0s[1]]]), li: 'rgba(255,250,236,0.5)' });
  Kf.over(['hand_n']);
  // the ash ploughed up in front of the point as it cuts
  C.raw(`<path d="${X.D(CK.blob(r, [tip[0] + 6, tip[1] + 2], 7, 8, 0.4, 0.5).map(q => [q[0], tip[1] + (q[1] - tip[1]) * 0.7]), true)}" fill="#9a9da2" stroke="#1a1410" stroke-width="1.2"/><path d="M${f(tip[0] + 1)},${f(tip[1] - 3)}l8,-1" stroke="${X.ASH_L}" stroke-width="1.6" stroke-linecap="round"/>`);
  console.error('  ash reading: stylus tip', tip.map(Math.round), 'target', pt.map(Math.round), 'err', Math.hypot(tip[0] - pt[0], tip[1] - pt[1]).toFixed(1), 'eye', E.map(Math.round));
  C._R = Kf; return C.svg();
};
