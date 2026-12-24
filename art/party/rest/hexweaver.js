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
  const WB = [290, 542], body = { at: WB, to: [272, 726], turn: -3 }, H = R.from(f, own, body), nk = H.P([318, 400]), head = { at: [318, 400], to: nk, turn: 7 };
  const SN = H.P([280, 412]), SF = H.P([370, 418]), EN = add(SN, [30, 92]), WN = [374, 694], EF = [410, 670], WF = [450, 636], PI = add(WF, [9, 30]);
  const HN = [246, 758], KN = [366, 738], AN = [474, 757], HF = [312, 752], KF = [424, 730], AF = [366, 776], TOE = [521, 708];
  f.joint('pelvis', [272, 760]).joint('torso', [272, 726], 'pelvis').joint('head', nk, 'torso').joint('plait', H.P([318, 420]), 'head').joint('skirt', [272, 726], 'pelvis');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('ladder', TOE, null);
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('poppet', [196, 780], null);
  R.onGround(f, 146, 520, 790);

  // far leg folded under, its knee out to the far side
  breeches(f, HF, KF, AF, '_f', { k: 1.04, col: mix(rag, '#0c0f0c', 0.25), patch: '#3c3a44' });
  // far arm: out over the knee, finger and thumb drawing the next loop up
  const FA = X.arm(SF, EF, WF, 17), farS = SKN({ fill: mix(skin, '#6a5a4e', 0.16) });
  X.drawArm(f, FA, ['upperarm_f', 'forearm_f'], farS); f.bone('forearm_f'); for (const t of [0.4, 0.52, 0.64]) X.cordRound(f, FA.fo, t, 0.05);
  f.bone('upperarm_f'); X.sleeve(f, FA, 0.72, RG(ragL), { hem: 'rag', k: 1.3, flare: 1.12, sag: [0, 4] });
  // near leg along the ground, the heel in the earth, toes to the warmth
  { const L = 112, a = Math.atan2(AN[1] - KN[1], AN[0] - KN[0]) / Math.PI * 180 - 90 + 2, seat = { at: [0, 300], to: AN, turn: a };
    R.turned(f, seat, g => { const S = X.shank(g, [0, 300 - L], [0, 300], 37, ['shin_n', 'foot_n'], SKN({ fill: mix(skin, '#4a3a2a', 0.2) }), { outer: true }); g.bone('shin_n'); X.legWraps(g, S, 0.12, 0.72, 5, '#6a5e4a'); }, { groundY: 342, grimeY: 9999 }); }
  breeches(f, HN, KN, AN, '_n', { w: 27 });
  f.bone('skirt'); f.part([[204, 724], [300, 716], [372, 730], [384, 756], [378, 782], [340, 791], [270, 792], [206, 790], [188, 770]], RG(mix(rag, '#0c0f0c', 0.35), { maxShade: 14, inkW: 1.2, inkHeavy: 2.4 }));   // the seat of the breeches, down on the ground
  // rags: under and over, dragged forward over the thigh and lying where they fell
  f.bone('skirt');
  for (const [p, c] of [[[[214, 744], [186, 758], [158, 776], [146, 788, 1], [170, 788], [182, 794, 1], [206, 789], [228, 794, 1], [248, 780]], ragM], [[[226, 736], [198, 754], [178, 770], [172, 781, 1], [192, 779], [204, 786, 1], [230, 780], [250, 760]], ragL]]) { f.part(p, RG(c, { maxShade: 7 })); X.fold(f, [p[0], p[1], p[2], [p[3][0] + 6, p[3][1] - 3]], 9, c, { core: 1.6, op: 0.6 }); X.fold(f, [lerp(p[0], p[p.length - 1], 0.5), lerp(p[1], p[p.length - 2], 0.6), [p[5][0] + 2, p[5][1] - 5]], 8, c, { core: 1.6, op: 0.6 }); }
  H.put('torso', 18); f.bone('skirt');
  const over = [[196, 716], [262, 718], [330, 712], [352, 708], [368, 726], [374, 744], [378, 762], [370, 778, 1], [360, 764], [350, 786, 1], [340, 768], [326, 782], [318, 793, 1], [308, 772], [292, 790, 1], [282, 774], [268, 788], [258, 794, 1], [248, 774], [230, 788, 1], [218, 772], [204, 784, 1], [194, 764], [192, 738]];
  f.part(over, RG(ragM, { maxShade: 9, k: 0.85 }));
  X.clipDraw(f, X.P0(over, 0.85), () => { X.soft(f, [[262, 716], [340, 714], [368, 732], [350, 744], [300, 738], [250, 736]], '#77705e', 0.5); X.soft(f, [[210, 764], [290, 762], [372, 756], [380, 800], [200, 800]], '#08090a', 0.45);
    for (const [q, w] of [[[[256, 728], [252, 752], [256, 788]], 12], [[[286, 726], [290, 752], [292, 784]], 12], [[[316, 722], [322, 750], [320, 786]], 13], [[[342, 720], [350, 748], [350, 780]], 11], [[[232, 732], [226, 756], [232, 780]], 9], [[[300, 716], [330, 726], [360, 728]], 7]]) X.fold(f, q, w, ragM, { core: 1.8, op: 0.62 }); });
  const top = [[198, 706], [262, 712], [322, 708], [348, 700], [354, 726], [344, 744, 1], [334, 734], [322, 756, 1], [312, 742], [298, 750], [290, 764, 1], [280, 746], [264, 762, 1], [254, 746], [238, 760, 1], [224, 746], [208, 756, 1], [195, 730]];
  f.part(top, RG(ragL, { maxShade: 8, k: 0.85 })); X.clipDraw(f, X.P0(top, 0.85), () => { X.soft(f, [[226, 716], [330, 710], [346, 724], [290, 728], [226, 732]], '#7c8870', 0.45); for (const [q, w] of [[[[246, 716], [240, 736], [238, 758]], 9], [[[282, 714], [286, 736], [290, 762]], 9], [[[312, 712], [322, 732], [322, 754]], 9]]) X.fold(f, q, w, ragL, { core: 1.6, op: 0.6 }); });
  for (const t of [[370, 776], [350, 784], [292, 788], [322, 754], [290, 762], [238, 758], [146, 786], [182, 792]]) for (const dx of [-2, 2]) f.line([add(t, [dx, -4]), add(t, [dx + f.r() * 3 - 1.5, 4 + f.r() * 4])], 0.9, '#8a8672', { op: 0.85 });
  // trunk, and what hangs from its cord belt, lying on the lap now
  f.bone('torso');
  { const b = [[204, 708], [262, 716], [312, 712], [350, 702]]; f.line(b, 11, INK); f.line(b, 8, '#7a6c50'); for (let i = 0; i < 7; i++) { const t = i / 6, q = t < 0.4 ? lerp(b[0], b[1], t / 0.4) : t < 0.7 ? lerp(b[1], b[2], (t - 0.4) / 0.3) : lerp(b[2], b[3], (t - 0.7) / 0.3); f.part(ell(q, 4.6, 4.6, 0, 8), { fill: '#6a5c40', inkW: 1, cast: false }); }
    f.bone('skirt'); f.line([[232, 714], [236, 726]], 1.2, '#3a2a1a'); R.turned(f, { at: [0, 0], to: [236, 724], turn: -14, k: 0.86 }, g => { g.bone('skirt'); X.herbs(g, [0, 0]); }, { grimeY: 9999 });
    f.line([[268, 716], [272, 728]], 1.2, '#3a2a1a'); { const F = E.frame([274, 726], -0.35, 1); f.part(F([[-10, 0], [10, -2], [14, 12], [4, 22], [-6, 16]]), { fill: bone, inkW: 1.2, cast: false }); f.flat(F(ell([0, 8], 3, 3, 0, 6)), '#1a1410'); f.part(F([[8, 12], [22, 22], [8, 18]]), { fill: bone, inkW: 1, cast: false }); }
    f.line([[300, 712], [306, 724]], 1.2, '#3a2a1a'); { const F = E.frame([307, 722], -0.6, 1); f.part(F([[-6, 6], [6, 6], [10, 34], [-10, 34]]), { fill: '#3a5a4a', shade: 0.3, inkW: 1.2, hatch: false }); f.part(F([[-4, 0], [4, 0], [4, 7], [-4, 7]]), { fill: '#8a6a4a', sharp: true, inkW: 1, cast: false }); }
    f.line([[332, 708], [340, 718]], 1.2, '#2b2119'); G.badge(f, [340, 718], 9, '#74777b', -0.7); }
  // the ladder: from the toe to the pinch, from the pinch to the fist, over the thigh, and coiled
  f.bone('ladder'); const cord = '#a08c62', run = [TOE, lerp(TOE, PI, 0.5), PI, add(lerp(PI, WN, 0.5), [2, 5]), add(WN, [4, 2])]; R.rope(f, run, 3.6, cord);
  const down = [add(WN, [4, 4]), [386, 716], [398, 736], [408, 758], [424, 780]]; R.rope(f, down, 3.6, cord, { cast: true }); R.rope(f, [[424, 780], [446, 789], [428, 794], [398, 789], [408, 781], [440, 782], [452, 788]], 3.6, cord, { cast: true });
  const kn = p => { f.part(ell(p, 4.6, 4.2, 0.4, 9), { fill: cord, inkW: 1.2, cast: false }); f.line([add(p, [-3, 1]), add(p, [2, -2])], 1.1, INK, { op: 0.7 }); };
  const feather = (p, a, c) => { const F = E.frame(p, a, 1); f.part(F([[0, 0], [5, 6], [6, 18], [2, 30, 1], [-4, 20], [-4, 8]]), { fill: c, shade: 0.4, inkW: 1.1, inkHeavy: 1.8, cast: false }); f.line(F([[0, 0], [1, 14], [2, 28]]), 1, '#cbbf9f', { op: 0.8 }); for (let i = 0; i < 4; i++) f.line(F([[0.6, 8 + i * 5], [4.6, 11 + i * 5]]), 0.8, INK, { op: 0.6 }); };
  const tiny = (p, a) => { const F = E.frame(p, a, 1); f.part(F([[-1.8, 0], [-3.6, -2], [-1, -4], [1, -3], [3.4, -3.4], [3, 0], [1.6, 2], [1.4, 13], [3.4, 16], [0.6, 18], [-0.6, 16.6], [-3, 17], [-2, 13]]), { fill: bone, shade: 0.3, inkW: 1, inkHeavy: 1.5, cast: false }); };
  const at = t => lerp(TOE, PI, t); tiny(at(0.3), -0.1); kn(at(0.3)); feather(at(0.68), 0.12, '#2e3440'); kn(at(0.68)); feather([395, 730], 0.5, '#6e6450'); kn([395, 730]); tiny([410, 762], -0.7); kn([410, 762]);
  for (const s of [-1, 1]) f.line([add(TOE, [-6, 6 * s - 2]), add(TOE, [1, s * 5]), add(TOE, [6, s * 2])], 3, cord);
  // the poppet, put down on its back, its pin through it
  H.seat({ at: [426, 444], to: [176, 770], turn: -76 }).put('poppet', 30);
  { const a = [196, 742], b = [170, 790], d = norm(sub(b, a)), n = [-d[1], d[0]], A = (x, y) => add(add(a, mul(d, x)), mul(n, y)); f.part([A(-4, 0), A(0, 2.6), A(34, 1.6), A(34, -1.6), A(0, -2.6)], { fill: '#c6c8c2', shadow: '#5e6266', maxShade: 1, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); f.line([A(1, 0), A(-4, 8), A(4, 16)], 1.4, '#9a2a1e'); }
  // far hand
  f.bone('hand_f'); X.pinch(f, WF, SKN({ fill: mix(skin, '#6a5a4e', 0.12), hatch: false }), null);
  // head, then the near shoulder under its shawl, then the forearm
  H.seat(head).put('head', 21); const NA = X.arm(SN, EN, WN, 18.5);
  X.drawArm(f, NA, ['upperarm_n', 'forearm_n'], SKN(), 'u'); f.bone('upperarm_n'); X.sleeve(f, NA, 0.6, RG(ragL), { hem: 'rag', k: 1.24, flare: 1.14, sag: [-1, 3] });
  H.seat(body).put('torso', 24, 25); H.seat(Object.assign({}, head, { turn: 0 })).put('plait', 26); H.seat(head).put('head', 27);
  X.drawArm(f, NA, ['upperarm_n', 'forearm_n'], SKN(), 'f'); f.bone('forearm_n'); for (const t of [0.4, 0.5, 0.6]) X.cordRound(f, NA.fo, t, 0.05);
  f.bone('hand_n'); B.fist(f, add(WN, [4, 0]), 0.05, 19, skin, { shadow: skinS, tex: 'mottle' + SEED }); f.line([add(WN, [-10, 6]), add(WN, [-4, 12])], 1.4, '#6a2a1a');
  return f;
}
module.exports = { heroes: [{ key: 'hexweaver', name: 'The Hexweaver, resting', w: 600, h: 820, build: rest }] };
