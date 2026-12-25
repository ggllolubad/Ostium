// BROTHER FENN, THE ALMONER (abbey keeper), drawn again 2026-12-22 to art/process/GRADING.md. Two pictures of one man:
//   'yard'     beside his stall in the cold, taking stock: the day ledger open along his near forearm, the quill in the far
//              hand picking out the crates as he counts them under his breath
//   'counter'  leaning his weight on the almonry's counter, near hand spread on the ledger, the quill over the next line,
//              looking up over his spectacles at whoever has come in (mirrored in the game)
// Bible: round, 0.95, soft hands; a habit of better wool than anyone's, dyed a shade darker, fur at the cuffs; a fat purse and
// a board of beads; spectacles on a cord; a seal ring; an inked thumb; glossy tonsure, double chin, cheerful mouth, small
// counting eyes. Silhouette: an egg on small feet, narrow at the shoulder, widest at the belt that rides under his belly.
// 3D: faces screen-right, breast to us: near arm is his right. In the yard the ledger lies along that forearm with its spine
// down the middle, near leaf falling toward us, far leaf away; palm up underneath, thumb over the near leaf. The far (left)
// arm comes past the belly's edge. In the counter picture the elbows and forearms lie on the top (y 458 to 506 of the canvas),
// everything lower is behind it; art/abbey_mock/props_bake.py splits that picture by bone name (arm_*, hand_* lie over the top).
'use strict';
const Q = require('./kit_keep2');
const { nape, pressHand, behindTable } = require('./kit_keep3');
const { KK, V2, T2, K, E, B, INK, split, side, T, folds, on, plane, face, neck, flatHand, skinLook, rope, belt, ropeEnd, ropeKnot, hide, wool, breath, furRoll, locks, shoe, hoseLeg, quill } = Q;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, norm, Fig } = E;
const { clipTo, inkedFinger } = T2;
const HAB = V2.dye('#5b4130', { l: '#a08462' }), HABD = V2.dye('#47331f' && '#46332a', { l: '#86694e' }), SCAP = V2.dye('#2a2626', { l: '#5c5450' }), FUR = '#8a7258';
const SK = { skin: '#d39c80', shade: '#87503f', light: '#f6d6b8', warm: '#bb4a3c', cool: '#5a4450', lip: '#9c4a40' };

function head(f, HC, H, hA, NB, o) {
  f.bone('head');
  const h0 = frame(HC, hA, H);
  nape(f, h0, NB[0], NB[1], SK, { top: [-0.4, 0.1], under: [0.16, 0.56], fat: 1 });
  // the second chin, a soft roll between jaw and collar
  on(f, h0([[0.27, 0.42], [0.25, 0.54], [0.15, 0.62], [0.0, 0.62], [-0.15, 0.54], [-0.26, 0.38], [-0.2, 0.24], [0.05, 0.36]]), { fill: SK.skin, shadow: SK.shade, light: SK.light, shade: 0.34, maxShade: 8, inkW: 1.4, inkHeavy: 2.8, tex: T(f, 'mottle'), texOp: 0.3, hatch: false }, () => { f.flat(h0([[-0.3, 0.2], [0.05, 0.36], [0.24, 0.44], [0.3, 0.52], [0.1, 0.52], [-0.12, 0.42], [-0.3, 0.34]]), SK.shade, { op: 0.7 }); for (let i = 0; i < 8; i++) f.line(h0([[-0.2 + i * 0.055, 0.34 + i * 0.012], [-0.16 + i * 0.055, 0.44 + i * 0.012], [-0.1 + i * 0.055, 0.52 + i * 0.01]]), 1.1, INK, { op: 0.4 }); });
  const hf = face(f, HC, H, hA, Object.assign({}, SK, { iris: '#54503a', brow: '#5c4432', browGrey: '#a08a70', browW: 1.05, browUp: o.up || 0, jaw: 0.16, jowl: 0.055, fat: true, nose: 'bulb', noseRed: 0.42, lid: o.lid ?? 0.03, sock: 0.24, bags: 0.62, mouth: o.mouth, mouthW: 0.014, lips: 1.25, lipOut: 0.004, chin: [-0.02, 0.0], age: 1.6, blush: 0.75, look: o.look,
    skull: [[0.262, -0.37], [0.2, -0.46], [0.06, -0.53], [-0.12, -0.56], [-0.3, -0.5], [-0.43, -0.36], [-0.48, -0.14], [-0.45, 0.06], [-0.37, 0.22], [-0.26, 0.3], [-0.12, 0.2], [0.05, -0.2]] }));
  // the crown, shaved this morning and shining: the light sits on it as a shape
  clipTo(f, h0([[0.262, -0.37], [0.2, -0.47], [0.06, -0.54], [-0.12, -0.57], [-0.3, -0.51], [-0.43, -0.37], [-0.44, -0.2], [0.0, -0.3]]), () => { hf.FL([[0.2, -0.42], [0.05, -0.49], [-0.12, -0.52], [-0.24, -0.48], [-0.1, -0.44], [0.08, -0.41]], '#fff0dc', 0.6); hf.FL([[0.1, -0.455], [-0.02, -0.49], [-0.11, -0.495], [-0.01, -0.465]], '#ffffff', 0.7); hf.FL([[-0.3, -0.5], [-0.46, -0.3], [-0.46, -0.14], [-0.34, -0.24], [-0.24, -0.4]], SK.shade, 0.5); for (let i = 0; i < 46; i++) { const p = [-0.42 + f.r() * 0.66, -0.52 + f.r() * 0.2]; f.flat(h0(ell(p, 0.005, 0.005, 0, 4)), '#5a4a44', { op: 0.4 }); } });
  hf.LN([[0.13, -0.505], [0.06, -0.53], [-0.12, -0.56], [-0.3, -0.5], [-0.43, -0.36], [-0.475, -0.2]], 1.9);
  // the corona: brown going grey, combed and a little oiled, curling at its ends
  const top = t => { const a = [[0.27, -0.33], [0.16, -0.365], [0.02, -0.37], [-0.14, -0.35], [-0.3, -0.3], [-0.41, -0.22], [-0.47, -0.1], [-0.46, 0.06]], k = t * 7, i = Math.min(6, k | 0); return lerp(a[i], a[i + 1], k - i); }, end = t => { const a = [[0.255, -0.27], [0.15, -0.28], [0.03, -0.22], [-0.09, -0.1], [-0.2, -0.13], [-0.32, 0.12], [-0.38, 0.24], [-0.36, 0.33]], k = t * 7, i = Math.min(6, k | 0); return lerp(a[i], a[i + 1], k - i); };
  f.flat(h0([...[0, 0.14, 0.28, 0.43, 0.57, 0.7, 0.85, 1].map(top), ...[1, 0.85, 0.7, 0.57, 0.43, 0.28, 0.14, 0].map(end)]), '#2a1c14');
  const cs = ['#6a4c36', '#7c5c42', '#57402e', '#95806a']; locks(f, h0, t => add(top(t), [-0.005, 0.03]), t => add(end(t), [-0.02, 0.0]), 30, cs, 0.05, 11, 0.014); locks(f, h0, top, t => lerp(top(t), end(t), 0.76), 34, cs, 0.046, 29, 0.014); f.line([0, 0.14, 0.28, 0.43, 0.57, 0.7, 0.85, 1].map(t => h0([add(top(t), [0, -0.004])])[0]), 1.2, INK, { op: 0.6 });
  // ear again over the hair behind it is not needed: the locks part round it. Counting lines, the red of good living
  hf.SF([[0.02, 0.06], [0.14, 0.05], [0.2, 0.12], [0.12, 0.2], [0.02, 0.18]], '#c23a30', 0.34); for (const l of [[[0.06, 0.09], [0.1, 0.11], [0.12, 0.15]], [[0.13, 0.08], [0.15, 0.12]], [[0.34, 0.07], [0.36, 0.1], [0.35, 0.13]]]) hf.LN(l, 0.8, '#a02c24', 0.55);
  // spectacles: two horn-framed rounds riveted at the bridge, low on the nose; the near glass turned to us, the far one edge-on
  const sy = o.specs ?? 0.05, c1 = [0.18, sy], c2 = [0.345, sy - 0.01];
  for (const [c, rx, ry] of [[c2, 0.03, 0.066], [c1, 0.068, 0.07]]) { const e = h0(ell(c, rx, ry, 0, 18)); f.flat(e, '#e8efe6', { op: 0.2 }); f.line([...e, e[0]], 3.9, INK); f.line([...e, e[0]], 1.9, '#7a5a34'); f.line(e.slice(9, 14), 1.1, '#d8b47c', { op: 0.9 }); }
  f.line(h0([[c1[0] - 0.045, c1[1] - 0.05], [c1[0] - 0.02, c1[1] - 0.062]]), 1.8, '#ffffff', { op: 0.85 }); f.line(h0([[c1[0] + 0.03, c1[1] + 0.05], [c1[0] + 0.05, c1[1] + 0.03]]), 1.2, '#ffffff', { op: 0.5 });
  { const a = h0([[c1[0] + 0.062, c1[1] - 0.03]])[0], m = h0([[0.288, sy - 0.07]])[0], b = h0([[c2[0] - 0.03, c2[1] - 0.03]])[0]; f.line([a, m, b], 4, INK); f.line([a, m, b], 2, '#7a5a34'); f.rivet(m, 1.7, '#b09a60'); }
  hf.cord = h0([[c1[0] - 0.08, c1[1] + 0.02]])[0];
  return hf;
}
// the spectacles' cord: from the rim back over the ear, and down behind it into the cowl
function cord(f, hf) { f.line([hf.cord, hf([[-0.02, -0.02]])[0], hf([[-0.12, -0.085]])[0], hf([[-0.17, -0.112]])[0]], 1.5, '#2a1c12'); f.line([hf([[-0.215, 0.12]])[0], hf([[-0.26, 0.26]])[0], hf([[-0.27, 0.42]])[0]], 1.4, '#2a1c12', { op: 0.85 }); }
// the cowl: its bag thrown back between the shoulders, the thick roll round the neck
function hoodBag(f, p) { f.bone('torso'); on(f, p, wool(f, HABD, { maxShade: 12, inkHeavy: 3.4 }), () => { const [a, b, c, d] = [p[0], p[2], p[4], p[6]]; folds(f, HABD, [[[lerp(a, b, 0.4), lerp(b, d, 0.3), lerp(c, d, 0.4)], 11, { grow: 0 }], [[lerp(a, b, 0.8), lerp(b, c, 0.5), lerp(c, d, 0.7)], 9, { grow: 0 }]]); }); }
function roll(f, U, ws) { f.bone('torso'); f.flat(V2.band(U.map(q => add(q, [2, 8])), ws), '#0c0808', { op: 0.45 }); on(f, V2.band(U, ws), wool(f, HABD, { maxShade: 9, inkHeavy: 3 }), () => { for (let i = 0; i < U.length - 1; i++) { const m = lerp(U[i], U[i + 1], 0.5), d = norm(sub(U[i + 1], U[i])), n = [-d[1], d[0]], w = ws[i] / 2; V2.fold(f, [add(m, add(mul(n, w), mul(d, -6))), m, add(m, add(mul(n, -w), mul(d, 6)))], 6, HABD, { grow: 0, op: 0.8 }); } }); }
// the cowl's cape: it lies over both shoulders and the tops of the sleeves, short in front, cut in one with the hood
function cape(f, p, hem, list) { f.bone('torso'); f.flat(p.map(q => add(q, [3, 9])), '#0c0808', { op: 0.35 }); on(f, p, wool(f, HABD, { maxShade: 15, inkHeavy: 3.6 }), () => { folds(f, HABD, list); }); f.line(hem, 1, HABD.l, { op: 0.6, dash: '4 3' }); }
// the far hand with its pen: index laid along the quill, thumb closing on it from below, the others folded into the palm
function penFist(f, M, tip, o = {}) {
  const s = M.s, sk = mix(SK.skin, SK.shade, 0.08), dk = mix(SK.skin, '#2a1210', 0.55), lt = SK.light;
  const N = tip, web = M([0.62, -0.42]), d = norm(sub(web, N)), Z = add(web, mul(d, o.len ?? 78));
  for (const j of [[[0.1, 0.52], [0.66, 0.62], [0.7, 0.28], [0.3, 0.2]], [[0.14, 0.24], [0.82, 0.32], [0.86, 0.0], [0.42, -0.06]]]) inkedFinger(f, j.map(M), s * 0.5, s * 0.4, mix(sk, SK.shade, 0.12), null);
  const pm = [[-1.15, -0.44], [-0.6, -0.62], [0.0, -0.76], [0.4, -0.66], [0.5, -0.3], [0.42, 0.2], [0.3, 0.62], [-0.2, 0.68], [-0.7, 0.54], [-1.15, 0.44]].map(M);
  on(f, pm, skinLook(f, sk, SK.shade, { inkW: 0, inkHeavy: 0, maxShade: 9 }), () => { plane(f, [[-1.0, -0.3], [-0.4, -0.5], [0.2, -0.56], [0.1, -0.1], [-0.6, 0.0]].map(M), lt, 0.34); for (const y of [-0.4, -0.05, 0.3]) f.stroke([[-0.5, y * 0.6], [-0.1, y * 0.85], [0.3, y]].map(M), s * 0.09, dk, { op: 0.45 }); });
  f.line(pm.slice(0, 4), 1.6, INK); f.line(pm.slice(5), 2.8, INK);
  quill(f, N, Z, o.w ?? 9, { vane: 0.5 });
  const g = [M([0.16, -0.5]), M([0.72, -0.86]), lerp(web, N, 0.3), lerp(web, N, 0.62)].map((q, i) => i > 1 ? add(q, mul(M([0, -1]).map((v, k) => v - M([0, 0])[k]), 0.13)) : q); inkedFinger(f, g, s * 0.52, s * 0.36, SK.skin, o.ink, { nail: true });
  inkedFinger(f, [M([-0.42, -0.1]), M([0.1, -0.16]), M([0.56, -0.2]), add(lerp(web, N, 0.36), mul(norm(sub(M([0, 1]), M([0, 0]))), s * 0.22))], s * 0.56, s * 0.4, SK.skin, '#2a2430', { nail: true });
}
function purse(f, x, y) {
  f.bone('purse'); const P = (u, v, c) => c ? [x + u, y + v, 1] : [x + u, y + v], c = V2.dye('#6a4226');
  f.line([P(-7, -12), P(-3, 6)], 5, INK); f.line([P(9, -12), P(4, 6)], 5, INK); f.line([P(-7, -12), P(-3, 6)], 2.8, '#5a3e28'); f.line([P(9, -12), P(4, 6)], 2.8, '#5a3e28');
  on(f, [P(-9, 10), P(-15, 24), P(-26, 40), P(-30, 60), P(-22, 78), P(-4, 85), P(14, 84), P(28, 72), P(31, 54), P(24, 36), P(12, 22), P(8, 10)], hide(f, '#6a4226', { maxShade: 13, inkHeavy: 3.6 }), () => {
    folds(f, c, [[[P(-5, 12), P(-10, 30), P(-20, 48)], 8, {}], [[P(1, 12), P(2, 32), P(-2, 52)], 8, {}], [[P(6, 12), P(12, 30), P(20, 44)], 8, {}]]);
    for (const [u, v] of [[-14, 62], [4, 70], [16, 56], [-2, 54]]) { f.stroke([P(u - 9, v + 3), P(u - 3, v - 6), P(u + 7, v - 4)], 2.6, c.l, { op: 0.6 }); f.stroke([P(u - 7, v + 6), P(u + 2, v + 8), P(u + 9, v + 2)], 2.6, c.dd, { op: 0.6 }); }   // coin pressing through from inside
  });
  f.part([P(-13, 4), P(-5, -1), P(5, -1), P(12, 4), P(9, 12), P(0, 14), P(-10, 12)], hide(f, '#7c5232', { maxShade: 4, inkHeavy: 2.4 })); for (const u of [-7, -2, 3, 8]) f.line([P(u, 1), P(u * 0.9, 12)], 1.3, INK, { op: 0.7 });
  f.line([P(-11, 12), P(0, 15), P(9, 12)], 3.6, INK); f.line([P(-11, 12), P(0, 15), P(9, 12)], 1.9, '#b89a62'); f.line([P(2, 15), P(6, 26), P(3, 36)], 1.7, '#b89a62');
}
function beads(f, x, y, a) {   // his counting board: four wires of bone and jet beads in an oak frame, hung by a thong
  f.bone('beads'); const F = frame([x, y], a, 1); f.line(F([[0, -16], [-9, 2]]), 2, '#2a1c12'); f.line(F([[0, -16], [9, 2]]), 2, '#2a1c12');
  f.part(F([[-20, 0, 1], [20, 0, 1], [20, 58, 1], [-20, 58, 1]]), { fill: '#1e1612', shade: 0.2, inkW: 1.4, inkHeavy: 2, hatch: false });
  for (let r = 0; r < 4; r++) { const v = 11 + r * 12.4; f.line(F([[-17, v], [17, v]]), 1.4, '#a09a8c', { straight: true }); const n = [3, 1, 4, 2][r]; for (let k = 0; k < 6; k++) { const u = k < n ? -14 + k * 5 : 14 - (5 - k) * 5; f.part(F([[u - 2.1, v - 4], [u + 2.1, v - 4], [u + 2.5, v], [u + 2.1, v + 4], [u - 2.1, v + 4], [u - 2.5, v]]), { fill: r === 3 ? '#7a2a1e' : '#e0d3b4', shade: 0.4, maxShade: 2, inkW: 0.9, inkHeavy: 1.2, cast: false, hatch: false }); } }
  for (const q of [[[-21, -2, 1], [21, -2, 1], [21, 5, 1], [-21, 5, 1]], [[-21, 53, 1], [21, 53, 1], [21, 61, 1], [-21, 61, 1]], [[-22, -2, 1], [-16, -2, 1], [-16, 61, 1], [-22, 61, 1]], [[16, -2, 1], [22, -2, 1], [22, 61, 1], [16, 61, 1]]]) f.part(F(q), hide(f, '#7a5634', { tex: T(f, 'wood'), maxShade: 2, inkW: 1.3, inkHeavy: 1.9, cast: false }));
}

function yard() {
  const f = new Fig(KK.KB(1705, { light: [0.6, -0.8], keyTint: '#ffcf90', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 716 }));
  const H = 96, HC = [350, 260], NB = [[282, 318], [350, 336]], hA = 0.04;
  const SN = [270, 346], EN = [268, 446], WN = [346, 470], SF = [374, 344], EF = [424, 412], WF = [470, 378], GF = [486, 368];
  const WB = [308, 516], dW = [0, 1], AF = [352, 760], AN = [262, 762];
  f.joint('pelvis', [306, 530]).joint('torso', WB, 'pelvis').joint('head', [318, 306], 'torso').joint('skirt', WB, 'pelvis').joint('robe_back', [262, 322], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('ledger', [366, 450], 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_f', [340, 540], 'pelvis').joint('shin_f', [346, 650], 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', [272, 540], 'pelvis').joint('shin_n', [266, 652], 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('purse', [246, 516], 'pelvis').joint('beads', [292, 530], 'pelvis');

  // ---- back of the scapular; the far arm, whole, behind his front; legs and shoes
  f.bone('robe_back');
  on(f, [[266, 318], [236, 338], [220, 380], [210, 450], [202, 540], [194, 640], [186, 716], [194, 738], [210, 730], [224, 640], [232, 500], [250, 380]], wool(f, SCAP, { maxShade: 9 }), () => folds(f, SCAP, [[[[230, 372], [214, 480], [198, 730]], 11, { open: 1 }]]));
  hoseLeg(f, '_f', [340, 540], [346, 650], AF, '#4a3e34'); shoe(f, AF, '_f', 44, '#3a2619', { strap: true });
  hoseLeg(f, '_n', [272, 540], [266, 652], AN, '#54463a'); shoe(f, AN, '_n', 44, '#4a3020', { strap: true });
  T2.setSleeve(f, SF, EF, lerp(EF, WF, 0.92), [54, 58, 58, 56, 50], HABD.c, ['upperarm_f', 'forearm_f'], split, side, { full: 0.62 });
  f.bone('hand_f'); { const M0 = frame(GF, Math.atan2(GF[1] - EF[1], GF[0] - EF[0]), 20), M = p => M0([p])[0]; M.s = 20; penFist(f, M, [556, 330], { len: 84, w: 9.5 }); }
  f.bone('forearm_f'); { const d = norm(sub(WF, EF)), n = [-d[1], d[0]], c = lerp(EF, WF, 0.8); furRoll(f, add(c, mul(n, 27)), add(c, mul(n, -27)), 19, d, FUR, { seed: 5, dark: 'a' }); }

  // ---- the skirt: falls straight from the widest of him, heavy, pulled a little to the near side by the purse
  f.bone('skirt');
  const sk = [[212, 494], [205, 536], [204, 590], [206, 660], [202, 722], [198, 746, 1], [212, 753], [228, 744], [246, 752], [262, 745], [282, 755], [304, 747], [324, 757], [346, 748], [366, 756], [386, 748], [404, 751, 1], [405, 700], [406, 630], [414, 560], [428, 500], [300, 490]];
  on(f, sk, wool(f, HAB, { maxShade: 26, inkHeavy: 4 }), () => {
    plane(f, [[226, 560], [250, 566], [252, 640], [238, 720], [218, 724], [220, 640]], HAB.l, 0.24); plane(f, [[392, 540], [420, 520], [420, 760], [396, 760], [388, 640]], '#0e090c', 0.4); plane(f, [[206, 520], [300, 556], [420, 526], [420, 556], [330, 586], [206, 556]], '#0e090c', 0.36);   // the belly's shade
    folds(f, HAB, [[[[224, 526], [220, 620], [212, 752]], 15, { open: 1 }], [[[246, 540], [256, 630], [248, 754]], 21, { open: 1 }], [[[276, 560], [292, 660], [284, 756]], 14, { open: 1 }], [[[318, 600], [308, 680], [304, 750]], 17, { open: 1 }], [[[414, 536], [388, 600], [370, 756]], 20, { open: 1 }], [[[424, 530], [406, 620], [398, 750]], 12, { open: 1 }], [[[222, 690], [240, 704], [264, 700]], 9, { grow: 0, op: 0.6 }], [[[268, 712], [290, 722], [312, 714]], 9, { grow: 0, op: 0.6 }], [[[238, 536], [238, 570], [230, 600]], 8, { grow: -0.4 }], [[[268, 546], [268, 580], [262, 612]], 8, { grow: -0.4 }], [[[340, 550], [342, 586], [346, 620]], 8, { grow: -0.4 }]]);
    const m = []; for (let x = 180; x <= 424; x += 12) m.push([x, 726 + (f.r() - 0.5) * 14, 1]); f.flat([...m, [430, 770, 1], [176, 770, 1]], '#2c2014', { op: 0.5 }); for (let i = 0; i < 18; i++) f.flat(ell([196 + f.r() * 210, 704 + f.r() * 26], 1.4 + f.r() * 2.2, 1 + f.r() * 1.4, f.r(), 6), '#33261a', { op: 0.6 });
  });
  f.line([[200, 739], [212, 745], [228, 736], [246, 744], [262, 737], [282, 747], [304, 739], [324, 749], [346, 740], [366, 748], [386, 740], [403, 743]], 1, HAB.l, { op: 0.5, dash: '4 3' });
  // the scapular's front, below the belt
  on(f, [[318, 520], [384, 520], [382, 600], [378, 680], [380, 734, 1], [362, 740], [344, 734], [322, 740, 1], [322, 680], [318, 600]], wool(f, SCAP, { maxShade: 11, inkHeavy: 3 }), () => { folds(f, SCAP, [[[[336, 548], [342, 640], [338, 738]], 12, { open: 1 }], [[[374, 546], [364, 640], [362, 740]], 13, { open: 1 }]]); });

  // ---- the trunk: small shoulders sliding into a great smooth belly; the wool strains there and hangs slack above it
  f.bone('torso');
  const tr = [[306, 304], [276, 310], [250, 326], [234, 356], [224, 400], [214, 446], [209, 488], [214, 516], [242, 530], [282, 540], [330, 542], [376, 536], [414, 524], [434, 498], [440, 462], [432, 420], [412, 378], [388, 342], [362, 316], [334, 304]];
  on(f, tr, wool(f, HAB, { maxShade: 28, inkHeavy: 4 }), () => {
    plane(f, [[318, 420, 1], [360, 410], [392, 432], [404, 466, 1], [392, 500], [356, 512], [322, 500, 1], [308, 458]], HAB.l, 0.22); plane(f, [[346, 428, 1], [376, 432], [390, 460, 1], [376, 482], [350, 476, 1], [338, 452]], HAB.l, 0.22);
    plane(f, [[210, 480], [250, 500], [330, 524], [430, 490], [430, 560], [210, 560]], '#0e090c', 0.42); plane(f, [[412, 380], [434, 430], [434, 500], [412, 522], [418, 460]], '#0e090c', 0.34);
    folds(f, HAB, [[[[284, 330], [308, 372], [350, 396]], 13, { grow: 0 }], [[[268, 356], [298, 402], [336, 420]], 12, { grow: 0, op: 0.8 }], [[[386, 350], [382, 376], [364, 394]], 11, { grow: 0 }], [[[236, 400], [236, 450], [246, 520]], 13, {}], [[[262, 470], [272, 500], [286, 536]], 10, {}], [[[420, 470], [404, 502], [380, 524]], 11, { grow: 0 }]]);
  });
  on(f, [[318, 310], [362, 312], [384, 350], [394, 410], [398, 460], [392, 510], [382, 538], [322, 541], [326, 500], [328, 450], [324, 396], [316, 350]], wool(f, SCAP, { maxShade: 14, inkHeavy: 3 }), () => { plane(f, [[342, 420, 1], [372, 422], [382, 458, 1], [370, 492], [344, 494, 1], [336, 456]], SCAP.l, 0.3); folds(f, SCAP, [[[[334, 326], [350, 362], [376, 380]], 10, { grow: 0 }], [[[330, 400], [334, 460], [336, 536]], 9, {}], [[[386, 480], [378, 512], [366, 536]], 9, {}]]); });

  // ---- belt under the belly, and what it carries
  belt(f, [[212, 508], [240, 524], [280, 536], [330, 539], [376, 533], [412, 518]], 6.4, 210.5, 419); belt(f, [[213, 517], [242, 532], [282, 544], [330, 547], [374, 541], [412, 526]], 6.4, 210.5, 417);
  ropeKnot(f, [352, 541], 7.4); ropeEnd(f, [349, 546], -5, 92, 5.2); ropeEnd(f, [358, 545], 6, 70, 5.2);
  purse(f, 240, 536); beads(f, 292, 562, -0.05); f.bone('pelvis'); KK.keyRing(f, [386, 536], 10, [[-0.24, 30, 4.2], [0.04, 36, 4.8], [0.28, 28, 4]], { drop: 16 }); KK.badgeOn(f, [322, 544], [322, 566], 9);

  // ---- near sleeve, the cape over its top, hood and head
  const wn = lerp(EN, WN, 0.94);
  T2.setSleeve(f, SN, EN, wn, [64, 70, 66, 62, 56], HAB.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.6 });
  cape(f, [[302, 300], [272, 306], [246, 320], [228, 346], [220, 380], [220, 408], [240, 408], [262, 400], [290, 404], [322, 414], [352, 412], [384, 402], [408, 386], [404, 358], [388, 330], [366, 312], [336, 302]], [[222, 401], [240, 401], [262, 393], [290, 397], [322, 407], [352, 405], [382, 396], [405, 380]],
    [[[[258, 322], [240, 356], [230, 404]], 13, { open: 1 }], [[[284, 330], [262, 366], [252, 402]], 17, { open: 1, op: 0.9 }], [[[300, 338], [312, 366], [344, 384]], 13, { grow: 0, op: 0.8 }], [[[292, 344], [298, 378], [326, 402]], 11, { grow: 0, op: 0.7 }], [[[372, 324], [380, 350], [366, 378]], 13, { grow: 0, op: 0.9 }], [[[384, 330], [398, 356], [400, 388]], 11, { open: 1 }]]);
  hoodBag(f, [[300, 296], [272, 282], [246, 284], [230, 304], [232, 334], [254, 352], [286, 346], [308, 320]]);
  const hf = head(f, HC, H, hA, NB, { mouth: 0.012, look: [0.012, 0.0], up: 0.012 });
  roll(f, [[276, 306], [290, 322], [316, 334], [344, 332], [366, 318], [372, 302]], [16, 22, 24, 23, 20, 14]);
  f.bone('head'); cord(f, hf); breath(f, hf([[0.41, 0.27]])[0], [1, -0.06]);

  // ---- near arm: sleeve, fur, and the day ledger lying along it
  f.bone('hand_n');
  { const M = (x, y) => [WN[0] + x, WN[1] + y]; // palm up under the boards: little-finger side to us, the fingers run on and hook up over the head of the book
    for (const [j, w] of [[[M(20, -8), M(48, -8), M(64, -18), M(63, -32)], 14], [[M(22, -2), M(50, -1), M(66, -12), M(66, -27)], 14.5], [[M(22, 5), M(47, 7), M(63, -3), M(64, -18)], 14]]) inkedFinger(f, j, w, w * 0.72, mix(SK.skin, SK.shade, 0.1), null, { nail: true });
    const pm = [M(-14, -16), M(10, -18), M(32, -14), M(38, 0), M(34, 14), M(16, 21), M(-2, 18), M(-14, 13)]; on(f, pm, skinLook(f, SK.skin, SK.shade, { inkW: 0, inkHeavy: 0, maxShade: 9 }), () => { plane(f, [M(-10, -12), M(18, -14), M(30, -4), M(12, 2), M(-10, 0)], SK.light, 0.3); }); f.line(pm.slice(3), 2.8, INK);
    inkedFinger(f, [M(16, 13), M(42, 15), M(57, 7), M(59, -7)], 12.6, 9, SK.skin, null, { nail: true }); f.part(ell(M(33, 14.6), 5, 7.4, 0.1, 10), { fill: '#b09a5a', shade: 0.4, maxShade: 2, inkW: 1.3, inkHeavy: 1.7, cast: false, hatch: false }); f.flat(ell(M(33, 13), 2.6, 3.4, 0.1, 7), '#5a1e16'); }   // the seal ring on the little finger, its stone
  f.bone('ledger');
  { const S0 = [296, 444], S1 = [408, 432], NN = [-8, 27], FF = [12, -30], pg = '#e4d8b8', J = (a, b, t) => lerp(a, b, t);
    // boards under: near and far, their edges; then the block of leaves; then the two open leaves, each bowing up out of the gutter
    f.part([add(S0, add(NN, [-5, 6])), add(S0, [-5, 6]), add(S0, add(FF, [-5, 2])), add(S1, add(FF, [6, -3])), add(S1, [7, 5]), add(S1, add(NN, [6, 6]))].map(q => [...q, 1]), hide(f, '#5a241a', { inkHeavy: 3.6, maxShade: 6 }));
    f.part([add(S0, NN), add(S1, NN), add(S1, add(NN, [0, 5])), add(S0, add(NN, [0, 5]))].map(q => [...q, 1]), { fill: '#c2b48e', shade: 0.2, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false }); for (const k of [1.6, 3.2]) f.line([add(S0, add(NN, [1, k])), add(S1, add(NN, [-1, k]))], 0.8, '#7c6c4a', { straight: true });
    const leaf = (V, up, lit) => { const b = t => add(J(S0, S1, t), [0, 0]), poly = [S0, add(lerp(S0, add(S0, V), 0.4), [0, -up]), [...add(S0, V), 1], add(J(S0, S1, 0.5), V), [...add(S1, V), 1], add(lerp(S1, add(S1, V), 0.4), [0, -up]), S1];
      on(f, poly, { fill: pg, shadow: '#9c8c66', light: '#fbf3dc', shade: 0.16, maxShade: 4, inkW: 1.2, inkHeavy: 1.7, cast: false, hatch: false, gritOp: 0.3 }, () => { f.flat([S0, S1, add(S1, mul(V, 0.16)), add(S0, mul(V, 0.16))], '#6a5a3c', { op: 0.5 });
        const n = 6; for (let i = 0; i < n; i++) { const t = 0.26 + i * 0.115, o = add(mul(V, t), [0, -up * Math.sin(Math.PI * t) * 0.9]); for (const [a, z, col] of [[0.07, 0.14, '#8a2418'], [0.18, 0.62 + (i % 3) * 0.07, '#3a3026'], [0.82, 0.93, i % 3 === 1 ? '#8a2418' : '#3a3026']]) f.line([add(J(S0, S1, a), o), add(J(S0, S1, z), o)], 1.2, col, { op: 0.85, dash: a < 0.1 ? undefined : i % 2 ? '5 1.6 3 1.4' : '3 1.4 6 1.8' }); } }); };
    leaf(FF, 5); leaf(NN, 5);
    f.line([S0, S1], 1.8, INK); f.stroke([J(S0, S1, 0.78), add(J(S0, S1, 0.82), [4, 16]), add(J(S0, S1, 0.8), [-1, 32]), add(J(S0, S1, 0.8), [2, 52])], 4.2, '#8a2418'); }
  f.bone('hand_n'); { const M = (x, y) => [WN[0] + x, WN[1] + y]; inkedFinger(f, [M(-2, 6), M(6, -8), M(14, -20), M(24, -26)], 17, 11, SK.skin, '#2a2430', { nail: true }); f.flat([M(-8, 2), M(2, -2), M(10, 4), M(8, 14), M(-6, 14)], SK.skin); }   // the thumb over the near leaf, black to the joint with ink
  f.bone('forearm_n'); { const d = norm(sub(WN, EN)), n = [-d[1], d[0]], c = lerp(EN, WN, 0.76); furRoll(f, add(c, mul(n, 30)), add(c, mul(n, -22)), 21, d, FUR, { seed: 9 }); }
  return f;
}

function atTable() {
  const f = new Fig(KK.KB(1709, { light: [0.45, -0.9], keyTint: '#ffd49a', shadowTint: '#24161a', rim: '#8fa4d0', rimDir: [-1, -0.2], grimeY: 2000 }));
  const H = 98, HC = [368, 268], NB = [[296, 326], [364, 346]], hA = -0.02;
  const SN = [262, 356], EN = [232, 446], WN = [164, 460], SF = [394, 350], EF = [430, 446], WF = [494, 460];
  f.joint('torso', [320, 540]).joint('head', [334, 312], 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, null).joint('arm_n', EN, null).joint('arm_f', EF, null);   // what lies on the board stays where it lies while he breathes
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'arm_f');
  // ---- the trunk, leaning in over the counter; the belly is pressed against its far side, out of sight
  f.bone('torso');
  on(f, [[320, 306], [288, 312], [256, 326], [234, 356], [222, 402], [216, 456], [214, 520], [222, 610], [420, 610], [434, 530], [436, 460], [428, 408], [412, 366], [390, 334], [364, 314], [342, 306]], wool(f, HAB, { maxShade: 28, inkHeavy: 4 }), () => {
    plane(f, [[300, 380, 1], [342, 380], [372, 410, 1], [372, 460], [320, 470, 1], [292, 430]], HAB.l, 0.22); plane(f, [[414, 370], [444, 430], [444, 620], [410, 620], [420, 470]], '#0e090c', 0.36);
    folds(f, HAB, [[[[286, 332], [310, 376], [356, 402]], 14, { grow: 0 }], [[[266, 360], [296, 412], [344, 434]], 13, { grow: 0, op: 0.8 }], [[[398, 350], [394, 382], [374, 404]], 12, { grow: 0 }], [[[276, 420], [286, 460], [292, 520]], 13, { open: 1 }], [[[396, 420], [394, 470], [396, 520]], 12, { open: 1 }]]);
  });
  on(f, [[332, 312], [374, 314], [394, 352], [404, 420], [406, 480], [404, 610], [334, 610], [338, 480], [336, 410], [328, 356]], wool(f, SCAP, { maxShade: 14, inkHeavy: 3 }), () => { plane(f, [[352, 400, 1], [382, 404], [390, 440, 1], [384, 480], [354, 480, 1], [346, 440]], SCAP.l, 0.3); folds(f, SCAP, [[[[346, 330], [362, 370], [388, 388]], 11, { grow: 0 }], [[[342, 410], [346, 470], [346, 540]], 10, { open: 1 }], [[[396, 420], [392, 470], [392, 540]], 10, { open: 1 }]]); });
  belt(f, [[216, 534], [270, 552], [330, 556], [390, 550], [430, 536]], 7, 214.5, 433);
  // ---- the arms, elbows out on the board, a hand on what is his at either end: the right with its quill on the open ledger, the left flat by the till. Between
  // them his flasks stand in their tray, nearer to us than either arm. The board's far edge is at y 462 of this canvas, the ledger's page at 466..479, and no arm
  // comes lower than 478 (room scale: art/abbey_mock/ink3/table_almonry.py, KEEPER over_z)
  f.bone('arm_f');
  f.flat([[404, 464], [440, 460], [500, 462], [548, 472], [540, 479], [470, 478], [410, 474]], '#0c0604', { op: 0.5 });
  T2.setSleeve(f, SF, EF, lerp(EF, WF, 0.8), [52, 58, 54, 50, 44], HABD.c, ['arm_f', 'arm_f'], split, side, { full: 0.62 });
  f.bone('hand_f'); f.flat([[500, 470], [520, 466], [544, 472], [536, 478], [504, 479]], '#0c0604', { op: 0.5 }); { const g = [506, 459], M0 = frame(g, Math.atan2(0.16, 1), 20), M = p => M0([p])[0]; M.s = 20; penFist(f, M, [543, 475], { len: 92, w: 10 }); }
  f.bone('arm_f'); { const d = norm(sub(WF, EF)), n = [-d[1], d[0]], c = lerp(EF, WF, 0.58); furRoll(f, add(c, mul(n, 22)), add(c, mul(n, -25)), 19, d, FUR, { seed: 5, dark: 'a' }); }
  f.bone('arm_n');
  f.flat([[250, 458], [226, 464], [190, 468], [158, 472], [160, 477], [200, 477], [246, 473], [262, 466]], '#0c0604', { op: 0.55 });
  f.bone('hand_n'); pressHand(f, [WN[0] - 2, 467], Math.PI - 0.16, 70, SK.skin, SK.shade, -1, { el: 0.36, fw: 1.14, spread: 1.2 });
  f.bone('arm_n'); T2.setSleeve(f, SN, EN, lerp(EN, WN, 0.8), [66, 72, 62, 54, 46], HAB.c, ['arm_n', 'arm_n'], split, side, { full: 0.62, calm: true });
  { const d = norm(sub(WN, EN)), n = [-d[1], d[0]], c = lerp(EN, WN, 0.6), e = add(c, mul(d, 25)); f.stroke([add(e, mul(n, 9)), add(e, mul(d, 2)), add(e, mul(n, -7))], 8, '#1c0f0a', { op: 0.6 });      // the fleece lies over the wrist and shades it
    furRoll(f, add(c, mul(n, 23)), add(c, mul(n, -23)), 20, d, FUR, { seed: 9 }); const r = E.rng(23), cc = V2.dye(FUR); for (let i = 0; i < 26; i++) { const u = -20 + i * 1.6, q = add(add(c, mul(d, 14 + 4 * r())), mul(n, u)), t = add(add(c, mul(d, 25 + 5 * r())), mul(n, u + (r() - 0.5) * 5)); f.flat([add(q, mul(n, -2.2)), [...t, 1], add(q, mul(n, 2.2))], [cc.c, mix(cc.c, cc.l, 0.4), mix(cc.c, cc.d, 0.4)][i % 3]); if (i % 3 === 0) f.line([lerp(q, t, 0.4), t], 0.9, cc.dd, { op: 0.6 }); } }
  cape(f, [[318, 304], [286, 310], [254, 324], [224, 350], [207, 388], [199, 424], [222, 431], [258, 420], [292, 420], [326, 432], [360, 430], [398, 420], [428, 400], [424, 368], [408, 340], [384, 318], [352, 306]], [[202, 417], [222, 424], [258, 413], [292, 413], [326, 425], [360, 423], [396, 413], [425, 394]],
    [[[[266, 326], [236, 366], [216, 424]], 15, { open: 1 }], [[[296, 336], [272, 380], [258, 418]], 18, { open: 1, op: 0.9 }], [[[314, 344], [328, 376], [362, 398]], 14, { grow: 0, op: 0.8 }], [[[306, 350], [312, 388], [342, 416]], 12, { grow: 0, op: 0.7 }], [[[388, 330], [398, 358], [384, 392]], 14, { grow: 0, op: 0.9 }], [[[402, 338], [418, 366], [420, 402]], 12, { open: 1 }]]);
  hoodBag(f, [[312, 300], [282, 284], [252, 286], [234, 308], [236, 340], [260, 358], [296, 352], [320, 326]]);
  const hf = head(f, HC, H, hA, NB, { mouth: 0.03, look: [0.0, -0.004], up: 0.022, specs: 0.055, lid: 0.018 });
  roll(f, [[282, 304], [294, 326], [322, 343], [356, 346], [384, 334], [396, 316]], [18, 23, 26, 25, 21, 14]);
  f.bone('head'); cord(f, hf);
  return behindTable(f, 464, ['arm_n', 'hand_n', 'arm_f', 'hand_f']);
}
// the old room (the game's old panels), its counter drawn for these arms
function counter() {
  const f = new Fig(KK.KB(1709, { light: [0.45, -0.9], keyTint: '#ffd49a', shadowTint: '#24161a', rim: '#8fa4d0', rimDir: [-1, -0.2], grimeY: 2000 }));
  const H = 98, HC = [368, 268], NB = [[296, 326], [364, 346]], hA = -0.02;
  const SN = [262, 356], EN = [256, 474], WN = [346, 486], SF = [394, 350], EF = [432, 462], WF = [494, 466];
  f.joint('torso', [320, 540]).joint('head', [334, 312], 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  // ---- the trunk, leaning in over the counter; the belly is pressed against its far side, out of sight
  f.bone('torso');
  on(f, [[320, 306], [288, 312], [256, 326], [234, 356], [222, 402], [216, 456], [214, 520], [222, 610], [420, 610], [434, 530], [436, 460], [428, 408], [412, 366], [390, 334], [364, 314], [342, 306]], wool(f, HAB, { maxShade: 28, inkHeavy: 4 }), () => {
    plane(f, [[300, 380, 1], [342, 380], [372, 410, 1], [372, 460], [320, 470, 1], [292, 430]], HAB.l, 0.22); plane(f, [[414, 370], [444, 430], [444, 620], [410, 620], [420, 470]], '#0e090c', 0.36);
    folds(f, HAB, [[[[286, 332], [310, 376], [356, 402]], 14, { grow: 0 }], [[[266, 360], [296, 412], [344, 434]], 13, { grow: 0, op: 0.8 }], [[[398, 350], [394, 382], [374, 404]], 12, { grow: 0 }], [[[276, 420], [286, 460], [292, 520]], 13, { open: 1 }], [[[396, 420], [394, 470], [396, 520]], 12, { open: 1 }]]);
  });
  on(f, [[332, 312], [374, 314], [394, 352], [404, 420], [406, 480], [404, 610], [334, 610], [338, 480], [336, 410], [328, 356]], wool(f, SCAP, { maxShade: 14, inkHeavy: 3 }), () => { plane(f, [[352, 400, 1], [382, 404], [390, 440, 1], [384, 480], [354, 480, 1], [346, 440]], SCAP.l, 0.3); folds(f, SCAP, [[[[346, 330], [362, 370], [388, 388]], 11, { grow: 0 }], [[[342, 410], [346, 470], [346, 540]], 10, { open: 1 }], [[[396, 420], [392, 470], [392, 540]], 10, { open: 1 }]]); });
  belt(f, [[216, 534], [270, 552], [330, 556], [390, 550], [430, 536]], 7, 214.5, 433);
  // ---- the arms, elbows out on the board: forearms laid along it toward the page
  f.bone('arm_f');
  T2.setSleeve(f, SF, EF, lerp(EF, WF, 0.8), [52, 58, 56, 52, 48], HABD.c, ['arm_f', 'arm_f'], split, side, { full: 0.62 });
  f.bone('hand_f'); { const g = [508, 462], M0 = frame(g, Math.atan2(0.16, 1), 20), M = p => M0([p])[0]; M.s = 20; penFist(f, M, [548, 482], { len: 92, w: 10 }); }
  f.bone('arm_f'); { const d = norm(sub(WF, EF)), n = [-d[1], d[0]], c = lerp(EF, WF, 0.58); furRoll(f, add(c, mul(n, 25)), add(c, mul(n, -27)), 19, d, FUR, { seed: 5, dark: 'a' }); }
  f.bone('arm_n');
  f.flat([[232, 494], [300, 500], [360, 502], [360, 510], [250, 510]], '#0c0806', { op: 0.35 });
  T2.setSleeve(f, SN, EN, lerp(EN, WN, 0.86), [66, 74, 68, 62, 54], HAB.c, ['arm_n', 'arm_n'], split, side, { full: 0.62, calm: true });
  f.bone('hand_n'); flatHand(f, [WN[0] + 4, 493], -0.02, 74, SK.skin, SK.shade, { dep: 0.34, thumb: 'far', fw: 1.12, spread: 1.15 });
  f.bone('arm_n'); { const d = norm(sub(WN, EN)), n = [-d[1], d[0]], c = lerp(EN, WN, 0.68); furRoll(f, add(c, mul(n, 26)), add(c, mul(n, -28)), 21, d, FUR, { seed: 9 }); }
  cape(f, [[318, 304], [286, 310], [256, 326], [230, 354], [218, 390], [216, 424], [236, 426], [262, 416], [292, 420], [326, 432], [360, 430], [398, 420], [428, 400], [424, 368], [408, 340], [384, 318], [352, 306]], [[218, 417], [236, 419], [262, 409], [292, 413], [326, 425], [360, 423], [396, 413], [425, 394]],
    [[[[270, 328], [246, 366], [230, 420]], 14, { open: 1 }], [[[296, 336], [272, 380], [258, 418]], 18, { open: 1, op: 0.9 }], [[[314, 344], [328, 376], [362, 398]], 14, { grow: 0, op: 0.8 }], [[[306, 350], [312, 388], [342, 416]], 12, { grow: 0, op: 0.7 }], [[[388, 330], [398, 358], [384, 392]], 14, { grow: 0, op: 0.9 }], [[[402, 338], [418, 366], [420, 402]], 12, { open: 1 }]]);
  hoodBag(f, [[312, 300], [282, 284], [252, 286], [234, 308], [236, 340], [260, 358], [296, 352], [320, 326]]);
  const hf = head(f, HC, H, hA, NB, { mouth: 0.03, look: [0.0, -0.004], up: 0.022, specs: 0.055, lid: 0.018 });
  roll(f, [[282, 304], [294, 326], [322, 343], [356, 346], [384, 334], [396, 316]], [18, 23, 26, 25, 21, 14]);
  f.bone('head'); cord(f, hf);
  return f;
}
module.exports = { yard, counter, atTable, heroes: [{ key: 'fenn_table', w: 600, h: 820, flip: true, build: atTable }, { key: 'fenn', w: 600, h: 820, build: yard }, { key: 'fenn_counter', w: 600, h: 820, flip: true, build: counter }] };
