// World XI, the Ephemeris Clerk, redrawn (2026-12-23). "It worked out where every star would be for the next hundred years. It is
// still right." A thin old computer, round in the back from forty years over a board, his writing desk slung on his chest. The
// tables he was reading from have run out of the desk: one strip of paper folded and folded, every leaf ruled and full of figures,
// caught by the last wind and frozen standing over him like a wing. He has lifted the quill to check a sum. The ink has frozen on it.
// Bones as before: the man; desk (torso) > fan, inkhorn; quill (hand_n); board and skirt (pelvis); cap (head).
'use strict';
const Q = require('./kit_spire2');
const { E, INK, T, SK, Z, make, relief, head, hand, fist, dense, clipDraw, edges, lock, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;

function ephemerisClerk() {
  const K = make(1124, 820, [300, 790], 1, 1), { f, solid, cyl, plate, rivets, snow, hoar, ice, burn, tube, shoe } = K, GY = 790;
  const GN = ['#878da0', '#4c5164', '#2f3342', '#1d202c', '#0f1118'], SL = ['#e9f1f4', '#b9cbd6', '#889fb0', '#566b80', '#33445a'], HS = ['#dcd8c8', '#aaa596', '#77736a', '#49474a', '#292a32'], PP = ['#fffdf4', '#ece5d0', '#cfc6ae', '#978f7e', '#575350'], dk = (t, k) => t.map(c => mix(c, '#0d1018', k));
  const Pv = [256, 486], SN = [286, 338], EN = [306, 448], WN = [398, 372], SF = [326, 330], EF = [372, 428], WF = [462, 420], HN = [250, 490], KN = [286, 624], AN = [254, 748], HF_ = [274, 488], KF = [322, 616], AF = [312, 748], HC = [372, 262], H = 102, HF = frame(HC, 0.5, H);
  Q.humanJoints(f, { P: Pv, T: [258, 456], N: [318, 300], SN, EN, WN, SF, EF, WF, HN, KN, AN, HF: HF_, KF, AF });
  f.joint('desk', [330, 420], 'torso').joint('fan', [500, 372], 'desk').joint('quill', WN, 'hand_n').joint('inkhorn', [440, 440], 'desk').joint('board', [226, 498], 'pelvis').joint('skirt', [256, 470], 'pelvis').joint('cap', HF([[-0.1, -0.3]])[0], 'head');

  // ================= the tables, standing in the air: one strip, leaf after leaf
  f.bone('fan');
  { // the spine of the strip: a rising curve; at each fold the two edges of the paper
    const lo = [[506, 378], [560, 352], [532, 318], [604, 296], [574, 252], [646, 232], [606, 182], [668, 160], [612, 112], [656, 90], [586, 56]], up = [[480, 330], [534, 296], [494, 266], [562, 234], [518, 196], [584, 164], [532, 122], [588, 92], [530, 58], [566, 34], [500, 14]];
    for (let i = lo.length - 2; i >= 0; i--) { const q = [lo[i], lo[i + 1], up[i + 1], up[i]], lit = i % 2 === 0, bow = v => { const [a, b, c, d] = q, m1 = add(lerp(a, b, 0.5), [lit ? 3 : -2, 5]), m2 = add(lerp(d, c, 0.5), [lit ? 3 : -2, 5]); return v; };
      const o = [[...q[0], 1], add(lerp(q[0], q[1], 0.5), [0, 5]), [...q[1], 1], [...q[2], 1], add(lerp(q[2], q[3], 0.5), [0, 5]), [...q[3], 1]], d = f.part(o, { fill: lit ? PP[1] : PP[3], shadow: lit ? PP[2] : PP[4], light: lit ? PP[0] : PP[2], shade: 0.3, maxShade: 9, inkW: 1.1, inkHeavy: 1.8, hatch: false, cast: false, gritOp: 0.2, k: 0.9 }), P2 = (u, v) => add(lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v), [0, 5 * Math.sin(Math.PI * u)]);
      clipDraw(f, d, () => { const c = lit ? '#5d6a78' : '#23272f', op = lit ? 0.75 : 0.65; for (let r = 0; r < 9; r++) f.line([P2(0.05, 0.08 + r * 0.104), P2(0.5, 0.08 + r * 0.104), P2(0.95, 0.08 + r * 0.104)], r === 8 ? 1.4 : 0.6, r === 8 ? '#8a3a34' : c, { op }); for (const u of [0.24, 0.5, 0.76]) f.line([P2(u, 0.04), P2(u, 0.96)], 0.6, c, { op });
        let s = ''; for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) if (f.r() < 0.9) { const p = P2(0.08 + k * 0.235 + j * 0.055, 0.12 + r * 0.104), e = P2(0.1 + k * 0.235 + j * 0.055, 0.17 + r * 0.104); s += `M${p[0].toFixed(1)},${p[1].toFixed(1)}L${(e[0] + (f.r() - 0.5) * 2).toFixed(1)},${e[1].toFixed(1)}`; } f.raw(`<path d="${s}" stroke="${lit ? '#23262e' : '#101218'}" stroke-width="1.25" fill="none" opacity="0.85"/>`);
        if (i === 3) f.line(ell(P2(0.4, 0.45), 11, 6, -0.3, 10), 1.4, '#8a3a34'); if (i === 6) f.stroke([P2(0.1, 0.62), P2(0.9, 0.66)], 1.6, '#8a3a34'); });
      if (lit) { f.stroke([q[0], q[3]], 2, '#ffffff', { op: 0.9 }); hoar([q[3], lerp(q[3], q[2], 0.5), q[2]], 8, [0.1, 1]); } }
    for (let i = 1; i < lo.length; i += 2) ice([add(lo[i], [-12, 2]), add(lo[i], [2, 0])], 2, 12, 38); }

  // ================= far leg, far arm
  tube([HF_, KF, AF], [26, 23, 17, 17, 11], dk(HS, 0.4), ['thigh_f', 'shin_f'], { folds: 0.6 }); shoe(AF, GY, 62, 13, 6, dk(T.leather, 0.4), 'foot_f');
  tube([SF, EF, WF], [25, 23, 21, 18, 14], dk(GN, 0.35), ['upperarm_f', 'forearm_f']);

  // ================= near leg: hose wrinkled at the knee, buckled shoe
  tube([HN, KN, AN], [28, 25, 18, 19, 12], HS, ['thigh_n', 'shin_n'], { folds: 0.8, after: () => { for (let i = 0; i < 5; i++) f.line([[238 + i * 5, 700], [240 + i * 5, 736]], 0.9, INK, { op: 0.35 }); } }); f.bone('shin_n'); solid([[264, 640], [306, 632], [308, 646], [264, 656]], [{ p: [[264, 648], [308, 639]], r: [8, 8], h: 1 }], SL, { iw: 1.1, ih: 2.2 }); hoar([[296, 660], [290, 700], [268, 742]], 8, [-0.5, 0.7]);
  { const G = shoe(AN, GY, 66, 14, 8, T.leather, 'foot_n'); plate(G([[16, 6], [34, 14], [30, 27], [12, 19]]), T.brass, { max: 3, iw: 1.1, ih: 2 }); hoar(G([[10, 2], [40, 20], [56, 28]]), 6, [0, 1]); }

  // ================= the gown: back like a bow, skirts hanging straight from it
  f.bone('skirt');
  { const o = [[212, 462], [262, 456], [304, 470], [312, 530], [322, 590], [336, 640, 1], [312, 632], [296, 650, 1], [274, 636], [252, 656, 1], [230, 640], [204, 660, 1], [184, 640], [178, 646, 1], [190, 580], [200, 520]]; solid(o, [{ p: [[258, 460], [256, 660]], r: [50, 76], h: 0.9 }, ...[0, 1, 2, 3].flatMap(i => { const a = 222 + i * 22, b = 194 + i * 36; return [{ p: [[a, 480], [(a + b) / 2, 570], [b, 650]], r: [5, 9, 13], h: 1, add: true }, { p: [[a + 11, 480], [(a + b) / 2 + 14, 570], [b + 18, 650]], r: [4, 7, 10], h: 1, add: true, k: -1 }]; })], GN, { weave: 0.16, open: p => p[1] < 474, after: () => { f.stroke([[178, 632], [230, 630], [280, 626], [336, 628]], 3, GN[1], { op: 0.7 }); } }); ice([[180, 644], [206, 656], [252, 654], [296, 648], [334, 638]], 11, 10, 40); hoar([[308, 500], [316, 570], [330, 630]], 10, [-0.5, 0.7]); }
  f.bone('board'); { f.line([[232, 474], [222, 500]], 4, INK); f.line([[232, 474], [222, 500]], 2, T.leather[1]); plate([[192, 500], [252, 504], [250, 590], [188, 586]], T.oak, { max: 6, grain: [0.05, 1], after: () => { f.line(Z([[199, 508], [245, 511], [243, 582], [195, 579], [199, 508]]), 2, T.oak[4]); f.line([[198, 526], [244, 529]], 2, T.oak[4]); for (let i = 0; i < 6; i++) { const x = 203 + i * 7.4; f.line([[x, 510], [x - 1.5, 580]], 1.1, '#cdbf9c'); for (const y of [517, 540 + (i * 13) % 20, 551 + (i * 7) % 18, 571]) f.part(ell([x - (y - 510) * 0.02, y], 3.7, 3, 0, 8), { fill: i === 3 ? '#8fb3c4' : '#b0855a', shadow: '#352317', light: '#f2dcb4', shade: 0.42, inkW: 0.8, inkHeavy: 1.4, hatch: false, cast: false }); } } }); ice([[192, 587], [248, 590]], 3, 8, 26); }   // his counting board
  f.bone('torso');
  { const o = [[212, 476], [194, 430], [190, 378], [206, 332], [238, 302], [280, 288], [322, 292], [342, 312], [348, 346], [336, 384], [318, 420], [308, 476], [260, 486]]; solid(o, [{ p: [[296, 330], [252, 380], [258, 470]], r: [48, 62, 48], h: 0.9 }, { c: [236, 350], rx: 50, ry: 64, h: 22, add: true, a: 0.5 }, ...[[[262, 318], [226, 372], [232, 450]], [[300, 330], [276, 392], [274, 466]]].map((p, i) => ({ p, r: [5, 9, 7], h: 0.9, add: true, k: -1 })), { p: [[282, 322], [250, 380], [254, 456]], r: [5, 9, 7], h: 0.8, add: true }], GN, { weave: 0.16, open: p => p[1] > 474, after: () => { f.stroke([[332, 312], [318, 360], [306, 420], [300, 480]], 2.6, INK, { op: 0.9 }); for (let i = 0; i < 4; i++) rivets([315 - i * 3.6, 366 + i * 26], [315, 366], 1, 2.6, T.brass); } });
    // linen at the neck; the desk's strap over the hump
    solid([[300, 286], [336, 284], [352, 304], [340, 322], [312, 312]], [{ p: [[304, 298], [346, 308]], r: [12, 11], h: 1 }], SL, { iw: 1.1, ih: 2.4 }); hoar([[200, 420], [198, 364], [226, 316], [276, 290]], 14, [0.4, 1]); ice([[192, 400], [198, 440]], 2, 8, 24); }

  // ================= the desk
  f.bone('desk');
  { f.line([[268, 290], [288, 350], [338, 414]], 15, INK); f.line([[268, 290], [288, 350], [338, 414]], 10, T.leather[2]); f.line([[270, 290], [291, 349], [341, 412]], 1.6, T.leather[0], { dash: '5 4' });
    plate([[334, 426], [492, 376], [494, 400], [338, 452]], T.oak, { max: 6, grain: [0.95, -0.3] }); plate([[338, 452], [494, 400], [492, 424], [346, 472]], T.oak, { max: 8, grain: [0.95, -0.3], fill: T.oak[3] }); f.line([[352, 458], [482, 416]], 1.6, T.oak[4]); f.part(ell([420, 436], 5, 5, 0, 9), { fill: T.brass[1], shadow: T.brass[4], light: T.brass[0], shade: 0.4, inkW: 1.1, inkHeavy: 2, hatch: false, cast: false });
    plate([[334, 426], [492, 376], [520, 388], [362, 440]].map((p, i) => add(p, [0, i > 1 ? -28 : 0])), T.leather, { max: 5, fill: '#5f3a34' });   // the slope, leather, seen along it
    const sh = [[366, 412], [470, 379], [488, 366], [384, 398]]; f.part(sh.map(p => add(p, [0, -2])).map(p => [...p, 1]), { fill: PP[1], shadow: PP[2], light: PP[0], shade: 0.2, inkW: 1, inkHeavy: 1.6, hatch: false, cast: false }); for (let i = 0; i < 4; i++) f.line([[374 + i * 4.4, 406 - i * 3.4], [462 + i * 4.4, 378 - i * 3.2]], 0.9, '#3a4250', { dash: '4 2.4', op: 0.85 });
    for (const [x, y] of [[340, 440], [488, 392]]) plate([[x - 7, y - 10], [x + 7, y - 14], [x + 8, y + 8], [x - 6, y + 12]], T.brass, { max: 3, iw: 1, ih: 2 }); burn([484, 390], 2.9, 100, 4, 2); ice([[350, 472], [420, 448], [490, 424]], 8, 12, 44); snow([[486, 362], [504, 356], [520, 358]], 5); }
  f.bone('inkhorn'); { f.line([[440, 432], [446, 452]], 2.4, INK); const o = [[434, 450], [460, 446], [462, 464], [454, 486], [440, 504], [424, 514, 1], [430, 496], [436, 474]]; solid(o, [{ p: [[448, 446], [446, 474], [428, 510]], r: [14, 11, 3], h: 1 }], ['#efe2c4', '#bfa67a', '#86704e', '#4c3d2c', '#271f18'], { iw: 1.2, ih: 2.6 }); f.flat(ell([447, 448], 13, 4, -0.12, 12), '#0c0c14'); Q.icicle(f, [458, 450], 40, 7, { col: '#20222e' }); }

  // ================= the far hand on the board's edge, the tables under its thumb
  f.bone('hand_f'); hand(f, [458, 418], -0.62, 48, SK, { relief: {}, curls: [0.35, 0.4, 0.4, 0.5], cdir: 1, spread: 0.12, thumb: [-0.5, 0.2] });

  // ================= the head
  f.bone('head');
  solid([[302, 286], [330, 270], [352, 294], [336, 318], [308, 312]], [{ p: [[312, 304], [344, 280]], r: [19, 18], h: 1 }], [SK.h, SK.l, SK.b, SK.s, SK.d], { open: () => true });
  head(f, HF, SK, { relief: { step: 1.7 }, eye: 'narrow', white: '#cfd6d2', iris: '#56707c', gaunt: 1, brow: 0.9, browCol: '#dfe2df', age: 1.6, nose: [0.03, 0.02], wide: -0.7, open: 0, over: () => { burn(HF([[0.02, 0.3]])[0], -1.9, 44, 2.6, 2); } });
  // spectacles: frosted blind
  { const c = HF([[0.27, -0.06]])[0], g = ell(c, 14, 15, 0.5, 18); f.flat(g, '#e9f2f5', { op: 0.62 }); for (let i = 0; i < 14; i++) { const a = i * 0.45, p = add(c, [Math.cos(a) * 13, Math.sin(a) * 14]); f.stroke([p, lerp(p, c, 0.4), lerp(p, c, 0.65)], 1.5, '#ffffff', { op: 0.9 }); } f.line([...g, g[0]], 3.6, INK); f.line([...g, g[0]], 1.7, T.brass[1]); f.line([add(c, rot([-14, -2], 0.5)), HF([[-0.14, -0.08]])[0]], 3, INK); f.line([add(c, rot([-14, -2], 0.5)), HF([[-0.14, -0.08]])[0]], 1.3, T.brass[1]); const g2 = ell(HF([[0.43, -0.04]])[0], 5, 12, 0.5, 12); f.line([...g2, g2[0]], 2.4, T.brass[2]); }
  for (let i = 0; i < 22; i++) lock(f, HF([[-0.42 + f.r() * 0.26, -0.12 + f.r() * 0.34]])[0], norm(rot([-0.75, 0.65], 0.35)), 24 + f.r() * 16, 7, (f.r() - 0.5) * 8, ['#e9ecec', '#b9bfc4', '#878e98'][i % 3], 1.4);
  ice(HF([[0.46, 0.13], [0.4, 0.5]]), 2, 9, 24); hoar(HF([[0.3, 0.5], [0.4, 0.44]]), 6, [0, 1]);
  f.bone('cap');
  { for (const [x, l, a] of [[-0.3, 66, -2.5], [-0.24, 78, -2.25], [-0.18, 60, -2.0]]) { const b = HF([[x, -0.36]])[0], d = rot([1, 0], a + 0.5), n = [-d[1], d[0]]; f.part([add(b, mul(n, 1.6)), add(add(b, mul(d, l * 0.4)), mul(n, 6)), add(add(b, mul(d, l * 0.8)), mul(n, 6.4)), [...add(b, mul(d, l)), 1], add(add(b, mul(d, l * 0.7)), mul(n, -4)), add(b, mul(n, -1.6))], { fill: '#d9dcd8', shadow: '#7d8692', light: '#ffffff', shade: 0.4, maxShade: 4, inkW: 1.1, inkHeavy: 2, hatch: false, cast: false }); f.line([b, add(b, mul(d, l * 0.95))], 1, '#5a6270'); for (let i = 0; i < 5; i++) f.line([add(b, mul(d, l * (0.4 + i * 0.1))), add(add(b, mul(d, l * (0.48 + i * 0.1))), mul(n, 6))], 0.8, '#5a6270', { op: 0.7 }); }
    const o = HF([[-0.48, -0.1], [-0.52, -0.36], [-0.34, -0.6], [-0.02, -0.66], [0.24, -0.56], [0.38, -0.34], [0.36, -0.22], [0.14, -0.3], [-0.16, -0.26]]); solid(o, [{ c: HF([[-0.08, -0.36]])[0], rx: 46, ry: 32, h: 26, a: 0.5 }, { p: HF([[-0.46, -0.16], [-0.1, -0.31], [0.36, -0.28]]), r: [7, 8, 7], h: 1.2, add: true }], GN, { weave: 0.18 }); snow(HF([[-0.44, -0.5], [-0.24, -0.64], [0.04, -0.67], [0.22, -0.58]]), 7); }

  // ================= near arm: the hanging sleeve, the shirt gartered above the elbow
  tube([SN, EN, WN], [33, 32, 26, 20, 15], GN, ['upperarm_n', 'forearm_n'], { open: p => E.len(sub(p, SN)) < 34 && p[0] > 262 && p[1] < 350 });
  f.bone('forearm_n'); solid([[352, 386], [382, 362], [402, 384], [370, 412]], [{ p: [[362, 398], [392, 374]], r: [18, 16], h: 1 }], SL, { iw: 1.2, ih: 2.5, after: () => { f.stroke([[352, 392], [366, 406]], 4, '#16161e', { op: 0.8 }); f.flat(ell([384, 384], 5, 7, 0.7, 8), '#16161e', { op: 0.75 }); } }); ice([[296, 472], [330, 462], [360, 430]], 5, 12, 40); f.bone('upperarm_n'); hoar([[264, 370], [270, 330], [288, 308]], 10, [0.3, 1]);
  f.bone('quill');
  { const a = [408, 388], b = [470, 246], d = norm(sub(b, a)), n = [-d[1], d[0]], L = E.len(sub(b, a)), q = (u, v) => add(lerp(a, b, u), mul(n, v)); f.part([q(0.34, 2), q(0.48, 9), q(0.76, 12), [...q(1, 3), 1], q(0.8, -6), q(0.5, -8), q(0.36, -2)], { fill: '#e4e6e0', shadow: '#828b96', light: '#ffffff', shade: 0.42, maxShade: 6, inkW: 1.2, inkHeavy: 2.4, hatch: false, cast: false }); for (let i = 0; i < 10; i++) { const u = 0.42 + i * 0.055; f.line([q(u, 0), q(u + 0.06, i % 2 ? 9 : -6)], 0.8, '#5a6270', { op: 0.75 }); } f.line([q(-0.06, 0), q(0.96, 1)], 3, INK); f.line([q(-0.06, 0), q(0.96, 1)], 1.5, '#d8ceb0'); f.part([q(0.0, 2.6), [...q(-0.12, 0), 1], q(0.0, -2.6)], { fill: '#2a2630', shade: 0.2, inkW: 1, inkHeavy: 1.4, hatch: false, cast: false }); Q.icicle(f, add(q(-0.11, 0), [0, -2]), 22, 5, { col: '#20222e' }); }
  f.bone('hand_n'); fist(f, WN, [414, 356], -0.35, 33, SK, { over: (d, G) => { for (const u of [-0.3, 0.1]) f.flat(ell(G([[u, -0.1]])[0], 3, 2.2, 0, 7), '#1a1a24', { op: 0.8 }); } }); burn([402, 372], 2.6, 70, 3.4, 2);
  f.bone('root'); f.flat([[180, 791], [280, 785], [400, 787], [420, 792], [300, 798], [200, 797]], '#141a26', { op: 0.42 });
  return f;
}
module.exports = { heroes: [{ key: 'ephemeris_clerk', name: 'Ephemeris Clerk', tier: 'human', w: 760, h: 820, flip: true, build: ephemerisClerk }] };
