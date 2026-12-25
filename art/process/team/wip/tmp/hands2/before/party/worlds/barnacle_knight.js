// World I, the Barnacle Knight, redrawn (2026-12-22, to art/process/GRADING.md). "Oathbound to a drowned order. The sea has
// kept his armour on for him." A brother of the cathedral's order, harnessed as they were about 1300: a great helm over a mail
// coif, a hauberk to the thigh, the order's surcoat over it, plate at the knee, shin and elbow, a heater shield. All of that
// is still there to be read, and the sea has come over it from behind and above: a reef on his back, shoulder and helm where
// he stood with his face to the shore, thinner toward the front, mussels in every fold, worm tubes across the plates.
//   Sides: facing screen-right, breast turned toward us, so the sword arm (his right) is near, its shoulder at screen-left; the
//   shield is on the far arm and stands before him. The blade lies back over the near shoulder in the reef that has grown up
//   round it. Weight on both bent legs, the far one leading. Built facing right and mirrored; same bones as before.
'use strict';
const K = require('../kit');
const Q = require('./kit_foe2');
const { E, INK, foeBase } = K;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const { clip, tube, shadeForm, tone, barn, reef, scatter, scab, worm, musselClump, weed, stain, grip, fold, crease, split, side, unmade } = Q;
const GY = 1070;

function barnacleKnight() {
  const f = new Fig(foeBase(113, { shadowTint: '#2a2a38', mud: '#1e2a24', groundY: GY, grimeY: 900 }));
  const steel = '#6c726a', gold = '#7c6b3a', goldL = '#b39a5a', goldD = '#40331c';
  const ST = (o = {}) => Object.assign({ fill: steel, shadow: '#262d34', light: '#a9b8ae', shade: 0.32, maxShade: 14, inkW: 1.5, inkHeavy: 3, grime: true }, o);
  const ML = (o = {}) => Object.assign({ fill: '#565e5c', shadow: '#20252c', light: '#8d9a92', shade: 0.34, maxShade: 26, tex: 'mail113', texOp: 0.85, hatch: false }, o);
  const cloth = Q.dye('#343c46', { d: '#171c26', l: '#6d7886', dd: '#0c0f16' });
  const CL = (o = {}) => Object.assign({ fill: cloth.c, shadow: cloth.d, light: cloth.l, shade: 0.28, maxShade: 20, tex: 'weave113', texOp: 0.4 }, o);

  // ---- landmarks
  const P = [420, 620], T = [424, 590], NK = [444, 352], SN = [372, 404], EN = [336, 520], WN = [450, 484], SF = [508, 402], EF = [528, 566], WF = [588, 604];
  const HN = [384, 640], KN = [338, 826], AN = [292, 1000], HF = [470, 640], KF = [520, 822], AF = [552, 1000];
  f.joint('pelvis', P).joint('torso', T, 'pelvis').joint('head', NK, 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('sword', WN, 'hand_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('shield', WF, 'hand_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  const back = p => Math.atan2(-0.72, -0.7);          // the reef leans away from the light he faced
  const rust = '#7a4a2c', verd = '#5f8d7c';
  const pit = (T2, n, t0, t1) => { for (let i = 0; i < n; i++) { const p = T2.at(t0 + f.r() * (t1 - t0), -0.8 + f.r() * 1.5), r = 1 + f.r() * 2.2; f.flat(ell(p, r * 1.3, r, f.r() * 3, 6), i % 3 ? '#1c2024' : rust, { op: 0.65 }); } };

  f.flat(ell([430, 1066], 255, 22, 0, 24), '#24343a', { op: 0.5 }); f.line(ell([430, 1066], 190, 13, 0, 20).slice(11, 18), 1.4, '#7c9aa4', { op: 0.4 });

  // ---- a leg: mail to the knee, a poleyn, the greave strapped on, the iron shoe
  const leg = (H, Kp, A, s) => {
    const far = s === 'f', dim = far ? 0.24 : 0, D = c => mix(c, '#1a1f2a', dim);
    const T1 = tube([H, lerp(H, Kp, 0.86), lerp(Kp, A, 0.06), A], [104, 78, 70, 48], { bp: [[2, 0.3, 0.12, 0.3]], bq: [[0, 0.4, 0.08, 0.3]] });
    const cut = norm(sub(A, H)); split(f, () => {
      const d = f.part(T1.poly, ML({ fill: D('#565e5c') }));
      clip(f, d, () => { shadeForm(f, T1, -1, { c: '#565e5c', d: '#1f242c', l: '#8f9c94', dd: '#10141a' }, { ticks: 0, dOp: 0.62, lOp: 0.3 });
        for (const [t, a, b] of [[0.3, -0.7, 0.5], [0.62, -0.8, 0.3], [0.86, -0.9, 0.7]]) fold(f, [T1.at(t, a), T1.at(t + 0.12, (a + b) / 2), T1.at(t + 0.06, b)], 13, { c: '#565e5c', d: '#1c2128', l: '#98a69c', dd: '#0c0f14' }, { grow: 0, op: 0.8 }); });
    }, [['thigh_' + s, side(Kp, mul(cut, -1), 34)], ['shin_' + s, side(Kp, cut, 34)]]);
    f.bone('shin_' + s);
    // greave: front and back plates, hinged, a keel down the shin; leather straps gone to slime
    const G = tube([lerp(Kp, A, 0.2), lerp(Kp, A, 0.5), lerp(Kp, A, 0.98)], [80, 82, 56], { bp: [[0, 0.7, 0.16, 0.35]], steps: 8 });
    const gd = f.part([...G.poly.slice(0, 17), add(G.at(2, 0), [2, 8]), ...G.poly.slice(17), add(G.at(0, 0), [6, -7])], ST({ fill: D(steel), maxShade: 12 }));
    clip(f, gd, () => {
      f.flat(G.band(-0.02, 2.02, 0.1, 1.2), '#2a3238', { op: 0.62 }); f.flat(G.band(-0.02, 2.02, 0.52, 1.2), '#151a20', { op: 0.5 });
      f.flat(G.band(0.05, 1.95, -0.2, -0.52), '#b7c6bb', { op: far ? 0.28 : 0.5 }); f.line(G.run(0, 2, -0.12), 2, INK, { op: 0.55 }); f.line(G.run(0, 2, -0.2), 1.5, '#cfdcd0', { op: 0.55 });
      f.line(G.run(0, 2, 0.6), 1.8, INK, { op: 0.8 });
      pit(G, 22, 0, 2); for (const [t, v, l] of [[0.2, -0.6, 40], [0.7, -0.3, 60], [1.1, 0.3, 34], [0.4, 0.4, 44]]) stain(f, G.at(t, v), l, f.r() > 0.5 ? rust : verd, 4, -4);
    });
    for (const t of [0.24, 1.5]) { const b = [1.02, 0.5, 0, -0.5, -1.02].map(v => add(G.at(t, v), [0, 5 * (1 - v * v)])); f.line(b, 9, INK); f.line(b, 6, '#3a3226'); f.line(b.map(q => add(q, [0.6, -1.5])), 1.4, '#7c6a4a', { op: 0.6 }); const q = G.at(t, 0.3); f.part([add(q, [-7, -5]), add(q, [6, -4]), add(q, [6, 9]), add(q, [-7, 8])], { fill: '#6e6a52', shadow: '#24221c', inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false, sharp: true }); }
    // poleyn: a domed cop on the point of the knee with its fan to the outside
    const pn = norm(sub(A, H)), F = frame(add(Kp, [6, 0]), Math.atan2(pn[1], pn[0]) - Math.PI / 2, 1);
    f.part(F([[-34, -20], [-50, -34], [-58, -10], [-56, 18], [-44, 34], [-30, 20]]), ST({ fill: D('#5c6763'), maxShade: 8 })); for (const y of [-16, 0, 16]) f.line(F([[-34, y * 0.5], [-54, y]]), 1.5, INK, { op: 0.7 });
    const pd = f.part(F([[-40, -26], [-18, -44], [16, -46], [40, -30], [47, -2], [38, 28], [12, 42], [-20, 40], [-42, 22], [-46, -2]]), ST({ fill: D(steel) }));
    clip(f, pd, () => { f.flat(F([[-60, -56], [4, -56], [10, -8], [2, 50], [-60, 50]]), '#2f3738', { op: 0.6 }); f.flat(F([[-60, -56], [-24, -50], [-26, 0], [-18, 50], [-60, 50]]), '#14191d', { op: 0.55 }); f.flat(F([[8, -44], [30, -36], [42, -4], [20, 0], [12, -6]]), '#b9c4b6', { op: far ? 0.3 : 0.55 }); f.line(F([[4, -46], [12, -4], [2, 42]]), 2.4, INK, { op: 0.7 }); f.line(F([[8, -44], [16, -4], [6, 40]]), 2, '#cdd8ca', { op: 0.55 }); f.line(F([[-44, -8], [12, -3], [46, -6]]), 1.6, INK, { op: 0.4 }); f.line(F([[-38, -28], [0, -36], [38, -26]]), 1.8, INK, { op: 0.6 }); f.line(F([[-36, 26], [0, 33], [36, 25]]), 1.8, INK, { op: 0.6 }); for (let i = 0; i < 12; i++) f.flat(ell(F([[-34 + f.r() * 70, -34 + f.r() * 66]])[0], 1.6 + f.r() * 3.4, 1.4 + f.r() * 2, f.r() * 3, 6), i % 2 ? rust : '#1a1f24', { op: 0.55 }); for (const [x, y] of [[-26, -34], [24, -33], [-26, 30], [24, 30]]) f.rivet(F([[x, y]])[0], 2.6, '#7c847a'); });
    f.bone('foot_' + s);
    // sabaton: lames over the instep, a blunt toe, water standing in it
    const X = (u, v) => [A[0] + u, A[1] + v];
    const sd = f.part([X(-32, -16), X(-36, 12), X(-40, 40), X(-48, 56), [...X(-47, 70), 1], X(20, 71), X(90, 70), [...X(122, 69), 1], X(124, 60), X(104, 47), X(74, 35), X(48, 20), X(32, 2), X(28, -18), X(0, -23)], ST({ fill: D('#565e58'), maxShade: 13, inkHeavy: 3.2 }));
    clip(f, sd, () => {
      f.flat([X(-60, -30), X(-8, -30), X(-14, 10), X(-20, 40), X(6, 74), X(-60, 74)], '#1d2329', { op: 0.6 }); f.flat([X(8, -20), X(24, -14), X(30, 6), X(50, 26), X(38, 34), X(14, 10)], '#b3beb0', { op: far ? 0.2 : 0.42 });
      const l0 = [[[-34, 2], [-4, 10], [30, 0]], [[-38, 24], [0, 30], [44, 16]], [[-6, 72], [22, 46], [58, 26]], [[22, 72], [44, 52], [78, 35]], [[48, 72], [66, 57], [96, 42]], [[74, 72], [88, 62], [112, 50]]];
      for (const l of l0) { const q = l.map(v => X(v[0], v[1])); f.line(q, 2.4, INK, { op: 0.9 }); f.line(q.map(v => add(v, [1.2, -2.8])), 1.7, '#b7c2b4', { op: 0.5 }); }
      for (const [u, v] of [[-26, 8], [-29, 30], [14, 56], [38, 60], [60, 63]]) f.rivet(X(u, v), 2.2, '#7c847a');
      for (let i = 0; i < 14; i++) { const q = X(-40 + f.r() * 150, 10 + f.r() * 58), r = 1.6 + f.r() * 4; f.flat(ell(q, r * 1.5, r, f.r() * 3, 7), i % 2 ? rust : '#15191c', { op: 0.5 }); }
      f.flat([X(-50, 60), X(20, 57), X(70, 62), X(126, 60), X(126, 76), X(-50, 76)], '#1b211d', { op: 0.7 });
    });
  };
  // ---- far arm: mail down to the elbow, into the straps behind the shield
  const FA = tube([SF, EF, WF], [74, 58, 44]); split(f, () => { const d = f.part(FA.poly, ML({ fill: '#464d4e' })); clip(f, d, () => shadeForm(f, FA, -1, { c: '#464d4e', d: '#1a1f26', l: '#7c8880', dd: '#0c1014' }, { ticks: 0 })); }, [['upperarm_f', side(EF, [-0.35, -0.94], 24)], ['forearm_f', side(EF, [0.35, 0.94], 24)]]);

  const GF = leg(HF, KF, AF, 'f');
  f.bone('shin_f'); reef(f, scatter(f, [[508, 910], [540, 900], [566, 960], [560, 992], [530, 990]], 9, 15), 10, back); musselClump(f, [512, 868], 4, 12, 8, 1.1);
  const GN = leg(HN, KN, AN, 'n');
  f.bone('shin_n'); { const c = [[290, 870], [318, 862], [334, 890], [318, 940], [296, 984], [262, 990], [262, 940]]; scab(f, c, '#7d776a', { amp: 9 }); worm(f, [[338, 900], [326, 918], [336, 938], [322, 958], [330, 976]], 6); reef(f, scatter(f, c, 20, 15), 12, back); musselClump(f, [292, 1002], 5, 20, 8, 1.2); }
  f.bone('foot_n'); { const c = [[250, 1000], [282, 1006], [292, 1030], [280, 1068], [240, 1068], [246, 1036]]; scab(f, c, '#7a7467', { amp: 7 }); reef(f, scatter(f, c, 12, 14), 11, p => back(p)); reef(f, [[306, 1064], [330, 1066, 0.7], [366, 1066, 0.6]], 9); } weed(f, [268, 1010], 52, 13, -5);
  f.bone('foot_f'); reef(f, [[512, 1062], [528, 1064, 0.8], [660, 1064, 0.8], [640, 1066, 0.6]], 9);

  // ---- hauberk below the belt, torn; the surcoat's skirt over it, slit for riding, rotted into tongues
  f.bone('pelvis');
  { const h = [[336, 596], [318, 660], [300, 720], [292, 764], [...[312, 752], 1], [328, 772], [...[346, 756], 1], [372, 778], [...[392, 760], 1], [420, 776], [...[446, 756], 1], [470, 774], [...[494, 752], 1], [520, 766], [540, 744], [534, 690], [526, 640], [516, 596]];
    const d = f.part(h, ML({ inkHeavy: 3.4 })); clip(f, d, () => { const m = { c: '#565e5c', d: '#1c2128', l: '#93a198', dd: '#0c0f14' }; for (const [x, x1, w] of [[356, 330, 18], [398, 384, 20], [446, 448, 18], [492, 506, 18]]) fold(f, [[x, 604], [(x + x1) / 2, 690], [x1, 790]], w, m, { open: 1, op: 0.9 }); f.flat([[280, 590], [348, 590], [326, 690], [316, 790], [280, 790]], '#141a20', { op: 0.5 }); }); }
  const tongue = (pts, F) => { const d = f.part(pts, CL({ inkHeavy: 3 })); clip(f, d, F); };
  tongue([[332, 592], [316, 650], [296, 716], [280, 774], [272, 818], [...[284, 806], 1], [...[292, 838], 1], [306, 812], [...[318, 830], 1], [330, 796], [...[342, 806], 1], [352, 752], [366, 690], [378, 640], [392, 594]], () => { for (const [x, x1, w] of [[346, 292, 17], [368, 322, 18], [384, 350, 12]]) fold(f, [[x, 600], [(x + x1) / 2 - 2, 700], [x1, 830]], w, cloth, { open: 1 }); f.flat([[262, 590], [336, 590], [300, 720], [280, 840], [250, 840]], cloth.dd, { op: 0.4 }); });
  tongue([[402, 594], [398, 660], [396, 716], [392, 758], [...[404, 748], 1], [...[410, 790], 1], [424, 752], [434, 762], [...[446, 742], 1], [456, 690], [458, 640], [456, 594]], () => { for (const [x, x1, w] of [[418, 408, 14], [442, 436, 14]]) fold(f, [[x, 600], [(x + x1) / 2, 690], [x1, 790]], w, cloth, { open: 1 }); });
  tongue([[468, 594], [480, 650], [490, 704], [498, 752], [...[508, 738], 1], [...[520, 782], 1], [532, 744], [...[546, 770], 1], [558, 734], [552, 680], [538, 630], [522, 594]], () => { for (const [x, x1, w] of [[486, 508, 15], [508, 540, 14]]) fold(f, [[x, 600], [(x + x1) / 2, 690], [x1, 790]], w, cloth, { open: 1 }); });

  // ---- trunk: the surcoat over the hauberk, drawn in at the belt, half its breast eaten through to the mail
  f.bone('torso');
  const trunk = [[408, 350], [366, 362], [334, 392], [318, 446], [320, 510], [332, 560], [338, 604], [380, 612], [430, 616], [480, 612], [520, 602], [532, 556], [542, 498], [544, 440], [532, 394], [502, 362], [464, 348]];
  { const d = f.part(trunk, CL({ maxShade: 30, inkHeavy: 4 }));
    clip(f, d, () => {
      f.flat([[300, 340], [372, 340], [356, 430], [362, 520], [380, 620], [300, 620]], cloth.dd, { op: 0.5 });
      f.flat([[470, 384], [510, 396], [524, 440], [516, 486], [488, 500], [466, 470], [462, 420]], cloth.l, { op: 0.3 });
      for (const [p, w, o] of [[[[404, 366], [420, 420], [456, 452]], 15, { grow: 0 }], [[[512, 372], [500, 420], [470, 456]], 15, { grow: 0 }], [[[392, 440], [412, 520], [424, 600]], 15, {}], [[[372, 470], [380, 540], [392, 604]], 13, {}], [[[536, 460], [516, 530], [494, 602]], 15, {}], [[[470, 480], [466, 540], [462, 604]], 13, {}]]) fold(f, p, w, cloth, o);
      for (const x of [352, 372, 398, 420, 446, 470, 492, 508]) fold(f, [[x + (430 - x) * -0.1, 566], [x, 596], [x + 1, 614]], 8, cloth, { grow: 0.8 });
      // the hole over the breast: mail underneath, the wool hanging from its edge
      const hole = [[428, 476], [440, 462, 1], [452, 470], [464, 458, 1], [478, 468], [494, 480, 1], [492, 502], [500, 524, 1], [482, 530], [474, 552, 1], [462, 534], [446, 550, 1], [440, 524], [424, 510, 1], [434, 494]]; const hd = f.part(hole, ML({ inkW: 1.6, inkHeavy: 2.6, cast: false, shade: 0.2 })); clip(f, hd, () => { for (let y = 462, r = 0; y < 556; y += 6.4, r++) for (let x = 420 + (r % 2) * 4; x < 504; x += 8) { f.line([[x - 4, y], [x - 2.6, y + 4], [x + 2.6, y + 4], [x + 4, y]], 2, '#12171d'); f.line([[x - 2.6, y + 2.6], [x, y + 3.6], [x + 2.4, y + 2.4]], 1, (x * 7 + r * 5) % 11 < 3 ? '#8a5a34' : '#a9b6b0', { op: 0.75 }); } f.flat([[410, 450], [510, 450], [506, 480], [470, 474], [434, 492], [430, 540], [410, 540]], '#0b0e14', { op: 0.55 }); });
      for (const [a, l] of [[[436, 462], 30], [[452, 458], 20], [[486, 474], 26]]) f.stroke([a, add(a, [2, l * 0.6]), add(a, [-1, l])], 7, cloth.c);
      // the order's cross sewn on the breast: what is left of it, in a gilt braid gone green
      f.line([[474, 382], [472, 414], [470, 448]], 13, INK, { op: 0.75 }); f.line([[444, 408], [472, 412], [508, 408]], 13, INK, { op: 0.75 }); f.line([[474, 383], [472, 414], [470, 446]], 9.5, gold); f.line([[446, 408], [472, 412], [506, 408]], 9.5, gold);
      for (const [a, b] of [[[471, 384], [469, 445]], [[447, 405.5], [506, 405.5]]]) f.line([a, b], 1.6, goldL, { op: 0.65 }); for (const [x, y] of [[452, 409], [464, 411], [482, 411], [497, 409], [473, 396], [471, 428], [470, 440]]) f.line([[x - 2, y - 4], [x + 2, y + 4]], 1.1, goldD, { op: 0.9 }); f.flat([[490, 402], [512, 400], [512, 416], [498, 415]], cloth.c); f.stroke([[472, 440], [470, 460], [466, 470]], 3, '#6e8a72', { op: 0.6 });
    }); }
  // the sword belt, thick hide swollen with water, buckled in front; an empty scabbard hangs from it behind the near hip
  { const b = [[330, 590], [370, 602], [430, 608], [486, 603], [526, 590]]; f.line(b, 25, INK); f.line(b, 20, '#3d3224'); f.line(b.map(q => add(q, [0, -6])), 3, '#7c6844', { op: 0.7 }); f.line(b.map(q => add(q, [0, 7])), 4, '#16110c', { op: 0.6 }); for (let i = 0; i < 9; i++) { const q = lerp(b[0], b[4], 0.06 + i * 0.1); f.flat(ell(add(q, [0, 14 * Math.sin(Math.PI * (0.06 + i * 0.1)) + 1]), 2, 2, 0, 6), '#120e0a'); }
    f.part([[448, 588], [482, 586], [484, 622], [450, 625]], { fill: '#7e6c3c', shadow: goldD, light: goldL, shade: 0.4, maxShade: 5, inkW: 1.8, inkHeavy: 2.6, sharp: true, hatch: false }); f.flat([[456, 596], [475, 595], [476, 614], [457, 616]].map(q => [...q, 1]), '#241c12'); f.line([[466, 596], [492, 606]], 4, INK); f.line([[466, 596], [491, 605]], 2.2, goldL); stain(f, [470, 624], 40, verd, 4); }
  f.bone('pelvis');
  { const S0 = tube([[344, 612], [300, 720], [252, 846]], [30, 27, 20]); const d = f.part(S0.poly, { fill: '#3a2e20', shadow: '#15100c', light: '#7a6644', shade: 0.4, maxShade: 9, inkHeavy: 3 }); clip(f, d, () => { f.flat(S0.band(0, 2, -0.3, -0.7), '#92794e', { op: 0.35 }); for (const t of [0.4, 0.9, 1.3]) f.line([S0.at(t, -1), S0.at(t + 0.06, 0), S0.at(t, 1)], 1.6, INK, { op: 0.6 }); });
    for (const [a, b] of [[0, 0.22], [1.72, 2]]) f.part([...S0.band(a, b, -1.16, 1.16, 3)], { fill: '#7e6c3c', shadow: goldD, light: goldL, shade: 0.4, maxShade: 5, inkW: 1.5, inkHeavy: 2.2, hatch: false });
    f.flat(ell(S0.at(0.02, 0), 11, 4.5, -0.35, 10), '#0b0908'); f.line([[338, 596], [352, 616], [346, 640]], 8, INK); f.line([[338, 596], [352, 616], [346, 640]], 5, '#4a3c28');
    reef(f, scatter(f, S0.band(0.7, 1.7, -0.9, 0.9), 12, 13), 9, back); musselClump(f, S0.at(1.05, 0.5), 4, 10, 16, 1); weed(f, S0.at(1.5, 0), 86, 16, -8); weed(f, [410, 622], 74, 15, 6); weed(f, [506, 612], 96, 17, 8, '#343a1a'); }

  // ---- the reef over his back and ribs: a crust with an edge, the colony on it
  f.bone('torso');
  { const c = [[392, 352], [356, 356], [316, 378], [284, 424], [276, 486], [290, 544], [308, 584], [342, 566], [352, 516], [346, 470], [358, 432], [388, 404], [404, 378]];
    scab(f, c, '#7f796c', { amp: 12, step: 16 }); worm(f, [[370, 420], [388, 440], [378, 462], [394, 482], [390, 506]], 7); worm(f, [[352, 540], [372, 548], [386, 538], [398, 552]], 6); }

  // ---- the helm: iron, flat-topped, its brow and nose bound with a cross of latten
  f.bone('head');
  // the mail coif and its skirt over the shoulders
  { const cf = [[400, 314], [392, 344], [372, 372], [384, 388], [410, 384], [440, 396], [470, 398], [500, 388], [520, 372], [512, 348], [506, 318]]; const d = f.part(cf, ML({ inkHeavy: 3 })); clip(f, d, () => { f.flat([[380, 306], [520, 306], [516, 340], [460, 356], [400, 346]], '#0b0e14', { op: 0.6 }); for (const p of [[[420, 340], [412, 366], [404, 394]], [[456, 346], [458, 374], [454, 402]], [[492, 340], [498, 366], [504, 392]]]) fold(f, p, 13, { c: '#565e5c', d: '#1c2128', l: '#98a69c', dd: '#0c0f14' }, { open: 1 }); }); }
  const hF = frame([464, 254], 0.07, 162);
  const helm = hF([[-0.4, 0.46], [-0.47, 0.1], [-0.45, -0.24], [-0.36, -0.46], [-0.1, -0.53], [0.18, -0.51], [0.34, -0.42], [0.42, -0.14], [0.47, 0.08], [0.45, 0.32], [0.33, 0.52], [0.12, 0.57], [-0.16, 0.54]]);
  { const d = f.part(helm, ST({ maxShade: 26, shade: 0.24, inkHeavy: 4 }));
    clip(f, d, () => {
      f.flat(hF([[-0.6, -0.6], [-0.2, -0.6], [-0.16, -0.1], [-0.2, 0.3], [-0.12, 0.7], [-0.6, 0.7]]), '#262d35', { op: 0.72 }); f.flat(hF([[-0.6, -0.6], [-0.36, -0.6], [-0.33, 0], [-0.36, 0.7], [-0.6, 0.7]]), '#12161c', { op: 0.6 });
      f.flat(hF([[0.02, -0.46], [0.2, -0.45], [0.21, -0.2], [0.04, -0.2]]), '#c4d1c5', { op: 0.42 }); f.flat(hF([[0.02, 0.12], [0.18, 0.12], [0.17, 0.44], [0.05, 0.42]]), '#c4d1c5', { op: 0.34 });
      f.flat(hF([[0.3, 0.02], [0.5, 0.02], [0.46, 0.6], [0.28, 0.6]]), '#262d35', { op: 0.5 });
      // skull plate lapped over the lower wall, riveted
      f.line(hF([[-0.5, -0.2], [-0.1, -0.13], [0.3, -0.15], [0.46, -0.18]]), 2.4, INK, { op: 0.85 }); f.line(hF([[-0.5, -0.215], [-0.1, -0.145], [0.3, -0.165]]), 1.8, '#c4d1c5', { op: 0.5 });
      // dents and old cuts
      f.stroke(hF([[-0.02, 0.2], [0.06, 0.32], [0.1, 0.46]]), 5, '#1b2127', { op: 0.7 }); f.line(hF([[-0.01, 0.2], [0.075, 0.32], [0.115, 0.45]]), 1.4, '#dbe6da', { op: 0.6 }); f.stroke(hF([[0.05, -0.42], [0.16, -0.32]]), 4, '#1b2127', { op: 0.6 });
      for (let i = 0; i < 40; i++) { const p = hF([[-0.3 + f.r() * 0.75, -0.48 + f.r() * 1.0]])[0], r = 1 + f.r() * 3; f.flat(ell(p, r * 1.4, r, f.r() * 3, 7), [rust, '#1a1f24', '#8a5a34'][i % 3], { op: 0.5 }); }
      for (const [x, y, l, c] of [[0.0, -0.08, 34, rust], [0.13, 0.02, 60, rust], [0.36, 0.06, 66, verd], [-0.08, 0.06, 44, verd], [0.22, 0.3, 40, rust]]) stain(f, hF([[x, y]])[0], l, c, 5, -2);
    });
    // the cross of latten: brow band with the sights cut in it, the nose piece down to the chin
    const LT = (o = {}) => ({ fill: gold, shadow: goldD, light: goldL, shade: 0.3, maxShade: 5, inkW: 1.6, inkHeavy: 2.6, hatch: false, cast: true, castOp: 0.5, ...o });
    f.part(hF([[-0.3, -0.12], [0.0, -0.075], [0.26, -0.085], [0.45, -0.11], [0.475, 0.05], [0.28, 0.085], [0.0, 0.08], [-0.29, 0.03]]), LT());
    f.part(hF([[0.2, -0.42], [0.31, -0.42], [0.345, -0.08], [0.36, 0.1], [0.345, 0.4], [0.31, 0.5], [0.225, 0.5], [0.235, 0.1], [0.23, -0.08]]), LT());
    f.flat(hF([[-0.19, -0.05], [0.0, -0.018], [0.19, -0.02, 1], [0.19, 0.022, 1], [0.0, 0.022], [-0.19, -0.012]]), '#050406'); f.flat(hF([[0.385, -0.03, 1], [0.46, -0.045], [0.465, -0.005], [0.385, 0.012, 1]]), '#050406');
    f.line(hF([[-0.18, 0.0], [0.0, 0.034], [0.18, 0.034]]), 1.7, '#bda566', { op: 0.75 });
    f.flat(hF([[0.1, -0.006], [0.135, -0.012], [0.15, 0.004], [0.115, 0.012]]), '#a9c4bc', { op: 0.9 });      // something wet looks out
    for (const [x, y] of [[-0.25, -0.06], [-0.25, 0.0], [0.28, -0.36], [0.29, -0.24], [0.3, 0.16], [0.3, 0.28], [0.28, 0.42], [0.41, 0.045]]) f.rivet(hF([[x, y]])[0], 3, '#9b8446');
    // breaths, cut as a cross of small slots
    for (const [x, y] of [[0.02, 0.3], [0.07, 0.3], [0.12, 0.3], [0.17, 0.3], [0.095, 0.2], [0.095, 0.25], [0.095, 0.35], [0.095, 0.4]]) f.flat(hF([[x - 0.011, y - 0.018], [x + 0.011, y - 0.016], [x + 0.011, y + 0.016], [x - 0.011, y + 0.016]]), '#08080a');
    // the crest: the order's cross in gilt bronze on its socket, one arm sheared off, leaning
    const cF = frame(hF([[-0.06, -0.5]])[0], 0.13, 1); f.part(cF([[-12, 8], [-10, -60], [-9, -88], [-24, -90], [-34, -96], [-31, -106], [-24, -112], [-9, -112], [-9, -138], [-14, -150], [0, -164], [14, -150], [9, -138], [9, -112], [36, -113], [48, -118], [54, -102], [48, -88], [36, -91], [9, -90], [10, -60], [12, 8]].map((q, i) => [q[0], q[1], [0, 3, 6, 7, 11, 12, 13, 15, 18, 20].includes(i) ? 1 : 0].slice(0, 3))), LT({ maxShade: 7 }));
    f.line(cF([[-4, 0], [-4, -84]]), 2, goldL, { op: 0.8 }); f.line(cF([[-3, -112], [-2, -150]]), 1.8, goldL, { op: 0.8 }); f.line(cF([[12, -108], [46, -110]]), 1.8, goldL, { op: 0.8 }); f.line(cF([[4, 0], [4, -88]]), 1.4, goldD, { op: 0.9 });
    f.part(cF([[-7, -101], [0, -109], [7, -101], [0, -93]]), LT({ inkW: 1.2, inkHeavy: 1.4, cast: false })); for (const [x, y, l] of [[6, -88, 40], [-5, -60, 34], [44, -90, 16]]) stain(f, cF([[x, y]])[0], l, verd, 4, 1);
    // the reef over its crown and nape, spilling toward the brow
    const c = hF([[-0.44, 0.4], [-0.52, 0.1], [-0.51, -0.26], [-0.4, -0.5], [-0.14, -0.6], [0.08, -0.57], [0.1, -0.48], [-0.04, -0.42], [-0.12, -0.28], [-0.24, -0.18], [-0.22, 0.02], [-0.3, 0.16], [-0.27, 0.32]]);
    scab(f, c, '#847e70', { amp: 11, step: 15 }); worm(f, hF([[-0.27, 0.3], [-0.2, 0.34], [-0.21, 0.42], [-0.13, 0.46]]), 5.5); worm(f, hF([[-0.24, 0.2], [-0.16, 0.24], [-0.18, 0.31]]), 4.5);
    reef(f, scatter(f, c, 46, 16), 13, p => Math.atan2(p[1] - 280, p[0] - 480)); reef(f, hF([[0.0, -0.46], [0.05, -0.5], [-0.08, -0.36], [-0.17, -0.12], [-0.18, 0.18], [-0.1, 0.5], [-0.16, 0.44]]), 8, -1.9);
    musselClump(f, hF([[-0.34, 0.42]])[0], 6, 22, 14, 1.25); weed(f, hF([[-0.24, 0.5]])[0], 88, 17, -8); weed(f, hF([[0.36, 0.5]])[0], 58, 12, 4, '#3a4020'); }

  // ---- near arm: mail sleeve, a couter; the forearm comes back up to the hilt at his breast
  const NA = tube([SN, EN, WN], [86, 66, 46], { bp: [[0, 0.35, 0.1, 0.3]], bq: [[1, 0.25, 0.1, 0.2]] });
  const eb = norm(sub(norm(sub(SN, EN)), norm(sub(WN, EN))));      // the elbow's bisector: the arm is bent double, a level cut would give the sleeve's end to the upper arm
  split(f, () => { const d = f.part(NA.poly, ML({ inkHeavy: 3.4 })); clip(f, d, () => { shadeForm(f, NA, -1, { c: '#565e5c', d: '#1f242c', l: '#98a69c', dd: '#10141a' }, { ticks: 0, dOp: 0.6 }); const m = { c: '#565e5c', d: '#1c2128', l: '#98a69c', dd: '#0c0f14' }; fold(f, [NA.at(0.6, -0.8), NA.at(0.8, 0), NA.at(0.78, 0.8)], 12, m, { grow: 0 }); fold(f, [NA.at(1.24, -0.9), NA.at(1.3, 0), NA.at(1.2, 0.8)], 12, m, { grow: 0 }); fold(f, [NA.at(1.5, -0.9), NA.at(1.56, 0), NA.at(1.5, 0.8)], 10, m, { grow: 0 }); }); }, [['upperarm_n', side(EN, eb, 30)], ['forearm_n', side(EN, mul(eb, -1), 30)]]);
  f.bone('forearm_n');
  // vambrace: a splinted guard on the forearm
  { const V = tube([lerp(EN, WN, 0.36), lerp(EN, WN, 0.92)], [68, 52]); const d = f.part(V.poly, ST({ maxShade: 9, inkHeavy: 2.8 })); clip(f, d, () => { for (const v of [-0.6, -0.2, 0.2, 0.6]) { f.line(V.run(0, 1, v), 2, INK, { op: 0.75 }); f.line(V.run(0, 1, v - 0.09), 1.6, '#c9d6ca', { op: 0.5 }); } f.flat(V.band(0, 1, 0.3, 1.2), '#1d232a', { op: 0.5 }); pit(V, 12, 0, 1); }); for (const t of [0.12, 0.86]) { const b = [1, 0.5, 0, -0.5, -1].map(v => V.at(t + 0.05 * (1 - v * v), v)); f.line(b, 8.4, INK); f.line(b, 5.6, '#4a3c28'); f.line(b.slice(2), 1.4, '#937b50', { op: 0.6 }); } }
  // couter on the elbow's point
  { const F = frame(add(EN, [-4, 4]), 0.25, 1), d = f.part(F([[-34, -20], [-12, -38], [18, -34], [36, -10], [32, 18], [8, 36], [-22, 32], [-40, 8]]), ST({ maxShade: 9 })); clip(f, d, () => { f.flat(F([[-50, -40], [-8, -44], [-14, 0], [2, 44], [-50, 44]]), '#232a31', { op: 0.7 }); f.flat(F([[6, -26], [22, -20], [26, 0], [12, 6], [4, -8]]), '#c9d6ca', { op: 0.5 }); f.line(F([[-4, -36], [2, 0], [-6, 34]]), 2, INK, { op: 0.6 }); }); }
  f.bone('upperarm_n'); { const c = NA.band(0.24, 0.86, 0.1, 1.12); scab(f, c, '#7d776a', { amp: 7 }); reef(f, scatter(f, c, 13, 15), 11, back); musselClump(f, NA.at(0.9, 0.7), 4, 12, 8, 1.1); }

  // ---- the sword, back over the shoulder: guard and hilt at his breast, the blade sunk in the reef on the way
  const sA = Math.atan2(-0.8, -0.6) + 0.13, sF = frame(add(WN, [6, -4]), sA, 1);
  f.bone('sword');
  { const B0 = [[44, -12], [150, -10.5], [300, -9], [352, -6.5], [378, 1, 1], [350, 7], [300, 9], [150, 10.5], [44, 12]]; const d = f.part(sF(B0), ST({ fill: '#7b8685', light: '#d5e0da', maxShade: 5, hatch: false })); clip(f, d, () => { f.flat(sF([[20, 0], [370, 0], [370, 14], [20, 14]]), '#353f46', { op: 0.75 }); f.line(sF([[30, 0], [250, 0]]), 5, '#262e35'); f.line(sF([[30, -2.2], [250, -2]]), 1.3, '#e8f0ea', { op: 0.8 }); for (let i = 0; i < 26; i++) { const p = sF([[40 + f.r() * 320, -9 + f.r() * 18]])[0]; f.flat(ell(p, 1.4 + f.r() * 3, 1 + f.r() * 1.4, sA, 6), i % 2 ? rust : '#1f262c', { op: 0.65 }); } });
    f.line(sF([[34, -9.6], [150, -8.4], [296, -7]]), 1.6, '#eef5ee', { op: 0.75 }); for (const x of [212, 318]) f.flat(sF([[x - 4, 11.5], [x, 5.5], [x + 5, 11]]), INK);
    f.line(sF([[-34, 0], [40, 0]]), 15, INK); f.line(sF([[-34, 0], [40, 0]]), 11, '#2f271c'); for (let i = 0; i < 9; i++) f.line(sF([[-32 + i * 6, -5], [-28 + i * 6, 5]]), 1.6, '#6b5636', { op: 0.8 });
    f.part(sF([[36, -52], [48, -54], [47, -8], [50, 0], [47, 8], [48, 52], [36, 54], [38, 8], [38, -8]]), ST({ fill: '#5f6a68', maxShade: 5, inkW: 1.6 })); f.part(sF([[-60, -12], [-46, -16], [-34, -8], [-33, 8], [-46, 16], [-60, 12], [-64, 0]]), ST({ fill: '#5f6a68', maxShade: 6 })); f.line(sF([[-52, -9], [-42, -9]]), 2, '#c9d6ca', { op: 0.6 }); }
  f.bone('hand_n');
  { const look = ST({ fill: '#5d6866', maxShade: 6 }); const g = grip(f, sF([[-6, 0]])[0], sA, add(WN, [-16, 12]), 50, look, { back: true, tone: { c: '#5d6866', d: '#20262d', l: '#b4c2b6', dd: '#0d1116' }, wrist: 24, nails: false }); for (const [a, b] of [[-0.5, 0.1], [-0.28, 0.12]]) f.line([g.P(a, 0.5), g.P(a + 0.06, 0), g.P(a, -0.48)], 2, INK, { op: 0.6 }); reef(f, [g.P(-0.42, 0.24), g.P(-0.34, 0.02), g.P(-0.52, -0.1)], 8, -1.9); }

  // ---- the near shoulder: the reef's highest ground, grown up round the blade
  f.bone('torso');
  { const c = [[318, 392], [336, 358], [370, 340], [402, 344], [416, 366], [404, 392], [388, 414], [384, 442], [364, 452], [346, 444], [320, 446], [306, 420]];
    f.flat(c.map(q => add(q, [6, 12])), '#0c0f16', { op: 0.5 }); scab(f, c, '#8b8475', { amp: 13, step: 16 });
    // a dead tree coral, bleached, snapped short
    const br = (p, a, l, w, n) => { const q = add(p, rot([l, 0], a)), m = add(lerp(p, q, 0.5), rot([0, (f.r() - 0.5) * l * 0.3], a)), T1 = tube([p, m, q], [w, w * 0.86, w * 0.66], { steps: 4 }); if (n) for (const d of [-0.62, 0.05, 0.6]) if (f.r() > 0.12) br(lerp(m, q, 0.5 + f.r() * 0.5), a + d + (f.r() - 0.5) * 0.4, l * (0.55 + f.r() * 0.3), w * 0.62, n - 1); f.flat([...T1.poly.slice(0, 9), add(q, rot([w * 0.3, 0], a)), ...T1.poly.slice(9)], '#9d8a76', { stroke: INK, sw: 1.6 }); f.flat(T1.band(0, 2, -0.1, -0.9), '#5a4a48', { op: 0.6 }); f.line(T1.run(0.1, 1.9, 0.4), w * 0.2, '#d8c8ae', { op: 0.75 }); for (let i = 0; i < 4; i++) f.flat(ell(T1.at(f.r() * 2, -0.5 + f.r()), 0.9, 1, 0, 5), '#3a2f30', { op: 0.7 }); };
    br([322, 380], -2.35, 30, 13, 2); br([344, 354], -1.95, 32, 12, 2);
    worm(f, [[376, 446], [390, 428], [378, 412], [392, 396]], 7);
    reef(f, scatter(f, c, 40, 17), 15, p => Math.atan2(p[1] - 430, p[0] - 380)); musselClump(f, [344, 446], 9, 34, 12, 1.35, 1.4); weed(f, [330, 446], 76, 16, -6); weed(f, [372, 450], 54, 13, 5, '#3a4020'); }
  { const c = [[392, 352], [356, 356], [316, 378], [284, 424], [276, 486], [290, 544], [308, 584], [342, 566], [352, 516], [346, 470], [340, 440]].map(q => add(q, [0, 0])); reef(f, scatter(f, c, 38, 17, p => p[1] < 440 ? 0.1 : 1), 14.5, Math.PI + 0.35); musselClump(f, [330, 560], 6, 16, 16, 1.2); }
  // ---- the shield: limewood boards under painted hide, on the far arm, its face turned from us toward the foe
  f.bone('shield');
  { const e = [[536, 398], [604, 404], [672, 384], [688, 470], [682, 560], [662, 648], [636, 720], [...[612, 782], 1], [582, 726], [554, 654], [536, 570], [530, 470]];
    f.part(e.map(q => add(q, [-15, 5])), { fill: '#3d3022', shadow: '#17110d', light: '#7a6444', shade: 0.3, maxShade: 6, inkHeavy: 3 });     // its thickness, boards end on
    const hide = { c: '#6f7a74', d: '#2c353a', l: '#a9b5a8', dd: '#171d22' }, d = f.part(e, { fill: hide.c, shadow: hide.d, light: hide.l, shade: 0.26, maxShade: 26, inkHeavy: 4, hatch: false });
    clip(f, d, () => {
      f.flat([[520, 380], [590, 380], [584, 520], [592, 660], [612, 790], [520, 790]], hide.d, { op: 0.6 }); f.flat([[616, 396], [664, 392], [674, 470], [660, 560], [634, 540], [622, 460]], hide.l, { op: 0.3 });
      f.stroke([[604, 400], [606, 520], [606, 640], [611, 780]], 5, hide.dd, { op: 0.45 }); f.stroke([[611, 402], [613, 520], [612, 650]], 4, hide.l, { op: 0.5 });      // the keel of its curve
      // where the hide has rotted off: three boards, their grain, a split
      const bd = [[548, 560], [574, 540], [606, 560], [644, 556], [672, 590], [664, 650], [636, 730], [612, 790], [580, 730], [552, 660]], b = f.part(bd, { fill: '#5e4a32', shadow: '#231a13', light: '#97794e', shade: 0.2, maxShade: 10, inkW: 1.7, inkHeavy: 3, cast: false, hatch: false }); clip(f, b, () => { for (const x of [576, 612, 646]) { f.line([[x, 530], [x + 1, 650], [x - (x - 612) * 0.4, 800]], 3, INK, { op: 0.9 }); f.line([[x + 3, 530], [x + 4, 650], [x + 3 - (x - 612) * 0.4, 800]], 1.4, '#a88a5c', { op: 0.5 }); } for (let i = 0; i < 26; i++) { const x = 548 + i * 5; f.line([[x, 540], [x + 2 * Math.sin(i), 620], [x + (612 - x) * 0.34, 740]], 1, INK, { op: 0.35 }); } f.flat([[540, 530], [690, 530], [676, 566], [640, 560], [606, 572], [572, 556], [548, 580]], '#0c0a0c', { op: 0.5 }); });
      for (const [a, w, l] of [[[570, 546], 12, 26], [[624, 562], 14, 34], [[652, 566], 10, 22]]) f.part([add(a, [-w, -6]), add(a, [w, -8]), add(a, [w * 0.7, l * 0.6]), [...add(a, [1, l]), 1], add(a, [-w * 0.7, l * 0.5])], { fill: hide.c, shadow: hide.d, light: hide.l, inkW: 1.4, inkHeavy: 2.2, hatch: false, cast: true });
      // the order's cross in relief, gilt over gesso, worn to the ground
      const X1 = [[598, 416], [622, 414], [624, 478], [668, 470], [670, 496], [625, 502], [622, 556], [602, 558], [600, 504], [556, 506], [553, 482], [599, 481]].map(q => [...q, 1]); const cx = f.part(X1, { fill: '#786739', shadow: goldD, light: goldL, shade: 0.3, maxShade: 5, inkW: 1.7, inkHeavy: 2.6, hatch: false }); clip(f, cx, () => { for (let i = 0; i < 16; i++) { const p = [556 + f.r() * 112, 416 + f.r() * 140], r = 3 + f.r() * 6; f.flat([add(p, [-r, 0]), add(p, [-r * 0.2, -r * 0.7]), add(p, [r, -r * 0.2]), add(p, [r * 0.3, r * 0.6])], i % 2 ? '#8f8a78' : '#4c4630', { op: 0.75 }); } f.line([[602, 418], [604, 478]], 2, '#c4ab68', { op: 0.6 }); f.line([[628, 480], [668, 473]], 2, '#c4ab68', { op: 0.6 }); });
      for (const [x, y, l, c] of [[570, 420, 70, verd], [650, 412, 50, rust], [588, 508, 40, verd], [664, 500, 60, verd]]) stain(f, [x, y], l, c, 6, 1);
      // two old cuts in the hide, the wood showing pale
      f.stroke([[632, 404], [646, 430], [652, 460]], 6, INK, { op: 0.8 }); f.stroke([[634, 408], [647, 431], [651, 452]], 2.4, '#b59a6c');
    });
    // iron rim, sprung loose at the near corner
    f.line([[534, 470], [536, 400], [604, 406], [672, 386], [687, 470], [682, 560]], 8, INK); f.line([[534, 470], [536, 400], [604, 406], [672, 386], [687, 470], [682, 560]], 5, '#5d6866'); f.line([[540, 398], [604, 403.5], [670, 384]], 1.6, '#cbd8cc', { op: 0.7 });
    unmade(f, [566, 606], 15, 10, 0.5);
    const c1 = [[606, 700], [640, 640], [676, 590], [690, 560], [694, 610], [672, 676], [640, 740], [612, 792], [584, 744], [590, 716]], c2 = [[528, 392], [566, 392], [580, 404], [560, 420], [546, 452], [528, 470]];
    scab(f, c1, '#7f796c', { amp: 10 }); reef(f, scatter(f, c1, 40, 16), 14, p => Math.atan2(p[1] - 600, p[0] - 600) * 0.8); scab(f, c2, '#847e70', { amp: 8 }); reef(f, scatter(f, c2, 11, 15), 12, -2);
    worm(f, [[604, 706], [590, 694], [598, 680], [588, 668]], 6); worm(f, [[612, 712], [604, 690], [612, 672]], 5); worm(f, [[660, 610], [648, 600], [652, 586]], 5); musselClump(f, [640, 700], 8, 26, 22, 1.35); musselClump(f, [540, 440], 5, 10, 18, 1.2);
    for (const [x, y, l, w, s] of [[596, 762, 92, 17, -6], [614, 784, 124, 20, 4], [636, 740, 84, 15, 7]]) weed(f, [x, y], l, w, s, x === 614 ? '#343a1a' : '#2c3318'); }
  return f;
}
module.exports = { barnacleKnight, heroes: [{ key: 'barnacle_knight', name: 'Barnacle Knight', tier: 'large', w: K.TIERS.large[0], h: K.TIERS.large[1], flip: true, build: barnacleKnight }] };
