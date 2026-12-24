// The Hexweaver at rest: down on the bare ground with one leg stretched to the fire, tying a witch's ladder. The cord runs from their own great toe to the hands; what is done of it lies
// across the thigh and coils on the earth, a knot, a feather and a bone at a time. The poppet is laid down with the pin through it. Head, plait, shawl, wax and candles are the standing figure's own.
'use strict';
const E = require('../engine'), B = require('../body'), G = require('../gear'), X = require('../worlds/kit_hex2'), R = require('./kit_rest'), RA = require('./kit_restA'), { split } = require('../dirAC');
const { add, sub, mul, lerp, rot, mix, ell, norm, lp, Fig } = E, INK = R.INK;
const own = () => require('../dirAC2').heroes.find(h => h.key === 'hexweaver').build();
const rag = '#2a3226', ragL = '#3c4636', ragM = '#3f3b33', bone = '#cbbf9f', skin = '#c4a88a', skinS = '#6e5048', SEED = 153;
const SKN = (o = {}) => Object.assign({ fill: skin, shadow: skinS, tex: 'mottle' + SEED, texOp: 0.45 }, o), RG = (fill, o = {}) => Object.assign({ fill, tex: 'weave' + SEED, texOp: 0.5, shadow: '#10140e' }, o);

// breeches cut off and tied below the knee, over hip, knee and ankle as they lie (the standing figure's, sat down)
function breeches(f, H, Kn, A, sfx, o = {}) {
  const br = X.arm(H, Kn, A, o.w || 26), k = o.k || 1, pts = [br.up(-0.1, 1, k), br.up(0.3, 1.06, k), br.up(0.7, 1.02, k), add(br.tip, mul(br.n1, 2)), br.fo(0.12, 1.12, k), [...br.fo(0.26, 1.08, k), 1], br.fo(0.23, 0.3, k), [...br.fo(0.29, -0.2, k), 1], br.fo(0.22, -0.6, k), [...br.fo(0.25, -0.98, k), 1], add(br.crook, mul(br.d2, 4)), br.up(0.7, -1, k), br.up(0.3, -1.04, k), br.up(-0.1, -1, k)];
  split(f, () => { f.part(pts, RG(o.col || rag, { maxShade: 9 }));
    X.clipDraw(f, X.P0(pts), () => { X.soft(f, [br.up(0.1, 0.9), br.up(0.5, 0.35), add(br.tip, mul(br.n1, -9)), br.up(0.9, 1.05)], '#6a745c', 0.5); for (const [q, w] of [[[br.up(0.98, -0.8), br.up(0.82, -0.1), br.up(0.74, 0.6)], 3.4], [[br.fo(0.04, -0.9), br.fo(0.02, -0.1), br.fo(0.05, 0.6)], 3], [[br.up(0.86, -0.95), br.up(0.62, -0.5), br.up(0.4, -0.2)], 3.6]]) X.fold(f, q, w * 2, rag, { even: 1, lit: '#6a745c' }); });
    patch(f, br.up(0.86, 0.25), 9, o.patch || '#4a4432', -0.2); X.cordRound(f, br.fo, 0.17, 0.02, '#7a6c50', 2.4, 1.03); }, [['thigh' + sfx, br.cutU], ['shin' + sfx, br.cutF]]);
  return br;
}
function patch(f, q, r, col, a = 0) { const pt = [[-r, -r * 0.9], [r * 0.9, -r], [r, r * 0.9], [-r * 0.9, r]].map(v => add(q, rot(v, a))); f.part(pt.map(v => [...v, 1]), RG(col, { inkW: 1.1, cast: false, maxShade: 4 })); for (let i = 0; i < 4; i++) for (const t of [0.2, 0.5, 0.8]) { const p = lerp(pt[i], pt[(i + 1) % 4], t), c = norm(sub(q, p)); f.line([add(p, mul(c, -2)), add(p, mul(c, 2.6))], 1.1, '#a89c78', { op: 0.85 }); } }

function rest() {
  const f = new Fig({ mode: 'ink', seed: SEED, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 730, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });
  const WB = [290, 542], body = { at: WB, to: [272, 726], turn: -3 }, H = R.from(f, own, body), nk = H.P([318, 400]), head = { at: [318, 400], to: nk, turn: 13 };
  const SN = H.P([280, 412]), SF = H.P([370, 418]), EN = add(SN, [30, 92]), WN = [362, 678], EF = [404, 660], WF = [446, 626], PI = add(WF, [9, 30]);
  const HN = [246, 756], KN = [346, 738], AN = [462, 757], HF = [312, 748], KF = [410, 708], AF = [340, 772], TOE = [509, 708];
  f.joint('pelvis', [272, 760]).joint('torso', [272, 726], 'pelvis').joint('head', nk, 'torso').joint('plait', H.P([318, 420]), 'head').joint('skirt', [272, 726], 'pelvis');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('ladder', TOE, null);
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('poppet', [150, 780], null);
  R.onGround(f, [[170, 334], [472, 498], [110, 162]], 788, { reach: 60 });

  // far leg folded under, its knee out to the far side
  { const S = X.arm(HF, KF, AF, 24), G2 = { at: (t, v, k = 1) => S.fo(t, v, k) }; f.bone('shin_f'); f.part([S.fo(0, 1), S.fo(0.3, 1), S.fo(0.7, 0.9), S.fo(1, 0.8), S.fo(1, -0.8), S.fo(0.6, -1), S.fo(0.2, -1), S.crook], SKN({ fill: mix(skin, '#4a3a2a', 0.45) })); X.legWraps(f, G2, 0.12, 0.95, 6, '#5a503e'); }
  breeches(f, HF, KF, AF, '_f', { k: 1.04, col: mix(rag, '#0c0f0c', 0.12), patch: '#3c3a44' });
  // the knee cap under the cloth, turned out and up; the shade it throws on its own shin
  f.bone('thigh_f'); f.flat([[392, 692], [406, 688], [420, 693], [424, 703], [410, 700], [396, 699]], '#8a967a', { op: 0.3 }); f.stroke([[428, 706], [418, 716], [402, 722]], 5, '#07090a', { op: 0.6 });
  // far arm: out over the knee, finger and thumb drawing the next loop up
  const FA = X.arm(SF, EF, WF, 17), farS = SKN({ fill: mix(skin, '#6a5a4e', 0.16) });
  X.drawArm(f, FA, ['upperarm_f', 'forearm_f'], farS); f.bone('forearm_f'); for (const t of [0.4, 0.52, 0.64]) X.cordRound(f, FA.fo, t, 0.05);
  f.bone('upperarm_f'); X.sleeve(f, FA, 0.72, RG(ragL), { hem: 'rag', k: 1.3, flare: 1.12, sag: [0, 4] });
  // near leg along the ground, the heel in the earth, toes to the warmth
  { const L = 112, a = Math.atan2(AN[1] - KN[1], AN[0] - KN[0]) / Math.PI * 180 - 90 + 2, seat = { at: [0, 300], to: AN, turn: a };
    R.turned(f, seat, g => { const S = X.shank(g, [0, 300 - L], [0, 300], 37, ['shin_n', 'foot_n'], SKN({ fill: mix(skin, '#4a3a2a', 0.2) }), { outer: true }); g.bone('shin_n'); X.legWraps(g, S, 0.12, 0.72, 5, '#6a5e4a'); }, { groundY: 342, grimeY: 9999 }); }
  // the skirt of rags has come down with them: it goes over the haunch, its torn ends lie out on the ground behind and before, and the near thigh is bare of it from the hip to the wraps
  f.bone('skirt'); const dk = mix(ragM, '#0c0d0c', 0.3);
  R.lying(f, [204, 762], [214, 788], [150, 789], dk, { w: 9 }); R.lying(f, [196, 748], [206, 782], [164, 780], ragM, { w: 11 }); R.lying(f, [262, 772], [240, 789], [322, 791], dk, { w: 7 }); R.lying(f, [286, 770], [262, 786], [342, 787], ragM, { w: 8 }); for (let i = 0; i < 9; i++) { const q = [324 + i * 2.2, 783 + (i % 4) * 1.6]; f.line([q, add(q, [6 + f.r() * 9, 1 + f.r() * 3])], 1, i % 2 ? '#8a8672' : '#4a4538', { op: 0.9 }); }
  H.put('torso', 18); f.bone('skirt');
  const over = [[196, 712], [240, 716], [292, 710], [322, 704], [330, 720], [312, 744], [306, 768], [312, 786], [290, 791], [258, 790], [226, 792], [196, 791], [172, 791, 1], [160, 788], [176, 778], [186, 756], [190, 732]];
  { const d = f.part(over, RG(ragM, { maxShade: 14, k: 0.9 })); R.clip(f, d, () => { // over the haunch, then down to the ground, where it is pressed flat and spreads
      f.flat([[204, 716], [280, 714], [322, 708], [326, 722], [286, 736], [236, 742], [204, 738]], '#8c8468', { op: 0.3 }); f.flat([[180, 762], [240, 766], [300, 754], [316, 780], [310, 796], [176, 796]], '#08090a', { op: 0.42 });
      for (const [q, w] of [[[[314, 712], [292, 734], [282, 760], [290, 786]], 13], [[[284, 716], [262, 742], [254, 768], [250, 788]], 13], [[[250, 720], [230, 746], [222, 770], [220, 788]], 13], [[[216, 722], [204, 746], [196, 772]], 11]]) X.fold(f, q, w, ragM, { core: 1.8, op: 0.6 });
      for (const q of [[[270, 750], [266, 768], [272, 790]], [[236, 756], [238, 774], [232, 791]], [[206, 760], [208, 776], [202, 790]]]) { f.stroke(q, 5, '#070807', { op: 0.8 }); f.line(q.map(v => add(v, [-3, 0])), 1, '#4c4e42', { op: 0.5 }); } }); }   // old tears, closed up where it lies
  // the near thigh lies on it, one long form from the hip to the wraps, its weight on the ground
  breeches(f, HN, KN, AN, '_n', { w: 27 }); f.bone('skirt'); f.stroke([[214, 786], [262, 789], [320, 780], [346, 772]], 6, '#070807', { op: 0.6 });
  const top = [[196, 706], [240, 712], [292, 706], [330, 698], [340, 708], [330, 718], [306, 724], [290, 736], [274, 732], [262, 748], [246, 744], [236, 764, 1], [222, 758], [206, 772, 1], [194, 760], [188, 732]];
  { const d = f.part(top, RG(ragL, { maxShade: 8, k: 0.9 })); R.clip(f, d, () => { f.flat([[206, 708], [290, 710], [334, 702], [336, 714], [290, 724], [214, 726]], '#7c8870', { op: 0.4 }); for (const [q, w] of [[[[316, 706], [302, 720], [296, 736]], 9], [[[284, 710], [270, 726], [266, 746]], 10], [[[246, 712], [232, 730], [228, 748]], 10]]) X.fold(f, q, w, ragL, { core: 1.6, op: 0.6 }); }); }
  for (const t of [[236, 763], [206, 771], [152, 788]]) for (const dx of [-2, 2]) f.line([add(t, [dx, -1]), add(t, [dx * 1.5 - 5, 2 + f.r() * 1.5]), add(t, [dx * 2 - 12 - f.r() * 4, 2.6 + f.r() * 2])], 0.9, '#6a6654', { op: 0.75 });   // the threads lie, they do not stand
  f.bone('torso');
  { const b = [[204, 708], [262, 716], [312, 712], [350, 702]]; f.line(b, 11, INK); f.line(b, 8, '#7a6c50'); for (let i = 0; i < 7; i++) { const t = i / 6, q = t < 0.4 ? lerp(b[0], b[1], t / 0.4) : t < 0.7 ? lerp(b[1], b[2], (t - 0.4) / 0.3) : lerp(b[2], b[3], (t - 0.7) / 0.3); f.part(ell(q, 4.6, 4.6, 0, 8), { fill: '#6a5c40', inkW: 1, cast: false }); }
    f.bone('skirt'); f.line([[232, 714], [236, 726]], 1.2, '#3a2a1a'); R.turned(f, { at: [0, 0], to: [236, 724], turn: -14, k: 0.86 }, g => { g.bone('skirt'); X.herbs(g, [0, 0]); }, { grimeY: 9999 });
    f.line([[268, 716], [272, 728]], 1.2, '#3a2a1a'); { const F = E.frame([274, 726], -0.35, 1); f.part(F([[-10, 0], [10, -2], [14, 12], [4, 22], [-6, 16]]), { fill: bone, inkW: 1.2, cast: false }); f.flat(F(ell([0, 8], 3, 3, 0, 6)), '#1a1410'); f.part(F([[8, 12], [22, 22], [8, 18]]), { fill: bone, inkW: 1, cast: false }); }
    f.line([[324, 709], [327, 716]], 1.2, '#3a2a1a'); { const F = E.frame([327, 714], -0.3, 0.92); f.part(F([[-6, 6], [6, 6], [10, 34], [-10, 34]]), { fill: '#3a5a4a', shade: 0.3, inkW: 1.2, hatch: false }); f.part(F([[-4, 0], [4, 0], [4, 7], [-4, 7]]), { fill: '#8a6a4a', sharp: true, inkW: 1, cast: false }); }
    f.line([[343, 703], [352, 712]], 1.2, '#2b2119'); G.badge(f, [352, 711], 9, '#74777b', -0.5); }
  // the ladder: from the toe to the pinch, from the pinch to the fist, over the thigh, and coiled
  f.bone('ladder'); const cord = '#a08c62', run = [TOE, lerp(TOE, PI, 0.5), PI, [424, 655], [396, 649], [382, 656], add(WN, [16, -4])];   // into the near fist at the thumb, out of it by the little finger
  R.rope(f, run, 3.6, cord);
  const down = [add(WN, [15, -2]), [376, 694], [378, 706], [382, 728], [398, 756], [420, 780]]; R.rope(f, down, 3.6, cord, { cast: true }); R.rope(f, [[424, 780], [446, 789], [428, 794], [398, 789], [408, 781], [440, 782], [452, 788]], 3.6, cord, { cast: true });
  const kn = p => { f.part(ell(p, 4.6, 4.2, 0.4, 9), { fill: cord, inkW: 1.2, cast: false }); f.line([add(p, [-3, 1]), add(p, [2, -2])], 1.1, INK, { op: 0.7 }); };
  const feather = (p, a, c) => { const F = E.frame(p, a, 1); f.part(F([[0, 0], [5, 6], [6, 18], [2, 30, 1], [-4, 20], [-4, 8]]), { fill: c, shade: 0.4, inkW: 1.1, inkHeavy: 1.8, cast: false }); f.line(F([[0, 0], [1, 14], [2, 28]]), 1, '#cbbf9f', { op: 0.8 }); for (let i = 0; i < 4; i++) f.line(F([[0.6, 8 + i * 5], [4.6, 11 + i * 5]]), 0.8, INK, { op: 0.6 }); };
  const tiny = (p, a) => { const F = E.frame(p, a, 1); f.part(F([[-1.8, 0], [-3.6, -2], [-1, -4], [1, -3], [3.4, -3.4], [3, 0], [1.6, 2], [1.4, 13], [3.4, 16], [0.6, 18], [-0.6, 16.6], [-3, 17], [-2, 13]]), { fill: bone, shade: 0.3, inkW: 1, inkHeavy: 1.5, cast: false }); };
  const at = t => lerp(TOE, PI, t); tiny(at(0.3), -0.1); kn(at(0.3)); feather(at(0.68), 0.12, '#2e3440'); kn(at(0.68)); feather([380, 722], 0.4, '#6e6450'); kn([380, 722]); tiny([400, 758], -0.7); kn([400, 758]);
  for (const s of [-1, 1]) f.line([add(TOE, [-6, 6 * s - 2]), add(TOE, [1, s * 5]), add(TOE, [6, s * 2])], 3, cord);
  // the poppet, put down on its back, its pin through it
  H.seat({ at: [426, 444], to: [134, 772], turn: -76 }).put('poppet', 30);
  { const a = [146, 738], b = [126, 786], d = norm(sub(b, a)), n = [-d[1], d[0]], A = (x, y) => add(add(a, mul(d, x)), mul(n, y)); f.part([A(-4, 0), A(0, 2.6), A(34, 1.6), A(34, -1.6), A(0, -2.6)], { fill: '#c6c8c2', shadow: '#5e6266', maxShade: 1, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); f.line([A(1, 0), A(-4, 8), A(4, 16)], 1.4, '#9a2a1e'); }
  // far hand
  f.bone('hand_f'); X.pinch(f, WF, SKN({ fill: mix(skin, '#6a5a4e', 0.12), hatch: false }), null);
  // head, then the near shoulder under its shawl, then the forearm
  H.seat(head).put('head', 21); const NA = X.arm(SN, EN, WN, 18.5);
  X.drawArm(f, NA, ['upperarm_n', 'forearm_n'], SKN(), 'u'); f.bone('upperarm_n'); X.sleeve(f, NA, 0.6, RG(ragL), { hem: 'rag', k: 1.24, flare: 1.14, sag: [-1, 3] });
  { const hf0 = E.frame([370, 350], 0.55, 94), P = R.where(head); f.bone('head'); R.lid(f, P, hf0, [[0.05, -0.045], [0.14, -0.084], [0.208, -0.042], [0.145, -0.026]], 0.5, '#a87f68'); }   // looking down at the knot
  H.seat(body).put('torso', 24, 25); H.seat(Object.assign({}, head, { turn: 0 })).put('plait', 26); H.seat(head).put('head', 27);
  X.drawArm(f, NA, ['upperarm_n', 'forearm_n'], SKN(), 'f'); f.bone('forearm_n'); for (const t of [0.4, 0.5, 0.6]) X.cordRound(f, NA.fo, t, 0.05);
  f.bone('hand_n'); B.fist(f, add(WN, [4, 0]), 0.05, 19, skin, { shadow: skinS, tex: 'mottle' + SEED }); f.line([add(WN, [-10, 6]), add(WN, [-4, 12])], 1.4, '#6a2a1a');
  return f;
}
const path = p => () => require('../worlds/hero_paths_B').heroes.find(h => h.key === 'hexweaver_' + p).build();
// ---------------------------------------------------------------- the three paths. Trunks, heads, feet and gear are their own standing figures', set down; skirts, veil and arms lie anew
const Z0 = { W: [290, 542], NK: [318, 400], SN: [280, 412], SF: [374, 420], KN: [226, 672], AN: [198, 748], KF: [406, 618], AF: [382, 744] };
const begin = seed => new Fig({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 730, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });
const joints = (f, J) => { f.joint('pelvis', J.P).joint('torso', J.W, 'pelvis').joint('head', J.NK, 'torso').joint('skirt', J.W, 'pelvis'); for (const x of ['_f', '_n']) { const X_ = x[1].toUpperCase(); f.joint('thigh' + x, J['H' + X_], 'pelvis').joint('shin' + x, J['K' + X_], 'thigh' + x).joint('foot' + x, J['A' + X_], 'shin' + x).joint('upperarm' + x, J['S' + X_], 'torso').joint('forearm' + x, J['E' + X_], 'upperarm' + x).joint('hand' + x, J['W' + X_], 'forearm' + x); } };
const look = (sd, fill, o = {}) => Object.assign({ fill, tex: 'weave' + sd, texOp: 0.45, shadow: '#10140e', maxShade: 14, k: 0.9 }, o), skn = (sd, o = {}) => Object.assign({ fill: skin, shadow: skinS, tex: 'mottle' + sd, texOp: 0.45 }, o);
// a piece of heavy cloth: outline, planes of light and shade, folds [points, width, more], and what else is drawn inside it
const cloth = (f, sd, poly, col, lit, o = {}) => { const d = f.part(poly, look(sd, col, o.look)); R.clip(f, d, () => { for (const [q, c, op] of o.planes || []) f.flat(q, c === 'l' ? lit : c === 'd' ? '#08090a' : c, { op }); for (const [q, w, e] of o.folds || []) X.fold(f, q, w, col, Object.assign({ lit, core: 1.8, op: 0.75 }, e)); if (o.after) o.after(); }); return d; };
const eyeDown = (f, head, ang, k = 0.5) => { const hf0 = E.frame([370, 350], ang, 94); f.bone('head'); R.lid(f, R.where(head), hf0, [[0.05, -0.045], [0.14, -0.084], [0.208, -0.042], [0.145, -0.026]], k, '#a87f68'); };

// THE DOOMSAYER: a small dark cone. The veil has come down with them to the ground on every side; out of it look the face, two hands and the toes. One hand holds the bell by its handle, the other
// rubs it bright with a corner of the veil. The staff stands in the crook of the far arm
function doomsayer() {
  const sd = 7301, f = begin(sd), W = [250, 726], body = { at: Z0.W, to: W, turn: 2 }, H = RA.from(f, path('doomsayer'), body), nk = H.P(Z0.NK), head = { at: Z0.NK, to: nk, turn: 13 }, veil = '#1c1f1c', vl = '#50544f', brown = '#3a3024', bl = '#7c6c54';
  const J = { P: [250, 756], W, NK: nk, SN: H.P(Z0.SN), SF: H.P(Z0.SF), HN: [246, 758], KN: [336, 706], AN: [384, 748], HF: [270, 750], KF: [358, 698], AF: [408, 744], EN: [306, 686], WN: [404, 690], EF: [412, 678], WF: [379, 619] };
  joints(f, J); f.joint('staff', J.EF, 'forearm_f').joint('handbell', J.WF, 'hand_f').joint('veil', nk, 'torso');
  R.onGround(f, [[120, 330], [372, 440], [396, 466], [446, 462]], 790);
  H.seat(head).put('torso', 6);
  // far foot, far arm round the staff
  H.seat({ at: Z0.AF, to: J.AF, turn: 0 }).put('foot_f', 10);
  const FA = X.arm(J.SF, J.EF, J.WF, 17), farS = skn(sd, { fill: mix(skin, '#6a5a4e', 0.16) });
  X.fullSleeve(f, FA, ['upperarm_f', 'forearm_f'], 0.3, look(sd, brown, { lit: bl }), 'u', { k: 1.24 }); H.seat({ at: [517, 652], to: [410, 652], turn: -4 }).put('staff', 1);   // it goes down through the bend of the elbow, and the forearm holds it there
  f.bone('forearm_f'); RA.soft(f, [[396, 640], [420, 640], [424, 676], [398, 676]], 0.5, 4);
  X.drawArm(f, FA, ['upperarm_f', 'forearm_f'], farS, 'f'); X.fullSleeve(f, FA, ['upperarm_f', 'forearm_f'], 0.34, look(sd, brown, { lit: bl }), 'f', { k: 1.24 });
  H.seat(body).put('torso', 19);
  // the skirt over two drawn-up knees, down the shins to the ankles, and out on the ground
  H.seat({ at: Z0.AN, to: J.AN, turn: 0 }).put('foot_n', 15);
  f.bone('skirt'); cloth(f, sd, [[214, 716], [262, 706], [306, 696], [344, 684], [366, 684], [380, 696], [392, 712], [408, 730], [424, 748], [427, 760], [414, 764], [402, 758], [396, 770], [384, 774], [374, 790], [330, 791], [240, 791], [206, 788]], brown, bl, { planes: [[[[300, 700], [346, 688], [372, 692], [384, 712], [362, 704], [320, 712]], 'l', 0.4], [[[330, 716], [352, 726], [374, 760], [366, 792], [240, 792], [250, 740]], 'd', 0.4]],
    folds: [[[[356, 692], [368, 726], [390, 762]], 10], [[[342, 696], [350, 736], [366, 786]], 13], [[[326, 702], [326, 744], [338, 788]], 13], [[[300, 706], [296, 746], [304, 788]], 13], [[[372, 694], [386, 722], [400, 756]], 7]] });
  // the bell, its handle in the far fist, mouth down and away
  const g = 0.62, u = [Math.cos(g), Math.sin(g)], bt = add(J.WF, mul(u, 16)); f.bone('handbell'); f.part(E.limb(add(J.WF, mul(u, 16)), add(J.WF, mul(u, -26)), 11, 9, { steps: 6, capK: 0.9 }), { fill: '#4a3624', tex: 'wood' + sd, texOp: 0.4, shade: 0.4, inkW: 1.2 });
  { const F = E.frame(bt, g - Math.PI / 2, 1); f.part(F([[-6, 0], [6, 0], [11, 6], [13, 18], [17, 30], [21, 36, 1], [-21, 36, 1], [-17, 30], [-13, 18], [-11, 6]]), { fill: '#5e5238', tex: 'mottle' + sd, texOp: 0.5, shade: 0.45, inkW: 1.4 }); f.part(F(ell([0, 36], 21, 5, 0, 14)), { fill: '#120e0a', inkW: 1.1, cast: false, hatch: false }); f.line(F(ell([0, 36], 21, 5, 0, 14).slice(0, 8)), 3, '#8a7a50'); f.line(F(ell([0, 35], 21, 5, 0, 14).slice(1, 7)), 1.2, '#d8c890', { op: 0.85 }); f.flat(F([[-8, 6], [-3, 5], [-5, 28], [-13, 30]]), '#c8b67c', { op: 0.6 }); f.line(F([[-8, 8], [-12, 28]]), 1.6, '#efe2b0', { op: 0.75 }); f.line(F([[-16, 30], [16, 30]]), 1, INK, { op: 0.5 }); }
  f.bone('hand_f'); B.grip(f, J.WF, J.EF, g + Math.PI, 19, mix(skin, '#6a5a4e', 0.08), { shadow: skinS, tex: 'mottle' + sd, maxBend: 60, quiet: true });
  // near arm: only its sleeve's end, the forearm and the hand come out of the veil; a corner of the veil is in the fist
  const NA = X.arm(J.SN, J.EN, J.WN, 18.5); X.drawArm(f, NA, ['upperarm_n', 'forearm_n'], skn(sd), 'f'); X.fullSleeve(f, NA, ['upperarm_n', 'forearm_n'], 0.6, look(sd, brown, { lit: bl }), 'uf', { k: 1.22 });
  // the head, then the veil over everything
  H.seat(head).put('head', 22); eyeDown(f, head, 0.62, 0.45);
  const P = R.where(head), hatL = P([300, 318]);
  f.bone('veil');
  const out = [P([296, 292]), [246, 520], [214, 568], [186, 620], [166, 676], [148, 730], [126, 770], [108, 784], [118, 791], [190, 790], [262, 792], [316, 790], [338, 784], [330, 766], [322, 742], [324, 718], [338, 706], [352, 696], [350, 684], [336, 668], [318, 648], [304, 622], P([346, 412]), P([352, 366]), P([362, 322]), P([350, 290])];
  cloth(f, sd, out, veil, vl, { look: { shadow: '#060706', texOp: 0.22, maxShade: 20, inkHeavy: 4 }, planes: [[[[216, 590], [246, 560], [250, 640], [226, 720], [196, 770], [150, 780], [180, 690]], 'l', 0.22], [[[300, 640], [340, 690], [326, 720], [330, 790], [280, 790], [290, 700]], 'd', 0.5]],
    folds: [[[P([318, 312]), [262, 540], [232, 620], [196, 720], [160, 784]], 13], [[P([330, 316]), [276, 560], [256, 640], [228, 730], [212, 786]], 14], [[P([342, 330]), [288, 590], [280, 660], [266, 740], [262, 788]], 13], [[[300, 626], [306, 670], [300, 730], [306, 788]], 13], [[[330, 690], [312, 720], [314, 760], [326, 786]], 9], [[[238, 548], [206, 620], [176, 700], [136, 774]], 11]] });
  f.line([P([352, 366]), P([346, 412]), [304, 622], [318, 648], [336, 668], [350, 684], [352, 696], [338, 706], [324, 718], [322, 742], [330, 766], [338, 784]], 1.6, '#6a6a62', { op: 0.85 });
  // the corner that is drawn up into the hand
  cloth(f, sd, [[326, 712], [344, 706], [368, 712], [392, 712], [408, 702], [418, 706], [412, 718], [396, 728], [370, 732], [344, 730], [328, 736]], veil, vl, { look: { shadow: '#060706', texOp: 0.22, maxShade: 6 }, folds: [[[[332, 722], [366, 722], [402, 712]], 6], [[[334, 714], [364, 714], [396, 710]], 4]] });
  cloth(f, sd, [[408, 678], [414, 664], [426, 656], [438, 660], [442, 670], [434, 678], [424, 686], [414, 688]], veil, vl, { look: { shadow: '#060706', maxShade: 4, inkW: 1.2, inkHeavy: 2 }, folds: [[[[414, 682], [424, 670], [436, 664]], 4]] });
  f.bone('hand_n'); B.fist(f, [416, 692], -0.12, 19, skin, { shadow: skinS, tex: 'mottle' + sd });
  // the hat brim and its ribbon over the veil's top
  H.seat(head); f.bone('head'); { const q = [[322, 262], [424, 262], [424, 330], [404, 318], [366, 320], [352, 312], [338, 328], [336, 344], [318, 348], [308, 338], [298, 322], [304, 304], [316, 286]].map(H.P); R.clip(f, 'M' + q.map(v => v.map(z => z.toFixed(1)).join(',')).join('L') + 'Z', () => H.put('head', 24)); }
  // where the staff leans: it presses a hollow into the veil beside the head, dark in the crease
  f.bone('head'); RA.soft(f, [[388, 478], [396, 480], [401, 520], [404, 566], [396, 570], [390, 524]], 0.75, 3.2);
  return f;
}
// THE MIRRORHEX: sat down sideways, both legs drawn to one side, the green skirt fallen in a fan. The hand mirror is tilted till it throws the fire on their own face; the shard buckler leans on the knee
function mirrorhex() {
  const sd = 7302, f = begin(sd), W = [228, 703], body = { at: Z0.W, to: W, turn: -2 }, H = RA.from(f, path('mirrorhex'), body), nk = H.P(Z0.NK), head = { at: Z0.NK, to: nk, turn: 5 }, green = '#2f3c30', gl = '#6f8068';
  const J = { P: [228, 750], W, NK: nk, SN: H.P(Z0.SN), SF: H.P(Z0.SF), HN: [226, 748], KN: [328, 758], AN: [204, 774], HF: [250, 740], KF: [352, 738], AF: [240, 764], EN: [214, 672], WN: [310, 706], EF: [380, 644], WF: [418, 576] };
  joints(f, J); f.joint('mirror', J.WF, 'hand_f').joint('buckler', [430, 788], null);
  R.onGround(f, [[112, 176], [150, 420], [424, 446]], 790);
  f.bone('buckler'); H.seat({ at: [486, 544], to: [438, 788], turn: -13 }); R.clip(f, 'M330 600H520V790H330Z', () => H.put('buckler', 26, 28));
  for (const [q, c] of [[[[440, 786], [450, 789], [462, 787]], '#8a7a5a'], [[[436, 787], [446, 791], [454, 792]], '#8a7a5a']]) { f.line(q, 2.6, INK); f.line(q, 1.4, c); } f.part(ell([466, 787], 5, 3.6, 0.2, 9), { fill: '#cbbf9f', inkW: 1.1, cast: false }); f.part(ell([458, 791], 5, 2.8, 0, 9), { fill: '#4a4c4e', inkW: 1.1, cast: false });   // its charms, fallen on the ground
  RA.soleFoot(f, [152, 776], mix(skin, '#4a3a2a', 0.16), { k: 1.04 });
  const JK = { fill: '#948a70', shadow: '#3a3226', lit: '#d8ccb0', maxShade: 10 }, channel = (A, t1, k) => { const pts = X.sleeve(f, A, t1, JK, { hem: 'roll', k, folds: [[[0.5, 1], [0.6, 0.3], [0.58, -0.3], 3], [[0.62, -0.95], [0.7, -0.3], [0.66, 0.4], 3]] }); X.clipDraw(f, X.P0(pts), () => { for (const v of [0.66, 0.24, -0.2, -0.62]) { const c = [-0.12, 0.1, 0.34, 0.58, t1 - 0.08].map(t => A.up(t, v * (1 + 0.1 * Math.sin(t * 9)), k)); f.line(c.map(q => add(q, [1.6, 0.6])), 2.6, '#3e3426', { op: 0.32 }); f.line(c, 1.3, '#3e3426', { dash: '3 2' }); } }); };
  // the far arm: elbow out over the knee, the mirror held up before the face
  const FA = X.arm(J.SF, J.EF, J.WF, 17), farS = skn(sd, { fill: mix(skin, '#6a5a4e', 0.12) });
  X.drawArm(f, FA, ['upperarm_f', 'forearm_f'], farS); f.bone('forearm_f'); for (const t of [0.44, 0.56, 0.68]) X.cordRound(f, FA.fo, t, 0.05); f.bone('upperarm_f'); channel(FA, 0.78, 1.3);
  // the skirt: a fan on the ground, the two thighs a low hill in it, the shin a second one lying before them
  f.bone('skirt'); const fan = [[178, 716], [214, 700], [262, 696], [300, 700], [328, 690], [352, 684], [374, 690], [390, 708], [402, 732], [414, 758], [432, 778], [440, 788], [422, 791], [404, 786], [380, 792], [352, 787], [322, 793], [296, 787], [262, 792], [236, 786], [204, 792], [180, 787], [150, 792], [130, 787], [146, 772], [156, 752], [166, 732]];   // the near knee is bent and pushes up under the cloth
  cloth(f, sd, fan, green, gl, { look: { maxShade: 16, inkHeavy: 3.8 }, planes: [[[[262, 706], [310, 704], [350, 690], [372, 696], [380, 710], [350, 712], [312, 726], [256, 726]], 'l', 0.44], [[[372, 700], [388, 712], [404, 744], [392, 760], [376, 734]], 'l', 0.3], [[[170, 760], [236, 752], [270, 758], [250, 772], [168, 776]], 'l', 0.22], [[[230, 742], [310, 734], [352, 726], [362, 750], [346, 782], [300, 790], [200, 790], [190, 760]], 'd', 0.4]],
    folds: [[[[352, 700], [320, 726], [286, 744], [240, 754]], 12, { grow: 0 }], [[[358, 704], [338, 740], [316, 770], [300, 788]], 14], [[[364, 706], [360, 744], [354, 770], [352, 788]], 13], [[[372, 706], [384, 738], [392, 766], [400, 786]], 12], [[[382, 714], [404, 748], [426, 784]], 9], [[[300, 716], [272, 744], [254, 768], [242, 786]], 12], [[[236, 722], [212, 748], [192, 770], [182, 786]], 13], [[[206, 724], [180, 752], [152, 784]], 9]],
    after: () => { for (const q of [[[120, 784], [160, 776], [190, 784], [240, 778], [262, 786], [262, 800], [120, 800]], [[290, 786], [330, 776], [370, 784], [410, 776], [446, 782], [446, 800], [290, 800]]]) f.flat(q, '#2a1e12', { op: 0.36 }); } });
  // trunk, belt and the jack's skirts, which end on the lap
  H.seat(body); { const q = [[180, 380], [420, 380], [420, 580], [396, 588], [382, 596], [366, 594], [350, 588], [334, 596], [318, 590], [300, 594], [284, 588], [262, 596], [240, 591], [218, 600], [180, 596]].map(H.P), d = 'M' + q.map(v => v.map(z => z.toFixed(1)).join(',')).join('L') + 'Z';
    RA.soft(f, q.slice(2).map(v => add(v, [2, 5])), 0.55, 3); f.bone('torso'); R.clip(f, d, () => { H.put('torso', 17); f.stroke(q.slice(3, 13).map(v => add(v, [0, -5])), 9, '#2a2018', { op: 0.4 }); }); f.line(q.slice(4, 13), 2.4, INK); f.line(q.slice(4, 13).map(v => add(v, [-0.6, -2.4])), 1, '#c8bc9c', { op: 0.6 }); }
  H.seat(head).put('head', 18); H.seat(body).put('torso', 19); H.seat(head).put('head', 20);
  // the fire, thrown by the glass on their own face, broken where the glass is
  { const hf = E.frame([370, 350], 0.55, 94), P = R.where(head), q = a => hf(a).map(P); f.bone('head'); f.flat(q([[0.03, -0.2], [0.2, -0.27], [0.27, -0.2], [0.26, -0.02], [0.2, 0.14], [0.08, 0.1], [0.02, -0.02]]), '#ffb45a', { op: 0.34 }); f.flat(q([[0.285, -0.19], [0.322, -0.13], [0.33, 0], [0.365, 0.1], [0.32, 0.15], [0.25, 0.2], [0.275, 0]]), '#ffb45a', { op: 0.3 }); }
  H.seat(body).put('torso', 21);
  // the mirror: horn back, pewter knob, the crack across the glass, all as it is carried; turned round so that the glass looks at them
  { const a = -1.66, ax = [Math.cos(a), Math.sin(a)], h0 = add(J.WF, mul(ax, -26)), h1 = add(J.WF, mul(ax, 34)), mc = add(J.WF, mul(ax, 72)), mA = a + 0.06, F = E.frame(mc, mA, 1); f.bone('mirror');
    f.part(E.limb(h0, h1, 10, 12, { steps: 6, capK: 0.6 }), { fill: '#3a2c20', tex: 'wood' + sd, texOp: 0.4, shade: 0.4, inkW: 1.3 }); f.part(ell(h0, 6, 5, 0, 10), { fill: '#5a5c58', inkW: 1, cast: false });
    const wl = lp(J.EF, J.WF, 0.8, 0); f.line([h0, add(h0, [-6, 14]), add(h0, [-16, 16]), add(wl, [-8, 8])], 3, INK); f.line([h0, add(h0, [-6, 14]), add(h0, [-16, 16]), add(wl, [-8, 8])], 1.6, '#8a7a5a');
    f.part(ell(add(mc, rot([41, 0], mA)), 4.5, 4.5, 0, 8), { fill: '#4a3424', inkW: 1.1, cast: false }); f.part(F(ell([0, 5], 38, 25, 0, 26)), { fill: '#33231a', shade: 0.45, inkW: 1.5 }); f.part(F(ell([0, 0], 38, 25, 0, 26)), { fill: '#5a4230', tex: 'mottle' + sd, texOp: 0.5, shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false }); f.line(F(ell([0, 0], 35, 22.4, 0, 26)).slice(3, 16), 1.6, '#c8a272', { op: 0.9 });
    const gl2 = ell([0, -0.5], 30, 18.6, 0, 26), d = f.part(F(gl2), { fill: '#7e8a90', inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false, maxShade: 6 }); R.clip(f, d, () => { f.flat(F([[-30, -6], [-14, -20], [6, -20], [-6, 4], [-22, 14]]), '#e08a3c', { op: 0.75 }); f.flat(F([[-22, -4], [-12, -14], [-2, -12], [-9, 2], [-18, 6]]), '#ffd890', { op: 0.85 }); f.flat(F([[8, -18], [30, -10], [28, 12], [12, 18], [14, 0]]), '#3e4a54', { op: 0.6 }); f.flat(F([[14, -14], [20, -12], [22, 8], [17, 12]]), '#c8d0d4', { op: 0.6 }); });
    const ck = F([[-26, 9], [-12, 2], [-5, 7], [4, -3], [11, 1], [22, -11]]); f.line(ck, 1.7, '#1a2024'); f.line(ck.map(q => add(q, [0.9, -0.9])), 0.8, '#f0f6f8', { op: 0.85 }); f.line(F([[4, -3], [7, -17]]), 1.2, '#1a2024');
    f.part(ell(add(mc, rot([-36, 0], mA)), 4, 4, 0, 8), { fill: '#5a5c58', inkW: 1, cast: false });
    f.bone('hand_f'); B.grip(f, J.WF, J.EF, a, 19, mix(skin, '#6a5a4e', 0.06), { shadow: skinS, tex: 'mottle' + sd, maxBend: 40, quiet: true }); }
  // the near arm down the side, its hand flat on the thigh
  const NA = X.arm(J.SN, J.EN, J.WN, 18.5); X.drawArm(f, NA, ['upperarm_n', 'forearm_n'], skn(sd)); f.bone('forearm_n'); for (const t of [0.44, 0.54, 0.64]) X.cordRound(f, NA.fo, t, 0.05); H.limb('upperarm_n', 23, Z0.SN, [308, 508], J.SN, J.EN);
  f.bone('hand_n'); RA.bareHand(f, add(J.WN, [-2, 0]), 0.42, 56, skin, { dark: skinS, thumbUnder: true, sq: 0.8, curls: [0.16, 0.2, 0.26, 0.34], thumb: [-0.5, 0.25], under: 0.55 });
  return f;
}
// THE PACTBOUND: cross-legged, back bent under the forked branch with its dolls; one hand draws the bandage tight again round the cut arm. The knife lies in the lap
function pactbound() {
  const sd = 7303, f = begin(sd), W = [240, 714], body = { at: Z0.W, to: W, turn: 9 }, H = RA.from(f, path('pactbound'), body), nk = H.P(Z0.NK), head = { at: Z0.NK, to: nk, turn: 20 }, green = '#2b372f', gl = '#6f8068', linen = '#b2a88e', ll = '#e6dcc2';
  const J = { P: [240, 748], W, NK: nk, SN: H.P(Z0.SN), SF: H.P(Z0.SF), HN: [236, 750], KN: [332, 742], AN: [444, 766], HF: [276, 744], KF: [374, 714], AF: [330, 772], EN: [288, 676], WN: [400, 656], EF: [420, 676], WF: [444, 604] };
  joints(f, J); f.joint('poppet', [124, 780], null).joint('bandage', lerp(J.EN, J.WN, 0.7), 'forearm_n').joint('knife', [330, 716], 'pelvis');
  R.onGround(f, [[106, 142], [160, 350], [430, 470]], 789);
  H.seat(body).put('torso', 0);
  H.seat({ at: [427, 424], to: [124, 772], turn: -80 }).put('poppet', 29); H.seat(body);   // the poppet of the fight, laid down behind them
  // far leg folded, its knee up and out
  { const S = X.arm(J.HF, J.KF, J.AF, 24); f.bone('shin_f'); f.part([S.fo(0, 1), S.fo(0.3, 1), S.fo(0.7, 0.9), S.fo(1, 0.8), S.fo(1, -0.8), S.fo(0.6, -1), S.fo(0.2, -1), S.crook], skn(sd, { fill: mix(skin, '#4a3a2a', 0.4) })); X.legWraps(f, { at: (t, v, k = 1) => S.fo(t, v, k) }, 0.12, 0.95, 6, '#5a503e'); }
  // near leg laid across before it: the shin in its wraps along the ground, the foot on its outer edge
  { const L = 114, a = Math.atan2(J.AN[1] - J.KN[1], J.AN[0] - J.KN[0]) / Math.PI * 180 - 90; R.turned(f, { at: [0, 300], to: J.AN, turn: a }, g => { const S = X.shank(g, [0, 300 - L], [0, 300], 37, ['shin_n', 'foot_n'], skn(sd, { fill: mix(skin, '#4a3a2a', 0.2) }), { outer: true }); g.bone('shin_n'); X.legWraps(g, S, 0.1, 0.72, 5, '#6a5e4a'); }, { groundY: 338, grimeY: 9999 }); }
  // petticoat and skirt over both thighs, pushed up round the knees
  f.bone('skirt');
  cloth(f, sd, [[184, 740], [260, 726], [330, 704], [382, 690], [402, 702], [404, 720], [394, 734], [384, 730], [376, 744], [366, 742], [360, 760], [350, 762], [344, 780], [330, 782], [326, 791], [304, 786], [280, 793], [256, 786], [228, 793], [204, 786], [172, 792], [146, 787], [122, 791], [114, 785], [136, 774], [160, 760]], linen, ll, { look: { shadow: '#4a4232', maxShade: 9 }, planes: [[[[250, 784], [330, 764], [400, 712], [410, 740], [340, 796], [250, 796]], '#2a2418', 0.2], [[[110, 788], [150, 780], [178, 788], [214, 781], [250, 790], [250, 800], [110, 800]], '#2a2418', 0.26]], folds: [[[[330, 700], [346, 736], [340, 778]], 8], [[[366, 696], [378, 716], [374, 742]], 7], [[[290, 740], [294, 766], [304, 787]], 10], [[[250, 744], [246, 768], [256, 787]], 11], [[[216, 748], [206, 768], [204, 787]], 10], [[[190, 752], [168, 772], [146, 787]], 11], [[[170, 760], [148, 776], [124, 787]], 8]] });
  cloth(f, sd, [[190, 706], [250, 700], [312, 698], [352, 686], [380, 678], [396, 686], [398, 700], [388, 714], [378, 710], [368, 726], [356, 724], [348, 744], [334, 746], [326, 764], [308, 768], [292, 775], [268, 762], [244, 777], [218, 765], [190, 778], [166, 772], [170, 756], [182, 736]], green, gl, { look: { maxShade: 16, inkHeavy: 3.8 }, planes: [[[[250, 706], [320, 702], [376, 684], [392, 690], [360, 708], [300, 724], [240, 724]], 'l', 0.4], [[[180, 748], [270, 752], [330, 740], [346, 750], [300, 780], [174, 784]], 'd', 0.42]],
    folds: [[[[372, 684], [374, 700], [364, 722]], 9], [[[344, 692], [348, 716], [338, 742]], 11], [[[310, 702], [316, 730], [306, 764]], 12], [[[272, 708], [272, 738], [264, 768]], 12], [[[230, 708], [220, 738], [208, 770]], 12], [[[204, 712], [192, 738], [182, 768]], 9]] });
  // far arm: it draws the bandage out tight
  const FA = X.arm(J.SF, J.EF, J.WF, 17), farS = skn(sd, { fill: mix(skin, '#6a5a4e', 0.12) }), CW = { fill: linen, shadow: '#4a4232', tex: 'weave' + sd, texOp: 0.3 };
  X.drawArm(f, FA, ['upperarm_f', 'forearm_f'], farS); { const sc = mix(skin, '#f4e8d8', 0.32); f.bone('forearm_f'); for (const [t, v, l] of [[0.2, -7, 7], [0.32, -8, 6], [0.44, -7, 7], [0.56, -7, 5], [0.26, 3, 6], [0.38, 4, 7], [0.5, 3, 5]]) f.line([lp(J.EF, J.WF, t - 0.02, v - l / 2), lp(J.EF, J.WF, t + 0.01, v), lp(J.EF, J.WF, t + 0.03, v + l / 2)], 1.4, sc, { op: 0.95 }); }
  f.bone('upperarm_f'); X.sleeve(f, FA, 0.6, CW, { hem: 'roll', k: 1.34, sag: [-1, 2] });
  H.seat(body); { const q = [[170, 380], [430, 380], [430, 546], [170, 546]].map(H.P); R.clip(f, 'M' + q.map(v => v.join(',')).join('L') + 'Z', () => H.put('torso', 17)); } H.put('torso', 19); H.seat(head).put('head', 20); H.seat(body).put('torso', 21); H.seat(head).put('head', 22); eyeDown(f, head, 0.55, 0.5); H.seat(body).put('torso', 23);
  // the knife, wiped and laid in the lap
  f.bone('knife'); RA.soft(f, [[290, 722], [340, 716], [410, 708], [408, 716], [340, 728], [290, 734]], 0.6, 2.4); H.seat({ at: [545, 330], to: [288, 722], turn: -153 }).put('knife', 5);
  // near arm across the lap, bandaged, the fist clenched while it is bound
  const NA = X.arm(J.SN, J.EN, J.WN, 18.5); X.drawArm(f, NA, ['upperarm_n', 'forearm_n'], skn(sd)); f.bone('upperarm_n'); X.sleeve(f, NA, 0.62, CW, { hem: 'roll', k: 1.3, sag: [-1, 2] }); H.seat(body).put('torso', 26);
  H.limb('forearm_n', 28, [308, 508], [422, 484], J.EN, J.WN);
  // the loose end of the bandage, taut from the arm to the far fist, its tail hanging from it
  { const a = lp(J.EN, J.WN, 0.72, -14), b = add(J.WF, [2, 6]), d = norm(sub(b, a)), n = [-d[1], d[0]], w = 4; f.bone('bandage'); const at = (t, v) => add(lerp(a, b, t), mul(n, v + 7 * Math.sin(Math.PI * t))), LB = { fill: '#dcd2b8', shadow: '#94866a', shade: 0.2, inkW: 1.1, inkHeavy: 1.8, cast: false, hatch: false, k: 0.8 };
    f.part([at(0.52, -1.6), at(0.74, -5), at(1, -4), at(1, 4), at(0.74, 5), at(0.52, 1.6)], LB); f.part([at(-0.04, -7), at(0.2, -7), at(0.4, -4.5), at(0.56, 1.8), at(0.4, 5), at(0.2, 7), at(-0.04, 7)], LB);   // it turns over once on the way
    f.line([at(0.0, 2), at(0.24, 1), at(0.5, 0.6)], 0.9, '#7a6c50', { op: 0.6 }); f.line([at(0.6, 0.4), at(0.8, -1), at(0.98, -1)], 0.9, '#7a6c50', { op: 0.6 }); for (const t of [0.1, 0.24, 0.36, 0.7, 0.82]) f.line([at(t, 6.4), at(t + 0.02, 9.5)], 0.8, '#dcd2b8', { op: 0.9 });
    f.flat([add(a, mul(n, -5)), add(a, mul(d, 14)), add(a, mul(n, 5)), add(a, mul(d, -4))], '#7a1a12', { op: 0.7 });
    f.part([add(b, [-2, -20]), add(b, [6, -22]), add(b, [16, -14]), add(b, [20, 0]), add(b, [18, 12]), add(b, [11, 8]), add(b, [10, -2]), add(b, [4, -10])], { fill: '#d8ceb2', shadow: '#8a7c5e', shade: 0.3, inkW: 1.2, inkHeavy: 2, cast: false, hatch: false, k: 0.8 }); for (const x of [11, 14, 17]) f.line([add(b, [x, 10]), add(b, [x + 1, 16])], 0.9, '#cfc4a6', { op: 0.9 });
    f.bone('hand_f'); B.grip(f, J.WF, J.EF, Math.atan2(d[1], d[0]), 19, mix(skin, '#6a5a4e', 0.06), { shadow: skinS, tex: 'mottle' + sd, maxBend: 45, quiet: true }); }
  f.bone('hand_n'); B.fist(f, add(J.WN, [4, -1]), -0.18, 19, skin, { shadow: skinS, tex: 'mottle' + sd });
  return f;
}
const hero = (k, name, build) => ({ key: 'hexweaver__' + k, name, w: 600, h: 820, build, standing: path(k) });
module.exports = { heroes: [{ key: 'hexweaver', name: 'The Hexweaver, resting', w: 600, h: 820, build: rest, standing: own }, hero('doomsayer', 'The Doomsayer, resting', doomsayer), hero('mirrorhex', 'The Mirrorhex, resting', mirrorhex), hero('pactbound', 'The Pactbound, resting', pactbound)] };
