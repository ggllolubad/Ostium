// BROTHER LUCAN, THE ARMARIUS, scriptorium (redrawn 2026-12-23 to art/process/GRADING.md; old one: worlds/keepers.js lucan).
// Long, thin and folded over his desk like a heron: one foot up on the desk's rail, the knee tenting his habit, the weight on
// the back leg, the hunch high between the shoulders. The near hand writes, its heel on the slope; the far one lies on the leaf
// and keeps it down with the gilt knife. Riveted spectacles, a grey tonsure, a quill behind the ear, linen oversleeves tied at
// the elbow, ink to the second joint of the writing fingers. At his belt a penner and ink horn, knife, pumice, wax tablets.
// A hint only, never stated: he was a scribe at the Stilled Spire. A pocket watch hangs from the cupboard's ring, its lid open,
// stopped at one minute to twelve, a breath of frost on the glass.
// Sides: facing screen-right, breast turned to us; near arm his right. Back to front: desk, book, scapular's back, far arm,
// feet, habit, scapular, belt gear, far hand, near arm and pen, neck, head. Bones, parents and canvas are the old rig's.
'use strict';
const Q = require('./kit_brethren');
const { K, E, B, INK, P, T, T2, KK, V2, cloth, face, neck, locks, digit, plate, cord, keysOn, shoe, legs, split, side, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, Fig, smooth, norm, limb } = E;
const [W, H_] = K.TIERS.human;
const inkC = '#17161c';
const slope = x => 402 - (x - 396) * 0.372, up = [-7, -35];     // the desk's near edge; the way its slope goes back from us
const pg = (u, v, lift = 9) => { const x = 408 + u * 144; return add([x, slope(x) - lift], mul(up, 0.12 + v * 0.8)); };   // a point of the open Codex: u along it, v away from us

function quill(f, a, b, w, o = {}) {   // a goose quill from nib a to its end b, the vane stripped at the hand's end
  const d = norm(sub(b, a)), n = [-d[1], d[0]], L = E.len(sub(b, a)), c = t => add(lerp(a, b, t), mul(n, -Math.sin(t * Math.PI) * L * 0.05)), t0 = o.from ?? 0.42;
  const vane = [], vb = []; for (let i = 0; i <= 14; i++) { const t = t0 + (1 - t0) * i / 14, k = Math.sin(Math.PI * Math.min(1, (0.08 + 0.86 * i / 14))) * w; vane.push(add(c(t), mul(n, k * 0.62))); vb.push(add(c(t), mul(n, -k))); }
  const tip = add(b, mul(d, w * 0.6)), pts = [...vane, tip, ...vb.reverse()]; f.part(pts, { fill: '#d6cdb8', shadow: '#8e8470', light: '#f4eedc', shade: 0.4, maxShade: 3, inkW: 1.1, inkHeavy: 1.8, cast: false, hatch: false });
  for (let i = 1; i < 12; i++) { const t = t0 + (1 - t0) * i / 12, k = Math.sin(Math.PI * (0.08 + 0.86 * i / 12)) * w; f.line([c(t), add(add(c(t), mul(n, -k * 0.9)), mul(d, w * 0.55))], 0.8, '#7e745f', { op: i % 4 === 1 ? 0.95 : 0.5 }); f.line([c(t), add(add(c(t), mul(n, k * 0.52)), mul(d, w * 0.5))], 0.8, '#7e745f', { op: 0.5 }); }
  f.line([a, c(0.3), c(0.6), c(1)], 3.2, INK); f.line([a, c(0.3), c(0.6), c(1)], 1.7, '#cbb98e'); f.line([a, c(0.07)], 2.2, inkC);
}
function desk(f) {
  f.bone('desk');
  const oak = '#5a4029', dk = '#35241a', lt = '#8e6a42', wood = (o = {}) => Object.assign({ fill: oak, tex: T(f, 'wood'), texOp: 0.5, shade: 0.34, maxShade: 9, grime: false }, o);
  // far legs, then near: turned at the collar, square in the foot, joined by the rail his foot is on
  for (const x of [440, 544]) f.part([[x - 6, 480, 1], [x + 6, 478, 1], [x + 6, 768, 1], [x - 6, 768, 1]], wood({ fill: mix(oak, '#0c0808', 0.55) }));
  for (const x of [424, 532]) {
    const pts = [[x - 10, 476, 1], [x + 10, 472, 1], [x + 10, 520, 1], [x + 6, 526], [x + 9, 536], [x + 7, 560], [x + 5.5, 610], [x + 6.5, 640], [x + 10, 652, 1], [x + 10, 716, 1], [x + 6, 722], [x + 8, 732], [x + 10, 740, 1], [x + 10, 776, 1], [x - 10, 776, 1], [x - 10, 740, 1], [x - 8, 732], [x - 6, 722], [x - 10, 716, 1], [x - 10, 652, 1], [x - 6.5, 640], [x - 5.5, 610], [x - 7, 560], [x - 9, 536], [x - 6, 526], [x - 10, 520, 1]], d = f.part(pts, wood());
    clipDraw(f, d, () => { f.flat([[x + 2, 470], [x + 12, 470], [x + 12, 780], [x + 2, 780]].map(q => [...q, 1]), lt, { op: 0.3 }); f.flat([[x - 12, 470], [x - 4, 470], [x - 4, 780], [x - 12, 780]].map(q => [...q, 1]), dk, { op: 0.45 }); for (const y of [526, 536, 640, 722, 732]) f.line([[x - 11, y], [x, y + 2], [x + 11, y]], 1.3, INK, { op: 0.75 }); });
    f.part([[x - 22, 790, 1], [x - 20, 781], [x - 12, 774], [x + 12, 774], [x + 20, 781], [x + 22, 790, 1]], wood({ fill: mix(oak, dk, 0.4) }));
  }
  const rl = f.part([[414, 680, 1], [542, 676, 1], [542, 692, 1], [414, 697, 1]], wood({ fill: mix(oak, dk, 0.2) })); clipDraw(f, rl, () => { f.flat([[412, 679], [460, 680], [500, 677], [545, 675], [545, 680], [500, 683], [450, 687], [412, 684]], lt, { op: 0.6 }); });   // worn to a dip by his shoe
  // the book cupboard under the slope: a frame, a sunk door, strap hinges, a ring
  const cb = [[406, 420, 1], [550, 366, 1], [550, 472, 1], [406, 490, 1]]; f.part(cb, wood()); const U = (u, v) => lerp(lerp([406, 420], [550, 366], u), lerp([406, 490], [550, 472], u), v);
  const dr = f.part([U(0.1, 0.17), U(0.9, 0.17), U(0.9, 0.88), U(0.1, 0.86)].map(q => [...q, 1]), wood({ fill: mix(oak, dk, 0.35), cast: false })); clipDraw(f, dr, () => { f.flat([U(0.1, 0.15), U(0.92, 0.15), U(0.92, 0.26), U(0.1, 0.28)], '#120c08', { op: 0.55 }); f.line([U(0.37, 0.1), U(0.37, 0.9)], 1.3, INK, { op: 0.7, straight: true }); f.line([U(0.64, 0.1), U(0.64, 0.9)], 1.3, INK, { op: 0.7, straight: true }); });
  f.line([U(0.02, 0.05), U(0.98, 0.05)], 1.3, lt, { op: 0.6, straight: true }); f.line([U(0.1, 0.885), U(0.9, 0.9)], 1.3, lt, { op: 0.6, straight: true });
  for (const v of [0.34, 0.7]) { f.part([U(0.94, v - 0.05), U(0.7, v - 0.04), U(0.6, v), U(0.7, v + 0.04), U(0.94, v + 0.05)], { fill: '#403e40', light: '#8c8880', shade: 0.4, inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false }); for (const u of [0.72, 0.86]) f.rivet(U(u, v), 1.6, '#8a8680'); }
  // the watch on its chain: a drum of brass, the lid hanging open beside it
  const ring0 = U(0.24, 0.5); f.part(ell(ring0, 5, 4.4, 0, 9), { fill: '#403e40', shade: 0.4, inkW: 1.2, cast: false }); f.line([add(ring0, [-5, 1]), add(ring0, [-6, 9]), add(ring0, [0, 14]), add(ring0, [6, 9]), add(ring0, [5, 1])], 4.2, INK); f.line([add(ring0, [-5, 1]), add(ring0, [-6, 9]), add(ring0, [0, 14]), add(ring0, [6, 9]), add(ring0, [5, 1])], 2, '#77736c');
  const wc = add(ring0, [1, 44]), br = '#94763c', brL = '#dcbc74', brD = '#4a3616';
  for (let i = 0; i < 6; i++) { const q = add(ring0, [0.4, 15 + i * 2.8]); f.line([add(q, [-1.2, -1]), add(q, [1.2, 1])], 2.6, INK); f.line([add(q, [-1, -0.8]), add(q, [1, 0.8])], 1.3, i % 2 ? br : brL); }
  f.part([add(wc, [-12, -4]), add(wc, [-25, -9]), add(wc, [-30, 0]), add(wc, [-25, 10]), add(wc, [-12, 6])], { fill: br, light: brL, shadow: brD, shade: 0.4, inkW: 1.3, inkHeavy: 2.2, castOp: 0.4, hatch: false }); f.stroke([add(wc, [-25, -5]), add(wc, [-20, 0]), add(wc, [-25, 6])], 3, brD, { op: 0.6 });   // the lid, on its hinge, seen from inside and nearly edge on
  f.part([add(wc, [-3, -16]), add(wc, [3, -16]), add(wc, [3.4, -11]), add(wc, [-3.4, -11])], { fill: br, light: brL, shade: 0.35, inkW: 1.1, cast: false, hatch: false });
  f.part(ell(wc, 13.4, 13.4, 0, 20), { fill: br, light: brL, shadow: brD, shade: 0.35, maxShade: 5, inkW: 1.4, inkHeavy: 2.8, castOp: 0.45, hatch: false }); f.flat(ell(wc, 10.4, 10.4, 0, 18), '#d9ceb2');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; f.line([add(wc, rot([9.6, 0], a)), add(wc, rot([i % 3 ? 8.4 : 7.2, 0], a))], i % 3 ? 0.8 : 1.4, '#2a2018'); }
  f.line([wc, add(wc, [0.1, -5.6])], 2, '#1a1410'); f.line([wc, add(wc, [-0.9, -8.6])], 1.2, '#1a1410'); f.flat([add(wc, [-10, 2]), add(wc, [-6, 6]), add(wc, [-2, 5]), add(wc, [1, 9]), add(wc, [-3, 11]), add(wc, [-9, 7])], '#dfeaf0', { op: 0.75 }); for (const l of [[[-8, 4], [-4, 2], [-3, -1]], [[-5, 7], [0, 5], [3, 6]], [[-7, 5], [-8, 0]]]) f.line(l.map(q => add(wc, q)), 0.8, '#eef6fa', { op: 0.85 });   // frost feathering up inside the glass
  // the slope: its near edge a thick board, its top just seen, a ledge at the low end
  const a = [390, slope(390)], b = [560, slope(560)];
  f.part([a, b, add(b, up), add(a, up)].map(q => [...q, 1]), wood({ fill: mix(oak, lt, 0.2), shade: 0.12 })); f.part([a, b, add(b, [2, 14]), add(a, [2, 15])].map(q => [...q, 1]), wood({ fill: mix(oak, dk, 0.12) })); f.line([add(a, [4, 3]), add(b, [-3, 3])], 1.3, lt, { op: 0.65 }); for (const [x, y] of [[462, 9], [470, 6], [522, 8]]) f.flat(ell([x, slope(x) + y - 1], 3, 1.6, -0.4, 6), inkC, { op: 0.7 });
  f.part([add(a, [-7, -30]), add(a, [5, -33]), add(a, [10, 14]), add(a, [-2, 19])].map(q => [...q, 1]), wood({ fill: mix(oak, dk, 0.12) })); f.line([add(a, [-4, -28]), add(a, [1, 16])], 1.2, lt, { op: 0.6 });
  // an iron arm at the high end with his candle; the ink horn in its hole beside it
  f.line([[556, 342], [570, 338], [574, 322]], 5, INK); f.line([[556, 342], [570, 338], [574, 322]], 2.8, '#4a484a'); f.part([[561, 320], [587, 320], [584, 326], [564, 326]], { fill: '#454345', light: '#94908a', shade: 0.4, inkW: 1.3, inkHeavy: 2, cast: false });
  const cn = f.part([[567, 321], [567.4, 296], [570, 292], [575, 294], [580, 291], [581, 298], [581, 321], [583, 330], [579, 326]], { fill: '#d8caa2', shadow: '#94825a', light: '#f6ecce', shade: 0.36, maxShade: 4, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false }); f.stroke([[570, 296], [571, 306], [569.6, 314]], 2.6, '#f6ecce', { op: 0.8 });
  KK.glow(f, [530, 296], 68, 58, '#ffb060', 0.26); KK.glow(f, [574, 281], 25, 30, '#ff9a3a', 0.5); f.line([[574, 294], [574.6, 287]], 1.5, '#1a120c'); f.flat([[575, 289], [578.4, 283], [576.6, 275], [574.6, 267, 1], [571.6, 277], [571, 284]], '#f0902e'); f.flat([[574.8, 288], [576.6, 283], [574.8, 275], [572.6, 283]], '#ffe9b0');
  f.part([[532, 330], [552, 322], [552, 308], [548, 300], [536, 302], [530, 312]], { fill: '#3e3228', light: '#8a7258', shade: 0.42, maxShade: 6, inkW: 1.4, inkHeavy: 2.4 }); f.part([[530, 304], [541, 298], [553, 301], [543, 308]], { fill: '#241c18', light: '#6a5a48', shade: 0.2, inkW: 1.3, cast: false, hatch: false });
  quill(f, [541, 304], [556, 256], 8, { from: 0.2 });
  // the Codex, open on the slope
  const bd = [pg(-0.03, -0.12, 3), pg(1.03, -0.12, 3), pg(1.03, 1.12, 3), pg(-0.03, 1.12, 3)]; f.part(bd.map(q => [...q, 1]), { fill: '#3c2018', shade: 0.3, inkW: 1.4, inkHeavy: 2.6 });
  for (const [u0, u1, sg] of [[0.0, 0.485, 1], [0.515, 1.0, -1]]) {
    const near = [], far = []; for (let i = 0; i <= 8; i++) { const t = i / 8, u = u0 + (u1 - u0) * t, h = 9 + 6 * Math.sin(Math.PI * Math.pow(sg > 0 ? t : 1 - t, 1.8)) - (sg > 0 ? t : 1 - t) * 1; near.push(pg(u, 0, h)); far.push(pg(u, 1, h)); }
    const foot = [pg(u1, 0, 3), pg(u0, 0, 3)]; f.part([...near, ...foot].map(q => [...q.slice(0, 2), 0]), { fill: '#c2b288', shadow: '#7e6c48', shade: 0.3, inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false, k: 0.5 }); for (let i = 1; i < 4; i++) f.line(near.map((q, j) => lerp(q, lerp(foot[1], foot[0], j / 8), i / 4)), 0.8, '#7e6c48', { op: 0.75 });
    const pf = f.part([...near, ...far.slice().reverse()], { fill: '#e4d8b8', shadow: '#a8966e', light: '#fbf3da', shade: 0.14, maxShade: 3, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false, k: 0.5 });
    clipDraw(f, pf, () => { const L = (v, a0, a1) => near.map((q, i) => [i / 8, lerp(q, far[i], v)]).filter(([t]) => t >= a0 && t <= a1).map(z => z[1]); f.flat([lerp(near[sg > 0 ? 8 : 0], far[sg > 0 ? 8 : 0], 0), near[sg > 0 ? 6 : 2], far[sg > 0 ? 6 : 2], far[sg > 0 ? 8 : 0]], '#8a7850', { op: 0.45 });
      for (let r = 0; r < 7; r++) { const v = 0.12 + r * 0.12, end = sg > 0 && r === 1 ? 0.7 : 0.9; if (sg > 0 && r === 0) continue; f.line(L(v, 0.12, end), 1.15, r === 6 ? '#8a2a1c' : '#2c241e', { op: 0.8, dash: ['4 1.5 7 1.5', '3 1.2 5 1.6 8 1.4', '6 1.8 2 1.2'][r % 3] }); }
      if (sg < 0) { f.flat([lerp(near[1], far[1], 0.5), lerp(near[3], far[3], 0.5), lerp(near[3], far[3], 0.88), lerp(near[1], far[1], 0.88)], '#28406a', { op: 0.9 }); f.line([lerp(near[1], far[1], 0.52), lerp(near[2], far[2], 0.86), lerp(near[3], far[3], 0.52)], 1.7, '#d8b258'); } });
  }
  f.stroke([pg(0.5, 0, 8), add(pg(0.47, 0, 0), [-4, 12]), add(pg(0.45, 0, 0), [-3, 40]), add(pg(0.45, 0, 0), [-9, 62])], 4.4, '#8a2a1c'); f.stroke([add(pg(0.47, 0, 0), [-3, 8]), add(pg(0.45, 0, 0), [-2, 40])], 1.2, '#d0604c', { op: 0.7 });   // a ribbon over the edge
}
function build(kind = 'yard') {
  const room = kind === 'room', f = new Fig(K.base(room ? 1617 : 1616, Object.assign({ grimeY: null }, Q.LIGHT[kind])));
  const H = 98, hA = 0.62, HC = [378, 252], N = [336, 288];
  const SN = [294, 314], EN = [318, 420], WN = [412, 371], SF = [360, 300], EF = [410, 396], WF = [482, 352];
  const WB = [282, 446], AF = [412, 650], AN = [236, 760], KF = [394, 556];
  const hab = V2.dye('#75736a'), habD = V2.dye('#605e56'), scp = V2.dye('#35312f', { d: '#1c191b', l: '#827a6e', dd: '#0f0c0d' }), lin = V2.dye('#bdb196', { d: '#7e745c', l: '#e8dfc6', dd: '#4c4334' });
  const s = { tone: 'pale', lid: 0.72, gaunt: 0.7, age: 0.72, brow: 0.004, chin: 0.018, nose: { l: 0.026, d: 0.018, h: 0.01 }, mouth: 'press', browCol: '#7c786e', browLift: 0.6, iris: '#5a5a50', look: [0.4, 1.4] };
  const skin = Q.SK.pale.skin, sk = Q.SK.pale;
  f.joint('pelvis', [276, 464]).joint('torso', WB, 'pelvis').joint('head', N, 'torso').joint('skirt', WB, 'pelvis').joint('robe_back', [286, 292], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('quill', WN, 'hand_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('knife', [506, 336], 'hand_f');
  f.joint('thigh_f', [306, 472], 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', [262, 472], 'pelvis').joint('shin_n', [248, 612], 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('belt_gear', [262, 452], 'pelvis').joint('desk', [474, 790], null);

  desk(f);
  // ================= the scapular's back panel, falling clear behind him from the hunch
  f.bone('robe_back');
  cloth(f, [[300, 278], [272, 286], [250, 308], [238, 344], [234, 400], [226, 480], [216, 580], [206, 680], [202, 744, 1], [216, 750], [232, 744], [246, 748, 1], [252, 660], [262, 520], [276, 400], [296, 310]], scp, { look: { maxShade: 9 } }, h => { h.F([[270, 300], [250, 380], [240, 520], [222, 748]], 12, { open: 1 }); h.lit([[258, 310], [268, 306], [252, 370], [246, 440], [240, 440], [244, 360]], 0.24); h.hem([[204, 736], [216, 741], [232, 735], [244, 739]], 0.9); });
  // ================= the far arm to the elbow, behind the breast
  f.bone('upperarm_f');
  cloth(f, [[350, 288], [376, 296], [394, 324], [410, 362], [424, 392], [414, 408], [394, 408], [376, 384], [358, 340]], habD, {}, h => { h.F([[368, 306], [384, 350], [404, 396]], 11, { op: 0.8 }); h.dark([[346, 284], [366, 296], [388, 370], [396, 410], [350, 400]], 0.4); });
  // ================= the back leg under him, and its shoe; the other foot up on the rail
  legs(f, [['_n', [262, 472], [248, 612], AN]]);
  split(f, () => shoe(f, AN, 46, '#3a2c20', {}), [['shin_n', side(AN, [-0.3, -0.95], 14)], ['foot_n', side(AN, [0.3, 0.95], 14)]]);
  f.bone('thigh_f'); f.part(limb([306, 472], KF, 40, 36, { steps: 6 }), { fill: '#4a4038' });
  f.bone('shin_f'); { const hs = f.part([[384, 590], [410, 588], [418, 620], [424, 654], [400, 660], [392, 630]], { fill: '#544a40', shade: 0.4, tex: T(f, 'weave'), texOp: 0.4, inkHeavy: 3 }); clipDraw(f, hs, () => { f.stroke([[394, 640], [408, 634], [422, 638]], 2.4, '#201814', { op: 0.8 }); f.stroke([[394, 650], [410, 645], [424, 648]], 2.4, '#201814', { op: 0.8 }); f.flat([[380, 586], [420, 586], [420, 622], [388, 630]], '#120c0c', { op: 0.55 }); }); }
  f.bone('foot_f'); shoe(f, [410, 648], 44, '#33261c', { gy: 681 });
  // ================= the habit: long and narrow, the hunch high, breast sunk; the skirt straight down the back leg, tented over the raised knee
  split(f, () => cloth(f, [[340, 270], [312, 268], [284, 278], [262, 300], [252, 336], [250, 384], [254, 424], [252, 450], [244, 500], [236, 570], [228, 650], [220, 720], [214, 756], [216, 766, 1], [232, 770], [250, 765], [268, 772], [288, 764], [306, 754], [326, 744], [344, 726], [362, 704], [380, 676], [398, 648], [410, 622], [420, 596], [420, 566], [412, 538], [396, 516], [374, 494], [356, 474], [348, 452], [350, 424], [366, 392], [380, 352], [384, 318], [374, 292], [358, 276]], hab, { look: { inkHeavy: 3.8, maxShade: 22 } }, h => {
    KK.glow(f, [306, 350], 40, 50, '#fff0d8', 0.2);
    h.F([[322, 284], [336, 330], [340, 380]], 11, { op: 0.7 }); h.F([[276, 330], [268, 380], [270, 440]], 12, { op: 0.8 }); h.F([[366, 330], [352, 380], [340, 440]], 13, { op: 0.9 });
    for (const [x, x1, l, w] of [[272, 268, 44, 7], [290, 288, 56, 8], [308, 312, 40, 7], [328, 340, 34, 7]]) h.F([[x, 452], [(x + x1) / 2, 452 + l * 0.5], [x1, 452 + l]], w, { op: 0.8, grow: -0.6 });
    // over the knee: the lit top of the thigh, the cloth drawn from it back and down to the standing foot
    h.lit([[330, 490], [358, 494], [390, 520], [410, 548], [410, 574], [388, 566], [358, 536], [336, 512]], 0.32);
    h.F([[346, 480], [366, 520], [398, 556], [416, 580]], 9, { op: 0.6, grow: 0 });
    h.F([[404, 560], [378, 620], [342, 680], [306, 750]], 17, { open: 1 }); h.F([[414, 586], [394, 636], [366, 690]], 12, { open: 1, op: 0.9 }); h.F([[384, 552], [342, 620], [304, 690], [278, 764]], 16, { open: 1, op: 0.9 }); h.F([[350, 530], [310, 610], [280, 690], [258, 766]], 13, { open: 1, op: 0.8 });
    h.F([[262, 480], [250, 580], [240, 680], [232, 766]], 15, { open: 1 }); h.F([[284, 510], [270, 610], [256, 700], [246, 764]], 10, { open: 1, op: 0.7 });
    h.dark([[384, 640], [416, 606], [420, 640], [330, 760], [296, 764], [340, 710]], 0.34);
    h.hem([[217, 758], [232, 763], [250, 758], [268, 765], [287, 757], [304, 747], [323, 737], [340, 720], [357, 699], [374, 671], [392, 644], [405, 616]]); h.mud(212, 300, 772, 30, 24);
    for (const [x, y, r] of [[352, 566, 3], [360, 578, 1.8], [330, 540, 2.2], [318, 604, 1.6], [372, 596, 1.4]]) f.flat(ell([x, y], r * 1.2, r, 0.4, 7), inkC, { op: 0.8 });
    f.part([[268, 640], [292, 636], [296, 664], [272, 668]].map(q => [...q, 1]), { fill: '#66625a', shade: 0.25, inkW: 1.3, inkHeavy: 1.8, cast: false, tex: T(f, 'weave'), texOp: 0.6 }); f.line([[266, 638], [294, 634], [298, 666], [270, 670], [266, 638]], 1.3, '#c4bca4', { dash: '3 4', op: 0.85, straight: true });
  }), [['skirt', side([282, 416], [0, 1])], ['torso', side(WB, [0, -1])]]);
  // ================= the scapular before him: hanging from the sunk breast, swept aside by the knee
  split(f, () => cloth(f, [[322, 280], [352, 282], [366, 304], [362, 350], [346, 400], [336, 446], [348, 480], [366, 520], [374, 560], [362, 610], [340, 660], [322, 694, 1], [306, 692], [288, 684, 1], [306, 640], [322, 590], [326, 546], [314, 496], [304, 450], [314, 396], [328, 340]], scp, { look: { maxShade: 10 } }, h => {
    h.F([[340, 300], [338, 370], [322, 440]], 11, { op: 0.8 }); h.F([[322, 460], [342, 520], [342, 580], [312, 688]], 13, { open: 1 }); h.F([[338, 460], [360, 530], [356, 600], [330, 688]], 9, { open: 1, op: 0.7 }); h.lit([[334, 500], [352, 520], [362, 556], [352, 590], [344, 560]], 0.26);
    h.hem([[309, 454], [319, 498], [331, 546], [327, 592], [311, 642], [294, 680]], 0.8); h.hem([[291, 679], [306, 686], [320, 688]], 0.8);
  }), [['skirt', side([282, 416], [0, 1])], ['torso', side(WB, [0, -1])]]);
  // ================= girdle; the writer's things hung on it
  f.bone('torso'); cord(f, [[251, 444], [274, 452], [306, 455], [336, 452], [349, 445]], 6, '#98855a', { knot: [330, 455], twice: true, tails: [[-3, -4, 74], [4, 8, 58]] });
  f.bone('belt_gear');
  keysOn(f, [262, 456], 11, [[-0.3, 34, 5], [0.04, 42, 5.4, '#5a5048'], [0.36, 34, 4.8]], { drop: 9 });
  const thong = (a, b) => { f.line([a, lerp(a, b, 0.5), b], 3, INK); f.line([a, lerp(a, b, 0.5), b], 1.5, '#7a5a3c'); };
  thong([284, 458], [281, 480]); thong([290, 458], [291, 480]);
  { const d = f.part([[276, 480], [296, 478], [299, 498], [296, 522], [286, 545], [276, 556, 1], [276, 530], [274, 504]], { fill: '#5e4c36', shadow: '#2c2016', light: '#b09468', shade: 0.42, maxShade: 7, inkW: 1.4, inkHeavy: 2.6 }); clipDraw(f, d, () => { for (const y of [492, 506, 520]) f.line([[272, y + 1], [286, y + 3], [302, y - 1]], 1.2, '#2c2016', { op: 0.8 }); f.stroke([[290, 484], [292, 508], [286, 534]], 3, '#d8c090', { op: 0.5 }); }); f.part([[274, 474], [297, 472], [298, 482], [275, 484]], { fill: '#7e6838', light: '#d0b068', shade: 0.4, inkW: 1.3, cast: false, hatch: false }); }   // the horn, brass-lipped
  thong([306, 459], [306, 474]); f.part([[300, 472], [312, 471], [313, 506], [307, 524, 1], [301, 508]], { fill: '#3e2a1c', light: '#8a6240', shade: 0.4, inkW: 1.3, inkHeavy: 2.2 }); f.part([[302, 454], [310, 453.6], [311, 474], [301.6, 474.6]], { fill: '#c0b08a', shadow: '#76684a', shade: 0.4, inkW: 1.2, cast: false, hatch: false }); f.line([[302, 480], [312, 479]], 1.2, '#b8905c');   // the pen-knife
  thong([318, 458], [322, 486]); { const d = f.part([[314, 484], [330, 482], [334, 494], [328, 504], [316, 502], [311, 494]], { fill: '#8c8880', shadow: '#4c4844', light: '#c4c0b4', shade: 0.42, inkW: 1.3, inkHeavy: 2.2, hatch: false }); clipDraw(f, d, () => { for (let i = 0; i < 16; i++) f.flat(ell([313 + f.r() * 20, 484 + f.r() * 20], 0.8 + f.r(), 0.7 + f.r() * 0.6, 0, 6), '#4a4642', { op: 0.7 }); }); }   // pumice
  f.bone('pelvis'); f.line([[272, 456], [270, 470]], 1.2, '#2b2119');
  // ================= the far forearm in its linen, the hand flat on the leaf over the knife
  f.bone('forearm_f');
  cloth(f, [[398, 384], [410, 378], [436, 366], [462, 350], [474, 344], [482, 352], [478, 366], [456, 378], [430, 396], [414, 406], [402, 402]], V2.dye('#a69b80', { d: '#6e644e', l: '#ddd3b8', dd: '#443b2c' }), {}, h => { h.F([[414, 384], [420, 392], [416, 404]], 7, { grow: 0 }); h.F([[446, 362], [450, 372], [446, 382]], 6, { grow: 0, op: 0.8 }); h.F([[404, 398], [440, 380], [474, 360]], 7, { op: 0.6, grow: 0 }); });
  f.bone('knife');
  { const a = pg(0.6, 0.62, 16), b = pg(1.0, 0.5, 13), d = norm(sub(b, a)), n = [d[1], -d[0]], q = (t, k) => add(lerp(a, b, t), mul(n, k)); f.flat([q(0.0, -3), q(1, -5), q(1, -1), q(0, 0)], '#3a2c1a', { op: 0.35 }); f.part([[...q(0, 0), 1], q(0.1, 3.6), q(0.36, 4), q(0.36, -2), q(0.1, -1.6)], { fill: '#a8a8a4', light: '#f0f0ea', shade: 0.35, inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false }); f.part([q(0.36, 4.4), q(0.66, 4.8), q(1, 5.6), q(1.03, 1), q(1, -3), q(0.66, -2.6), q(0.36, -2.4)], { fill: '#a8863e', light: '#ecd08a', shadow: '#5a4016', shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false, hatch: false }); for (const t of [0.46, 0.56, 0.66]) f.line([q(t, 4.6), q(t, -2.4)], 1, '#5a4016', { op: 0.8 }); }
  f.bone('hand_f');
  digit(f, [[482, 364], [492, 366], [502, 364], [511, 360]], 9.4, 7, mix(skin, '#6a463c', 0.12), { nail: true });
  for (const [J, w] of [[[[496, 338], [510, 330], [521, 325], [530, 322]], 8], [[[500, 343], [516, 335], [529, 330], [539, 326]], 9], [[[502, 349], [518, 342], [531, 336], [541, 332]], 9.2], [[[500, 355], [515, 349], [527, 344], [536, 340]], 8.8]]) digit(f, J, w, w * 0.76, mix(skin, '#6a463c', 0.08), { nail: true, ink: w > 9.1 ? inkC : null });
  plate(f, [[472, 350], [480, 341], [492, 335], [501, 336], [506, 346], [504, 357], [494, 363], [480, 366], [474, 364]], mix(skin, '#6a463c', 0.06), 0, 7, { shadow: sk.shade, inside: () => { for (const l of [[[480, 348], [490, 342], [499, 338]], [[480, 353], [492, 348], [502, 344]], [[482, 358], [493, 354], [503, 350]]]) { f.stroke(l, 1.5, sk.shade, { op: 0.8 }); f.line(l.map(q => add(q, [-0.6, -1.3])), 0.9, sk.light, { op: 0.6 }); } f.line([[478, 356], [486, 352], [490, 356], [497, 351]], 1.1, '#6a6a86', { op: 0.5 }); } });
  cloth(f, [[470, 340], [480, 342], [484, 354], [480, 368], [471, 368], [474, 354]], lin, { look: { maxShade: 3, inkHeavy: 2.4 } });
  // ================= the near arm: habit to the elbow, linen from there, laid along the slope
  T2.setSleeve(f, SN, EN, WN, [58, 54, 44, 42, 30], hab.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.45 });
  f.bone('forearm_n');
  { const u = norm(sub(WN, EN)), n = [-u[1], u[0]], L = E.len(sub(WN, EN)), X = (t, k) => add(add(EN, mul(u, t * L)), mul(n, k));
    cloth(f, [X(0.06, -23), X(0.2, -25), X(0.4, -22), X(0.6, -22), X(0.8, -18), X(0.97, -16), X(1.0, 0), X(0.98, 17), X(0.8, 20), X(0.6, 24), X(0.4, 24), X(0.2, 27), X(0.05, 23), X(0.09, 0)], lin, { look: { maxShade: 10 } }, h => { h.lit([X(0.16, -18), X(0.5, -16), X(0.86, -12), X(0.8, -5), X(0.4, -7), X(0.18, -8)], 0.42); h.F([X(0.14, -24), X(0.26, -2), X(0.22, 26)], 9, { grow: 0 }); h.F([X(0.36, -24), X(0.44, 0), X(0.4, 24)], 8, { grow: 0, op: 0.8 }); h.F([X(0.6, 24), X(0.68, 4), X(0.64, -12)], 7, { grow: 0, op: 0.8 }); h.F([X(0.8, 20), X(0.85, 4), X(0.82, -10)], 6, { grow: 0, op: 0.7 }); h.F([X(0.2, 16), X(0.5, 14), X(0.94, 10)], 8, { grow: 0, op: 0.6 }); for (const [t, k, r] of [[0.84, 4, 3], [0.76, 9, 1.8], [0.9, -4, 1.6], [0.66, 4, 1.5], [0.92, 11, 2.4], [0.7, -6, 1]]) f.flat(ell(X(t, k), r * 1.2, r, 0.5, 7), inkC, { op: 0.85 }); });
    f.part([X(0.1, -26), X(0.15, -26), X(0.19, 0), X(0.15, 27), X(0.1, 26), X(0.13, 0)], { fill: '#6a5236', shade: 0.35, inkW: 1.3, inkHeavy: 2, cast: false }); const kt = X(0.17, 12); for (const [x, y] of [[-6, 20], [5, 24]]) f.stroke([kt, add(kt, [x * 0.7, y * 0.5]), add(kt, [x, y])], 4, '#5a442c'); f.part([add(kt, [-4, -4]), add(kt, [4, -3]), add(kt, [4, 4]), add(kt, [-4, 4])], { fill: '#7e6444', shade: 0.4, inkW: 1.2, cast: false });
    f.part([X(0.95, -17), X(1.02, -16), X(1.04, 0), X(1.02, 18), X(0.95, 19), X(0.98, 0)], { fill: lin.c, shadow: lin.d, light: lin.l, shade: 0.35, maxShade: 3, inkW: 1.3, inkHeavy: 2.2, cast: false }); }
  // the pen hand: heel on the edge of the page, the shaft over the web of the thumb, three fingers bent under it
  f.bone('hand_n');
  { const Pn = (x, y) => add(WN, [x, y]), tip = Pn(57, -5), web = Pn(20, -26), end = add(web, mul(norm(sub(web, tip)), 48));
    digit(f, [Pn(20, -13), Pn(31, -22), Pn(40, -20), Pn(46, -12)], 10.6, 7.6, mix(skin, '#6a463c', 0.1), { ink: inkC });   // the forefinger, down the far side of the shaft
    quill(f, tip, end, 10, { from: 0.5 });
    for (const [J, w] of [[[Pn(10, 8), Pn(22, 11), Pn(28, 7), Pn(22, 3)], 9], [[Pn(15, 3), Pn(29, 6), Pn(35, 2), Pn(28, -2)], 10], [[Pn(20, -3), Pn(34, -3), Pn(41, -5), Pn(45, -7)], 10.4]]) digit(f, J, w, w * 0.8, skin, { ink: w > 10.1 ? inkC : null });
    plate(f, [Pn(-3, -13), Pn(8, -17), Pn(20, -17), Pn(27, -9), Pn(27, 1), Pn(20, 9), Pn(8, 13), Pn(-3, 14)], skin, 0, 7, { shadow: sk.shade, inside: () => { V2.plane(f, [Pn(0, -10), Pn(14, -14), Pn(23, -10), Pn(18, -4), Pn(4, -3)], V2.dye(skin), 0.4); for (const l of [[[2, -6], [14, -8], [25, -7]], [[2, 0], [14, -1], [25, 0]], [[2, 6], [12, 6], [21, 7]]]) { f.stroke(l.map(q => Pn(...q)), 1.6, sk.shade, { op: 0.8 }); f.line(l.map(q => Pn(q[0], q[1] - 1.5)), 0.9, sk.light, { op: 0.6 }); } f.line([Pn(3, 3), Pn(10, 0), Pn(15, 4), Pn(21, 2)], 1.1, '#6a6a86', { op: 0.5 }); f.flat(ell(Pn(17, 5), 3, 2, 0.3, 7), inkC, { op: 0.6 }); } });
    digit(f, [Pn(5, -12), Pn(18, -19), Pn(30, -17), Pn(41, -11)], 11.6, 8, skin, { ink: inkC, nail: true }); }
  // ================= neck, head, collar
  f.bone('head');
  neck(f, [334, 290], HC, H, hA, s, 36);
  const hf = face(f, HC, H, hA, s), k = H / 98;
  Q.stubble(f, hf, '#8a867c', { k, n: 90, op: 0.4 });
  f.stroke(hf([[-0.16, -0.5], [0.0, -0.52], [0.12, -0.48]]), 5, sk.light, { op: 0.4 });
  locks(f, hf, [[0.265, -0.385], [0.15, -0.42], [0.0, -0.425], [-0.18, -0.4], [-0.36, -0.33], [-0.475, -0.18]], [[0.245, -0.315], [0.13, -0.33], [0.01, -0.29], [-0.1, -0.09], [-0.24, 0.12], [-0.4, 0.17]], 32, '#97938a', { k, w: 0.045, jit: 0.22, curl: 0.12, ink: [[-0.3, -0.37], [-0.42, -0.28], [-0.49, -0.15], [-0.47, 0.03], [-0.42, 0.17]] });
  Q.ear(f, hf, Object.assign({}, sk, s), k);
  // spectacles: two horn rims riveted at the bridge, gripping the nose low, so he looks through them at the page
  { const l1 = hf([[0.158, -0.028]])[0], l2 = hf([[0.318, -0.026]])[0], rim = '#33261c', G1 = E.frame(l1, hA, 1), G2 = E.frame(l2, hA, 1);
    f.flat(ell(l1, 8.6, 8, hA, 14), '#dfe6e2', { op: 0.16 }); const o1 = [...ell([0, 0], 9.4, 8.8, 0, 16)], o2 = [...ell([0, 0], 4.4, 8.2, 0, 14)];
    f.line([...G1(o1), G1(o1)[0]], 3.6, INK); f.line([...G1(o1), G1(o1)[0]], 2, '#6e5236'); f.line([...G2(o2), G2(o2)[0]], 3.4, INK); f.line([...G2(o2), G2(o2)[0]], 1.8, '#6e5236');
    f.line([G1([[8.6, -4]])[0], G1([[12, -8]])[0], G2([[-3.8, -4]])[0]], 4, INK); f.line([G1([[8.6, -4]])[0], G1([[12, -8]])[0], G2([[-3.8, -4]])[0]], 2.2, '#6e5236'); f.rivet(G1([[12, -8]])[0], 1.7, '#b0aa9c'); f.line(G1([[-6, -4], [-2.6, -6.6]]), 1.5, '#fbf8ee', { op: 0.85 }); }
  quill(f, hf([[-0.02, -0.13]])[0], hf([[-0.62, -0.02]])[0], 8, { from: 0.46 });   // the spare, over the ear
  f.bone('torso');
  { const U = [[296, 292], [308, 300], [328, 304], [350, 298], [362, 284]], ws = [13, 18, 20, 18, 12], b = V2.band(U, ws); f.flat(V2.band(U.map(q => add(q, [2, 6])), ws), '#0e0a0c', { op: 0.4 }); cloth(f, [[302, 286], [282, 272], [258, 278], [246, 296], [254, 316], [276, 322], [300, 314]], habD, {}, h => { h.lit([[262, 284], [284, 280], [294, 290], [272, 298]], 0.28); h.F([[300, 292], [274, 292], [254, 306]], 9, { grow: 0 }); h.F([[300, 304], [280, 306], [264, 318]], 7, { grow: 0, op: 0.8 }); }); cloth(f, b, V2.dye('#7c7a70'), { look: { maxShade: 7, inkHeavy: 2.8 } }, h => { h.C([[308, 292], [314, 302], [312, 314]], 2); h.C([[336, 292], [338, 302], [342, 310]], 2); h.hem([[298, 298], [310, 308], [328, 312], [348, 306], [362, 292]], 0.7); }); }
  if (!room) Q.breath(f, [410, 296], [1, 0.15]);
  return f;
}
module.exports = { build, quill, heroes: [{ key: 'lucan', name: 'Brother Lucan, the Armarius (yard)', tier: 'human', w: W, h: H_, build: () => build('yard') }, { key: 'lucan_room', name: 'Brother Lucan in the scriptorium', tier: 'human', w: W, h: H_, build: () => build('room') }] };
