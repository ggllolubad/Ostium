// The Hexweaver at rest: down on the bare ground with one leg stretched to the fire, tying a witch's ladder. The cord runs from their own great toe to the hands; what is done of it lies
// across the thigh and coils on the earth, a knot, a feather and a bone at a time. The poppet is laid down with the pin through it. Head, plait, shawl, wax and candles are the standing figure's own.
'use strict';
const E = require('../engine'), B = require('../body'), G = require('../gear'), X = require('../worlds/kit_hex2'), R = require('./kit_rest'), { split } = require('../dirAC');
const { add, sub, mul, lerp, rot, mix, ell, norm, Fig } = E, INK = R.INK;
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
      for (const q of [[[270, 750], [266, 768], [272, 790]], [[236, 756], [238, 774], [232, 791]], [[206, 760], [208, 776], [202, 790]]]) { f.stroke(q, 5, '#070807', { op: 0.8 }); f.line(q.map(v => add(v, [-3, 0])), 1, '#8a8672', { op: 0.6 }); } }); }   // old tears, closed up where it lies
  // the near thigh lies on it, one long form from the hip to the wraps, its weight on the ground
  breeches(f, HN, KN, AN, '_n', { w: 27 }); f.bone('skirt'); f.stroke([[214, 786], [262, 789], [320, 780], [346, 772]], 6, '#070807', { op: 0.6 });
  const top = [[196, 706], [240, 712], [292, 706], [330, 698], [340, 708], [330, 718], [306, 724], [290, 736], [274, 732], [262, 748], [246, 744], [236, 764, 1], [222, 758], [206, 772, 1], [194, 760], [188, 732]];
  { const d = f.part(top, RG(ragL, { maxShade: 8, k: 0.9 })); R.clip(f, d, () => { f.flat([[206, 708], [290, 710], [334, 702], [336, 714], [290, 724], [214, 726]], '#7c8870', { op: 0.4 }); for (const [q, w] of [[[[316, 706], [302, 720], [296, 736]], 9], [[[284, 710], [270, 726], [266, 746]], 10], [[[246, 712], [232, 730], [228, 748]], 10]]) X.fold(f, q, w, ragL, { core: 1.6, op: 0.6 }); }); }
  for (const t of [[236, 763], [206, 771], [152, 788]]) for (const dx of [-2, 2]) f.line([add(t, [dx, -2]), add(t, [dx * 1.6 + f.r() * 3 - 1.5, 5 + f.r() * 3])], 0.9, '#8a8672', { op: 0.85 });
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
module.exports = { heroes: [{ key: 'hexweaver', name: 'The Hexweaver, resting', w: 600, h: 820, build: rest, standing: own }] };
