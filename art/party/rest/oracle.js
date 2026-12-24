// The Oracle and the three paths at rest. Heads with the painted blindfold, trunks, capes, cage, clock, scrolls and staffs are the standing figures' own pieces, set down; arms, hands, laps and hems are drawn anew.
'use strict';
const E = require('../engine'), B = require('../body'), T2 = require('../worlds/kit_touch2'), V2 = require('../worlds/kit_vessel2'), KR = require('../worlds/kit_robe2'), R = require('./kit_rest'), RA = require('./kit_restA'), U = require('./kit_puppet'), { hand, held } = require('./kit_hands'), { split, side } = require('../dirAC');
const { add, sub, mul, lerp, rot, mix, ell, norm, lp, plate, limb, Fig } = E, INK = R.INK;
const own = () => require('../dirAC2').heroes.find(h => h.key === 'oracle').build(), path = k => () => require('../worlds/hero_paths_B').heroes.find(h => h.key === 'oracle_' + k).build();
const robe = '#2f2538', robeD = '#211a29', under = '#3e3a3a', lining = '#d2c3a0', skin = '#d4c0ae', skinF = '#bfaa9c', rubric = '#a32a1c', wood = '#4a3020', iron = '#46484a';
const base = seed => new Fig({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 742, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });
const P0 = [296, 490], NK = [300, 330], VC = V2.dye(robe, { d: '#130f19', l: '#9886ac', dd: '#09070d' });
function joints(f, J) {
  f.joint('pelvis', J.P).joint('torso', J.W, 'pelvis').joint('head', J.neck, 'torso').joint('cape', J.neck, 'torso').joint('skirt', J.W, 'pelvis');
  for (const s of ['n', 'f']) { const c = s.toUpperCase(); f.joint('upperarm_' + s, J['S' + c], 'torso').joint('forearm_' + s, J['E' + c], 'upperarm_' + s).joint('hand_' + s, J['W' + c], 'forearm_' + s).joint('thigh_' + s, J['H' + c], 'pelvis').joint('shin_' + s, J['K' + c], 'thigh_' + s).joint('foot_' + s, J['A' + c], 'shin_' + s); }
}
const poly = (P, q) => 'M' + q.map(p => P(p).join(',')).join('L') + 'Z';
const shade = (f, i0, op) => { for (let i = i0; i < f.out.length; i++) { const id = f.id('sd'); f.defs.push(`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="#120c12" flood-opacity="${op}" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="d"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge></filter>`); f.out[i] = `<g filter="url(#${id})">${f.out[i]}</g>`; } };
const wool = (f, o = {}) => V2.wool(f, VC, Object.assign({ maxShade: 14, inkHeavy: 3.8, texOp: 0.45 }, o));
// the wide robe sleeve: bare forearm out of its dark mouth, the cloth fallen back in a bag toward the elbow. Returns the second half (the sleeve), so that something may be drawn between
function wideArm(f, s, S, El, W, ws, o = {}) {
  const b = [`upperarm_${s}`, `forearm_${s}`], t = o.t || 0.6, C = lerp(El, W, t), d = norm(sub(W, El)), a = Math.atan2(d[1], d[0]), h = ws[4] / 2, col = o.col || robe, sk = o.skin || skin; f.bone(b[1]);
  f.part(ell(add(C, mul(d, 1)), h * 0.34, h * 1.02, a, 16), { fill: '#120d16', shade: 0.2, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false });
  const fore = limb(lerp(El, W, t - 0.14), add(W, mul(d, 3)), o.fw || 25, (o.fw || 25) * 0.74, { steps: 8 }); f.part(fore, { fill: sk, shade: 0.35, maxShade: 6, inkW: 1.3, inkHeavy: 2.4, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.3 }); R.clip(f, fore, () => { f.stroke([lerp(El, W, t - 0.12), lerp(El, W, t + 0.12)].map(q => add(q, rot([0, -h * 0.2], a))), h * 0.9, '#120a10', { op: 0.55 }); f.line([lp(El, W, t + 0.16, 2), lp(El, W, 0.94, 1.6)], 1, '#7a6672', { op: 0.6 }); if (o.after) o.after(El, W); });
  return () => { T2.setSleeve(f, S, El, C, ws, col, b, split, side, Object.assign({ full: 0.9, calm: true, seam: '#6a5a7a' }, o.sl || {})); f.bone(b[1]); const n = [-d[1], d[0]], l = [-1, -0.5, 0, 0.5, 1].map(u => add(add(C, mul(n, u * h * 1.02)), mul(d, -2 + 4 * (1 - u * u) * 0.8 - 2))); f.line(l, 6.4, INK); f.line(l, 3.6, mix(col, '#c8b4e0', 0.24)); f.stitches(l.map(q => add(q, mul(d, -6))), '#8a7a9c', 0.8); };
}
// an arm folded back on itself: the bare forearm rises out of the sleeve's mouth in FRONT of the upper arm. Drawn after the sleeve: the dark of the mouth, the forearm, then the near lip of the cuff
function foreOver(f, El, W, t, w, o = {}) { const C = lerp(El, W, t), d = norm(sub(W, El)), a = Math.atan2(d[1], d[0]), h = w / 2, n = [-d[1], d[0]], col = o.col || robe; f.bone('forearm_n');
  f.part(ell(C, h * 0.42, h * 1.04, a, 18), { fill: '#120d16', shade: 0.2, inkW: 1.6, inkHeavy: 2.4, cast: false, hatch: false }); const L = limb(add(C, mul(d, -h * 0.2)), add(W, mul(d, 3)), o.fw || 27, (o.fw || 27) * 0.64, { steps: 8 }); f.part(L, { fill: o.skin || skin, shade: 0.35, maxShade: 6, inkW: 1.4, inkHeavy: 2.6, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.3 });
  const e = []; for (let i = 0; i <= 10; i++) { const g = Math.PI * (0.5 + i / 10); e.push(add(C, add(mul(d, Math.cos(g) * h * 0.42), mul(n, Math.sin(g) * h * 1.04)))); } const lip = [...e, ...e.slice().reverse().map(q => add(q, mul(d, -7)))]; f.part(lip, { fill: mix(col, '#c8b4e0', 0.12), shade: 0.3, inkW: 1.3, inkHeavy: 2.2, cast: false }); f.stitches(e.map(q => add(q, mul(d, -4))), '#8a7a9c', 0.8); }
const poly_ = (P, q) => q.map(p => P(p));
// the star charts inked on the lining: a constellation through these points
const stars = (f, run) => { f.line(run, 1, '#3a2a4a', { straight: true, op: 0.7 }); run.forEach((p, i) => { const r = i % 2 ? 2.6 : 3.6; f.line([add(p, [-r, 0]), add(p, [r, 0])], 1.2, '#2a1a3a', { straight: true }); f.line([add(p, [0, -r]), add(p, [0, r])], 1.2, '#2a1a3a', { straight: true }); }); };
const LC = V2.dye(lining, { d: '#6a5a6a', l: '#f4ead0', dd: '#3a2c3c' });
// a bare foot lying on its outer edge under a hem: toes at p, running back along angle a
function toes(f, sfx, H, run, ank, to, turn) { U.stamp(H, 'foot_' + sfx, run, ank, to, turn); }
const mud = (f, pts) => { f.flat(pts, '#1c140c', { op: 0.5 }); };

// ---- THE ORACLE: cross-legged on the ground, the robe one closed bell with a knee at each side of it, its pale lining turned out over the lap; the hourglass stands on the open palm
function oracle() {
  const f = base(152), T = n => n + 152, body = { at: P0, to: [212, 732], turn: 11 }, H = R.from(f, own, body), BP = R.where(body), nk = BP(NK), head = { at: NK, to: nk, turn: 18 };
  const J = { P: [212, 732], W: BP([296, 476]), neck: nk, SN: BP([262, 352]), SF: BP([352, 346]), HN: [202, 738], KN: [286, 754], AN: [360, 772], HF: [240, 728], KF: [370, 738], AF: [296, 772] };
  J.EN = [250, 676]; J.WN = [316, 694]; J.EF = [356, 672]; J.WF = [398, 712];
  joints(f, J); f.joint('hourglass', [356, 700], 'hand_n').joint('tablet', [128, 756], 'pelvis');
  R.onGround(f, [[92, 236], [226, 330], [322, 424]], 790, { reach: 60 });
  H.seat(head).put('head', 0);
  // far half of the robe over the far knee, and its lining thrown open over the lap
  f.bone('skirt'); { const Q = [BP([330, 470]), [330, 706], [364, 700], [400, 706], [426, 722], [440, 746], [438, 772], [422, 786], [372, 780], [340, 788], [300, 790], [276, 760]], d = f.part(Q, wool(f, { fill: mix(robe, '#000', 0.1) })); R.clip(f, d, () => { V2.plane(f, [[340, 712], [374, 708], [402, 724], [396, 742], [360, 732]], VC, 0.24); V2.fold(f, [[400, 712], [420, 744], [416, 784]], 11, VC, { open: 1 }); V2.fold(f, [[362, 712], [378, 748], [368, 784]], 11, VC, { open: 1 }); mud(f, [[260, 776], [340, 772], [430, 762], [430, 800], [260, 800]]); }); }
  // the near foot comes out from under the far knee
  U.soft(f, [[332, 776], [396, 772], [402, 790], [330, 792]], 0.55, 2.4); toes(f, 'n', H, [2, 4], [234, 754], [346, 756], 4);
  H.seat(body).put('torso', 8);
  R.clip(f, poly(BP, [[224, 456], [392, 456], [392, 490], [224, 490]]), () => H.seat(body).put('torso', 10));
  f.bone('skirt'); { const Q = [[272, 716], [304, 704], [338, 704], [362, 714], [372, 730], [366, 748], [346, 760], [324, 768], [304, 762], [286, 744]], d = f.part(Q, V2.wool(f, LC, { maxShade: 10, inkHeavy: 3 })); R.clip(f, d, () => { V2.fold(f, [[330, 706], [340, 730], [338, 762]], 10, LC, { open: 1 }); V2.fold(f, [[300, 712], [312, 736], [314, 764]], 9, LC, { open: 1 }); f.flat([[262, 712], [300, 704], [340, 704], [330, 716], [290, 726]], '#3a2c3c', { op: 0.34 }); stars(f, [[348, 716], [356, 730], [346, 742], [352, 752]]); stars(f, [[318, 722], [326, 738], [320, 752]]); }); }
  // the near half: from the rope over the thigh to the near knee, which pushes toward us, and down in a skirt of folds
  f.bone('skirt'); { const Q = [BP([226, 478]), BP([260, 489]), BP([310, 492]), BP([334, 486]), [286, 727], [308, 730], [324, 744], [328, 764], [318, 782], [292, 790], [262, 785], [234, 791], [200, 786], [164, 791], [128, 787], [98, 790], [84, 784], [98, 760], [120, 730], [138, 704]];
    const d = f.part(Q, wool(f, { maxShade: 16 }));
    R.clip(f, d, () => { V2.plane(f, [[196, 728], [250, 720], [300, 732], [314, 746], [286, 752], [230, 748], [190, 750]], VC, 0.26); V2.plane(f, [[128, 736], [150, 712], [166, 722], [160, 752], [132, 768], [112, 766]], VC, 0.24); f.flat([[180, 752], [240, 758], [296, 764], [322, 764], [318, 792], [170, 792]], VC.dd, { op: 0.26 });
      V2.fold(f, [[304, 738], [312, 760], [304, 788]], 10, VC, { open: 1 }); V2.fold(f, [[280, 744], [280, 766], [266, 788]], 12, VC, { open: 1 }); V2.fold(f, [[240, 742], [236, 766], [218, 790]], 14, VC, { open: 1 }); V2.fold(f, [[196, 730], [188, 762], [164, 790]], 15, VC, { open: 1 }); V2.fold(f, [[160, 712], [146, 752], [118, 788]], 14, VC, { open: 1 }); V2.crease(f, [[196, 722], [230, 732], [268, 730]], 3); V2.crease(f, [[270, 752], [294, 756], [314, 750]], 2.6);
      const q = [[204, 748, 1], [226, 745, 1], [229, 768, 1], [207, 772, 1]]; f.part(q, { fill: mix(robe, '#6a5a4a', 0.34), light: '#8a7a80', maxShade: 6, inkW: 1, inkHeavy: 1.6, cast: false }); for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) { const a = q[k], b = q[(k + 1) % 4], m = lerp(a, b, (i + 0.5) / 3), n = norm([a[1] - b[1], b[0] - a[0]]); f.line([add(m, mul(n, -3)), add(m, mul(n, 2.4))], 1.1, '#a898b8', { op: 0.8 }); }
      mud(f, [[80, 772], [150, 768], [220, 774], [290, 768], [330, 762], [330, 800], [80, 800]]); }); }
  // rope belt, wax tablet at the hip
  { const S = { at: [232, 486], to: BP([238, 486]), turn: 34 }; U.soft(f, poly_(R.where(S), [[212, 500], [262, 500], [262, 566], [212, 566]]), 0.5, 4); R.clip(f, poly(R.where(S), [[196, 488], [272, 488], [272, 564], [196, 564]]), () => H.seat(S).put('tablet', 10)); }
  R.clip(f, poly(BP, [[352, 474], [392, 474], [392, 541], [352, 541]]), () => H.seat({ at: [366, 470], to: BP([354, 474]), turn: 4 }).put('torso', 10));
  // far arm along the far thigh, its hand lying on the knee
  const doneF = wideArm(f, 'f', J.SF, J.EF, J.WF, [36, 38, 38, 38, 36], { col: mix(robe, '#000', 0.16), skin: skinF, t: 0.5 }); f.bone('hand_f'); hand(f, J.WF, { side: 'L', L: 70, dir: 26, back: 74, skin: skinF, flex: [[14, 20, 12], [16, 22, 14], [18, 24, 14], [22, 26, 16]], spread: 6, thumb: { a: 40, t: 16, b1: 8, b2: 8 }, on: [2, 5, 0.6] }); doneF();
  H.seat(head).put('head', 17);
  // near arm out from under the cape: the open palm with the glass on it
  const doneN = wideArm(f, 'n', J.SN, J.EN, J.WN, [46, 48, 46, 46, 42], { t: 0.5 });
  const HN_ = { side: 'R', L: 74, dir: 6, back: -64, skin, flex: [[16, 22, 12], [14, 20, 12], [18, 24, 14], [24, 30, 16]], spread: 7, thumb: { a: 52, t: 22, b1: 8, b2: 10 } };
  f.bone('hand_n'); const g = hand(f, J.WN, Object.assign({ dry: true }, HN_)), pc = g.P([0.4, -0.02, -0.07]);
  hand(f, J.WN, Object.assign({}, HN_, { zThing: g.D([0.42, 0.06, -0.05]), thing: () => { glass(f, H, 23, [408, 390], add(pc, [0, 3]), 3); f.bone('hourglass'); { const top = add(pc, [1, -52]), wr = g.P([0.02, 0.02, 0.1]), l = R.spline([top, add(top, [-14, -2]), add(top, [-26, 16]), add(wr, [6, -10]), add(wr, [2, 6])], 5); f.line(l, 3.2, INK, { dash: '3.4 1.8' }); f.line(l, 1.6, '#a8a8a2', { dash: '3 2.2' }); } f.bone('hand_n'); } }));
  { const w = g.P([0.03, -0.02, 0.1]), q = [add(w, [-4, 3]), add(w, [5, 4]), add(w, [8, 26]), add(w, [1, 36]), add(w, [-7, 37]), add(w, [-1, 22])].map(v => [...v, 1]); f.bone('hourglass'); f.part(q, { tex: T('weave'), texOp: 0.4, fill: rubric, shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false }); f.stroke([add(w, [0, 8]), add(w, [3, 22]), add(w, [0, 36])], 2, '#4a0e0a', { op: 0.7 }); } doneN();
  H.seat(body).put('cape', 20);
  return f;
}
// the hourglass alone out of the standing run (its chain is drawn anew): foot at `at`
function glass(f, H, run, at, to, turn = 0) { f.bone('hourglass'); U.soft(f, [[to[0] - 15, to[1] - 3], [to[0] + 16, to[1] - 3], [to[0] + 16, to[1] + 4], [to[0] - 15, to[1] + 4]], 0.5, 1.6); const S = { at, to, turn }, W = R.where(S); R.clip(f, poly(W, [[at[0] - 21, at[1] - 59], [at[0] + 21, at[1] - 59], [at[0] + 21, at[1] + 4], [at[0] - 21, at[1] + 4]]), () => H.seat(S).put('hourglass', run)); }
// a ribbon along pts with a width at each
const rib = (pts, w) => { const P = R.spline(pts, 4), L = [], Q = []; P.forEach((q, i) => { const d = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), n = [-d[1], d[0]], h = w(i / (P.length - 1)) / 2; L.push(add(q, mul(n, h))); Q.push(add(q, mul(n, -h))); }); return [...L, ...Q.reverse()]; };
// the augur's raven at rest, the standing one's bill, eye and colours, its wings folded. p: where the feet hold on; sg -1: it looks to the left
function raven(f, p, sg = 1, k = 1) {
  const P = (x, y) => [p[0] + sg * x * k, p[1] + y * k], A = q => q.map(v => v[2] ? [...P(v[0], v[1]), 1] : P(v[0], v[1])), blk = '#1f1d26', lt = '#66667e', T = 'mottle' + f.o.seed;
  const quill = (x, y, a, l, w, fill, o = {}) => { const F = q => q.map(([u, v, c]) => { const r = add([x, y], rot([u, v], a)); return c ? [...P(r[0], r[1]), 1] : P(r[0], r[1]); }); f.part(F([[0, -w * 0.4], [l * 0.35, -w * 0.62], [l * 0.8, -w * 0.5], [l, -w * 0.05, 1], [l * 0.93, w * 0.34], [l * 0.55, w * 0.62], [0, w * 0.45]]), { fill, light: lt, shadow: '#0a090e', shade: 0.32, inkW: 0.9, inkHeavy: 1.4, cast: false, hatch: false, k: 0.8 }); f.line(F([[2, -w * 0.08], [l * 0.94, -w * 0.04]]), 0.8, '#7c7c94', { op: o.op ?? 0.6 }); };
  for (let i = 0; i < 5; i++) quill(-32, -24 + i * 2.8, 2.5 + i * 0.075, 50 - Math.abs(i - 2) * 4, 9.5, blk);
  const b = f.part(A([[41, -67], [34, -77], [22, -78], [11, -70], [0, -60], [-18, -48], [-38, -32], [-46, -18], [-36, -9], [-18, -1], [-2, 2], [13, -4], [25, -18], [31, -33, 1], [32, -40], [37, -44, 1], [39, -50], [44, -55]]), { fill: '#24222c', light: lt, shadow: '#0c0b11', maxShade: 12, inkW: 1.4, inkHeavy: 2.6, cast: false, tex: T, texOp: 0.4 });
  R.clip(f, b, () => { for (let r = 0; r < 7; r++) for (let i = 0; i < 6; i++) { const q = [30 - r * 8 - i * 1.5 + (i % 2) * 3, -46 + r * 6 + i * 6 - 6]; f.line([P(q[0] + 3, q[1] - 3), P(q[0], q[1]), P(q[0] - 5, q[1] + 3)], 1.2, i % 2 ? '#0c0b11' : '#565468', { op: 0.6 }); } f.flat(A([[14, -72], [26, -76], [32, -70], [20, -66]]), '#9a9ab4', { op: 0.32 }); });
  for (const [x, y] of [[31, -40], [27, -35], [34, -46], [24, -30]]) f.stroke([P(x - 3, y - 5), P(x + 2, y + 1), P(x + 3, y + 5)], 2, '#0c0b11');
  // the folded wing: long quills crossed over the rump, then the coverts, then the shoulder
  for (let i = 0; i < 6; i++) quill(-6 + i * 1.5, -40 + i * 4.4, 2.52 + i * 0.05, 66 - i * 4.5, 9.5, i % 2 ? '#1f1d26' : '#1b1922'); for (let i = 0; i < 6; i++) quill(2 + i * 1.6, -46 + i * 5, 2.5 + i * 0.07, 36 - i * 1.6, 9, '#282631'); for (let i = 0; i < 5; i++) quill(9 + i * 1.2, -48 + i * 5.4, 2.44 + i * 0.09, 21, 8.4, '#302e3b');
  f.part(A([[14, -56], [4, -56], [-4, -46], [-2, -34], [4, -22], [12, -18], [18, -28], [20, -42]]), { fill: '#2a2833', light: lt, shade: 0.35, inkW: 1.1, inkHeavy: 1.6, cast: false, tex: T, texOp: 0.4 }); for (const [x, y] of [[8, -48], [12, -40], [4, -40], [10, -30]]) f.line([P(x + 3, y - 2), P(x, y + 1), P(x - 4, y + 4)], 1.1, '#565468', { op: 0.7 });
  f.part(A([[42, -56], [54, -54.5], [64, -51, 1], [52, -50], [42, -50]]), { fill: '#24221f', inkW: 1, cast: false, hatch: false }); f.part(A([[38, -68], [50, -69], [62, -64], [70, -56], [71, -51, 1], [63, -56], [54, -56], [40, -56]]), { fill: '#3c3934', light: '#9a958a', shade: 0.4, inkW: 1.1, inkHeavy: 1.7, cast: false, hatch: false });
  f.line(A([[39, -65], [46, -65], [51, -62]]), 1.4, '#14121a'); f.line(A([[53, -66], [62, -61]]), 1, '#b8b2a4', { op: 0.7 }); f.line(A([[28, -65], [32, -62], [37, -64]]), 1.8, '#050407'); f.line(A([[28, -67], [33, -68.5], [38, -65.5]]), 1.1, '#565468');   // the lid half down
  for (const dx of [-7, 6]) { f.part(A([[dx - 6, -8], [dx + 6, -8], [dx + 3, 0], [dx - 1, 1]]), { fill: '#24222c', inkW: 1, cast: false, hatch: false }); f.line(A([[dx + 1, -1], [dx + 2, 4]]), 4, INK); f.line(A([[dx + 1, -1], [dx + 2, 4]]), 2.2, '#4a463e'); for (const t of [-5, 1, 7]) { f.line(A([[dx + 2, 3], [dx + t, 5], [dx + t + 1, 11]]), 3.4, INK); f.line(A([[dx + 2, 3], [dx + t, 5], [dx + t + 1, 10]]), 1.8, '#4a463e'); } }
}
// ---- THE AUGUR: on one knee, the crook leaning back over the shoulder, the cage set down open behind; the raven has come down to the wrist and a finger smooths its breast
function augur() {
  const f = base(754), T = n => n + 754, st = path('augur'), body = { at: P0, to: [188, 662], turn: 6 }, H = R.from(f, st, body), BP = R.where(body), nk = BP(NK), head = { at: NK, to: nk, turn: 2 };
  const J = { P: [188, 662], W: BP([296, 476]), neck: nk, SN: BP([262, 352]), SF: BP([352, 346]), HN: [180, 668], KN: [226, 772], AN: [104, 770], HF: [216, 662], KF: [336, 648], AF: [342, 752] };
  J.EN = [226, 610]; J.WN = [294, 586]; J.EF = [306, 620]; J.WF = [372, 588];
  const foot = [292, 787], top = [98, 158], SV = { at: [474, 786], to: foot, turn: Math.atan2(top[1] - foot[1], top[0] - foot[0]) * 180 / Math.PI - Math.atan2(196 - 786, 414 - 474) * 180 / Math.PI }, SP = R.where(SV);
  joints(f, J); f.joint('cage', [92, 789], null).joint('staff', foot, null).joint('raven', [380, 580], 'hand_f').joint('hourglass', [284, 596], 'forearm_n').joint('braid', BP([326, 300]), 'head');
  R.onGround(f, [[36, 146], [120, 270], [328, 398], [285, 299]], 790, { reach: 30 });
  R.clip(f, 'M0,600H300V790H0Z', () => H.seat({ at: [196, 464], to: [94, 790], turn: 0 }).put('cage', 0));
  H.seat(head).put('head', 1);
  // the near foot behind, its sole up; the far foot flat, its shin in the kirtle
  f.bone('foot_n'); RA.soleFoot(f, [66, 776], skin, { k: 0.94 });
  { const i0 = f.out.length; f.bone('shin_f'); f.part(limb(add(J.KF, [4, 60]), add(J.AF, [0, -4]), 40, 26, { steps: 8 }), { fill: skinF, tex: T('mottle'), texOp: 0.35, shade: 0.4, cast: false }); toes(f, 'f', H, [5, 7], [350, 752], J.AF, 0); shade(f, i0, 0.12); }
  const kir = V2.dye('#4a3a2c', { d: '#1a120c', l: '#9a8264' }), rag = (q, amp) => { const o = []; for (let i = 0; i < q.length - 1; i++) { o.push(q[i]); const m = lerp(q[i], q[i + 1], 0.5); o.push([m[0], m[1] - amp * (0.6 + f.r() * 0.7), 1]); } o.push(q[q.length - 1]); return o; };
  f.bone('skirt'); { const Q = [[262, 700], [310, 690], [364, 690], [370, 724], ...rag([[374, 748], [352, 750], [330, 745], [306, 751], [284, 744]], 8), [262, 730]], d = f.part(Q, V2.wool(f, kir, { maxShade: 10 })); R.clip(f, d, () => { for (const x of [286, 312, 338, 358]) V2.fold(f, [[x, 700], [x + 2, 726], [x + 4, 752]], 9, kir, { open: 1 }); }); }
  { const Q = [[236, 700], [256, 748], [262, 780], ...rag([[258, 790], [226, 791], [194, 790], [162, 791], [130, 789], [104, 784]], 5), [104, 756], [140, 716]], d = f.part(Q, V2.wool(f, kir, { maxShade: 12 })); R.clip(f, d, () => { for (const [a, b] of [[236, 244], [206, 210], [172, 168], [140, 130]]) V2.fold(f, [[a, 740], [(a + b) / 2, 768], [b, 792]], 11, kir, { open: 1 }); }); }
  // the violet robe over the raised far thigh, down past the knee
  f.bone('skirt'); { const Q = [[226, 640], [272, 624], [316, 614], [346, 620], [364, 640], [368, 668], [364, 700], [370, 722], [348, 730], [328, 722], [304, 731], [282, 722], [262, 728], [240, 700]], d = f.part(Q, wool(f, { fill: mix(robe, '#000', 0.08) }));
    R.clip(f, d, () => { V2.plane(f, [[266, 634], [316, 620], [346, 628], [342, 646], [300, 648], [262, 656]], VC, 0.28); V2.fold(f, [[348, 632], [350, 676], [356, 726]], 11, VC, { open: 1 }); V2.fold(f, [[326, 640], [322, 684], [324, 726]], 12, VC, { open: 1 }); V2.fold(f, [[296, 650], [288, 690], [288, 728]], 12, VC, { open: 1 }); f.flat([[240, 650], [280, 664], [270, 740], [236, 730]], VC.dd, { op: 0.45 }); V2.crease(f, [[320, 648], [340, 656], [358, 648]], 2.6); }); }
  H.seat(body).put('torso', 12);
  // the near thigh, kneeling: straight down to the knee on the ground, the skirt dragged back over the calf
  { const Q = [BP([226, 462]), BP([262, 474]), BP([330, 476]), [252, 652], [256, 690], [264, 724], [276, 750], [276, 770], [262, 782], [236, 779], [198, 783], [172, 774], [146, 781], [122, 772], [102, 776], [92, 768], [98, 740], [106, 704], [118, 662]];
    const d = f.part(Q, wool(f, { maxShade: 16 }));
    R.clip(f, d, () => { V2.plane(f, [[196, 660], [232, 656], [250, 700], [250, 744], [230, 764], [212, 720]], VC, 0.26); V2.plane(f, [[116, 706], [134, 664], [150, 676], [138, 726], [116, 756]], VC, 0.24); f.flat([[156, 700], [186, 720], [206, 760], [170, 776], [134, 760]], VC.dd, { op: 0.24 });
      V2.fold(f, [[238, 660], [250, 712], [258, 742]], 9, VC); V2.plane(f, [[236, 738], [258, 736], [272, 752], [266, 770], [244, 768]], VC, 0.34); V2.crease(f, [[214, 760], [238, 748], [262, 744]], 3.4); V2.fold(f, [[252, 756], [246, 770], [232, 782]], 8, VC, { open: 1 }); V2.fold(f, [[208, 664], [214, 722], [206, 778]], 14, VC, { open: 1 }); V2.fold(f, [[176, 660], [174, 720], [160, 778]], 15, VC, { open: 1 }); V2.fold(f, [[144, 656], [136, 716], [112, 774]], 14, VC, { open: 1 }); V2.crease(f, [[186, 740], [214, 752], [246, 748]], 3); V2.crease(f, [[126, 742], [152, 748], [180, 742]], 3);
      f.flat([[84, 764], [140, 756], [200, 766], [264, 752], [270, 790], [84, 790]], '#1c140c', { op: 0.36 }); }); }
  R.clip(f, poly(BP, [[210, 456], [372, 456], [372, 478], [390, 560], [330, 560], [330, 490], [210, 490]]), () => H.seat(body).put('torso', 17)); H.seat({ at: [296, 476], to: BP([296, 478]), turn: 0 }).put('charms', 18);
  // far arm, held out for a perch
  const doneF = wideArm(f, 'f', J.SF, J.EF, J.WF, [36, 40, 40, 40, 38], { col: mix(robe, '#000', 0.16), skin: skinF, t: 0.52 }); doneF(); f.bone('hand_f'); hand(f, J.WF, { side: 'L', L: 72, dir: 4, back: 58, skin: skinF, flex: [[28, 36, 20], [32, 40, 22], [36, 42, 24], [40, 46, 26]], spread: 4, thumb: { a: 34, t: 34, b1: 12, b2: 12 } });
  f.bone('raven'); raven(f, [382, 577], -1, 0.98);
  // the crook: its foot on the ground before the knee, the shaft back over the shoulder
  f.bone('staff'); R.clip(f, poly(SP, [[380, 205], [600, 205], [600, 800], [440, 800]]), () => H.seat(SV).put('staff', 34)); { const cu = [[424, 212], [424, 200], [422, 170], [430, 146], [450, 134], [470, 140], [478, 158], [470, 176], [456, 178], [450, 166]].map(q => SP([q[0] - 10, q[1]])); f.part(rib(cu, t => 10.4 - 4.4 * t * t), { fill: '#3e3024', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.3 }); f.line(cu.slice(2, 7).map(q => add(q, [-2, -2])), 1, '#7a6450', { op: 0.6 }); }
  H.seat(head).put('head', 25);
  // near arm: across to the bird, one finger out
  const doneN = wideArm(f, 'n', J.SN, J.EN, J.WN, [46, 50, 48, 46, 42], { t: 0.52 }); doneN();
  H.seat({ at: [458, 392], to: [284, 594], turn: 0 }).put('hourglass', 35);
  H.seat(body).put('cape', 28, 33); H.seat(head).put('braid', 29);
  f.bone('hand_n'); hand(f, J.WN, { side: 'R', L: 74, dir: -34, back: 18, skin, flex: [[10, 12, 8], [30, 44, 26], [46, 54, 32], [56, 60, 34]], spread: 4, thumb: { a: 34, t: 34, b1: 16, b2: 16 } });
  return f;
}
// ---- THE CHRONOMANCER: down on the ground with the back against the clock's frame, one wrapped leg out, the pendulum staff laid down; the dial is held up to the ear, and the hourglass hangs from the other hand over the knee
function chronomancer() {
  const f = base(755), T = n => n + 755, st = path('chronomancer'), body = { at: P0, to: [212, 740], turn: -13 }, H = R.from(f, st, body), BP = R.where(body), nk = BP(NK), head = { at: NK, to: nk, turn: 4 };
  const ST = { KN: [248, 622], AN: [234, 754], KF: [368, 614], AF: [362, 750] };
  const J = { P: [212, 740], W: BP([296, 476]), neck: nk, SN: BP([262, 352]), SF: BP([352, 346]), HN: [218, 748], KN: [330, 724], AN: [420, 752], HF: [230, 738], KF: [330, 660], AF: [346, 752] };
  J.EN = [230, 706]; J.EF = [292, 640]; J.WF = [338, 628];
  const ck = [180, 594], HN_ = { side: 'R', L: 74, dir: -104, back: -14, skin, flex: [[22, 34, 18], [24, 36, 20], [28, 38, 22], [32, 42, 24]], spread: 4, thumb: { a: 52, t: 14, b1: 6, b2: 6 }, anchor: [0.72, 0, -0.12] }, gn = hand(f, ck, Object.assign({ dry: true }, HN_)); J.WN = gn.wrist;
  joints(f, J); f.joint('frame', [104, 789], null).joint('dial', ck, 'hand_n').joint('hourglass', [392, 652], 'hand_f').joint('staff', [240, 784], null).joint('apron', J.W, 'pelvis');
  R.onGround(f, [[36, 142], [116, 300], [300, 442], [338, 392]], 790, { reach: 20 });
  // the staff on the ground behind everything: the bob at the left, the shaft running away under the knees
  U.limbTo(f, H, 'staff', [], [414, 200], [474, 786], [64, 760], [446, 782]); { const S1 = { at: [412, 166], to: [64, 757], turn: -80 }; R.clip(f, 'M0,600H86V820H0Z', () => H.seat(S1).put('staff', 34)); const q = [[76, 764], [442, 783]]; f.line(q, 12.4, INK, { straight: true }); f.line(q, 9.4, '#3a3c3e', { straight: true }); f.line(q.map(v => add(v, [0, 2.4])), 3, '#1c1d1f', { straight: true, op: 0.8 }); f.line(q.map(v => add(v, [0, -2.4])), 1.6, '#9a9c9e', { straight: true, op: 0.6 }); for (const u of [0.86, 0.94]) f.flat(ell(add(lerp(q[0], q[1], u), [0, 0]), 6, 2.6, 0, 8), '#5a3a22', { op: 0.6 }); { const e = q[1]; f.part([add(e, [-5, -7]), add(e, [4, -8]), add(e, [8, -3]), add(e, [16, -4]), add(e, [17, 1]), add(e, [8, 3]), add(e, [3, 7]), add(e, [-5, 7])].map(p => [...p, 1]), { fill: '#5a5c5e', inkW: 1.2, shade: 0.4, cast: false }); } }
  // the frame: the rope drum stood on its foot, the broken wheel above it; the driving weight set down beside it, its rope slack
  { const S = { at: [186, 443], to: [104, 789], turn: 2 }; R.clip(f, poly(R.where(S), [[100, 250], [330, 250], [330, 446], [150, 446], [100, 446]]), () => H.seat(S).put('frame', 0)); }
  U.soft(f, [[118, 640], [146, 620], [156, 700], [150, 780], [126, 780], [120, 710]], 0.45, 4);
  // far leg: knee up, the bare shin and its low wrap out of the hem
  { const i0 = f.out.length; U.limbTo(f, H, 'shin_f', [4], ST.KF, ST.AF, J.KF, J.AF); toes(f, 'f', H, [5, 6], ST.AF, J.AF, 0); shade(f, i0, 0.2); }
  f.bone('skirt'); { const Q = [BP([330, 474]), [276, 676], [304, 638], [328, 626], [348, 634], [358, 660], [362, 700], [362, 716], [340, 724], [318, 730], [290, 726], [262, 740]], d = f.part(Q, wool(f, { fill: mix(robe, '#000', 0.08) })); R.clip(f, d, () => { V2.plane(f, [[290, 670], [312, 640], [334, 634], [344, 648], [322, 662], [300, 696]], VC, 0.28); V2.fold(f, [[340, 642], [346, 680], [348, 722]], 11, VC, { open: 1 }); V2.fold(f, [[318, 652], [316, 692], [320, 728]], 12, VC, { open: 1 }); f.flat([[262, 700], [300, 690], [306, 740], [256, 746]], VC.dd, { op: 0.45 }); }); }
  // near leg, out along the ground, wound to the knee
  U.limbTo(f, H, 'shin_n', [2], ST.KN, ST.AN, J.KN, J.AN); toes(f, 'n', H, [3, 7], ST.AN, J.AN, -72);
  H.seat(body).put('torso', 11);
  { const Q = [BP([226, 466]), BP([296, 480]), BP([352, 474]), [292, 694], [326, 690], [360, 704], [388, 718], [392, 736], [380, 754], [362, 762], [338, 766], [316, 778], [286, 782], [252, 791], [214, 785], [178, 791], [146, 786], [126, 788], [118, 770], [128, 748]];
    f.bone('skirt'); const d = f.part(Q, wool(f, { maxShade: 14 }));
    R.clip(f, d, () => { V2.plane(f, [[260, 706], [320, 696], [362, 712], [380, 726], [330, 726], [270, 728]], VC, 0.24); V2.fold(f, [[376, 718], [380, 738], [368, 760]], 9, VC, { open: 1 }); V2.fold(f, [[350, 716], [346, 744], [330, 768]], 11, VC, { open: 1 }); V2.fold(f, [[222, 742], [216, 766], [198, 790]], 13, VC, { open: 1 }); V2.fold(f, [[180, 744], [170, 768], [156, 788]], 12, VC, { open: 1 }); V2.fold(f, [[148, 744], [142, 768], [132, 788]], 9, VC, { open: 1 }); mud(f, [[100, 776], [200, 774], [280, 768], [340, 756], [396, 742], [396, 800], [100, 800]]); }); }
  // the leather apron over the near thigh, its pocket of files
  { const c = V2.dye('#5a3e24', { d: '#1e140a', l: '#b08a58' }), Q = [BP([238, 462]), BP([300, 480]), BP([346, 472]), [288, 696], [322, 688], [350, 700], [364, 718], [358, 738], [336, 750], [308, 754], [284, 764], [254, 768], [226, 764], [206, 752], [190, 738]]; f.bone('apron'); const d = f.part(Q, V2.wool(f, c, { maxShade: 12, inkHeavy: 3.4, tex: T('mottle'), texOp: 0.55 }));
    R.clip(f, d, () => { V2.plane(f, [[232, 722], [290, 704], [334, 700], [346, 716], [296, 726], [240, 742]], c, 0.3); V2.fold(f, [[340, 700], [346, 720], [334, 748]], 9, c, { open: 1 }); V2.fold(f, [[222, 730], [230, 748], [226, 766]], 10, c, { open: 1 }); V2.crease(f, [[236, 716], [262, 722], [292, 706]], 3); f.flat([[196, 750], [260, 752], [330, 738], [366, 720], [366, 760], [200, 780]], '#160e06', { op: 0.3 }); });
    f.stitches([[356, 734], [334, 744], [307, 748], [283, 758], [254, 762], [227, 758], [208, 747]], '#c8a878', 1);
    const pk = [[254, 724, 1], [306, 712, 1], [312, 742, 1], [262, 754, 1]]; for (const [a, b, col] of [[[266, 726], [262, 700], '#8a6a44'], [[280, 722], [279, 694], '#6a4a2c'], [[292, 720], [296, 698], '#8a8c8e']]) { f.line([a, b], 7, INK); f.line([a, b], 4.4, col); f.line([a, b].map(q => add(q, [-1, 0])), 1, mix(col, '#fff', 0.45), { op: 0.7 }); } f.part(pk, { fill: '#6a4a2c', tex: T('mottle'), texOp: 0.5, inkW: 1.4, inkHeavy: 2.4, cast: false, shade: 0.35 }); f.stitches([[257, 728], [265, 750], [309, 739]], '#c8a878', 1); }
  R.clip(f, poly(BP, [[210, 456], [372, 456], [372, 484], [392, 484], [392, 560], [340, 560], [340, 490], [210, 490]]), () => H.seat(body).put('torso', 16, 18));
  H.seat({ at: [236, 480], to: BP([246, 482]), turn: -84 }); { const S = R.where({ at: [236, 480], to: BP([246, 482]), turn: -84 }); R.clip(f, poly(S, [[170, 470], [290, 470], [290, 610], [170, 610]]), () => H.put('skirt', 17)); }
  // the driving weight, on its own foot before the drum
  { const S = { at: [184, 577], to: [82, 790], turn: 0 }; U.soft(f, [[48, 784], [124, 782], [128, 792], [46, 793]], 0.6, 2.4); R.clip(f, poly(R.where(S), [[146, 474], [222, 474], [222, 582], [146, 582]]), () => H.seat(S).put('frame', 0)); R.rope(f, [[81, 690], [94, 668], [104, 700], [102, 740], [116, 770], [134, 784], [152, 788]], 4, '#8a7650'); }
  // far arm over the knee, the hourglass hanging from the fingers
  const doneF = wideArm(f, 'f', J.SF, J.EF, J.WF, [36, 38, 38, 38, 36], { col: mix(robe, '#000', 0.16), skin: skinF, t: 0.3 }); f.bone('hand_f'); hand(f, J.WF, { side: 'L', L: 72, dir: 20, back: 78, skin: skinF, flex: [[26, 34, 20], [30, 38, 22], [36, 42, 24], [42, 46, 26]], spread: 5, thumb: { a: 38, t: 26, b1: 10, b2: 10 }, on: [2, 5, 0.5] }); doneF(); H.seat({ at: [458, 392], to: [392, 654], turn: 0 }).put('hourglass', 35);
  H.seat(head).put('head', 1, 25);
  H.seat(body).put('cape', 28); wideArm(f, 'n', J.SN, J.EN, J.WN, [46, 48, 46, 46, 42], { t: 0.36 })(); foreOver(f, J.EN, J.WN, 0.36, 42);
  R.clip(f, 'M90,540H196V640L186,664L172,690L90,700Z', () => H.seat(body).put('cape', 28));   // the cape lies over the shoulder, the forearm comes up before it
  // the dial at the ear, held by its lower edge
  { f.bone('dial'); const S = { at: [312, 397], to: add(ck, [-3, 14]), turn: -14 }; R.clip(f, poly(R.where(S), [[280, 322], [346, 322], [346, 402], [280, 402]]), () => H.seat(S).put('dial', 29)); }
  f.bone('hand_n'); hand(f, ck, HN_);
  return f;
}
// ---- THE FATEBINDER: sat back on the heels, the chained ledger open over the knees for a desk; the quill goes along the line, the other hand holds the leaf down
function fatebinder() {
  const f = base(756), T = n => n + 756, st = path('fatebinder'), body = { at: P0, to: [196, 690], turn: 13 }, H = R.from(f, st, body), BP = R.where(body), nk = BP(NK), head = { at: NK, to: nk, turn: 24 };
  const bk = (u, v) => { const h = (v < 0.5 ? Math.sin(Math.PI * Math.pow(v / 0.5, 0.75)) : Math.sin(Math.PI * Math.pow((1 - v) / 0.5, 0.75))) * 6.5; return [264 + 104 * u + 34 * v, 706 + 15 * u - 33 * v - h]; }, tip = bk(0.42, 0.24);
  const HN_ = { side: 'R', L: 74, dir: 44, back: 98, skin, flex: [[34, 40, 12], [44, 46, 20], [58, 60, 34], [68, 64, 36]], spread: 3, thumb: { touch: 'index' }, anchor: 'pinch' }, pn = add(tip, [-6, -20]), gn = hand(f, pn, Object.assign({ dry: true }, HN_));
  const J = { P: [196, 690], W: BP([296, 476]), neck: nk, SN: BP([262, 352]), SF: BP([352, 346]), HN: [198, 702], KN: [318, 756], AN: [192, 776], HF: [216, 696], KF: [342, 750], AF: [226, 774] };
  J.WN = gn.wrist; J.EN = [216, 650]; J.EF = [326, 624]; J.WF = [352, 654];
  joints(f, J); f.joint('back', BP([252, 400]), 'torso').joint('quill', pn, 'hand_n').joint('ledger', [310, 712], null).joint('hourglass', [262, 676], 'forearm_n');
  R.onGround(f, [[56, 190], [100, 350], [320, 424]], 790, { reach: 56 });
  H.seat(body).put('back', 0); H.seat(head).put('head', 1);
  f.bone('foot_n'); RA.soleFoot(f, [82, 776], skin, { k: 0.94 });
  // far knee, the robe over it, its pale charted lining turned up along the edge on the ground
  f.bone('skirt'); { const Q = [BP([330, 470]), [330, 704], [368, 722], [390, 744], [396, 768], [390, 787], [356, 790], [318, 788], [290, 740]], d = f.part(Q, wool(f, { fill: mix(robe, '#000', 0.1) })); R.clip(f, d, () => { V2.plane(f, [[336, 714], [364, 726], [380, 744], [364, 744], [340, 730]], VC, 0.24); V2.fold(f, [[372, 732], [382, 760], [376, 788]], 10, VC, { open: 1 }); mud(f, [[280, 774], [400, 766], [400, 800], [280, 800]]); });
    const q = [[372, 734], [384, 744], [394, 758], [402, 774], [414, 784], [406, 791], [390, 789], [384, 770], [374, 750]], e = f.part(q, V2.wool(f, LC, { maxShade: 6, inkHeavy: 2.6 })); R.clip(f, e, () => { V2.fold(f, [[380, 742], [392, 766], [398, 790]], 5, LC, { open: 1 }); stars(f, [[386, 754], [396, 772], [402, 783]]); f.flat([[360, 780], [440, 777], [440, 796], [360, 796]], '#3a2a18', { op: 0.35 }); }); }
  H.seat(body).put('torso', 10, 14, 16);
  // the near half of the robe: over the thigh to the knee, and back over the heels
  { const Q = [BP([226, 478]), BP([262, 488]), BP([318, 490]), [280, 700], [312, 716], [338, 736], [348, 758], [340, 778], [320, 789], [286, 785], [254, 791], [220, 785], [184, 791], [156, 785], [134, 790], [112, 786], [98, 768], [94, 742], [104, 712], [122, 684]], d = f.part(Q, wool(f, { maxShade: 16 }));
    R.clip(f, d, () => { V2.plane(f, [[196, 700], [246, 700], [304, 728], [332, 748], [296, 750], [232, 728]], VC, 0.26); V2.plane(f, [[106, 724], [130, 694], [150, 706], [142, 748], [116, 766]], VC, 0.26); V2.fold(f, [[132, 700], [118, 740], [120, 786]], 11, VC, { open: 1 }); f.flat([[190, 742], [260, 756], [320, 768], [330, 792], [190, 792]], VC.dd, { op: 0.28 });
      V2.fold(f, [[322, 734], [332, 758], [322, 788]], 10, VC, { open: 1 }); V2.fold(f, [[292, 730], [294, 760], [280, 788]], 13, VC, { open: 1 }); V2.fold(f, [[252, 718], [250, 756], [232, 788]], 14, VC, { open: 1 }); V2.fold(f, [[212, 706], [204, 752], [186, 790]], 15, VC, { open: 1 }); V2.fold(f, [[168, 694], [162, 744], [146, 788]], 13, VC, { open: 1 }); V2.crease(f, [[284, 754], [312, 760], [336, 754]], 2.8); V2.crease(f, [[150, 704], [184, 716], [220, 712]], 3);
      mud(f, [[110, 774], [200, 770], [280, 776], [350, 764], [350, 800], [110, 800]]); }); }
  // the written linen over the lap and down before the knees
  { const Q = [BP([284, 478]), BP([356, 474]), [300, 694], [340, 712], [360, 732], [366, 752], [362, 772], [366, 786], [350, 782], [338, 789], [324, 783], [326, 762], [318, 744], [296, 728], [262, 712]], d = f.part(Q, V2.wool(f, LC, { maxShade: 9, inkHeavy: 3 }));
    R.clip(f, d, () => { V2.fold(f, [[338, 716], [350, 746], [350, 786]], 10, LC, { open: 1 }); V2.fold(f, [[318, 712], [334, 744], [334, 788]], 8, LC, { open: 1 }); for (const y of [752, 761, 773]) KR.penScript(f, [[326, y], [344, y + 2], [366, y - 1]], 4, rubric); f.flat([[318, 778], [370, 774], [370, 796], [318, 796]], '#3a2a18', { op: 0.35 }); }); }
  R.clip(f, poly(BP, [[210, 456], [376, 456], [376, 560], [330, 560], [330, 490], [210, 490]]), () => H.seat(body).put('torso', 17)); { const S = { at: [296, 478], to: BP([286, 482]), turn: 8 }; R.clip(f, poly(R.where(S), [[276, 462], [322, 462], [322, 590], [276, 590]]), () => H.seat(S).put('penner', 18)); }
  // the ledger, open: boards with iron corners, two swelling leaves of parchment, seals on their tags over the near edge
  { f.bone('ledger'); const e = (u0, v0, u1, v1, n = 8) => Array.from({ length: n + 1 }, (_, i) => bk(u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n)), hide = '#4a2c20';
    U.soft(f, [[258, 716], [372, 732], [366, 752], [262, 738]], 0.5, 3.4);
    for (const [u, l] of [[0.16, 30], [0.34, 40], [0.5, 27]]) { const a = add(bk(u, 0), [0, 10]), b = add(a, [1, l]); f.line([a, b], 6.4, INK, { straight: true }); f.line([a, b], 4, '#cfc0a0', { straight: true }); f.part(ell(add(b, [0, 5]), 7, 7.6, 0, 12), { fill: '#8a2418', inkW: 1.3, inkHeavy: 2, shade: 0.4, cast: false }); f.line([add(b, [-3.4, 5]), add(b, [3.4, 5])], 1.2, '#4a0e0a', { straight: true }); f.line([add(b, [0, 1]), add(b, [0, 9.4])], 1.2, '#4a0e0a', { straight: true }); }
    const P = q => [264 + 104 * q[0] + 34 * q[1], 706 + 15 * q[0] - 33 * q[1]], bd = [[-0.05, -0.08], [1.04, -0.08], [1.04, 1.08], [-0.05, 1.08]].map(P);
    f.part([[...bd[0], 1], [...add(bd[0], [0, 9]), 1], [...add(bd[1], [0, 9]), 1], [...bd[1], 1], [...bd[2], 1], [...bd[3], 1]], { fill: hide, tex: T('mottle'), texOp: 0.5, inkW: 1.6, inkHeavy: 3, shade: 0.4 }); f.line([bd[0], bd[1]], 1.2, '#8a5a40', { op: 0.8, straight: true });
    for (const [a, sx] of [[bd[0], 1], [bd[1], -1]]) { f.part([[...a, 1], [...add(a, [sx * 15, sx * 2.2]), 1], [...add(a, [sx * 13, sx * 2 + 9]), 1], [...add(a, [0, 9]), 1]], { fill: '#5a5c5e', inkW: 1.2, shade: 0.35, cast: false }); f.rivet(add(a, [sx * 6, sx + 4.6]), 1.7, '#a8aaac'); }
    // the block of leaves under the open ones, then the two pages
    const nr = e(0, 0, 1, 0); f.part([...nr, ...nr.slice().reverse().map(q => add(q, [0, 6.5]))].map(q => [...q, 1]), { fill: '#b8a888', inkW: 1.2, inkHeavy: 1.8, shade: 0.2, cast: false, hatch: false }); for (const k of [2.2, 4.4]) f.line(nr.map(q => add(q, [0, k])), 0.7, '#6a5a44', { op: 0.8 });
    const pg = (v0, v1) => [...e(0, v0, 0, v1), ...e(0, v1, 1, v1), ...e(1, v1, 1, v0), ...e(1, v0, 0, v0)]; f.part(pg(0.5, 1), { fill: '#cbbc98', shade: 0.25, maxShade: 6, inkW: 1.3, cast: false, hatch: false, tex: T('mottle'), texOp: 0.35, k: 0.4 }); f.part(pg(0, 0.5), { fill: '#d8caa6', shade: 0.2, maxShade: 5, inkW: 1.4, cast: false, hatch: false, tex: T('mottle'), texOp: 0.35, k: 0.4 });
    f.stroke(e(0, 0.5, 1, 0.5), 4, '#3a2a20', { op: 0.75 }); for (let u = 0.08; u < 0.44; u += 0.075) { const l = e(u, 0.06, u, 0.44, 7).map((q, i) => add(q, [(i % 2 ? 1.1 : -1.1), 0])); f.line(l, 1.1, rubric, { op: 0.85 }); } for (let u = 0.1; u < 0.95; u += 0.085) { const l = e(u, 0.58, u, 0.93, 7).map((q, i) => add(q, [(i % 2 ? 1 : -1), 0])); f.line(l, 1, '#5a3a30', { op: 0.65 }); } }
  RA.chain(f, [BP([252, 484]), [196, 712], [226, 730], [250, 724], [262, 712]], 4.4, { cast: true });
  // far arm: the palm on the far leaf
  const doneF = wideArm(f, 'f', J.SF, J.EF, J.WF, [36, 40, 38, 36, 34], { col: mix(robe, '#000', 0.16), skin: skinF, t: 0.42 }); f.bone('hand_f'); hand(f, J.WF, { side: 'L', L: 70, dir: 44, back: 66, skin: skinF, flex: [[14, 16, 8], [16, 18, 10], [18, 20, 12], [22, 22, 12]], spread: 7, thumb: { a: 46, t: 12, b1: 6, b2: 6 }, on: [-1, 3, 0.5] }); doneF();
  H.seat(head).put('head', 25);
  const doneN = wideArm(f, 'n', J.SN, J.EN, J.WN, [46, 50, 46, 44, 40], { t: 0.5 }); doneN(); H.seat({ at: [386, 390], to: [252, 668], turn: 0 }); { const S = R.where({ at: [386, 390], to: [252, 668], turn: 0 }); R.clip(f, poly(S, [[360, 376], [420, 376], [420, 470], [360, 470]]), () => H.put('hourglass', 35)); }
  H.seat(body).put('cape', 28);
  // the quill between thumb and fingers, its nib on the line
  f.bone('hand_n'); hand(f, pn, Object.assign({}, HN_, { zThing: -0.06, thing: () => { f.bone('quill'); const S = { at: [426, 407], to: tip, turn: -4 }; R.clip(f, poly(R.where(S), [[360, 250], [440, 250], [440, 396], [429, 409], [360, 409]]), () => H.seat(S).put('quill', 34)); f.part([add(tip, [-6.4, -13]), add(tip, [-0.6, -14]), add(tip, [1.4, -5]), [...add(tip, [1.6, 1.6]), 1], add(tip, [-2.6, -4.6])], { fill: '#3a2018', inkW: 1, cast: false, hatch: false }); f.bone('hand_n'); } }));
  return f;
}
module.exports = { heroes: [
  { key: 'oracle', name: 'The Oracle, resting', w: 600, h: 820, build: oracle, standing: own },
  { key: 'oracle__augur', name: 'The Augur, resting', w: 600, h: 820, build: augur, standing: path('augur') },
  { key: 'oracle__chronomancer', name: 'The Chronomancer, resting', w: 600, h: 820, build: chronomancer, standing: path('chronomancer') },
  { key: 'oracle__fatebinder', name: 'The Fatebinder, resting', w: 600, h: 820, build: fatebinder, standing: path('fatebinder') },
] };
