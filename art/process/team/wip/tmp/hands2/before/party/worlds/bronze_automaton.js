// World V, the Bronze Automaton, redrawn (2026-12-23). "Wound by hand, powered by storm. It does not tire, and it does not stop."
// The guild founded bells, and it built its workmen the only way it knew: the trunk is a bell. Crown, shoulder, a band of moulded
// letters, a waist, and a lip that flares over the hips where a skirt of armour would. A door has been cut in the front of it and
// hangs open on one hinge: inside, the going-train of a clock and the copper coil the storm lives in. The butterfly key turns by itself.
// Built facing right, chest turned to us: near = its right. The near arm is driven straight out, a cylinder, a bright rod, a fist like
// a rammer. The far arm is cocked in front of it, elbow out past the breast, fist drawn back to the lip. Weight on the leading leg.
// Layers: far arm, far leg, key, bell, near leg, head, near arm. Bones as before.
'use strict';
const G = require('./kit_motionB').steady(require('./kit_forge2'));
const { E, INK, F2, F3, P, HOT, clip } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, Fig, norm } = E;
const S = 1.12, GY = 1066;

function bronzeAutomaton() {
  const f = G.big(new Fig(G.foeBase(504, { groundY: GY, grimeY: 940, inkW: 1.8, inkHeavy: 3.9, shadowTint: '#1c1210', mud: '#1c1410' })), S);
  const BR = P.bronze, SO = P.sootbronze, IR = P.iron, CU = P.copper, ST = { c: '#8d9296', d: '#474b52', dd: '#1d1f24', l: '#cdd2d2', h: '#ffffff' };
  const B = (p, o = {}) => G.bronze(f, p, Object.assign({ s: S, facet: 13 }, o)), rv = (l, r = 2.7, c = BR) => G.rivets(f, l, r * S, c), al = G.alongLine, FL = (p, c, op) => f.flat(p, c, { op });
  const PV = [432, 648], TO = [440, 640], N = [548, 372], SN = [452, 402], EN = [584, 408], WN = [716, 404], SF = [566, 396], EF = [664, 506], WF = [612, 596];
  const HN = [482, 664], KN = [562, 826], AN = [548, 992], HF = [398, 652], KF = [352, 836], AF = [292, 992];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('piston_n', EN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('piston_f', EF, 'forearm_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('key', [352, 438], 'torso').joint('arcs', [528, 500], 'torso');
  // a toothed wheel, seen a little from the side: rim, teeth with their thickness, spokes, hub. sq: how far it is turned from us
  const cog = (c, r, n, col, a0 = 0, sq = 1) => { const t = []; for (let i = 0; i < n; i++) for (const [d, k] of [[-0.3, 1], [-0.2, 1.16], [0.2, 1.16], [0.3, 1]]) { const a = a0 + (i + d) / n * Math.PI * 2; t.push([c[0] + Math.cos(a) * r * k * sq, c[1] + Math.sin(a) * r * k, 1]); } f.flat(t.map(q => add(q, [-2.6, 3])), col.dd, { stroke: INK, sw: 2 }); f.flat(t, col.c, { stroke: INK, sw: 1.7 }); f.flat(t.filter(q => (q[0] - c[0]) * f.L[0] + (q[1] - c[1]) * f.L[1] > r * 0.2).concat([c]), col.l, { op: 0.4 });
    for (let i = 0; i < 6; i++) { const a = a0 + i * Math.PI / 3 + 0.3, w = 0.3, q = [[0.4, a - w], [0.76, a - w * 1.1], [0.78, a], [0.76, a + w * 1.1], [0.4, a + w]].map(([k, z]) => [c[0] + Math.cos(z) * r * k * sq, c[1] + Math.sin(z) * r * k]); f.flat(q, '#0f0a08', { stroke: INK, sw: 1.2 }); } f.flat(ell(c, r * 0.22 * sq, r * 0.22, 0, 6).map(q => [...q, 1]), ST.c, { stroke: INK, sw: 1.6 }); f.line([add(c, [-r * 0.1, -r * 0.06]), add(c, [r * 0.1, -r * 0.1])], 1.5, ST.h); };
  // a ram: polished rod with a cylinder over its upper part
  const ram = (a, b, w, t, c = BR) => { G.bar(f, [a, b], w * 0.52, ST, { straight: true }); const q = [lp(a, b, 0, w / 2), lp(a, b, t, w / 2), lp(a, b, t, -w / 2), lp(a, b, 0, -w / 2)].map(z => [...z, 1]); B(q, { col: c, rim: 2, facets: 0 }); for (const k of [0.06, t - 0.05]) { const l = [lp(a, b, k, w * 0.6), lp(a, b, k, -w * 0.6)]; f.line(l, 8, INK, { straight: true }); f.line(l, 5, c.c, { straight: true }); f.line(l.map(z => add(z, mul(f.L, 1.2))), 1.2, c.h, { straight: true, op: 0.8 }); } };

  f.bone('root'); G.floor(f, [430, GY - 4], 270, 15, { bits: 9 });
  f.stroke([[610, GY - 6], [660, GY - 2], [700, GY - 7]], 12, '#120c0a', { op: 0.7 });   // oil it has dropped

  // ================= far arm
  f.bone('upperarm_f'); G.bar(f, [SF, EF], 30, IR); G.lames(f, lerp(SF, EF, 0.05), lerp(SF, EF, 0.86), [84, 66], 3, { s: S, col: SO, facet: 13, riv: 2.4, lap: 0.2 });
  f.bone('piston_f'); G.bar(f, [EF, lerp(EF, WF, 1.02)], 24, ST, { straight: true });
  f.bone('forearm_f'); G.lames(f, lerp(EF, WF, -0.02), lerp(EF, WF, 0.7), [76, 68], 2, { s: S, col: SO, facet: 13, riv: 2.6, lap: 0.12 }); cog(add(EF, [3, -2]), 31, 11, SO, 0.2); f.stroke([lp(EF, WF, 0.1, -20), lp(EF, WF, 0.5, -18)], 5, HOT.deep, { op: 0.4 });
  f.bone('hand_f'); { const F = frame(add(WF, [-8, 14]), Math.atan2(WF[1] - EF[1], WF[0] - EF[0]) - Math.PI / 2, 66); G.plateFist(f, F, { s: S, col: SO, thumb: 1 }); }

  // ================= legs
  const leg = (H, Kn, A, near) => { const n = near ? 'n' : 'f', c = near ? BR : SO, k = near ? 1 : 0.92, X = near ? 1 : 1;
    f.bone('foot_' + n); { const F = q => q.map(([x, y, z]) => [A[0] + x * k, GY - 4 + (y - 0) * k, z]); // a sole-plate and three hinged toe plates
      B(F([[-64, -14, 1], [152, -12, 1], [160, 0, 1], [-66, 0, 1]]), { col: IR, rim: 0, facets: 0 });
      B(F([[86, -13, 1], [92, -36], [128, -32], [154, -13, 1]]), { col: c, rim: 2.4, facet: 11 }); B(F([[36, -13, 1], [40, -56], [70, -54], [104, -36], [104, -13, 1]]), { col: c, rim: 2.4, facet: 11 });
      B(F([[-60, -13, 1], [-66, -48], [-44, -76], [6, -80], [38, -70], [58, -44], [56, -13, 1]]), { col: c, facet: 12, after: q => { FL(F([[-70, -80], [-22, -70], [-16, -10], [-70, -10]]), q.d, 0.75); FL(F([[8, -72], [34, -62], [46, -38], [18, -36]]), q.l, 0.55); } }); rv(F([[-46, -26], [-14, -22], [24, -22], [46, -26]]), 2.6, c); rv(F([[84, -24], [142, -22]]), 2.4, c); }
    f.bone('shin_' + n); ram(lerp(Kn, A, 0.02), A, 40, 0.5, c);   // the ram behind the greave
    const P2 = q => q.map(([x, t, z]) => [...lp(Kn, A, t, -x * k), z || 0]); B(P2([[-34, 0.12], [-14, 0.05], [30, 0.06], [44, 0.16], [48, 0.4], [38, 0.7], [34, 0.94], [0, 0.98], [-32, 0.94], [-34, 0.66], [-42, 0.38]]), { col: c, facet: 12, after: q => { FL(P2([[-50, 0], [-14, 0], [-10, 0.5], [-12, 1], [-50, 1]]), q.d, 0.78); FL(P2([[-50, 0.1], [-30, 0.1], [-26, 1], [-50, 1]]), q.dd, 0.55); FL(P2([[10, 0.12], [30, 0.14], [34, 0.4], [26, 0.84], [12, 0.84], [14, 0.4]]), q.l, 0.55); f.line(P2([[6, 0.05], [9, 0.45], [5, 0.98]]), 2.4, INK, { op: 0.75 }); f.line(P2([[9, 0.07], [12, 0.45], [8, 0.95]]), 1.5, q.h, { op: 0.7 }); if (near) { G.fern(f, lp(Kn, A, 0.94, -20), -1.5, 34, 2.4, { metal: true, depth: 4 }); } } }); rv(al(P2([[-31, 0.2], [-37, 0.4], [-28, 0.86]]), 5), 2.3, c); rv(al(P2([[37, 0.2], [42, 0.4], [30, 0.86]]), 5), 2.3, c);
    for (const t of [0.26, 0.8]) { const l = P2([[-39, t], [0, t + 0.03], [42, t]]); f.line(l, 12, INK); f.line(l, 8.4, '#4c3423'); f.line(l.map(z => add(z, [0, -2.4])), 1.4, '#96724c', { op: 0.8 }); B(P2([[14, t - 0.03, 1], [32, t - 0.035, 1], [32, t + 0.055, 1], [14, t + 0.06, 1]]), { col: P.brass, rim: 0, facets: 0 }); }
    f.bone('thigh_' + n); ram(lerp(H, Kn, 0.05), Kn, 46, 0.62, c); G.lames(f, lerp(H, Kn, -0.05), lerp(H, Kn, 0.84), [104 * k, 84 * k], 3, { s: S, col: c, facet: 13, riv: 2.6, lap: 0.18, hot: i => (near && i === 1 ? 0.9 : 0) });
    f.bone('shin_' + n); cog(add(Kn, [-6, 2]), 40 * k, 14, c, 0.1); B([[-26, -34], [6, -46], [38, -36], [52, -4], [42, 30], [8, 42], [-24, 30], [-34, -2]].map(q => add(Kn, mul(q, k))).map(q => add(q, [4, 0])), { col: c, facet: 11, after: q => { FL([[-40, -40], [-6, -30], [-2, 20], [6, 50], [-40, 50]].map(z => add(Kn, z)), q.d, 0.75); FL([[10, -38], [34, -30], [44, -4], [20, -4]].map(z => add(Kn, z)), q.l, 0.6); } }); f.flat(ell(add(Kn, [9, 0]), 11, 11, 0, 6).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 2.2 }); f.flat(ell(add(Kn, [11, -3]), 6.6, 6, 0, 6).map(q => [...q, 1]), IR.l); };
  leg(HF, KF, AF, false);
  // the tether it was kept on, snapped at the third link
  f.bone('foot_f'); { const l = [[-30, -78], [4, -70], [38, -78]].map(q => add([AF[0], GY - 6], q)); f.line(l, 15, INK); f.line(l, 11, IR.c); f.line(l.map(q => add(q, [0, -3])), 1.8, IR.h, { op: 0.8 }); rv([l[1]], 3, IR); G.links(f, [[AF[0] - 34, GY - 82], [AF[0] - 62, GY - 46], [AF[0] - 84, GY - 14], [AF[0] - 124, GY - 8]], 9, IR, { rust: true }); }

  // ================= the key: butterfly wings on a square shank, standing out of the back
  f.bone('key');
  { const a = [366, 446], b = [262, 404], d = norm(sub(b, a)), n = [-d[1], d[0]], X = (t, x) => add(lerp(a, b, t), mul(n, x)); G.bar(f, [a, b], 19, IR, { straight: true }); B([X(0.02, 24), X(0.16, 22), X(0.16, -22), X(0.02, -24)].map(q => [...q, 1]), { col: IR, rim: 2, facets: 0 });
    for (const s of [1, -1]) { const q = [[0, 4], [-14, 20], [-20, 48], [-12, 78], [10, 90], [34, 78], [42, 50], [34, 22], [20, 4]].map(([x, y]) => add(b, add(mul(d, x), mul(n, s * y)))); B(q.map(z => add(z, mul(d, -5))), { col: SO, rim: 0, facets: 0 }); B(q, { col: P.brass, facet: 12, rim: 4, after: c => { FL([[-30, 0], [4, 0], [2, 50], [-6, 100], [-40, 100]].map(([x, y]) => add(b, add(mul(d, x), mul(n, s * y)))), s > 0 ? c.d : c.l, s > 0 ? 0.7 : 0.4); } }); const sl = [[10, 34], [14, 50], [12, 66]].map(([x, y]) => add(b, add(mul(d, x), mul(n, s * y)))); f.line(sl, 9, INK); f.line(sl.map(z => add(z, [-1.4, 1.4])), 3, P.brass.h, { op: 0.8 }); }
    B([[-14, -14], [26, -14], [30, 0], [26, 14], [-14, 14], [-18, 0]].map(([x, y]) => add(b, add(mul(d, x), mul(n, y)))), { col: IR, rim: 2, facets: 0 }); rv([add(b, mul(d, 6))], 4, IR);
    // where three hundred hands have turned it, the brass is worn bright
    for (const s of [1, -1]) f.stroke([[36, 34], [43, 50], [38, 72]].map(([x, y]) => add(b, add(mul(d, x), mul(n, s * y)))), 4, P.brass.h, { op: 0.75 }); }

  // ================= hips: an iron yoke under the bell
  f.bone('pelvis'); B([[336, 640], [440, 660], [560, 640], [560, 690], [520, 728], [440, 736], [370, 722], [336, 690]], { col: IR, rim: 0, facet: 13 }); cog([402, 694], 26, 10, SO, 0.3); cog([500, 700], 26, 10, SO, 0.1);

  leg(HN, KN, AN, true);   // both legs come out from under the lip

  // ================= the bell
  f.bone('torso');
  { const bk = [[428, 344], [380, 366], [350, 412], [338, 480], [330, 550], [308, 612], [276, 656], [272, 678]], lip = [[292, 700], [370, 722], [456, 726], [548, 710], [616, 682]], fr = [[614, 660], [592, 612], [588, 548], [594, 476], [590, 412], [562, 366], [512, 340]], bell = [...bk, ...lip, ...fr];
    B(bell, { facet: 17, rim: 0, maxShade: 14, after: c => {
      G.cel(f, [[250, 330], [408, 350], [386, 430], [380, 520], [376, 600], [356, 730], [250, 730]], [[250, 380], [366, 396], [356, 480], [350, 560], [330, 640], [306, 730], [250, 730]], [[500, 356], [552, 376], [570, 430], [566, 520], [570, 600], [588, 660], [546, 668], [530, 600], [526, 500], [518, 410]], c);
      FL([[536, 380], [554, 390], [560, 440], [556, 540], [548, 540], [548, 440]], c.h, 0.42); FL([[290, 676], [316, 640], [340, 600], [348, 640], [330, 700]], c.l, 0.25);
      // mouldings run round it: two at the shoulder, two over the lip; the letters of a psalm between
      for (const [y, x0, x1, b] of [[424, 330, 600, 20], [436, 330, 600, 20], [486, 326, 600, 21], [498, 324, 600, 21], [620, 290, 606, 26], [634, 282, 610, 27]]) { const l = [x0, lerp([x0], [x1], 0.25)[0], (x0 + x1) / 2, lerp([x0], [x1], 0.75)[0], x1].map((x, i) => [x, y + b * [0, 0.75, 1, 0.75, 0][i]]); f.line(l, 5.4, c.dd, { op: 0.85 }); f.line(l.map(q => add(q, [0, -2.6])), 2.4, c.h, { op: 0.6 }); }
      G.letters(f, 'VOX DOMINI', u => [596 - 262 * u, 460 + 20.5 * Math.sin(Math.PI * u), Math.max(0.3, Math.sin(Math.PI * (0.88 - 0.76 * u)))], 8, 11, q => { f.line(q.map(z => add(z, [-1, 1.6])), 4, c.dd, { straight: true, op: 0.9 }); f.line(q, 2.4, q[0][0] > 480 ? c.h : c.l, { straight: true }); });
      // cracked when the storm came in at the key: the crack runs from the shank to the lip and is bright inside; the metal starred round it
      G.burn(f, [[370, 470], [382, 520], [372, 560], [392, 606], [384, 650], [396, 716]], 6); G.fern(f, [376, 470], 0.2, 44, 3, { metal: true, depth: 4 }); G.fern(f, [374, 556], 2.7, 34, 3, { metal: true, depth: 3 }); G.fern(f, [390, 610], 0.4, 36, 3, { metal: true, depth: 3 });
      for (const [x, y, l] of [[420, 640, 40], [470, 646, 60], [330, 650, 34]]) f.stroke([[x, y], [x + 2, y + l * 0.5], [x, y + l]], 7, '#4f7a66', { op: 0.55, taper: 'start' }); } });   // verdigris under the moulding
    f.line([...bk], 4.4, INK); f.line(fr, 2.4, INK); // the lip has thickness: a rolled edge standing out, dark under it
    const lp0 = [bk[7], ...lip, fr[0]]; f.line(lp0, 20, INK); f.line(lp0, 15.5, BR.c); f.line(lp0.map(q => add(q, [0, -4])), 3, BR.h, { op: 0.8 }); f.line(lp0.map(q => add(q, [0, 5])), 4.4, BR.dd, { op: 0.75 }); f.line(lp0.slice(0, 3), 15, BR.dd, { op: 0.45 });
    // scars of use: a flat where it was dropped, the tally of its winders
    f.flat([[536, 654], [566, 646], [580, 668], [550, 684], [534, 674]].map(q => [...q, 1]), BR.d, { op: 0.8 }); f.line([[536, 654], [566, 646], [580, 668]], 1.8, BR.h, { straight: true }); for (let i = 0; i < 5; i++) f.line(i < 4 ? [[424 + i * 9, 560], [426 + i * 9, 584]] : [[418, 578], [458, 562]], 2.2, BR.dd, { straight: true }); for (let i = 0; i < 4; i++) f.line([[426 + i * 9, 561], [428 + i * 9, 583]], 1, BR.h, { straight: true, op: 0.7 });
    // the door in its front: the frame, the works, the leaf hanging open past the breast
    const dr = [[478, 610], [474, 540], [482, 498], [512, 480], [546, 484], [566, 506], [570, 556], [568, 600], [524, 616]]; f.flat(dr.map(q => add(q, mul(norm(sub(q, [522, 548])), 7))), BR.dd, { stroke: INK, sw: 2.2 }); f.flat(dr, '#120b08', { stroke: INK, sw: 2.6 });
    clip(f, dr, () => { FL([[480, 620], [500, 560], [560, 540], [580, 620]], HOT.bed, 0.9); cog([496, 586], 26, 11, P.brass, 0.2); cog([548, 594], 19, 9, P.brass, 0.5); cog([486, 526], 17, 9, SO, 0);
      const cx = 532; G.bar(f, [[cx, 484], [cx, 616]], 9, IR, { straight: true }); for (let i = 0; i < 9; i++) { const y = 498 + i * 9.6; f.line([[cx - 19, y + 3], [cx, y + 6], [cx + 19, y - 1]], 8.4, INK); f.line([[cx - 18, y + 3], [cx, y + 6], [cx + 18, y - 1]], 5.6, i > 2 && i < 7 ? HOT.mid : CU.c); f.line([[cx, y + 4.5], [cx + 17, y - 2]], 1.8, i > 2 && i < 7 ? HOT.white : CU.h); } G.aura(f, [cx, 542], 48, 0.5, HOT.hot); });
    for (const q of [[[474, 610], [482, 600], [484, 540], [490, 504]], [[566, 510], [562, 556], [560, 602]]]) f.stroke(q, 3, HOT.mid, { op: 0.8 });
    f.line([...dr, dr[0], dr[1]], 2.6, INK); rv([[470, 590], [468, 530], [488, 482], [536, 470]], 2.3);
    { const L = [[572, 502], [604, 494], [634, 512], [640, 562], [636, 604], [606, 622], [574, 604]]; B(L, { col: SO, facet: 12, rim: 3.4, after: c => { FL([[560, 480], [596, 490], [596, 630], [560, 630]], c.d, 0.8); G.heatOn(f, [[574, 520], [588, 520], [590, 592], [576, 592]], 0.7); } }); rv([[588, 512], [626, 528], [628, 592], [590, 604]], 2.3); B([[564, 520, 1], [584, 518, 1], [584, 536, 1], [564, 538, 1]], { col: IR, rim: 0, facets: 0 }); f.line([[570, 594], [580, 602]], 6, INK); }   // the lower hinge is gone
    // the inspector's tag on its wire, long out of date
    f.line([[470, 482], [462, 508], [464, 526]], 1.8, INK); f.part([[450, 524], [476, 528], [474, 566], [448, 562]].map(q => [...q, 1]), { fill: '#c8b48c', shadow: '#77623f', light: '#ecdcb4', shade: 0.4, maxShade: 6, inkW: 1.5, inkHeavy: 2.4, hatch: false }); for (const y of [538, 545, 552]) f.line([[454, y], [470, y + 1.4]], 1.3, '#4a3a26', { dash: '5 2 3 2' }); f.flat(ell([464, 560], 4.6, 4.2, 0, 8), '#6c2a1c', { stroke: INK, sw: 1 }); }
  // the crown of the bell: the loops it was once meant to hang by, one sheared off
  f.bone('torso'); for (const [x, s] of [[430, 1], [470, 0.8]]) { const l = [[x - 16, 352], [x - 14, 322], [x, 310], [x + 14, 322], [x + 15, 350]].map(q => [x + (q[0] - x) * s, 350 + (q[1] - 350) * s]); const m = x === 470 ? l.slice(0, 3) : l; f.line(m, 14, INK); f.line(m, 9.6, SO.c); f.line(m.map(q => add(q, [2, -1.6])), 2, SO.h, { op: 0.8 }); if (x === 470) f.flat(ell(l[2], 6, 5, 0.4, 7).map(q => [...q, 1]), SO.l, { stroke: INK, sw: 1.6 }); }

  // ================= the head: a small dome sunk between the shoulders; a brow, a row of listening slots, a grate to speak through
  f.bone('head');
  { const hF = frame([582, 322], 0.12, 124); G.bar(f, [[540, 384], [566, 350]], 54, IR); for (const t of [0.2, 0.5, 0.8]) f.line([lp([540, 384], [566, 350], t, 30), lp([540, 384], [566, 350], t, -30)], 3, IR.h, { op: 0.5 });
    const o = [[-0.46, 0.34], [-0.5, 0.02], [-0.42, -0.26], [-0.2, -0.46], [0.08, -0.5], [0.32, -0.38], [0.46, -0.14], [0.49, 0.14], [0.45, 0.4], [0.2, 0.48], [-0.16, 0.46]]; B(hF(o), { facet: 12, rim: 3.4, after: c => { FL(hF([[-0.6, -0.5], [-0.2, -0.42], [-0.2, 0.0], [-0.1, 0.5], [-0.6, 0.5]]), c.d, 0.78); FL(hF([[-0.6, -0.4], [-0.36, -0.24], [-0.36, 0.5], [-0.6, 0.5]]), c.dd, 0.55); FL(hF([[0.0, -0.44], [0.2, -0.38], [0.32, -0.22], [0.12, -0.2], [0.0, -0.28]]), c.l, 0.65); FL(hF([[0.08, -0.4], [0.2, -0.34], [0.22, -0.26], [0.1, -0.28]]), c.h, 0.5); f.line(hF([[0.1, -0.5], [0.2, -0.2], [0.21, 0.48]]), 2.2, INK, { op: 0.7 }); f.line(hF([[0.125, -0.48], [0.225, -0.2], [0.235, 0.46]]), 1.5, c.h, { op: 0.6 }); } });
    // the comb of rivets over the crown
    B(hF([[-0.44, -0.3], [-0.24, -0.52], [0.08, -0.58], [0.34, -0.45], [0.31, -0.36], [0.07, -0.47], [-0.2, -0.42], [-0.37, -0.23]]), { rim: 2, facets: 0 }); rv(al(hF([[-0.34, -0.36], [-0.18, -0.49], [0.08, -0.53], [0.28, -0.42]]), 7), 2.1);
    // under the brow, dark, and the slots in it
    f.flat(hF([[-0.1, -0.12], [0.2, -0.13], [0.48, -0.15], [0.49, 0.06], [0.2, 0.1], [-0.1, 0.08]]), '#0f0a08'); for (let i = 0; i < 6; i++) { const x = -0.03 + i * 0.09; f.line(hF([[x, -0.05], [x + 0.006, 0.045]]), 5.6, INK, { straight: true }); f.line(hF([[x, -0.045], [x + 0.006, 0.04]]), 3, i % 2 ? HOT.mid : HOT.hot, { straight: true }); }
    B(hF([[-0.2, -0.17], [0.0, -0.23], [0.22, -0.25], [0.5, -0.26], [0.57, -0.13], [0.24, -0.1], [0.0, -0.08], [-0.2, -0.04]]), { rim: 2.4, facet: 10 });
    // the grate of the mouth: four bars, soot, a breath of heat
    f.flat(hF([[0.0, 0.18], [0.22, 0.19], [0.45, 0.16], [0.43, 0.38], [0.22, 0.42], [0.02, 0.4]]), HOT.bed, { stroke: INK, sw: 2 }); f.flat(hF([[0.06, 0.28], [0.22, 0.26], [0.4, 0.25], [0.38, 0.36], [0.22, 0.39], [0.06, 0.37]]), HOT.mid); for (const y of [0.225, 0.29, 0.355]) G.bar(f, hF([[-0.02, y], [0.22, y + 0.012], [0.46, y - 0.02]]), 4.4, IR); rv(hF([[-0.03, 0.17], [-0.03, 0.42], [0.46, 0.13]]), 2.2); f.stroke(hF([[0.44, 0.16], [0.5, 0.04], [0.46, -0.1]]), 6, '#0f0a08', { op: 0.5 });
    // the ear-bolt
    f.flat(ell(hF([[-0.2, 0.12]])[0], 15, 15, 0, 6).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 2.4 }); f.flat(ell(hF([[-0.185, 0.1]])[0], 9.4, 8.8, 0, 6).map(q => [...q, 1]), IR.l); f.line(hF([[-0.25, 0.14], [-0.14, 0.09]]), 2.6, INK, { straight: true }); }

  // ================= near arm: cog of the shoulder, two bands, the elbow pin; the cylinder, the rod run out, the fist
  f.bone('piston_n'); G.bar(f, [EN, WN], 34, ST, { straight: true }); for (const t of [0.72, 0.8]) f.line([lp(EN, WN, t, 17), lp(EN, WN, t, -17)], 2, ST.d, { straight: true });
  f.bone('upperarm_n'); G.bar(f, [SN, EN], 40, IR, { straight: true }); G.lames(f, lerp(SN, EN, 0.24), lerp(SN, EN, 0.9), [94, 80], 2, { s: S, facet: 13, riv: 2.7, lap: 0.18, hot: i => (i === 0 ? 0.8 : 0) });
  f.bone('forearm_n');
  { G.lames(f, lerp(EN, WN, 0.02), lerp(EN, WN, 0.6), [92, 96], 2, { s: S, facet: 13, riv: 2.8, lap: 0.1, bow: 0.12 }); const l = [lp(EN, WN, 0.6, 50), lp(EN, WN, 0.64, 26), lp(EN, WN, 0.65, 0), lp(EN, WN, 0.64, -26), lp(EN, WN, 0.6, -50)]; f.line(l, 17, INK); f.line(l, 12.4, BR.c); f.line(l.map(q => add(q, [3.4, -1])), 2.4, BR.h, { op: 0.8 }); f.line(l.map(q => add(q, [-3.4, 1])), 3.4, BR.dd, { op: 0.6 });
    // an oil pipe down its underside, wired on
    const p = [lp(EN, WN, -0.02, 30), lp(EN, WN, 0.14, 54), lp(EN, WN, 0.4, 56), lp(EN, WN, 0.58, 46)]; G.bar(f, p, 7.4, CU); for (const t of [0.24, 0.46]) f.line([lp(EN, WN, t, 48), lp(EN, WN, t + 0.01, 62)], 3.4, INK, { straight: true }); G.fern(f, lp(EN, WN, 0.56, -20), 3.0, 30, 2.6, { metal: true, depth: 4 });
    cog(EN, 40, 14, BR, 0.12);
    // what he bends on: a fork of the forearm laid over the wheel, its two cheeks bolted, and the axle's square end standing proud of them with its cotter through it
    const u = norm(sub(WN, EN)), n = [-u[1], u[0]], g = (x, y) => add(EN, add(mul(u, x), mul(n, y))), fk = [g(-19, -12), g(-22, 0), g(-19, 12), g(-4, 20), g(22, 17), g(64, 24), g(68, 0), g(64, -24), g(22, -17), g(-4, -20)]; f.part(fk, { fill: IR.c, light: IR.l, shadow: IR.dd || IR.d, shade: 0.38, maxShade: 9, inkW: 1.8, inkHeavy: 3.4, hatch: false }); f.line([g(-10, -11), g(20, -10), g(58, -15)], 2, IR.l, { op: 0.8 }); rv([g(54, -12), g(54, 12)], 3, IR);
    f.flat(ell(EN, 14, 14, 0, 14), '#17120f', { stroke: INK, sw: 2 }); f.flat(ell(add(EN, [0, -1]), 9.6, 9.6, 0, 4).map(q => [...q, 1]), IR.l, { stroke: INK, sw: 2 }); f.line([g(-3, -13), g(3, 13)], 3.4, INK, { straight: true }); f.line([g(-3, -13), g(3, 13)], 1.6, BR.h, { straight: true }); f.stroke([g(-6, 20), g(-10, 34), g(-7, 46)], 5, '#1a1210', { op: 0.6, taper: 'end' }); }
  f.bone('torso');
  { const c0 = add(SN, [-6, 2]); B([[-66, 8], [-62, -34], [-30, -66], [14, -72], [52, -50], [66, -10], [60, 30], [30, 58], [-14, 62], [-50, 44]].map(q => add(c0, q)), { facet: 13, rim: 4, after: c => { FL([[-80, -30], [-24, -34], [-14, 20], [0, 70], [-80, 70]].map(q => add(c0, q)), c.d, 0.75); FL([[-80, 0], [-44, 4], [-30, 70], [-80, 70]].map(q => add(c0, q)), c.dd, 0.5); FL([[0, -60], [34, -48], [50, -14], [20, -12], [0, -32]].map(q => add(c0, q)), c.l, 0.6); FL([[14, -52], [32, -42], [36, -26], [18, -28]].map(q => add(c0, q)), c.h, 0.42); G.fern(f, add(c0, [-50, 10]), -0.3, 34, 2.8, { metal: true, depth: 4 }); } }); rv(Array.from({ length: 9 }, (_, i) => add(c0, rot([52, 0], i * Math.PI * 2 / 9 + 0.2))), 2.6); f.flat(ell(add(c0, [2, -4]), 17, 17, 0, 6).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 2.6 }); f.flat(ell(add(c0, [5, -8]), 10.6, 10, 0, 6).map(q => [...q, 1]), IR.l); f.line([add(c0, [-7, 0]), add(c0, [10, -8])], 3, INK, { straight: true }); }
  f.bone('hand_n');
  { const F = frame([742, 404], -Math.PI / 2, 98); G.plateFist(f, F, { s: S, thumb: -1 }); }
  f.bone('arcs'); G.sparks(f, [532, 540], 0.2, 2.6, 10, 26, 74, 1.1); f.bone('hand_n'); G.sparks(f, [806, 404], 0, 1.8, 8, 14, 52, 1.1);
  return f;
}
module.exports = { bronzeAutomaton, heroes: [{ key: 'bronze_automaton', name: 'Bronze Automaton', tier: 'large', w: 900, h: 1100, flip: true, build: bronzeAutomaton }] };
