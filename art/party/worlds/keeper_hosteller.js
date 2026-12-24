// THE HOSTELLER, guesthouse (redrawn 2026-12-23 to art/process/GRADING.md; the old one is worlds/keepers.js hosteller).
// Not a monk: a serving man of no particular age, thick through the shoulder and forearm, in a plain grey tunic with the sleeves
// rolled, a clean apron with one corner tucked up, hose and turned shoes. The most forgettable face in the game, and a small
// smile on it. The guest book clamped under the near arm; a horn lantern held up in the far hand.
// Hints only, never stated: he is the First Porter, who built the first chapel. A mason's hands (split knuckles, calluses, one
// finger healed straight and stiff); a book older than the abbey; a great hand-forged key on a thong, apart from the order's.
// Sides: facing screen-right, breast turned to us; near arm his right. The book stands on edge between that arm and his ribs, its
// board to us, so the bare forearm crosses it. Weight on the near leg, the far foot half a step on. Bones as the old rig.
'use strict';
const H5 = require('./kit_hand5');
const Q = require('./kit_brethren');
const { K, E, B, INK, P, T, T2, KK, V2, cloth, face, neck, locks, digit, plate, keysOn, key, feet, split, side, clipDraw, chain } = Q;
const { add, sub, mul, lerp, rot, mix, ell, limb, lp, Fig, smooth, norm } = E;
const [W, H_] = K.TIERS.human;

// an iron-framed lantern with panes of scraped horn, round in the body, a pierced cone over it; hangs plumb from p
function lantern(f, p) {
  const [x, y] = p, ir = '#3a383a', irL = '#8c8880', irD = '#161416', X = (u, v) => [x + u, y + v];
  KK.glow(f, X(0, 78), 104, 100, '#ffb060', 0.42);
  // a wide forged ring, worn bright where it hangs, standing in the swivel
  { const o = ell(X(0, 11), 11.5, 15, 0, 22), c = [...o, o[0]]; f.line(c, 6.4, INK); f.line(c, 3.8, '#6a6664'); f.line(o.slice(9, 16), 1.6, irL, { op: 0.9 }); f.line(o.slice(20).concat(o.slice(0, 4)), 1.2, '#2a2628', { op: 0.8 }); }
  f.part([X(-4, 19), X(4, 19), X(5, 29), X(-5, 29)], { fill: ir, shade: 0.4, inkW: 1.2, cast: false });
  // the cone, pierced so the light stands in it
  const c = f.part([X(-6, 27), X(6, 27), X(12, 36), X(22, 48), X(23, 53, 1), X(0, 57), X(-23, 53, 1), X(-22, 48), X(-12, 36)], { fill: ir, light: irL, shade: 0.42, maxShade: 9, inkW: 1.5, inkHeavy: 3 });
  clipDraw(f, c, () => { f.stroke([X(7, 30), X(14, 42), X(18, 52)], 4, irL, { op: 0.6 }); f.line([X(-14, 40), X(0, 43), X(14, 40)], 1.2, irD, { op: 0.8 }); for (const [u, v] of [[-10, 46], [-3.4, 48], [3.8, 48], [10.4, 46], [-5, 37], [2, 38], [7, 36]]) { f.flat([X(u - 1.6, v + 2), X(u, v - 3.4), X(u + 1.6, v + 2)], '#ffd68a'); } });
  // horn: yellow, cloudy, brightest round the flame, the candle a shadow in it
  const b = f.part([X(-19, 53), X(19, 53), X(20, 104), X(0, 109), X(-20, 104)], { fill: '#e2a34a', shade: 0, inkW: 1.4, inkHeavy: 2.4, hatch: false, cast: false, k: 0.4 });
  clipDraw(f, b, () => { f.flat([X(-20, 50), X(-12, 50), X(-12, 110), X(-20, 110)], '#8a5426', { op: 0.5 }); f.flat([X(14, 50), X(22, 50), X(22, 110), X(14, 110)], '#8a5426', { op: 0.35 }); f.flat([X(-10, 58), X(10, 57), X(13, 80), X(9, 100), X(-9, 101), X(-13, 80)], '#ffd27a', { op: 0.85 }); f.flat([X(-6, 62), X(6, 61), X(8, 78), X(5, 92), X(-5, 92), X(-8, 78)], '#fff0bc', { op: 0.9 });
    f.flat([X(-5, 92), X(5, 92), X(5.6, 108), X(-5.6, 108)], '#b98a48', { op: 0.8 }); f.flat([X(0, 90), X(3, 84), X(1.6, 76), [...X(0.4, 69), 1], X(-2.2, 78), X(-2.8, 85)], '#fffdf0'); f.line([X(0, 92), X(0.3, 86)], 1.4, '#5a2c10');
    for (const l of [[[-12, 60], [-9, 72], [-13, 88]], [[9, 58], [12, 74], [8, 96]], [[3, 60], [5, 70], [3, 80]]]) f.line(l.map(q => X(...q)), 1.2, '#b06a2a', { op: 0.55 }); f.flat([X(-21, 98), X(21, 98), X(21, 110), X(-21, 110)], '#7a4a22', { op: 0.35 }); });
  // the frame: three standing bars seen, a waist hoop, foot
  for (const [u, w, col] of [[-19.4, 3.4, irD], [-7.5, 3.2, ir], [8, 3.4, '#4a4848'], [19.4, 3.6, '#565452']]) f.part([X(u - w / 2, 51), X(u + w / 2, 51), X(u + w / 2 + (u > 0 ? 0.5 : -0.5), 107), X(u - w / 2 + (u > 0 ? 0.5 : -0.5), 107)].map(q => [...q, 1]), { fill: col, shade: 0.3, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false });
  f.line([X(-20, 79), X(0, 83), X(20, 79)], 4.6, INK); f.line([X(-20, 79), X(0, 83), X(20, 79)], 2.4, '#5a5856');
  const ft = f.part([X(-22, 102), X(0, 107), X(22, 102), X(24, 112), X(20, 116), X(0, 120), X(-20, 116), X(-24, 112)], { fill: ir, light: irL, shade: 0.4, maxShade: 6, inkW: 1.5, inkHeavy: 3, cast: false }); f.line([X(-19, 109), X(0, 113.5), X(20, 109)], 1.2, irL, { op: 0.7 }); for (const u of [-14, 0, 14]) f.rivet(X(u, 113 - Math.abs(u) * 0.14), 1.6, '#8a8680');
}
// the book, older than anything here: bare oak boards, the leather long gone but for a rag at the spine, leaves of every age
function book(f) {
  const A = [238, 338], Bq = [382, 326], C = [388, 410], D = [244, 426], dv = [-7, -19], U = (u, v) => lerp(lerp(A, Bq, u), lerp(D, C, u), v), wd = '#5f4a31', wdD = '#33241a', wdL = '#a3845a', r = f.r;
  f.flat([[262, 430], [300, 424], [340, 420], [354, 424], [350, 435], [300, 440], [262, 440]], '#0e0a0a', { op: 0.42 });
  // far board, then the block of leaves seen along the top: gatherings cut at different times, some proud, some short
  f.part([add(A, dv), add(Bq, dv), add(Bq, mul(dv, 0.8)), add(A, mul(dv, 0.8))].map(q => [...q, 1]), { fill: wdD, shade: 0.3, inkW: 1.5, inkHeavy: 2.4, hatch: false });
  const top = []; for (let i = 0; i <= 22; i++) top.push(add(lerp(A, Bq, 0.01 + i / 22 * 0.97), add(mul(dv, 0.84), [0, (i % 2 ? -1 : 1) * r() * 2]))); const pb = f.part([...top, add(Bq, [-2, 1]), add(A, [2, 1])].map(q => [...q.slice(0, 2), 1]), { fill: '#c4b084', shadow: '#7e6a44', shade: 0.24, inkW: 1.3, inkHeavy: 1.8, cast: false, hatch: false });
  clipDraw(f, pb, () => { for (let i = 1; i < 9; i++) { const t = i / 9, w = i % 3 === 0; f.line([add(A, mul(dv, t)), add(lerp(A, Bq, 0.4), add(mul(dv, t), [0, r() * 2 - 1])), add(Bq, mul(dv, t))], w ? 1.7 : 0.9, w ? '#4a3a24' : '#7e6a44', { op: 0.8 }); } f.flat([add(A, mul(dv, 0.44)), add(Bq, mul(dv, 0.44)), add(Bq, mul(dv, 0.62)), add(A, mul(dv, 0.62))], '#ecdcb4', { op: 0.5 }); f.flat([add(lerp(A, Bq, 0.55), mul(dv, 0)), add(Bq, [0, 0]), add(Bq, mul(dv, 0.3)), add(lerp(A, Bq, 0.6), mul(dv, 0.3))], '#6a5230', { op: 0.5 }); });
  // the fore-edge turned a little to us, slips and a pressed stalk standing out of it
  for (const [t, l, c] of [[0.44, 9, '#a89468'], [0.66, 6, '#8e7a50'], [0.7, 11, '#b8a678']]) { const q = add(lerp(A, Bq, t), mul(dv, 0.7)); f.part([add(q, [-5, 2]), add(q, [-4, -l]), add(q, [-1, -l + 2]), add(q, [2, -l - 1.5]), add(q, [5, -l + 1]), add(q, [5, 2])].map(z => [...z, 1]), { fill: c, shade: 0.25, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); }
  const d = f.part([A, Bq, [387, 354], [385, 372], C, D].map((q, i) => (i === 2 || i === 3 ? q : [...q, 1])), { fill: wd, shadow: wdD, light: wdL, shade: 0.28, maxShade: 12, inkW: 1.7, inkHeavy: 3.6, tex: T(f, 'mottle'), texOp: 0.45 });
  clipDraw(f, d, () => {
    for (let i = 0; i < 11; i++) { const v = 0.05 + i * 0.09, w = Math.sin(i * 2.3) * 0.02; f.line([U(0, v), U(0.3, v + w), U(0.6, v - w), U(1, v + w * 0.5)], i % 3 ? 1 : 1.7, wdD, { op: 0.65 }); if (i % 2) f.line([U(0.1, v + 0.03), U(0.5, v + 0.03 + w), U(0.9, v + 0.02)], 0.9, wdL, { op: 0.4 }); }
    f.flat([U(0.3, 0.02), U(0.9, 0.02), U(0.8, 0.26), U(0.34, 0.3)], wdL, { op: 0.22 }); f.stroke([U(0.52, 0.5), U(0.54, 0.42), U(0.57, 0.5), U(0.53, 0.56)], 2, wdD, { op: 0.7 });
    f.flat([U(0.6, 0), U(0.63, 0), U(0.615, 0.24), U(0.64, 0.46), U(0.61, 0.66), U(0.6, 0.44), U(0.585, 0.24)], '#120c08'); f.line([U(0.636, 0), U(0.622, 0.24), U(0.647, 0.46)], 1.1, wdL, { op: 0.8 });   // cracked through, a wire stitch across it
    f.line([U(0.57, 0.3), U(0.66, 0.34)], 2.6, INK); f.line([U(0.57, 0.3), U(0.66, 0.34)], 1.3, '#9a968c');
    const lr = [U(0, 0), U(0.12, 0), U(0.1, 0.14), U(0.16, 0.3), U(0.11, 0.46), U(0.14, 0.66), U(0.09, 0.82), U(0.12, 1), U(0, 1)]; f.part(lr, { fill: '#3c281c', shade: 0.3, inkW: 1.3, inkHeavy: 1.8, tex: T(f, 'mottle'), texOp: 0.6, cast: true }); for (const v of [0.18, 0.5, 0.8]) { f.stroke([U(0, v), U(0.05, v - 0.01), U(0.12, v + 0.02)], 6, '#543a28'); f.line([U(0, v + 0.045), U(0.12, v + 0.06)], 1.3, INK, { op: 0.8 }); }
    f.flat([U(0.94, 1.02), U(1.02, 0.86), U(1.02, 1.02)], '#120c08');   // a corner gone
  });
  // two clasps: one whole, one torn away and never mended
  f.part([U(0.7, 0.2), U(0.86, 0.19), U(1.0, 0.19), U(1.005, 0.3), U(0.86, 0.31), U(0.7, 0.32), U(0.68, 0.26)], { fill: '#6a4a30', light: '#a88058', shade: 0.35, maxShade: 4, inkW: 1.3, inkHeavy: 2.2 }); f.stitches([U(0.7, 0.215), U(0.97, 0.205)], '#c8a878', 0.8); f.stitches([U(0.7, 0.3), U(0.97, 0.29)], '#c8a878', 0.8); f.rivet(U(0.72, 0.26), 2, '#8a867c');
  f.line([U(0.95, 0.2), U(1.02, 0.2), U(1.035, 0.25), U(1.02, 0.3), U(0.95, 0.3)], 4.6, INK); f.line([U(0.95, 0.2), U(1.02, 0.2), U(1.035, 0.25), U(1.02, 0.3), U(0.95, 0.3)], 2.2, '#8e8a80');   // the iron loop over its pin
  for (const q of [U(0.7, 0.72), U(0.75, 0.735)]) f.flat(ell(q, 1.8, 1.8, 0, 7), '#140c08'); f.flat([U(0.68, 0.64), U(0.8, 0.63), U(0.78, 0.8), U(0.7, 0.82)], '#33241a', { op: 0.4 });
}
const HAIR = '#66513a';
function build(kind = 'yard') {
  const room = kind === 'room', f = new Fig(K.base(room ? 1615 : 1614, Object.assign({ grimeY: null }, Q.LIGHT[kind], room ? { rim: '#ff9a50', rimDir: [-1, -0.3] } : {})));
  const H = 98, hA = 0.0, HC = [334, 204], N = [314, 262];
  const SN = [270, 296], EN = [250, 398], WN = [330, 391], SF = [360, 288], EF = [414, 366], WF = [452, 323], LH = [480, 330];
  const WB = [302, 432], AF = [370, 750], AN = [258, 758], KF = [352, 600], KN = [268, 606];
  const tu = V2.dye('#7b786f'), tuD = V2.dye('#65625a'), ap = V2.dye('#bdb397', { d: '#7e735c', l: '#e6ddc6', dd: '#4e4436' }), hose = '#5a5044';
  const s = { tone: 'ruddy', lid: 0.55, gaunt: 0, age: 0.5, jowl: 0.45, jaw: 0.018, chin: -0.004, nose: { l: -0.014, b: 0.02, d: 0.004 }, mouth: 'smile', browCol: '#5a4632', browW: 0.9, iris: '#5e5a48', look: [0.3, 0] };
  const skin = Q.SK.ruddy.skin, sk = Q.SK.ruddy;
  f.joint('pelvis', [300, 452]).joint('torso', WB, 'pelvis').joint('head', N, 'torso').joint('skirt', WB, 'pelvis').joint('apron', [304, 440], 'pelvis');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('book', [300, 372], 'upperarm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('lantern', LH, 'hand_f');
  f.joint('thigh_f', [326, 462], 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', [276, 462], 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('keys', [262, 440], 'pelvis').joint('old_key', [354, 444], 'pelvis');

  // ================= the far arm: rolled sleeve, bare forearm raised, behind the breast
  T2.bareArm(f, SF, EF, WF, [48, 46, 36, 40, 25], mix(skin, '#6a463c', 0.16), ['upperarm_f', 'forearm_f'], split, side, { swell: true });
  f.bone('upperarm_f'); T2.rolledSleeve(f, SF, EF, 52, 52, 0.74, tuD.c, {});
  // ================= legs: grey-brown hose, gartered under the knee, the near one taking his weight
  for (const [sfx, Hp, Kn, A, c, wa] of [['_f', [326, 470], KF, AF, mix(hose, '#120c10', 0.26), 40], ['_n', [276, 470], KN, AN, hose, 42]]) {
    f.bone('thigh' + sfx); f.part(limb(Hp, Kn, 52, 44, { steps: 6 }), { fill: c, tex: T(f, 'weave') });
    f.bone('shin' + sfx);
    const w = wa / 2, L = (t, k) => add(lerp(Kn, A, t), [k * w, 0]), poly = [L(-0.05, -1.0), L(0.1, -1.0), L(0.24, -1.16), L(0.42, -1.12), L(0.62, -0.84), L(0.84, -0.62), L(1.04, -0.66), L(1.04, 0.7), L(0.84, 0.6), L(0.62, 0.72), L(0.4, 0.92), L(0.2, 0.96), L(0.08, 1.02), L(-0.05, 1.0)];
    f.part(poly, { fill: c, tex: T(f, 'weave'), texOp: 0.45, shade: 0.34, maxShade: 11, inkHeavy: 3.4 });
    clipDraw(f, smooth(poly, true), () => { const hc = V2.dye(c), F = (p, wd, q) => V2.fold(f, p, wd, hc, q); V2.plane(f, [L(0.14, 0.1), L(0.3, 0.5), L(0.56, 0.42), L(0.86, 0.3), L(0.8, 0.05), L(0.4, 0.0)], hc, 0.34); f.stroke([L(0.2, -0.3), L(0.44, -0.2), L(0.66, -0.3)], 3, hc.dd, { op: 0.6 }); F([L(0.86, -0.7), L(0.9, 0.0), L(0.86, 0.7)], 6, { grow: 0 }); F([L(0.95, -0.7), L(0.98, 0.0), L(0.95, 0.7)], 6, { grow: 0 }); F([L(0.72, 0.8), L(0.78, 0.1), L(0.74, -0.5)], 5, { grow: 0, op: 0.7 }); f.flat([L(-0.1, -1.4), L(-0.1, 1.4), L(0.1, 1.4), L(0.06, 0), L(0.1, -1.4)], '#120c0e', { op: 0.5 }); });
    { const g0 = sfx === '_f' ? 0.24 : 0.2; f.part([L(g0, -1.14), L(g0 + 0.03, 0), L(g0, 1.02), L(g0 + 0.055, 1.0), L(g0 + 0.085, 0), L(g0 + 0.055, -1.16)], { fill: '#6e5638', shade: 0.35, maxShade: 3, inkW: 1.3, inkHeavy: 2, cast: false }); const kn = L(g0 + 0.05, 0.62); for (const [x, y] of [[-5, 13], [4, 16]]) f.stroke([kn, add(kn, [x * 0.6, y * 0.5]), add(kn, [x, y])], 4, '#54402a'); f.part([add(kn, [-4, -3]), add(kn, [3, -4]), add(kn, [4, 3]), add(kn, [-3, 4])], { fill: '#7e6444', shade: 0.4, inkW: 1.2, cast: false }); }
  }
  feet(f, [['_f', AF, 41], ['_n', AN, 43]], '#3e2f24');
  // ================= the tunic: thick through the breast, belted, full skirts to the knee
  split(f, () => cloth(f, [[306, 256], [282, 262], [260, 274], [246, 296], [243, 330], [247, 372], [251, 410], [250, 434], [244, 456], [238, 500], [232, 552], [226, 604], [224, 626, 1], [242, 634], [262, 630], [282, 637], [304, 632], [324, 638], [346, 631], [368, 636], [388, 626, 1], [384, 590], [376, 540], [368, 490], [361, 456], [360, 432], [370, 396], [379, 352], [380, 312], [370, 284], [350, 266], [328, 256]], tu, {}, h => {
    KK.glow(f, [300, 330], 44, 54, '#fff0d8', 0.24); h.dark([[372, 300], [392, 320], [380, 420], [358, 436], [362, 370]], 0.36);
    h.F([[272, 284], [290, 330], [326, 356]], 11, { op: 0.6, grow: 0 }); h.F([[366, 290], [360, 330], [340, 358]], 11, { op: 0.7, grow: 0 });
    for (const [x, x1, l, w] of [[258, 260, 40, 7], [330, 326, 44, 8], [350, 346, 36, 7]]) h.F([[x1, 436 - l], [(x + x1) / 2, 436 - l * 0.45], [x, 438]], w, { op: 0.8, grow: 0.7 });
    h.F([[252, 456], [246, 540], [236, 634]], 14, { open: 1 }); h.F([[368, 470], [376, 550], [376, 634]], 14, { open: 1 }); h.F([[358, 500], [362, 570], [356, 634]], 11, { open: 1, op: 0.8 });
    h.hem([[228, 620], [242, 627], [262, 623], [282, 630], [304, 625], [324, 631], [346, 624], [368, 629], [384, 620]]); h.mud(224, 390, 636, 24, 18);
    // the neck slit: laced with a thong, his shirt showing
    f.flat([[330, 262], [338, 290], [340, 316], [334, 290], [324, 264]], '#b8ae96'); f.stroke([[327, 262], [335, 290], [340, 318]], 3, INK); for (const [y, x] of [[276, 331], [290, 335.6], [304, 338.6]]) { f.line([[x - 5, y - 1], [x + 5, y + 3]], 2.4, INK); f.line([[x - 5, y - 1], [x + 5, y + 3]], 1.2, '#8a6a44'); } f.stitches([[322, 266], [330, 292], [336, 320]], tu.l, 0.9);
  }), [['skirt', side([302, 402], [0, 1])], ['torso', side(WB, [0, -1])]]);
  // ================= the apron: clean, darned, one corner tucked up in the belt out of the way
  f.bone('apron');
  cloth(f, [[258, 440], [300, 446], [350, 442], [356, 486], [362, 530], [368, 578], [370, 604, 1], [350, 610], [328, 606], [306, 611], [286, 590], [272, 556], [258, 520], [252, 484]], ap, { look: { maxShade: 13 } }, h => {
    h.F([[330, 448], [338, 520], [342, 606]], 13, { open: 1 }); h.F([[308, 448], [314, 530], [318, 606]], 13, { open: 1, op: 0.9 }); h.F([[262, 452], [288, 520], [300, 604]], 15, { open: 1, op: 0.9 }); h.F([[348, 450], [356, 520], [360, 604]], 9, { open: 1, op: 0.8 });
    h.F([[256, 470], [270, 500], [290, 540]], 11, { op: 0.7 }); h.hem([[288, 584], [306, 604], [328, 600], [350, 604], [368, 598]], 0.9); h.lit([[318, 470], [330, 470], [336, 540], [336, 590], [326, 590], [324, 530]], 0.4);
    f.stitches([[322, 556], [334, 554], [336, 568], [324, 570], [322, 556]], '#6e6350', 1.1); f.line([[325, 560], [333, 558]], 1, '#6e6350', { op: 0.7 }); f.line([[325, 565], [334, 563]], 1, '#6e6350', { op: 0.7 });
  });
  cloth(f, [[250, 436], [268, 438], [280, 452], [288, 480], [294, 520], [290, 560], [278, 548], [264, 524], [250, 500], [244, 470]], ap, { look: { maxShade: 9 } }, h => { h.F([[262, 440], [272, 490], [284, 548]], 11, { op: 0.9 }); h.F([[250, 446], [254, 484], [272, 530]], 9, { op: 0.8 }); h.hem([[276, 456], [284, 486], [289, 522], [286, 552]], 0.9); });
  // ================= belt, buckle, a rag, the badge, the order's keys
  f.bone('torso');
  { const pts = [[247, 424], [272, 431], [302, 434], [334, 431], [362, 424], [362, 438], [334, 446], [302, 449], [272, 446], [247, 439]], d = f.part(pts.map((q, i) => (i === 0 || i === 4 || i === 5 || i === 9 ? [...q, 1] : q)), { fill: '#4a3626', shade: 0.32, maxShade: 5, tex: T(f, 'mottle'), texOp: 0.4, inkHeavy: 3 }); clipDraw(f, d, () => { f.stroke([[256, 430], [302, 438], [350, 431]], 3, '#9a7450', { op: 0.5 }); f.stitches([[250, 436], [302, 445.5], [360, 435]], '#a88a60', 0.9); });
    f.part([[320, 427], [338, 425.6], [339, 450], [321, 451.4]].map(q => [...q, 1]), { fill: '#6e6a66', light: '#c0bab0', shade: 0.4, inkW: 1.4, inkHeavy: 2 }); f.flat([[325, 432], [334, 431.3], [334.6, 444.6], [325.6, 445.4]].map(q => [...q, 1]), '#2c1e14'); f.line([[323, 439.6], [337, 438.6]], 2.2, '#b0aaa0', { straight: true }); }
  f.bone('pelvis');
  cloth(f, [[296, 444], [312, 446], [316, 470], [312, 498, 1], [304, 486], [298, 504, 1], [292, 480]], V2.dye('#8e8672'), { look: { maxShade: 5 } }, h => { h.F([[304, 446], [306, 470], [303, 494]], 8); h.C([[296, 456], [304, 462], [312, 456]], 2); });
  f.line([[286, 446], [286, 456]], 1.3, '#2b2119'); K.G.badge(f, [286, 465], 9.5, P.lead, -0.04);
  f.bone('keys'); keysOn(f, [262, 440], 13, [[-0.36, 40, 5.4], [-0.08, 50, 6, '#5a5048'], [0.2, 42, 5.4], [0.46, 48, 5.8]], { drop: 14 });
  // the old key: nobody's lock in the abbey takes it. Hand-forged, pitted, the bow worn bright by one thumb
  f.bone('old_key');
  f.line([[350, 440], [351, 456], [356, 470]], 4, INK); f.line([[350, 440], [351, 456], [356, 470]], 2, '#7a5a3c'); f.line([[360, 438], [361, 456], [357, 470]], 4, INK); f.line([[360, 438], [361, 456], [357, 470]], 2, '#6a4c32');
  key(f, [357, 464], Math.PI / 2 + 0.03, 96, 10.5, '#4c4642'); f.line([[349, 470], [349, 482]], 2.4, '#cfc8b8', { op: 0.7 }); for (const [x, y] of [[356, 512], [355, 528], [348, 550], [357, 498], [346, 544]]) f.flat(ell([x, y], 2, 3, 0.3, 6), '#7a4022', { op: 0.75 });

  // ================= the lantern, and the fist round its ring
  f.bone('lantern'); lantern(f, LH);
  f.bone('hand_f');
  // seen from the thumb's side: the hand over the ring, the four fingers hooked through it one behind another, the thumb shut on them
  { const c = mix(skin, '#6a463c', 0.08), cd = mix(skin, '#4a2e28', 0.34);
    for (const [dx, dy, q] of [[7, 5, 1], [3.5, 2.5, 0.6]]) digit(f, [[483 + dx, 309 + dy], [493 + dx, 319 + dy], [490 + dx, 331 + dy], [479 + dx, 335 + dy]], 12, 10, mix(c, cd, q), {});
    plate(f, [[444, 318], [454, 308], [468, 301], [482, 300], [491, 306], [492, 315], [484, 321], [474, 326], [464, 334], [454, 336], [446, 330]], c, 0, 7, { shadow: sk.shade, w0: 2, w1: 3, inside: () => { V2.plane(f, [[454, 311], [470, 304], [484, 304], [486, 310], [470, 312], [458, 318]], V2.dye(c), 0.42); f.flat([[446, 330], [458, 326], [472, 320], [486, 318], [474, 330], [456, 340]], sk.shade, { op: 0.5 }); f.stroke([[456, 314], [468, 308], [480, 307]], 1.8, sk.shade, { op: 0.7 }); f.stroke([[472, 303], [477, 308], [479, 314]], 2, '#efd8c0', { op: 0.75 }); } });
    digit(f, [[483, 309], [494, 317], [491, 329], [478, 333]], 13.4, 10.6, c, {});
    f.flat(ell([492, 313], 3.8, 3, 0.7, 9), sk.light, { op: 0.6 }); f.line(ell([492, 313], 4.4, 3.6, 0.7, 10).slice(4, 9), 1, sk.shade, { op: 0.8 });
    digit(f, [[456, 325], [468, 325], [477, 323], [486, 324]], 13, 9.4, c, { nail: true }); }

  // ================= the book under the near arm; that arm: rolled sleeve, forearm across the board, hand under its foot
  f.bone('book'); book(f);
  T2.bareArm(f, SN, EN, WN, [56, 54, 42, 46, 28], skin, ['upperarm_n', 'forearm_n'], split, side, { swell: true });
  f.bone('upperarm_n'); T2.rolledSleeve(f, SN, EN, 58, 60, 0.74, tu.c, {});
  f.bone('hand_n');
  // the hand laid flat on the oak, its fingers closed over the fore-edge; the first, broken once, will not bend with them.
  // The board is dark round it, so the skin stands clear of the wood
  f.flat([[322, 376], [340, 364], [372, 358], [386, 354], [386, 400], [368, 404], [340, 412], [322, 408]], '#120c0a', { op: 0.5 });
  for (const [J, w] of [[[[352, 399], [366, 403], [378, 403], [384, 397]], 10.6], [[[355, 391], [371, 394], [383, 394], [389, 387]], 11.6], [[[356, 382], [373, 383], [384, 382], [390, 375]], 12]]) digit(f, J, w, w * 0.84, skin, {});
  digit(f, [[355, 374], [370, 371], [383, 366], [395, 361]], 12, 9, skin, { nail: true });
  plate(f, [[320, 378], [332, 374], [346, 368], [358, 369], [364, 376], [365, 386], [363, 396], [356, 404], [344, 406], [332, 404], [320, 402]], skin, 0, 9, { shadow: sk.shade, inside: () => {
    V2.plane(f, [[326, 380], [344, 372], [358, 374], [356, 384], [334, 388]], V2.dye(skin), 0.36); f.flat([[318, 396], [340, 398], [358, 396], [366, 388], [366, 408], [318, 408]], sk.shade, { op: 0.42 });
    for (const l of [[[330, 384], [344, 378], [357, 375]], [[330, 388], [346, 385], [359, 383]], [[331, 393], [346, 392], [358, 392]]]) f.stroke(l, 1.8, sk.shade, { op: 0.7 });
    for (const q of [[359, 375], [361, 383], [359, 392]]) { f.flat(ell(q, 4, 3.4, 0.2, 8), sk.light, { op: 0.65 }); f.line(ell(q, 4.5, 3.9, 0.2, 10).slice(0, 4), 1, mix(sk.shade, INK, 0.3), { op: 0.8 }); }
    f.stroke([[338, 376], [345, 384], [349, 394]], 2.2, '#f0dcc6', { op: 0.75 }); f.stroke([[339, 375], [346, 383], [350, 393]], 0.9, sk.shade, { op: 0.8 }); } });
  H5.re(f, () => digit(f, [[330, 379], [342, 369], [353, 361], [364, 356]], 13, 9.6, skin, { nail: true }), () => require('./kit_foe3').fadeIn(f, [331, 379], [343, 368], () => digit(f, [[326, 383], [340, 371], [353, 361], [364, 356]], 14, 9.6, skin, { nail: true })));   // the thumb, flat on the oak

  // ================= neck, head: nothing you would remember
  f.bone('head');
  neck(f, [316, 262], HC, H, hA, s, 46);
  const hf = face(f, HC, H, hA, s), k = H / 98;
  Q.stubble(f, hf, '#5a4636', { k, n: 110, op: 0.35 });
  locks(f, hf, [[0.26, -0.42], [0.12, -0.545], [-0.1, -0.59], [-0.3, -0.53], [-0.44, -0.36], [-0.485, -0.12]], [[0.2, -0.35], [0.08, -0.325], [-0.04, -0.22], [-0.115, -0.04], [-0.24, 0.1], [-0.385, 0.18]], 30, HAIR, { k, w: 0.055, curl: 0.16, jit: 0.16, ink: [[0.262, -0.4], [0.24, -0.45], [0.12, -0.55], [-0.1, -0.6], [-0.3, -0.54], [-0.45, -0.37], [-0.495, -0.12], [-0.45, 0.1], [-0.38, 0.2]] });
  f.stroke(hf([[0.02, -0.575], [-0.02, -0.5], [-0.03, -0.42]]), 2.2, mix(HAIR, '#0c0808', 0.6), { op: 0.8 });   // the parting
  Q.ear(f, hf, Object.assign({}, sk, s), k);
  f.bone('torso');
  { const U = [[280, 258], [288, 268], [306, 274], [326, 272], [342, 262]], ws = [10, 14, 16, 15, 10], b = V2.band(U, ws); f.flat(V2.band(U.map(q => add(q, [2, 5])), ws), '#0e0a0c', { op: 0.4 }); cloth(f, b, tuD, { look: { maxShade: 6, inkHeavy: 2.6 } }, h => { h.hem([[284, 264], [306, 278], [328, 276], [342, 266]], 0.8); h.C([[298, 266], [302, 274], [300, 282]], 1.8); }); }
  if (!room) Q.breath(f, [382, 232]);
  return f;
}
module.exports = { build, lantern, heroes: [{ key: 'hosteller', name: 'The Hosteller (yard)', tier: 'human', w: W, h: H_, build: () => build('yard') }, { key: 'hosteller_room', name: 'The Hosteller in his hall', tier: 'human', w: W, h: H_, build: () => build('room'), flip: true }] };
