'use strict';
// Looking Glass (redo: one foe). Chain: the Hexweaver's oval looking glass hangs on the foe's chest by a cord round
// its neck -> the foe swings its cleaver at her -> in the glass, its reflection's cleaver comes down on the reflected
// neck -> the real foe is thrown back with the same wound opening in its own neck, its cleaver arm still out; she
// stands at the left, arms hanging, and watches ("Strike, then. Your friend has the face you hate." The blow goes
// somewhere other than where it was aimed).
// Anchor: the foe (rebound). The mirror (rd/hx_obj/mirror_mirror.png, hole filled; trace/hx__mirror_mirror.json:
// glass ellipse, cord tips) hangs with its glass centre below the foe's measured chest; its cords run from the traced
// tips up to the foe's real outline at the collar (X.foeSpan). The reflection is the same foe flipped, placed so its
// hood fills the upper glass; its raised forearm comes into the glass from the top edge and its blade (X.steelCleaver)
// is solved so the edge's corner lands just inside the reflection's own outline at its collar. The real foe's split
// opens at the same place on its own neck (its back edge at collar height, from X.foeSpan).
// Layers: hero -> foe -> cords -> mirror -> glass depth -> reflection (foe, forearm, steel blade, its split) -> glass
// bevel, streaks, catch-light -> knots on the rings -> the real split.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
module.exports = () => {
  const C = hy.card('mirror_mirror', { land: [760, 300] }); P.inkDefs(C);
  // her: upright at the left, both arms hanging at her sides (each fist solved to a point straight under its shoulder)
  const sc = 1.3, o = { at: [250, 478], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -2, head: 4, thigh_n: -4, shin_n: 4, thigh_f: 8, shin_f: -2, hand_n: 80, hand_f: 80 };
  const R0 = X.probe(base, o), shn = R0.J('upperarm_n'), shf = R0.J('upperarm_f');
  const near = X.reach(base, o, 'n', [shn[0] + 26, shn[1] + 262], { sh: [-60, 120], el: [-60, 60], step: 3 });
  const far = X.reach(near.pose, o, 'f', [shf[0] + 34, shf[1] + 254], { sh: [-60, 200], el: [-60, 80], step: 3 }), pose = far.pose;
  X.draw(C, pose, o);
  // the foe, thrown back by its own blow, the cleaver arm still out at her
  const F = hy.foe(C, 'rebound', { at: [826, 614], h: 580 });
  const id = 'mirror_mirror', T = X.feats(id), ms = 0.37, M = X.pinPlan(id, T.points.gc, [F.chest[0] + 26, F.chest[1] + 160], -3, ms);
  const yc = F.collar[1] + 8, sp = X.foeSpan(F, yc), tL = M.at(T.points.tipL), tR = M.at(T.points.tipR);
  S.rope(C, [tL, [(tL[0] + sp[0]) / 2 + 4, (tL[1] + yc) / 2], [sp[0] + 4, yc]], 6, CORD);
  S.rope(C, [tR, [(tR[0] + sp[1]) / 2 - 4, (tR[1] + yc) / 2], [sp[1] - 4, yc]], 6, CORD);
  M.put(C);
  const ell = X.region(M, 'ell'), gc = M.at(T.points.gc), glass = ell.map(q => [gc[0] + (q[0] - gc[0]) * 0.97, gc[1] + (q[1] - gc[1]) * 0.97]);
  const xs = glass.map(q => q[0]), ys = glass.map(q => q[1]), gx0 = Math.min(...xs), gx1 = Math.max(...xs), gy0 = Math.min(...ys), gy1 = Math.max(...ys);
  const cid = X.glassBase(C, glass, { top: '#66727f', bot: '#181c24' });
  // the reflection: the same foe flipped (a mirror image), its hood in the upper glass
  C.raw(`<g clip-path="url(#${cid})">`);
  const Rh = 520, mR = hy.foe(C, 'stand', { at: [0, 0], h: Rh, flip: true, measure: true }), rx = (gx0 + gx1) / 2 + 6 - mR.head[0], ry = gy0 + (gy1 - gy0) * 0.38 - mR.head[1];
  C.raw('<g opacity="0.88">'); const Rf = hy.foe(C, 'stand', { at: [rx, ry], h: Rh, flip: true }); C.raw('</g>');
  // its blade: hacked down into the back of its own neck. The bite point (the edge's leading corner) is just inside
  // its outline at the collar on its back side (the left: it is flipped); the blade comes in level from the back, edge
  // down, and the fist is solved back from the bite along the blade
  const yr = Rf.collar[1] + 6, spR = X.foeSpan(Rf, yr), bite = [spR[0] + 24, yr], ua = 22 * Math.PI / 180, u = [Math.cos(ua), Math.sin(ua)], side = -1, k = Rf.s * 1.45;
  const nn = [u[1] * side, -u[0] * side], hand = [bite[0] - (u[0] * 116 + nn[0] * 44) * k, bite[1] - (u[1] * 116 + nn[1] * 44) * k], elb = [hand[0] - 40 * k, hand[1] - 130 * k];
  C.raw(`<rect x="${f(gx0)}" y="${f(gy0)}" width="${f(gx1 - gx0)}" height="${f(gy1 - gy0)}" fill="#6a7c96" opacity="0.16"/>`);
  // the forearm (the foe's own colour and rim, as hy.foe draws limbs), raised, coming in over the glass's upper edge
  if (Rf.cloak) require('../parts_pv').sleeve(C, [elb[0] - 6 * k, elb[1] - 60 * k], elb, hand, Rf.s, { col: '#0c080c', rim: C.pal[3], op: 0.8, drop: 10 });
  else C.raw(`<path d="${K.capsule(elb, hand, 24 * Rf.s, 19 * Rf.s)}" fill="#1a1018" stroke="${C.pal[3]}" stroke-width="4" stroke-opacity="0.7"/>`);
  { const q = (a2, b2) => [hand[0] + 6 + (u[0] * a2 + nn[0] * b2) * k, hand[1] + 8 + (u[1] * a2 + nn[1] * b2) * k]; C.raw(`<path d="${X.D([q(-50, -8), q(108, -12), q(118, 46), q(20, 44)], true)}" fill="#05040a" opacity="0.55"/>`); }
  const bl = X.steelCleaver(C, hand, u, side, k);
  if (!Rf.cloak) C.raw(`<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="${f(22 * Rf.s)}" fill="#1a1018" stroke="${C.pal[3]}" stroke-width="3" stroke-opacity="0.7"/>`);
  X.cut(C, [bl.bite[0] - 4, bl.bite[1] - 2], [bl.bite[0] + 26, bl.bite[1] + 10], 6, { glow: 0.6 });
  C.raw('</g>');
  X.glassTop(C, glass, cid, { glintR: 20 });
  X.knot(C, M.at([T.points.tipL[0] - 18, 112]), 6, 60, CORD); X.knot(C, M.at([T.points.tipR[0] + 18, 112]), 6, -60, CORD);
  // the same wound in the real neck: on its back edge (the right) at collar height, opening down and in
  const yr2 = F.collar[1] - 6, spF = X.foeSpan(F, yr2), w0 = [spF[1] + 2, yr2];
  X.cut(C, w0, [w0[0] - 62, w0[1] + 22], 13, { glow: 1 }); X.splitGlow(C, [w0[0] - 20, w0[1] + 6], [w0[0] - 20, w0[1] + 6], { w: 0.01, dir: [0.8, -0.6], chips: 4 });
  // its own cleaver, still out at her, laid over in steel (the stock one is a dark slab)
  X.steelCleaver(C, F.hand, X.norm([F.hand[0] - F.elbow[0], F.hand[1] - F.elbow[1]]), -1, F.s, { handle: false });
  if (process.env.HXDBG) console.warn('  HY mirror_mirror: ' + ['near', near.d.toFixed(1), 'far', far.d.toFixed(1), 'bite', bite.map(Math.round), 'hand', hand.map(Math.round), 'glass', [gx0, gy0, gx1, gy1].map(Math.round), 'F.hand', F.hand.map(Math.round)].join(' '));
  return C.svg();
};
