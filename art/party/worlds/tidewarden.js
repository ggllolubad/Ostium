// World I, the Hollow Tidewarden: the drawing of world_I_b.js, touched up (2026-12-22, to art/process/GRADING.md). Same man,
// stance, armour and pivots. Changed: the hole through him is a torn unmade place with the cut plate, mail and flesh seen in
// its wall and no pale ring round it; the thing that lives there is a sea-slater with plates, legs and feelers; the second
// round hole in the axe is gone; the plates carry planes of light and a keel instead of one level band; water runs from the
// sights as water; barnacles, mussels and weed are the kingdom's newer ones (kit_drowned2.js).
'use strict';
const K = require('../kit');
const X0 = require('./kit_I_b');
const D = require('./kit_drowned2');
const { E, B, G, INK } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, norm, Fig } = E;
const { PAL } = X0;
const WORLD = { shadowTint: '#2a2a38', mud: '#1e2a24' };
// the old names, drawn with the newer growths
const X = Object.assign({}, X0, {
  barnacles: (f, c, rx, ry, n, r) => { const l = []; for (let i = 0; i < n + 2; i++) { const a = f.r() * 6.283, q = Math.sqrt(f.r()) * 0.85; l.push([c[0] + Math.cos(a) * rx * q, c[1] + Math.sin(a) * ry * q, r * (0.75 + f.r() * 0.7)]); } D.barnacles(f, l); },
  mussel: (f, c, a, s) => D.mussel(f, c, a, s * 1.05),
  kelp: (f, p, l, w, s) => D.weed(f, p, l, w * 1.9, s, { twist: 0.4 + f.r() * 0.25, float: l > 90 ? 1 : 0 }),
  drip: (f, p, s = 1) => D.drop(f, p, s * 1.1),
  puddle: (f, c, rx) => D.wetGround(f, c, rx, rx * 0.075, 0.5),
});
// planes on a plate shaped round a limb a -> b: the keel down its middle, the lit face on the light's side, the turned face
// hatched, a bright worn line along the keel and along the top edge
function keel(f, poly, a, b, w0, w1, t0, t1, col) {
  const d = norm(sub(b, a)), n = [-d[1], d[0]], g = n[0] * f.L[0] + n[1] * f.L[1] > 0 ? 1 : -1, P = (t, u) => lp(a, b, t, g * u * (w0 + (w1 - w0) * t) / 2), lt = mix(col, '#e6ece6', 0.45);
  D.clip(f, poly, () => { D.cel(f, [P(t0, -0.1), P((t0 + t1) / 2, -0.16), P(t1, -0.1), P(t1, -1.4), P(t0, -1.4)], '#23282e', 0.42, 0.5); D.cel(f, [P(t0 + 0.03, 0.18), P((t0 + t1) / 2, 0.12), P(t1 - 0.03, 0.2), P(t1 - 0.03, 0.66), P((t0 + t1) / 2, 0.74), P(t0 + 0.03, 0.66)], lt, 0.4, 0); f.stroke([P(t0, 0.02), P((t0 + t1) / 2, -0.03), P(t1, 0.02)], 3, '#1a1e22', { op: 0.6 }); f.stroke([P(t0 + 0.02, 0.12), P((t0 + t1) / 2, 0.06), P(t1 - 0.02, 0.12)], 2.6, '#e2e8e2', { op: 0.55 }); });
}

function tidewarden() {
  const [Wc, Hc] = K.TIERS.elite, GY = Hc - 30;
  const sp = X.space(2.0, 540, GY), { Z, ZZ, W, k } = sp;
  const f = new Fig(K.foeBase(110, Object.assign({}, WORLD, { groundY: GY, grimeY: Z([0, 600])[1] })));
  const steel = '#6c7676', steelD = '#4e5858', steelL = '#8a9494', mail = '#4f5556', tab = PAL.bb, flesh = '#a8a898', fleshS = '#6a667a';
  const PL = (o = {}) => Object.assign({ fill: steel, tex: 'mottle110', texOp: 0.3, maxShade: 20 }, o);
  const FL = (o = {}) => Object.assign({ fill: flesh, shadow: fleshS, shade: 0.3, tex: 'mottle110', texOp: 0.3, maxShade: 14 }, o);
  const S = B.spine(Z([304, 250]), Z([300, 345]), Z([292, 458]), W(100));
  const P = Z([292, 458]);
  const SN = S.at(-0.46, 0.13), SF = S.at(0.74, 0.12);
  const HN = S.at(-0.28, 1.0), HF = S.at(0.3, 0.98);
  const KN = Z([254, 612]), AN = Z([240, 742]), KF = Z([338, 608]), AF = Z([352, 740]);
  const EN = Z([214, 404]), WN = Z([268, 470]);
  const EF = Z([388, 382]);
  const hx = y => 446 - 6 * (792 - y) / 680; // halberd haft x at a human-space height
  const hb = Z([hx(792), 792]), ht = Z([hx(150), 150]), hA = Math.atan2(ht[1] - hb[1], ht[0] - hb[0]);
  const WF = Z([hx(410), 410]);
  const HC = Z([320, 202]), hAng = 0.1;

  f.joint('pelvis', P).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.2, -0.04), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('halberd', WF, 'hand_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('sword', S.at(-0.5, 0.95), 'pelvis');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('tabard', S.at(0.3, 0.92), 'pelvis').joint('skirt_back', S.at(-0.6, 0.92), 'pelvis');

  X.puddle(f, Z([300, 794]), W(150)); // root layer: the ground never moves with the rig
  f.bone('pelvis');
  // ---- back flap of the tabard, behind the legs
  f.bone('skirt_back');
  f.part([S.at(-0.85, 0.9), S.at(-0.2, 0.92), Z([262, 640]), [...Z([250, 676]), 1], Z([236, 650]), [...Z([222, 690]), 1], Z([212, 640]), Z([214, 560])], { fill: mix(tab, '#000', 0.2), tex: 'weave110', texOp: 0.5, shadow: '#07090e' });

  // ---- far arm, behind the torso: rerebrace down to the elbow, forearm out to the haft
  f.bone('upperarm_f');
  f.part(limb(SF, EF, W(44), W(38)), FL());
  f.part(plate(SF, EF, 0.2, 0.92, W(46), W(40), { bow: W(3) }), PL({ fill: steelD }));
  f.bone('forearm_f');
  f.part(limb(EF, WF, W(38), W(30)), PL({ fill: steelD }));
  f.part(plate(EF, WF, 0.1, 0.85, W(40), W(32), { bow: W(2) }), PL());
  X.verd(f, lerp(EF, WF, 0.5), W(20), W(8), 5);
  f.part(ell(add(EF, [-W(4), W(6)]), W(17), W(13), 0.4, 14), PL({ fill: steelD, k: 0.8 }));
  X.coral(f, add(EF, [W(4), W(10)]), 1.9, W(26), W(7));

  // ---- legs: cuisses, articulated knee cops grown over with coral, greaves crusted with barnacles, sabatons
  const leg = (H0, Kp, A, ang, col, colD, side) => {
    const th = side > 0 ? 'thigh_f' : 'thigh_n', sh = side > 0 ? 'shin_f' : 'shin_n', ft = side > 0 ? 'foot_f' : 'foot_n';
    f.bone(th);
    f.part(limb(H0, Kp, W(70), W(50), side > 0 ? { q: [[0.35, 0.16, 0.2]] } : { p: [[0.4, 0.14, 0.22]] }), { fill: mail, tex: 'mail110', texOp: 0.8 });
    keel(f, f.part(plate(H0, Kp, 0.32, 0.94, W(62), W(50), { bow: W(4) }), PL({ fill: col })), H0, Kp, W(66), W(54), 0.32, 0.94, col);
    // swollen flesh pushing out of the gap behind the knee
    f.part(ell(lp(H0, Kp, 0.95, -side * W(22)), W(16), W(12), 0.3, 12), FL({ cast: false }));
    X.livid(f, lp(H0, Kp, 0.95, -side * W(22)), W(10), W(8), 3);
    f.bone(sh);
    f.part(limb(Kp, A, W(48), W(34), side > 0 ? { p: [[0.3, 0.2, 0.18]] } : { q: [[0.3, 0.22, 0.18]] }), PL({ fill: colD }));
    keel(f, f.part(plate(Kp, A, 0.06, 0.94, W(50), W(36), { bow: W(3) }), PL({ fill: col })), Kp, A, W(54), W(40), 0.06, 0.94, col);
    { const st = v => { const q = lp(Kp, A, v, 0); return [add(q, [-W(23), -W(1)]), add(q, [0, W(4)]), add(q, [W(22), -W(1)])]; }; for (const v of [0.22, 0.78]) { f.line(st(v), W(5) + 3, INK); f.line(st(v), W(5), '#4a3a2a'); f.line(st(v).map(p => add(p, [0, -W(1.2)])), W(1), '#8c7250', { op: 0.7 }); } }
    X.verd(f, lerp(Kp, A, 0.55), W(14), W(30), 7);
    X.barnacles(f, lerp(Kp, A, 0.72), W(14), W(16), 7, W(5));
    f.scratches(lerp(Kp, A, 0.35), W(12), 4);
    G.poleyn(f, Kp, side > 0 ? 0.12 : -0.28, W(31), col, colD);
    X.coral(f, add(Kp, [W(6), -W(6)]), side > 0 ? -0.5 : -2.4, W(30), W(8));
    f.bone(ft);
    B.boot(f, A, 1, W(56), mix(col, '#2a3a36', 0.25), { tex: 'mottle110', shaft: 0.2, style: 'sabaton', toe: 1.2 });
    X.barnacles(f, add(A, [W(14), W(30)]), W(14), W(6), 5, W(4));
    X.kelp(f, add(A, [-W(10), -W(4)]), W(30), W(5), W(6));
  };
  leg(HF, KF, AF, 0, steelD, mix(steelD, '#000', 0.2), 1);
  leg(HN, KN, AN, 0, steel, steelD, -1);

  // ---- torso: drowned flesh and mail under the plate (drawn whole, so the rig never shows a gap), then the plate
  const iHole = f.out.length;
  f.bone('torso');
  f.part(S.shape([[-0.06, 0.36, 0.34], [0.05, 0.94, 0.66], [0.18, 1.06, 0.94], [0.4, 0.94, 0.98], [0.62, 0.74, 0.84], [0.85, 0.66, 0.7], [1.02, 0.72, 0.66], [1.1, 0.6, 0.5]]), FL());
  f.part(S.shape([[0.05, 0.96, 0.68], [0.18, 1.08, 0.94], [0.4, 0.96, 0.98], [0.62, 0.76, 0.84], [0.8, 0.7, 0.74]]), { fill: mail, tex: 'mail110', texOp: 0.8 });
  f.bone('pelvis');
  const sk = [S.at(-0.74, 0.8), S.at(0.76, 0.8), add(S.at(0.8, 1.0), [W(8), W(18)]), Z([380, 548]), [...Z([360, 568]), 1], Z([330, 552]), [...Z([300, 574]), 1], Z([270, 554]), [...Z([240, 572]), 1], Z([218, 548]), add(S.at(-0.8, 1.0), [-W(6), W(16)])];
  f.part(sk, { fill: mail, tex: 'mail110', texOp: 0.85 });
  X.verd(f, Z([300, 556]), W(60), W(10), 8);
  // ---- tabard: blue-black, rotted to strips, drowned-gold trim
  f.bone('tabard');
  const tb = [S.at(0.08, 0.84), S.at(0.56, 0.83), Z([360, 560]), Z([364, 600]), [...Z([358, 652]), 1], Z([348, 626]), [...Z([340, 664]), 1], Z([330, 618]), [...Z([318, 656]), 1], Z([312, 604]), Z([308, 556])];
  f.part(tb, { fill: tab, tex: 'weave110', texOp: 0.5, shadow: '#07090e' });
  f.line([S.at(0.12, 0.9), Z([312, 560]), Z([314, 604])], W(2.2), PAL.gold, { op: 0.75 });
  f.line([S.at(0.52, 0.9), Z([358, 560]), Z([360, 598])], W(2.2), PAL.gold, { op: 0.75 });
  f.stroke([Z([340, 520]), Z([346, 570]), Z([342, 612])], W(2), '#07090e'); f.stroke([Z([320, 530]), Z([324, 580])], W(1.6), '#07090e');
  for (const [x, y, l] of [[326, 588, 13], [350, 610, 9]]) { const c = Z([x, y]); f.flat([add(c, [-W(1), -W(l)]), add(c, [W(3), -W(l * 0.3)]), add(c, [W(2), W(l * 0.5)]), add(c, [0, W(l)]), add(c, [-W(2.6), W(l * 0.3)]), add(c, [-W(2), -W(l * 0.4)])], '#05070a', { stroke: '#05070a', sw: 1.6 }); for (let i = 0; i < 4; i++) f.line([add(c, [-W(2.4), W(l * (i / 3 - 0.5))]), add(c, [W(2.2), W(l * (i / 3 - 0.42))])], 1.1, '#5a6a8a', { op: 0.6 }); } // worm-eaten rents, a few threads across them

    X.verd(f, Z([334, 600]), W(26), W(30), 6, '#3a5a50');
  X.kelp(f, Z([352, 560]), W(80), W(6), W(4));

  f.bone('torso');
  // backplate edge and the globose breastplate, its lower plackart riveted over it
  f.part(S.shape([[0.08, 0.9, 0.0], [0.3, 0.98, 0.0], [0.6, 0.78, 0.0], [0.8, 0.7, 0.0]]), PL({ fill: steelD }));
  const bp = S.shape([[0.1, 0.78, 0.72], [0.3, 0.9, 1.02], [0.5, 0.8, 0.98], [0.7, 0.66, 0.8]]);
  D.clip(f, f.part(bp, PL({ shade: 0.4, k: 0.75, maxShade: 26 })), () => { // it turns: the far breast lit, the near side falling away, light caught along the medial ridge
    D.cel(f, [S.at(-0.9, 0.08), S.at(-0.36, 0.12), S.at(-0.44, 0.34), S.at(-0.3, 0.56), S.at(-0.36, 0.74), S.at(-1.0, 0.74)], '#23282e', 0.42, 0.55); D.cel(f, [S.at(0.1, 0.13), S.at(0.6, 0.14), S.at(0.86, 0.26), S.at(0.9, 0.42), S.at(0.7, 0.4), S.at(0.6, 0.2), S.at(0.2, 0.2)], '#dfe6e0', 0.36, 0); D.cel(f, [S.at(-0.34, 0.16), S.at(-0.04, 0.15), S.at(-0.12, 0.28), S.at(-0.34, 0.3)], '#dfe6e0', 0.24, 0);
    for (const [u, v, l] of [[-0.62, 0.18, 0.2], [0.72, 0.3, 0.14], [-0.5, 0.36, 0.16]]) f.stroke([S.at(u, v), S.at(u + 0.02, v + l * 0.5), S.at(u - 0.01, v + l)], W(3), '#6e4a34', { op: 0.42 }); });
  f.part(S.shape([[0.52, 0.74, 0.88], [0.62, 0.7, 0.82], [0.74, 0.64, 0.74], [0.8, 0.62, 0.7]]), PL({ fill: mix(steel, steelD, 0.4) }));
  f.line([S.at(-0.2, 0.6), S.at(0.3, 0.6), S.at(0.8, 0.56)], 1.4, INK, { op: 0.6 });
  for (const u of [-0.5, 0.0, 0.5]) f.rivet(S.at(u, 0.6), W(2.4));
  f.line([S.at(0.62, 0.16), S.at(0.7, 0.3)], 1.6, INK, { op: 0.6 }); // medial ridge above the hole
  f.line([S.at(0.0, 0.16), S.at(-0.4, 0.3)], 2, steelL, { op: 0.6 }); // worn-bright edge
  f.flat(ell(S.at(-0.3, 0.44), W(14), W(9), -0.4), '#262c2e', { op: 0.5 }); // dent
  f.scratches(S.at(-0.2, 0.34), W(26), 8);
  X.pits(f, S.at(0.1, 0.4), W(60), W(50), 40);
  for (let i = 0; i < 6; i++) f.rivet(S.at(-0.5 + i * 0.22, 0.1 + Math.abs(i - 2.5) * 0.01), W(2.2));
  X.verd(f, S.at(0.1, 0.3), W(46), W(40), 16);
  X.barnacles(f, S.at(-0.45, 0.22), W(16), W(14), 6, W(5));
  // drowned-gold cathedral door emblem, half eaten by the hole
  const em = S.at(-0.2, 0.5);
  f.part([[...add(em, [-W(12), W(16)]), 1], add(em, [-W(12), -W(2)]), add(em, [-W(6), -W(11)]), add(em, [0, -W(14)]), add(em, [W(6), -W(11)]), add(em, [W(12), -W(2)]), [...add(em, [W(12), W(16)]), 1]], { fill: PAL.gold, shade: 0.35, inkW: 1.2, cast: false, tex: 'mottle110' });
  f.flat([[...add(em, [-W(5), W(14)]), 1], add(em, [-W(5), W(1)]), add(em, [0, -W(6)]), add(em, [W(5), W(1)]), [...add(em, [W(5), W(14)]), 1]], '#14100c'); f.line([add(em, [-W(12), W(16)]), add(em, [W(12), W(16)])], W(1.6), PAL.goldL, { op: 0.7 });
  X.verd(f, em, W(8), W(10), 3);
  // faulds: three lames
  for (let i = 0; i < 3; i++) {
    const v0 = 0.72 + i * 0.07;
    f.part([S.at(-0.68 - i * 0.04, v0), S.at(0.74 + i * 0.04, v0 - 0.01), S.at(0.77 + i * 0.04, v0 + 0.09), S.at(-0.71 - i * 0.04, v0 + 0.09)], PL({ fill: i % 2 ? steelD : steel, shade: 0.5, inkW: 1.4, sharp: true }));
    f.rivet(S.at(0.6, v0 + 0.045), W(2.4)); f.rivet(S.at(-0.5, v0 + 0.045), W(2.4));
    f.line([S.at(-0.6, v0 + 0.01), S.at(0.6, v0 + 0.005)], 1, steelL, { op: 0.45 });
  }
  X.verd(f, S.at(0.2, 0.8), W(50), W(10), 8);
  // sword belt, rotted, a mussel cluster at the buckle, a rusted door key on a ring
  { const bl = D.curve([S.at(-0.86, 0.91), S.at(-0.5, 0.95), S.at(0, 0.975), S.at(0.45, 0.96), S.at(0.88, 0.9)], 7), rg = [S.at(-0.72, 0.7), S.at(0.76, 0.7), S.at(0.8, 0.9), S.at(0.83, 1.1), S.at(-0.8, 1.1), S.at(-0.75, 0.9)].map(p => [...p, 1]); D.clip(f, rg, () => { f.line(bl, W(12) + 5, INK); f.line(bl, W(12), '#3a3226'); f.line(bl.map(p => add(p, [0, -W(4)])), W(1.6), '#8a7656', { op: 0.7 }); f.line(bl.map(p => add(p, [0, W(3.8)])), W(3), '#14100b', { op: 0.6 }); for (let i = 3; i < bl.length - 2; i += 5) f.line([add(bl[i], [-W(1), -W(5)]), add(bl[i], [W(1.6), W(5)])], 1.4, '#14100b', { op: 0.6 }); }); }
  f.part([S.at(0.36, 0.92), S.at(0.54, 0.92), S.at(0.54, 1.0), S.at(0.36, 1.0)], { fill: PAL.rust, shade: 0.4, inkW: 1.2, sharp: true });
  for (const [u, a] of [[0.3, 0.4], [0.6, -0.3], [0.5, 1.2]]) X.mussel(f, S.at(u, 1.0), a, k * 0.9);
  const kr = S.at(-0.55, 1.02);
  X.chainLinks(f, [kr, add(kr, [W(2), W(16)])], W(4), '#3e3430');
  f.part([add(kr, [-W(3), W(18)]), add(kr, [W(3), W(18)]), add(kr, [W(3), W(50)]), add(kr, [W(9), W(50)]), add(kr, [W(9), W(56)]), add(kr, [-W(3), W(56)])], { fill: PAL.rust, inkW: 1.2, cast: false, sharp: true });
  f.part(ell(add(kr, [0, W(16)]), W(6), W(6), 0, 10), { fill: PAL.rust, inkW: 1.2, cast: false });
  // the hole: front opening (a clean rim cut through plate, mail and flesh), its inner wall, then see-through
  const hc = S.at(0.3, 0.42), rx = W(28), ry = W(39), wob = [1, 0.94, 1.05, 0.97, 1.02, 1.06, 0.93, 1.0, 1.05, 0.95, 1.03, 0.96, 1.01, 0.95], mouth = k => wob.map((w, i) => { const a = i / wob.length * 6.2832 - 0.3; return add(hc, rot([Math.cos(a) * rx * w * k, Math.sin(a) * ry * w * k], 0.14)); });
  // the plate bruised dark round it, and hairline cracks running out into the steel
  D.blush(f, mouth(1.16), '#0d0812', 0.5, W(5));
  for (const [a, l] of [[-2.5, 1.5], [-1.1, 1.42], [0.5, 1.36], [1.9, 1.46], [2.9, 1.3]]) { const p = k => add(hc, rot([Math.cos(a + (k - 1) * 0.3) * rx * k, Math.sin(a + (k - 1) * 0.3) * ry * k], 0.14)); f.line([p(1.0), p((1 + l) / 2), p(l)], W(1.7), '#120b16', { op: 0.85, straight: true }); f.line([p(1.0), p((1 + l) / 2)], W(0.8), '#8a5cc0', { op: 0.6, straight: true }); }
  // the wall of it: plate, then mail, then grey flesh, cut through and seen edge-on, on the side away from the light
  const mt = f.part(mouth(1), { fill: '#171b27', shadow: '#0a0c14', shade: 0.2, maxShade: 14, inkW: 0, cast: false, hatch: false }), shf = (k, dx, dy) => mouth(k).map(p => add(p, [dx, dy]));
  D.clip(f, mt, () => { f.flat(mouth(1.1), '#5d6666'); f.flat(shf(1, W(2.6), -W(2.4)), '#2a2f36'); f.flat(shf(0.99, W(4.6), -W(4)), '#7d7c78'); f.flat(shf(0.98, W(4.6), -W(4)), '#5b5668', { op: 0.6 }); f.flat(shf(0.94, W(9), -W(5)), '#0c0d16');
    for (let i = 0; i < 9; i++) { const q = lerp(mouth(1)[(4 + i) % 14], hc, 0.14); f.line([add(q, [-W(2), W(2)]), add(q, [W(3), -W(1)])], W(1), '#aeb6b4', { op: 0.5 }); } });
  const holeIn = shf(0.8, W(9.5), -W(1.5));
  f.line([...mouth(1), mouth(1)[0]], W(1.8), '#120b14'); f.line(mouth(1).slice(3, 8).map(p => add(p, [W(1.4), -W(1.4)])), W(1.1), '#c3cbc6', { op: 0.75 }); f.line(shf(0.95, W(8.4), -W(4.4)).slice(9, 12), W(1.2), '#8a5cc0', { op: 0.7 });
  X.punch(f, iHole, f.out.length, holeIn);
  // ---- the thing that lives in the hole: a pale sea-slater, clinging head up to the wall, its feelers out testing the water
  f.bone('feelers');
  f.joint('feelers', add(hc, [rx * 0.55, -ry * 0.5]), 'torso');
  { const c = [[W(13), -W(24)], [W(16), -W(14)], [W(16), -W(3)], [W(14), W(8)], [W(10), W(18)], [W(4), W(26)]].map(p => add(hc, p)), cv = D.curve(c, 4), n = 9, PLT = (o = {}) => Object.assign({ fill: '#d2c9b6', shadow: '#5c5966', light: '#f6f0e0', shade: 0.4, maxShade: W(2.4), inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }, o);
    const at = t => { const i = Math.min(cv.length - 2, Math.floor(t * (cv.length - 1))), u = t * (cv.length - 1) - i, d = norm(sub(cv[i + 1], cv[i])); return [lerp(cv[i], cv[i + 1], u), d, [-d[1], d[0]]]; };
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const [p, d, m] = at(0.12 + i * 0.12), q = add(p, mul(m, s * W(7))), k = add(add(q, mul(m, s * W(7))), mul(d, W(i * 0.8 - 3))), e = add(add(k, mul(m, s * W(1.5))), mul(d, W(6))); f.line([q, k, e], W(2) + 1.8, INK); f.line([q, k, e], W(1.5), '#cfc5b0'); }
    for (let i = n - 1; i >= 0; i--) { const [p, d, m] = at(i / n), w = W(9.4 - Math.abs(i - 3) * 0.75), l = W(7.4), Q = (a, b) => add(add(p, mul(m, a * w)), mul(d, b * l)); f.part([Q(-0.8, -0.5), Q(0, -0.75), Q(0.8, -0.5), Q(1.1, 0.35), Q(0.96, 0.8), Q(0.4, 0.5), Q(0, 0.45), Q(-0.4, 0.5), Q(-0.96, 0.8), Q(-1.1, 0.35)], PLT({ fill: mix('#d8cfbc', '#575468', i * 0.07) })); f.stroke([Q(-0.5, -0.3), Q(0, -0.5), Q(0.5, -0.3)], W(1), '#fbf6e8', { op: 0.6 }); }
    const [h0, hd0, hm] = at(0), hp = (a, b) => add(add(h0, mul(hm, W(a))), mul(hd0, -W(b))); f.part([hp(-7, -2), hp(-6.4, 4), hp(-3, 8), hp(3, 8), hp(6.4, 4), hp(7, -2), hp(0, -4)], PLT()); for (const s of [-1, 1]) { f.flat([hp(s * 3.4, 5.6), hp(s * 6, 4.4), hp(s * 6.2, 1.6), hp(s * 4.4, 2.4)], '#14121a'); }
    for (const [s, a1, a2, l] of [[1, -0.7, -1.5, 1.1], [-1, -2.2, -2.8, 1], [1, -0.2, 0.5, 0.62], [-1, -2.7, -3.5, 0.6]]) { const p0 = hp(s * 3, 7), p1 = add(p0, rot([W(24) * l, 0], a1)), p2 = add(p1, rot([W(30) * l, 0], a2)), p3 = add(p2, rot([W(24) * l, 0], a2 + s * 0.5)), q = D.curve([p0, p1, p2, p3], 6); f.stroke(q, W(3) + 1.6, INK, { taper: 'start' }); f.stroke(q, W(1.9), '#e8dfcc', { taper: 'start' }); for (let i = 2; i < q.length - 3; i += 2) f.flat(ell(q[i], W(0.7), W(0.7), 0, 5), '#8d8478'); } }

  // ---- head: bevor over the chin, a closed sallet with the visor rusted shut, water running from the sights
  f.bone('head');
  const hF = frame(HC, hAng, W(114));
  // swollen grey flesh bulging between the bevor and the breastplate
  f.part(hF([[-0.42, 0.42], [-0.1, 0.52], [0.3, 0.58], [0.36, 0.72], [-0.1, 0.74], [-0.44, 0.62]]), FL());
  X.livid(f, hF([[-0.05, 0.62]])[0], W(16), W(5), 4);
  f.part(hF([[0.48, 0.06], [0.52, 0.3], [0.4, 0.56], [0.08, 0.66], [-0.22, 0.58], [-0.34, 0.32], [-0.12, 0.2], [0.2, 0.12]]), PL({ fill: steelD }));
  for (let i = 0; i < 2; i++) f.line(hF([[-0.28 + i * 0.04, 0.42 + i * 0.1], [0.42 - i * 0.04, 0.44 + i * 0.1]]), 1.4, INK, { op: 0.55 });
  f.rivet(hF([[-0.2, 0.36]])[0], W(2.4));
  const sal = [[0.46, 0.12, 1], [0.52, -0.1], [0.42, -0.36], [0.18, -0.52], [-0.12, -0.55], [-0.38, -0.44], [-0.54, -0.18], [-0.62, 0.06], [-0.82, 0.26], [-0.98, 0.42, 1], [-0.66, 0.4], [-0.4, 0.3], [-0.12, 0.22], [0.2, 0.17]];
  D.clip(f, f.part(hF(sal), PL({ shade: 0.4, maxShade: 26 })), () => { D.cel(f, hF([[-0.7, 0.0], [-0.44, -0.12], [-0.2, 0.0], [0.06, 0.06], [0.3, 0.04], [0.56, -0.02], [0.56, 0.3], [-1.1, 0.6]]), '#23282e', 0.4, 0.55); D.cel(f, hF([[-0.1, -0.5], [0.16, -0.48], [0.38, -0.3], [0.44, -0.18], [0.3, -0.2], [0.12, -0.34], [-0.12, -0.4]]), '#dfe6e0', 0.42, 0); D.cel(f, hF([[-0.46, -0.3], [-0.24, -0.46], [-0.2, -0.34], [-0.4, -0.12], [-0.52, -0.08]]), '#dfe6e0', 0.2, 0); D.cel(f, hF([[-0.5, 0.14], [-0.7, 0.24], [-0.94, 0.4], [-0.8, 0.28], [-0.62, 0.12]]), '#dfe6e0', 0.35, 0);
    for (const [x, y, l] of [[-0.3, -0.24, 0.2], [-0.52, 0.0, 0.16], [0.06, -0.3, 0.14]]) f.stroke([...hF([[x, y]]), add(hF([[x, y]])[0], [W(1), W(l * 50)]), add(hF([[x, y]])[0], [0, W(l * 100)])], W(4), '#6e4a34', { op: 0.42 }); });
  f.line(hF([[-0.1, -0.54], [0.2, -0.46], [0.4, -0.28]]), 2.2, INK, { op: 0.6 }); // comb ridge
  f.line(hF([[-0.2, -0.5], [0.12, -0.46], [0.32, -0.32]]), 1.6, steelL, { op: 0.6 });
  // visor: the upper face plate, its pivot rivet, the sight slit rusted half closed
  f.line(hF([[0.5, -0.26], [0.24, -0.28], [0.02, -0.2], [0.0, 0.0], [0.04, 0.14]]), 1.8, INK, { op: 0.75 }); // visor seam
  f.line(hF([[0.48, -0.23], [0.24, -0.25], [0.05, -0.18]]), 1.4, steelL, { op: 0.55 });
  f.rivet(hF([[-0.04, -0.04]])[0], W(3.2), '#8a7a62');
  f.flat(hF([[0.14, -0.12], [0.43, -0.124], [0.43, -0.092], [0.14, -0.085]]), '#050404'); // sight slit, kept inside the helm's outline
  f.flat(hF([[0.3, -0.122], [0.36, -0.12], [0.355, -0.085], [0.29, -0.088]]), '#3e2a1e'); // rust bridging the slit shut
  f.flat(hF([[0.27, -0.08], [0.4, -0.082], [0.37, -0.04], [0.3, -0.05]]), PAL.rust, { op: 0.5 });
  f.flat(hF(ell([0.3, -0.38], 0.07, 0.04, 0.3, 10)), '#3e4a48', { op: 0.45 }); // dent
  X.verd(f, hF([[-0.2, -0.2]])[0], W(40), W(26), 14);
  X.pits(f, hF([[-0.1, -0.2]])[0], W(40), W(26), 24);
  X.barnacles(f, hF([[-0.5, 0.16]])[0], W(16), W(10), 7, W(5));
  X.barnacles(f, hF([[0.02, -0.36]])[0], W(10), W(4), 3, W(4));
  f.scratches(hF([[0.2, -0.3]])[0], W(16), 5);
  // water running from the sights, down the visor and the bevor, dripping off
  for (const [x0, pts, wd] of [[0.2, [[0.205, 0.04], [0.21, 0.18], [0.2, 0.34], [0.18, 0.5]], 2.6], [0.42, [[0.43, 0.02], [0.455, 0.16], [0.46, 0.34], [0.44, 0.48]], 3.2]]) { const q = [hF([[x0, -0.09]])[0], ...hF(pts)], e = q[q.length - 1]; D.weep(f, [...q, add(e, [0, W(18)])], W(wd)); D.drop(f, add(e, [0, W(30)]), k * 1.2); D.drop(f, add(e, [W(1), W(52)]), k * 0.9); }
  X.coral(f, hF([[-0.72, 0.36]])[0], 2.2, W(22), W(6));

  // ---- sword sheathed at the near hip, hilt up and forward, his near hand resting on it
  f.bone('sword');
  const hd = [Math.cos(-1.22), Math.sin(-1.22)], gd = add(WN, mul(hd, -W(24))), pm = add(WN, mul(hd, W(24))), se = add(gd, mul(hd, -W(286)));
  f.part(limb(gd, se, W(17), W(13), { steps: 8 }), { fill: '#2a2620', tex: 'mottle110', texOp: 0.6, shadow: '#0e0c0a' });
  const fr = S.at(-0.6, 0.97), th = lerp(gd, se, 0.06);
  f.part([add(fr, [-W(5), 0]), add(fr, [W(5), 0]), add(th, [W(6), 0]), add(th, [-W(6), 0])], { fill: '#2e2a22', tex: 'mottle110', inkW: 1.2, cast: false }); // frog strap: belt to scabbard
  f.rivet(th, W(2.4), '#6a5a42');
  f.part(limb(lerp(gd, se, 0.86), se, W(19), W(16), { steps: 4 }), PL({ fill: '#5a5a4a', inkW: 1.3 })); // chape
  for (const t of [0.1, 0.4]) f.line([lp(gd, se, t, -W(10)), lp(gd, se, t + 0.02, W(10))], W(3), '#1a1612', { straight: true });
  X.barnacles(f, lerp(gd, se, 0.65), W(8), W(20), 6, W(4.5));
  X.kelp(f, lerp(gd, se, 0.3), W(50), W(4), W(4));
  X.verd(f, se, W(8), W(10), 4);
  f.part([add(gd, rot([-W(30), -W(4)], -1.22 + Math.PI / 2)), add(gd, rot([W(30), -W(4)], -1.22 + Math.PI / 2)), add(gd, rot([W(30), W(4)], -1.22 + Math.PI / 2)), add(gd, rot([-W(30), W(4)], -1.22 + Math.PI / 2))].map(q => [...q, 1]), PL({ fill: steelD, inkW: 1.3, cast: false })); // cross
  f.part(limb(gd, pm, W(11), W(10), { steps: 4 }), { fill: '#2a2018', shade: 0.4, inkW: 1.1, cast: false });
  f.part(ell(add(pm, mul(hd, W(6))), W(11), W(11), 0, 12), PL({ fill: mix(steel, steelD, 0.3), inkW: 1.2, cast: false })); // wheel pommel
  f.flat(ell(add(pm, mul(hd, W(6))), W(4), W(4), 0, 8), '#2a2e2e');
  // ---- near arm: elbow out behind, the gauntlet resting on the sword grip
  f.bone('upperarm_n');
  f.part(limb(SN, EN, W(46), W(38), { p: [[0.45, 0.15, 0.2]] }), FL());
  keel(f, f.part(plate(SN, EN, 0.3, 0.9, W(48), W(40), { bow: W(3) }), PL()), SN, EN, W(52), W(44), 0.3, 0.9, steel);
  X.verd(f, lerp(SN, EN, 0.6), W(14), W(18), 5);
  f.bone('forearm_n');
  f.part(limb(EN, WN, W(40), W(32)), PL({ fill: steelD }));
  keel(f, f.part(plate(EN, WN, 0.12, 0.88, W(42), W(34), { bow: W(2) }), PL()), EN, WN, W(45), W(37), 0.12, 0.88, steel);
  f.part(ell(add(EN, [-W(2), W(4)]), W(18), W(13), 2.2, 14), PL({ fill: steelD, k: 0.8 }));
  f.line([add(EN, [-W(12), -W(4)]), add(EN, [W(6), W(12)])], 1.3, INK, { op: 0.6 });
  X.coral(f, add(EN, [-W(10), W(6)]), 2.5, W(26), W(7));
  X.barnacles(f, lerp(EN, WN, 0.45), W(12), W(14), 5, W(5));
  f.scratches(lerp(EN, WN, 0.6), W(10), 4);
  f.bone('hand_n');
  B.grip(f, WN, EN, Math.atan2(-hd[1], -hd[0]), W(25), steel, { plate: true, cuff: true, name: 'tidewarden sword hand' });
  X.verd(f, WN, W(10), W(8), 3);
  X.drip(f, add(WN, [W(6), W(30)]), k);

  // ---- near pauldron (torso bone: it stays put when the arm lifts), barnacled, coral in the lames, flesh in the gap
  f.bone('torso');
  f.part(ell(add(SN, [W(12), W(24)]), W(20), W(14), 0.6, 12), FL());
  X.livid(f, add(SN, [W(12), W(24)]), W(12), W(8), 3);
  G.pauldron(f, add(SN, [W(4), -W(6)]), W(48), -0.22, steel, steelD, 3);
  X.barnacles(f, add(SN, [-W(4), -W(2)]), W(20), W(8), 9, W(5.5));
  X.verd(f, add(SN, [W(4), W(6)]), W(30), W(16), 9);
  X.coral(f, add(SN, [-W(34), W(22)]), 2.5, W(30), W(8));

  // ---- the halberd, planted: wet ash haft, a langeted socket, axe blade forward, back fluke, top spike
  f.bone('halberd');
  f.part(limb(hb, ht, W(13), W(12), { steps: 10 }), { fill: '#3e3428', tex: 'wood110', shadow: '#1a1612' });
  f.line([lp(hb, ht, 0.02, -W(3)), lp(hb, ht, 0.98, -W(3))], 1.2, '#8a7a5a', { op: 0.45, straight: true });
  for (let i = 0; i < 7; i++) f.line([lp(hb, ht, 0.5 + i * 0.016, -W(7)), lp(hb, ht, 0.51 + i * 0.016, W(7))], W(1.6), '#1e1610', { straight: true }); // grip wrap
  X.barnacles(f, lerp(hb, ht, 0.05), W(8), W(16), 5, W(4));
  X.verd(f, lerp(hb, ht, 0.2), W(6), W(40), 5, '#3a5a50');
  const HX = (y, dx) => Z([hx(y) + dx, y]);
  // langets and socket
  f.part([HX(330, -5), HX(330, 5), HX(232, 7), HX(232, -7)].map(p => [...p, 1]), PL({ fill: steelD, inkW: 1.4 }));
  for (const y of [250, 280, 310]) f.rivet(HX(y, 0), W(2.2));
  // back fluke, hooked down
  f.part([HX(188, -4), HX(186, -20), HX(190, -34), [...HX(206, -44), 1], HX(200, -30), HX(204, -16), HX(208, -4)], PL({ shade: 0.5 }));
  // axe blade: concave neck off the socket, two horns, a convex edge with chips bitten out of it, worn bright
  const blade = [HX(178, 4), HX(170, 22), HX(160, 40), [...HX(146, 56), 1], HX(162, 64), HX(184, 70), [...HX(190, 62), 1], [...HX(196, 70), 1], HX(214, 70), [...HX(222, 64), 1], [...HX(226, 69), 1], HX(240, 64), [...HX(262, 54), 1], HX(246, 38), HX(234, 22), HX(228, 4)];
  D.clip(f, f.part(blade, PL({ shade: 0.36, k: 0.8, maxShade: 16 })), () => { D.cel(f, [HX(150, 0), HX(176, 22), HX(208, 30), HX(236, 24), HX(262, 0)], '#23282e', 0.42, 0.55); D.cel(f, [HX(146, 56), HX(166, 50), HX(206, 54), HX(240, 48), HX(264, 54), HX(240, 72), HX(190, 74)], '#dfe6e0', 0.3, 0); f.stroke([HX(164, 40), HX(204, 48), HX(246, 42)], W(1.6), '#1a1e22', { op: 0.55 }); for (const [y, x, l] of [[176, 34, 22], [214, 44, 20], [192, 12, 26]]) f.stroke([HX(y, x), HX(y + l / 2, x + 1), HX(y + l, x)], W(5), '#7a4a30', { op: 0.42 }); });
  f.line([HX(150, 55), HX(166, 63), HX(184, 68)], W(2), '#b8c0c0', { op: 0.7 });
  f.line([HX(198, 68), HX(214, 68)], W(2), '#b8c0c0', { op: 0.7 }); f.line([HX(228, 67), HX(240, 62), HX(258, 54)], W(2), '#b8c0c0', { op: 0.7 });
  f.line([HX(176, 8), HX(204, 14), HX(228, 8)], 1.4, INK, { op: 0.5 }); // socket shoulder
  // pierced quatrefoil: the four lobes now merge into one cut with a rust rim (four separate dots read as a face)
  for (const [y, dx] of [[203, 28], [208, 32], [213, 28], [208, 24]]) f.flat(ell(HX(y, dx), W(4.6), W(4.6), 0, 10), PAL.rust, { op: 0.8 });
  for (const [y, dx] of [[203, 28], [208, 32], [213, 28], [208, 24]]) f.flat(ell(HX(y, dx), W(3.4), W(3.4), 0, 10), '#0d0e10');
  f.flat(ell(HX(208, 28), W(3), W(3), 0, 8), '#0d0e10');
  f.part([HX(172, -6), [...HX(114, 0), 1], HX(172, 6)], PL({ shade: 0.45 })); // top spike
  X.verd(f, HX(200, 36), W(28), W(36), 12);
  X.barnacles(f, HX(232, 24), W(16), W(8), 6, W(4.5));
  f.scratches(HX(190, 40), W(14), 5);
  // kelp draped over the lower horn and hanging plumb, dripping
  const kh = HX(258, 54);
  f.stroke([add(kh, [-W(10), -W(4)]), kh, add(kh, [W(4), W(6)])], W(8), PAL.kelp);
  for (const [l, sw] of [[110, 8], [76, -6], [140, 2]]) X.drip(f, add(X.kelp(f, add(kh, [W(sw * 0.3), W(2)]), W(l), W(6), W(sw)), [0, W(7)]), k);
  X.kelp(f, HX(330, -4), W(60), W(5), -W(6));
  // ---- far gauntlet on the haft: thumb toward the blade, back of the hand toward the elbow
  f.bone('hand_f');
  B.grip(f, WF, EF, hA, W(26), steel, { plate: true, cuff: true, name: 'tidewarden halberd' });
  X.verd(f, WF, W(12), W(10), 3);

  return f;
}
module.exports = { tidewarden, heroes: [{ key: 'hollow_tidewarden', w: K.TIERS.elite[0], h: K.TIERS.elite[1], flip: true, build: tidewarden }] };
