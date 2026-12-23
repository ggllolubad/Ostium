// World V, the Wire-Drawer, redrawn (2026-12-23). "He drew bronze into wire for the automata. The storm runs down every inch he ever made."
// Hauling wire is done with the back, so he is all lean: heels dug, seat low, the draw-tongs locked in both fists at his belly and the hot
// length running down from their jaws to a staple in the floor. Everything he ever drew he still carries, two great hanks of it slung on his
// shoulders, and in places it has gone into him. The steel plate with its graded holes hangs on his chest like a breastplate.
// Built facing right, chest turned to us: near = his right. Layers: far hank, far leg, trunk, near leg, apron, belt, plate, head, far arm,
// near hank, tongs and wire, near arm, the hank's top strands over the shoulder. Bones as before.
'use strict';
const G = require('./kit_forge2');
const { E, INK, F2, F3, P, HOT, pal, clip } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, Fig, norm } = E;
const S = 1.4, GY = 1366;

function wireDrawer() {
  const f = G.big(new Fig(G.foeBase(513, { groundY: GY, grimeY: 1200, inkW: 2.4, inkHeavy: 5, shadowTint: '#1b1214', mud: '#1a1210' })), S);
  const FL = (p, c, op) => f.flat(p, c, { op }), CL = (p, o = {}) => F3.cloth(f, p, Object.assign({ inkW: 2.6, inkHeavy: 5.2, hatch: false, maxShade: 12 }, o)), LE = (p, o = {}) => F3.leather(f, p, Object.assign({ inkW: 2.6, inkHeavy: 5.4, hatch: false, maxShade: 13 }, o)), H = d => G.heavy(f, S, d), fold = (l, w, c) => G.fold(f, l, w * 1.4, c);
  const skin = pal('#9c7a66', { d: '#5b3e3a', dd: '#2c1b1e', l: '#cfab8c' }), far = pal('#6c5247', { d: '#3f2b2a', dd: '#1f1517', l: '#957560' }), char = pal('#3c302d', { d: '#231b1b', dd: '#110c0d', l: '#6d5a50' }), hide = pal('#74492c', { d: '#3e2618', dd: '#1b100b', l: '#ab7a4e' }), glove = pal('#5a4433', { d: '#32241c', dd: '#160f0c', l: '#8e7052' }), brch = pal('#55493c', { d: '#30281f', dd: '#161210', l: '#837360' }), bt = pal('#433229', { d: '#251a16', dd: '#110c0b', l: '#705442' });
  const PV = [500, 832], TO = [482, 768], N = [392, 448], SN = [330, 502], EN = [262, 724], WN = [470, 694], CN = [502, 692], SF = [520, 504], EF = [644, 656], WF = [590, 754], CF = [586, 782], JW = [676, 882], EN_ = [1034, 1338];
  const HN = [534, 858], KN = [678, 1060], AN = [806, 1274], HF = [456, 850], KF = [476, 1084], AF = [392, 1276];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('tongs', WF, 'hand_f').joint('wire', JW, 'tongs').joint('coil_n', [324, 450], 'torso').joint('coil_f', [486, 442], 'torso').joint('trail', [286, 958], 'coil_n').joint('apron', [500, 800], 'pelvis');
  const BW = P.bronze;
  // one strand of drawn wire: ink, bronze, a hard light along it; hot: a stretch where the storm is walking
  const strand = (l, w = 6, hot, dim) => { f.line(l, w + 3.4, INK); f.line(l, w, dim ? P.sootbronze.c : BW.c); f.line(l.map(q => add(q, mul(f.L, w * 0.22))), w * 0.36, dim ? P.sootbronze.l : BW.l, { op: 0.9 }); if (hot) { const [a, b] = hot; f.line(l.slice(a, b), w * 1.0, HOT.mid); f.line(l.slice(a, b), w * 0.5, HOT.white); } };
  const hank = (c, rx, ry, tilt, n, dim, from = 0, to = 1) => { const o = []; for (let i = 0; i < n; i++) { const k = 0.74 + 0.26 * ((i * 7) % n) / (n - 1), cc = add(c, [(f.r() - 0.5) * 16, (f.r() - 0.5) * 18]), e = ell(cc, rx * k, ry * (k + 0.02), tilt + (f.r() - 0.5) * 0.07, 40), z = [...e, e[0], e[1]], a = Math.floor(z.length * from), b = Math.ceil(z.length * to); const h = f.r() < 0.28 ? (() => { const s = 2 + Math.floor(f.r() * 32); return [s, s + 4 + Math.floor(f.r() * 4)]; })() : null; strand(z.slice(a, b), 6.6, from ? null : h, dim); } };
  const tie = (p, a, w, c = P.copper) => { for (let k = -1; k <= 1; k++) { const F = frame(add(p, rot([k * 8.6, 0], a)), a, 1); f.line(F([[1, -w], [-3, 0], [1, w]]), 10, INK); f.line(F([[1, -w], [-3, 0], [1, w]]), 6.4, c.c); f.line(F([[1, w * 0.1], [2, w * 0.8]]), 1.8, c.h); f.line(F([[1, -w * 0.8], [-1, -w * 0.2]]), 1.8, c.h, { op: 0.6 }); } };

  f.bone('root'); G.floor(f, [600, GY - 4], 380, 19, { bits: 9 });
  { // the staple in the floor, where the wire is made fast
    const c = [1034, GY - 12]; f.flat([[978, GY - 8], [1000, GY - 18], [1072, GY - 18], [1090, GY - 7], [1080, GY], [984, GY]], P.iron.c, { stroke: INK, sw: 3.4 }); f.line([[996, GY - 14], [1072, GY - 14]], 2.4, P.iron.h, { op: 0.7 }); const l = [[1012, GY - 14], [1012, GY - 44], [1034, GY - 58], [1056, GY - 44], [1056, GY - 14]]; f.line(l, 17, INK); f.line(l, 11, P.iron.c); f.line(l.map(q => add(q, [2, -2])), 2.6, P.iron.h, { op: 0.8 }); G.rivets(f, [[990, GY - 10], [1078, GY - 10]], 4, P.iron); }

  // ---- far hank, over the far shoulder
  f.bone('coil_f'); hank([540, 640], 116, 222, -0.1, 15, true); tie([640, 700], 1.5, 26, P.sootbronze); tie([560, 850], 0.2, 26, P.sootbronze);

  // ---- far leg: folded under him, taking the haul
  H(() => G.leg(f, HF, KF, [391, 1262], [158, 116, 88], pal('#3f362e', { d: '#241e1a', dd: '#110e0d', l: '#64574a' }), ['thigh_f', 'shin_f'])); f.bone('foot_f'); H(() => G.boot(f, AF, 1.72, pal('#33261f', { d: '#1e1512', dd: '#0f0b09', l: '#59443a' }), GY - 6, { h: 62 }));

  // ---- far arm
  H(() => F3.limb2(f, SF, EF, WF, [106, 96, 72, 82, 56], far, ['upperarm_f', 'forearm_f'])); f.bone('forearm_f'); G.burnTree(f, lp(EF, WF, 0.2, 6), 1.2, 40, 5, { depth: 2 });

  // ---- the trunk, thrown back
  f.bone('torso');
  { const b = [[430, 446], [492, 474], [546, 524], [570, 600], [576, 690], [574, 770], [586, 870], [500, 900], [396, 880], [350, 800], [292, 706], [256, 610], [250, 526], [282, 470], [336, 440]], d = f.part(b, F3.flesh(f, skin, { inkW: 2.6, inkHeavy: 5.4, shade: 0.06, maxShade: 8, hatch: false }));
    clip(f, d, () => {
      FL([[230, 440], [320, 460], [340, 560], [372, 680], [430, 800], [450, 910], [230, 910]], skin.d, 0.82); FL([[230, 480], [276, 500], [290, 610], [340, 730], [400, 910], [230, 910]], skin.dd, 0.55); F3.hatch(f, [[326, 480], [344, 580], [382, 700], [430, 800]], [[280, 500], [300, 610], [344, 730], [400, 850]], 34, { op: 0.4 });
      FL([[386, 498], [446, 500], [470, 540], [456, 590], [400, 606], [366, 570]], skin.l, 0.5); FL([[492, 506], [534, 540], [548, 590], [520, 612], [486, 588]], skin.l, 0.55); f.stroke([[368, 590], [410, 620], [462, 606], [500, 624], [556, 606]], 9, skin.dd, { op: 0.75 }); f.stroke([[474, 500], [482, 600], [498, 700], [516, 790]], 7, skin.dd, { op: 0.7 }); FL([[430, 650], [480, 640], [500, 720], [460, 760], [424, 720]], skin.l, 0.3); FL([[516, 640], [552, 640], [562, 710], [528, 730]], skin.l, 0.4); f.stroke([[420, 700], [480, 716], [560, 700]], 6, skin.d, { op: 0.8 });
      for (const l of [[[380, 640], [420, 656], [444, 650]], [[392, 674], [430, 690], [452, 684]]]) f.stroke(l, 6, skin.dd, { op: 0.5 }); G.fern(f, [360, 520], 0.5, 56, 2.4, { depth: 4 });
      // burnt black over the breast and side, open in seams
      const bn = [[430, 440], [520, 470], [570, 560], [580, 640], [556, 650], [540, 604], [500, 580], [470, 540], [440, 500]]; FL(bn, char.c, 0.78); FL(bn.map(q => lerp(q, [530, 540], 0.3)), char.dd, 0.35); }); G.burnTree(f, [462, 498], 0.5, 58, 6, { depth: 2 }); G.burnTree(f, [556, 592], -2.2, 40, 5, { depth: 2 }); }

  // ---- near leg: straight out ahead, heel dug in; the knee braced with turns of his own wire
  H(() => G.leg(f, HN, KN, [804, 1262], [176, 128, 94], brch, ['thigh_n', 'shin_n'], { slump: false })); f.bone('foot_n'); H(() => G.boot(f, AN, 1.84, bt, GY, { toe: true, h: 62 }));
  f.bone('shin_n'); { const a = Math.atan2(AN[1] - HN[1], AN[0] - HN[0]); for (let k = 0; k < 6; k++) { const F = frame(lerp(KN, AN, 0.16 + k * 0.052), a, 1); strand(F([[-6 + k % 2 * 3, -64 + k * 1.4], [8, -30], [10, 10], [-4 - k % 2 * 4, 61 - k * 1.4]]), 5.4, k === 3 ? [1, 3] : null); } G.sparks(f, lerp(KN, AN, 0.3), -0.9, 2, 5, 30, 60, 1.2); }
  f.bone('pelvis'); f.part([[388, 850], [470, 880], [584, 868], [610, 920], [560, 960], [440, 950]], CL(brch, { inkW: 0, inkHeavy: 0 }));

  // ---- the apron
  f.bone('apron');
  { const a = [[440, 806], [510, 818], [584, 800], [612, 860], [640, 940], [668, 1010], [688, 1080], [660, 1078, 1], [646, 1106, 1], [614, 1086, 1], [584, 1112, 1], [560, 1090], [520, 1086], [500, 1000], [470, 910]], d = f.part(a, LE(hide, { shade: 0.08, maxShade: 9 }));
    clip(f, d, () => { G.cel(f, [[430, 800], [496, 810], [510, 920], [546, 1010], [580, 1120], [430, 1120]], [[430, 830], [466, 850], [480, 940], [520, 1040], [540, 1120], [430, 1120]], [[540, 830], [580, 822], [606, 900], [640, 990], [610, 1000], [570, 910]], hide); for (const l of [[[500, 820], [530, 930], [580, 1090]], [[536, 826], [574, 940], [624, 1080]], [[470, 830], [500, 940], [544, 1080]]]) fold(l, 9, hide); FL([[480, 1040], [560, 1052], [640, 1036], [720, 1050], [720, 1130], [480, 1130]], '#120c0a', 0.62); f.line([[510, 1058], [570, 1066], [630, 1050], [680, 1058]], 3, HOT.deep, { dash: '14 12 5 16' });
      for (const [x, y, r] of [[560, 960, 6], [600, 1010, 5], [530, 880, 4.6], [598, 900, 4]]) { const q = ell([x, y], r * 1.5, r * 0.9, 0.7, 6).map(z => [...add(z, [(f.r() - 0.5) * r, (f.r() - 0.5) * r]), 1]); f.flat(q.map(z => add(z, [1.5, -2.4])), hide.l, { op: 0.6 }); f.flat(q, '#140c09'); } }); }
  f.bone('pelvis');
  { const b = [[366, 806], [440, 828], [520, 832], [588, 812]], o = [...b.map(([x, y]) => [x - 2, y - 17]), ...b.slice().reverse().map(([x, y]) => [x + 2, y + 18])].map((q, i) => (i % 4 === 0 || i % 4 === 3 ? [...q, 1] : q)), bc = pal('#4a3522', { d: '#291b12', dd: '#130c08', l: '#8a6848' }); f.part(o, LE(bc)); f.line(b.map(q => add(q, [0, -11])), 2.4, '#94704c', { op: 0.8 });
    G.bronze(f, [[534, 806], [570, 800], [576, 846], [540, 852]].map(q => [...q, 1]), { s: S, col: P.brass, facet: 11, rim: 3 });
    // spools of finished wire, and the tallow pot
    for (const [x, y, c] of [[404, 862, P.copper], [448, 876, P.brass]]) { const F = q => q.map(([u, v, k]) => [x + u, y + v, k]); f.flat(F([[-19, -26, 1], [19, -24, 1], [18, 26, 1], [-18, 24, 1]]), c.d, { stroke: INK, sw: 3 }); for (let k = 0; k < 6; k++) { const l = F([[-17, -18 + k * 7.4], [0, -15 + k * 7.4], [17, -17 + k * 7.4]]); f.line(l, 8.4, INK); f.line(l, 5.6, c.c); f.line(l.slice(1).map(q => add(q, [0, -1.4])), 1.5, c.h, { op: 0.8 }); } for (const v of [-28, 27]) { const l = F([[-23, v], [0, v + 4], [23, v + 1]]); f.line(l, 12, INK); f.line(l, 7.6, '#7a5a36'); f.line(l.map(q => add(q, [0, -2])), 1.8, '#b48e5c'); } } }

  // ---- the draw-plate on its chain
  f.bone('torso'); G.links(f, [[404, 462], [416, 500], [436, 540]], 12, P.iron); G.links(f, [[488, 474], [530, 504], [546, 534]], 12, P.iron);
  { const F = frame([498, 578], -0.06, 1), q = F([[-74, -44, 1], [70, -46, 1], [76, 44, 1], [-68, 48, 1]]); f.flat(q.map(z => add(z, [-6, 8])), '#120c0c', { op: 0.6 }); G.bronze(f, q, { s: S, col: P.iron, facet: 15, rim: 3.4, after: c => { FL(F([[-90, -60], [-30, -60], [-50, 60], [-90, 60]]), c.d, 0.7); FL(F([[10, -50], [50, -50], [20, 50], [-20, 50]]), c.l, 0.3); } });
    for (const [v, n, r0] of [[-20, 5, 7.6], [3, 6, 5.4], [24, 7, 3.6]]) for (let i = 0; i < n; i++) { const p = F([[-50 + 100 * i / (n - 1), v]])[0]; f.flat(ell(add(p, [1.4, -1.6]), r0 * 1.16, r0 * 1.1, 0, 9), P.iron.h, { op: 0.75 }); f.flat(ell(p, r0, r0 * 0.96, 0, 9), '#0d0a0b'); } G.rivets(f, F([[-62, -34], [58, -36], [64, 34], [-56, 38]]), 4.2, P.iron); }

  // ---- the head: down on his chest against the pull, teeth shut
  f.bone('head');
  const HA = 0.14, HC = [430, 356], hF = frame(HC, HA, 158);
  { f.part([[312, 440], [334, 400], [372, 380], [450, 420], [484, 460], [462, 492], [400, 500], [340, 486]], F3.flesh(f, skin, { inkW: 0, inkHeavy: 0, hatch: false })); f.stroke([[396, 430], [430, 466], [470, 474]], 9, skin.dd, { op: 0.75 }); f.stroke([[360, 420], [380, 462], [410, 490]], 6, skin.d, { op: 0.8 }); f.line([[312, 440], [334, 400], [360, 384]], 4.6, INK);
    G.heavy(f, 1.2, () => G.shock(f, hF, HA, 2.5, 3.6, 14, 0.43, 32, { c: '#40322a', l: '#7a6250' }, { w: 4, lit: true }));
    F2.head(f, hF, skin, { gaunt: 0.7, old: 0.7, lid: 1, brow: false, mouth: 'slack', gape: 0.04, out: { chin: [0.43, 0.42], chin2: [0.36, 0.53], jaw: [0.17, 0.55], angle: [-0.1, 0.43], angle2: [-0.17, 0.3], crown: [0.06, -0.5] } });
    // soot from the crown down, worn off where sweat ran
    const o = hF([[0.06, -0.51], [0.29, -0.43], [0.42, -0.125], [0.36, -0.06], [0.1, -0.1], [-0.02, 0.0], [-0.2, 0.2], [-0.27, 0.32], [-0.43, 0.14], [-0.49, -0.1], [-0.42, -0.33], [-0.22, -0.48]]); FL(o, char.c, 0.62); FL(hF([[0.02, -0.46], [0.2, -0.42], [0.3, -0.3], [0.1, -0.32]]), skin.l, 0.3); f.stroke(hF([[0.22, -0.4], [0.27, -0.28], [0.26, -0.16]]), 5, skin.c, { op: 0.8 }); f.stroke(hF([[-0.02, -0.3], [-0.06, -0.12], [-0.02, 0.06]]), 5, skin.c, { op: 0.6 }); G.burnTree(f, hF([[-0.2, -0.42]])[0], 1.3, 30, 4.4, { depth: 2 }); f.stroke(hF([[0.1, 0.34], [0.2, 0.28], [0.26, 0.22]]), 4, skin.dd, { op: 0.7 });
    for (let i = 0; i < 40; i++) { const p = hF([[-0.08 + f.r() * 0.46, 0.32 + f.r() * 0.18]])[0]; f.line([p, add(p, [2 + f.r() * 2, 4])], 1.8, '#33261f', { straight: true, op: 0.7 }); }
    // the goggles: a leather cup, a brass bezel cut straight across the top, glass smoked nearly black
    const st = hF([[-0.5, -0.02], [-0.3, -0.07], [-0.06, -0.1], [0.1, -0.09]]); f.line(st, 17, INK); f.line(st, 12, '#4b3524'); f.line(st.map(q => add(q, [0.5, -3])), 2, '#94704c'); G.rivets(f, hF([[-0.2, -0.085]]), 3.6, P.brass);
    f.part(hF([[0.06, -0.17], [0.2, -0.2], [0.35, -0.17], [0.42, -0.1], [0.41, 0.0], [0.34, 0.06], [0.2, 0.07], [0.08, 0.02]]), LE(glove, { inkW: 2.2, inkHeavy: 4 })); const gl = hF([[0.135, -0.13, 1], [0.24, -0.145], [0.35, -0.125, 1], [0.365, -0.04], [0.3, 0.025], [0.2, 0.03], [0.14, -0.03]]); f.line([...gl, gl[0]], 13, INK); f.line([...gl, gl[0]], 8, P.brass.c); f.line(gl.slice(0, 4).map(q => add(q, [1, -2])), 2, P.brass.h); f.flat(gl, '#171b1e', { stroke: INK, sw: 2 }); clip(f, gl, () => { FL(hF([[0.26, -0.16], [0.34, -0.15], [0.24, 0.05], [0.17, 0.05]]), '#4d5a5e', 0.6); FL(hF([[0.28, -0.03], [0.4, -0.05], [0.36, 0.05], [0.24, 0.05]]), HOT.deep, 0.55); f.line(hF([[0.325, -0.12], [0.345, -0.06]]), 2.4, '#dce8e4', { straight: true }); });
    f.line(hF([[0.42, -0.1], [0.45, -0.12]]), 5, INK); }

  // ---- near hank: slung on the shoulder with the arm through it
  f.bone('coil_n'); hank([292, 706], 156, 262, 0.1, 21, false); tie([146, 720], 1.62, 30); tie([316, 948], -0.12, 30); tie([424, 800], 1.9, 28);
  f.bone('trail'); strand([[272, 950], [240, 1010], [246, 1090], [228, 1180], [210, 1280], [180, 1340], [120, 1356], [70, 1346], [44, 1352]], 6.6, [2, 5]); G.sparks(f, [46, 1350], 3.0, 1.6, 6, 8, 40, 1.3);

  // ---- the tongs: long reins closed by a ring he has slid up; the hooked jaw; the wire
  const ta = Math.atan2(EN_[1] - JW[1], EN_[0] - JW[0]), T = frame(CN, Math.atan2(JW[1] - CN[1], JW[0] - CN[0]), 1), L0 = E.len(sub(JW, CN));
  f.bone('wire'); { const a = JW, b = [1034, GY - 54], n = 16, l = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return add(lerp(a, b, t), [Math.sin(t * Math.PI) * -7, Math.sin(t * Math.PI) * 9]); }); G.aura(f, lerp(a, b, 0.06), 80, 0.4, HOT.mid); strand(l, 8.4, [0, 6]); strand(l, 0.01); f.line(l.slice(5, 9), 5, HOT.mid, { op: 0.85 }); f.line(l.slice(8, 11), 3.4, HOT.deep, { op: 0.8 });
    for (let k = 0; k < 4; k++) { const e = ell([1034, GY - 54 + k * 4], 15, 8, 0.5 + k * 0.2, 12); strand([...e, e[0]], 5); } strand([[1044, GY - 50], [1070, GY - 66], [1078, GY - 90]], 5); G.sparks(f, add(a, [10, 14]), 0.2, 3.4, 13, 14, 78, 1.4); }
  f.bone('tongs'); for (const s of [-1, 1]) { const l = T([[-74, s * 20], [-46, s * 15], [0, s * 9], [80, s * 9], [L0 - 66, s * 5], [L0 - 50, -s * 8], [L0 - 26, -s * 21], [L0 - 4, -s * 17], [L0 + 14, -s * 6]]); f.line(l, 17, INK); f.line(l, 12, P.iron.c); f.line(l.slice(6), 12, HOT.deep, { op: 0.8 }); f.line(l.map(q => add(q, [2, -2.4])), 2.8, P.iron.h, { op: 0.75 }); f.line(l.map(q => add(q, [-2.6, 3])), 3, P.iron.dd, { op: 0.7 }); } G.rivets(f, T([[L0 - 58, 0]]), 8, P.iron); { const l = T([[52, -22], [58, 0], [52, 22]]); f.line(l, 16, INK); f.line(l, 10.6, P.brass.c); f.line(l.map(q => add(q, [2, -2])), 2.4, P.brass.h); } { const c = T([[-70, 21], [-86, 12], [-87, -9], [-71, -20]]); f.line(c, 13, INK); f.line(c, 8, P.iron.l); }
  const gA = Math.atan2(JW[1] - CN[1], JW[0] - CN[0]);
  f.bone('hand_f'); H(() => F2.grip(f, CF, gA + Math.PI, WF, 46, LE(glove, { inkW: 1.8, inkHeavy: 3.4 }), { nails: false, back: true, wrist: 20 })); f.bone('forearm_f'); { const t = (a, x) => lp(EF, WF, a, x), l = [t(0.6, 36), t(0.68, 0), t(0.6, -36)]; f.part([t(0.6, 36), t(1.06, 30), t(1.06, -30), t(0.6, -36), t(0.68, 0)], LE(glove)); f.line(l, 13, INK); f.line(l, 8.4, glove.l); }

  // ---- near arm: through the hank, elbow back. Bands of wire welded into the meat of it
  H(() => F3.limb2(f, SN, EN, WN, [138, 124, 90, 110, 68], skin, ['upperarm_n', 'forearm_n'], { after: ({ pu, pv, h }) => { const a1 = Math.atan2(WN[1] - EN[1], WN[0] - EN[0]), a2 = Math.atan2(EN[1] - SN[1], EN[0] - SN[0]); const q = [pv(-0.1, 60), pv(0.3, 60), pv(0.62, 60), pv(1.1, 60), pv(1.1, -60), pv(0.56, -60), pv(0.44, -14), pv(0.3, 6), pv(0.1, 20)]; FL(q, char.c, 0.8); FL([pv(0.5, 10), pv(1.1, 0), pv(1.1, 60), pv(0.2, 60)], char.dd, 0.5); FL([pv(0.4, -20), pv(0.7, -26), pv(1.0, -20), pv(0.8, -8)], char.l, 0.5); G.fern(f, pu(0.42, 10), a2 + 0.3, 44, 1.9, { depth: 5 }); G.fern(f, pu(0.24, -20), a2 - 2.6, 34, 1.8, { depth: 4 }); } }));
  f.bone('upperarm_n'); for (const t of [0.34, 0.4, 0.46]) { const l = [lp(SN, EN, t - 0.01, 64), lp(SN, EN, t + 0.05, 22), lp(SN, EN, t + 0.05, -22), lp(SN, EN, t - 0.02, -63)]; strand(l, 6, t === 0.4 ? [1, 3] : null); } for (const x of [-40, 6, 44]) { const p = lp(SN, EN, 0.44, x); const z = x === 6 ? 1.25 : 0.95, q = [[-9, -14], [6, -16], [13, -4], [9, 9], [14, 17], [-2, 15], [-12, 8], [-7, -2]].map(v => add(p, rot(mul(v, z), x * 0.02))); FL(q.map(v => add(v, [-3, 4])), skin.dd, 0.7); f.flat(q, P.bronze.d, { stroke: INK, sw: 2 }); FL([q[0], q[1], q[2], lerp(q[3], q[0], 0.4), lerp(q[7], q[2], 0.3)], P.bronze.c, 0.9); FL([lerp(q[0], q[1], 0.4), q[1], q[2], lerp(q[1], p, 0.6)], P.bronze.l, 0.8); }
  // gauntlet, burst over the knuckles
  f.bone('forearm_n'); { const t = (a, x) => lp(EN, WN, a, x), q = [t(0.36, 60), t(0.7, 46), t(1.05, 34), t(1.05, -34), t(0.7, -48), t(0.3, -64)], d = f.part(q, LE(glove)); clip(f, d, () => { FL([t(0.5, 60), t(1.1, 60), t(1.1, 6), t(0.5, 12)], glove.d, 0.75); fold([t(0.46, -40), t(0.62, -2), t(0.86, 20)], 7, glove); fold([t(0.5, 34), t(0.66, 14), t(0.86, -14)], 6, glove); }); const l = [t(0.36, 60), t(0.44, 0), t(0.3, -64)]; f.line(l, 15, INK); f.line(l, 10, glove.c); f.line(l.map(z => add(z, [1, -2.6])), 2.4, glove.l); }
  f.bone('hand_n'); H(() => F2.grip(f, CN, gA + Math.PI, WN, 56, LE(glove, { inkW: 1.8, inkHeavy: 3.4 }), { nails: false, back: true, wrist: 24 }));
  // ---- the top of the hank, over the shoulder
  f.bone('coil_n'); G.seeded(f, 77, () => { for (let i = 0; i < 9; i++) { const k = 0.8 + 0.2 * i / 8, e = ell([292, 706], 156 * k, 262 * k, 0.1, 44), z = e.slice(27, 38); strand(z, 6.6, i === 5 ? [3, 6] : null); } }); tie(lerp(ell([292, 706], 140, 236, 0.1, 44)[33], [292, 706], 0), 0.1, 32);
  return f;
}
module.exports = { wireDrawer, heroes: [{ key: 'wire_drawer', name: 'The Wire-Drawer', tier: 'elite', w: 1100, h: 1400, flip: true, build: wireDrawer }] };
