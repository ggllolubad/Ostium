// World V, the Anvil Titan (ruler), redrawn whole (2026-12-23). The old picture was a bust with its waist sliced off in the air.
// The foundry's first work, built to stand at the great anvil and strike it for ever: so its feet are flanged and bolted to the
// same bedplate the anvil stands on. The far foot still is. The near one has sheared its bolts and stepped off. It stands
// over us with the hammer at the top of its swing and holds down on the anvil the last thing it was given to beat.
// Layout (built facing right, chest turned to us, near = its right): near arm up and back, elbow out behind the head, the haft
// lying level through the fist, hammer head to the left; far arm down across the front to the anvil at the right. Weight on
// the far leg. The storm came in at the rod between its shoulders, ran down the back plates and along the hammer arm.
// Bones as before; the legs, the bedplate and the anvil are on root: the trunk turns at the waist ring, on its turntable.
'use strict';
const G = require('./kit_forge2');
const { E, INK, P, HOT, clip } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, Fig, norm } = E;
const S = 1.8, GY = 2050;

function anvilTitan() {
  const f = G.big(new Fig(G.foeBase(500, { groundY: GY, grimeY: 1860, inkW: 2.8, inkHeavy: 6, wobble: 3, shadowTint: '#1c1210' })), S);
  const BR = P.bronze, SO = P.sootbronze, IR = P.iron, CU = P.copper;
  const B = (p, o = {}) => G.bronze(f, p, Object.assign({ s: S, facet: 19 }, o)), rv = (l, r = 3.4, c = BR) => G.rivets(f, l, r * S, c), al = G.alongLine, FL = (p, c, op) => f.flat(p, c, { op });
  const W0 = [813.8, 1315.3], N = [930, 770], SN = [800, 800], EN = [400, 620], WN = [530, 262], SF = [1180, 900], EF = [1290, 1150], WF = [1396, 1330];
  const HC = [1026, 622], hF = frame(HC, 0.24, 338), spB = [781.4, 752.8], spT = [786, 40], AY = 1396;
  f.joint('torso', W0).joint('head', N, 'torso').joint('spike', spB, 'torso').joint('arcs', spB, 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('hammer', WN, 'hand_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');

  // ================= the bedplate: one iron casting, its top seen from a little above, cracked where the near foot tore loose
  f.bone('root');
  G.floor(f, [1040, GY - 4], 640, 26, { bits: 0 });
  { const top = [[600, 1984], [1590, 1980], [1660, 2018], [560, 2022]].map(q => [...q, 1]), fr = [[560, 2022], [1660, 2018], [1658, 2048], [562, 2052]].map(q => [...q, 1]);
    B(fr, { col: IR, rim: 0, facet: 24 }); B(top, { col: IR, rim: 0, facet: 26, shade: 0.06 }); f.line([[560, 2022], [1660, 2018]], 3.4, IR.h, { op: 0.5, straight: true });
    for (const [x, r] of [[640, 1], [1090, 1], [1500, 1], [1610, 1]]) { f.flat(ell([x, 2006], 15, 7.5, 0, 6).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 3 }); f.flat(ell([x, 2000], 13, 6.5, 0, 6).map(q => [...q, 1]), IR.l, { stroke: INK, sw: 2.4 }); }
    f.stroke([[800, 1986], [838, 2000], [826, 2016], [858, 2034], [848, 2052]], 9, INK); G.burn(f, [[806, 1987], [838, 2000], [828, 2016], [856, 2033]], 5); f.line([[838, 2000], [890, 1996], [920, 2004]], 4, INK); }

  // ================= legs: boiler-plate columns on pin joints
  const legOf = (H, Kn, A, near) => { const c = near ? BR : SO, w = near ? [196, 172] : [176, 156];
    G.bar(f, [lerp(H, Kn, 0.1), Kn, A], 60, IR);   // the ram inside
    const Pt = G.lames(f, H, lerp(H, Kn, 0.94), w, 4, { s: S, col: c, facet: 20, lap: 0.12, riv: 3.4, hot: k => k === 1 ? 1 : 0.4 });
    // greave: one long plate with a keel, a rolled top; a strap behind
    const g = [[-0.6, 0.12], [-0.2, 0.05], [0.3, 0.06], [0.6, 0.14], [0.66, 0.4], [0.58, 0.72], [0.52, 1.0], [0, 1.05], [-0.52, 1.0], [-0.56, 0.7], [-0.68, 0.4]].map(([x, t]) => lp(Kn, A, t, -x * 170)); B(g, { col: c, facet: 20, after: k => { FL([[-0.75, 0.05], [-0.2, 0.1], [-0.16, 0.5], [-0.2, 1.1], [-0.8, 1.1]].map(([x, t]) => lp(Kn, A, t, -x * 170)), k.d, 0.75); FL([[-0.75, 0.2], [-0.42, 0.2], [-0.38, 1.1], [-0.8, 1.1]].map(([x, t]) => lp(Kn, A, t, -x * 170)), k.dd, 0.55); FL([[0.12, 0.14], [0.36, 0.16], [0.4, 0.5], [0.3, 0.92], [0.12, 0.92], [0.16, 0.5]].map(([x, t]) => lp(Kn, A, t, -x * 170)), k.l, 0.5); f.line([[0.1, 0.08], [0.12, 0.5], [0.08, 1.02]].map(([x, t]) => lp(Kn, A, t, -x * 170)), 4, INK, { op: 0.7 }); f.line([[0.14, 0.1], [0.16, 0.5], [0.12, 1.0]].map(([x, t]) => lp(Kn, A, t, -x * 170)), 2.6, k.h, { op: 0.7 }); } });
    rv(al([[-0.5, 0.22], [-0.56, 0.45], [-0.46, 0.92]].map(([x, t]) => lp(Kn, A, t, -x * 170)), 6), 3, c); rv(al([[0.5, 0.22], [0.54, 0.45], [0.42, 0.92]].map(([x, t]) => lp(Kn, A, t, -x * 170)), 6), 3, c);
    // an ankle ring in two halves; what has leaked from the knee has run down inside the keel; and each leg has its own story: the near one a boiler patch let in with a dozen rivets
    // and a scar where the storm went to ground through it, the far one a split seam wired shut
    { const g2 = (x, t) => lp(Kn, A, t, -x * 170), ring = [g2(-0.58, 0.9), g2(-0.2, 0.95), g2(0.2, 0.95), g2(0.58, 0.88), g2(0.6, 0.98), g2(0.2, 1.05), g2(-0.2, 1.05), g2(-0.6, 1.0)]; B(ring, { col: IR, rim: 0 }); rv([g2(-0.46, 0.965), g2(-0.12, 0.998), g2(0.22, 0.998), g2(0.48, 0.95)], 4, IR);
      f.stroke([g2(0.02, 0.14), g2(-0.02, 0.36), g2(0.03, 0.56), g2(-0.01, 0.74)], 13, '#1d1310', { op: 0.55, taper: 'end' }); f.stroke([g2(-0.12, 0.16), g2(-0.14, 0.34), g2(-0.11, 0.48)], 8, '#1d1310', { op: 0.5, taper: 'end' });
      if (near) { const pt = [g2(0.18, 0.4), g2(0.5, 0.38), g2(0.53, 0.66), g2(0.2, 0.7)].map(q => [...q, 1]); B(pt, { col: SO, facet: 20 }); rv([g2(0.22, 0.43), g2(0.35, 0.42), g2(0.47, 0.41), g2(0.48, 0.52), g2(0.49, 0.63), g2(0.36, 0.655), g2(0.24, 0.665), g2(0.22, 0.55)], 3.4, SO); G.fern(f, g2(-0.12, 0.84), -1.72, 74, 4.6, { metal: true, depth: 4 }); }
      else { const sm = [g2(0.3, 0.2), g2(0.24, 0.36), g2(0.32, 0.5), g2(0.26, 0.68), g2(0.32, 0.82)]; f.line(sm, 8, INK); f.line(sm.slice(1, 4), 3, HOT.deep); for (const t of [0.3, 0.45, 0.6, 0.74]) { const l = [g2(0.14, t), g2(0.28, t + 0.03), g2(0.42, t - 0.01)]; f.line(l, 8, INK); f.line(l, 4.4, IR.l); } } }
    // knee: a domed cop with a wing, on its pin
    B([[-74, -52], [-24, -76], [38, -72], [84, -34], [104, 6], [70, 52], [8, 66], [-44, 54], [-80, 14]].map(q => add(Kn, q)), { col: c, facet: 20, after: k => { FL([[-100, -20], [-40, -30], [-30, 40], [10, 90], [-100, 90]].map(q => add(Kn, q)), k.d, 0.7); FL([[10, -64], [56, -54], [74, -14], [40, -6], [12, -26]].map(q => add(Kn, q)), k.l, 0.6); } });
    f.flat(ell(add(Kn, [10, 2]), 25, 25, 0, 6).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 4 }); f.flat(ell(add(Kn, [14, -4]), 17, 16, 0, 6).map(q => [...q, 1]), IR.l); };
  const foot = (A, near) => { const c = near ? BR : SO, x = A[0], y = near ? 2030 : 2014, F = q => q.map(([u, v, k]) => [x + u, y + v, k]);
    B(F([[-120, -8], [-112, -30, 1], [196, -30, 1], [222, -8], [216, 6, 1], [-118, 6, 1]]), { col: IR, rim: 0 });     // the flange
    B(F([[-100, -30, 1], [-106, -88], [-60, -120], [60, -122], [110, -96], [168, -72], [196, -30, 1]]), { col: c, facet: 20, after: k => { FL(F([[-110, -130], [-20, -110], [-10, -20], [-110, -20]]), k.d, 0.7); FL(F([[30, -108], [94, -88], [150, -62], [120, -52], [40, -74]]), k.l, 0.55); f.line(F([[72, -114], [84, -70], [80, -30]]), 4, INK, { op: 0.7 }); f.line(F([[124, -90], [136, -56], [132, -30]]), 4, INK, { op: 0.6 }); } });
    for (const u of near ? [-84, 172] : [-84, 24, 172]) { f.flat(ell([x + u, y - 34], 15, 8, 0, 6).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 3 }); f.flat(ell([x + u, y - 42], 13, 7, 0, 6).map(q => [...q, 1]), IR.l, { stroke: INK, sw: 2.6 }); }
    if (near) { for (const u of [20, 96]) { f.flat(ell([x + u, y - 22], 12, 7, 0, 10), '#0b0807', { stroke: INK, sw: 2 }); } } };   // the sheared bolt holes
  const HF = [962, 1410], KF = [1034, 1690], AF = [1012, 1920], HN = [744, 1410], KN = [690, 1700], AN = [660, 1936];
  foot(AF, false); legOf(HF, KF, AF, false);
  
  foot(AN, true); legOf(HN, KN, AN, true);
  // two sheared bolts lying where they fell
  for (const [x, y, a] of [[822, 2032, 0.3], [556, 2034, -0.5]]) { const F = q => add([x, y], rot(q, a)); f.line([F([-22, 0]), F([16, 0])], 13, INK); f.line([F([-20, 0]), F([14, 0])], 8, IR.c); f.line([F([-18, -2]), F([12, -2])], 2, IR.h); f.flat([[-34, -13], [-20, -13], [-20, 13], [-34, 13]].map(q => [...F(q), 1]), IR.c, { stroke: INK, sw: 3 }); }
  // the hips: a cast girdle under the turntable, faulds hung from it on straps
  { const fd = (pts, c, hot) => { B(pts, { col: c, after: k => { FL(pts.slice(0, 2).concat(pts.slice(-2)).map(q => q), k.d, 0.0); } }); };
    B([[650, 1270], [830, 1290], [1026, 1270], [1040, 1400], [840, 1430], [640, 1400]], { col: IR, rim: 0, facets: 0 }); G.heatOn(f, [[760, 1330], [900, 1336], [1010, 1326], [1010, 1372], [880, 1390], [740, 1376]], 0.6);
    { const rg = [[618, 1352], [700, 1376], [838, 1388], [980, 1376], [1064, 1350]]; f.line(rg, 60, INK); f.line(rg, 50, IR.c); f.line(rg.map(q => add(q, [0, -17])), 7, IR.h, { op: 0.6 }); f.line(rg.map(q => add(q, [0, 15])), 13, IR.dd, { op: 0.7 }); f.line(rg.slice(0, 3), 50, IR.dd, { op: 0.4 }); rv(al(rg, 10, 0.04, 0.96), 3.6, IR); }   // the ring he turns on
    for (const [k, x0, x1, y] of [[1, 616, 1070, 1426], [0, 626, 1056, 1368]]) { const m = (x0 + x1) / 2, sag = 34, tp = [0, 0.2, 0.4, 0.6, 0.8, 1].map(t => [x0 + 10 + (x1 - x0 - 20) * t, y + sag * (1 - (2 * t - 1) ** 2)]), bt = [1, 0.8, 0.6, 0.4, 0.2, 0].map(t => [x0 - 6 + (x1 - x0 + 12) * t, y + 74 + sag * 1.2 * (1 - (2 * t - 1) ** 2)]), pts = [[...tp[0], 1], ...tp.slice(1, 5), [...tp[5], 1], [...bt[0], 1], ...bt.slice(1, 5), [...bt[5], 1]];
      B(pts, { col: k === 1 ? SO : BR, after: c => { FL([[x0 - 20, y - 10], [x0 + 130, y + 10], [x0 + 150, y + 140], [x0 - 20, y + 130]], c.d, 0.72); FL([[x0 - 20, y - 10], [x0 + 54, y], [x0 + 60, y + 130], [x0 - 20, y + 130]], c.dd, 0.5); FL([[m + 60, y + 30], [m + 150, y + 22], [m + 156, y + 60], [m + 62, y + 74]], c.l, 0.5); } }); rv(al(bt.map(q => add(q, [0, -17])), 8, 0.05, 0.95), 3.4); if (k) f.line(tp.map(q => add(q, [0, 3])).slice(1, 5), 4, HOT.deep, { op: 0.9 }); }
    // the maker's plate, hung crooked from one bolt
    const F = frame([880, 1500], 0.16, 1); B(F([[-52, -26, 1], [52, -26, 1], [52, 30, 1], [-52, 30, 1]]), { col: P.brass, facets: 0, rim: 3 }); for (const [y, l] of [[-8, 34], [4, 26], [16, 32]]) f.line(F([[-l, y], [-l * 0.3, y - 2], [l * 0.2, y + 1], [l, y]]), 3, '#2c1c0e', { op: 0.8, dash: '9 5 4 5' }); rv(F([[-42, -17]]), 3); }

  // ================= the lightning rod: square copper, three clay insulators in iron collars, its point run into a black knob
  f.bone('spike');
  { const d = norm(sub(spT, spB)), n = [-d[1], d[0]], R = (t, x) => add(lerp(spB, spT, t), mul(n, x)), w = t => 46 - 34 * t;
    B([R(-0.06, w(0)), R(0.5, w(0.5)), R(0.97, w(0.95)), [...R(0.97, -w(0.95)), 0], R(0.5, -w(0.5)), R(-0.06, -w(0))].map(q => [q[0], q[1], 1]), { col: CU, facet: 14, rim: 0 });
    f.flat([R(0, w(0) * -0.1), R(0.97, 0), R(0.97, -w(0.95)), R(0, -w(0))].map(q => [...q, 1]), CU.l, { op: 0.45 }); f.line([R(0, -w(0) * 0.1), R(0.97, 0)], 3, CU.h, { op: 0.8, straight: true });
    for (const [t, r] of [[0.16, 74], [0.4, 62], [0.62, 50]]) { for (const [dt, k, c] of [[-0.045, 0.7, IR], [-0.022, 1, { c: '#7d7466', d: '#453f3a', dd: '#201c1b', l: '#b4a88e', h: '#efe6cc' }], [0.006, 0.86, { c: '#7d7466', d: '#453f3a', dd: '#201c1b', l: '#b4a88e', h: '#efe6cc' }], [0.032, 0.66, IR]]) { const q = [R(t + dt - 0.012, r * k), R(t + dt + 0.014, r * k * 0.94), R(t + dt + 0.018, 0), R(t + dt + 0.014, -r * k * 0.94), R(t + dt - 0.012, -r * k), R(t + dt - 0.022, 0)]; B(q, { col: c, rim: 0, facets: 0, shade: 0.4 }); f.line([R(t + dt + 0.002, -r * k * 0.2), R(t + dt, -r * k * 0.72)], 3, c.h, { op: 0.8 }); } }
    G.aura(f, spT, 90, 0.5, HOT.hot); G.blobs(f, [[spT[0], spT[1] + 6, 25, 0.9], [spT[0] + 14, spT[1] + 28, 14], [spT[0] - 14, spT[1] + 36, 12, 0.6]]); G.drips(f, [[spT[0] - 15, spT[1] + 40, 40, 9], [spT[0] + 16, spT[1] + 34, 26, 7]]);
    G.sparks(f, spT, -1.2, 3.6, 16, 34, 100, 2); }

  // ================= the hammer: a haft of squared oak in iron langets, a cast head as big as a cart, burred at both faces
  f.bone('hammer');
  { const HM = [152, 250], ha = 0.03, D = frame(HM, ha, 1), X = (x, y) => add(WN, rot([x, y], ha));
    f.part([X(-420, -35), X(150, -33), X(152, 36), X(-420, 38)].map(q => [...q, 1]), { fill: '#6e5434', shadow: '#362517', light: '#a07e4e', shade: 0.4, maxShade: 26, tex: 'wood500', texOp: 0.7, inkW: 3, inkHeavy: 6, hatch: false }); f.line([X(-300, -20), X(-60, -22), X(140, -18)], 4, '#a98a58', { op: 0.6 }); for (const y of [-6, 8, 20]) f.line([X(-260, y), X(-120, y + 3), X(120, y - 2)], 2, '#2b1d12', { op: 0.6 });
    B([X(120, -44), X(164, -44), X(164, 46), X(120, 46)].map(q => [...q, 1]), { col: IR, facets: 0 }); rv([X(142, 0)], 5, IR);
    for (const y of [-26, 26]) { B([X(-300, y - 13), X(-118, y - 11), X(-100, y), X(-118, y + 11), X(-300, y + 13)], { col: IR, facets: 0, rim: 2 }); rv([X(-130, y), X(-190, y), X(-250, y)], 3, IR); }
    const ck = [[-118, -196], [118, -196], [128, -168], [100, -86], [92, 0], [100, 86], [128, 168], [118, 196], [-118, 196], [-128, 168], [-100, 86], [-92, 0], [-100, -86], [-128, -168]];
    B(D(ck.map(q => [q[0] + 30, q[1] - 16, 1])), { col: IR, rim: 0, look: { fill: '#2a282c' } });
    B(D(ck.map((q, i) => [...q, i % 7 < 3 || i % 7 === 6 ? 1 : 0])), { col: IR, facet: 24, rim: 5, after: c => { FL(D([[-140, -210], [-34, -200], [-24, 0], [-34, 200], [-140, 210]]), c.d, 0.8); FL(D([[-140, -210], [-84, -200], [-60, 0], [-84, 200], [-140, 210]]), c.dd, 0.6); FL(D([[30, -186], [96, -182], [78, -84], [66, 0], [30, 0]]), c.l, 0.5); FL(D([[34, 20], [66, 20], [86, 120], [60, 170], [34, 120]]), c.l, 0.3);
      f.line(D([[-118, -150], [118, -152]]), 4, INK, { op: 0.8 }); f.line(D([[-118, 152], [118, 150]]), 4, INK, { op: 0.8 }); f.line(D([[-110, -142], [116, -145]]), 2.4, c.h, { op: 0.5 }); f.line(D([[-110, 159], [116, 157]]), 2.4, c.h, { op: 0.4 });
      G.heatOn(f, D([[-130, 150], [-60, 162], [20, 158], [130, 160], [130, 210], [-130, 210]]), 0.75, D([[-120, 180], [0, 172], [124, 180], [130, 210], [-130, 210]])); f.line(D([[-116, 194], [-30, 188], [60, 191], [116, 193]]), 6, HOT.hot); f.line(D([[-60, 192], [40, 190]]), 2.6, HOT.white);
      G.fern(f, D([[70, -20]])[0], 2.5, 90, 4, { metal: true, depth: 3 }); G.fern(f, D([[70, 10]])[0], 3.6, 80, 4, { metal: true, depth: 2 }); f.stroke(D([[-20, -196], [-6, -160], [-26, -128], [-10, -92]]), 7, INK); } });
    for (const [x, sg] of [[-96, 1], [-30, 1], [44, 1], [98, 1], [-70, -1], [20, -1], [88, -1]]) f.flat(D([[x - 17, sg * 194], [x - 6, sg * 212], [x + 8, sg * 208], [x + 17, sg * 194]]), sg > 0 ? HOT.deep : IR.c, { stroke: INK, sw: 3 });
    B(D([[74, -52, 1], [112, -46, 1], [112, 50, 1], [74, 56, 1]]), { col: IR, facets: 0 }); rv(D([[93, -32], [93, 34]]), 4.4, IR); }

  // ================= far arm: down across his front onto the anvil, in its own shade
  f.bone('upperarm_f');
  G.bar(f, [lerp(SF, EF, 0.1), EF], 74, IR);
  G.lames(f, lerp(SF, EF, 0.2), lerp(SF, EF, 0.94), [170, 142], 4, { s: S, col: SO, riv: 3, lap: 0.2, hot: k => k === 2 ? 0.8 : 0 });
  for (const [r, dx, dy] of [[1.12, 6, 46], [1, 0, 0]]) B([[-120, 10], [-100, -70], [-30, -112], [50, -98], [98, -36], [104, 34], [84, 74], [20, 56], [-50, 60], [-110, 66]].map(([x, y]) => add(SF, [x * r + dx, y * r + dy - 14])), { col: SO, facet: 20, rim: 4, after: k => { FL([[-130, -120], [-20, -120], [-14, 90], [-130, 90]].map(([x, y]) => add(SF, [x + dx, y + dy])), k.d, 0.7); FL([[14, -94], [62, -76], [80, -20], [40, -14], [16, -40]].map(([x, y]) => add(SF, [x + dx, y + dy])), k.l, 0.55); } });
  rv([[60, 34], [96, 46], [10, 40]].map(q => add(SF, q)), 3.4);
  f.bone('forearm_f');
  G.bar(f, [EF, WF], 70, IR); G.lames(f, lerp(EF, WF, 0.12), lerp(EF, WF, 0.9), [154, 122], 3, { s: S, col: BR, riv: 3, lap: 0.12 });
  B([[-84, -40], [-20, -78], [54, -66], [92, -10], [72, 52], [10, 76], [-56, 54]].map(q => add(EF, q)), { col: SO, after: k => { FL([[-90, -30], [-30, -40], [-10, 30], [20, 90], [-90, 90]].map(q => add(EF, q)), k.d, 0.7); FL([[6, -52], [50, -46], [68, -8], [30, -4]].map(q => add(EF, q)), k.l, 0.6); } }); rv([add(EF, [4, 2])], 6, IR);

  // ================= the trunk: a black iron core with the fire in it, plates hung over it
  f.bone('torso');
  { const core = [[668, 1330], [612, 1200], [600, 1060], [640, 900], [710, 790], [800, 734], [920, 724], [1040, 760], [1130, 850], [1176, 960], [1160, 1080], [1104, 1180], [1050, 1260], [1032, 1340]];
    B(core, { col: { c: '#2c2422', d: '#1a1413', dd: '#0c0908', l: '#4e4440', h: '#8a7a68' }, rim: 0, facet: 26 });
    // the furnace behind its bars, low in the breast: the brightest thing on him
    const mouth = [[846, 1150], [950, 1168], [1060, 1158], [1098, 1170], [1052, 1262], [1026, 1290], [900, 1300], [842, 1284]]; f.flat(mouth, HOT.deep, { stroke: INK, sw: 5 });
    clip(f, mouth, () => { G.crust(f, [[820, 1236], [900, 1222], [980, 1240], [1070, 1220], [1110, 1320], [820, 1320]], { size: 30, heat: () => 0.95, gapHot: 11, edge: false }); f.flat([[840, 1240], [870, 1190], [894, 1222], [922, 1168], [952, 1220], [980, 1184], [1006, 1224], [1040, 1176], [1064, 1240], [1000, 1262], [900, 1262]], HOT.mid, { op: 0.95 }); f.flat([[866, 1246], [884, 1212], [902, 1236], [926, 1190], [948, 1238], [978, 1206], [1000, 1240], [1030, 1204], [1044, 1246], [960, 1262]], HOT.hot); f.flat([[900, 1252], [926, 1216], [946, 1246], [976, 1224], [1000, 1252], [950, 1264]], HOT.white); });
    for (const [x, b] of [[880, -5], [924, -2], [968, 2], [1010, 6], [1050, 10]]) { G.bar(f, [[x, 1152], [x + b + 5, 1226], [x + b, 1302]], 17, IR); f.line([[x - 7, 1190], [x + b - 3, 1240], [x + b - 7, 1286]], 3.4, HOT.hot, { op: 0.9 }); }
    // belly lames under the grate, bowed round him; the fire shows in the gaps
    for (const [y0, x0, x1] of [[1300, 690, 1040], [1262, 676, 880]]) { const T = t => x0 + (x1 - x0) * t, sag = 22, tp = [0, 0.25, 0.5, 0.75, 1].map(t => [T(t), y0 + sag * Math.sin(Math.PI * t)]), bt = [1, 0.75, 0.5, 0.25, 0].map(t => [T(t), y0 + 46 + sag * Math.sin(Math.PI * t)]); f.line(tp.map(q => add(q, [0, -2])), 8, HOT.deep); B([[...tp[0], 1], ...tp.slice(1, 4), [...tp[4], 1], [...bt[0], 1], ...bt.slice(1, 4), [...bt[4], 1]], { rim: 3 }); rv(al(tp.map(q => add(q, [0, 15])), 6, 0.06, 0.94), 3); }
    // flank lames: arched, lapping downward, between back plate and breast
    for (let k = 3; k >= 0; k--) { const y = 1040 + k * 62, x0 = 730 - k * 6, x1 = 906 - k * 9; f.line([[x0 + 10, y + 76], [x0 + 90, y + 92], [x1, y + 70]], 8, k % 2 ? HOT.mid : HOT.deep); B([[x0, y - 6], [x0 + 70, y + 12], [x1 + 10, y - 14], [x1, y + 58], [x0 + 84, y + 84], [x0 - 4, y + 66]], { rim: 3, after: c => { FL([[x0 - 20, y - 20], [x0 + 56, y], [x0 + 60, y + 100], [x0 - 20, y + 90]], c.d, 0.7); FL([[x0 + 100, y + 14], [x1 - 14, y], [x1 - 20, y + 42], [x0 + 104, y + 58]], c.l, 0.45); } }); rv([[x0 + 20, y + 54], [x0 + 82, y + 68], [x1 - 18, y + 48]], 3); }
    // the back plate, from the hump to the waist: two sheets lapped and welded where the bolt went through
    B([[700, 806], [770, 744], [838, 748], [806, 860], [778, 980], [768, 1100], [764, 1220], [752, 1322], [672, 1326], [614, 1210], [600, 1064], [636, 906]], { col: SO, facet: 24, soot: 1, after: c => { FL([[580, 760], [720, 800], [690, 940], [676, 1090], [690, 1340], [560, 1340]], c.d, 0.78); FL([[560, 860], [650, 930], [632, 1080], [650, 1340], [560, 1340]], c.dd, 0.6); FL([[770, 764], [816, 766], [786, 880], [758, 980], [742, 960], [752, 860]], c.l, 0.55); G.seam(f, [[606, 1052], [680, 1080], [776, 1076]], c, S); G.fern(f, [770, 790], 2.05, 150, 5, { metal: true, depth: 4 }); G.fern(f, [752, 800], 1.6, 170, 5, { metal: true, depth: 4 }); } });
    rv(al([[690, 838], [652, 930], [626, 1040]], 6), 3.4); rv(al([[628, 1096], [640, 1200], [684, 1304]], 6), 3.4); rv(al([[790, 900], [762, 1000]], 4), 3.4); rv(al([[752, 1110], [748, 1210], [738, 1300]], 6), 3.4);
    // the breastplate: a great cast bell of a chest, keeled, its lower edge rolled and turned blue-brown over the fire
    const chest = [[826, 800], [900, 756], [1000, 758], [1084, 800], [1146, 876], [1174, 964], [1160, 1056], [1118, 1132], [1060, 1170], [960, 1184], [868, 1160], [806, 1096], [782, 1000], [790, 896]];
    B(chest, { facet: 27, rim: 6, maxShade: 34, after: c => {
      FL([[770, 780], [880, 790], [872, 930], [890, 1060], [960, 1190], [760, 1190]], c.d, 0.75); FL([[770, 840], [824, 850], [822, 980], [850, 1090], [910, 1190], [760, 1190]], c.dd, 0.5);
      FL([[950, 790], [1050, 812], [1066, 900], [1060, 1000], [1010, 1016], [966, 940]], c.l, 0.5); FL([[986, 806], [1040, 822], [1050, 890], [1010, 900]], c.h, 0.3); FL([[1096, 850], [1140, 910], [1150, 990], [1110, 1000], [1092, 920]], c.l, 0.32);
      f.line([[1056, 776], [1084, 880], [1090, 1000], [1064, 1168]], 6, INK, { op: 0.75 }); f.line([[1063, 780], [1092, 880], [1098, 1000], [1074, 1164]], 4, c.h, { op: 0.6 });
      G.heatOn(f, [[840, 1130], [960, 1152], [1080, 1130], [1130, 1100], [1100, 1200], [820, 1200]], 0.62, [[880, 1160], [960, 1170], [1070, 1152], [1060, 1200], [880, 1200]]);
      // struck here: the plate starred, burnt, the metal run
      G.fern(f, [900, 930], -0.4, 74, 4.4, { metal: true, depth: 3 }); G.fern(f, [894, 940], 1.9, 80, 4.4, { metal: true, depth: 3 }); G.fern(f, [886, 930], 3.5, 60, 4, { metal: true, depth: 2 }); G.burn(f, [[884, 966], [896, 940], [890, 922], [906, 904]], 10); f.line([[877, 964], [888, 938], [883, 920], [900, 900]], 3, c.h, { op: 0.6 });
      for (const [a, b] of [[[940, 1080], [990, 1066]], [[1000, 960], [1036, 990]], [[836, 1040], [872, 1026]]]) { f.line([a, b], 4, INK, { op: 0.7, straight: true }); f.line([add(a, [1, 4]), add(b, [1, 4])], 2, c.h, { op: 0.6, straight: true }); } } });
    rv(al([[812, 1070], [872, 1136], [960, 1160], [1056, 1146], [1112, 1106]], 11), 3.8); rv(al([[806, 1040], [800, 930], [836, 830]], 5), 3.8);
    // the maker's seal at the breastbone: a tooth of pale stone in a riveted seat
    { const F = frame([1000, 1064], 0.08, 1); B(F([[-46, -40, 1], [46, -44, 1], [50, 36, 1], [0, 58], [-48, 40, 1]]), { col: IR, facets: 0, rim: 3 }); rv(F([[-34, -28], [36, -32], [38, 26], [-36, 28]]), 3, IR); f.part(F([[-16, -26], [4, -32], [20, -20], [18, 6], [6, 40, 1], [-8, 20], [-20, -2]]), { fill: '#d8ccaa', shadow: '#8a7a60', light: '#fbf4da', shade: 0.4, inkW: 3, inkHeavy: 5, hatch: false }); f.line(F([[-2, -24], [0, 0], [4, 26]]), 2, '#6d5f48', { op: 0.7 }); }
    // the gorget: three lames stepping down from the neck
    for (const [k, r] of [[2, 1], [1, 0.84], [0, 0.68]]) { const c0 = [958, 792 - (2 - k) * 26], q = [[-150, -26], [-90, 8], [0, 26], [90, 10], [140, -26], [146, 10], [92, 46], [0, 64], [-94, 44], [-156, 10]].map(([x, y]) => add(c0, [x * r, y * r])); B(q, { rim: 3, after: c => { FL([[-170, -40], [-60, -20], [-50, 80], [-170, 60]].map(([x, y]) => add(c0, [x * r, y * r])), c.d, 0.7); FL([[20, 24], [90, 6], [98, 40], [22, 56]].map(([x, y]) => add(c0, [x * r, y * r])), c.l, 0.5); } }); rv(al(q.slice(6, 10).map(z => add(z, [0, -13])), 6, 0.04, 0.96), 2.8); } }

  // ================= the helm: a bell with no face, one white slit
  f.bone('head');
  { const c = BR, out = [[-0.45, 0.06], [-0.44, -0.24], [-0.3, -0.45], [-0.04, -0.54], [0.24, -0.49], [0.42, -0.32], [0.5, -0.1], [0.5, 0.16], [0.43, 0.38], [0.33, 0.55], [0.06, 0.6], [-0.22, 0.55], [-0.46, 0.44], [-0.5, 0.3]];
    G.bar(f, [N, hF([[-0.02, 0.2]])[0]], 150, IR);
    B(hF(out), { facet: 22, rim: 5, maxShade: 26, after: k => { FL(hF([[-0.6, -0.6], [-0.22, -0.5], [-0.24, -0.1], [-0.14, 0.7], [-0.6, 0.7]]), k.d, 0.78); FL(hF([[-0.6, -0.5], [-0.37, -0.3], [-0.38, 0.1], [-0.3, 0.7], [-0.6, 0.7]]), k.dd, 0.6);
      FL(hF([[-0.02, -0.49], [0.2, -0.45], [0.26, -0.28], [0.06, -0.2], [-0.04, -0.3]]), k.l, 0.6); FL(hF([[0.06, -0.44], [0.17, -0.42], [0.2, -0.32], [0.1, -0.3]]), k.h, 0.4); FL(hF([[0.06, 0.14], [0.22, 0.12], [0.22, 0.46], [0.08, 0.5]]), k.l, 0.4); FL(hF([[0.3, -0.36], [0.44, -0.24], [0.48, -0.1], [0.32, -0.08]]), k.l, 0.5); FL(hF([[0.32, 0.12], [0.47, 0.12], [0.4, 0.38], [0.3, 0.5]]), k.c, 0.6);
      // soot where the light has licked up over the brow
      FL(hF([[-0.12, -0.05], [-0.1, -0.14], [-0.03, -0.12], [0.02, -0.17], [0.08, -0.15], [0.13, -0.3], [0.19, -0.2], [0.26, -0.17], [0.31, -0.24], [0.36, -0.36], [0.4, -0.2], [0.47, -0.17], [0.52, -0.04]]), '#100a08', 0.55);
      f.line(hF([[0.24, -0.49], [0.29, -0.2], [0.3, 0.1], [0.26, 0.58]]), 6, INK, { op: 0.8 }); f.line(hF([[0.262, -0.46], [0.312, -0.2], [0.322, 0.1], [0.284, 0.56]]), 3.6, k.h, { op: 0.6 });
      for (const [x, y] of [[-0.02, 0.24], [0.05, 0.235], [0.12, 0.23], [0.19, 0.22], [0.37, 0.2], [0.43, 0.185]]) { f.line(hF([[x, y], [x - 0.004, y + 0.17]]), 10, INK, { straight: true }); f.line(hF([[x + 0.004, y + 0.03], [x, y + 0.15]]), 3.6, HOT.deep, { straight: true }); } } });
    // brow: a jutting ridge; under it the slit, white, its light on the lower lip
    f.flat(hF([[-0.16, -0.02], [0.3, -0.03], [0.52, -0.05], [0.52, 0.07], [0.3, 0.1], [-0.16, 0.1]]), '#0b0706'); G.aura(f, hF([[0.26, 0.03]])[0], 130, 0.4, HOT.hot); f.flat(hF([[-0.12, 0.03], [0.1, 0.012], [0.3, 0.008], [0.5, -0.008], [0.5, 0.032], [0.3, 0.056], [0.1, 0.056], [-0.11, 0.052]]), HOT.hot); f.flat(hF([[-0.04, 0.034], [0.3, 0.018], [0.48, 0.004], [0.48, 0.022], [0.3, 0.044], [-0.02, 0.046]]), '#fffbea');
    B(hF([[-0.2, -0.06], [0.05, -0.1], [0.29, -0.115], [0.51, -0.13], [0.545, -0.05], [0.31, -0.02], [0.05, -0.012], [-0.2, 0.02]]), { rim: 3, facet: 14 }); f.line(hF([[-0.12, 0.085], [0.1, 0.085], [0.3, 0.085], [0.5, 0.06]]), 5, HOT.hot, { op: 0.7 });
    // comb, side band, hinge
    B(hF([[-0.38, -0.36], [-0.28, -0.52], [-0.02, -0.63], [0.23, -0.58], [0.26, -0.46], [-0.02, -0.5], [-0.24, -0.4], [-0.32, -0.3]]), { rim: 3, facet: 14 }); rv(al(hF([[-0.3, -0.41], [-0.04, -0.555], [0.2, -0.52]]), 6), 3.2);
    const bd = hF([[-0.2, -0.4], [-0.2, -0.06], [-0.18, 0.24], [-0.2, 0.55]]); f.line(bd, 34, INK); f.line(bd, 27, SO.c); f.line(bd.map(q => add(q, [8, -3])), 4, SO.h, { op: 0.6 }); rv(al(bd, 9, 0.04, 0.96), 3.2);
    f.flat(ell(hF([[-0.2, 0.03]])[0], 30, 30, 0.2, 8).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 5 }); f.flat(ell(hF([[-0.19, 0.02]])[0], 18, 17, 0.2, 6).map(q => [...q, 1]), IR.l); f.line(hF([[-0.235, 0.05], [-0.16, -0.0]]), 5, INK, { straight: true }); }

  // ================= near arm, raised: iron ram, lapped bands, a winged elbow, the bracer; the bolt has run the whole length of it
  f.bone('upperarm_n');
  G.bar(f, [SN, EN], 96, IR);
  G.lames(f, lerp(SN, EN, 0.2), lerp(SN, EN, 0.92), [196, 158], 4, { s: S, col: BR, lap: 0.2, riv: 3.4, facet: 20, hot: k => [0, 0.9, 0.4, 0][k] });
  { const cb = [lp(SN, EN, 0.1, -60), lp(SN, EN, 0.4, -46), lp(SN, EN, 0.7, -50), lp(SN, EN, 0.98, -30)]; G.bar(f, cb, 15, CU); for (const t of [0.3, 0.72]) { const q = al(cb, 1, t, t)[0]; f.flat(ell(q, 15, 12, 0.4, 8), IR.c, { stroke: INK, sw: 3.4 }); f.line([add(q, [2, -7]), add(q, [9, -3])], 3, IR.h); } clip(f, E.limb(SN, EN, 184, 150), () => G.fern(f, lp(SN, EN, 0.3, 14), 3.5, 100, 4.4, { metal: true, depth: 3 })); }
  f.bone('forearm_n');
  G.bar(f, [EN, WN], 84, IR); G.lames(f, lerp(EN, WN, 0.16), lerp(EN, WN, 0.86), [178, 134], 3, { s: S, col: BR, lap: 0.12, riv: 3.4, facet: 20, swell: 0.06, hot: k => k === 1 ? 0.9 : 0 });
  clip(f, E.limb(EN, WN, 164, 122), () => G.fern(f, lp(EN, WN, 0.8, 10), 1.95, 110, 4.4, { metal: true, depth: 3 }));
  // the couter: a cop on the point of the elbow, a fluted fan behind it
  { const X = q => q.map(z => add(EN, z)); B(X([[-20, -84], [-96, -104], [-158, -62], [-176, 6], [-140, 70], [-70, 92], [-6, 70]]), { facet: 20, rim: 5, after: k => { FL(X([[-190, -10], [-80, 0], [0, 40], [0, 120], [-190, 120]]), k.d, 0.75); FL(X([[-60, -86], [-20, -80], [-30, -30], [-70, -40]]), k.l, 0.4); for (const [a, b] of [[[-30, -44], [-128, -86]], [[-40, -10], [-170, -20]], [[-34, 24], [-140, 62]]]) { f.stroke(X([a, lerp(a, b, 0.5), b]), 11, k.dd, { op: 0.8 }); f.line(X([add(a, [4, -9]), add(b, [4, -9])]), 3, k.h, { op: 0.55 }); } } }); rv(X([[-88, -88], [-148, -40], [-152, 34], [-84, 76]]), 3.2);
    B(X([[-62, -40], [-24, -86], [36, -90], [80, -48], [88, 12], [52, 66], [-14, 78], [-62, 36], [-76, 0]]), { facet: 17, rim: 5, after: k => { FL(X([[-90, -30], [-20, -40], [-12, 30], [20, 90], [-90, 90]]), k.d, 0.75); FL(X([[-90, 10], [-44, 10], [-30, 90], [-90, 90]]), k.dd, 0.5); FL(X([[-6, -74], [36, -72], [62, -34], [26, -22], [0, -40]]), k.l, 0.6); FL(X([[14, -62], [36, -56], [44, -36], [22, -34]]), k.h, 0.4); } }); f.flat(ell(add(EN, [8, 0]), 19, 19, 0, 6).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 4 }); f.flat(ell(add(EN, [12, -5]), 12, 11, 0, 6).map(q => [...q, 1]), IR.l); }
  // pauldron: a dome of three arched lames over the ball of the shoulder, hung on the breast by a strap
  f.bone('torso');
  { const c0 = [806, 822], ar = (r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return add(c0, [Math.cos(a) * r * 1.02, Math.sin(a) * r * 0.94]); });
    for (const [r0, r1] of [[126, 186], [82, 142], [0, 98]]) { const a0 = 1.95, a1 = 5.15, o2 = ar(r1, a0, a1), i2 = r0 ? ar(r0, a0, a1).reverse() : [add(c0, [30, 40]), add(c0, [20, 10])]; const pts = r0 ? [[...o2[0], 1], ...o2.slice(1, 8), [...o2[8], 1], [...i2[0], 1], ...i2.slice(1, 8), [...i2[8], 1]] : ell(add(c0, [6, -4]), 108, 98, 0.2, 16);
      B(pts, { facet: 20, rim: 4, after: k => { FL([[-220, -20], [-60, -10], [-10, 70], [60, 120], [60, 220], [-220, 220]].map(q => add(c0, q)), k.d, 0.72); FL([[-220, 40], [-90, 50], [-40, 110], [40, 150], [40, 230], [-220, 230]].map(q => add(c0, q)), k.dd, 0.5); FL([[-10, -190], [70, -170], [90, -60], [40, -30], [0, -80]].map(q => add(c0, q)), k.l, 0.5); FL([[10, -84], [54, -70], [60, -30], [22, -36]].map(q => add(c0, q)), k.h, 0.3); if (!r0) { G.fern(f, add(c0, [-10, -20]), 2.6, 60, 4.4, { metal: true, depth: 3 }); } } });
      if (r0) rv(ar(r1 - 18, a0 + 0.12, a1 - 0.12, 6), 3.4); }
    const st = [[884, 862], [930, 884], [966, 902]]; f.line(st, 40, INK); f.line(st, 32, '#4c3423'); f.line(st.map(q => add(q, [6, -10])), 3.4, '#96724c', { op: 0.8 }); rv([[896, 868]], 5, IR); B([[934, 872, 1], [968, 888, 1], [956, 922, 1], [922, 904, 1]], { col: P.brass, facets: 0, rim: 0 }); f.flat([[942, 886], [958, 894], [950, 910], [936, 902]].map(q => [...q, 1]), '#24170e'); }

  // the near fist, run together with the haft: bronze has flowed out between the fingers and hangs from it
  f.bone('hand_n');
  { const F = frame([512, 256], Math.PI + 0.1, 176); G.drips(f, [[470, 318, 46, 10], [566, 322, 66, 12, 1], [520, 326, 34, 9]].map(q => q)); G.plateFist(f, F, { s: S, thumb: -1, after: k => { G.fern(f, F([[0.1, -0.44]])[0], -1.7, 60, 4, { metal: true, depth: 3 }); } });
    G.burn(f, F([[-0.46, 0.5], [-0.2, 0.62], [0.1, 0.6], [0.4, 0.56]]), 7); G.blobs(f, [[...F([[-0.5, 0.44]])[0], 13], [...F([[0.5, 0.5]])[0], 12, 0.6]]); }
  f.bone('arcs'); G.sparks(f, [776, 742], -2.2, 1.4, 9, 26, 84, 1.8);

  // ================= the great anvil on its block, and what is on it
  f.bone('root');
  { const bl = [[1150, 1660, 1], [1500, 1656, 1], [1540, 1998, 1], [1116, 2002, 1]], d = f.part(bl, { fill: '#5b452d', shadow: '#2c1f15', light: '#8a6a44', shade: 0.16, maxShade: 40, tex: 'wood500', texOp: 0.75, inkW: 3, inkHeavy: 7, hatch: false }); clip(f, d, () => { FL([[1120, 1650], [1250, 1650], [1244, 2014], [1090, 2014]], '#2c1f15', 0.75); FL([[1390, 1650], [1450, 1650], [1476, 2014], [1400, 2014]], '#96744a', 0.4); for (const x of [1180, 1236, 1300, 1352, 1410, 1470]) f.stroke([[x, 1660], [x - 6 + f.r() * 12, 1810], [x + (x - 1330) * 0.09, 2002]], 5, '#1c130d', { op: 0.8 }); });
    for (const y of [1700, 1940]) { const x = (y - 1660) * 0.12, h = [[1142 - x, y], [1240, y + 9], [1390, y + 9], [1506 + x, y - 2]]; f.line(h, 36, INK); f.line(h, 29, IR.c); f.line(h.map(q => add(q, [0, -9])), 4, IR.h, { op: 0.6 }); f.line(h.map(q => add(q, [0, 9])), 7, IR.dd, { op: 0.6 }); rv(al(h, 5, 0.06, 0.94), 3.6, IR); }
    const av = [[1096, AY + 4, 1], [1500, AY - 2, 1], [1572, AY + 4], [1640, AY + 26], [1580, AY + 54], [1500, AY + 74], [1452, AY + 104], [1420, AY + 150], [1430, AY + 190], [1516, AY + 226], [1522, AY + 270, 1], [1136, AY + 274, 1], [1140, AY + 230], [1214, AY + 194], [1222, AY + 150], [1200, AY + 110], [1130, AY + 84], [1098, AY + 60, 1]];
    B(av, { col: IR, facet: 26, rim: 5, after: c => { FL([[1080, AY + 20], [1230, AY + 40], [1270, AY + 150], [1260, AY + 290], [1080, AY + 290]], c.d, 0.8); FL([[1080, AY + 70], [1200, AY + 90], [1236, AY + 160], [1200, AY + 290], [1080, AY + 290]], c.dd, 0.6); FL([[1330, AY + 80], [1440, AY + 70], [1400, AY + 150], [1410, AY + 210], [1340, AY + 210]], c.l, 0.4); FL([[1500, AY + 14], [1580, AY + 14], [1620, AY + 28], [1540, AY + 40]], c.l, 0.5); f.line([[1100, AY + 60], [1300, AY + 58], [1500, AY + 56], [1560, AY + 50]], 4, INK, { op: 0.7 });
      f.flat([[1090, AY - 6], [1506, AY - 8], [1580, AY + 6], [1500, AY + 16], [1090, AY + 22]], '#a9a69e', { op: 0.75 }); f.line([[1100, AY + 5], [1500, AY]], 4, '#f1eee2', { op: 0.8 }); G.heatOn(f, [[1190, AY + 16], [1480, AY + 14], [1450, AY + 60], [1330, AY + 84], [1220, AY + 58]], 0.7, [[1240, AY + 16], [1440, AY + 14], [1410, AY + 44], [1280, AY + 48]]); for (const [x, l] of [[1262, 90], [1340, 150], [1450, 60]]) f.stroke([[x, AY + 8], [x + 4, AY + l * 0.5], [x + 1, AY + l]], 11, '#4d120c', { op: 0.9 }); } });
    // the knight: breast and helm beaten to one flat bar, red hot at the middle, a mailed arm hanging over the edge
    f.part([[1118, AY + 10], [1140, AY - 26], [1230, AY - 46], [1330, AY - 52], [1420, AY - 42], [1462, AY - 18], [1460, AY + 8]], { fill: '#7b7d80', shadow: '#36363a', light: '#b8b8b6', shade: 0.4, maxShade: 20, inkW: 3, inkHeavy: 6, hatch: false }); f.flat([[1230, AY + 2], [1250, AY - 34], [1340, AY - 44], [1430, AY - 30], [1448, AY + 2]], HOT.deep, { op: 0.9 }); f.flat([[1290, AY], [1306, AY - 34], [1380, AY - 38], [1420, AY]], HOT.mid, { op: 0.9 }); f.line([[1150, AY - 22], [1200, AY - 34], [1246, AY - 40]], 4, '#e6e4dc', { op: 0.8 }); for (const x of [1172, 1206]) f.line([[x, AY - 32], [x + 6, AY + 4]], 4, INK, { op: 0.8 });
    f.part([[1476, AY + 4], [1470, AY - 30], [1510, AY - 54], [1564, AY - 44], [1584, AY - 12], [1570, AY + 6]], { fill: '#85878a', shadow: '#3a3a3e', light: '#c6c6c2', shade: 0.4, maxShade: 18, inkW: 3, inkHeavy: 6, hatch: false }); f.line([[1496, AY - 26], [1534, AY - 30], [1576, AY - 20]], 9, INK); for (const x of [1520, 1534, 1548]) f.line([[x, AY - 14], [x + 1, AY - 2]], 4, INK); f.line([[1500, AY - 44], [1530, AY - 48]], 4, '#f0eee6', { op: 0.8 });
    const sl = [[1150, AY + 2], [1176, AY + 2], [1172, AY + 60], [1180, AY + 116], [1146, AY + 120], [1140, AY + 62]]; f.part(sl, { fill: '#6b6c6e', shadow: '#2c2c30', light: '#9c9c9a', shade: 0.4, maxShade: 14, tex: 'mail500', texOp: 1, inkW: 3, inkHeavy: 5, hatch: false }); f.part([[1144, AY + 114], [1182, AY + 112], [1186, AY + 146], [1176, AY + 176], [1166, AY + 160], [1160, AY + 182], [1152, AY + 162], [1144, AY + 176], [1140, AY + 146]], { fill: '#8a8b8c', shadow: '#3a3a3e', light: '#c2c2be', shade: 0.4, maxShade: 12, inkW: 3, inkHeavy: 5, hatch: false }); }
  f.bone('hand_f');
  { const F = frame([1404, 1322], -0.32, 148); G.plateFist(f, F, { s: S, col: BR, thumb: -1, after: k => FL(F([[-0.6, -0.1], [0.6, -0.1], [0.6, 0.2], [-0.6, 0.2]]), HOT.deep, 0.35) }); f.line(F([[-0.44, 0.6], [-0.1, 0.66], [0.3, 0.64], [0.5, 0.56]]), 5, HOT.mid); G.sparks(f, [1404, 1372], -0.9, 2.6, 14, 60, 150, 2); }
  return f;
}
module.exports = { anvilTitan, heroes: [{ key: 'anvil_titan', name: 'The Anvil Titan', tier: 'ruler', w: 1600, h: 2090, flip: true, build: anvilTitan }] };
