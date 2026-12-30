// The Elementalist and the three paths at rest: no flame in any hand; the course light is only the ember of it that lives in their things. Heads, trunks, gear and boots are the standing figures' own.
'use strict';
const E = require('../engine'), B = require('../body'), G = require('../gear'), T2 = require('../worlds/kit_touch2'), V2 = require('../worlds/kit_vessel2'), R = require('./kit_rest'), U = require('./kit_puppet'), { hand, held } = require('./kit_hands'), GRIP = require('./kit_soldier').grip, { split, side } = require('../dirAC'), HA = require('../worlds/hero_paths_A');
const { add, sub, mul, lerp, rot, mix, ell, norm, lp, plate, limb, Fig } = E, INK = R.INK;
const own = () => require('../dirAC').heroes.find(h => h.key === 'elementalist').build(), path = k => () => HA.heroes.find(h => h.key === 'elementalist_' + k).build();
const wool = '#7c705d', woolD = '#5f5546', leather = '#4b3322', skin = '#c4a184', skinL = '#d2ae8e', ink6 = ['#b8341f', '#8fb2c9', '#c9a43a', '#2f4f8f', '#7d9a3a', '#4b2a5c'], EMBER = '#ff8a3a';
const NEAR = [ink6[0], ink6[1], ink6[2], ink6[3], ink6[4]], FAR = [ink6[5], ink6[4], ink6[3], ink6[2], ink6[1]];
const base = seed => new Fig({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 742, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });
function joints(f, J) {
  f.joint('pelvis', J.P).joint('torso', J.W, 'pelvis').joint('head', J.neck, 'torso');
  for (const s of ['n', 'f']) { const c = s.toUpperCase(); f.joint('upperarm_' + s, J['S' + c], 'torso').joint('forearm_' + s, J['E' + c], 'upperarm_' + s).joint('hand_' + s, J['W' + c], 'forearm_' + s).joint('thigh_' + s, J['H' + c], 'pelvis').joint('shin_' + s, J['K' + c], 'thigh_' + s).joint('foot_' + s, J['A' + c], 'shin_' + s); }
}
const poly = (P, q) => 'M' + q.map(p => P(p).join(',')).join('L') + 'Z';
const shade = (f, i0, op) => { for (let i = i0; i < f.out.length; i++) { const l = [f.out[i]]; const id = f.id('sd'); f.defs.push(`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="#120c12" flood-opacity="${op}" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="d"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge></filter>`); f.out[i] = `<g filter="url(#${id})">${l[0]}</g>`; } };
// a small soft light, blurred within its own box
const glow = (f, c, r, col, op) => { const id = f.id('gl'); f.defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${op * 0.38}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`); f.raw(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="url(#${id})"/>`); };
// a wide woollen sleeve to a cuff short of the wrist, the forearm coming out of its dark mouth
function wideArm(f, sfx, S, El, W, col, ws, sk, o = {}) {
  const b = [`upperarm_${sfx}`, `forearm_${sfx}`], t = o.t || 0.74, C = lerp(El, W, t), d = norm(sub(W, El)), a = Math.atan2(d[1], d[0]), h = ws[4] / 2; f.bone(b[1]);
  f.part(ell(add(C, mul(d, 1)), h * 0.34, h * 1.02, a, 16), { fill: mix(col, '#0c080a', 0.72), shade: 0.2, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false });
  const fore = limb(lerp(El, W, t - 0.12), add(W, mul(d, 3)), (o.fw || 25), (o.fw || 25) * 0.8, { steps: 8 }); f.part(fore, { fill: sk, shade: 0.35, maxShade: 6, inkW: 1.3, inkHeavy: 2.4, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.3 }); R.clip(f, fore, () => { f.stroke([lerp(El, W, t - 0.1), lerp(El, W, t + 0.1)].map(q => add(q, rot([0, -h * 0.2], a))), h * 0.9, '#120a08', { op: 0.55 }); if (o.after) o.after(lp, El, W); });
  return () => { T2.setSleeve(f, S, El, C, ws, col, b, split, side, Object.assign({ full: 0.85, calm: true }, o.sl || {})); f.bone(b[1]); const n = [-d[1], d[0]], l = [-1, -0.5, 0, 0.5, 1].map(u => add(add(C, mul(n, u * h * 1.02)), mul(d, -2 + 4 * (1 - u * u) * 0.8 - 2))); f.line(l, 7.4, INK); f.line(l, 4.6, mix(col, '#fff', 0.1)); f.stitches(l.map(q => add(q, mul(d, -6))), '#cfc3a8', 0.8); };
}
// a course's mark on a hem, worked in worn thread, narrowing where the cloth turns away
const mark = (f, c, r, i, sq = 1, a = 0) => { const col = mix(i === 5 ? '#6e4a86' : i === 3 ? '#3f66ac' : ink6[i], '#4a3e32', 0.26), M = [[[[-0.5, 0.5], [0, -0.6], [0.5, 0.5]]], [[[0, -0.7], [0, 0.7]], [[-0.6, 0], [0.6, 0]]], [[[-0.3, -0.7], [0.2, -0.1], [-0.2, 0.1], [0.3, 0.7]]], [[[-0.6, -0.1], [-0.2, 0.2], [0.2, -0.2], [0.6, 0.1]]], [[[-0.5, -0.5], [0.5, 0.5]], [[-0.1, 0.4], [0.4, -0.1]]], [[[-0.4, 0], [0.4, 0]]]][i], Q = ([u, v]) => { const q = rot([u * r * sq, v * r], a); return add(c, q); }, ring = []; for (let k = 0; k <= 26; k++) { const g = (k / 26 * 0.84 + 0.1 * i) * Math.PI * 2; ring.push([Math.cos(g), Math.sin(g)]); } for (const l of [ring, ...M]) { const p = l.map(Q); f.line(p, 4.4, INK, { op: 0.75 }); f.line(p, 2.4, mix(col, '#120c0a', 0.3)); f.line(p, 1.9, col, { dash: '2.8 1.3' }); } };
const lidDown = (f, head, HC, a, H, k, col) => { const hf = E.frame(HC, a, H); f.bone('head'); R.lid(f, R.where(head), hf, [[0.055, -0.058], [0.11, -0.092], [0.172, -0.062], [0.112, -0.034]], k, col, 1.4); };

// ---- THE ELEMENTALIST: squatting on the heels close to the warmth, the robe sunk round, the satchel set down; the book shut on the thighs, both inked hands out to the fire
function elementalist() {
  const f = base(113), T = n => n + 113, P0 = [266, 486], body = { at: P0, to: [226, 722], turn: 15 }, H = R.from(f, own, body), BP = R.where(body), nk = BP([329, 280]), head = { at: [329, 280], to: nk, turn: 14 };
  const J = { P: [226, 722], W: BP([264.5, 449.7]), neck: nk, SN: BP([277, 293]), SF: BP([334, 319]), HN: [226, 728], KN: [346, 656], AN: [302, 751], HF: [236, 724], KF: [366, 660], AF: [340, 751] };
  J.EN = [354, 616]; J.WN = [420, 566]; J.EF = [402, 634]; J.WF = [452, 596];
  joints(f, J); f.joint('skirt', J.W, 'pelvis').joint('book', [330, 640], null).joint('satchel', [110, 788], null).joint('ring', BP([297, 470]), 'pelvis');
  R.onGround(f, [[62, 176], [150, 288], [286, 396]], 790, { reach: 34 });
  // the satchel, stood behind the hip on its own bottom, its strap slack over it
  f.bone('satchel'); { const S0 = { at: [210, 644], to: [122, 789], turn: -3 }, S1 = R.where(S0); H.seat(S0).put('satchel', 10, 12); for (const l of [[S1([176, 536]), [66, 690], [54, 728], [48, 762], [38, 784], [62, 789], [104, 788]], [S1([256, 536]), [158, 668], [140, 676], [124, 700], [112, 730], [96, 742], [78, 730], [70, 700], S1([180, 540])]]) { const q = R.spline(l, 5); f.line(q.map(v => add(v, [2, 4])), 8, '#120a07', { op: 0.35 }); f.line(q, 9, INK); f.line(q, 6.4, '#5a3e28'); f.line(q.map(v => add(v, [-1, -1.8])), 1.2, '#a07a50', { op: 0.6 }); } }
  { const i0 = f.out.length; U.stamp(H, 'foot_f', [2], [356, 752], J.AF, 0); shade(f, i0, 0.24); } U.stamp(H, 'foot_n', [3], [214, 754], [J.AN[0], 752], 0);
  const doneF = wideArm(f, 'f', J.SF, J.EF, J.WF, woolD, [40, 42, 38, 38, 36], mix(skin, '#3a2a30', 0.14)); doneF();
  // the robe: tight over the knees, hanging from them, sunk on the ground behind and at the sides; the dyed hem with its six marks lies as it fell
  f.bone('skirt'); const wl = V2.dye(wool), Ro = [BP([206, 430]), [178, 700], [160, 724], [154, 750], [146, 770], [118, 783], [104, 790], [150, 791], [196, 789], [240, 791], [276, 788], [296, 780], [330, 771], [366, 768], [396, 772], [408, 762], [404, 728], [398, 690], [388, 656], [372, 634], [346, 628], [318, 632], [302, 636], [290, 660], BP([322, 436])];
  const d = f.part(Ro, V2.wool(f, wl, { maxShade: 18, inkHeavy: 3.8 })), F = (p, w, q) => V2.fold(f, p, w, wl, q);
  R.clip(f, d, () => { V2.plane(f, [[262, 690], [310, 652], [350, 634], [372, 642], [356, 662], [314, 688], [272, 712]], wl, 0.32); V2.plane(f, [[180, 706], [206, 704], [212, 738], [190, 762], [166, 752]], wl, 0.3); f.flat([[250, 730], [310, 694], [360, 670], [400, 660], [412, 780], [250, 796]], wl.d, { op: 0.36 }); f.flat([[232, 700], [262, 690], [300, 664], [296, 684], [262, 716], [236, 724]], '#120c10', { op: 0.34 });
    F([[362, 650], [366, 700], [352, 772]], 12, { open: 1 }); F([[384, 660], [392, 706], [386, 770]], 10, { open: 1, op: 0.9 }); F([[334, 664], [326, 710], [302, 780]], 13, { open: 1 }); F([[300, 684], [282, 730], [264, 790]], 13, { open: 1 }); F([[262, 706], [240, 744], [220, 790]], 13, { open: 1 }); F([[218, 700], [204, 742], [176, 788]], 13, { open: 1 }); F([[190, 716], [172, 752], [134, 786]], 11, { open: 1, op: 0.9 }); F([[250, 672], [290, 656], [330, 640]], 7, { op: 0.6, grow: 0 }); 
    const top = [[100, 772], [150, 762], [196, 758], [240, 760], [280, 755], [320, 742], [360, 738], [404, 742], [414, 738]], bot = [[414, 800], [360, 790], [300, 800], [100, 802]]; f.flat([...top, ...bot], '#241a14', { op: 0.34 }); f.line(top, 2.6, INK, { op: 0.5 }); f.line(top, 1.3, '#7d6a4a', { op: 0.75, dash: '5 3.4' });
    for (const [x, y, r, i, sq, a] of [[158, 775, 8, 0, 0.9, 0.3], [212, 774, 9, 1, 0.8, 0], [256, 773, 9, 2, 0.8, -0.1], [312, 762, 10, 3, 0.9, -0.2], [358, 754, 9.5, 4, 0.8, 0], [394, 756, 8.5, 5, 0.5, 0.1]]) mark(f, [x, y], r, i, sq, a); });
  H.seat(body).put('torso', 5); f.bone('torso');
  { const b = [BP([188, 434]), BP([207, 442]), BP([244, 452]), BP([290, 453]), BP([326, 447]), BP([350, 438])]; R.clip(f, [BP([196, 380]), BP([199, 420]), BP([206, 460]), [180, 700], [200, 760], [300, 740], [309, 704], [303, 672], [300, 640], BP([300, 380])], () => R.rope(f, b, 9, '#8a7552', { cast: true })); { const q = [[306, 640], [310, 672], [309, 706], [303, 734]]; f.stroke(q.map(v => add(v, [-5, 2])), 9, '#1a1410', { op: 0.5 }); f.stroke(q, 5, INK, { op: 0.85 }); f.stroke(q.map(v => add(v, [5, 0])), 5, '#b8ac94', { op: 0.5 }); } R.clip(f, poly(BP, [[262, 436], [312, 436], [312, 474], [262, 474]]), () => H.seat(body).put('torso', 7, 11)); }
  // the ring of the six courses, slid down on its cord
  { const c = [252, 726]; f.bone('ring'); f.line([BP([297, 456]), [250, 700], c], 2.6, INK); f.line([BP([297, 456]), [250, 700], c], 1.4, '#a08c62'); R.clip(f, ell(add(c, [0, 14]), 19, 19, 0, 20), () => H.seat({ at: [297, 616], to: add(c, [0, 14]), turn: 0 }).put('ring', 7)); }
  // the book, shut, stood on the thighs against the belly
  U.soft(f, [[300, 654], [360, 636], [384, 640], [340, 664], [300, 676]], 0.5, 3); H.seat({ at: [396, 416], to: [322, 652], turn: -14 }).put('book', 16);
  H.seat(body).put('torso', 13); H.seat(head).put('head', 14); lidDown(f, head, [338, 232], 0.4, 94, 0.5, mix(skin, '#5a3a30', 0.4));
  const HL = { L: 74, flex: [[10, 16, 10], [8, 14, 10], [10, 16, 12], [14, 20, 14]], spread: 8 };
  f.bone('hand_f'); hand(f, J.WF, Object.assign({ side: 'L', dir: -58, back: 138, skin: mix(skin, '#3a2a30', 0.1), inks: FAR, thumb: { a: 52, t: 22, b1: 8, b2: 8 } }, HL));
  const doneN = wideArm(f, 'n', J.SN, J.EN, J.WN, wool, [48, 50, 44, 42, 40], skin); doneN(); H.seat(body).put('torso', 22);
  f.bone('hand_n'); hand(f, J.WN, Object.assign({ side: 'R', dir: -52, back: 26, pitch: 4, skin, inks: NEAR, thumb: { a: 50, t: 24, b1: 8, b2: 8 } }, HL));
  return f;
}
// ---- THE CATALYST: down on the ground with the soles together, forearms along the knees, bent over the hands: one spark of the course walks from finger to finger
const written = (far, LU, LF) => ({ pu, pv, h }) => { const K = [ink6[0], '#5f88a8', '#b08a24', ink6[3], '#6a862c', '#5a3470'];   // the wards wound up the arm, as on the standing man
  if (!far) T2.inkBand(LF.f, pu, 0.42, h[1] * 0.98, 0.1, K[5], { slant: 0.22 }); const f = LF.f; T2.inkBand(f, pu, far ? 0.6 : 0.66, h[1] * 0.86, 0.085, K[2], { slant: 0.2 }); T2.inkMark(f, pu, 0.58, h[1], 0.1, 5, 4, K[4], LU);
  T2.inkBand(f, pv, 0.16, h[3], 0.1, K[4], { slant: -0.16 }); T2.inkMark(f, pv, 0.36, h[3], -0.1, 6, far ? 0 : 3, far ? K[0] : K[3], LF.l); T2.inkBand(f, pv, 0.46, h[3] * 0.84, 0.1, far ? K[0] : K[3], { slant: -0.16 }); T2.inkBand(f, pv, 0.68, h[3] * 0.62, 0.1, mix(EMBER, '#4a1c10', 0.45), { slant: -0.16, lit: mix(EMBER, '#7a3018', 0.4), op: 0.75 }); };
function catalyst() {
  const f = base(722), T = n => n + 722, st = path('catalyst'), P0 = [266, 486], body = { at: P0, to: [212, 742], turn: 25 }, H = R.from(f, st, body), BP = R.where(body), nk = BP([300.8, 261.7]), head = { at: [300.8, 261.7], to: nk, turn: 38 };
  const ST = { HN: [247, 486], KN: [221, 630], AN: [214, 754], HF: [294, 486], KF: [354, 622], AF: [356, 752] };
  const J = { P: [212, 742], W: BP([267, 450]), neck: nk, SN: BP([257.4, 292]), SF: add(BP([320, 298]), [-6, 2]), HN: [222, 744], KN: [340, 694], AN: [398, 754], HF: [232, 740], KF: [380, 700], AF: [430, 750] };
  J.EN = [324, 646]; J.WN = [406, 662]; J.EF = [402, 632]; J.WF = [470, 660];
  joints(f, J); f.joint('spark', [452, 622], 'hand_n');
  R.onGround(f, [[164, 290], [372, 492]], 790, { reach: 60 });
  const leg = (s, t, o, a) => { const c = s.toUpperCase(); U.limbTo(f, H, 'shin_' + s, [o.s], ST['K' + c], ST['A' + c], J['K' + c], J['A' + c]); U.stamp(H, 'foot_' + s, [o.f], ST['A' + c], J['A' + c], a); U.limbTo(f, H, 'thigh_' + s, t, ST['H' + c], ST['K' + c], J['H' + c], J['K' + c], { k: o.k || 1 }); };
  { const i0 = f.out.length; T2.bareArm(f, J.SF, J.EF, J.WF, [38, 34, 26, 31, 17], mix(skinL, '#3a2438', 0.14), ['upperarm_f', 'forearm_f'], split, side, { swell: true, after: written(true, 100, { f, l: 80 }) }); void i0; }
  { const i0 = f.out.length; leg('f', [6], { s: 5, f: 2 }, -14); shade(f, i0, 0.2); }
  f.bone('pelvis'); f.part([[176, 716], [208, 704], [250, 712], [272, 742], [264, 774], [240, 789], [198, 791], [174, 782], [164, 752]], { fill: '#6e6250', tex: T('weave'), texOp: 0.4, cast: false, shade: 0.3 });
  H.seat(body).put('torso', 11); f.bone('torso'); R.clip(f, poly(BP, [[190, 400], [345, 400], [345, 490], [325, 490], [300, 480], [190, 480]]), () => H.seat(body).put('torso', 12));
  leg('n', [9], { s: 8, f: 3, k: 0.72 }, 0);
  // seat and thigh are one: the line between them is a crease that runs out; the purple sash goes round over the root of the thigh, the copper disc on its cord
  f.bone('pelvis'); f.flat([[196, 722], [226, 712], [246, 730], [238, 762], [212, 774], [190, 752]], '#6e6250', { op: 0.92 }); f.flat([[196, 722], [226, 712], [246, 730], [238, 762], [212, 774], [190, 752]], `url(#weave${f.o.seed})`, { op: 0.4 }); T2.fold(f, [[190, 742], [214, 752], [248, 744]], 6, '#6e6250'); T2.fold(f, [[186, 760], [212, 768], [240, 762]], 5, '#6e6250');
  { const sh = [[170, 688], [190, 708], [218, 716], [248, 706], [276, 690], [296, 682]]; U.soft(f, sh.map(q => add(q, [2, 12])).concat(sh.slice().reverse()), 0.45, 3); U.band(f, sh, [17, 20, 21, 18, 11, 3], '#4a3870', { folds: [0.26, 0, -0.26] }); f.line([[232, 720], [246, 734], [254, 744]], 2.6, INK); f.line([[232, 720], [246, 734], [254, 744]], 1.3, '#a08c62'); R.clip(f, ell([256, 752], 19, 19, 0, 20), () => H.seat({ at: [327, 532], to: [256, 752], turn: 0 }).put('ring', 12)); }
  // the tails of the girdle and the ring, on the ground by the hip
  { const a = BP([214, 456]); U.band(f, [a, [180, 716], [172, 750], [150, 776], [126, 786]], [7, 9, 10, 9, 8], '#8e1f17'); }
  H.seat(head).put('head', 13); lidDown(f, head, [312.3, 226.1], 0.04, 94, 0.42, mix(skinL, '#8a4a30', 0.45));
  const HL = { L: 74 };
  f.bone('hand_f'); hand(f, J.WF, { side: 'L', L: 72, dir: 40, back: 120, skin: mix(skinL, '#3a2438', 0.12), inks: FAR, flex: [[26, 34, 20], [30, 38, 22], [36, 42, 24], [44, 46, 26]], thumb: { a: 42, t: 30, b1: 10, b2: 14 } });
  T2.bareArm(f, J.SN, J.EN, J.WN, [44, 40, 30, 35, 18], skinL, ['upperarm_n', 'forearm_n'], split, side, { swell: true, after: written(false, 104, { f, l: 84 }) });
  H.seat(body).put('torso', 18);
  f.bone('hand_n'); const hn = hand(f, J.WN, { side: 'R', L: 74, dir: -6, back: -62, pitch: 4, skin: skinL, inks: NEAR, flex: [[36, 40, 22], [22, 30, 18], [30, 36, 20], [40, 42, 24]], spread: 5, thumb: { a: 40, t: 46, b1: 12, b2: 12 } });
  f.bone('spark'); { const c = add(lerp(hn.tips[1], hn.tips[0], 0.35), [2, -9]); glow(f, c, 22, EMBER, 0.6); f.flat([add(c, [0, -7]), add(c, [2.4, -1]), add(c, [2, 4]), add(c, [-1.6, 4.6]), add(c, [-2.6, 0])], '#ffb35a'); f.flat(ell(add(c, [0, 1]), 1.5, 2.4, 0, 8), '#fff2cc'); for (const [x, y] of [[-10, -9], [8, -15], [13, 2]]) f.line([add(c, [x, y]), add(c, [x + 1.5, y - 3])], 1.3, '#ff9a4a', { op: 0.8 }); }
  return f;
}

// ---- THE PRISMATIC: still on their feet, all the weight on the staff, both hands high on it; one boot rests on the other and the star cloak hangs to the ground. The light in the rings burns low
function prismatic() {
  const f = base(725), st = path('prismatic'), P0 = [266, 486], body = { at: P0, to: [250, 494], turn: 7 }, H = R.from(f, st, body), BP = R.where(body), nk = BP([329, 280]), head = { at: [329, 280], to: nk, turn: 17 };
  const J = { P: [250, 494], W: BP([264.5, 449.7]), neck: nk, SN: BP([277, 293]), SF: BP([334, 319]), HN: BP([247, 487]), KN: [246, 628], AN: [322, 727], HF: BP([294, 484]), KF: [288, 630], AF: [262, 752] };
  const X = 452, hn = [X, 354], hf = [X, 304]; J.EN = [354, 384]; J.WN = [415, 362]; J.EF = [376, 392]; const gF = Object.assign({ side: 'L', L: 74, bar: 0.05 }, GRIP('L', -56, -90, { back: 180 })), gN = Object.assign({ side: 'R', L: 74, bar: 0.05 }, GRIP('R', -24, -90, { back: 24 })), wr = (c, g) => hand(f, c, Object.assign({ dry: true }, g)).wrist;
  J.WF = wr(hf, gF); J.WN = wr(hn, gN);
  joints(f, J); f.joint('back', BP([223, 309.5]), 'torso').joint('staff', [X, 789], null).joint('skirt', J.W, 'pelvis');
  R.onGround(f, [[164, 268], [240, 322], [328, 352], [X - 7, X + 7]], 790, { reach: 60 });
  const wF = wideArm(f, 'f', J.SF, J.EF, J.WF, woolD, [38, 38, 34, 32, 30], mix(skin, '#3a2a30', 0.1), { t: 0.6, fw: 25 }); wF();
  { const i0 = f.out.length; U.stamp(H, 'foot_f', [1], [356, 752], J.AF, 0); shade(f, i0, 0.24); }
  U.stamp(H, 'foot_n', [2], [214, 754], J.AN, 50);   // on its toe, beyond the other boot
  H.seat(body).put('torso', 3).put('skirt', 4).put('torso', 5, 6);
  // the staff, planted; the rings' heart is down to an ember
  U.stamp(H, 'staff', [10], [324.5, 786.2], [X, 789], -10.93); { const c = R.where({ at: [324.5, 786.2], to: [X, 789], turn: -10.93 })([455.4, 108.7]); f.flat(ell(c, 15, 15, 0, 20), '#1a1216', { op: 0.42 }); glow(f, c, 15, EMBER, 0.55); f.flat(ell(c, 3, 3, 0, 10), '#ffc27a'); }
  H.seat(head).put('head', 7, 8); { const hf0 = E.frame([338, 232], 0.14, 94); f.bone('head'); R.lid(f, R.where(head), hf0, [[0.055, -0.058], [0.11, -0.092], [0.176, -0.062], [0.112, -0.034]], 0.62, mix(skin, '#5a3a30', 0.4), 1.4); }
  const HD = { L: 74, bar: 0.05 };
  hand(f, hf, Object.assign({ side: 'L' }, GRIP('L', -56, -90, { back: 180 }), { skin: mix(skin, '#3a2a30', 0.1), inks: FAR, thing: () => { f.bone('staff'); const q = [[X, 270], [X, 336]]; f.line(q, 12, INK, { straight: true }); f.line(q, 9, '#3a2c22', { straight: true }); f.line(q.map(v => add(v, [-2.4, 0])), 1.6, '#7a624a', { straight: true, op: 0.6 }); f.bone('hand_f'); } }, HD));
  const wN = wideArm(f, 'n', J.SN, J.EN, J.WN, wool, [46, 46, 40, 38, 34], skin, { t: 0.62, fw: 25 }); wN();
  H.seat(body).put('torso', 13); H.seat(head).put('head', 14);
  f.bone('hand_n'); hand(f, hn, Object.assign({ side: 'R' }, GRIP('R', -24, -90, { back: 24 }), { skin, inks: NEAR }, HD));
  return f;
}

// ---- THE ACCUMULATOR: down on the ground with the back against the brass vessel, which stands in its frame; the right palm lies flat on the warm metal, the left hand is on the cock of the hose
// the left sleeve lies over the lap but behind the breast: each of its two pieces is cut along the front of the body
function farSleeve(f, J) { const i0 = f.out.length, id = f.id('fs'); f.defs.push(`<clipPath id="${id}"><path d="M276,520L281,580L288,640L298,696L340,760L480,760L480,520Z"/></clipPath>`); T2.setSleeve(f, J.SF, J.EF, lerp(J.EF, J.WF, 0.92), [40, 42, 36, 34, 27], '#4a3f33', ['upperarm_f', 'forearm_f'], split, side, { full: 0.4 }); for (let i = i0; i < f.out.length; i++) f.out[i] = `<g clip-path="url(#${id})">${f.out[i]}</g>`; }
function accumulator() {
  const f = base(720), T = n => n + 720, st = path('accumulator'), P0 = [266, 486], body = { at: P0, to: [266, 740], turn: -37 }, H = R.from(f, st, body), BP = R.where(body), nk = BP([378.5, 323.9]), head = { at: [378.5, 323.9], to: nk, turn: -14 };
  const ST = { HN: [247, 487], KN: [228, 630], AN: [214, 754], HF: [294, 485], KF: [326, 628], AF: [356, 752] };
  const J = { P: [266, 740], W: BP([267, 449.5]), neck: nk, SN: add(BP([324, 309]), [10, 6]), SF: BP([360, 360]), HN: [268, 744], KN: [374, 668], AN: [402, 752], HF: [278, 740], KF: [408, 684], AF: [482, 746] };
  J.EN = [178, 660]; J.WN = [152, 594]; J.EF = [326, 652]; J.WF = [380, 676];
  joints(f, J); f.joint('back', [150, 788], null).joint('hose', nk, 'torso').joint('ring', [250, 740], 'pelvis');
  R.onGround(f, [[78, 214], [200, 300], [312, 384], [384, 452], [462, 512]], 790, { reach: 56 });
  // the vessel in its frame, stood on its shelf's feet; it leans a hair away from the back that leans on it
  const S = B.spine(add(add(P0, rot(sub([312, 280], P0), 0.28)), [-4, 14]), add(add(P0, rot(sub([256, 362], P0), 0.28)), [-30, -6]), P0, 94), vf = E.frame(S.at(-1.12, 0.42), Math.PI / 2 + 0.3, 1.12), tk = { at: vf([[134, 0]])[0], to: [146, 789], turn: -21 }, V = q => R.where(tk)(vf([q])[0]);
  R.clip(f, 'M0,0H600V791H124V772H100V791H0Z', () => U.stamp(H, 'back', [0], tk.at, tk.to, tk.turn));
  // the brush on its cord has come to rest on the floor, its hair bent against it
  { const a = [110, 768], b = [117, 779]; f.line([a, b], 7, INK, { straight: true }); f.line([a, b], 4.2, '#c87a3a', { straight: true }); f.part([[112, 776, 1], [122, 774, 1], [131, 782], [143, 787], [146, 790, 1], [124, 790], [114, 785]], { fill: '#3a3430', shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: false }); for (const q of [[[118, 778], [126, 784], [138, 788]], [[116, 781], [124, 787], [131, 789]]]) f.line(q, 0.9, '#8a7e70', { op: 0.8 }); }
  // the shade of the body on the brass
  U.soft(f, [[196, 548], [226, 560], [222, 660], [214, 730], [188, 730], [184, 640]], 0.5, 5);
  // far arm along the raised thigh; far leg
  const leg = (s, t, sh, o, a) => { const c = s.toUpperCase(); U.limbTo(f, H, 'shin_' + s, [sh], ST['K' + c], ST['A' + c], J['K' + c], J['A' + c]); U.stamp(H, 'foot_' + s, [o], ST['A' + c], J['A' + c], a); U.limbTo(f, H, 'thigh_' + s, t, ST['H' + c], ST['K' + c], J['H' + c], J['K' + c]); };
  { const i0 = f.out.length; leg('f', [4, 6], 5, 2, -34); shade(f, i0, 0.2); }
  // the coat's skirt, sat on and spread; the dark petticoat under it
  f.bone('pelvis'); const coat = '#6e5138', under = '#3b312c';
  { const P = [[204, 726], [230, 706], [280, 712], [300, 750], [306, 778], [330, 790], [280, 791], [230, 790], [196, 791], [170, 788], [186, 768]], d = f.part(P, { fill: under, tex: T('weave'), texOp: 0.4, shade: 0.35, maxShade: 14 }); R.clip(f, d, () => { for (const l of [[[212, 740], [206, 768], [190, 790]], [[250, 740], [252, 770], [240, 791]], [[284, 750], [290, 776], [300, 791]]]) T2.fold(f, l, 8, under); }); }
  leg('n', [7, 9], 8, 3, 0);
  H.seat(body); f.bone('torso'); R.clip(f, poly(BP, [[150, 250], [450, 250], [450, 440], [340, 452], [330, 470], [190, 470], [170, 440]]), () => H.seat(body).put('torso', 10));
  // the coat over the lap: drawn up on the near thigh, falling at its side; the scorched apron hangs over both knees
  { const c = V2.dye(coat), P = [BP([206, 446]), BP([262, 456]), BP([318, 450]), [306, 694], [340, 672], [366, 654], [384, 660], [388, 682], [374, 708], [352, 730], [340, 758], [318, 766], [296, 760], [274, 776], [246, 768], [222, 774], [206, 752]], d = f.part(P, V2.wool(f, c, { maxShade: 16, inkHeavy: 3.6, tex: T('mottle') }));
    f.bone('pelvis'); R.clip(f, d, () => { V2.plane(f, [[256, 726], [306, 696], [356, 660], [378, 664], [360, 686], [306, 722], [262, 744]], c, 0.3); f.flat([[220, 748], [290, 736], [350, 700], [392, 676], [392, 790], [210, 790]], c.dd, { op: 0.28 }); V2.fold(f, [[360, 668], [360, 700], [340, 752]], 11, c, { open: 1 }); V2.fold(f, [[326, 690], [328, 722], [312, 762]], 12, c, { open: 1 }); V2.fold(f, [[290, 714], [290, 742], [276, 772]], 12, c, { open: 1 }); V2.fold(f, [[252, 728], [252, 750], [244, 770]], 10, c, { open: 1 }); f.flat([[214, 758], [270, 762], [330, 750], [366, 716], [380, 720], [330, 780], [214, 784]], '#2a1c16', { op: 0.3 }); });
    const ap = '#3a332f', Q = [BP([330, 446]), BP([356, 436]), [330, 662], [366, 642], [390, 646], [414, 660], [424, 682], [420, 716], [408, 738], [388, 742], [372, 728], [364, 700], [350, 684], [318, 702]], e = f.part(Q, { fill: ap, tex: T('mottle'), texOp: 0.5, shade: 0.36, maxShade: 12, k: 0.8 }); R.clip(f, e, () => { f.flat([[334, 672], [370, 650], [402, 658], [392, 672], [350, 684]], '#8a7a6a', { op: 0.3 }); for (const l of [[[388, 656], [398, 690], [396, 740]], [[372, 662], [382, 694], [380, 734]], [[408, 664], [414, 694], [410, 734]]]) T2.fold(f, l, 6, ap); T2.patch(f, [398, 700], 0.15, 20, 20, '#5a4632', { tex: 'mottle', thread: '#c08040' }); }); }
  farSleeve(f, J);
  // belt, pouches at the back of the hip, the ring on its cord
  { const b = [BP([198, 452]), BP([240, 462]), BP([290, 462]), BP([336, 450])]; f.bone('pelvis'); R.clip(f, poly(R.where({ at: [205, 470], to: [222, 716], turn: -10 }), [[178, 448], [236, 448], [236, 500], [178, 500]]), () => H.seat({ at: [205, 470], to: [222, 716], turn: -10 }).put('pelvis', 12)); f.line(b, 13, INK); f.line(b, 10, '#3a2618'); f.line(b.map(q => add(q, [-2, -3])), 1.3, '#8a6442', { op: 0.6 }); }
  { const c = [262, 744]; f.bone('ring'); f.line([BP([288, 462]), [258, 720], c], 2.4, INK); f.line([BP([288, 462]), [258, 720], c], 1.3, '#a08c62'); R.clip(f, ell(add(c, [0, 6]), 18, 18, 0, 20), () => H.seat({ at: [300, 540], to: add(c, [0, 6]), turn: 0 }).put('ring', 12)); }
  // the shut book, on the ground under the knee
  f.bone('root'); { U.soft(f, [[312, 786], [390, 784], [396, 792], [310, 793]], 0.55, 2.4); const r = '#5a231c'; f.part([[318, 769, 1], [386, 766, 1], [389, 786, 1], [320, 789, 1]], { fill: '#cfc2a0', shade: 0.4, inkW: 1.3 }); for (let i = 0; i < 4; i++) f.line([[324, 773 + i * 4], [384, 770.5 + i * 4]], 0.8, '#7a6a4a', { op: 0.7, straight: true }); for (const y of [0, 20]) f.part([[312, 766 + y], [350, 764.6 + y], [388, 763 + y], [390, 767 + y], [388, 769.4 + y], [350, 771 + y], [313, 772.4 + y], [310, 769 + y]], { fill: r, shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false }); f.part([[312, 766], [318, 768], [318, 788], [313, 791], [307, 786], [306, 772]], { fill: mix(r, '#120c0c', 0.2), shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false }); for (const x of [352]) f.line([[x, 764], [x + 1, 789]], 3, '#3a1812', { straight: true }); }
  // head; the shoulder flap and its strap
  H.seat(head).put('head', 13); lidDown(f, head, [401.4, 267.8], 0.62, 94, 0.5, mix(skin, '#8a4a30', 0.4));
  // the hose: from the vessel's cock over the shoulder and down the breast into the left hand, wound with wire; the brass nozzle with its little tap
  { f.bone('hose'); const HO = { side: 'L', L: 74, dir: 66, back: 168, skin: mix(skin, '#3a2a30', 0.1), inks: FAR, bar: 0.07, anchor: 'wrist' }, g = hand(f, J.WF, Object.assign({ dry: true }, HO)), ga = g.axis * Math.PI / 180, ax = [Math.cos(ga), Math.sin(ga)], sg = ax[0] > 0 ? 1 : -1, on = k => add(g.bar, mul(ax, k * sg)), top = V([-160, 0]);
    const h = R.spline([top, add(top, [40, -20]), [236, 470], [262, 540], [280, 600], [298, 660], [330, 706], [362, 716], on(-16), on(6)], 8); f.line(h.map(q => add(q, [3, 5])), 9, '#120a07', { op: 0.35 }); f.line(h, 11, INK); f.line(h, 8, '#5a3e2a'); f.line(h.map(q => add(q, [-1.6, -1.8])), 1.6, '#a07a52', { op: 0.6 }); for (let i = 4; i < h.length - 2; i += 3) { const d = norm(sub(h[i + 1], h[i])), n = [-d[1], d[0]]; f.line([add(h[i], mul(n, 4.4)), add(add(h[i], mul(n, -4.4)), mul(d, 2.5))], 1.6, '#d08a3a', { straight: true, op: 0.85 }); }
    f.bone('hand_f'); hand(f, J.WF, Object.assign({ thing: () => { const F = E.frame(g.bar, Math.atan2(ax[1] * sg, ax[0] * sg), 1); f.part(F([[-20, -6, 1], [14, -6, 1], [26, -4.4, 1], [44, -3.4, 1], [44, 3.4, 1], [26, 4.4, 1], [14, 6, 1], [-20, 6, 1]]), { fill: '#a8873e', shade: 0.4, inkW: 1.4, inkHeavy: 2.2, hatch: false }); f.part(F([[17, -11, 1], [23, -11, 1], [23, 6, 1], [17, 6, 1]]), { fill: '#c8a45a', shade: 0.35, inkW: 1.2, cast: false, hatch: false }); f.part(F([[11, -16], [29, -16], [29, -10.5], [11, -10.5]]), { fill: '#8a6a2a', shade: 0.35, inkW: 1.2, cast: false, hatch: false }); f.line(F([[-16, -3.4], [40, -1.8]]), 1.3, '#fff2c8', { op: 0.8, straight: true }); } }, HO)); }
  // near arm: the palm laid flat on the brass, its bracer still on
  f.bone('hand_n'); hand(f, J.WN, { side: 'R', L: 74, dir: -112, back: 8, skin, inks: NEAR, flex: [[4, 6, 4], [3, 6, 4], [4, 7, 4], [6, 8, 5]], spread: 10, thumb: { a: 56, t: 8, b1: 6, b2: 4 }, on: [4, 5, 0.6] });
  T2.setSleeve(f, J.SN, J.EN, lerp(J.EN, J.WN, 0.94), [48, 50, 40, 36, 28], '#6a5a48', ['upperarm_n', 'forearm_n'], split, side, { full: 0.5 });
  { const a = J.EN, b = J.WN; f.bone('forearm_n'); f.part(plate(a, b, 0.42, 0.98, 36, 31), { fill: '#7a4a24', shade: 0.4, tex: T('mottle'), texOp: 0.4 }); for (let i = 0; i < 7; i++) f.line([lp(a, b, 0.5 + i * 0.055, -16), lp(a, b, 0.52 + i * 0.055, 0), lp(a, b, 0.5 + i * 0.055, 16)], 1.8, i % 2 ? '#c87a34' : '#e0a050', { op: 0.9 }); for (const t of [0.44, 0.94]) { const l = [lp(a, b, t, -18), lp(a, b, t + 0.03, 0), lp(a, b, t, 18)]; f.line(l, 7, INK); f.line(l, 4.6, '#b8943e'); f.line(l.map(q => add(q, [-1, -1])), 1.1, '#fff0c0', { op: 0.7 }); } }
  H.seat(body).put('torso', 19);
  // the two last fingers lie over the end of the hose
  f.bone('hand_n'); R.clip(f, ell([146, 526], 13, 12, 0.3, 16), () => hand(f, J.WN, { side: 'R', L: 74, dir: -112, back: 8, skin, inks: NEAR, flex: [[4, 6, 4], [3, 6, 4], [4, 7, 4], [6, 8, 5]], spread: 10, thumb: { a: 56, t: 8, b1: 6, b2: 4 }, seam: false }));
  return f;
}
module.exports = { heroes: [
  { key: 'elementalist', name: 'The Elementalist, resting', w: 600, h: 820, build: elementalist, standing: own },
  { key: 'elementalist__accumulator', name: 'The Accumulator, resting', w: 600, h: 820, build: accumulator, standing: path('accumulator') },
  { key: 'elementalist__catalyst', name: 'The Catalyst, resting', w: 600, h: 820, build: catalyst, standing: path('catalyst') },
  { key: 'elementalist__prismatic', name: 'The Prismatic, resting', w: 600, h: 820, build: prismatic, standing: path('prismatic') },
] };
