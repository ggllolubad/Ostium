// World XIII, the Pyre-Bearer (key faggot_bearer), redrawn (2026-12-23). "Every pyre needs wood. He has carried enough for nine hundred years of them."
// A giant of a lay brother, bent till his back is a shelf, and on it a tower: brushwood bundled and laid across, end on to us, four courses of it, and
// over those the long bundles laid fore and aft, already burning, so that the fire goes in front of him over his own head. The load sits on a pack frame of ash
// poles; the frame sits on his loins and on a pad at the shoulders, and where it sits he is charcoal. A knot in the cord for every pyre; it drags.
// Sides: faces right, his right side to us. Weight on the bent near leg, the far one pushing. Both fists on the shoulder straps before his chest.
// Behind to front: cord, far arm, far leg, load, frame, trunk, near leg, habit, belt and tools, head, straps, near arm and fists.
// Bones, parents as before (load_top: the two upper long bundles and their fire).
'use strict';
const K = require('./kit_pyreB');
const { B, Y, Q, T, VH, G, W3, F2, F3, E, INK, pal, clip, split, side, rnd, form, fo } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 1220;
const WB = pal('#443a3a', { d: '#282124', dd: '#120f12', l: '#7c6b64' }), CUT = ['#8d7763', '#7c6856', '#9b8570', '#6d5b4d'];
// one stick on its side: crooked, barked, a twig cut off short here and there; its sawn end toward us at b if o.end
function stick(f, a, b, w, o = {}) { const d = sub(b, a), l = E.len(d), n = [-d[1] / l, d[0] / l], m = add(lerp(a, b, 0.45), mul(n, rnd(f, -0.018, 0.018) * l)); K.rod(f, [a, m, b], [w * 0.46, w * 0.5, w * 0.52], o.p || WB, { n: 14, inkW: 1.4, inkHeavy: 2.8, cast: false }); for (let i = 0; i < 2; i++) if (f.r() < 0.45) { const p = lerp(a, b, rnd(f, 0.15, 0.85)), s = f.r() < 0.5 ? 1 : -1, e = add(p, add(mul(n, s * w * rnd(f, 0.6, 1.1)), mul(d, w * 0.5 / l))); f.line([p, e], w * 0.34 + 2, INK); f.line([p, e], w * 0.34, WB.c); f.flat(ell(e, w * 0.17, w * 0.14, 0, 6), CUT[0]); } if (o.end) sawn(f, b, w * 0.56, w * 0.36, Math.atan2(n[1], n[0]), o.burnt); }
// a sawn end: bark, pale wood split from the heart outward; burnt ones are coal with a live check in them
function sawn(f, c, rx, ry, a, burnt) {
  const q = B.wob(f, ell(c, rx, ry, a, 11), rx * 0.1), k = burnt ? '#2f282c' : CUT[Math.floor(f.r() * 4)], ho = [rnd(f, -0.22, 0.22), rnd(f, -0.22, 0.22)], at = (t, d) => add(c, rot([(ho[0] * (1 - d) + Math.cos(t) * d) * rx, (ho[1] * (1 - d) + Math.sin(t) * d) * ry], a)), h = at(0, 0), w = Math.max(1, rx * 0.075);
  f.flat(q, burnt ? '#171217' : WB.c, { stroke: INK, sw: Math.max(1.3, rx * 0.12) }); f.flat(Array.from({ length: 11 }, (_, i) => at(i / 11 * 6.283, 0.8 + rnd(f, -0.03, 0.04))), k);
  const t0 = f.r() * 6.28; f.flat([h, at(t0, 0.82), at(t0 + 0.5, 0.84), at(t0 + 1.1, 0.82), at(t0 + 1.6, 0.82)], burnt ? '#453c42' : mix(k, '#e8d2b0', 0.22), { op: 0.7 });
  for (const [d, l] of [[0.62, 1.5], [0.4, 1.9]]) { const t = f.r() * 6.28; f.line([0, 0.25, 0.5, 0.75, 1].map(u => at(t + u * l, d)), w, burnt ? '#120e12' : mix(k, '#2a1c18', 0.6), { op: 0.75 }); }
  const n = 1 + Math.floor(f.r() * 3), t1 = f.r() * 6.28; for (let i = 0; i < n; i++) { const t = t1 + i * rnd(f, 0.9, 2.4), z = [h, at(t + 0.16, 0.4), at(t, 0.86)]; f.stroke(z, w * 2.2, burnt && i === 0 ? VH.mid : '#171013', { op: 0.95, taper: 'start' }); }
  f.line(Array.from({ length: 5 }, (_, i) => at(-1.5 + i * 0.35, 0.92)), w * 1.2, burnt ? '#5a5058' : WB.l, { op: 0.8 }); }
// a bundle end on: c its middle, r; the far ends stand off up and behind (dp), the withy that binds it shows between
function endOn(f, c, r, o = {}) { const dp = o.dp || [-13, -15], sq = o.sq || 1, S = ell([0, 0], r, r * sq, 0, 26).map(p => mul(p, rnd(f, 0.93, 1.06))), at = (k, d) => S.map(p => add(add(c, mul(p, k)), mul(dp, d)));
  f.flat([...at(1.0, 1)], WB.d, { stroke: INK, sw: 2.2 }); for (let i = 0; i < 26; i++) { const p = S[i]; f.line([add(c, mul(p, 0.98)), add(add(c, mul(p, 0.98)), dp)], 2, i % 3 ? WB.dd : WB.l, { op: 0.75 }); } { const h = at(1.05, 0.5); f.line([...h, h[0]], 8, INK); f.line([...h, h[0]], 5, '#7d6a48'); f.line([...h, h[0]].map(q => add(q, [1, -1.2])), 1.6, '#c0a672', { op: 0.8, dash: '6 4' }); }
  f.flat(at(1.0, 0), '#120e11', { stroke: INK, sw: 2.4 }); const P = []; for (let k = 0; k < 900 && P.length < 34; k++) { const a = f.r() * 6.283, d = Math.sqrt(f.r()), s = (k < 60 ? rnd(f, 0.2, 0.31) : k < 300 ? rnd(f, 0.13, 0.21) : rnd(f, 0.08, 0.12)) * r, p = [Math.cos(a) * d * (r - s * 0.8), Math.sin(a) * d * (r - s * 0.8) * sq]; if (P.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < (q[2] + s) * 0.93)) continue; P.push([...p, s]); }
  P.sort((a, b) => a[1] - b[1]).forEach(([x, y, s], i) => { const p = add(c, [x + rnd(f, -1, 1), y]); f.line([p, add(p, mul(dp, 0.35))], s * 1.7, '#0d0a0c', { op: 0.7 }); sawn(f, p, s * rnd(f, 0.98, 1.15), s * rnd(f, 0.86, 1), rnd(f, 0, 3), f.r() < (o.burnt ?? 0.22)); }); }
// a bundle on its side from a to b (b the end nearer us), r half its thickness
function longOn(f, a, b, r, n, o = {}) { const u = norm(sub(b, a)), v = [-u[1], u[0]], L = E.len(sub(b, a)), row = []; for (let i = 0; i < n; i++) row.push([(i + 0.5) / n * 2 - 1, rnd(f, -0.05, 0.05), rnd(f, -0.05, 0.05), rnd(f, 0.8, 1.2)]); { const A = add(a, mul(u, 26)), Bb = add(b, mul(u, -22)); f.flat([add(A, mul(v, -r * 0.8)), add(Bb, mul(v, -r * 0.8)), add(Bb, mul(v, r * 0.8)), add(A, mul(v, r * 0.8))].map(q => [...q, 1]), '#110d10'); }
  row.sort((p, q) => Math.abs(q[0]) - Math.abs(p[0])); for (const [t, da_, db, k] of row) { const w = r * 2 / n * 1.7 * k, e0 = rnd(f, -26, 14), e1 = rnd(f, -14, 24), y = t * (r - w * 0.3), P0 = add(add(a, mul(u, e0)), mul(v, y * 1.12 + da_ * r)), P1 = add(add(b, mul(u, e1)), mul(v, y * 1.12 + db * r)); stick(f, P0, P1, w, { end: true, burnt: f.r() < (o.burnt ?? 0.4) }); }
  for (const t of o.tie || [0.2, 0.74]) for (const s of [0, 1]) { const c = add(lerp(a, b, t), mul(u, s * 8)), l = [-1.16, -0.6, 0, 0.6, 1.16].map(k => add(add(c, mul(v, k * r)), mul(u, (1 - k * k) * 6))); f.stroke(l.map(q => add(q, mul(u, 5))), 8, '#0b080a', { op: 0.6 }); F2.rope(f, l, 7.5, '#8b7650', { cast: false }); } void L; }

function pyreBearer() {
  const f = K.fig(1327, GY, 1.15), FL = K.FLof(f), sk = pal('#a08f88', { d: '#5b4c54', dd: '#2a222c', l: '#d2c3b6' }), skF = pal('#75686a', { d: '#443a43', dd: '#221c27', l: '#9b8d8a' });
  const sack = pal('#867b66', { d: '#4b443e', dd: '#242022', l: '#bcb092' }), sackF = pal('#5a5247', { d: '#35302d', dd: '#19171a', l: '#81765f' });
  const PV = [398, 786], TO = [420, 736], N = [606, 606], HC = [680, 572], H = 116, HA = -0.06;
  const SN = [552, 632], EN = [474, 776], WN = [592, 770], SF = [626, 634], EF = [604, 762], WF = [672, 700];
  const HN = [424, 806], KN = [566, 972], AN = [520, 1158], HF = [370, 794], KF = [322, 986], AF = [226, 1156];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  const S0 = [330, 812], sa = 0.33, SF_ = frame(S0, sa, 1), U = q => SF_(q.map(z => [-z[0], -z[1], z[2] || 0])), u1 = (x, y) => U([[x, y]])[0];
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('frame', [342, 800], 'torso').joint('load_top', u1(60, 470), 'frame').joint('skirt', [420, 740], 'pelvis').joint('cord_1', [352, 776], 'pelvis').joint('cord_2', [176, 1204], 'cord_1');

  f.bone('root'); Y.floor(f, [390, GY - 4], 300, 15, { drifts: 5, bits: 16 });

  // ================= the tally cord, dragging
  { const knots = (l, n, t0) => G.alongLine(F2.spline ? F2.spline(l, 8) : l, n, t0, 0.97).forEach((p, i) => { const r = 6 + (i * 7 % 3); f.flat(B.wob(f, ell(p, r, r * 0.86, i, 8), 1.6), '#8f7c5a', { stroke: INK, sw: 1.8 }); f.line([add(p, [-r * 0.7, r * 0.2]), add(p, [0, -r * 0.3]), add(p, [r * 0.7, r * 0.2])], 1.6, '#3a2f26'); });
    f.bone('cord_2'); { const l = [[180, 1196], [160, 1210], [124, 1208], [88, 1214], [52, 1208], [20, 1213]]; F2.rope(f, l, 6.4, '#8f7c5a', { fray: true }); knots(l, 7, 0.1); }
    f.bone('cord_1'); { const l = [[356, 772], [326, 860], [284, 980], [240, 1100], [178, 1200]]; F2.rope(f, l, 6.4, '#8f7c5a'); knots(l, 11, 0.06); } }

  // ================= far arm; far leg, driving
  F3.sleeve(f, SF, EF, lerp(EF, WF, 0.3), [92, 86, 74, 66, 62], sackF, ['upperarm_f', 'forearm_f'], { full: 0.6 }); f.bone('forearm_f'); B.flesh(f, W3.rib([lerp(EF, WF, 0.2), lerp(EF, WF, 0.7), lerp(EF, WF, 1.15)], [27, 25, 19], 7), skF, () => {});
  const clog = pal('#5b463a', { d: '#352824', dd: '#181212', l: '#8f7360' }), clogF = pal('#40312a', { d: '#271e1b', dd: '#120e0e', l: '#66503f' });
  const leg = (H_, K_, A, sfx, near) => { const c = near ? sk : skF, w = near ? pal('#7d7460', { d: '#474036', dd: '#231f20', l: '#b0a68a' }) : pal('#554d42', { d: '#322d29', dd: '#19161a', l: '#7a7060' });
    f.bone('foot' + sfx); G.clog(f, [A[0] + 14, A[1]], 148, GY - 4, near ? clog : clogF); { const p = A[0] - 26; form(f, [[p - 6, GY - 66], [p + 60, GY - 70], [p + 74, GY - 44], [p + 40, GY - 34], [p - 4, GY - 36]], B.CL(f, w, { inkHeavy: 3.4 })); }
    F3.limb2(f, H_, K_, lerp(K_, A, 0.96), near ? [156, 128, 86, 94, 56] : [142, 116, 78, 84, 50], c, ['thigh' + sfx, 'shin' + sfx], { leg: true, out: [1, 0.05] });
    f.bone('shin' + sfx); const a = lerp(K_, A, 0.2), b = lerp(K_, A, 1.0); G.windings(f, a, b, near ? 104 : 94, near ? 66 : 60, 7, w, {}); for (const [t0, t1] of [[0.26, 0.5], [0.52, 0.74], [0.74, 0.94]]) { const W = near ? 52 : 47, k = 1 - t0 * 0.34; F2.rope(f, [lp(K_, A, t0, W * k), lp(K_, A, (t0 + t1) / 2, 0), lp(K_, A, t1, -W * k * 0.92)], 5, '#8b7650'); } };
  leg(HF, KF, AF, '_f', false);

  // ================= the load
  f.bone('frame');
  { const ash = pal('#7d6a52', { d: '#463a30', dd: '#201a19', l: '#b8a07a' });
    for (const x of [10, 176]) K.rod(f, U([[x + 10, -20], [x + 12, 200], [x + 8, x > 50 ? 420 : 700]]), [8.5, 8, 7], pal('#574a3c', { d: '#332b25', dd: '#181415', l: '#80705a' }), { n: 30 });
    FL(U([[8, 4, 1], [180, 4, 1], [182, 430, 1], [10, 430, 1]]), '#0c090b');
    // four courses, each its own bundle; the lowest crushed flat by the rest
    for (const [x, y, r, sq] of [[58, 398, 47, 0.96], [142, 404, 44, 1], [52, 312, 46, 0.98], [138, 318, 48, 0.96], [60, 222, 50, 0.92], [150, 228, 45, 0.98], [50, 134, 47, 0.9], [138, 138, 51, 0.88], [62, 46, 52, 0.84], [156, 48, 47, 0.86]].reverse()) endOn(f, u1(x, y), r, { sq, burnt: 0.12 + y / 900 });
    Y.creep(f, U([[196, 420], [190, 360], [196, 300]]), 30, 6, { lean: -4 }); K.crack(f, u1(120, 260), -1.4, 60, 2.4); K.crack(f, u1(70, 180), -1.0, 50, 2);
    // the shelf, the near rails, the lacing
    for (const [y, x0, x1] of [[-8, -14, 214], [452, -10, 200]]) K.rod(f, U([[x1, y], [90, y - 4], [x0, y]]), [8, 9, 9], ash, { n: 20 });
    for (const x of [2, 188]) K.rod(f, U([[x, -40], [x + 3, 200], [x - 2, 470]].map(q => q)), [10, 9.4, 8.6], ash, { n: 34 });
    for (const [x, y] of [[2, -8], [188, -8], [2, 452], [188, 452]]) for (const s of [1, -1]) F2.rope(f, U([[x - 15, y - 13 * s], [x, y], [x + 15, y + 13 * s]]), 6.4, '#9c875e');
    F2.rope(f, U([[2, 440], [96, 370], [188, 296], [92, 210], [2, 128], [96, 60], [188, 0]]), 7.6, '#9c875e'); F2.rope(f, U([[188, 440], [96, 330], [2, 262]]), 7, '#8b7650');
    // the shoulder straps leave the near rail at breast height and go forward over his shoulders, under the pad
    for (const [a, b] of [[250, [560, 556]], [296, [590, 548]]]) { const o = u1(-4, a); B.band(f, [add(o, [-10, 8]), add(o, [26, -8]), lerp(o, b, 0.6), b], a > 260 ? 15 : 21, T.hide, { cast: true }); F2.rope(f, U([[-12, a - 10], [6, a], [-12, a + 12]]), 6.4, '#9c875e'); }
    longOn(f, u1(206, 484), u1(-126, 494), 40, 7, { burnt: 0.3 }); }
  f.bone('load_top');
  longOn(f, u1(236, 556), u1(-96, 580), 41, 7, { burnt: 0.6, tie: [0.26, 0.7] });
  Y.fire(f, U([[214, 622], [120, 640], [20, 650], [-70, 654]]), 220, { n: 13, w: 21, lean: -34, licks: 7, ash: 16, glow: 0, s: 1.35 });
  Y.fire(f, U([[180, 650], [96, 654], [10, 664], [-100, 662]]), 92, { n: 12, w: 13, lean: -14, licks: 3, ash: 0, glow: 0, s: 1.1 });
  longOn(f, u1(204, 634), u1(-128, 646), 38, 6, { burnt: 0.95, tie: [0.18, 0.66] });
  Y.creep(f, U([[-128, 640], [-134, 610], [-104, 590]]), 34, 6, {});

  // ================= the trunk: sackcloth to the ribs, and above that what the load has made of him
  leg(HN, KN, AN, '_n', true);
  f.bone('torso');
  // a bolster of sacking stuffed with straw, from the loins to the shoulder blades: the whole length of the frame lies against it
  { const b = [[340, 806], [336, 760], [350, 706], [372, 650], [398, 604], [430, 566], [470, 548], [510, 560], [470, 620], [430, 690], [400, 770], [396, 822], [360, 826]]; form(f, b, B.CL(f, sackF, { inkHeavy: 4.4, maxShade: 14 }), () => { for (const [l, w] of [[[[344, 770], [370, 766], [400, 780]], 11], [[[362, 690], [390, 690], [420, 704]], 12], [[[392, 624], [420, 628], [450, 646]], 12], [[[432, 580], [456, 586], [480, 604]], 10]]) fo(f, l, w, sackF); FL([[336, 800], [344, 740], [368, 670], [398, 612], [384, 700], [366, 800]], sack.d, 0.5); }); for (const [a, c] of [[[346, 742], [412, 752]], [[378, 660], [440, 676]], [[424, 590], [486, 604]]]) F2.rope(f, [a, lerp(a, c, 0.5), c], 7, '#8b7650'); }
  { const g = [[600, 584], [548, 566], [492, 572], [436, 606], [392, 660], [362, 724], [352, 788], [420, 822], [520, 816], [590, 776], [640, 724], [660, 676], [650, 626]];
    form(f, g, B.SK(f, sk, { inkHeavy: 5, maxShade: 18 }), () => { FL([[340, 800], [370, 690], [430, 600], [500, 566], [470, 640], [440, 720], [430, 830]], sk.dd, 0.5); FL([[500, 566], [540, 566], [520, 660], [480, 740], [470, 830], [430, 830], [440, 720], [470, 640]], sk.d, 0.6); for (const l of [[[470, 640], [500, 670], [540, 680]], [[450, 680], [484, 706], [530, 716]]]) f.stroke(l, 7, sk.dd, { op: 0.55 }); });
    const c = [[592, 578], [548, 560], [494, 566], [440, 600], [398, 652], [386, 690], [416, 704], [440, 676], [470, 690], [490, 660], [520, 668], [540, 640], [566, 646], [574, 616]]; K.char(f, c, [[[420, 650], [470, 610], [530, 596]], [[470, 660], [510, 636]]], { rag: 1, reach: 17, crust: { size: 17 } }); for (const [p, a, l] of [[[416, 700], 1.9, 60], [[470, 690], 1.2, 50], [[536, 650], 0.7, 44]]) K.crack(f, p, a, l, 2.6, 2);
    // the habit: torn down off the shoulder, held by one strap of itself, bunched on the belt
    const hb = B.hem(f, [[400, 690], [456, 716], [516, 718], [566, 690], [606, 640]], 15, [0.1, -1]), h2 = [...hb, [650, 640], [664, 690], [642, 736], [594, 784], [520, 826], [420, 830], [350, 798], [360, 740], [380, 706]];
    form(f, h2, B.CL(f, sack, { inkHeavy: 5, maxShade: 15 }), () => { FL([[340, 810], [360, 730], [390, 700], [420, 712], [404, 770], [410, 840]], sack.dd, 0.55); FL([[410, 840], [404, 770], [424, 712], [470, 724], [452, 780], [470, 840]], sack.d, 0.55); FL([[580, 700], [640, 670], [648, 700], [604, 756], [560, 770]], sack.l, 0.4); for (const [l, w] of [[[[430, 720], [416, 770], [430, 820]], 15], [[[500, 726], [476, 780], [484, 826]], 15], [[[640, 690], [596, 740], [540, 800]], 15], [[[600, 690], [560, 750], [516, 814]], 13]]) fo(f, l, w, sack); }); Y.creep(f, [[420, 700], [444, 710], [470, 714]], 24, 5, {}); }

  f.bone('shin_n'); { const c = lerp(KN, AN, 0.36); K.hole(f, add(c, [-4, 0]), 19, 18, 0.2); K.crack(f, add(c, [6, 26]), 1.7, 44, 2.2); K.crack(f, add(c, [-20, -16]), -2.2, 30, 1.8, 0); }

  // ================= the habit's skirts, kilted into the belt
  f.bone('skirt');
  { const hm = B.hem(f, [[628, 924], [560, 950], [470, 948], [384, 956], [306, 946]], 24, [-0.05, 1]), g = [[596, 770], [520, 806], [430, 812], [350, 784], [326, 850], ...hm.slice().reverse(), [640, 880], [626, 820]];
    form(f, g, B.CL(f, sack, { inkHeavy: 5, maxShade: 17 }), () => { FL([[290, 980], [320, 840], [350, 780], [388, 796], [372, 870], [364, 980]], sack.dd, 0.6); FL([[364, 980], [372, 870], [396, 800], [440, 812], [428, 880], [424, 980]], sack.d, 0.6); FL([[540, 820], [600, 820], [630, 880], [616, 910], [560, 890]], sack.l, 0.4); FL([[446, 820], [476, 826], [470, 900], [454, 940], [440, 900]], sack.l, 0.25);
      for (const [l, w] of [[[[376, 804], [356, 880], [340, 950]], 20], [[[412, 816], [402, 890], [398, 954]], 20], [[[452, 818], [450, 890], [444, 950]], 19], [[[500, 880], [506, 920], [502, 950]], 16], [[[580, 906], [580, 930], [572, 948]], 13]]) fo(f, l, w, sack, { open: 1 }); for (const [l, w] of [[[[480, 816], [540, 840], [610, 870]], 16], [[[520, 812], [570, 820], [620, 846]], 14], [[[460, 820], [520, 866], [590, 896]], 15]]) fo(f, l, w, sack); });
    K.scorch(f, g, hm, 32, { hot: 0.45, s: 1.4 }); B.patch(f, [366, 890], 0.1, 24, 26, T.woolF, '#b9ad92'); B.patch(f, [548, 896], -0.4, 20, 20, T.hide, '#c9bb98'); B.hole(f, 428, 920, 10, sack.l); B.hole(f, 318, 918, 9, sack.l); Y.creep(f, [[600, 942], [614, 934], [628, 924]], 26, 6, {}); Y.creep(f, [[312, 950], [334, 954], [356, 954]], 24, 6, {}); }
  f.bone('pelvis');
  B.band(f, [[322, 800], [346, 806], [420, 834], [512, 830], [588, 792]], 25, T.hide, { cast: true });   // the hip strap: the frame's foot is lashed down on his loins
  { const l = [[346, 780], [420, 812], [516, 808], [596, 768]]; f.stroke(l.map(q => add(q, [0, 14])), 15, '#0d0a0d', { op: 0.5 }); F2.rope(f, l, 13, '#93815c'); F2.rope(f, l.map(q => add(q, [0, 13])), 11.6, '#7d6c4e'); B.knot(f, [540, 806], 12, '#93815c', 2);
    // the willow he binds with: a coil on the belt. The hatchet, thrust through
    for (const [rx, ry, d] of [[30, 40, 0], [26, 35, 3], [31, 42, -3]]) { const e = ell([356 + d, 862], rx, ry, 0.12, 22), q = [...e, e[0]]; f.line(q, 7.4, INK); f.line(q, 4.4, d ? '#7d6a48' : '#98835a'); f.line(e.slice(12, 21), 1.5, '#d0b881', { op: 0.8 }); } for (const x of [346, 366]) F2.rope(f, [[x - 6, 804], [x, 816], [x + 8, 828]], 5, '#7d6a48');
    { const a = [416, 782], b = [390, 938], R = K.rod(f, [a, lerp(a, b, 0.5), b], [6.6, 6.2, 8], T.ash, { n: 16 }), I = T.iron; G.bronze(f, [[403, 758, 1], [434, 764, 1], [440, 784], [470, 802], [480, 826, 1], [456, 844], [436, 848, 1], [426, 814], [404, 798]], { col: I, facet: 12, rim: 2 }); f.stroke([[474, 808], [473, 826], [442, 844]], 4, I.h, { op: 0.85 }); G.rivets(f, [[419, 778]], 3.4, I); void R; const p = [[378, 813], [406, 818], [434, 817]]; F2.rope(f, p, 13, '#93815c'); } }

  // ================= the head: small, shoved forward, the crown singed to bristle
  f.bone('head');
  const { hf, h, v, k } = K.face(f, [612, 616], 74, HC, H, HA, { skin: '#a3938b', lid: 0.62, gaunt: 0.1, jowl: 0.8, age: 0.8, brow: 0.018, chin: 0.004, jaw: 0.03, nose: { l: 0.0, h: -0.008, b: 0.05, d: 0.006 }, mouth: 'slack', browCol: '#3a3234', browW: 0.7, browLift: 0.6, look: [0.6, 0.6], iris: '#6f6a62' });
  FL(hf([[-0.2, 0.1], [-0.02, 0.12], [0.1, 0.3], [0.06, 0.42], [-0.14, 0.3]]), '#2a2028', 0.26); FL(hf([[0.06, -0.5], [0.24, -0.42], [0.26, -0.3], [0.1, -0.34]]), '#2a2028', 0.24); Q.locks(f, hf, [[0.16, -0.36], [0.0, -0.3], [-0.12, -0.2], [-0.24, -0.18], [-0.38, -0.02]], [[0.24, -0.28], [0.04, -0.17], [-0.1, -0.04], [-0.28, 0.04], [-0.42, 0.16]], 34, '#463c3e', { k, w: 0.045, jit: 0.5 }); Q.crop(f, hf, '#4a4143', { k, n: 180, op: 0.18 }); Q.ear(f, hf, v, k); Q.stubble(f, hf, '#3a3234', { k, n: 190, op: 0.6 });
  for (let i = 0; i < 26; i++) FL(ell(h([rnd(f, -0.4, 0.28), rnd(f, -0.54, 0.4)]), rnd(f, 1, 3.4), rnd(f, 0.8, 2), 0, 6), i % 3 ? '#2a2228' : '#cfc6c2', 0.55); for (const [x, y] of [[0.24, -0.2], [0.18, -0.36], [0.1, 0.02]]) { const p = h([x, y]); f.flat([[p[0] - 2, p[1]], [p[0], p[1] - 4, 1], [p[0] + 2, p[1]], [p[0], p[1] + 3]], '#d8d2cc', { op: 0.8 }); } K.crack(f, h([-0.3, -0.42]), 1.0, 34, 2); K.crack(f, h([-0.24, 0.3]), 2.2, 40, 2.2);

  // ================= pad and shoulder strap: over the shoulder, down his breast, back under the arm to the frame
  f.bone('torso');
  // the other strap comes down from the far shoulder; that fist is out ahead of his chest, under the chin, the near one lower on its own strap (2026-12-23)
  { const L = pal(T.hide.d, { d: mix(T.hide.d, '#0e0a0e', 0.4), dd: '#120d10', l: T.hide.c }); B.band(f, [[640, 588], [666, 608], [678, 642], [668, 688], [636, 730], [596, 760]], 20, L, { cast: true }); }
  f.bone('torso'); { const L = T.hide;
    B.band(f, [[560, 580], [606, 574], [636, 602], [650, 640], [640, 700], [600, 760], [540, 790]], 24, L, { cast: true });
    form(f, [[476, 566], [520, 540], [576, 540], [616, 560], [634, 592], [622, 624], [586, 616], [548, 604], [508, 606], [478, 598]], B.LE(f, L, { inkHeavy: 4.6 }), () => { FL([[466, 620], [480, 560], [510, 548], [520, 590], [560, 600], [640, 622], [600, 640]], L.d, 0.75); FL([[540, 546], [590, 546], [616, 572], [580, 566]], L.l, 0.5); for (const l of [[[520, 544], [516, 574], [524, 604]], [[580, 542], [588, 574], [584, 614]]]) fo(f, l, 11, L); f.stitches([[482, 592], [512, 598], [552, 596], [590, 608], [620, 616]], '#c2a47a', 1.3); }); Y.hem(f, [[480, 596], [512, 604], [548, 602], [588, 614], [622, 622]], 11, { hot: 0.6, s: 1.4 }); K.ashOn(f, [[484, 562], [524, 540], [580, 542], [614, 560]], 7); }
  f.bone('hand_f'); { const C = [682, 662]; B.grasp(f, C, 1.5, WF, 56, skF, { ts: -1 }); }

  // ================= near arm: the sleeve burnt away to a cap, a forearm like a thigh
  K.foldArm(f, SN, EN, WN, [122, 86, 92, 56], sk, ['upperarm_n', 'forearm_n']);
  f.bone('upperarm_n'); { const c = [[508, 612], [540, 580], [584, 588], [604, 622], [586, 640], [596, 672], [572, 660], [560, 694], [540, 668], [518, 690], [508, 650]]; K.char(f, c, [[[530, 616], [560, 640], [560, 680]]], { rag: 1, reach: 17, crust: { size: 16 } }); K.crack(f, [560, 690], 1.9, 56, 2.6, 2); K.crack(f, [520, 684], 1.7, 40, 2); }
  f.bone('forearm_n'); K.crack(f, lerp(EN, WN, 0.3), -0.2, 60, 2.6, 1); for (let i = 0; i < 22; i++) FL(ell(lp(EN, WN, f.r(), rnd(f, -30, 26)), rnd(f, 1, 5), rnd(f, 1, 2.6), 0, 6), i % 3 ? '#3a2f35' : '#cfc5bf', 0.5);
  // straps of rag round the wrist
  { const R = W3.rib([lerp(EN, WN, 0.72), lerp(EN, WN, 0.94)], [33, 29], 5); K.cuff(f, R, sack, {}); f.line([R.on(0.5, 1), R.on(0.55, 0), R.on(0.45, -1)], 2, sack.dd); f.line([R.on(0.72, 1), R.on(0.8, 0), R.on(0.7, -1)], 1.6, sack.dd); }
  f.bone('hand_n'); { const C = [622, 736]; B.grasp(f, C, 2.0, WN, 66, sk, { ts: -1 }); K.crack(f, add(C, [-20, 10]), -0.4, 34, 2, 1); }
  return W3.tidy(f);
}
module.exports = { build: pyreBearer, heroes: [{ key: 'faggot_bearer', name: 'Pyre-Bearer', tier: 'large', w: 900, h: 1250, flip: true, build: pyreBearer }] };
