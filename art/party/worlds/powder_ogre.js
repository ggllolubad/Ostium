// World IV, elite: the Powder Ogre, redrawn 2026-12-23. "It eats blasting powder. It burps fire." The keeper of the powder store, who ate the stock.
// A barrel of a man with a barrel under his arm: small bald head sunk between the shoulders, a belly that has gone before him and hangs over
// the belt, thick short legs that are still legs. The keg is split and he is at it with his fist; black to the wrist and black round the grin.
// A length of fuse is tied on the wrist he eats with, and it is lit. What he has swallowed shows where the belly was once burst and sewn.
// Bones and parents as before (keg in the near hand, belly on the torso, fuse on the far hand).
'use strict';
const H5 = require('./kit_hand5');
const N = require('./kit_pits2');
const { G, F3, K, E, B, INK, T, T2, V2, HOT, pal, cloth, clipDraw, digit, plate, split, side, SUL, add, sub, mul, lerp, rot, mix, ell, norm, smooth } = N;
const GY = 1370;
function powderOgre() {
  const f = G.big(new N.Fig(K.foeBase(418, { groundY: GY, grimeY: null, inkW: 2.3, inkHeavy: 5, wobble: 2.4, shadowTint: '#1e1812', mud: '#241c12' })), 1.6);
  G.heavy(f, 1.5, () => draw(f)); return f;
}
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op });
  const S = pal('#a88f7a', { d: '#64504a', dd: '#2e2224', l: '#d6bea2' }), SF_ = pal('#84705f', { d: '#4c3c38', dd: '#241b1c', l: '#a8937e' }), HD = V2.dye('#573d29', { d: '#33241a', dd: '#180f0b', l: '#92704c' }), HDf = V2.dye('#3e2c1f', { d: '#251a13', dd: '#120c09', l: '#66503a' });
  const PV = [540, 970], NK = [640, 350], HC = [694, 268], H = 164, hA = 0.12;
  const SN = [528, 462], EN = [448, 706], WN = [676, 812], SF = [706, 450], EF = [878, 590], WF = [828, 408];
  const HN = [600, 1000], KN = [656, 1170], AN = [616, 1290], HF = [476, 1010], KF = [462, 1168], AF = [390, 1290];
  f.joint('pelvis', PV).joint('torso', [550, 900], 'pelvis').joint('head', NK, 'torso').joint('belly', [660, 640], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('keg', WN, 'hand_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('fuse', WF, 'hand_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  // black powder: grains, not a flat: a dark bed, coarse corns over it, some with a glint
  const powder = (region, d = 7) => { FL(region, '#141214', 1); clipDraw(f, smooth(region, true), () => { for (const p of G.strew(f, region, d)) { const r = 1.4 + f.r() * 2.4; f.flat(ell(p, r, r * 0.8, f.r() * 3, 5), f.r() < 0.16 ? '#8a8688' : f.r() < 0.5 ? '#3a363a' : '#060506'); } }); };
  const spill = (c, rx, ry, n) => { for (let i = 0; i < n; i++) { const a = f.r() * 6.28, q = Math.sqrt(f.r()), r = 1.3 + f.r() * 2.2; f.flat(ell([c[0] + Math.cos(a) * rx * q, c[1] + Math.sin(a) * ry * q], r, r * 0.8, 0, 5), f.r() < 0.14 ? '#7c787a' : '#141214'); } };
  const hatchOn = (a, b, n, l, op = 0.5) => { for (let i = 0; i <= n; i++) { const p = lerp(a, b, i / n), v = norm(sub(b, a)); f.line([p, add(p, add(mul([-v[1], v[0]], l), mul(v, l * 0.3)))], 1, S.dd, { op }); } };

  f.bone('root'); N.shadow(f, 540, GY - 7, 330, 16); N.strew(f, 230, 330, GY - 4, 4, { r: 7 });
  { const h = [[690, GY], [720, GY - 20], [760, GY - 34], [806, GY - 42], [850, GY - 30], [892, GY - 14], [930, GY]]; f.part(h.map((q, i) => (i === 0 || i === 6 ? [...q, 1] : q)), { fill: '#1a1719', shade: 0, inkW: 1.4, inkHeavy: 2.4 }); powder(h, 7); spill([810, GY - 6], 170, 10, 70); }

  // ================= far arm (upper), far leg
  F3.limb2(f, SF, EF, WF, [128, 122, 92, 104, 66], SF_, ['upperarm_f', 'forearm_f'], {});
  const leg = (H_, K_, A, sfx, sp, dy, k) => { F3.limb2(f, H_, K_, A, [190 * k, 170 * k, 122 * k, 146 * k, 84 * k], sp, ['thigh' + sfx, 'shin' + sfx], { leg: true });
    f.bone('foot' + sfx); B.bareFoot(f, [A[0] - 6, GY - 76], 1, 138 * k, mix(sp.c, '#2a1c18', 0.24), { shadow: sp.d, tex: T(f, 'mottle') }); for (let i = 0; i < 3; i++) f.stroke([[A[0] + 80 + i * 14, GY - 40 + i * 4], [A[0] + 70 + i * 14, GY - 30 + i * 4]], 2, sp.dd, { op: 0.6 });
    // the ankle: the kit's round boss goes under; the bone is a soft corner with the tendon behind it, sunk in fat
    { const c = mix(sp.c, '#2a1c18', 0.24), y = GY - 64, x = A[0] - 4; f.flat([[x - 20, y - 14], [x - 2, y - 20], [x + 18, y - 14], [x + 24, y], [x + 14, y + 9], [x - 4, y + 10], [x - 20, y + 3]], c); f.stroke([[x - 16, y - 6], [x - 9, y + 7], [x + 6, y + 10], [x + 20, y + 4]], 4.4, sp.dd, { op: 0.42, taper: 'both' }); f.stroke([[x - 6, y - 12], [x + 8, y - 11], [x + 16, y - 4]], 6, sp.l, { op: 0.26, taper: 'both' }); f.stroke([[x - 32, y - 34], [x - 29, y - 8], [x - 36, y + 14]], 5, sp.dd, { op: 0.45, taper: 'both' }); f.stroke([[x + 40, y - 6], [x + 30, y + 2], [x + 34, y + 12]], 3, sp.dd, { op: 0.4, taper: 'both' }); }
    // breeches: one leg of hide over thigh and knee, laced under it, burnt short on the outer side
    const u = lerp(K_, A, 0.34); G.leg(f, H_, K_, u, [172 * k, 178 * k, 150 * k], dy, ['thigh' + sfx, 'shin' + sfx], { slump: false, tex: 'mottle' }); f.bone('shin' + sfx); const v = norm(sub(A, K_)), n = [-v[1], v[0]], X = (a, b, c) => [...add(u, [v[0] * a + n[0] * b * k, v[1] * a + n[1] * b * k]), c];
    cloth(f, [X(-20, -72), X(16, -76, 1), X(8, -50), X(30, -34, 1), X(12, -12), X(26, 8, 1), X(10, 26), X(24, 50, 1), X(8, 74), X(-20, 72), X(-14, 0)], dy, { look: { maxShade: 9, tex: T(f, 'mottle') } }, h => { h.F([X(-16, -30), X(4, -34), X(26, -36)].map(q => q.slice(0, 2)), 9); h.F([X(-16, 24), X(6, 16), X(22, 8)].map(q => q.slice(0, 2)), 9); }); G.burn(f, [X(15, -74), X(8, -50), X(28, -34), X(12, -12)].map(q => q.slice(0, 2)), 3.4, 0.6);
    const c1 = [X(-24, -70), X(-12, 0), X(-22, 68)].map(q => q.slice(0, 2)); f.line(c1, 9, INK); f.line(c1, 5.4, '#8a744a'); };
  leg(HF, KF, AF, '_f', SF_, HDf, 0.94);

  // ================= the trunk: a slab of back and shoulder; the neck is hardly there
  f.bone('torso');
  const TR = [[640, 330], [740, 372], [812, 440], [838, 540], [846, 700], [840, 860], [790, 960], [660, 1010], [500, 1016], [400, 980], [356, 900], [340, 780], [348, 640], [368, 520], [420, 420], [500, 356], [570, 322]];
  const td = f.part(TR, { fill: S.c, light: S.l, shadow: S.d, shade: 0.2, maxShade: 40, tex: T(f, 'mottle'), texOp: 0.22, inkW: 1.7, inkHeavy: 3.8, hi: 0 });
  clipDraw(f, td, () => { FL([[330, 640], [400, 560], [440, 700], [430, 880], [500, 960], [560, 1030], [330, 1030]], S.d, 0.8); FL([[320, 780], [370, 760], [390, 900], [470, 990], [330, 1020]], S.dd, 0.55); FL([[560, 344], [650, 352], [760, 420], [800, 500], [700, 520], [600, 470], [530, 400]], S.l, 0.4);
    // the breast, heavy and slack over the belly; the collar bone; the roll at the back of the neck
    f.stroke([[610, 520], [690, 566], [790, 560], [836, 520]], 6, S.dd, { op: 0.75 }); FL([[620, 530], [700, 574], [800, 566], [840, 530], [840, 600], [700, 610]], S.d, 0.55); f.stroke([[620, 396], [700, 420], [780, 430]], 4.4, S.dd, { op: 0.6 }); f.stroke([[626, 388], [704, 411], [780, 420]], 3, S.l, { op: 0.6 }); f.stroke([[470, 372], [540, 380], [600, 360]], 6, S.dd, { op: 0.7 }); f.stroke([[430, 420], [500, 420], [560, 404]], 5, S.dd, { op: 0.5 });
    f.stroke([[380, 680], [410, 740], [400, 820]], 5, S.dd, { op: 0.6 }); hatchOn([392, 600], [400, 880], 26, 26, 0.5);
    for (let i = 0; i < 60; i++) f.flat(ell([600 + f.r() * 250, 400 + f.r() * 200], 1.5 + f.r() * 3, 1 + f.r() * 2, f.r(), 5), '#1c1618', { op: 0.6 }); });
  N.sear(f, [[380, 500], [430, 414], [500, 360], [560, 330], [590, 350], [560, 390], [520, 400], [500, 450], [450, 470], [430, 530], [396, 560]], [[410, 480], [450, 420], [520, 374]], { size: 21, reach: 24 }); f.stroke([[366, 524], [420, 420], [500, 356], [570, 322]], 5.4, INK); N.druse(f, [430, 408], -2.3, 44, 5, { ink: 1.2 }); N.grit(f, [520, 412], 26, 8);

  // ================= hips and near leg
  leg(HN, KN, AN, '_n', S, HD, 1.04);
  f.bone('pelvis'); cloth(f, [[376, 930], [470, 960], [620, 966], [740, 950], [742, 1010], [728, 1090], [660, 1140], [570, 1130], [490, 1130], [410, 1110], [360, 1060], [352, 990]], HD, { edges: [[[[376, 930], [352, 990], [360, 1060], [372, 1100]], 5], [[[740, 950], [742, 1010], [730, 1080]], 3], [[[604, 1000], [586, 1070], [566, 1130]], 3]], look: { inkW: 0, inkHeavy: 0, tex: T(f, 'mottle'), texOp: 0.5, maxShade: 22 } }, h => { h.F([[640, 970], [600, 1030], [560, 1090]], 15, { op: 0.8 }); h.F([[480, 970], [500, 1030], [540, 1090]], 15, { op: 0.8 }); h.dark([[360, 930], [440, 960], [430, 1100], [350, 1080]], 0.5); h.dark([[560, 940], [780, 930], [760, 990], [600, 1004]], 0.6); });
  { const bl = [[380, 950], [470, 974], [600, 982], [720, 966]]; f.line(bl, 27, INK); f.line(bl, 22, HD.d); f.line(bl.map(q => add(q, [0, -7])), 3, HD.l, { op: 0.8 }); f.stitches(bl.map(q => add(q, [0, 7])), '#b8986a', 1);
    // hung on it: a copper powder measure, and flint and steel on a thong
    f.line([[452, 976], [448, 1010]], 6, INK); f.line([[452, 976], [448, 1010]], 3, '#8a744a'); G.bronze(f, [[424, 1010], [474, 1010], [468, 1076], [432, 1076]].map(q => [...q, 1]), { col: G.P.copper, facet: 12, rim: 3 }); f.flat([[428, 1012], [448, 1007], [470, 1012], [448, 1017]], '#120c0a'); f.line([[474, 1028], [498, 1034], [494, 1056], [470, 1056]], 8, INK); f.line([[474, 1028], [498, 1034], [494, 1056], [470, 1056]], 4.4, G.P.copper.c); }

  // ================= the belly
  f.bone('belly');
  const BL = [[600, 600], [690, 566], [780, 560], [852, 610], [902, 700], [920, 800], [900, 890], [840, 960], [750, 1000], [650, 1000], [560, 960], [510, 880], [510, 760], [540, 660]], C = [740, 780];
  const bd = V2.open ? f.part(BL, { fill: S.c, light: S.l, shadow: S.d, shade: 0.16, maxShade: 40, tex: T(f, 'mottle'), texOp: 0.22, inkW: 0, inkHeavy: 0, hatch: false, hi: 0, cast: false }) : null;
  clipDraw(f, bd, () => { FL([[500, 700], [560, 640], [580, 760], [600, 860], [700, 930], [830, 920], [920, 850], [930, 1020], [500, 1020]], S.d, 0.72); FL([[500, 860], [600, 920], [720, 966], [850, 940], [900, 900], [880, 1020], [500, 1020]], S.dd, 0.56); FL([[700, 590], [790, 590], [860, 660], [886, 760], [830, 780], [760, 700], [680, 650]], S.l, 0.46); FL([[800, 620], [850, 680], [866, 740], [836, 710], [796, 650]], '#f2e2c8', 0.5);
    hatchOn([560, 900], [860, 930], 30, -26, 0.5); f.stroke([[560, 690], [600, 760], [600, 850]], 5, S.dd, { op: 0.4 });
    // hair down the middle of it
    for (let i = 0; i < 40; i++) { const p = [820 + f.r() * 60, 600 + f.r() * 210]; f.line([p, add(p, [4 + f.r() * 4, 8 + f.r() * 8])], 1, '#2a1c18', { op: 0.6 }); }
    // where it burst once, and was sewn: the seam gapes and there is fire in the gap
    const sm = [[872, 676], [850, 740], [872, 800], [844, 872], [772, 928], [690, 950]]; FL([[856, 660], [884, 670], [872, 740], [894, 800], [866, 886], [780, 950], [690, 972], [690, 928], [764, 902], [822, 856], [846, 800], [826, 740]], '#7a3a2a', 0.5); G.burn(f, sm, 9, 1); G.burnTree(f, sm[1], 2.8, 40, 4.4); G.burnTree(f, sm[3], 3.6, 40, 4.4); G.burnTree(f, sm[4], -2.2, 40, 4);
    for (let i = 0; i < 10; i++) { const t = 0.04 + i * 0.1, p = N.at(N.spline(sm), t), q = N.at(N.spline(sm), t + 0.04), v = norm(sub(q, p)), n = [-v[1], v[0]], l = [add(p, mul(n, 21)), add(p, mul(n, 0)), add(q, mul(n, -21))]; f.line(l, 6.4, INK); f.line(l, 3, '#b8a27a'); for (const e of [l[0], l[2]]) f.flat(ell(e, 3.6, 3.6, 0, 7), '#4a221a'); } });
  f.stroke([[770, 560], [852, 610], [902, 700], [920, 800], [900, 890], [840, 960], [750, 1000], [650, 1000], [570, 966]], 7, INK); f.line([[600, 600], [690, 566], [780, 560]], 3, INK, { op: 0.7 });
  for (const [x, y, r] of [[640, 900, 9], [662, 916, 6], [622, 918, 5], [880, 860, 7]]) N.blister(f, x, y, r); N.grit(f, [650, 940], 26, 9);

  // ================= the head: what a man looks like who has never once been wrong about dinner
  f.bone('head'); const v = { skin: S.c, shade: S.d, light: S.l, warm: '#a4503c', cool: '#4a3e48', lip: '#6e3a34', iris: '#6a5a2c', lid: 0.6, gaunt: 0, jowl: 1, age: 0.6, brow: 0.03, jaw: 0.05, chin: 0.0, chinL: 0.02, nose: { l: 0.0, b: 0.05, h: -0.008, d: -0.012 }, mouth: 'smile', browCol: '#2a1e1a', browW: 0.5, browLift: 0.6, look: [0.7, -0.4], ear: false }, k = H / 98;
  N.neck(f, [628, 360], HC, H, hA, v, 118); FL([[552, 366], [600, 356], [690, 360], [712, 372], [720, 392], [660, 408], [590, 402], [548, 388]], S.c); FL([[548, 364], [600, 358], [606, 400], [560, 396]], S.d, 0.7); f.stroke([[600, 330], [610, 366], [640, 404]], 4, S.dd, { op: 0.6 }); f.stroke([[676, 344], [690, 372], [682, 404]], 3.4, S.dd, { op: 0.5 }); const hf = N.face(f, HC, H, hA, v);
  { // singed: a cap of char with a few stubs of hair that smoke; soot rubbed down round the mouth and chin
    N.sear(f, hf([[-0.02, -0.55], [-0.2, -0.55], [-0.36, -0.44], [-0.46, -0.2], [-0.42, -0.06], [-0.32, -0.12], [-0.28, -0.26], [-0.16, -0.32], [-0.1, -0.44]]), hf([[-0.1, -0.5], [-0.28, -0.4], [-0.38, -0.2]]), { size: 13, reach: 14 }); f.line(hf([[-0.0, -0.556], [-0.2, -0.556], [-0.36, -0.44], [-0.463, -0.2], [-0.44, 0.0]]), 4.4, INK);
    for (let i = 0; i < 16; i++) { const a = -2.0 - i * 0.09, p = hf([[-0.08 + Math.cos(a) * 0.4, -0.1 + Math.sin(a) * 0.44]])[0], d = rot([10 + f.r() * 16, 0], a + hA + (f.r() - 0.5) * 0.8); f.stroke([p, add(p, mul(d, 0.6)), add(p, add(d, [f.r() * 6 - 3, 2]))], 2.4, '#1a1210'); }
    const mz = [[0.1, 0.2], [0.2, 0.19], [0.3, 0.2], [0.33, 0.25], [0.32, 0.36], [0.3, 0.46], [0.16, 0.5], [0.04, 0.44], [0.02, 0.32]]; FL(hf(mz), '#161214', 0.72); clipDraw(f, smooth(hf(mz), true), () => { for (const p of G.strew(f, hf(mz), 6)) f.flat(ell(p, 1.2 + f.r() * 1.8, 1.2 + f.r(), 0, 5), f.r() < 0.12 ? '#8a8688' : '#060506', { op: 0.9 }); });
    // the grin: lips drawn back a little off brown teeth
    const gr = hf([[0.1, 0.235], [0.16, 0.262], [0.24, 0.268], [0.318, 0.258], [0.316, 0.3], [0.25, 0.33], [0.16, 0.315]]); f.flat(gr, '#1a0c0a', { stroke: INK, sw: 1.8 }); clipDraw(f, smooth(gr, true), () => { for (const [a, b, c] of [[0.13, 0.172, 0.3], [0.18, 0.218, 0.298], [0.226, 0.268, 0.302], [0.288, 0.318, 0.296]]) f.flat(hf([[a, 0.24], [b, 0.24], [b - 0.004, c - 0.004], [a + 0.006, c]]).map(q => [...q, 1]), '#b8a070', { stroke: INK, sw: 1 }); FL(hf([[0.12, 0.31], [0.22, 0.31], [0.3, 0.3], [0.28, 0.34], [0.14, 0.34]]), '#6a2a22', 0.9); }); f.stroke(hf([[0.09, 0.22], [0.12, 0.25], [0.2, 0.264], [0.32, 0.254]]), 4, '#1a0c0a'); f.stroke(hf([[0.07, 0.19], [0.082, 0.24], [0.11, 0.29]]), 3, INK, { op: 0.8 });
    N.ear(f, hf, v, k * 1.15); f.stroke(hf([[0.0, 0.1], [0.06, 0.16], [0.05, 0.26]]), 4, S.d, { op: 0.8 }); }

  // ================= the keg, on its side under the arm: bellied staves, iron hoops, its head toward us at the back; the front stove in
  f.bone('keg'); { const a = -0.24, c = [576, 740], X = (u, w, q) => [...add(c, rot([u, w], a)), q], L2 = 206, r0 = 96, r1 = 116, edge = s => [-1, -0.6, -0.2, 0.2, 0.6, 1].map(t => [t * L2, s * (r1 - (r1 - r0) * t * t)]);
    const top = edge(-1), bot = edge(1).reverse(), body = [...top.map(([u, w]) => X(u, w)), X(L2 + 16, -60), X(L2 + 22, 0), X(L2 + 16, 60), ...bot.map(([u, w]) => X(u, w))].map(q => q.slice(0, 2));
    FL([X(-190, 90), X(200, 80), X(190, 170), X(-160, 170)].map(q => q.slice(0, 2)), '#120c0a', 0.5);
    const d = f.part(body, { fill: '#6e4a2c', light: '#ad8050', shadow: '#2e1d12', shade: 0.36, maxShade: 44, tex: T(f, 'wood'), texOp: 0.6, inkW: 1.8, inkHeavy: 4.2 });
    clipDraw(f, d, () => { for (let i = -4; i <= 4; i++) { const s = i / 4.6, y = Math.sin(s * 1.4) * 1.02; f.line([X(-L2, y * r0), X(-L2 * 0.4, y * r1 * 0.98), X(L2 * 0.4, y * r1 * 0.98), X(L2 + 10, y * r0)].map(q => q.slice(0, 2)), 3.2, '#1c110b'); f.line([X(-L2, y * r0 + 4), X(0, y * r1 + 4), X(L2, y * r0 + 4)].map(q => q.slice(0, 2)), 1.2, '#b08a5a', { op: 0.5 }); } for (let i = 0; i < 40; i++) { const u = -L2 + f.r() * L2 * 1.9, w = (f.r() - 0.5) * 210; f.line([X(u, w), X(u + 20 + f.r() * 40, w + 2)].map(q => q.slice(0, 2)), 1, i % 3 ? '#2a1a10' : '#b89262', { op: 0.5 }); }
      FL([X(-210, 40), X(0, 60), X(210, 46), X(210, 150), X(-210, 150)].map(q => q.slice(0, 2)), '#150c09', 0.5); FL([X(-180, -70), X(0, -86), X(180, -70), X(170, -50), X(0, -62), X(-180, -50)].map(q => q.slice(0, 2)), '#d0a270', 0.35);
      // the brand: a cross in a ring, burnt in, and the store's three strokes
      f.line([X(-96, -34), X(-96, 14)].map(q => q.slice(0, 2)), 6, '#1c100b'); f.line([X(-116, -14), X(-76, -14)].map(q => q.slice(0, 2)), 6, '#1c100b'); for (const u of [-52, -38, -24]) f.line([X(u, -28), X(u + 2, 8)].map(q => q.slice(0, 2)), 5, '#1c100b'); });
    const hoop = (u, w = 18) => { const y = r1 - (r1 - r0) * (u / L2) ** 2 + 3, l = [X(u - 6, -y), X(u + 8, -y * 0.5), X(u + 12, 0), X(u + 8, y * 0.5), X(u - 6, y)].map(q => q.slice(0, 2)); f.line(l, w + 5, INK); f.line(l, w, G.P.iron.c); f.line(l.slice(2).map(q => add(q, [-2, 0])), w * 0.5, G.P.iron.dd, { op: 0.6 }); f.line(l.slice(0, 3).map(q => add(q, [4, 0])), 2.4, G.P.iron.h, { op: 0.7 }); G.rivets(f, [l[1], l[3]], 4.4, G.P.iron); };
    hoop(-168); hoop(-128); hoop(118); hoop(160);
    // the head at the back end, a dished lid of three boards seen aslant
    const hd = Array.from({ length: 22 }, (_, i) => { const t = i / 22 * Math.PI * 2; return add(c, rot([-L2 - 2 + Math.cos(t) * 30, Math.sin(t) * r0], a)); }); f.part(hd, { fill: '#7e5a38', light: '#bb905e', shadow: '#3a2618', shade: 0.4, maxShade: 12, tex: T(f, 'wood'), texOp: 0.6, inkW: 1.8, inkHeavy: 3.8 }); f.line([...hd.map(q => lerp(add(c, rot([-L2 - 2, 0], a)), q, 0.82)), lerp(add(c, rot([-L2 - 2, 0], a)), hd[0], 0.82)], 2.4, '#1c110b'); for (const w of [-30, 28]) f.line([X(-L2 - 28, w), X(-L2 + 22, w + 4)].map(q => q.slice(0, 2)), 2.6, '#1c110b'); f.part(ell(add(c, rot([-L2 - 4, 58], a)), 8, 13, a, 10), { fill: '#b89a6a', shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false });
    // the front end burst: broken stave ends round a mouth of black powder, running out
    const mo = [X(170, -92), X(196, -70, 1), X(184, -48), X(214, -34, 1), X(200, -10), X(226, 6, 1), X(204, 26), X(222, 50, 1), X(198, 62), X(190, 90, 1), X(164, 84), X(140, 50), X(134, 0), X(146, -56)]; f.flat(mo, '#0c0a0b', { stroke: INK, sw: 2.4 }); powder([X(150, -20), X(176, -40), X(196, -20), X(204, 10), X(196, 50), X(176, 80), X(156, 70), X(142, 30)].map(q => q.slice(0, 2)), 7);
    for (const [u, w, l, t] of [[168, -86, 44, -0.5], [186, -46, 50, -0.1], [196, 44, 40, 0.4]]) { const p = X(u, w).slice(0, 2), Y = (m, n, q) => [...add(p, rot([m, n], a + t)), q]; f.part([Y(-10, -11, 1), Y(l, -7, 1), Y(l * 0.86, -1, 1), Y(l * 1.1, 4, 1), Y(l * 0.7, 10, 1), Y(-10, 12, 1)], { fill: '#8a6440', light: '#c89c68', shade: 0.4, inkW: 1.4, inkHeavy: 2.6, cast: false, tex: T(f, 'wood'), texOp: 0.6 }); }
    const st = X(196, 60).slice(0, 2); powder([add(st, [-22, -20]), add(st, [16, -10]), add(st, [22, 40]), add(st, [18, 130]), add(st, [10, 260]), add(st, [2, 330]), add(st, [-4, 220]), add(st, [-14, 90])], 7); spill(add(st, [6, 200]), 26, 170, 70); }

  // ================= the near arm, clamped over it; hand spread under the front hoop
  F3.limb2(f, SN, EN, WN, [172, 154, 112, 124, 80], S, ['upperarm_n', 'forearm_n'], {});
  f.bone('upperarm_n'); for (const l of [[[470, 520], [500, 546], [540, 548]], [[462, 560], [488, 580], [520, 584]]]) f.stroke(l, 3.4, '#8a4a38', { op: 0.8 }); for (const [x, y, r] of [[430, 604, 9], [448, 620, 6.4], [424, 626, 5]]) N.blister(f, x, y, r);
  f.bone('forearm_n'); { const v = norm(sub(WN, EN)), n = [-v[1], v[0]], X = (t, b) => add(lerp(EN, WN, t), mul(n, b)); f.flat([X(0.62, -50), X(0.8, -42), X(1.04, -40), X(1.04, 40), X(0.86, 42), X(0.7, 54), X(0.74, 20), X(0.64, 0), X(0.72, -20)], '#1a1416', { op: 0.6 }); G.burnTree(f, X(0.3, -6), 0.5, 76, 5); for (let i = 0; i < 26; i++) { const p = X(0.2 + f.r() * 0.6, (f.r() - 0.5) * 70); f.line([p, add(p, [6, 7])], 1, '#2a1c18', { op: 0.6 }); }
    const w = [X(0.93, -40), X(0.95, 0), X(0.92, 40)]; f.line(w, 22, INK); f.line(w, 17, HD.c); f.line(w.map(q => add(q, [-4, -2])), 2.4, HD.l, { op: 0.7 }); }
  f.bone('hand_n'); { const X = (x, y) => add([716, 826], rot([x, y], 0.16)), c = mix(S.c, '#1a1416', 0.52); for (const [y, l] of [[26, 0.86], [8, 1], [-11, 1.02], [-29, 0.92]]) digit(f, [X(34, y), X(34 + 30 * l, y - 6), X(34 + 52 * l, y - 16), X(34 + 58 * l, y - 36)], 25, 19, c, { nail: true });
    plate(f, [X(-34, -34), X(0, -44), X(32, -42), X(52, -22), X(52, 20), X(32, 40), X(0, 42), X(-34, 34)], c, 0, 7, { shadow: S.dd, w0: 2, w1: 3, inside: () => { V2.plane(f, [X(-20, -22), X(20, -36), X(44, -26), X(28, -4), X(-14, 0)], S, 0.4); for (const y of [-20, 0, 20]) f.stroke([X(-10, y * 0.7), X(18, y), X(44, y)], 4, S.dd, { op: 0.6 }); } }); H5.re(f, () => digit(f, [X(-12, -34), X(10, -62), X(36, -74), X(58, -72)], 28, 21, c, { nail: true }), () => { require('./kit_foe3').fadeIn(f, X(-16, -22), X(2, -50), () => digit(f, [X(-20, -20), X(8, -58), X(36, -74), X(58, -72)], 33, 21, c, { nail: true })); f.stroke([X(-24, -10), X(-8, -24), X(6, -36)], 5, S.dd, { op: 0.35 }); for (let i = 0; i < 30; i++) f.flat(ell(X(-30 + f.r() * 116, -40 + f.r() * 78), 1.2 + f.r() * 2.6, 1 + f.r() * 2, f.r() * 3, 6), '#0d0b0d', { op: 0.75 }); }); }

  // ================= the far forearm over the breast, a fist of powder at his mouth, the fuse on the wrist
  { const c = pal('#5e4c44', { d: '#352a28', dd: '#171214', l: '#8c7668' }); f.bone('forearm_f'); clipDraw(f, 'M700 300L920 300L1040 480L1040 730L850 730L846 650L800 560L764 470Z', () => F3.limb2(f, SF, EF, WF, [128, 122, 92, 104, 66], SF_, ['forearm_f', 'forearm_f'], {}));
    { const v = norm(sub(WF, EF)), n = [-v[1], v[0]], X = (t, b) => add(lerp(EF, WF, t), mul(n, b)); f.flat([X(0.5, -50), X(0.74, -44), X(1.05, -34), X(1.05, 34), X(0.8, 40), X(0.58, 50), X(0.66, 14), X(0.56, -10)], '#1a1416', { op: 0.66 }); }
    f.bone('hand_f'); f.part(N.E.limb(add(WF, [4, 20]), add(WF, [-16, -26]), 62, 58, { steps: 4 }), { fill: c.c, shadow: c.d, light: c.l, shade: 0.4, inkW: 1.6, inkHeavy: 3, cast: false }); const g = B.fist(f, [792, 356], -2.6, 47, c.c, { shadow: c.dd, tex: T(f, 'mottle'), texOp: 0.4 });
    powder([[748, 334], [766, 316], [792, 308], [816, 316], [822, 332], [800, 338], [772, 342]], 6); f.line([[748, 336], [766, 316], [792, 307], [816, 315], [824, 332]], 2.4, INK); spill([764, 380], 34, 60, 46);
    f.bone('fuse'); { const w = [add(WF, [-34, 14]), add(WF, [0, 24]), add(WF, [36, 12])], w2 = w.map(q => add(q, [0, 9])), tl = [add(WF, [28, 18]), add(WF, [46, 60]), add(WF, [36, 110]), add(WF, [54, 150]), add(WF, [50, 176])]; for (const l of [tl, w, w2]) { f.line(l, 9, INK); f.line(l, 5.4, '#8c8070'); f.line(l, 2, '#d8ccb0', { dash: '3 4', op: 0.9 }); } const e = tl[4]; f.line([tl[3], e], 6, '#1c1412'); G.aura(f, e, 40, 0.6); f.flat(ell(e, 7, 8, 0, 9), HOT.hot); f.flat(ell(e, 3.6, 4.4, 0, 8), HOT.white); G.sparks(f, e, 1.2, 4.6, 18, 8, 46, 1.5); } }
  f.bone('head'); N.smoke(f, hf([[-0.3, -0.5]])[0], 76, 16, 2);
}
module.exports = { heroes: [{ key: 'powder_ogre', name: 'Powder Ogre', tier: 'elite', w: 1100, h: 1400, flip: true, build: powderOgre }] };
