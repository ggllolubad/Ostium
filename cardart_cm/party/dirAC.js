// Direction A+C: A's veterans (6.4 heads, heavy) rendered in C's Living Ink crosshatch. Bulwark stands taller.
'use strict';
const E = require('./engine');
const B = require('./body');
const G = require('./gear');
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;

const T2 = require('./worlds/kit_touch2');   // second-look modelling: boots, hose, greaves, old blood (2026-12-22)

const INK = '#1a120c';
const base = seed => ({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 640, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });

// ---- rig helpers (used by dirAC2.js too)
// side(P, d, r): the region on the d side of the line through P (square to d), plus a disk of radius r round P, as an
// SVG path. A joint cut gives the parent side(P, -d, r) and the child side(P, d, r): both own the disk, so the child's
// round end always covers the parent's when it turns about P, and nothing opens at the joint.
function side(P, d, r = 0, L = 3000) {
  d = E.norm(d); const n = [-d[1], d[0]], pts = [add(P, mul(n, L)), add(add(P, mul(n, L)), mul(d, L)), add(add(P, mul(n, -L)), mul(d, L)), add(P, mul(n, -L))];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push(add(P, add(mul(n, -Math.cos(a) * r), mul(d, -Math.sin(a) * r)))); }
  return 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z';
}
// split(f, draw, cuts): one shape that spans a joint (a tall boot, a trouser tube from hip to shin, a robe from shoulder
// to hem) is drawn once by draw(), then given to each bone in cuts = [[bone, region or [regions]], ...], clipped to its
// region, in that order (the child last, on top). In the rest pose the copies coincide, so the render does not change.
function split(f, draw, cuts) {
  const i0 = f.out.length, res = draw(), body = f.out.splice(i0).join('\n');
  for (const [bone, reg] of cuts) {
    let g = body;
    for (const r of [].concat(reg)) { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${r}"/></clipPath>`); g = `<g clip-path="url(#${id})">${g}</g>`; }
    f.bone(bone); f.raw(g);
  }
  return res;
}

// ------------------------------------------------------------------ BULWARK
function bulwark() {
  const f = new Fig(base(11));
  const H = 100;
  const steel = '#7b8189', steelD = '#5c6168', gamb = '#6e5c43', oak = '#5b412a', leather = '#46301f', mail = '#5d6064', red = '#8e1f17';
  const N = [306, 248], C = [270, 338], P = [270, 470];
  const S = B.spine(N, C, P, H);
  const SN = S.at(-0.42, 0.13), SF = S.at(0.5, 0.1);
  const HN = S.at(-0.25, 1.0), HF = S.at(0.3, 0.98);
  const KF = [368, 604], AF = [376, 734], KN = [208, 612], AN = [146, 742];
  const EN = [252, 418], WN = [336, 408];
  const EF = [402, 372], WF = [430, 420];

  // skeleton: pelvis is the root; every bone rotates about its joint
  f.joint('pelvis', P).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.25, -0.08), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('mace', WN, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('door', [470, 420], 'hand_f').joint('bedroll', S.at(-0.75, -0.12), 'torso');
  // far arm (behind torso), mostly hidden by shield
  f.bone('upperarm_f');
  f.part(limb(SF, EF, 44, 36, { q: [[0.4, 0.15, 0.2]] }), { fill: gamb, tex: 'quilt11' });
  f.part(plate(SF, EF, 0.15, 0.75, 46, 40), { fill: steelD });

  // far (left) leg, forward and bent
  f.bone('thigh_f');
  f.part(limb(HF, KF, 62, 44, { q: [[0.35, 0.18, 0.2]] }), { fill: gamb, tex: 'quilt11' });
  f.bone('shin_f');
  f.part(limb(KF, AF, 42, 30, { p: [[0.3, 0.2, 0.18]] }), { fill: gamb });
  f.part(plate(KF, AF, 0.05, 0.95, 44, 34, { bow: 3 }), { fill: steelD });
  T2.greave(f, KF, AF, 0.05, 0.95, 44, 34, steelD);
  G.poleyn(f, KF, 0.15, 30, steel, steelD);
  f.bone('foot_f');
  B.boot(f, AF, 1, 54, '#5d6268', { tex: 'mottle11', shaft: 0.2, style: 'sabaton', toe: 1.2 });

  // near (right) leg, braced back
  f.bone('thigh_n');
  f.part(limb(HN, KN, 66, 46, { p: [[0.4, 0.15, 0.25]] }), { fill: gamb, tex: 'quilt11' });
  f.part(plate(HN, KN, 0.55, 0.95, 52, 44, { bow: 4 }), { fill: steel });
  f.bone('shin_n');
  f.part(limb(KN, AN, 44, 30, { q: [[0.3, 0.25, 0.18]] }), { fill: gamb });
  f.part(plate(KN, AN, 0.06, 0.92, 46, 33, { bow: 3 }), { fill: steel });
  T2.greave(f, KN, AN, 0.06, 0.92, 46, 33, steel);
  G.poleyn(f, KN, -0.35, 31, steel, steelD);
  f.scratches(lerp(KN, AN, 0.5), 14, 5);
  f.bone('foot_n');
  B.boot(f, AN, 1, 54, '#666b72', { tex: 'mottle11', shaft: 0.2, style: 'sabaton', toe: 1.2 });

  // bedroll strapped high on the back
  f.bone('bedroll');
  f.part(limb(S.at(-0.95, -0.02), S.at(-0.55, -0.22), 46, 46, { steps: 6, capK: 0.5 }), { fill: '#6b5a3e', tex: 'weave11', texOp: 0.5 });
  f.part(ell(S.at(-0.55, -0.22), 14, 23, -0.5, 12), { fill: '#7a684a', shade: 0.3 });
  f.line(ell(S.at(-0.55, -0.22), 7, 12, -0.5, 10), 1, INK, { op: 0.6 });
  for (const tt of [0.3, 0.72]) f.line([lp(S.at(-0.95, -0.02), S.at(-0.55, -0.22), tt, -24), lp(S.at(-0.95, -0.02), S.at(-0.55, -0.22), tt, 24)], 4, '#2b1c12', { straight: true });
  // gambeson torso
  f.bone('torso');
  const torso = S.shape([[-0.06, 0.32, 0.3], [0.05, 0.78, 0.55], [0.18, 0.92, 0.8], [0.4, 0.86, 0.86], [0.62, 0.74, 0.8], [0.85, 0.78, 0.76], [1.02, 0.8, 0.68], [1.1, 0.62, 0.5]]);
  f.part(torso, { fill: gamb, tex: 'quilt11', texOp: 0.6 });

  // mail skirt to mid-thigh, split over the stride
  f.bone('pelvis');
  const sk = [S.at(-0.82, 0.8), S.at(0.8, 0.8), add(S.at(0.85, 1.0), [10, 30]), [395, 560], [372, 586, 1], [330, 556], [300, 590, 1], [262, 560], [225, 590, 1], [200, 556], add(S.at(-0.85, 1.0), [-8, 26])];
  f.part(sk, { fill: mail, tex: 'mail11', texOp: 0.8 });
  f.line([[332, 556], [300, 590], [262, 560], [225, 590]], 1.2, '#2a2a2a', { op: 0.6 });

  f.bone('torso');
  // breastplate: dented, mismatched, with a lead patch
  const bp = S.shape([[0.12, 0.7, 0.62], [0.3, 0.8, 0.9], [0.5, 0.74, 0.88], [0.64, 0.7, 0.78]]);
  f.part(bp, { fill: steel, shade: 0.45, k: 0.7 });
  f.line([S.at(0.55, 0.14), S.at(0.62, 0.35), S.at(0.55, 0.6)], 1.6, INK, { op: 0.6 }); // medial ridge
  f.flat(ell(S.at(0.2, 0.38), 14, 9, -0.4), '#2b2e33', { op: 0.5 }); // dent
  f.line([S.at(0.05, 0.33), S.at(0.3, 0.42)], 1.2, '#e6e2d8', { op: 0.7 });
  f.part([S.at(-0.45, 0.42), S.at(-0.1, 0.4), S.at(-0.05, 0.56), S.at(-0.48, 0.58)], { fill: '#6d6f70', shade: 0.3, inkW: 1.2 }); // lead patch
  for (const q of [[-0.42, 0.44], [-0.1, 0.43], [-0.08, 0.54], [-0.45, 0.55]]) f.rivet(S.at(q[0], q[1]), 2.4, '#999');
  f.scratches(S.at(0.3, 0.3), 30, 8);
  // faulds (three lames)
  for (let i = 0; i < 3; i++) {
    const v0 = 0.64 + i * 0.075;
    f.part([S.at(-0.72 - i * 0.03, v0), S.at(0.8 + i * 0.03, v0 - 0.01), S.at(0.82 + i * 0.03, v0 + 0.1), S.at(-0.75 - i * 0.03, v0 + 0.1)], { fill: i % 2 ? steelD : steel, shade: 0.5, inkW: 1.4, sharp: true });
    f.rivet(S.at(0.6, v0 + 0.05), 2.4); f.rivet(S.at(-0.5, v0 + 0.05), 2.4);
  }
  // belt with pouch and ostium badge on cord
  T2.waistBelt(f, S, leather);
  f.part([S.at(-0.7, 0.9), S.at(-0.4, 0.91), S.at(-0.38, 1.1), S.at(-0.68, 1.11)], { fill: '#563a24', shade: 0.4, tex: 'mottle11', sharp: true });
  f.part([S.at(-0.72, 0.89), S.at(-0.38, 0.9), S.at(-0.4, 0.99), S.at(-0.55, 1.01), S.at(-0.7, 0.98)], { fill: '#4a301c', shade: 0.4, inkW: 1.2 });
  f.rivet(S.at(-0.55, 0.98), 2.2, '#a08a5a');
  // ostium badge on a cord at the belt
  f.line([S.at(0.05, 0.93), S.at(0.1, 1.02), S.at(0.06, 1.08)], 1.2, '#2b2119');
  G.badge(f, S.at(0.06, 1.08), 11, '#74777b', 0.08);

  // mail aventail over the shoulders
  f.bone('head');
  const HC = [328, 198];
  f.part([add(HC, [-46, 30]), add(HC, [40, 32]), S.at(0.7, 0.12), S.at(0.45, 0.2), S.at(-0.2, 0.22), S.at(-0.72, 0.12)], { fill: mail, tex: 'mail11', texOp: 0.85 });

  // great helm: flat top, riveted, eye slit, gash
  const hF = frame(HC, 0.1, 112);
  f.part(hF([[-0.42, -0.5], [-0.1, -0.6, 1], [0.3, -0.6, 1], [0.44, -0.38], [0.47, 0.1], [0.45, 0.42, 1], [0.32, 0.54], [-0.3, 0.53], [-0.45, 0.38, 1], [-0.47, -0.1]]), { fill: steel, shade: 0.5 });
  f.part(hF([[0.2, -0.6, 1], [0.3, -0.6, 1], [0.44, -0.38], [0.47, 0.1], [0.45, 0.42, 1], [0.32, 0.54], [0.22, 0.53, 1], [0.24, 0.1]]), { fill: steelD, shade: 0.4, inkW: 1.2 });
  // brow band and rivets
  f.part(hF([[-0.43, -0.31], [0.44, -0.33], [0.46, -0.22], [-0.46, -0.2]]), { fill: steelD, shade: 0.4, inkW: 1.2, sharp: true });
  for (let i = 0; i < 6; i++) f.rivet(hF([[-0.38 + i * 0.16, -0.255]])[0], 2.6);
  // eye slit (two halves split by the central ridge)
  f.flat(hF([[-0.02, -0.17], [0.21, -0.17], [0.21, -0.07], [-0.02, -0.08]]), '#050404');
  f.flat(hF([[0.27, -0.17], [0.46, -0.17], [0.46, -0.08], [0.27, -0.08]]), '#050404');
  f.flat(hF(ell([0.12, -0.12], 0.025, 0.018, 0, 8)), '#f2c46e'); // one eye catches the light
  f.part(hF([[0.21, -0.36], [0.27, -0.36], [0.28, 0.5], [0.22, 0.5]]), { fill: '#8a9099', shade: 0.4, inkW: 1 }); // central ridge
  // breaths
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) f.flat(hF(ell([0.31 + c * 0.05, 0.1 + r * 0.08], 0.012, 0.016, 0, 6)), '#050404');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) f.flat(hF(ell([0.05 + c * 0.07, 0.12 + r * 0.08], 0.013, 0.018, 0, 6)), '#050404');
  // sword gash across the face
  f.flat(hF([[-0.18, -0.02], [0.4, 0.3], [0.38, 0.33], [-0.19, 0.01]]), '#1b1c1f');
  f.line(hF([[-0.18, -0.03], [0.41, 0.28]]), 1.2, '#e8e8e8', { op: 0.8 });
  f.scratches(hF([[-0.2, 0.25]])[0], 22, 6);
  f.spatter(hF([[0.35, 0.35]])[0], 20, 14);
  // bottom rim rivets
  for (let i = 0; i < 5; i++) f.rivet(hF([[-0.35 + i * 0.17, 0.46]])[0], 2.3);


  f.bone('door');
  // shield: church door. thickness edge, planks, hinges, ring handle, keyhole
  const TL = [404, 262], TR = [524, 246], BR = [530, 786], BL = [412, 789]; // planted: the bottom edge stands on the ground line
  f.part([[390, 270], TL, BL, [398, 790]], { fill: '#3a2818', shade: 0.3, inkW: 1.4, sharp: true });
  f.part([TL, TR, BR, BL].map(p => [...p, 1]), { fill: oak, tex: 'wood11', texOp: 0.7, shade: 0.35 });
  for (let i = 1; i < 4; i++) { const t = i / 4; f.line([lerp(TL, TR, t), lerp(BL, BR, t)], 2.2, INK, { straight: true, op: 0.9 }); }
  // worn bright edges + gouges
  f.line([TL, TR], 2, '#a98a62', { straight: true, op: 0.7 });
  f.flat([[470, 300], [500, 290], [495, 296], [468, 306]], '#1c120a');
  f.flat([[430, 610], [452, 640], [447, 642], [426, 614]], '#1c120a');
  // three strap hinges with spear ends
  for (const y of [318, 498, 678]) {
    const a = [402, y + 3], b = [508, y - 12];
    f.part([[396, y - 9], [b[0] - 8, b[1] - 8], [b[0] + 14, b[1]], [b[0] - 8, b[1] + 8], [396, y + 13]], { fill: '#2f2f31', shade: 0.4, inkW: 1.4, sharp: true });
    f.part(ell([392, y + 2], 9, 13, 0), { fill: '#2f2f31', shade: 0.4, inkW: 1.2 });
    for (let k = 0; k < 4; k++) f.rivet(lerp(a, b, 0.12 + k * 0.24), 2.6, '#777');
    f.flat([[420, y + 10], [470, y + 4], [470, y + 7], [420, y + 13]], '#5a2a12', { op: 0.5 }); // rust bleed
  }
  // tally of kills scratched into the planks
  for (let i = 0; i < 7; i++) f.line([[436 + i * 6, 380 + i * -0.7], [433 + i * 6, 412]], 1.3, '#c8ab80', { straight: true, op: 0.85 });
  f.line([[431, 405], [478, 384]], 1.3, '#c8ab80', { straight: true, op: 0.85 });
  // keyhole plate on the rim and ring handle
  f.part([[410, 540], [432, 538], [434, 590], [412, 592]], { fill: '#2f2f31', shade: 0.4, inkW: 1.2, sharp: true });
  f.flat([[420, 556], [424, 556], [425, 570], [419, 570]], '#000');
  f.part(ell([496, 452], 9, 9), { fill: '#3a3a3a', shade: 0.4 });
  f.line(ell([497, 478], 15, 22, 0.1, 18).concat([ell([497, 478], 15, 22, 0.1, 18)[0]]), 4, '#2b2b2b', { k: 1 });
  f.line(ell([497, 478], 15, 22, 0.1, 18).slice(10, 16), 1.5, '#9a9a9a', { op: 0.8 });
  // red rubric strip tied to the ring
  f.part([[505, 494], [516, 496], [522, 560], [514, 600], [506, 598], [510, 556]], { fill: red, shade: 0.45, inkW: 1.2 });
  f.part([[500, 488], [514, 490], [512, 504], [500, 502]], { fill: mix(red, '#000', 0.2), shade: 0.4, inkW: 1 });
  // broken arrow stuck in the door
  f.line([[470, 345], [448, 330]], 3.2, '#3a2a1a', { straight: true });
  f.line([[448, 330], [443, 326], [446, 322]], 2, '#3a2a1a', { straight: true });
  f.flat([[466, 342], [474, 346], [471, 350]], '#000');
  // old blood: a dragged hand print and smears
  T2.handDrag(f, 478, 600, 74, { grain: '#5b412a' });
  f.spatter([480, 560], 40, 26);

  // near arm crossing to the shield top, mace resting on the rim
  f.bone('upperarm_n');
  f.part(limb(SN, EN, 46, 38, { p: [[0.45, 0.15, 0.2]] }), { fill: gamb, tex: 'quilt11' });
  T2.rerebrace(f, SN, EN, 48, 38, steel);
  // the pauldron rides the upper arm, its axis on the arm's own midline from shoulder to elbow (it sat 18 degrees off
  // it, and 6 px to the side; Cole, 2026-12-08)
  const PA = Math.atan2(SN[0] - EN[0], EN[1] - SN[1]), PC = add(SN, rot([0, -4], PA));
  G.pauldron(f, PC, 42, PA, steel, steelD, 3);
  f.scratches(add(SN, [0, -8]), 18, 5);
  f.spatter(add(SN, [20, 4]), 18, 10);
  f.bone('forearm_n');
  f.part(limb(EN, WN, 40, 32, { q: [[0.3, 0.2, 0.2]] }), { fill: gamb });
  f.part(plate(EN, WN, 0.12, 0.88, 42, 34, { bow: 2 }), { fill: steel });
  T2.greave(f, EN, WN, 0.12, 0.88, 42, 34, steel, { keel: false, straps: false, mud: false, dents: [] });
  // gambeson bulging out of the elbow joint, then the couter over it
  f.part(ell(add(EN, [4, 10]), 22, 13, 0.3, 12), { fill: gamb, tex: 'quilt11', shade: 0.5, cast: false });
  // couter: a plain cop capping the point of the elbow, no fan wing or knuckle-like rivet row, so the elbow does not read as a second fist beside the real one
  const uA = Math.atan2(EN[1] - SN[1], EN[0] - SN[0]);
  f.part(ell(add(EN, [-6, 6]), 17, 12, uA + 0.6, 14), { fill: steelD, shade: 0.5, k: 0.8 });
  f.line([lp(add(EN, [-6, 6]), add(EN, [10, -8]), -0.6, 0), lp(add(EN, [-6, 6]), add(EN, [10, -8]), 0.4, 0)], 1.2, INK, { op: 0.6 });
  f.rivet(add(EN, [-10, 10]), 2);
  f.bone('mace');
  // mace haft from fist to the rim, flanged head resting on the door top
  const mH = [500, 236], mP = [318, 424];
  f.part(limb(mP, mH, 11, 10, { steps: 6 }), { fill: '#3c2a1c', shade: 0.4, tex: 'wood11' });
  for (let i = 0; i < 5; i++) f.line([lp(mP, mH, 0.04 + i * 0.03, -6), lp(mP, mH, 0.06 + i * 0.03, 6)], 1.4, '#1a120b', { straight: true }); // leather grip wrap
  const mA = Math.atan2(mH[1] - mP[1], mH[0] - mP[0]);
  G.maceHead(f, mH, mA, 30);
  f.spatter(mH, 18, 14);
  // leather wrist loop
  f.line([lp(mP, mH, 0.02, -4), [302, 430], [312, 438], lp(mP, mH, 0.04, 6)], 2, '#2a1a10');
  // gauntleted fist on the haft
  f.bone('hand_n');
  B.grip(f, WN, EN, mA, 26, steel, { plate: true, cuff: true, maxBend: 40, name: 'bulwark mace' }); // thumb toward the head, back of the hand toward the elbow; the haft lies diagonally across the palm like a sword grip

  return f;
}


// ------------------------------------------------------------------ DUELIST
// The old bravo: side-on, weight back, blade low and forward, dagger cocked behind. Cocky.
function duelist() {
  const f = new Fig(base(12));
  const H = 96;
  const leath = '#3b302a', leathL = '#4d4038', linen = '#8d877b', breech = '#4a4038', boot = '#3a2a1f', red = '#8e1f17', skin = '#c79a78';
  const N = [276, 266], C = [304, 366], P = [282, 466];
  const S = B.spine(N, C, P, H);
  const SN = S.at(0.15, 0.1), SF = S.at(-0.35, 0.08);
  const HN = S.at(0.15, 1.0), HF = S.at(-0.2, 0.98);
  const KN = [372, 606], AN = [402, 742], KF = [214, 602], AF = [156, 744];
  const EN = [366, 352], WN = [432, 388];
  const EF = [168, 258], WF = [204, 204]; // elbow raised, ~30 deg behind the shoulder line (Cole 2026-12-16: the old ~70 deg was past what a shoulder allows); forearm rising so the grip is square to it
  const HC = [296, 210];

  // skeleton: pelvis is the root; every bone rotates about its joint
  f.joint('pelvis', P).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.05, -0.05), 'torso').joint('hair_queue', add(HC, [-42, -8]), 'head');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('dagger', WF, 'hand_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('rapier', add(WN, [-4, -2]), 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('cape', S.at(-0.45, 0.02), 'torso');
  // ankle cut for the tall boots: square to a line between the shin and the toe, so the instep goes with the foot
  const ankle = (K, A) => add(E.norm(sub(A, K)), [0.6, 0]);

  // half cape thrown back over the far shoulder
  f.bone('cape');
  const capeP = [S.at(-0.2, -0.02), S.at(-0.7, 0.05), [150, 380], [128, 470], [150, 520], [178, 486], [200, 510], [226, 470], S.at(-0.6, 0.62)];
  f.part(capeP, { fill: '#24201f', tex: 'weave12', texOp: 0.4 });
  T2.clipTo(f, capeP, () => { for (const l of [[[214, 300], [172, 420], [150, 512]], [[236, 316], [196, 440], [184, 484]], [[200, 296], [156, 396], [136, 476]], [[246, 360], [218, 440], [204, 500]]]) T2.fold(f, l, 7, '#2c2726', { lit: 0.16, crease: false }); });
  f.part([S.at(-0.68, 0.06), [146, 384], [122, 474], [130, 482], [160, 392]], { fill: red, shade: 0.4, inkW: 1 }); // red lining edge

  // far arm raised behind, parrying dagger held point up
  f.bone('upperarm_f');
  const farC = mix(leath, '#120c10', 0.12);
  T2.setSleeve(f, SF, EF, WF, [44, 40, 32, 34, 24], farC, ['upperarm_f', 'forearm_f'], split, side, { tex: 'mottle', full: 0.25 });
  f.bone('torso'); T2.farShoulder(f, S.at, SF, EF, farC, { tex: 'mottle' });   // the doublet's own far shoulder, over the root of the raised arm
  f.bone('forearm_f'); f.part(plate(EF, WF, 0.5, 0.98, 32, 34), { fill: '#241c17', shade: 0.4 });   // the far glove's cuff
  // dagger: the grip runs through the fist square to the forearm, guard and blade leave on the thumb side, point up and back
  const dA = Math.atan2(WF[1] - EF[1], WF[0] - EF[0]) - Math.PI / 2 + 0.2, DG = frame(WF, dA, 1);
  f.bone('dagger');
  f.part(DG([[-16, -3.4], [0, -3.4], [0, 3.4], [-16, 3.4]]), { fill: '#3a2a1c', shade: 0.4, inkW: 1.1, cast: false }); // the grip, showing between the fist and the pommel
  f.part(DG([[-23, -4], [-20, -7], [-15, -6], [-13, 0], [-15, 6], [-20, 7], [-23, 4]]), { fill: '#7a7468', shade: 0.4, inkW: 1.1, cast: false }); // pommel past the little finger
  T2.blade(f, DG([[20, 0]])[0], DG([[112, 0]])[0], 17, 6, { nicks: [0.4] });
  f.part(DG([[15, -17], [21, -17], [21, 17], [15, 17]]), { fill: '#5a4a32', shade: 0.4, inkW: 1.2, sharp: true }); // cross guard
  f.bone('hand_f');
  B.grip(f, WF, EF, dA, 20, leathL, { name: 'duelist dagger' });

  // far leg back
  f.bone('thigh_f');
  f.part(limb(HF, KF, 56, 34, { q: [[0.3, 0.2, 0.2]], p: [[0.25, 0.12, 0.2]], folds: [[0.85, 'q', 0.35]] }), { fill: breech, tex: 'weave12', texOp: 0.3 });
  T2.thighCloth(f, HF, KF, 54, 34, mix(breech, '#000', 0.15), { seam: false });   // on the thigh's own bone (card workspace, 2026-12-22: on the shin's it flies off when the knee bends)
  f.bone('shin_f');
  f.part(limb(KF, AF, 38, 24, { q: [[0.25, 0.3, 0.16]], folds: [[0.75, 'p', 0.25], [0.55, 'q', 0.2]] }), { fill: boot, tex: 'mottle12' });
  split(f, () => { B.boot(f, AF, 1, 50, boot, { tex: 'mottle12', knee: add(KF, [-2, 8]), kneeW: 40, cuff: true, strap: true }); T2.bootLeg(f, add(KF, [-4, 34]), AF, 36, 26, boot, { scuffs: 5 }); T2.footWear(f, AF, 50, boot); }, [['shin_f', side(AF, mul(ankle(KF, AF), -1), 17)], ['foot_f', side(AF, ankle(KF, AF), 17)]]);

  // torso: lean, broad chested, doublet
  f.bone('torso');
  const torso = S.shape([[-0.05, 0.3, 0.32], [0.06, 0.62, 0.45], [0.2, 0.6, 0.72], [0.42, 0.52, 0.66], [0.65, 0.45, 0.5], [0.85, 0.55, 0.5], [1.05, 0.6, 0.52], [1.12, 0.5, 0.42]]);
  f.part(torso, { fill: leath, tex: 'mottle12', texOp: 0.5 });
  T2.doublet(f, S.at, leath, torso);
  f.stroke([S.at(-0.1, 0.12), S.at(0.25, 0.2), S.at(0.55, 0.32)], 2.4); // shoulder seam
  f.stroke([S.at(0.0, 0.48), S.at(0.3, 0.46), S.at(0.6, 0.38)], 2); // pectoral
  // doublet front edge, buttons, collar
  f.line([S.at(0.38, 0.02), S.at(0.62, 0.22), S.at(0.5, 0.55), S.at(0.42, 0.8)], 1.6, INK);
  for (let i = 0; i < 7; i++) f.rivet(S.at(0.6 - i * 0.025, 0.2 + i * 0.085), 2, '#8a7c6c'); // horn buttons
  f.part([S.at(-0.32, -0.1), S.at(0.38, -0.08), S.at(0.45, 0.04), S.at(-0.35, 0.06)], { fill: linen, shade: 0.4, inkW: 1.2 }); // shirt collar
  // stitched old cut across the chest
  f.stitches([S.at(-0.2, 0.3), S.at(0.1, 0.38), S.at(0.4, 0.5)]);
  // red sash with trailing tails (sash, belt and their hangings sit on the hips)
  f.bone('pelvis');
  f.part([S.at(-0.58, 0.66), S.at(-0.1, 0.68), S.at(0.52, 0.64), S.at(0.56, 0.71), S.at(0.53, 0.79), S.at(0.0, 0.8), S.at(-0.6, 0.82), S.at(-0.62, 0.74)], { fill: red, shade: 0.45, tex: 'weave12', texOp: 0.4, k: 0.5 });
  for (let i = 0; i < 4; i++) f.stroke([S.at(-0.45 + i * 0.25, 0.8), S.at(-0.32 + i * 0.25, 0.73), S.at(-0.2 + i * 0.25, 0.67)], 2.4, mix(red, '#000', 0.55));
  f.part([S.at(-0.55, 0.72), [212, 520], [190, 590], [205, 596], [222, 560], [215, 610], [234, 612], [240, 540], S.at(-0.35, 0.82)], { fill: mix(red, '#000', 0.15), shade: 0.45 });
  // belt, sword hanger, ostium badge
  f.part([S.at(-0.6, 0.84), S.at(0.55, 0.82), S.at(0.56, 0.89), S.at(-0.61, 0.91)], { fill: '#1d1612', shade: 0.4, sharp: true });
  f.part([S.at(0.3, 0.82), S.at(0.44, 0.82), S.at(0.44, 0.91), S.at(0.3, 0.91)], { fill: '#a08858', shade: 0.4, inkW: 1, sharp: true });
  f.part([S.at(-0.5, 0.88), S.at(-0.35, 0.9), [180, 610], [170, 604]], { fill: '#1d1612', shade: 0.3, sharp: true }); // empty scabbard angled back
  f.line([S.at(0.1, 0.9), S.at(0.15, 0.98)], 1.2, '#2b2119');
  G.badge(f, S.at(0.15, 0.98), 9, '#74777b', 0.1);

  // near leg forward: breeches + tall boot with folded cuff
  f.bone('thigh_n');
  f.part(limb(HN, KN, 58, 36, { p: [[0.3, 0.18, 0.2]], q: [[0.3, 0.2, 0.22]], folds: [[0.88, 'p', 0.35], [0.5, 'p', 0.15]] }), { fill: breech, tex: 'weave12', texOp: 0.3 });
  f.stroke([lp(HN, KN, 0.86, 14), lp(HN, KN, 0.78, 2), lp(HN, KN, 0.7, -6)], 2.2);
  f.stroke([lp(HN, KN, 0.45, -18), lp(HN, KN, 0.55, -6), lp(HN, KN, 0.6, 6)], 1.8);
  T2.thighCloth(f, HN, KN, 58, 36, breech, { patch: [0.6, -0.1, '#5e5244'] });
  f.bone('shin_n');
  f.part(limb(KN, AN, 40, 26, { p: [[0.25, 0.3, 0.16]], folds: [[0.7, 'q', 0.25], [0.55, 'p', 0.2]] }), { fill: boot, tex: 'mottle12' });
  f.stroke([lp(KN, AN, 0.68, -12), lp(KN, AN, 0.72, 0), lp(KN, AN, 0.66, 10)], 2);
  split(f, () => { B.boot(f, AN, 1, 50, boot, { tex: 'mottle12', knee: add(KN, [0, 8]), kneeW: 42, cuff: true }); T2.bootLeg(f, add(KN, [4, 34]), AN, 38, 27, boot); T2.footWear(f, AN, 50, boot); }, [['shin_n', side(AN, mul(ankle(KN, AN), -1), 17)], ['foot_n', side(AN, ankle(KN, AN), 17)]]);
  f.bone('shin_n');
  f.scratches(lerp(KN, AN, 0.5), 10, 4, '#7a6650');

  // head: tied-back hair streaked grey, moustache, duelling scar, smirk, chin up
  f.bone('head');
  f.part(limb(S.at(0.05, -0.05), add(HC, [-4, 30]), 34, 30), { fill: skin, shade: 0.5 }); // neck
  B.head(f, HC, H, -0.1, {
    skin, jaw: 1.08, chin: 0.03, nose: 1.05, hook: 0.6, mouth: 'smirk', squint: 0.45, browDown: 0.03, age: true, glint: true,
    hairCol: '#2a2420', moustache: true, beard: 'stubble', beardCol: '#3a3430',
    scar: [[0.05, 0.02], [0.17, 0.12], [0.26, 0.2]],
    hair: [[-0.38, -0.12], [-0.33, -0.36], [-0.12, -0.54], [0.12, -0.53], [0.3, -0.4], [0.26, -0.33], [0.06, -0.36], [-0.12, -0.28], [-0.22, -0.12], [-0.3, 0.02]],
    hairLines: [[[-0.25, -0.35], [-0.05, -0.47], [0.2, -0.45]], [[-0.3, -0.2], [-0.15, -0.38], [0.05, -0.43]]],
  });
  // queue of hair tied back with a cord
  f.bone('hair_queue');
  f.part([add(HC, [-36, -18]), add(HC, [-58, -6]), add(HC, [-70, 30]), add(HC, [-60, 52]), add(HC, [-52, 20]), add(HC, [-38, 0])], { fill: '#2a2420', shade: 0.4 });
  f.line([add(HC, [-50, -16]), add(HC, [-44, -2])], 2.5, red);
  // earring
  f.bone('head');
  f.line(ell(add(HC, [-17, 21]), 3.5, 4.5, 0, 8).concat([ell(add(HC, [-17, 21]), 3.5, 4.5, 0, 8)[0]]), 1.6, '#8a8680'); // iron earring (gold is for holy things only)

  // near arm: a slashed leather sleeve set into the armhole, reaching forward
  T2.setSleeve(f, SN, EN, WN, [50, 44, 34, 36, 25], leath, ['upperarm_n', 'forearm_n'], split, side, { tex: 'mottle', full: 0.3, after: ({ pu }) => {
    for (const x of [-10, -1, 8]) { const l = [pu(0.2, x), pu(0.38, x * 1.25), pu(0.58, x)]; f.stroke(l, 8, INK); f.stroke(l, 5, linen); f.stroke(l.map(q => add(q, [1, 1.4])), 1.6, '#57524a'); } } });   // the slashes: cut lips with the shirt pulled through
  f.bone('forearm_n');
  f.part(plate(EN, WN, 0.55, 1.0, 34, 38), { fill: '#241c17', shade: 0.4 }); // glove cuff
  // rapier: swept hilt, long narrow blade, scorch marks
  const bA = Math.atan2(518 - 396, 588 - 446), tip = [588, 518], gh = [444, 396];
  f.bone('rapier');
  T2.blade(f, gh, tip, 8, 3.2);
  G.rapierHilt(f, gh, bA, 19, '#7a746a', { only: 'back' });
  f.bone('hand_n');
  B.grip(f, add(WN, [-4, -2]), EN, -Math.PI / 2, 20, '#2a201a', { cuff: true, inline: true }); // sword grip: the hilt runs along the forearm through the palm, thumb on top
  f.bone('rapier');
  G.rapierHilt(f, gh, bA, 19, '#7a746a', { only: 'front' });
  T2.steady(f, ['rapier', 'dagger']);
  return f;
}


// The Elementalist's sign, one form per course, drawn to the bible's shape language for that course.
// The ring of six course dots stays; the attuned course's dot swells.
const COURSES = ['fire', 'frost', 'lightning', 'water', 'toxin', 'void'];
function sign(f, fx, el, ink6) { T2.courseSign(f, fx, el, ink6); }   // (redrawn 2026-12-22: worlds/kit_touch2.js)

// ------------------------------------------------------------------ ELEMENTALIST
// The burnt-out scholar: hunched, book clutched, stained hand cupping a guttering sign. Obsessed.
function elementalist(el = 'fire') {
  const f = new Fig(base(13));
  const H = 94;
  const wool = '#7c705d', woolD = '#5f5546', leather = '#4b3322', skin = '#c4a184', ink6 = ['#b8341f', '#8fb2c9', '#c9a43a', '#2f4f8f', '#7d9a3a', '#4b2a5c'];
  const N = [312, 280], C = [256, 362], P = [266, 486];
  const S = B.spine(N, C, P, H);
  const SN = S.at(-0.25, 0.14), SF = S.at(0.42, 0.12);
  const EN = [317, 395], WN = [368, 318];  // near forearm raised so the hand cups the flame
  const EF = [350, 425], WF = [396, 416];  // far elbow at the side, forearm forward under the book
  const AF = [356, 752], AN = [214, 754], KF = [326, 628], KN = [228, 630], HF = S.at(0.3, 1.0), HN = S.at(-0.2, 1.0); // legs under the robe
  const WB = S.at(0, 0.82), dW = S.T(0.82); // waist, on the rope belt
  // MAGIC (Cole, Dec 16: "more magical, still grounded and gritty"): the attuned course shows as small, soft light out of
  // real things (the eye, the wrist veins, the book's pages, the astrolabe ring, the hem's sigils); never an aura
  const GLOW6 = ['#ff8a3a', '#bfe4f4', '#ffd86a', '#6a9ae0', '#a8d860', '#9a6ac8'], gcol = GLOW6[Math.max(0, COURSES.indexOf(el))];
  const glow = (c, r, col, op) => f.raw(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="${col}" opacity="${op}" filter="url(#soft${f.o.seed})"/>`);
  const glowLine = (pts, w, col, op) => f.raw(`<polyline points="${pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}" filter="url(#soft${f.o.seed})"/>`);

  // skeleton: pelvis is the root; the robe is cut at the belt into the torso and a swinging skirt
  f.joint('pelvis', P).joint('torso', S.at(0, 0.85), 'pelvis').joint('head', S.at(0.15, -0.05), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('book', [412, 410], 'hand_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('sign', [394, 270], 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('skirt', WB, 'pelvis').joint('satchel', [210, 474], 'torso');

  // far arm (under the book)
  f.bone('upperarm_f');
  f.part(limb(SF, EF, 36, 30), { fill: woolD, tex: 'weave13' });
  f.bone('forearm_f');   // drawn before the robe, so the arm comes out from behind the body
  { const Q = (t, x) => lp(EF, WF, t, x), fs = [Q(-0.3, 15), Q(0.0, 17), Q(0.4, 16), Q(0.78, 15), [...Q(0.92, 14), 1], Q(0.95, 0), [...Q(0.92, -14), 1], Q(0.6, -17), Q(0.2, -20), Q(-0.1, -20), Q(-0.4, -12)];
    f.part(fs, { fill: woolD, tex: 'weave13', shade: 0.36, maxShade: 11 });
    T2.clipTo(f, fs, () => { T2.fold(f, [Q(0.02, 18), Q(0.16, 2), Q(0.2, -16)], 4.6, woolD); T2.fold(f, [Q(0.36, 17), Q(0.5, 4), Q(0.52, -10)], 4.2, woolD); f.stitches([Q(0.84, 14), Q(0.86, 0), Q(0.84, -14)], '#cfc3a8', 0.8); }); }
  // feet under the robe, mid-stride
  f.bone('foot_f');
  B.boot(f, AF, 1, 44, '#3d2d1f', { shaft: 0.3, toe: 1.15, strap: true });
  T2.footWear(f, AF, 44, '#3d2d1f', { toe: 1.15 });
  f.bone('foot_n');
  B.boot(f, AN, 1, 44, '#35271b', { shaft: 0.3, toe: 1.15 });
  T2.footWear(f, AN, 44, '#35271b', { toe: 1.15 });
  // robe: heavy, dragging, inked hem
  const robe = [...S.shape([[-0.05, 0.36, 0.34], [0.08, 0.66, 0.5], [0.3, 0.7, 0.72], [0.6, 0.66, 0.72], [0.9, 0.78, 0.74]]).slice(0, 5),
    [392, 560], [418, 690], [408, 748, 1], [380, 740], [350, 756, 1], [310, 742], [270, 760, 1], [230, 744], [186, 758, 1], [168, 690], [184, 560], ...S.shape([[-0.05, 0.36, 0.34], [0.08, 0.66, 0.5], [0.3, 0.7, 0.72], [0.6, 0.66, 0.72], [0.9, 0.78, 0.74]]).slice(5)];
  // one robe shape, cut at the belt: the skirt copy reaches up under the torso copy, the torso copy stops under the belt
  split(f, () => f.part(robe, { fill: wool, tex: 'weave13', texOp: 0.5 }), [['skirt', side(S.at(0, 0.66), dW)], ['torso', side(WB, mul(dW, -1))]]);
  f.bone('skirt');
  T2.skirtForm(f, robe, [208, 330, S.at(0, 0.86)[1]], [352, 632], 746, wool);   // a man walking under it
  // inked course sigils in a ring around the hem
  T2.hemRings(f, robe, ink6);
  // mud and wet at the hem
  T2.clipTo(f, robe, () => {
    const top = []; for (let i = 0; i <= 14; i++) top.push([150 + i * 20, 736 - i * 0.6 - f.r() * 12]);
    f.flat([...top, [440, 780], [140, 780]], '#1e160d', { op: 0.5 });
    for (let i = 0; i < 34; i++) { const q = [170 + f.r() * 240, 700 + f.r() * f.r() * 60], r = 0.8 + f.r() * 1.8; f.flat(ell(q, r * 1.3, r, f.r() * 3, 6), i % 3 ? '#3e2e1c' : '#6a563a', { op: 0.7 }); }
  });
  // rope belt with the six-sign ring, satchel of scrolls on the hip
  // rope belt: hard-cornered band that sags at the front, knotted, frayed ends hanging
  f.bone('torso');
  const belt = [[-0.74, 0.765], [-0.4, 0.797], [0.0, 0.81], [0.36, 0.804], [0.66, 0.775], [0.66, 0.832], [0.36, 0.868], [0.0, 0.876], [-0.4, 0.86], [-0.74, 0.825]].map(([u, v]) => S.at(u, v));
  f.part(belt.map((q, i) => (i === 0 || i === 4 || i === 5 || i === 9) ? [...q, 1] : q), { fill: '#8a7552', shade: 0.4, tex: 'hatch13', texOp: 0.5, k: 0.6 });
  for (let i = 0; i < 14; i++) f.line([S.at(-0.76 + i * 0.11, 0.785), S.at(-0.71 + i * 0.11, 0.85)], 1, INK, { op: 0.55, straight: true });
  const kn = S.at(0.42, 0.83);
  f.part(ell(kn, 9, 8, 0.3, 10), { fill: '#7c6848', shade: 0.45, tex: 'hatch13', texOp: 0.5 });
  f.stroke([add(kn, [-2, 4]), add(kn, [-8, 40]), add(kn, [-4, 84])], 6, '#7c6848');
  f.stroke([add(kn, [3, 4]), add(kn, [8, 34]), add(kn, [12, 66])], 5.5, '#6e5c3e');
  for (const e of [add(kn, [-4, 84]), add(kn, [12, 66])]) for (let k = -1; k <= 1; k++) f.line([e, add(e, [k * 3, 9])], 1, '#8a7552');
  f.line([S.at(0.2, 0.84), [300, 560], [296, 600]], 2.2, '#8a7552');
  f.part(ell([296, 616], 16, 16, 0, 14), { fill: '#a5713a', shade: 0.5, inkW: 1.3 });
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; f.part(ell(add([296, 616], [Math.cos(a) * 12, Math.sin(a) * 12]), 3, 3, 0, 6), { fill: ink6[i], shade: 0.3, inkW: 0.8 }); }
  f.part(ell([296, 616], 6, 6, 0, 8), { fill: '#6b4520', shade: 0.4, inkW: 1 });
  { const i = Math.max(0, COURSES.indexOf(el)), a = i * Math.PI / 3, q = add([296, 616], [Math.cos(a) * 12, Math.sin(a) * 12]); glow(q, 9, gcol, 0.7); f.flat(ell(q, 1.6, 1.6, 0, 6), mix(gcol, '#fff', 0.6)); glow([296, 616], 20, gcol, 0.14); } // the attuned sigil lit
  // satchel strap: one broad hide strap over the far shoulder and round the side to an iron ring at the hip; from the ring
  // two shorter straps run down to the bag's two top corners, drawn tight by its weight (the bag swings from the ring)
  const hideBand = (pts, w) => T2.hideBand(f, pts, w);
  const RG = [210, 474], by = -24;   // by: the bag hung a hand higher than it was, at the hip
  hideBand([S.at(0.35, 0.05), S.at(-0.2, 0.4), S.at(-0.58, 0.72), RG], 7);
  f.bone('satchel');
  hideBand([RG, [190, 510], [172, 574 + by]], 5.6); hideBand([RG, [234, 512], [256, 572 + by]], 5.6);
  f.bone('torso');
  // rubric strip knotted round the strap at the chest
  const rk = [212, 468];
  f.part([add(rk, [-7, -6]), add(rk, [7, -9]), add(rk, [8, 4]), add(rk, [-6, 7])], { fill: '#8e1f17', shade: 0.4, inkW: 1.1, cast: false });
  f.part([add(rk, [-2, 4]), add(rk, [-10, 34]), add(rk, [-4, 38]), add(rk, [4, 6])], { fill: '#8e1f17', shade: 0.4, inkW: 1.1 });
  f.part([add(rk, [3, 4]), add(rk, [10, 26]), add(rk, [15, 24]), add(rk, [7, 3])], { fill: '#6e1610', shade: 0.4, inkW: 1.1 });
  // scroll ends sticking out
  f.bone('satchel');
  for (let i = 0; i < 4; i++) f.part(limb([180 + i * 13, 547 + by - i * 3], [188 + i * 11, 600 + by], 13, 13, { steps: 4 }), { fill: '#d1c09a', shade: 0.4, inkW: 1.1 });
  f.part([[140, 570], [240, 566], [246, 650], [232, 666], [150, 668], [136, 650]].map(q => add(q, [18, by])), { fill: leather, shade: 0.45, tex: 'mottle13', k: 0.6 });
  f.part([[136, 566], [244, 562], [240, 610], [190, 622], [140, 606]].map(q => add(q, [18, by])), { fill: '#3e2a1b', shade: 0.4, k: 0.6 });
  f.rivet([208, 612 + by], 3, '#a08a5a');
  for (const c of [[171, 575 + by], [257, 572 + by]]) { f.part([[-7, -6], [7, -6], [7, 9], [0, 13], [-7, 9]].map(q => add(c, q)), { fill: '#50341f', shade: 0.35, maxShade: 4, inkW: 1.4, inkHeavy: 2.2, cast: false }); f.rivet(add(c, [0, 2]), 2.2, '#a08a5a'); }   // the straps riveted to its corners
  // ostium badge hung from the belt beside the ring
  f.bone('torso');
  f.line([S.at(-0.28, 0.85), S.at(-0.26, 0.92)], 1.2, '#2b2119');
  G.badge(f, S.at(-0.26, 0.92), 10, '#74777b', -0.06);
  // a horn ink-pot on a thong at the belt, and two written slips pushed under the rope (Cole: a touch more interest on
  // the base, still plainer than the paths)
  { const q = S.at(0.62, 0.86), J = frame(add(q, [2, 18]), 0.08, 1); f.line([q, add(q, [2, 14])], 1.2, '#3a2a1c');
    f.part(J([[-5, -2], [5, -2], [7, 14], [2, 24], [-2, 24], [-7, 14]]), { fill: '#a89878', shade: 0.3, inkW: 1.1, cast: false, tex: 'mottle13', texOp: 0.3 });
    f.part(J([[-6, -6], [6, -6], [5, 0], [-5, 0]]), { fill: '#3a2618', shade: 0.3, inkW: 1, cast: false, sharp: true }); f.flat(J([[-2, 18], [2, 18], [1, 23], [-1, 23]]), ink6[3]); }
  for (const [u, a] of [[0.06, -0.35]]) { const q = S.at(u, 0.84), J = frame(q, a, 1);
    f.part(J([[-6, -14], [6, -15], [7, 6], [-5, 7]]), { fill: '#d8c8a0', shade: 0.2, inkW: 1, cast: false });
    f.line(J([[-4, -9], [-1, -9.8], [2, -8.8], [4, -9.2]]), 1.1, ink6[a < 0 ? 0 : 3]); f.line(J([[-4, -5], [-1, -5.7], [2, -4.9], [4, -5.3]]), 1.1, ink6[a < 0 ? 0 : 3]); f.line(J([[-3.6, -1], [-1, -1.6], [1, -1]]), 1.1, ink6[a < 0 ? 0 : 3]); }
  f.bone('satchel');
  f.stitches([[164, 650 + by], [254, 648 + by]]);
  f.spatter([228, 640 + by], 18, 6, '#2f4f8f');

  // hood down on the back + head in a scholar's coif
  f.bone('torso');
  f.part([S.at(-0.55, -0.12), S.at(-0.1, -0.16), S.at(0.45, -0.04), S.at(0.55, 0.14), S.at(0.3, 0.24, ), S.at(0.0, 0.2), S.at(-0.4, 0.34), S.at(-0.78, 0.3), S.at(-0.85, 0.1)], { fill: woolD, tex: 'weave13', k: 0.7 });
  f.stroke([S.at(-0.5, 0.0), S.at(-0.3, 0.12), S.at(-0.2, 0.28)], 2.2);
  f.stroke([S.at(0.0, -0.05), S.at(0.15, 0.08), S.at(0.25, 0.2)], 2);
  const HC = [338, 232], hA = 0.4; // bowed toward the flame he is staring into
  f.bone('head');
  f.part(limb(S.at(0.15, -0.05), add(HC, [-6, 28]), 26, 24), { fill: skin, shade: 0.5 });
  B.head(f, HC, H, hA, {
    skin, jaw: 0.92, chin: -0.01, nose: 1.12, hook: 0.3, mouth: 'set', squint: 0.05, browDown: -0.02, gaunt: true, age: true, glint: true,
    iris: '#2a1d10', hairCol: '#8a8170', beard: 'stubble', beardCol: '#6a6258', browCol: '#5a544a', noEar: true,
    hair: [[-0.42, 0.0], [-0.38, -0.36], [-0.14, -0.57], [0.14, -0.57], [0.33, -0.42], [0.31, -0.3], [0.12, -0.36], [0.0, -0.3], [-0.06, -0.12], [-0.04, 0.12], [-0.02, 0.36], [-0.12, 0.42], [-0.3, 0.36], [-0.42, 0.2]],
  });
  const cF = frame(HC, hA, H);
  f.line(cF([[-0.15, -0.55], [-0.2, -0.2], [-0.24, 0.3]]), 1.2, INK, { op: 0.6 }); // coif seam
  f.stitches(cF([[-0.13, -0.5], [-0.17, -0.2], [-0.21, 0.28]]), '#d8cbb0', 0.8);
  for (const l of [[[0.02, -0.33], [0.1, -0.24], [0.06, -0.14]], [[-0.02, -0.28], [0.04, -0.16], [0.0, -0.06]]]) f.line(cF(l), 1.1, '#9a948a', { op: 0.85 }); // grey strands escaping
  f.flat(cF(ell([0.02, 0.2], 0.06, 0.05, 0.2, 8)), '#3a1d24', { op: 0.3 }); // ink thumbprint on the linen
  // coif ties knotted under the jaw
  f.stroke(cF([[-0.06, 0.38], [0.04, 0.52], [0.1, 0.6]]), 3.4, '#8a8170');
  f.stroke(cF([[0.08, 0.56], [0.06, 0.72], [0.0, 0.82]]), 3, '#7a7262');
  // ink smear on the cheek, dark rings under the eyes
  f.flat(cF(ell([0.12, 0.03], 0.07, 0.025, 0.1, 8)), '#3a1d24', { op: 0.35 });
  f.line(cF([[0.08, 0.13], [0.2, 0.17]]), 2, '#2f4f8f', { op: 0.7 });
  glow(cF([[0.135, -0.058]])[0], 6, gcol, 0.6); f.flat(cF(ell([0.136, -0.057], 0.011, 0.008, 0, 6)), mix(gcol, '#fff', 0.45), { op: 0.9 }); // the course burning faintly in the eye

  T2.litFace(f, cF, gcol);   // the sign lights what faces it
  // far forearm coming forward from the side to carry the book
  f.bone('hand_f');
  f.part(limb(lp(EF, WF, 0.7), add(WF, [2, -1]), 18, 16), { fill: mix(skin, '#2f4f8f', 0.25), shade: 0.45, tex: 'mottle13', cast: false });
  // book: held open toward his own face. From our side we see the back of the near cover, the spine
  // turned toward us with its raised bands, the fore-edge of the pages and a sliver of the far cover.
  const sT = [420, 312], sB = [432, 398];           // spine, top and bottom
  f.bone('book');
  const cT = [380, 322], cB = [390, 406];           // outer edge of the near cover (toward his face)
  f.part([[360, 330], [374, 324], [384, 408], [370, 412]], { fill: '#3a1a10', sharp: true, inkW: 1.3 }); // far cover, peeking
  f.part([[372, 324], [384, 320], [394, 406], [382, 408]], { fill: '#dccaa0', sharp: true, shade: 0.25, inkW: 1.2 }); // fore-edge of the pages
  for (let k = 1; k < 4; k++) f.line([[372 + k * 3, 324 - k], [382 + k * 3, 408 - k * 0.5]], 0.8, '#7a6a48', { op: 0.75, straight: true });
  glowLine([[378, 326], [388, 404]], 7, mix(gcol, '#fff4d0', 0.5), 0.55); f.line([[379, 330], [388, 400]], 1.2, '#fff4d0', { op: 0.8, straight: true }); // the pages lit from inside
  f.part([[374, 318], [416, 308], [422, 314], [384, 322]], { fill: '#e4d6b0', sharp: true, shade: 0.2, inkW: 1.1 }); // top edge of the page block
  f.part([cT, sT, sB, cB], { fill: '#5a2a1c', sharp: true, tex: 'mottle13', shade: 0.4 }); // back of the near cover
  f.line([add(cT, [6, 6]), add(sT, [-6, 6]), add(sB, [-6, -6]), add(cB, [6, -6]), add(cT, [6, 6])], 1.1, '#2a120a', { straight: true, op: 0.8 }); // tooled border
  { const m = lerp(lerp(cT, sT, 0.5), lerp(cB, sB, 0.5), 0.5); f.part([add(m, [0, -13]), add(m, [9, 0]), add(m, [0, 13]), add(m, [-9, 0])], { fill: '#5a5a54', shade: 0.35, inkW: 1.1, cast: false, sharp: true }); } // an iron lozenge boss (angular: no eye shape)
  for (const c of [cT, cB]) f.part([c, add(c, [10, -2]), add(c, [11, c === cT ? 10 : -10]), add(c, [1, c === cT ? 12 : -12])], { fill: '#6e6a62', sharp: true, inkW: 1 }); // iron corner fittings
  f.part([sT, [430, 314], [442, 396], sB], { fill: '#4a2216', sharp: true, shade: 0.35, inkW: 1.3 }); // spine, rounded toward us
  for (let k = 0; k < 4; k++) { const a = lerp(sT, sB, 0.15 + k * 0.23); f.line([a, add(a, [11, 1])], 2.4, '#2a120a', { straight: true }); } // raised bands
  f.line([[386, 322], [380, 352], [386, 376], [380, 398]], 2, '#b8341f'); // ribbon marker trailing from the pages
  if (el === 'fire' || el === 'lightning') f.part([[384, 318], [396, 284], [410, 278], [404, 314]], { fill: '#e6d9b8', shade: 0.3, inkW: 1 }); // a page lifting in the heat (only when there is heat)
  // far hand under the book: palm up along the bottom edge, stained fingertips curling up round the foot of the spine
  f.bone('hand_f');
  T2.bookHand(f, q => q, skin, [ink6[5], ink6[4], ink6[3], ink6[2]]);

  // near arm: one bent sleeve from the armhole to a wide cuff, the inked forearm coming out of its mouth, the hand cupping the sign
  f.bone('forearm_n');
  { const Q = (t, x) => lp(EN, WN, t, x), fa = [Q(0.5, 12), Q(0.8, 11), Q(1.0, 9.5), Q(1.06, 0), Q(1.0, -9.5), Q(0.8, -11), Q(0.5, -12)];
    f.part(fa, { fill: skin, shade: 0.42, maxShade: 8, tex: 'mottle13', texOp: 0.35, inkW: 1.7, inkHeavy: 2.8, cast: false });
    T2.clipTo(f, fa, () => { f.flat([Q(0.84, 14), Q(1.1, 14), Q(1.1, -14), Q(0.9, -14)], '#2f4f8f', { op: 0.2 }); f.flat([Q(0.55, 14), Q(0.74, 14), Q(0.71, 0), Q(0.76, -14), Q(0.55, -14)], '#150d12', { op: 0.5 }); });   // the cuff's shadow on it
    for (const [o0, t1, o1, t2, o2] of [[2, 0.93, 5, 0.8, 3], [-3, 0.95, -5, 0.84, -6]]) { const l = [Q(1.0, o0), Q(t1, o1), Q(t2, o2)]; glowLine(l, 3.2, gcol, 0.35); f.line(l, 1.1, '#2a2440', { op: 0.75 }); } }   // ink crept up the veins
  { const CW = lp(EN, WN, 0.7);
    T2.setSleeve(f, SN, EN, CW, [48, 50, 44, 42, 40], wool, ['upperarm_n', 'forearm_n'], split, side, { full: 0.85, calm: true, after: ({ pv }) => { f.flat(ell(pv(0.4, 8), 6, 3.4, 0.4, 8), '#2f4f8f', { op: 0.5 }); } });
    f.bone('forearm_n');   // the cuff: turned back once, its mouth dark round the forearm
    const d = E.norm(sub(WN, EN)), C = (a, x) => add(add(CW, mul(d, a)), mul([-d[1], d[0]], x));
    f.part([C(3, 21), C(8, 11), C(9, 0), C(8, -11), C(3, -21), C(-2, -12), C(-3, 0), C(-2, 12)], { fill: '#1a1410', shade: 0, inkW: 1.4, inkHeavy: 1.8, cast: false });
    f.part([C(3, 21.5), C(-1, 12), C(-2, 0), C(-1, -12), C(3, -21.5), C(-9, -24), C(-13, -12), C(-14, 0), C(-13, 12), C(-9, 24)], { fill: mix(wool, '#fff', 0.08), tex: 'weave13', texOp: 0.4, shade: 0.34, maxShade: 9, inkW: 1.5, inkHeavy: 2.7 });
    f.stitches([C(-1, 20), C(-5, 10), C(-6, 0), C(-5, -10), C(-1, -20)], '#cfc3a8', 0.8); }
  // the cowl's near fall lies over the shoulder and the head of the sleeve
  f.bone('torso');
  { const V2 = require('./worlds/kit_vessel2'), cw = V2.dye(mix(wool, woolD, 0.5)), rb = V2.dye(wool);   // (required here: that kit loads this file)
    // the wool of the back and breast, hung from the bowed shoulders and pulled into the belt
    T2.clipTo(f, [[232, 300], [214, 352], [205, 436], [262, 440], [330, 440], [316, 402], [290, 372], [276, 340]], () => { const F = (l, w, q) => V2.fold(f, l, w, rb, q);
      F([[232, 330], [222, 380], [214, 434]], 11, { op: 0.8 }); F([[262, 340], [252, 388], [236, 436]], 12, { op: 0.85 }); F([[282, 372], [276, 404], [262, 438]], 9, { op: 0.8 }); F([[304, 396], [300, 416], [290, 438]], 8, { op: 0.8 });
      F([[250, 412], [247, 426], [246, 440]], 6, { op: 0.7 }); });
    // the cowl's cape: thrown over the bowed back and the near shoulder, falling in heavy folds from the hood, its hem uneven
    // short over the arm, so the shoulder's round and the sleeve below it show; long down the back
    const cape = [[318, 240], [300, 229], [272, 230], [246, 239], [227, 260], [215, 294], [205, 326], [206, 346], [218, 350], [230, 340], [244, 344], [254, 330], [268, 326], [284, 318], [298, 316], [310, 304], [322, 302], [331, 288], [331, 266]];
    const d = f.part(cape, V2.wool(f, cw, { shade: 0.26, maxShade: 12, inkHeavy: 3.6 }));
    T2.clipTo(f, d, () => { const F = (l, w, q) => V2.fold(f, l, w, cw, q);
      f.flat([[262, 268], [286, 262], [304, 272], [302, 292], [282, 304], [264, 300]], cw.l, { op: 0.3 });   // the round of the shoulder under it, catching the light
      F([[286, 234], [250, 254], [228, 294], [214, 350]], 14, { open: 1, elbow: EF }); F([[300, 240], [266, 258], [246, 292], [240, 344]], 12, { open: 1, op: 0.9 });
      F([[262, 306], [282, 312], [306, 302]], 9, { op: 0.6, grow: 0 }); F([[318, 256], [308, 276], [306, 306]], 9, { open: 1, op: 0.8 }); F([[258, 290], [256, 310], [250, 332]], 8, { op: 0.7 }); });
    f.stitches([[208, 338], [218, 342], [230, 332], [244, 336], [253, 322], [268, 318], [283, 310], [297, 308], [308, 297], [320, 294]], '#b8aa8c', 0.9); }
  // the sign above the palm: its form follows the course he is attuned to (fire, frost, lightning, water, toxin, void)
  f.bone('sign'); // its own bone, so the game can swap the attuned course's sign and spin it
  sign(f, [394, 270], el, ink6);
  f.bone('hand_n');
  T2.cupHand(f, q => add(WN, q), skin, [ink6[0], ink6[1], ink6[2], ink6[3], ink6[4]], { lit: gcol, elbow: EN });
  return f;
}

module.exports = {
  heroes: [{ key: 'bulwark', build: bulwark }, { key: 'duelist', build: duelist }, { key: 'elementalist', build: elementalist }],
  signs: COURSES.map(el => ({ key: 'elementalist_' + el, build: () => elementalist(el) })),
  split, side, // rig helpers, shared with dirAC2.js
  sign, COURSES, // the Elementalist's sign per course, shared with the path rigs (hero_paths_A.js)
  scene: (W, H) => `<defs><radialGradient id="sky" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stop-color="#3a3026"/><stop offset="1" stop-color="#0d0b0a"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/><rect y="${H - 60}" width="${W}" height="60" fill="#0f0c0a"/>`,
};
