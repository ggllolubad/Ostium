// The Bulwark at rest: down on their own pack, both gauntlets folded on the pommel of the mace stood between the feet, the helm sunk over them. The door has been
// let go of and leans on the back that carried it. Helm, breastplate, faulds, belt, door, and mace are the standing figure's own; legs, mail and arms sit. The bedroll is strapped under the pack.
'use strict';
const E = require('../engine'), B = require('../body'), G = require('../gear'), T2 = require('../worlds/kit_touch2'), R = require('./kit_rest'), RA = require('./kit_restA'), PA = require('../worlds/hero_paths_A'), S = require('./kit_soldier');
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, Fig } = E, INK = R.INK;
const own = () => require('../dirAC').heroes.find(h => h.key === 'bulwark').build();
const steel = '#7b8189', steelD = '#5c6168', gamb = '#6e5c43', mail = '#5d6064';

function bulwark() {
  const f = new Fig({ mode: 'ink', seed: 111, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 700, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 }), Q = n => n + 111;
  const P0 = [270, 470], P = [240, 632], body = { at: P0, to: P, turn: 9 }, H = R.from(f, own, body);
  const nk = H.P([300, 262]), head = { at: [300, 262], to: nk, turn: 17 };
  const SN = H.P([262, 276]), SF = H.P([352, 280]), HN = [250, 640], HF = [290, 630];
  const KN = [398, 614], AN = [374, 742], KF = [438, 602], AF = [456, 730], TOP = [408, 494], FOOT = [416, 750];
  const EN = add(SN, [8, 130]), WN = [380, 512], EF = [404, 548], WF = [404, 488];
  f.joint('pelvis', P).joint('torso', [240, 614], 'pelvis').joint('head', nk, 'torso');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('mace', FOOT, null).joint('door', [214, 790], null).joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  R.onGround(f, [[140, 236], [150, 346], [352, 440]], 790);

  // the door, leaning on their back
  H.seat({ at: [530, 787], to: [240, 791], turn: 4 }).put('door', 12);
  // the back is against it: the pack board on the upper hinge band, its shadow on the planks
  f.bone('door'); for (const [dx, op] of [[0, 0.32], [9, 0.4]]) f.flat([[186 + dx * 0.4, 446], [160 + dx, 470], [144 + dx, 510], [136 + dx, 560], [136 + dx, 610], [146 + dx, 660], [150 + dx, 720], [240, 720], [240, 446]], '#0b0706', { op });
  // the seat: their pack, stood on the bedroll that has come off the shoulders, sunk under the weight of all that iron
  f.bone('root'); R.pack(f, [150, 660, 342, 791], { seat: [262, 70, 20], roll: 40 });

  // far leg
  f.bone('thigh_f'); f.part(limb(HF, KF, 62, 48, { p: [[0.3, 0.12, 0.2]] }), { fill: mix(gamb, '#241c18', 0.2), tex: Q('quilt') }); f.part(plate(HF, KF, 0.55, 0.96, 52, 46, { bow: 4 }), { fill: steelD });
  f.bone('shin_f'); f.part(limb(KF, AF, 42, 30, { p: [[0.3, 0.2, 0.18]] }), { fill: gamb }); f.part(plate(KF, AF, 0.05, 0.95, 44, 34, { bow: 3 }), { fill: steelD }); T2.greave(f, KF, AF, 0.05, 0.95, 44, 34, steelD); G.poleyn(f, KF, -0.75, 30, steel, steelD);
  f.bone('foot_f'); B.boot(f, AF, 1, 50, '#5d6268', { tex: Q('mottle'), shaft: 0.2, style: 'sabaton', toe: 1.2, groundY: 780 }); f.flat(ell([478, 782], 44, 3.4, 0, 20), '#070505', { op: 0.85 });
  return { f, H, body, head, SN, SF, HN, HF, KN, AN, KF, AF, TOP, FOOT, EN, WN, EF, WF, Q };
}
// lames and belt go round the belly: the standing run ends there in a straight cut (the door hid it), so it is cut round, shaded where it turns away, and inked
function girth(f, H, body, run) { H.seat(body); const l = [[366, 384], [362, 404], [358, 422], [351, 441], [341, 459], [329, 474]].map(H.P), q = [[120, 180], [440, 180], [440, 372]].map(H.P); f.bone('torso'); R.clip(f, 'M' + [...q, ...R.spline(l, 6), ...[[330, 700], [120, 700]].map(H.P)].map(v => v.map(z => z.toFixed(1)).join(',')).join('L') + 'Z', () => { H.put('torso', run); RA.soft(f, [...l, ...l.slice().reverse().map(v => add(v, [-13, 0]))], 0.6, 4); }); f.line(l.slice(1, 5), 3.4, INK); }
function rest() {
  const { f, H, body, head, SN, SF, HN, KN, AN, TOP, FOOT, EN, WN, EF, WF, Q } = bulwark();
  // far arm: out over the far knee and back to the pommel
  f.bone('upperarm_f'); f.part(limb(SF, EF, 44, 38, { q: [[0.4, 0.15, 0.2]] }), { fill: mix(gamb, '#241c18', 0.15), tex: Q('quilt') }); f.part(plate(SF, EF, 0.2, 0.84, 46, 40), { fill: steelD }); T2.rerebrace(f, SF, EF, 46, 38, steelD);
  f.bone('forearm_f'); f.part(limb(EF, WF, 38, 30), { fill: gamb }); f.part(plate(EF, WF, 0.1, 0.9, 40, 32, { bow: 2 }), { fill: steelD }); f.part(ell(add(EF, [6, 7]), 17, 12, 0.7, 14), { fill: mix(steelD, '#1a1818', 0.42), shade: 0.6, k: 0.8 });
  // the mace stands on its head, the haft between the knees
  f.bone('mace'); { const a = Math.atan2(FOOT[1] - TOP[1], FOOT[0] - TOP[0]), top = add(TOP, mul([Math.cos(a), Math.sin(a)], -14)); f.part(limb(top, FOOT, 11, 10, { steps: 6 }), { fill: '#3c2a1c', shade: 0.4, tex: Q('wood') }); for (let i = 0; i < 9; i++) f.line([lp(top, FOOT, 0.03 + i * 0.03, -6), lp(top, FOOT, 0.05 + i * 0.03, 6)], 1.4, '#1a120b', { straight: true }); f.part(ell(add(top, [0, -2]), 9, 7, 0, 12), { fill: '#4d5055', shade: 0.45, inkW: 1.3 }); G.maceHead(f, FOOT, a, 30); f.spatter(FOOT, 18, 12); }
  // trunk
  H.seat(body).put('torso', 8);
  // near leg
  f.bone('thigh_n'); f.part(limb(HN, KN, 70, 50, { p: [[0.35, 0.14, 0.25]] }), { fill: gamb, tex: Q('quilt') }); f.part(plate(HN, KN, 0.72, 0.99, 57, 50, { bow: 4 }), { fill: steel });
  f.line([lp(HN, KN, 0.84, -24), lp(HN, KN, 0.84, 22)], 1.4, INK, { op: 0.6 }); f.scratches(lerp(HN, KN, 0.8), 14, 5);
  f.bone('shin_n'); f.part(limb(KN, AN, 44, 30, { q: [[0.3, 0.25, 0.18]] }), { fill: gamb }); f.part(plate(KN, AN, 0.06, 0.92, 46, 33, { bow: 3 }), { fill: steel }); T2.greave(f, KN, AN, 0.06, 0.92, 46, 33, steel); G.poleyn(f, KN, -0.75, 32, steel, steelD); f.scratches(lerp(KN, AN, 0.5), 14, 5);
  f.bone('foot_n'); B.boot(f, AN, 1, 54, '#666b72', { tex: Q('mottle'), shaft: 0.2, style: 'sabaton', toe: 1.2 });
  // the mail: over the lap, its skirt hanging down the side of the pack, heavy as water
  // the mail makes a lap: from under the belly it runs forward on the near thigh, falls at its side, and lies pressed on the lid behind
  f.bone('pelvis'); { const sk = [[176, 606], [212, 598], [262, 594], [306, 588], [336, 582], [356, 583], [366, 594], [369, 616], [366, 640], [368, 660], [360, 676, 1], [350, 662], [340, 684, 1], [326, 668], [314, 692, 1], [300, 676], [284, 698, 1], [268, 682], [250, 696, 1], [236, 684], [214, 690], [190, 692], [168, 696], [160, 688], [168, 660], [172, 632]];
    const d = f.part(sk, { fill: mail, tex: Q('mail'), texOp: 0.8, maxShade: 16, inkHeavy: 4, cast: true });
    R.clip(f, d, () => { // the thigh's round under it: its top lit from hip to knee, its side turning away, the pit where the belly sits on it
      f.flat([[262, 604], [310, 594], [356, 588], [368, 600], [352, 612], [306, 620], [262, 628]], '#c4c9ce', { op: 0.34 }); f.flat([[230, 650], [290, 646], [350, 632], [372, 626], [372, 700], [150, 704], [160, 672]], '#14121a', { op: 0.36 }); f.flat([[220, 670], [290, 664], [350, 648], [372, 646], [372, 700], [220, 700]], '#14121a', { op: 0.3 });
      f.flat([[170, 596], [250, 598], [322, 582], [334, 594], [280, 612], [214, 620], [170, 616]], '#0c0a10', { op: 0.5 });
      for (const [p, w] of [[[[352, 600], [358, 632], [356, 672]], 9], [[[324, 608], [330, 640], [326, 684]], 11], [[[292, 616], [298, 650], [292, 692]], 11], [[[254, 624], [258, 656], [248, 692]], 11]]) f.stroke(p, w, '#14121a', { op: 0.42 });
      for (const p of [[[186, 640], [200, 664], [196, 688]], [[214, 632], [226, 660], [222, 684]]]) f.stroke(p, 8, '#14121a', { op: 0.4 });
      f.stroke([[160, 688], [196, 690], [236, 684]], 5, '#0c0a10', { op: 0.6 }); });
    f.line([[163, 685], [190, 687], [214, 685], [236, 679], [250, 690], [268, 676], [284, 692], [300, 670], [314, 686], [326, 662], [340, 678], [350, 656], [360, 670]], 1.2, '#2a2a2a', { op: 0.6 }); }
  girth(f, H, body, 10);
  // far hand, laid over the pommel; the helm; the near arm over it all
  f.bone('hand_f'); R.clip(f, limb(TOP, FOOT, 11, 10, { steps: 6 }), () => RA.soft(f, [[392, 508], [424, 508], [420, 530], [400, 532]], 0.7, 4)); B.fist(f, add(TOP, [-1, -13]), -2.75, 24, mix(steel, steelD, 0.5), { plate: true, flip: true });   // whole: its thumb closed over the end of the haft 
  H.seat(head).put('head', 11);
  f.bone('upperarm_n'); f.part(limb(SN, EN, 46, 38, { p: [[0.45, 0.15, 0.2]] }), { fill: gamb, tex: Q('quilt') }); T2.rerebrace(f, SN, EN, 48, 38, steel);
  { const pa = Math.atan2(SN[0] - EN[0], EN[1] - SN[1]); G.pauldron(f, add(SN, rot([0, -4], pa)), 42, pa, steel, steelD, 3); f.scratches(add(SN, [0, -8]), 18, 5); f.spatter(add(SN, [20, 4]), 18, 10); }
  f.bone('forearm_n'); f.part(limb(EN, WN, 40, 32, { q: [[0.3, 0.2, 0.2]] }), { fill: gamb }); f.part(plate(EN, WN, 0.12, 0.88, 42, 34, { bow: 2 }), { fill: steel }); T2.greave(f, EN, WN, 0.12, 0.88, 42, 34, steel, { keel: false, straps: false, mud: false, dents: [] });
  f.part(ell(add(EN, [4, 9]), 22, 13, 0.3, 12), { fill: gamb, tex: Q('quilt'), shade: 0.5, cast: false }); f.part(ell(add(EN, [-5, 7]), 17, 13, 0.9, 14), { fill: steelD, shade: 0.5, k: 0.8 }); f.rivet(add(EN, [-9, 11]), 2);
  f.bone('hand_n'); B.grip(f, add(TOP, [1, 16]), EN, -Math.PI / 2, 26, steel, { plate: true, cuff: true, maxBend: 40, name: 'mace at rest', quiet: true });
  return f;
}
const path = p => () => require('../worlds/hero_paths_A').heroes.find(h => h.key === 'bulwark_' + p).build();
// ---------------------------------------------------------------- the three paths. Same man, same iron; shins, feet, trunk, helm and door are their own standing figures', set down
const S0 = { P: [270, 470], SN: [257, 259], SF: [346, 283], NK: [300, 262], EN: [252, 418], WN: [336, 408], KN: [208, 612], AN: [146, 742], KF: [368, 604], AF: [376, 734], EF: [402, 372] };   // the standing joints
const begin = seed => new Fig({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 700, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });
const joints = (f, J) => { f.joint('pelvis', J.P).joint('torso', J.T, 'pelvis').joint('head', J.NK, 'torso'); for (const x of ['_f', '_n']) { const X = x[1].toUpperCase(); f.joint('thigh' + x, J['H' + X], 'pelvis').joint('shin' + x, J['K' + X], 'thigh' + x).joint('foot' + x, J['A' + X], 'shin' + x).joint('upperarm' + x, J['S' + X], 'torso').joint('forearm' + x, J['E' + X], 'upperarm' + x).joint('hand' + x, J['W' + X], 'forearm' + x); } };
// a thigh as it lies, quilted, its cuisse over the last third
const thigh = (f, H, K, x, st, seed, o = {}) => { f.bone('thigh' + x); const w = x === '_n' ? 70 : 62; f.part(limb(H, K, w, o.w1 || 48, { p: [[0.35, 0.14, 0.25]] }), { fill: x === '_n' ? gamb : mix(gamb, '#241c18', 0.2), tex: 'quilt' + seed }); f.part(plate(H, K, o.t0 || 0.62, 0.99, 56, 48, { bow: 4 }), { fill: st }); f.line([lp(H, K, 0.8, -24), lp(H, K, 0.8, 22)], 1.4, INK, { op: 0.6 }); if (x === '_n') f.scratches(lerp(H, K, 0.8), 14, 5); };
// a plated forearm with the couter at its elbow
const fore = (f, El, W, x, st, sd, seed) => { f.bone('forearm' + x); f.part(limb(El, W, 40, 32, { q: [[0.3, 0.2, 0.2]] }), { fill: x === '_n' ? gamb : mix(gamb, '#241c18', 0.15) }); f.part(plate(El, W, 0.12, 0.92, 42, 34, { bow: 2 }), { fill: st }); T2.greave(f, El, W, 0.12, 0.92, 42, 34, st, { keel: false, straps: false, mud: false, dents: [] }); f.part(ell(add(El, [4, 9]), 22, 13, 0.3, 12), { fill: gamb, tex: 'quilt' + seed, shade: 0.5, cast: false }); f.part(ell(add(El, [-5, 7]), 17, 13, 0.9, 14), { fill: sd, shade: 0.5, k: 0.8 }); f.rivet(add(El, [-9, 11]), 2); };
// the mail over a lap: M takes the pilot's own lap (hip 250,640 to knee 398,614) to this one
const lapMail = (f, seed, M, o = {}) => { f.bone('pelvis'); const m = a => a.map(M), sk = o.sk || [[176, 606], [212, 598], [262, 594], [306, 588], [336, 582], [356, 583], [366, 594], [369, 616], [366, 640], [368, 660], [360, 676, 1], [350, 662], [340, 684, 1], [326, 668], [314, 692, 1], [300, 676], [284, 698, 1], [268, 682], [250, 696, 1], [236, 684], [214, 690], [190, 692], [168, 696], [160, 688], [168, 660], [172, 632]], d = f.part(m(sk), { fill: mail, tex: 'mail' + seed, texOp: 0.8, maxShade: 16, inkHeavy: 4 });
  R.clip(f, d, () => { f.flat(m([[262, 604], [310, 594], [356, 588], [368, 600], [352, 612], [306, 620], [262, 628]]), '#c4c9ce', { op: 0.34 }); f.flat(m([[230, 650], [290, 646], [350, 632], [372, 626], [372, 700], [150, 704], [160, 672]]), '#14121a', { op: 0.36 }); f.flat(m([[220, 670], [290, 664], [350, 648], [372, 646], [372, 700], [220, 700]]), '#14121a', { op: 0.3 }); f.flat(m([[170, 596], [250, 598], [322, 582], [334, 594], [280, 612], [214, 620], [170, 616]]), '#0c0a10', { op: 0.5 });
    for (const [p, w] of [[[[352, 600], [358, 632], [356, 672]], 9], [[[324, 608], [330, 640], [326, 684]], 11], [[[292, 616], [298, 650], [292, 692]], 11], [[[254, 624], [258, 656], [248, 692]], 11], [[[186, 640], [200, 664], [196, 688]], 8], [[[214, 632], [226, 660], [222, 684]], 8]]) f.stroke(m(p), w, '#14121a', { op: 0.42 }); if (o.after) o.after(m); }); return d; };
const lap = (H, a) => p => { const q = add(H, rot(sub(p, [250, 640]), a)); return p[2] ? [...q, 1] : q; };
// one lock of wolf fur, dark at the root, light at the tip, hanging along dir
const lock = (f, p, l, w, col, dir = [0, 1], ink = false) => { const d = E.norm(dir), n = [-d[1], d[0]], Q = (x, y) => add(add(p, mul(n, x)), mul(d, y)), pts = [Q(w / 2, 0), Q(w * 0.34, l * 0.6), Q(w * 0.1, l), Q(-w * 0.12, l * 0.96), Q(-w * 0.32, l * 0.55), Q(-w / 2, 0)]; if (ink) f.part(pts, { fill: col, shade: 0.4, inkW: 0.6, inkHeavy: 1, cast: false, hatch: false, k: 0.85 }); else f.flat(pts, col, { k: 0.85 }); f.line([Q(1, l * 0.55), Q(0, l * 0.9)], 1.5, '#d2cabc', { op: 0.5 }); f.line([Q(-1, l * 0.22), Q(-0.6, l * 0.6)], 1, '#2a241e', { op: 0.4 }); };
const inP = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
function pelt(f, poly, flow, tone, o = {}) { const D = E.bbox(poly), d = f.part(poly, { fill: '#463c32', shade: 0.45, maxShade: 26, hatch: false, shadow: '#2a241e', k: 0.85, inkHeavy: 4 }), g = o.gap || 11, A = []; for (let y = D[1]; y < D[3]; y += g + f.r() * 3) for (let x = D[0] + f.r() * 8; x < D[2]; x += 7 + f.r() * 6) A.push([x + (f.r() - 0.5) * 6, y + (f.r() - 0.5) * 8]); const m = o.lie || [0, 1]; A.sort((a, b) => (b[0] * m[0] + b[1] * m[1]) - (a[0] * m[0] + a[1] * m[1]));
  R.clip(f, d, () => { for (const p of A) { const v = flow(p), t = tone(p) + (f.r() - 0.5) * 0.25; lock(f, p, 24 + f.r() * 18, 11 + f.r() * 7, t < 0.3 ? mix('#4a443a', '#7c766c', f.r() * 0.6) : t < 0.55 ? mix('#7c766c', '#9a948a', f.r()) : t < 0.8 ? mix('#7c766c', '#8e7250', f.r()) : mix('#8e7250', '#7a6044', f.r()), rot(v, (f.r() - 0.5) * 0.4), f.r() < 0.12); }
    for (let i = 0; i < 90; i++) { const q = [D[0] + f.r() * (D[2] - D[0]), D[1] + f.r() * (D[3] - D[1])], v = mul(E.norm(flow(q)), 10 + f.r() * 12); f.line([q, add(q, v)], 0.8, f.r() < 0.5 ? '#d8d0c2' : '#1e1a16', { op: 0.55 }); } if (o.after) o.after(); });
  for (const q of o.edge || []) lock(f, q, 14 + f.r() * 8, 10, mix('#7a6044', '#8e7250', f.r()), rot(flow(q), (f.r() - 0.5) * 0.5), true); return d; }

// THE IRONWARDEN: the door laid flat as a floor against the cold, the pack on it, the fur let down round both to the ground; both palms to the fire, the rime on the knuckles melting
function ironwarden() {
  const sd = 7201, f = begin(sd), st = '#7d858e', sD = '#5d646c', P = [222, 614], body = { at: S0.P, to: P, turn: 6 }, H = RA.from(f, path('ironwarden'), body), nk = H.P(S0.NK), head = { at: S0.NK, to: nk, turn: 17 };
  const J = { P, T: [222, 592], NK: nk, SN: H.P(S0.SN), SF: H.P(S0.SF), HN: [234, 626], KN: [372, 591], AN: [342, 728], HF: [272, 618], KF: [416, 580], AF: [426, 711] };
  Object.assign(J, { EN: add(J.SN, [64, 132]), WN: add(J.SN, [152, 78]), EF: add(J.SF, [44, 104]), WF: add(J.SF, [118, 60]) }); joints(f, J); f.joint('door', [300, 790], null).joint('mace', [304, 748], null).joint('cloak', H.P([200, 300]), 'torso');
  R.onGround(f, [[92, 506]], 790);
  // the door on the ground, its head toward the fire, seen along its length: the face, then the thickness of the planks
  f.bone('door'); { const top = [[108, 783, 1], [510, 783, 1], [534, 757, 1], [132, 757, 1]], wood = '#6a4a30';
    f.part([[108, 781, 1], [510, 781, 1], [534, 757, 1], [534, 764, 1], [511, 791, 1], [108, 791, 1]], { fill: '#3c291a', tex: 'wood' + sd, shade: 0.4, inkW: 1.3, inkHeavy: 2.8 });   // the edge toward us: thin and even
    const d = f.part(top, { fill: wood, tex: 'wood' + sd, texOp: 0.7, shade: 0.25, maxShade: 5, inkW: 1.4, inkHeavy: 2.2, cast: false, hatch: false }); R.clip(f, d, () => { for (const t of [0.24, 0.5, 0.76]) { const y = 757 + 26 * t, x = 132 - 24 * t; f.line([[x, y], [540, y - 0.6]], 1.7, INK, { op: 0.85 }); f.line([[x, y + 1.8], [540, y + 1.2]], 1, '#a07a50', { op: 0.5 }); } f.flat([[100, 757], [350, 757], [330, 790], [90, 790]], '#0c0808', { op: 0.4 }); });
    // two hinge bands across it, rimed, and their ends over the edge
    for (const x of [404, 482]) { f.part([[x + 9, 756.5, 1], [x + 20, 756.5, 1], [x + 7, 783.5, 1], [x - 6, 783.5, 1]], { fill: '#34373d', shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false }); f.part([[x - 6, 783, 1], [x + 7, 783, 1], [x + 7, 791, 1], [x - 6, 791, 1]], { fill: '#24262a', shade: 0.4, inkW: 1.1, cast: false }); for (const t of [0.2, 0.52, 0.82]) f.rivet([x + 14 - 13 * t, 757 + 26 * t], 1.7, '#8a9096'); for (let i = 0; i < 16; i++) { const t = f.r(), q = [x + 14.5 - 13 * t + (f.r() - 0.5) * 13, 757 + 26 * t]; f.line([q, add(q, [2 + f.r() * 3, -1 - f.r() * 2])], 1.5, i % 3 ? '#e4eef4' : '#b8ccd8', { op: 0.85 }); } }
    for (const [x0, w, n] of [[366, 26, 7], [409, 9, 4], [446, 20, 7], [484, 22, 6]]) for (let i = 0; i < n; i++) { const t = f.r(), q = [x0 + t * w, 783 + (f.r() - 0.4) * 4], z = 1 + f.r() * 1.5 * Math.sin(Math.PI * (0.15 + 0.7 * t)); f.flat([add(q, [-z * 2.6, 0.3]), add(q, [-z * 0.6, -z * 0.55]), add(q, [z * 2.2, -z * 0.3]), add(q, [z * 1.4, z * 0.5]), add(q, [-z * 1, z * 0.5 + f.r()])], i % 4 ? '#dfeaf0' : '#b4c8d4', { op: 0.9 }); } for (let i = 0; i < 34; i++) { const t = Math.pow(f.r(), 1.4), x = 350 + f.r() * 160 + (1 - t) * 0 + t * 22, q = [x, 782 - t * 23]; f.line([q, add(q, [2 + f.r() * 5, -0.4 + f.r() * 0.8])], 0.9 + f.r() * 0.7, '#dfeaf0', { op: 0.55 }); }   // the frost: a thin crust in patches, and a breath of it over the planks
    { const t = [[430, 768], [448, 763], [470, 764], [476, 768], [468, 773], [446, 773]]; f.part(t, { fill: '#8e1f17', tex: 'weave' + sd, texOp: 0.4, shade: 0.35, inkW: 1.2, inkHeavy: 2 }); f.line([[438, 768.6], [456, 767], [470, 768]], 1.2, '#c05a44', { op: 0.6 }); }   // the red tongue lies on it
  }
  R.pack(f, [138, 648, 316, 776], { seat: [238, 66, 18], roll: 36, col: '#6a6452', hide: '#3e2c20', rollCol: '#5e5644' });
  // the cloak behind the back, from the shoulders down past the pack and out along the ground
  const ck = [H.P([284, 226]), H.P([222, 236]), H.P([180, 300]), H.P([164, 390]), [124, 640], [112, 700], [104, 748], [88, 778], [98, 790], [150, 791], [210, 790], [238, 788], [248, 772], [246, 730], [240, 690], [238, 640], [258, 560], H.P([300, 300])];
  f.bone('cloak'); pelt(f, ck, p => (p[1] > 752 ? [p[0] < 180 ? -1 : 0.7, 0.42] : p[1] > 640 ? [(p[0] - 200) * -0.0036 - 0.16, 1] : [-0.1, 1]), p => (p[1] - 400) / 400, { edge: [], after: () => { for (const q of [[[150, 640], [142, 700], [122, 770]], [[190, 650], [188, 716], [178, 780]], [[226, 668], [232, 724], [236, 780]]]) f.stroke(q, 12, '#14100e', { op: 0.42 }); f.flat([[228, 640], [250, 640], [252, 790], [224, 790]], '#14100e', { op: 0.3 }); } });
  for (let i = 0; i < 46; i++) { const x = 90 + f.r() * 156, l = x < 130 ? [-1, 0.25] : x > 220 ? [1, 0.2] : [(f.r() - 0.5) * 1.6, 0.5]; lock(f, [x, 779 + f.r() * 6], 10 + f.r() * 9, 6 + f.r() * 4, mix('#8e7250', '#5e4a34', f.r()), l); }   // the hem lies: its locks spread flat on the planks and the ground
  // far leg
  thigh(f, J.HF, J.KF, '_f', sD, sd); H.limb('shin_f', 3, S0.KF, S0.AF, J.KF, J.AF); H.seat({ at: S0.AF, to: J.AF, turn: 0 }).put('foot_f', 4);
  // far arm, then its hand held out
  f.bone('upperarm_f'); f.part(limb(J.SF, J.EF, 44, 38), { fill: mix(gamb, '#241c18', 0.15), tex: 'quilt' + sd }); f.part(plate(J.SF, J.EF, 0.2, 0.84, 46, 40), { fill: sD }); T2.rerebrace(f, J.SF, J.EF, 46, 38, sD); fore(f, J.EF, J.WF, '_f', sD, mix(sD, '#1a1818', 0.35), sd);
  f.bone('hand_f'); RA.plateHand(f, J.WF, -0.62, 74, { steel: mix(st, sD, 0.5), view: 'palm', sq: 0.78, curls: [0.14, 0.16, 0.18, 0.26], thumb: [-0.7, 0.3] });
  H.seat(body).put('torso', 8);
  thigh(f, J.HN, J.KN, '_n', st, sd); lapMail(f, sd, lap(J.HN, -0.08));
  f.bone('mace'); RA.soft(f, limb([262, 520], [312, 748], 16, 40), 0.55, 5); H.limb('mace', 16, [318, 424], [500, 236], [254, 494], [304, 748]);   // the mace leans on the lap, its head on the planks
  H.limb('shin_n', 6, S0.KN, S0.AN, J.KN, J.AN); H.seat({ at: S0.AN, to: J.AN, turn: 0 }).put('foot_n', 7);
  girth(f, H, body, 10); H.seat(head).put('head', 11);
  H.limb('upperarm_n', 13, S0.SN, S0.EN, J.SN, J.EN); H.seat(body).put('torso', 14);
  fore(f, J.EN, J.WN, '_n', st, sD, sd); PA.rime(f, [lp(J.EN, J.WN, 0.2, -16), lp(J.EN, J.WN, 0.6, -15)], 7, [0.3, -1]);
  f.bone('hand_n'); { const h = RA.plateHand(f, J.WN, -0.5, 76, { steel: st, view: 'back', sq: 0.74, thumbUnder: true, curls: [0.12, 0.15, 0.2, 0.28], thumb: [-0.5, 0.3] }), S = h.S; for (const q of [[0.42, -0.17], [0.47, 0.05]]) { const p = S(q); for (let i = 0; i < 7; i++) f.line([add(p, [i * 1.6 - 5, (f.r() - 0.5) * 5]), add(p, [i * 1.6 - 3.6, -3 + (f.r() - 0.5) * 5])], 1, '#dfeaf0', { op: 0.8 }); } for (const q of [[0.3, 0.21], [0.5, 0.18]]) { const p = S(q); f.line([p, add(p, [0.6, 9])], 2.2, '#a9c0cc', { op: 0.9 }); f.flat(ell(add(p, [0.6, 12]), 1.9, 2.8, 0, 8), '#dfeaf0', { stroke: INK, sw: 0.7 }); } }   // the rime runs off the knuckles in drops
  return f;
}

// THE LAST BASTION: down on the bare ground, back against the pack, legs out; the split door stands on its long side behind as a wall against the wind. The mace across the lap, one gauntlet
// fallen open beside the hip. The arrows are still in, the banner is still on the back
function lastBastion() {
  const sd = 7202, f = begin(sd), st = '#7b8189', sD = '#5c6168', P = [252, 742], body = { at: S0.P, to: P, turn: -13 }, H = RA.from(f, path('last_bastion'), body), nk = H.P(S0.NK), head = { at: S0.NK, to: nk, turn: 17 };
  const J = { P, T: [252, 720], NK: nk, SN: H.P(S0.SN), SF: H.P(S0.SF), HN: [262, 750], KN: [374, 700], AN: [468, 762], HF: [294, 744], KF: [390, 624], AF: [428, 742] };
  Object.assign(J, { EN: add(J.SN, [-2, 146]), WN: [256, 770], EF: [396, 582], WF: [351, 634] }); joints(f, J); f.joint('door', [300, 790], null).joint('mace', [344, 696], 'thigh_n').joint('banner', H.P([218, 330]), 'torso');
  R.onGround(f, [[106, 186], [196, 330], [396, 484], [464, 490]], 790); f.flat(ell([320, 776], 206, 7, 0, 24), '#0c0808', { op: 0.6 });
  H.lay('door', 12, [-0.02, 0.92, -0.72, 0.014, 676, 278], 90);   // on its hinge side's far edge, the splintered head by the feet
  f.bone('door'); RA.soft(f, [[180, 660], [190, 640], [330, 660], [400, 640], [450, 670], [470, 740], [440, 786], [120, 786]], 0.6, 9);
  f.bone('root'); R.pack(f, [104, 634, 222, 791], { seat: [196, 40, 8], roll: 36, straps: [0.34], col: '#6a6048' });
  H.seat(body).put('banner', 0);
  // far leg drawn up
  thigh(f, J.HF, J.KF, '_f', sD, sd); H.limb('shin_f', 3, S0.KF, S0.AF, J.KF, J.AF); H.seat({ at: S0.AF, to: J.AF, turn: 0 }).put('foot_f', 4);
  f.bone('upperarm_f'); f.part(limb(J.SF, J.EF, 44, 38), { fill: mix(gamb, '#241c18', 0.15), tex: 'quilt' + sd }); f.part(plate(J.SF, J.EF, 0.2, 0.84, 46, 40), { fill: sD }); T2.rerebrace(f, J.SF, J.EF, 46, 38, sD);
  H.seat(body).put('torso', 8);
  // near leg out along the ground, the heel in it
  thigh(f, J.HN, J.KN, '_n', st, sd, { w1: 50 });
  H.limb('shin_n', 6, S0.KN, S0.AN, J.KN, J.AN); H.seat({ at: S0.AN, to: J.AN, turn: -80 }).put('foot_n', 7);
  // the lap: mail over haunch and thigh, pressed to the ground; on it the torn tabard with the abbey door
  const M = p => p;
  lapMail(f, sd, M, { sk: [[186, 704], [214, 700], [262, 694], [302, 682], [326, 676], [340, 686], [344, 706], [342, 726], [334, 740, 1], [326, 730], [316, 748, 1], [304, 738], [292, 764, 1], [278, 756], [262, 780, 1], [246, 774], [226, 789], [196, 789], [184, 768], [180, 734]] });
  { const tb = [[262, 690], [300, 678], [330, 668], [352, 672], [366, 690], [370, 712], [362, 724], [356, 716], [346, 738, 1], [336, 726], [322, 746, 1], [312, 732], [298, 744], [290, 734], [282, 716]], tc = '#6e5a3e', d = f.part(tb, { fill: tc, tex: 'weave' + sd, texOp: 0.5, shade: 0.42, k: 0.8, maxShade: 14 });
    R.clip(f, d, () => { f.flat([[262, 688], [330, 668], [356, 676], [364, 692], [330, 690], [280, 702]], '#b8a27c', { op: 0.3 }); for (const [q, w] of [[[[330, 670], [338, 696], [334, 728]], 7], [[[304, 678], [314, 704], [310, 736]], 7], [[[354, 676], [358, 698], [352, 722]], 6]]) T2.fold(f, q, w, tc); f.flat([[290, 716], [330, 720], [372, 700], [372, 750], [280, 750]], '#2a1e12', { op: 0.42 }); f.flat(ell([318, 690], 8, 20, 1.2, 10), '#4e0c08', { op: 0.55 }); });
    for (const q of [[362, 724], [346, 737], [322, 745], [298, 744]]) for (let k = 0; k < 3; k++) f.line([add(q, [k * 3 - 3, -2]), add(q, [k * 3 - 3 + (f.r() - 0.5) * 3, 4 + f.r() * 4])], 0.9, '#4a3a26'); }
  // trunk and belt as they stand; the tabard's fall below the belt is cut away, it lies on the lap
  H.seat(body); f.bone('torso'); { const q = [[150, 230], [420, 230], [420, 446], [372, 458], [320, 463], [262, 464], [246, 464], [246, 520], [196, 520], [190, 462], [150, 450]].map(H.P); R.clip(f, 'M' + q.map(v => v.map(z => z.toFixed(1)).join(',')).join('L') + 'Z', () => H.put('torso', 10)); }
  f.bone('pelvis'); f.line([[258, 706], [262, 716]], 1.2, '#2b2119'); G.badge(f, [262, 716], 11, '#74777b', -0.2);
  // the mace, and the far hand on it
  { const a = [230, 716], b = [482, 660], g = Math.atan2(b[1] - a[1], b[0] - a[0]); f.bone('mace'); RA.soft(f, limb(add(a, [0, 10]), add(b, [0, 14]), 12, 14), 0.5, 3); f.part(limb(a, b, 11, 10, { steps: 6 }), { fill: '#3c2a1c', shade: 0.4, tex: 'wood' + sd }); for (let i = 0; i < 9; i++) f.line([lp(a, b, 0.03 + i * 0.03, -6), lp(a, b, 0.045 + i * 0.03, 6)], 1.4, '#1a120b', { straight: true }); f.part(ell(add(a, [-2, 0]), 7, 9, g, 12), { fill: '#4d5055', shade: 0.45, inkW: 1.3 }); G.maceHead(f, b, g, 30); f.spatter(b, 18, 14);
    const C = lp(a, b, 0.52), gf = Object.assign({ side: 'L', L: 84, bar: 0.06, steel: mix(st, sD, 0.4) }, S.grip('L', 122, g * 180 / Math.PI + 180, { back: 0 })), W0 = S.gaunt(f, C, Object.assign({ dry: true }, gf)).wrist;
    f.bone('forearm_f'); f.part(limb(J.EF, W0, 38, 31), { fill: mix(gamb, '#241c18', 0.15) }); f.part(plate(J.EF, W0, 0.1, 0.96, 40, 33, { bow: 2 }), { fill: sD }); f.line([lp(J.EF, W0, 0.62, -18), lp(J.EF, W0, 0.66, 0), lp(J.EF, W0, 0.62, 18)], 6.4, INK); f.line([lp(J.EF, W0, 0.62, -17), lp(J.EF, W0, 0.66, 0), lp(J.EF, W0, 0.62, 17)], 4, '#5a3c24'); { const b0 = lp(J.EF, W0, 0.655, 3); f.part([[b0[0] - 4.5, b0[1] - 4, 1], [b0[0] + 4.5, b0[1] - 4, 1], [b0[0] + 4.5, b0[1] + 4, 1], [b0[0] - 4.5, b0[1] + 4, 1]], { fill: '#a88a4c', shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false }); } f.line([lp(J.EF, W0, 0.3, 11), lp(J.EF, W0, 0.5, 5)], 1.2, '#c8ccd2', { op: 0.75 }); f.line([lp(J.EF, W0, 0.38, -2), lp(J.EF, W0, 0.52, -9)], 1.1, '#c8ccd2', { op: 0.65 }); f.part(ell(add(J.EF, [5, 2]), 16, 13, 0.7, 14), { fill: mix(sD, '#1a1818', 0.2), shade: 0.5, k: 0.8 });
    f.bone('hand_f'); { const d = E.norm(sub(W0, J.EF)), n = [-d[1], d[0]], q = (t, x) => add(add(W0, mul(d, t)), mul(n, x)); f.part([q(-13, 18), q(-15, 0), q(-13, -18), q(3, -16), q(6, 0), q(3, 16)], { fill: mix(st, sD, 0.5), shade: 0.42, inkW: 1.4, inkHeavy: 2.6 }); f.line([q(-9, 16), q(-11, 0), q(-9, -16)], 1.1, '#c8ccd2', { op: 0.6 }); }   // the cuff closes round the wrist. A left hand from above: its back to us, the thumb at the left, toward the butt
    S.gaunt(f, C, Object.assign({ thing: () => { const p = lerp(a, b, 0.4), q = lerp(a, b, 0.64); f.line([p, q], 13.4, INK, { straight: true }); f.line([p, q], 10.4, '#3c2a1c', { straight: true }); f.line([p, q].map(v => add(v, [0, -2.6])), 1.6, '#6a4c34', { straight: true }); } }, gf)); }
  H.seat(head).put('head', 11);
  H.limb('upperarm_n', 13, S0.SN, S0.EN, J.SN, J.EN); H.seat({ at: S0.SN, to: J.SN, turn: 1 }).put('torso', 14);
  fore(f, J.EN, J.WN, '_n', st, sD, sd);
  f.bone('hand_n'); S.cuffOn(f, J.EN, J.WN, 42, st, { l: 24 }); S.gaunt(f, add(J.WN, [2, -2]), { side: 'R', L: 80, dir: 6, pitch: 8, back: 226, hide: '#5a4030', steel: st, flex: [[14, 24, 16], [16, 28, 18], [20, 32, 20], [26, 36, 22]], spread: 8, thumb: { a: 44, t: 16, b1: 10, b2: 12 }, on: [2, 6, 0.6] });
  return f;
}
// THE THORNGUARD: bent far forward on the pack, the sack almost on the knees; the chain runs slack from the stone at their feet through both hands, one link turned over and over
function thornguard() {
  const sd = 7203, f = begin(sd), st = '#6d7177', sD = '#4f5358', goat = '#3d3127', barbC = '#4a4642', P = [218, 636], body = { at: S0.P, to: P, turn: 27 }, H = RA.from(f, path('thornguard'), body), nk = H.P(S0.NK), head = { at: S0.NK, to: nk, turn: 46 };
  const J = { P, T: [218, 614], NK: nk, SN: H.P(S0.SN), SF: H.P(S0.SF), HN: [226, 646], KN: [364, 624], AN: [344, 742], HF: [264, 638], KF: [408, 610], AF: [418, 728] };
  Object.assign(J, { EN: [312, 572], WN: [414, 588], EF: [414, 560], WF: [462, 592] }); joints(f, J); f.joint('door', [196, 790], null).joint('mace', [308, 762], null).joint('chain', J.WF, 'hand_f').joint('cord', H.P([322, 500]), 'pelvis');
  R.onGround(f, [[132, 226], [128, 316], [324, 420], [438, 530]], 790);
  // the door leans on the pack behind them, its thorns outward
  H.seat({ at: [464, 789], to: [196, 791], turn: -4 }).put('door', 12);
  f.bone('door'); R.clip(f, 'M' + [[402, 240], [530, 240], [530, 789], [402, 789]].map(R.where({ at: [464, 789], to: [196, 791], turn: -4 })).map(v => v.join(',')).join('L') + 'Z', () => RA.soft(f, [[150, 560], [270, 520], [270, 786], [126, 786], [126, 640]], 0.75, 8));
  f.bone('root'); R.pack(f, [126, 660, 314, 791], { seat: [236, 68, 20], roll: 40, col: '#675b45', hide: '#43301f' });
  const eb = [509, 726];
  // far leg, far arm in its hair shirt
  thigh(f, J.HF, J.KF, '_f', sD, sd); H.limb('shin_f', 3, S0.KF, S0.AF, J.KF, J.AF); H.seat({ at: S0.AF, to: J.AF, turn: 0 }).put('foot_f', 4);
  // the stone, by the near foot, the bolt toward its owner
  { const C = [[14, 716], [90, 716], [91, 730], [108, 731], [130, 740], [130, 800], [14, 800]], s0 = { at: [72, 790], to: [482, 790], turn: 0 }; H.seat(s0); f.bone('stone'); R.clip(f, 'M' + C.map(H.P).map(v => v.join(',')).join('L') + 'Z', () => H.put('stone', 0)); const e = ell([509, 727], 5.5, 6.5, 0, 14), c = [...e, e[0]]; f.line(c, 4.6, INK); f.line(c, 2.8, '#5e6266'); f.line(e.slice(7, 11), 1, '#b4b8bc', { op: 0.8 }); }
  H.limb('upperarm_f', 1, S0.SF, S0.EF, J.SF, J.EF);
  const band = (a, b, t, hw) => { const d = E.norm(sub(b, a)), n = [-d[1], d[0]], c = lerp(a, b, t), arc = []; for (let i = 0; i <= 10; i++) { const th = Math.PI * i / 10; arc.push(add(c, add(mul(n, Math.cos(th) * hw), mul(d, Math.sin(th) * 4)))); } f.line(arc, 6.4, INK); f.line(arc, 4.2, '#4e5155'); f.line(arc.slice(1, 7).map(p => add(p, mul(d, -1))), 1, '#9a9ea2', { op: 0.75 }); };
  const hair = (a, b, x) => { f.bone('forearm' + x); const col = x === '_n' ? goat : mix(goat, '#0c0a08', 0.25); f.part(limb(a, b, 40, 32, { q: [[0.3, 0.2, 0.2]] }), { fill: col, tex: 'mottle' + sd }); for (let i = 0; i < 34; i++) { const t = 0.08 + f.r() * 0.84, o = (f.r() - 0.5) * 32, q = lp(a, b, t, o); f.line([q, add(q, mul(E.norm(sub(b, a)), 4 + f.r() * 3))], 0.9, i % 3 ? '#14110e' : '#857a6c', { op: 0.75 }); } for (const t of [0.34, 0.7]) band(a, b, t, 20 - t * 4); for (let i = 0; i < 3; i++) PA.barb(f, lp(a, b, 0.3 + i * 0.22, 18), rot([1, 0.2], Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.7), 11, 7, barbC); };
  hair(J.EF, J.WF, '_f');
  H.seat(body).put('torso', 8);
  thigh(f, J.HN, J.KN, '_n', st, sd); lapMail(f, sd, lap(J.HN, -0.04));
  H.limb('shin_n', 6, S0.KN, S0.AN, J.KN, J.AN); H.seat({ at: S0.AN, to: J.AN, turn: 0 }).put('foot_n', 7);
  H.seat(body); { const q = [[140, 230], [420, 230], [420, 456], [320, 462], [262, 464], [246, 464], [246, 520], [196, 520], [190, 470], [140, 470]].map(H.P); f.bone('torso'); R.clip(f, 'M' + q.map(v => v.map(z => z.toFixed(1)).join(',')).join('L') + 'Z', () => H.put('torso', 10)); }
  f.bone('mace'); RA.soft(f, limb([102, 788], [312, 780], 10, 36), 0.6, 4); H.limb('mace', 16, [318, 424], [500, 236], [96, 783], [308, 762]);   // the mace has been put down before the pack
  // the badge and the flagellant's cords have fallen over the lap
  f.bone('cord'); { const h = H.P([326, 456]); f.part(limb(add(h, [-7, -9]), add(h, [9, 8]), 9, 8, { steps: 4 }), { fill: '#4a3424', tex: 'wood' + sd, shade: 0.4, inkW: 1.2, cast: false }); const t0 = add(h, [9, 8]);
    for (let i = 0; i < 5; i++) { const l = 52 + (i % 2) * 8 + i * 3, p = [t0, add(t0, [l * 0.34, 3 + i * 2.6]), add(t0, [l * 0.62, 14 + i * 5]), add(t0, [l * 0.72 - i * 4, 34 + i * 6])]; f.line(p.map(q => add(q, [1.5, 3])), 3, '#0c0809', { op: 0.4 }); f.line(p, 3.4, INK); f.line(p, 2, i % 2 ? '#5a4632' : '#4a3a2a'); for (const q of p.slice(1)) f.part(ell(q, 3.4, 3, 0, 8), { fill: '#3a2a1c', inkW: 1, inkHeavy: 1.2, cast: false, shade: 0.4 }); f.flat(ell(add(p[3], [0, 3]), 1.6, 2.2, 0, 6), '#4a0c08', { op: 0.8 }); }
    f.part(ell(t0, 7, 6, 0, 10), { fill: '#3a2a1c', inkW: 1.1, cast: false, shade: 0.4 }); }
  { const q = H.P([276, 454]); f.bone('pelvis'); f.line([q, add(q, [2, 12])], 1.2, '#2b2119'); G.badge(f, add(q, [2, 12]), 11, '#74777b', 0.05); }
  // the chain: from the ring on the belt across the lap into the near fist, over to the far one, and down to the stone
  const gN = Math.atan2(J.WN[1] - J.EN[1], J.WN[0] - J.EN[0]) - Math.PI / 2, gF = Math.atan2(J.WF[1] - J.EF[1], J.WF[0] - J.EF[0]) - Math.PI / 2, uN = [Math.cos(gN), Math.sin(gN)], uF = [Math.cos(gF), Math.sin(gF)], CN = add(J.WN, [12, 4]), CF = add(J.WF, [9, 6]);
  f.bone('chain'); RA.chain(f, [H.P([188, 458]), [182, 640], [236, 668], [306, 662], [352, 664], [394, 668], [418, 640], add(CN, mul(uN, -24)), CN], 6, { cast: true });
  RA.chain(f, [CN, add(CN, mul(uN, 24)), add(CN, [16, -40]), add(CF, [-18, -52]), add(CF, [-8, -30]), CF], 6); // the far fist: a left hand, its finger tips to us, the thumb on top; the chain goes in at the thumb and out by the little finger
  { const gf = Object.assign({ side: 'L', L: 80, bar: 0.05, steel: mix(st, sD, 0.5), inks: Array(5).fill('#a2a9b1') }, S.grip('L', 34, -104, { back: 180 })), W0 = S.gaunt(f, CF, Object.assign({ dry: true }, gf)).wrist; f.bone('hand_f'); S.cuffOn(f, J.EF, W0, 42, mix(st, sD, 0.6), { l: 22 });
    const down = [add(CF, [-6, -26]), CF, add(CF, [6, 26]), [488, 668], [498, 700], eb]; RA.chain(f, down.slice(1), 6); f.bone('hand_f'); S.gaunt(f, CF, Object.assign({ thing: () => RA.chain(f, [add(CF, [-8, -30]), CF, add(CF, [6, 28])], 6) }, gf)); }
  H.seat(head).put('head', 11);
  H.limb('upperarm_n', 13, S0.SN, S0.EN, J.SN, J.EN); H.seat(body).put('torso', 14);
  hair(J.EN, J.WN, '_n'); f.part(ell(add(J.EN, [-5, 7]), 17, 12, 0.9, 14), { fill: sD, shade: 0.5, k: 0.8 }); f.rivet(add(J.EN, [-9, 11]), 2); PA.barb(f, add(J.EN, [-14, 14]), [-1, 0.6], 13, 8, barbC);
  f.bone('hand_n'); B.grip(f, CN, J.EN, gN, 25, st, { plate: true, cuff: true, maxBend: 40, quiet: true }); for (let i = 0; i < 3; i++) PA.barb(f, add(CN, rot([-4 + i * 8, -20], gN + Math.PI / 2)), [0.2, -1], 8, 5, barbC);
  return f;
}

const hero = (k, name, build) => ({ key: 'bulwark__' + k, name, w: 600, h: 820, build, standing: path(k) });
module.exports = { heroes: [{ key: 'bulwark', name: 'The Bulwark, resting', w: 600, h: 820, build: rest, standing: own }, hero('ironwarden', 'The Ironwarden, resting', ironwarden), hero('last_bastion', 'The Last Bastion, resting', lastBastion), hero('thornguard', 'The Thornguard, resting', thornguard)] };
