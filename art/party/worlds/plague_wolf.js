// World IX, the Plague Wolf, redrawn (2026-12-23). "The barrow wolves carry the old plague in their teeth." An old dog wolf, starved to its
// frame: withers high, loin dropped, belly gone up under the spine. It stands over its forelegs with the head pushed out low and level,
// hackles up from skull to loin, lips off teeth stained green. Under the coat: blade upright at the withers, elbow close to the ribs,
// stifle forward, hock high and behind it. The mange has bared the ribs and the point of the hip; the plague sits in the throat and groin.
// Built facing right, seen on its right side. Weight forward. Layers: far legs, tail, trunk, near legs, neck, jaw, head. Bones as before.
'use strict';
const B = require('./kit_barrow2');
const { C, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 1122;
const mk = (c, d, dd, l) => ({ c, d, dd, l }), GREY = mk('#7b7a71', '#4c4e4c', '#3a3c3b', '#a09e90'), MID = mk('#64645d', '#3c3f3f', '#2b2e2e', '#858479'), DARK = mk('#434644', '#262a2b', '#1c1f20', '#686b64'), PALE = mk('#9e9b88', '#6b6a5f', '#5a594f', '#c9c4ad'), FAR = mk('#454846', '#2a2e2e', '#15181a', '#6b6f67'), FARD = mk('#323634', '#1f2324', '#0e1112', '#51564f'), GRN = mk('#6d7d56', '#3f4c37', '#1d271c', '#b1bd8f');
const hide = pal('#8a8276', { d: '#544f4b', dd: '#292a2b', l: '#c4bba6' }), IK = '#1b1c1c';

function wolf() { const f = B.fig(907, { groundY: GY, grimeY: 99999, inkW: 2, inkHeavy: 4 }, 1.15); G.heavy(f, 1.15, () => draw(f)); return f; }
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op });
  const S1 = [276, 790], S2 = [410, 780], S3 = [536, 770], NK = [604, 780], HD = [690, 806], JW = [716, 846], T1 = [216, 784], T2 = [142, 838];
  const FN = [588, 806], FE = [556, 912], FW = [574, 1040], GN = [634, 806], GE = [616, 904], GW = [660, 1030], HN = [276, 806], HK = [336, 916], HH = [238, 1018], KN = [262, 800], KK = [300, 904], KH = [194, 1000];
  f.joint('spine_1', S1).joint('spine_2', S2, 'spine_1').joint('spine_3', S3, 'spine_2').joint('neck', NK, 'spine_3').joint('head', HD, 'neck').joint('jaw', JW, 'head').joint('tail_1', T1, 'spine_1').joint('tail_2', T2, 'tail_1');
  for (const [k, p, a, b, c] of [['fn', 'spine_3', FN, FE, FW], ['ff', 'spine_3', GN, GE, GW], ['hn', 'spine_1', HN, HK, HH], ['hf', 'spine_1', KN, KK, KH]]) f.joint(`leg_${k}_1`, a, p).joint(`leg_${k}_2`, b, `leg_${k}_1`).joint(`leg_${k}_3`, c, `leg_${k}_2`);
  f.bone('root'); B.soil(f, [420, GY - 3], 270, 13);

  // a paw: long-toed, spread on the frozen floor, claws worn blunt
  const paw = (x, s, c, far) => { const y = GY - (far ? 9 : 2), F = q => q.map(([u, v, k]) => [x + u * s, y + v * s, k]);
    f.part(F([[-0.5, -0.62], [-0.05, -0.74], [0.36, -0.66], [0.8, -0.5], [1.14, -0.3], [1.2, -0.08], [1.0, 0.0], [0.4, 0.02], [-0.24, 0.0], [-0.5, -0.2]]), { fill: c.c, shadow: c.d, light: c.l, shade: 0.34, maxShade: 8, inkW: 1.8, inkHeavy: 3.4, hatch: false, cast: !far });
    for (const [u, v] of [[0.3, 0.02], [0.68, 0.01], [1.02, -0.05]]) f.flat(F([[u, v - 0.2], [u + 0.2, v - 0.14], [u + 0.34, v + 0.02, 1], [u + 0.12, v + 0.0]]), '#2c2b27', { stroke: INK, sw: 1.4 });
    for (const [a, b] of [[[0.3, -0.5], [0.4, -0.04]], [[0.68, -0.42], [0.8, -0.02]]]) f.stroke(F([a, add(lerp(a, b, 0.5), [0, 0.05]), b]), 3.6, INK, { op: 0.85 }); for (const u of [0.1, 0.48, 0.88]) f.stroke(F([[u - 0.12, -0.5], [u + 0.04, -0.52], [u + 0.16, -0.4]]), 4, c.l, { op: 0.75 }); if (!far) B.rime(f, F([[0.1, -0.7], [0.6, -0.58], [1.05, -0.36]]), 5); };
  const legs = (pts, ws, bones, look, o = {}) => { const T = F2.tube(pts, ws, { steps: 8, bp: o.bp, bq: o.bq }), n = pts.length - 1, cut = []; for (let i = 1; i < n; i++) cut.push([side(pts[i], sub(pts[i - 1], pts[i]), ws[i] * 0.85), side(pts[i], sub(pts[i + 1], pts[i]), ws[i] * 0.85)]);
    const reg = bones.map((b, i) => [b, i === 0 ? cut[0][0] : i === n - 1 ? cut[i - 1][1] : [cut[i - 1][1], cut[i][0]]]), front = T.normal(0.5)[0] > 0 ? 1 : -1;
    split(f, () => { f.part(T.poly, { fill: look.c, shadow: look.d, light: look.l, shade: 0.08, inkW: 1, inkHeavy: 2, hatch: false, cast: !o.far }); clip(f, T.poly, () => F2.shadeForm(f, T, front, look, { edge: 0.12, lOp: 0.5 }));
      const L = []; for (let t = o.far ? 0 : -0.1; t < n - 0.05; t += 0.036) for (let k = 0; k < 3; k++) { const v = k === 0 ? (f.r() < 0.5 ? -1 : 1) * rnd(f, 0.84, 1.02) : rnd(f, -0.85, 0.85), z = Math.max(0, t), q = T.at(z, v); L.push([...(t < 0 ? add(q, mul(sub(T.at(0, 0), T.at(0.1, 0)), -t * 8)) : q), z, v]); }
      L.sort((a, b) => (b[2] - Math.abs(b[3]) * 0.12) - (a[2] - Math.abs(a[3]) * 0.12)); const ax = t => sub(T.at(Math.min(n, t + 0.05), 0), T.at(Math.max(0, t - 0.05), 0));
      G.coat(f, L.filter(p => !(o.bald && o.bald(p))), p => { const q = add(mul(norm(ax(p[2])), 1 - Math.abs(p[3]) * 0.3), add(mul(T.normal(Math.min(n - 0.01, p[2])), p[3] * 0.34), [-front * 0.12, 0])); return Math.atan2(q[1], q[0]); }, p => (o.len || 24) * Math.max(0.3, 1.0 - 0.95 * p[2] / n) * (0.8 + 0.3 * Math.abs(p[3])), p => (o.far ? (f.r() < 0.4 ? FARD : FAR) : p[3] * front > 0.2 ? PALE : p[3] * front < -0.55 ? DARK : p[2] < 0.6 ? GREY : f.r() < 0.4 ? PALE : GREY), { w: 0.3, sw: 0.8, mess: 0.3, ink: IK });
      if (o.after) clip(f, T.poly, () => o.after(T)); }, reg); };
  f.bone('leg_hf_3'); paw(KH[0] + 16, 38, FAR, true); legs([KN, KK, KH, [204, 1110]], [88, 48, 24, 21], ['leg_hf_1', 'leg_hf_2', 'leg_hf_3'], FAR, { far: true, bp: [[0, 0.3, 0.2, 0.3]], bq: [[0, 0.3, 0.3, 0.3]] });
  f.bone('leg_ff_3'); paw(GW[0] + 16, 38, FAR, true); legs([GN, GE, GW, [672, 1110]], [70, 38, 25, 22], ['leg_ff_1', 'leg_ff_2', 'leg_ff_3'], FAR, { far: true });

  // ---- the tail: carried low, half bald, its hair in frozen points
  { const TC = F3.sweep([[240, 780], [206, 790], [172, 812], [134, 846], [104, 892], [92, 940]], [16, 15, 13, 12, 10, 5], 5), k = TC.near(T2), td = norm(sub(TC.C[k + 3], TC.C[k - 3]));
    split(f, () => { f.part(TC.poly, { fill: hide.c, shadow: hide.d, light: hide.l, shade: 0.3, inkW: 1.6, inkHeavy: 3, hatch: false }); clip(f, TC.poly, () => { for (let i = 3; i < TC.n; i += 3) f.line([TC.at(i, -0.9), TC.at(i + 1, 0), TC.at(i, 0.9)], 1.4, hide.dd, { op: 0.5 }); });
      const L = []; for (let i = 1; i < TC.n - 1; i += 0.7) { const u = i / TC.n; if (u > 0.3 && u < 0.5) continue; for (const v0 of [-1, -0.4, 0.2, 0.8]) { const v = Math.max(-1, Math.min(1, v0 + rnd(f, -0.2, 0.2))); L.push([...TC.at(i, v * 0.9), i, v]); } } L.sort((a, b) => Math.abs(b[3]) - Math.abs(a[3]) + (a[2] - b[2]) * 0.03);
      G.coat(f, L, p => { const i = Math.round(p[2]), d = norm(sub(TC.C[Math.min(TC.n - 1, i + 2)], TC.C[Math.max(0, i - 2)])), q = add(mul(d, 1), add(mul(TC.N[i], p[3] * 0.4), [0, 0.18])); return Math.atan2(q[1], q[0]); }, p => 32 + 16 * Math.sin(Math.PI * p[2] / TC.n), p => (p[3] > 0.3 ? DARK : p[3] < -0.5 ? PALE : f.r() < 0.3 ? DARK : GREY), { w: 0.22, mess: 0.3, sw: 0.9, ink: IK }); }, [['tail_1', side(T2, mul(td, -1), 12)], ['tail_2', side(T2, td, 12)]]);
    f.bone('tail_2'); B.ice(f, [[118, 896, 26, 5], [102, 926, 32, 5], [136, 868, 20, 4]]); }

  // ---- the trunk, one outline from buttock to breast, shared by three bones
  const back = [[204, 850], [202, 806], [222, 762], [266, 736], [330, 724], [400, 730], [470, 718], [528, 690], [570, 682], [612, 704]], bel = [[660, 772], [660, 824], [630, 866], [584, 886], [530, 884], [470, 864], [410, 836], [352, 818], [306, 838], [262, 866], [224, 872]], tr = [...back, ...bel];
  const mA = [343, 785], mB = [472, 775], reg = [['spine_1', side(mA, [-1, 0.05], 90)], ['spine_2', [side(mA, [1, -0.05], 90), side(mB, [-1, 0.05], 90)]], ['spine_3', side(mB, [1, -0.05], 90)]];
  const bare = [[404, 774], [436, 762], [462, 772], [490, 766], [512, 792], [504, 820], [512, 846], [482, 860], [452, 842], [426, 838], [410, 812], [392, 800]], hipB = [[232, 776], [254, 764], [272, 778], [266, 806], [240, 808]];
  const inB = p => G.inside(p, bare) || G.inside(p, hipB);
  split(f, () => {
    f.part(tr, { fill: MID.c, shadow: MID.d, light: MID.l, shade: 0.12, inkW: 1.6, inkHeavy: 3.2, hatch: false });
    clip(f, tr, () => FL([[190, 830], [300, 832], [420, 850], [540, 876], [680, 850], [680, 930], [190, 920]], MID.dd, 0.6));
    // bare skin on the ribs: grey, cold, every rib a ridge with a hollow behind it
    for (const [bp, k] of [[bare, 1], [hipB, 0]]) B.form(f, bp, { fill: hide.c, shadow: hide.d, light: hide.l, shade: 0.1, inkW: 1.2, inkHeavy: 2.2, hatch: false, cast: false }, () => { if (k) { for (let i = 0; i < 5; i++) { const x = 412 + i * 25 + (i % 2) * 3, l = [[x + 16, 746], [x - 2, 790], [x + 2, 832], [x + 22, 878]]; f.stroke(l.map(q => add(q, [-9, 0])), 15, hide.d, { op: 0.55 }); f.stroke(l.map(q => add(q, [-13, 0])), 5, hide.dd, { op: 0.6 }); f.stroke(l.map(q => add(q, [3, 0])), 5, hide.l, { op: 0.45 }); } FL([[380, 840], [520, 850], [520, 890], [380, 880]], hide.dd, 0.4); for (const [x, y, r] of [[446, 806, 8], [486, 834, 5], [470, 784, 4]]) { f.flat([[x - r, y], [x - r * 0.2, y - r * 0.8], [x + r * 1.2, y - r * 0.1], [x + r * 0.3, y + r * 0.9]], '#6a332e', { stroke: '#2a1715', sw: 1.2 }); FL([[x - r * 0.4, y], [x + r * 0.3, y - r * 0.4], [x + r * 0.6, y + r * 0.2]], '#a9684c', 0.9); } } else { FL([[236, 770], [256, 768], [262, 782], [244, 790]], hide.l, 0.7); FL([[230, 796], [270, 796], [270, 812], [230, 812]], hide.dd, 0.6); } });
    // the coat: dark saddle, grey flank, pale under; it lies back and down, and stands along the spine
    const R = [...back, ...bel], rim = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], n = Math.round(E.len(sub(b, a)) / 9); for (let k = 0; k < n; k++) { const p = lerp(a, b, k / n); rim.push(p); } }
    const topAt = x => { for (let i = 1; i < back.length - 1; i++) if (x <= back[i + 1][0]) return lerp(back[i], back[i + 1], Math.max(0, (x - back[i][0]) / (back[i + 1][0] - back[i][0])))[1]; return 760; };
    const col = p => { const d = p[1] - topAt(p[0]), w = d + 14 * Math.sin(p[0] * 0.05) + rnd(f, -10, 10); return w < 34 ? DARK : w < 60 ? (f.r() < 0.5 ? DARK : GREY) : w < 112 ? (f.r() < 0.25 ? MID : GREY) : PALE; };
    const L = [...rim, ...G.strew(f, tr, 10.5)].filter(p => !inB(p)).map(p => [...p, p[1] - topAt(p[0])]).sort((a, b) => b[2] - a[2] || a[0] - b[0]);
    // clumps: every tuft leans to the middle of its own lock
    const cl = p => { const cx = Math.round((p[0] + p[1] * 0.35) / 34), cy = Math.round(p[1] / 30); return 0.35 * Math.sin(cx * 2.3 + cy * 4.1); };
    G.coat(f, L, p => (p[2] < 16 ? -2.75 + (p[0] > 420 ? 0.35 : 0) : p[2] < 60 ? 2.95 : p[2] < 120 ? 2.62 : 2.2) + cl(p), p => (p[2] < 16 ? 30 : p[2] > 130 ? 24 : 24), col, { w: 0.21, sw: 0.8, mess: 0.24, ink: IK });
    const ed = b => b.flatMap((q, i) => { const z = b[(i + 1) % b.length]; return [q, lerp(q, z, 0.5)]; }); G.coat(f, ed(bare), p => (p[1] < 790 ? 2.5 : 2.1), p => (p[1] < 800 ? 18 : 10), p => (p[1] < 800 ? GREY : PALE), { w: 0.3, sw: 0.8, ink: IK });
    // hackles
    const H = []; for (let x = 392; x < 616; x += 6) H.push([x, topAt(x) + rnd(f, 0, 9), rnd(f, 0.8, 1.2) * (36 + 30 * Math.sin(Math.PI * Math.min(1, (x - 380) / 200)))]); G.coat(f, H, p => -2.15 + (p[0] - 392) * 0.0016, p => p[2], p => (f.r() < 0.25 ? GREY : DARK), { w: 0.2, sw: 0.9, mess: 0.28, ink: IK });
  }, reg);
  f.bone('spine_1'); B.mould(f, [304, 768], 28, 16, { k: 1.2 }); B.mould(f, [250, 838], 15, 20, { k: 1.1 }); B.bubo(f, [296, 850], 24, 17, 0.2, C.skin, { veins: 4 }); B.rime(f, [[236, 750], [290, 726], [350, 718]], 8);
  f.bone('spine_3'); B.mould(f, [548, 742], 22, 15, { k: 1.2 }); B.ice(f, [[540, 890, 30, 5], [512, 884, 20, 4], [612, 878, 24, 5]]); f.bone('spine_2'); B.ice(f, [[440, 858, 22, 4], [402, 842, 16, 4]]);

  // ---- near legs
  f.bone('leg_hn_3'); paw(HH[0] + 16, 42, GREY, false); legs([HN, HK, HH, [250, 1110]], [120, 62, 28, 24], ['leg_hn_1', 'leg_hn_2', 'leg_hn_3'], MID, { len: 24, bp: [[0, 0.25, 0.1, 0.3]], bq: [[0, 0.35, 0.24, 0.3], [1, 0.25, 0.16, 0.2]], after: T => { f.stroke([T.at(0.5, 0.3), T.at(0.95, -0.2), T.at(1.3, 0.1)], 5, DARK.dd, { op: 0.45 }); } });
  f.bone('leg_hn_1'); B.mould(f, [322, 846], 20, 18, { k: 1.15 });
  f.bone('leg_fn_3'); paw(FW[0] + 12, 42, GREY, false); legs([FN, FE, FW, [584, 1110]], [104, 46, 29, 25], ['leg_fn_1', 'leg_fn_2', 'leg_fn_3'], MID, { len: 21, bp: [[0, 0.3, 0.1, 0.3]], bq: [[0, 0.3, 0.12, 0.3]] });
  f.bone('leg_fn_2'); { const p = [560, 968]; f.flat([add(p, [-10, -8]), add(p, [4, -12]), add(p, [11, 2]), add(p, [2, 13]), add(p, [-9, 8])], '#6a332e', { stroke: '#2a1715', sw: 1.4 }); FL([add(p, [-4, -4]), add(p, [4, -5]), add(p, [5, 4]), add(p, [-2, 6])], '#b0714f', 0.9); }

  // ---- the neck: a ruff like a sheaf, and the swelling the head cannot close over
  f.bone('neck');
  { const n = [[566, 690], [616, 690], [670, 712], [718, 744], [736, 800], [712, 850], [660, 872], [614, 864], [580, 820]]; f.part(n, { fill: MID.c, shade: 0.1, inkW: 0, inkHeavy: 0, hatch: false, cast: false }); const L = []; for (let k = 0; k < 24; k++) { const t = k / 23; L.push([572 + 150 * t, 692 + 52 * t * t + rnd(f, 0, 6), -2.3 + 0.25 * t, rnd(f, 34, 48), 0]); L.push([606 + 110 * t, 866 - 12 * t + rnd(f, -5, 4), 1.95 - 0.1 * t, rnd(f, 26, 38), 2]); }
    for (const p of G.strew(f, n, 11)) { const v = (p[1] - 700) / 180; L.push([p[0], p[1], v < 0.25 ? -2.9 : v < 0.6 ? 2.9 : 2.35, 33, v < 0.3 ? 0 : v < 0.65 ? 1 : 2]); } L.sort((a, b) => b[1] - a[1]); const cl = p => 0.3 * Math.sin(Math.round((p[0] + p[1] * 0.4) / 36) * 2.7 + Math.round(p[1] / 32) * 4.3);
    G.coat(f, L, p => p[2] + cl(p), p => p[3], p => [f.r() < 0.3 ? GREY : DARK, f.r() < 0.3 ? MID : GREY, PALE][p[4]], { w: 0.2, sw: 0.8, mess: 0.24, ink: IK }); B.bubo(f, [690, 858], 32, 23, 0.35, C.skin, { veins: 5 }); G.coat(f, [[662, 838], [678, 832], [698, 834], [654, 850]], () => 1.9, () => 18, () => PALE, { w: 0.26, sw: 0.8, ink: IK }); B.mould(f, [650, 778], 20, 14, { k: 1.2 }); B.rime(f, [[600, 664], [650, 678], [700, 712]], 8); }

  // ---- the head: long, level, wrinkled up off its teeth
  const HA = 0.1, S = 188, HO = [776, 814], hF = frame(HO, HA, S), h = p => hF([p])[0];
  const tooth = (p, w, l, b = 0, c = '#c3bd8d') => { f.flat(hF([[p[0] - w, p[1]], [p[0] + w, p[1]], [p[0] + w * 0.4 + b * 0.5, p[1] + l * 0.6], [p[0] + b, p[1] + l, 1], [p[0] - w * 0.7 + b * 0.4, p[1] + l * 0.55]]), c, { stroke: INK, sw: 1.4 }); FL(hF([[p[0] - w, p[1]], [p[0] + w, p[1]], [p[0] + w * 0.6, p[1] + l * 0.35], [p[0] - w * 0.8, p[1] + l * 0.35]]), '#6d7a45', 0.85); };
  f.bone('jaw');
  f.flat(hF([[-0.08, 0.08], [0.14, 0.0], [0.4, -0.02], [0.5, 0.02], [0.47, 0.16], [0.4, 0.24], [0.2, 0.24], [0.0, 0.2]]), '#2c1413', { stroke: INK, sw: 2 });
  f.part(hF([[0.02, 0.17], [0.16, 0.13], [0.32, 0.16], [0.43, 0.2], [0.41, 0.24], [0.26, 0.245], [0.08, 0.23]]), { fill: '#7e5a56', shadow: '#43302f', light: '#a98a80', shade: 0.4, maxShade: 5, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false }); f.line(hF([[0.1, 0.175], [0.26, 0.19], [0.39, 0.22]]), 1.6, '#43302f');
  tooth([0.405, 0.262], 0.02, -0.12, 0.02); tooth([0.445, 0.262], 0.01, -0.045); tooth([0.31, 0.262], 0.014, -0.04); tooth([0.24, 0.258], 0.02, -0.055); tooth([0.16, 0.248], 0.024, -0.07); tooth([0.08, 0.225], 0.022, -0.06);
  { const j = hF([[-0.2, 0.08], [-0.06, 0.12], [0.06, 0.21], [0.22, 0.255], [0.38, 0.255], [0.46, 0.25], [0.5, 0.285], [0.47, 0.335], [0.36, 0.355], [0.18, 0.345], [0.0, 0.3], [-0.16, 0.22]]); B.form(f, j, { fill: MID.c, shadow: MID.d, light: PALE.l, shade: 0.3, maxShade: 7, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { FL(hF([[0.0, 0.26], [0.2, 0.31], [0.5, 0.31], [0.4, 0.4], [-0.1, 0.36]]), DARK.d, 0.7); }); f.line(hF([[-0.02, 0.17], [0.08, 0.225], [0.22, 0.268], [0.38, 0.27], [0.47, 0.265]]), 4, '#1c1818'); f.line(hF([[0.06, 0.24], [0.2, 0.285], [0.36, 0.29]]), 1.8, '#9b9a8a', { op: 0.8 });
    G.coat(f, hF([[0.4, 0.34], [0.3, 0.345], [0.2, 0.33], [0.1, 0.31], [0.0, 0.28], [-0.1, 0.23], [0.24, 0.31], [0.06, 0.27]]), () => 2.35, () => 20, () => (f.r() < 0.4 ? GREY : PALE), { w: 0.28, sw: 0.8, ink: IK });
    for (const [x, y, l] of [[0.47, 0.33, 40], [0.3, 0.35, 58], [0.4, 0.35, 26]]) { const p = h([x, y]); f.stroke([p, add(p, [2, l * 0.5]), add(p, [-1, l])], 5, '#7f8d62', { op: 0.9, taper: 'start' }); f.stroke([add(p, [1, 0]), add(p, [3, l * 0.4])], 2, '#dfe4c4', { op: 0.9 }); f.flat(ell(add(p, [-1, l + 3]), 3.2, 4.6, 0, 8), '#93a072', { stroke: '#2b3522', sw: 1 }); } }
  f.bone('head');
  { f.part(hF([[-0.2, -0.24], [-0.32, -0.38], [-0.52, -0.46, 1], [-0.46, -0.32], [-0.38, -0.2]]), { fill: DARK.c, shadow: DARK.dd, light: DARK.l, shade: 0.4, inkW: 1.7, inkHeavy: 3, hatch: false }); // far ear
    const o = hF([[-0.5, 0.04], [-0.48, -0.12], [-0.36, -0.25], [-0.2, -0.31], [-0.04, -0.29], [0.07, -0.2], [0.18, -0.155], [0.34, -0.15], [0.47, -0.145], [0.545, -0.11], [0.56, -0.05], [0.53, 0.0], [0.47, 0.012], [0.38, -0.03], [0.26, -0.03], [0.14, 0.01], [0.03, 0.085], [-0.04, 0.17], [-0.16, 0.22], [-0.34, 0.2]]);
    B.form(f, o, { fill: GREY.c, shadow: GREY.d, light: GREY.l, shade: 0.12, maxShade: 7, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { FL(hF([[-0.6, 0.0], [-0.2, 0.02], [0.06, 0.02], [0.02, 0.14], [-0.2, 0.3], [-0.6, 0.3]]), GREY.d, 0.75); FL(hF([[0.1, -0.12], [0.34, -0.13], [0.5, -0.12], [0.5, -0.04], [0.3, -0.05], [0.12, -0.02]]), PALE.c, 0.9); FL(hF([[0.1, -0.2], [0.3, -0.165], [0.46, -0.15], [0.44, -0.11], [0.2, -0.13]]), PALE.l, 0.75);
      // the muzzle drawn up in ridges
      for (const l of [[[0.4, -0.145], [0.36, -0.09], [0.38, -0.04]], [[0.33, -0.15], [0.285, -0.09], [0.3, -0.04]], [[0.26, -0.15], [0.2, -0.085], [0.21, -0.02]], [[0.17, -0.15], [0.12, -0.08], [0.12, 0.0]], [[0.45, -0.14], [0.43, -0.09], [0.45, -0.03]]]) { f.stroke(hF(l), 6, GREY.dd, { op: 0.75 }); f.stroke(hF(l.map(q => add(q, [0.022, 0]))), 4, PALE.l, { op: 0.75 }); } });
    // the short coat of the face, back from the nose
    { const nose = h([0.56, -0.08]), bar = p => { const q = rot(sub(p, HO), -HA); return [q[0] / S, q[1] / S]; }, L = G.strew(f, o, 9).filter(p => { const [x, y] = bar(p); return x < 0.1 && !(x > -0.13 && x < 0.1 && y > -0.2 && y < -0.05); }).sort((a, b) => a[0] - b[0]).reverse().sort((a, b) => a[0] - b[0]);
      G.coat(f, L, p => { const d = sub(p, nose); return Math.atan2(d[1], d[0]) + 0.05; }, p => 13 + 12 * Math.max(0, 0.1 - bar(p)[0]), p => { const [x, y] = bar(p); return y < -0.18 ? DARK : y > 0.05 ? PALE : x < -0.3 && y > -0.1 ? PALE : GREY; }, { w: 0.32, sw: 0.7, mess: 0.3, ink: IK });
      const rf = []; for (let i = 0; i < 12; i++) { const t = i / 11; rf.push([...h([-0.12 - 0.36 * t, 0.2 - 0.04 * t + rnd(f, -0.05, 0.02)]), 2.0 + 0.8 * t]); } G.coat(f, rf, p => p[2], () => 34, () => PALE, { w: 0.24, sw: 0.9, ink: IK }); }
    f.line(hF([[-0.06, 0.17], [0.03, 0.09], [0.14, 0.018], [0.26, -0.022], [0.38, -0.02], [0.47, 0.022], [0.53, 0.008]]), 4.6, '#1c1616');
    tooth([0.44, 0.008], 0.026, 0.165, -0.025); tooth([0.505, 0.012], 0.013, 0.055); tooth([0.48, 0.016], 0.01, 0.045); tooth([0.36, -0.015], 0.016, 0.05); tooth([0.29, -0.012], 0.022, 0.065); tooth([0.21, 0.006], 0.03, 0.085); tooth([0.13, 0.04], 0.024, 0.065);
    f.part(hF([[0.47, -0.16], [0.54, -0.145], [0.585, -0.1], [0.58, -0.05], [0.53, -0.04], [0.49, -0.08]]), { fill: '#33302f', shadow: '#121213', light: '#7b7670', shade: 0.4, maxShade: 4, inkW: 1.6, inkHeavy: 2.6, cast: false, hatch: false }); f.flat(hF([[0.53, -0.085], [0.57, -0.08], [0.555, -0.055], [0.53, -0.06]]), '#060606');
    // sores along the lip
    for (const [x, y, r] of [[0.32, -0.075, 0.026], [0.24, -0.05, 0.018], [0.4, -0.06, 0.014], [0.06, 0.03, 0.022]]) { f.flat(hF([[x - r, y], [x, y - r * 0.8], [x + r * 1.1, y], [x + r * 0.2, y + r * 0.8]]), '#6a332e', { stroke: '#2a1715', sw: 1.2 }); FL(hF([[x - r * 0.3, y - r * 0.1], [x + r * 0.4, y - r * 0.3], [x + r * 0.4, y + r * 0.3]]), '#b67a52', 0.9); }
    // the eye: narrow, wet, sunk under a frown
    FL(hF([[-0.14, -0.13], [-0.06, -0.22], [0.04, -0.2], [0.1, -0.11], [0.03, -0.07], [-0.08, -0.08]]), DARK.dd, 0.85); f.flat(hF([[-0.075, -0.125], [-0.02, -0.158], [0.035, -0.14], [0.06, -0.105], [0.0, -0.1], [-0.05, -0.105]]), '#c9b84e', { stroke: INK, sw: 2 }); FL(hF([[-0.03, -0.14], [0.03, -0.135], [0.045, -0.115], [-0.01, -0.112]]), '#efe39a', 0.9); f.flat(hF(ell([0.008, -0.128], 0.013, 0.017, 0, 9)), '#14120d'); f.flat(hF(ell([0.017, -0.138], 0.005, 0.005, 0, 6)), '#ffffff'); f.stroke(hF([[-0.11, -0.12], [-0.03, -0.17], [0.05, -0.15], [0.09, -0.1]]), 7, INK); f.stroke(hF([[-0.1, -0.19], [-0.02, -0.225], [0.07, -0.18]]), 6, PALE.l, { op: 0.7 });
    // near ear: flat back, torn
    { const e = hF([[-0.16, -0.27], [-0.26, -0.36], [-0.42, -0.43], [-0.62, -0.45, 1], [-0.55, -0.38, 1], [-0.57, -0.34, 1], [-0.46, -0.27], [-0.34, -0.2], [-0.24, -0.18]]); B.form(f, e, { fill: DARK.c, shadow: DARK.dd, light: GREY.l, shade: 0.2, maxShade: 6, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { f.stroke(hF([[-0.24, -0.25], [-0.38, -0.32], [-0.56, -0.41]]), 9, '#191a1a', { op: 0.9 }); f.stroke(hF([[-0.22, -0.31], [-0.36, -0.385], [-0.52, -0.43]]), 4, GREY.l, { op: 0.8 }); }); G.coat(f, hF([[-0.2, -0.22], [-0.26, -0.2], [-0.32, -0.21], [-0.22, -0.27], [-0.3, -0.27]]), () => 3.4, () => 24, () => GREY, { w: 0.2, sw: 0.7, ink: IK }); }
    B.mould(f, h([-0.24, -0.02]), 17, 12, { k: 1.05 }); for (const [x, y, a, l] of [[0.36, -0.07, 2.7, 34], [0.34, -0.05, 2.95, 40], [0.38, -0.04, 2.5, 28]]) { const p = h([x, y]); f.line([p, add(p, rot([l * 0.5, 3], a)), add(p, rot([l, 0], a))], 1.6, '#d9dccb'); } }
}
module.exports = { wolf, heroes: [{ key: 'plague_wolf', name: 'Plague Wolf', tier: 'large', w: 900, h: 1152, flip: true, build: wolf }] };
