// The three things a Vessel can be given (data/run.json), in the far hand; the near one stays open. Base, Hearth, Mouth and Whole hold that hand alike.
// The hand is his own: tips rust red, middle joints slate blue, palm ochre, a ruled line of gold where two inks meet. Shapes as in tools/art/items3d/callings.py.
'use strict';
const K = require('./kit_held'), V = require('./kit_vessel');
const { E, INK, at, wire, clip, small, curve, tube, turned } = K, { add, sub, mul, lerp, rot, mix, ell } = E;
const WF = [450, 380], EF = [370, 438], skin = V.SKIN, GOLD = V.GOLD;
const RED = mix(skin, V.INK6[0], 0.58), BLUE = mix(mix(skin, V.INK6[1], 0.66), '#2a2a3a', 0.12), OCH = mix(skin, V.INK6[2], 0.36);
const fig = seed => K.figure(seed, ['hand', 'thing', 'front'], WF);
const look = (f, x = {}) => ({ shade: 0.42, inkW: 1.2, inkHeavy: 1.8, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.4, k: 0.85, ...x });
const gold = (f, l, w = 1.3) => { f.line(l, w + 1.1, '#3a2a14', { op: 0.6 }); f.line(l, w, GOLD); };
// a digit along J in its three inks: from the root to t1 the first, to t2 the second, then the third; its nail if it is seen
function digit(f, J, w0, w1, cols, ts, nail) {
  const t = tube(J, [w0, w1], 24), e = t.C[24], d = E.norm(sub(e, t.C[22]));
  const pg = [...t.L, add(e, add(mul(d, w1 * 0.34), mul([-d[1], d[0]], w1 * 0.36))), add(e, mul(d, w1 * 0.5)), add(e, add(mul(d, w1 * 0.34), mul([-d[1], d[0]], -w1 * 0.36))), ...t.R.slice().reverse()];
  f.part(pg, look(f, { fill: cols[2] }));
  const seg = (a, b, c) => f.flat([...t.L.slice(a, b + 1), ...t.R.slice(a, b + 1).reverse()], c, { k: 0.3 });
  const a = Math.round(ts[0] * 24), b = Math.round(ts[1] * 24);
  clip(f, pg, () => {
    seg(0, a, cols[0]); seg(a, b, cols[1]);
    f.line(t.C.map((c, i) => add(c, mul(K.nrm(t.C, i), t.W(i / 24) * (K.nrm(t.C, i)[1] > 0 ? 0.36 : -0.36)))), w0 * 0.34, '#2a1712', { op: 0.3 });   // the side away from the light
    f.line(t.C.map((c, i) => add(c, mul(K.nrm(t.C, i), t.W(i / 24) * (K.nrm(t.C, i)[1] > 0 ? -0.24 : 0.24)))), w0 * 0.2, '#ffe9cc', { op: 0.34 });
    for (const j of [a, b]) if (j > 0) { const n = K.nrm(t.C, j), dd = E.norm(sub(t.C[Math.min(24, j + 1)], t.C[j - 1])), h = t.W(j / 24) / 2; gold(f, [add(t.C[j], mul(n, h)), add(t.C[j], mul(dd, 1.6)), add(t.C[j], mul(n, -h))], 1.1); }
    if (nail) { const c = add(e, mul(d, -w1 * 0.12)); f.flat(ell(c, w1 * 0.34, w1 * 0.25, Math.atan2(d[1], d[0]), 10), mix(RED, '#f0dcc4', 0.55), { stroke: INK, sw: 0.7 }); }
  }, 0.85);
  f.raw(`<path d="${E.smooth(pg, true, 0.85)}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`);
}
// his left fist from the side of the palm: the palm behind what it holds, four fingers coming round it toward us, the thumb over them. O: what it holds, a: how far that leans
const grab = (O, a) => { const M = (x, y) => add(O, rot([x, y], a)); return {
  palm(f) {
    const n = [0.587, 0.81], w = q => add(WF, q), pg = [w([-6 - n[0] * 11, 4 - n[1] * 11]), M(-25, -5), M(-16, -17), M(-2, -21), M(13, -18), M(18, 0), M(15, 18), M(2, 23), M(-10, 23), w([-6 + n[0] * 13, 4 + n[1] * 13])];
    f.part(pg, look(f, { fill: OCH })); clip(f, pg, () => { f.line([M(-20, -6), M(-14, 4), M(-14, 18)], 1.2, INK, { op: 0.6 }); f.flat(ell(M(-20, 4), 8, 11, a, 10), '#ffe9cc', { op: 0.28 }); });
  },
  fingers(f, o = {}) {
    f.flat([M(-9, -18), M(15, -18), M(15, 20), M(-9, 20)], '#1a100c', { op: 0.5 });
    const T = o.tips || [-7, -9, -8, -4];
    for (const i of [3, 2, 1, 0]) { const y = -13.5 + i * 9.6, w = [10.4, 10.8, 10.2, 9][i]; digit(f, [M(12 - i * 0.6, y - 1.5), M(17 - i, y - 0.5), M(12, y + 0.6), M(3, y + 0.8), M(T[i], y + 1.4)], w, w * 0.84, [BLUE, BLUE, RED], [0, 0.6], true); }
    digit(f, o.thumb ? o.thumb.map(q => M(...q)) : [M(-24, 7), M(-21, -8), M(-11, -19), M(4, -22)], 14.5, 8.6, [OCH, BLUE, RED], [0.42, 0.72], false);
    f.flat(ell(M(-23, 7), 6.4, 7, a, 10), OCH);
  } }; };

// ------------------------------------------------------------------ TIN EWER: pewter, from a washstand; a dent, its lid open
function tinEwer() {
  const O = [474, 360], a = 0.015, k = 650, f = fig(8301), pw = '#8f9596', B = add(O, rot([0.089 * k, 0.108 * k], a)), Q = (x, y) => add(B, rot([x * k, -y * k], a)), hand = grab(O, 0.04);
  f.bone('hand'); hand.palm(f);
  f.bone('thing');
  // the spout, behind the belly
  const sp = tube([[.040, .056], [.074, .058], [.092, .086], [.094, .118], [.106, .146], [.124, .158]].map(q => Q(...q)), t => k * 2 * [.0170, .0150, .0118, .0098, .0086, .0100][Math.min(5, Math.round(t * 5))], 40);
  f.part(sp.pg, { fill: pw, shade: 0.42, k: 0.5, hatch: false, inkW: 1.5, inkHeavy: 2.8, cast: false });
  clip(f, sp.pg, () => { f.line(sp.C.map((c, i) => add(c, mul(K.nrm(sp.C, i), -sp.W(i / 40) * 0.24))), 3.4, '#d6dbdb', { op: 0.75 }); f.line(sp.C.map((c, i) => add(c, mul(K.nrm(sp.C, i), sp.W(i / 40) * 0.3))), 4, '#565b60', { op: 0.55 }); }, 0.5);
  f.part(ell(Q(.1255, .1590), 7.6, 3.6, a + 0.85, 12), { fill: '#24262a', shade: 0, ...small }); f.line(ell(Q(.1250, .1588), 7.6, 3.6, a + 0.85, 12).slice(5, 10), 1.6, '#dfe3e3', { op: 0.85 });
  // body: foot, belly, neck, lip
  const pr = [[0, .040], [.004, .042], [.010, .034], [.016, .024], [.022, .025], [.036, .044], [.058, .060], [.076, .0635], [.098, .056], [.116, .040], [.130, .031], [.146, .030], [.160, .036], [.165, .0385]];
  const pg = [...pr.map(([y, r]) => Q(-r, y)), ...pr.slice().reverse().map(([y, r]) => Q(r, y))];
  f.part(pg, { fill: pw, shade: 0.4, maxShade: 26, tex: 'mottle8301', texOp: 0.18, k: 0.6, hatch: false, inkW: 1.6, inkHeavy: 3.4, cast: false });
  clip(f, pg, () => {
    f.flat([Q(.018, .17), Q(.022, .13), Q(.034, .112), Q(.046, .09), Q(.050, .07), Q(.040, .045), Q(.02, .028), Q(.02, 0), Q(.07, 0), Q(.075, .17)], '#5b6066', { op: 0.45 });
    f.stroke([Q(-.022, .160), Q(-.018, .140), Q(-.026, .118), Q(-.040, .096), Q(-.045, .074), Q(-.038, .050)], 8, '#dde2e2', { op: 0.7 }); f.line([Q(-.026, .108), Q(-.035, .090), Q(-.038, .074)], 3, '#ffffff', { op: 0.85 });
    f.flat([Q(-.016, .060), Q(-.006, .070), Q(.008, .069), Q(.014, .058), Q(.008, .046), Q(-.006, .043), Q(-.015, .049)], '#b9bebf', { op: 0.85, k: 0.9 }); f.flat([Q(-.016, .060), Q(-.006, .070), Q(.008, .069), Q(.014, .058), Q(.006, .0625), Q(-.006, .0625)], '#454a50', { op: 0.75, k: 0.9 }); f.stroke([Q(-.011, .047), Q(0, .0435), Q(.010, .049)], 2, '#eef1f1', { op: 0.75 });   // the dent: dark under its upper lip, light in its lower one
    for (const [y, r] of [[.0755, .064], [.131, .032], [.0205, .026]]) { f.line([Q(-r, y), Q(0, y - .0055 * r / .06), Q(r, y)], 2.6, INK, { op: 0.75 }); f.line([Q(-r, y + .0026), Q(0, y + .0026 - .0055 * r / .06), Q(r * 0.5, y + .001)], 1.4, '#e2e6e6', { op: 0.8 }); }
    for (let i = 0; i < 11; i++) { const u = -0.92 + i * 0.184, r = .0465; f.flat(ell(Q(u * r, .1085 - .004 * Math.sqrt(1 - u * u)), 1.8, 1.8, 0, 7), '#33373a'); }   // punched dots
    for (let i = 0; i < 7; i++) { const c = Q((f.r() - 0.5) * .08, .03 + f.r() * .08); f.line([c, add(c, [4 + f.r() * 6, 2 - f.r() * 5])], 0.9, f.r() < 0.5 ? '#4c5156' : '#e6eaea', { op: 0.5 }); }
  }, 0.6);
  // the mouth, dark, and the lid standing open on its hinge over the handle
  f.part(ell(Q(0, .164), .0375 * k, .0085 * k, a, 20), { fill: '#24303a', shade: 0, inkW: 1.4, inkHeavy: 1.8, cast: false, hatch: false }); f.line(ell(Q(0, .164), .0375 * k, .0085 * k, a, 20).slice(1, 10), 2, '#d6dbdb', { op: 0.85 });
  const la = a - 0.62, H = Q(-.037, .168), L = (x, y) => add(H, rot([x * k, -y * k], la)), lid = [[0, -.002], [.0, .003], [.012, .010], [.026, .0185], [.0375, .0215], [.049, .0185], [.063, .010], [.0745, .003], [.0750, -.002]].map(q => L(...q));
  f.part([...lid, L(.0375, -.0085)], { fill: pw, shade: 0.42, k: 0.7, hatch: false, inkW: 1.5, inkHeavy: 2.8, cast: false }); f.flat([L(.002, -.0015), L(.0375, .0025), L(.073, -.0015), L(.0375, -.0075)], '#4a4f54', { op: 0.85 }); f.line([L(.012, .006), L(.026, .0145), L(.040, .0168)], 2.6, '#e6eaea', { op: 0.85 });
  f.part(ell(H, 5.4, 5.4, 0, 10), { fill: '#84898a', shade: 0.42, ...small }); f.rivet(H, 1.8, '#d6dbdb');
  // the strap handle, in his hand
  const h = tube([[-.030, .146], [-.056, .158], [-.082, .146], [-.0905, .112], [-.082, .080], [-.062, .062], [-.069, .049]].map(q => Q(...q)), [8.5, 7], 50);
  f.part(h.pg, { fill: '#8c9192', shade: 0.42, k: 0.5, hatch: false, inkW: 1.4, inkHeavy: 2.6, cast: false }); f.line(h.C.slice(2, 48).map((c, i) => add(c, mul(K.nrm(h.C, i + 2), -1.8))), 1.7, '#e2e6e6', { op: 0.8 });
  f.bone('front'); hand.fingers(f);
  return f;
}

// ------------------------------------------------------------------ CHRISM JAR: white glaze gone fine with cracks, the barred door in blue, linen tied over its mouth; it stands on his open hand
function chrismJar() {
  const f = fig(8302), k = 620, a = 0.03, B = [490, 364], Q = (x, y) => add(B, rot([x * k, -y * k], a)), gl = '#d5cebb', blue = '#2f4a78', M = (x, y) => add(WF, rot([x, y], -0.16));
  // the hand: flat under it, the side of the little finger to us, tips turned up
  f.bone('hand');
  digit(f, [M(4, -10), M(8, -21), M(9, -31), M(5, -40)], 13, 8, [OCH, BLUE, RED], [0.35, 0.68], false);   // the thumb, behind, along the pot
  for (const [y, x, e, w] of [[-9, 38, 0, 10], [-6, 40, 3, 10.4]]) digit(f, [M(x, y), M(x + 18, y - 1), M(x + 32 + e, y - 9), M(x + 37 + e, y - 23)], w, w * 0.8, [BLUE, BLUE, RED], [0, 0.55], false);
  f.bone('front');
  digit(f, [M(36, -1.5), M(56, -0.5), M(70, -7), M(75, -20)], 10.2, 8, [BLUE, BLUE, RED], [0, 0.55], false);
  { const n = [0.587, 0.81], pg = [add(WF, [-6 - n[0] * 11, 4 - n[1] * 11]), M(4, -11), M(20, -8), M(38, -7.5), M(46, -3), M(46, 5), M(38, 11), M(22, 15), M(8, 16), add(WF, [-6 + n[0] * 13, 4 + n[1] * 13])];
    f.part(pg, look(f, { fill: OCH })); clip(f, pg, () => { f.flat([M(-8, -9), M(12, -9), M(34, -6), M(30, -1), M(8, -1)], '#ffe9cc', { op: 0.32 }); f.flat([M(36, -12), M(50, -10), M(50, 14), M(33, 14)], BLUE); f.line([M(12, 1), M(22, 4), M(31, 3)], 1.1, INK, { op: 0.6 }); gold(f, [M(36.5, -9), M(34.5, 1), M(32.5, 13)]); });
    digit(f, [M(36, 4), M(54, 5), M(66, 0), M(71, -12)], 9.8, 7.2, [BLUE, BLUE, RED], [0, 0.56], false); f.flat([M(34, -0.4), M(41, 0), M(41, 8), M(34, 8)], BLUE); }
  f.bone('thing');
  for (const s of [-1, 1]) { const t = tube([[s * .046, .1045], [s * .064, .107], [s * .0715, .093], [s * .062, .078]].map(q => Q(...q)), [7.4, 7.4], 20); f.part(t.pg, { fill: mix(gl, '#8a8068', s > 0 ? 0.3 : 0.1), shade: 0.42, k: 0.5, ...small, hatch: false }); }
  const pr = [[0, .042], [.010, .044], [.034, .056], [.062, .0665], [.082, .066], [.102, .054], [.112, .042], [.130, .038]];
  const pg = [...pr.map(([y, r]) => Q(-r, y)), ...pr.slice().reverse().map(([y, r]) => Q(r, y))];
  f.part(pg, { fill: gl, shade: 0.36, maxShade: 26, tex: 'mottle8302', texOp: 0.25, k: 0.6, hatch: false, inkW: 1.6, inkHeavy: 3.4, cast: false });
  clip(f, pg, () => {
    f.flat([Q(.026, .13), Q(.040, .10), Q(.046, .07), Q(.036, .034), Q(.026, 0), Q(.08, 0), Q(.08, .13)], '#8d8474', { op: 0.42 });
    f.flat([Q(-.06, -.01), Q(-.05, .0155), Q(-.03, .0115), Q(-.01, .0145), Q(.014, .0105), Q(.034, .0155), Q(.06, .012), Q(.06, -.01)], '#a87250', { k: 0.7 }); f.line([Q(-.05, .0155), Q(-.03, .0115), Q(-.01, .0145), Q(.014, .0105), Q(.034, .0155), Q(.05, .013)], 1.2, INK, { op: 0.7 }); f.flat([Q(.02, -.01), Q(.024, .012), Q(.06, .013), Q(.06, -.01)], '#5e3a28', { op: 0.5 });
    f.stroke([Q(-.047, .096), Q(-.056, .078), Q(-.054, .058)], 6, '#fbf7ec', { op: 0.8 });
    const X = (u, y) => { let i = 0; while (i < pr.length - 2 && y > pr[i + 1][0]) i++; const r = pr[i][1] + (pr[i + 1][1] - pr[i][1]) * (y - pr[i][0]) / (pr[i + 1][0] - pr[i][0]); return Q(Math.sin(u) * r, y - .006 * Math.cos(u) * r / .066); };
    const b = (l, w) => f.line(l.map(q => X(...q)), w, blue, { op: 0.92 }), arc = Array.from({ length: 9 }, (_, i) => -1.45 + i * 0.3625);
    b(arc.map(u => [u, .094]), 2.4); b(arc.map(u => [u, .0995]), 1.2); b(arc.map(u => [u, .0285]), 2.6);
    // the door: arch, planks, straps, sill and bar
    const c = 0.16, w = 0.42; f.flat([[c - w, .036], [c - w, .060], [c - w * 0.8, .074], [c, .085], [c + w * 0.8, .074], [c + w, .060], [c + w, .036]].map(q => X(...q)), '#8fa0bb', { op: 0.35 });
    b([[c - w, .036], [c - w, .060], [c - w * 0.8, .0735], [c - w * 0.4, .082], [c, .0850], [c + w * 0.4, .082], [c + w * 0.8, .0735], [c + w, .060], [c + w, .036]], 2.6); b([[c - w - .06, .0355], [c, .0355], [c + w + .06, .0355]], 2.8); b([[c, .036], [c, .084]], 1.8); for (const u of [-.28, -.14, .14, .28]) b([[c + u, .037], [c + u, .082 - Math.abs(u) * .035]], 1);
    for (const s of [-1, 1]) for (const y of [.047, .064]) b([[c + s * w, y], [c + s * 0.13, y]], 2.2);
    for (const l of [[[-.9, .070], [-.75, .062], [-.8, .050], [-.62, .043]], [[.75, .086], [.92, .074], [.86, .060], [1.0, .046]], [[-.3, .024], [-.1, .020], [0.1, .023]], [[.9, .036], [.75, .030]], [[-.62, .090], [-.45, .084], [-.5, .076]]]) f.line(l.map(q => X(...q)), 0.9, '#6d6552', { op: 0.75 });   // the glaze's cracks
  }, 0.6);
  // linen over the mouth, its red cord
  const ln = '#a3936f', cap = [Q(-.0415, .125), Q(-.040, .135), Q(-.022, .1405), Q(.002, .1415), Q(.026, .1395), Q(.041, .134), Q(.042, .125)], sk = [Q(-.0425, .126), Q(-.0505, .112), Q(-.043, .105), Q(-.034, .1105), Q(-.024, .102), Q(-.011, .1085), Q(.002, .1005), Q(.014, .108), Q(.026, .1025), Q(.036, .1105), Q(.047, .106), Q(.0505, .113), Q(.043, .126)];
  f.part(sk, { fill: ln, shade: 0.42, k: 0.7, tex: 'weave8302', texOp: 0.5, hatch: false, ...small }); for (const [x, y] of [[-.036, .1075], [-.013, .106], [.012, .106], [.034, .108]]) f.line([Q(x * 0.9, .124), Q(x, y + .004)], 1.4, INK, { op: 0.55 }); for (const x of [-.026, 0, .022]) f.line([Q(x, .122), Q(x * 1.04, .108)], 2, '#d8caa4', { op: 0.55 });
  f.part(cap, { fill: ln, shade: 0.38, k: 0.8, tex: 'weave8302', texOp: 0.5, hatch: false, inkW: 1.4, inkHeavy: 2.4, cast: false }); f.stroke([Q(-.030, .1335), Q(-.008, .1375), Q(.012, .1375)], 3.4, '#e2d6b4', { op: 0.65 });
  for (const y of [.1275, .1228]) { const l = [Q(-.0425, y), Q(-.02, y - .0032), Q(.004, y - .0042), Q(.026, y - .003), Q(.043, y)]; f.line(l, 5, INK); f.line(l, 3, '#a02a20'); f.line(l.slice(0, 3).map(q => add(q, [0, -0.8])), 1.1, '#e07a62', { op: 0.8 }); }
  // the oil that has run down one side: amber, one long run with its drop, two short ones
  for (const [x0, y0, x1, y1, w] of [[-.046, .100, -.0600, .074, 5], [-.018, .103, -.0215, .083, 4.4], [-.031, .108, -.0405, .034, 8]]) { const l = [Q(x0, y0), Q(x0 * 1.18 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.35), Q(x1, y0 + (y1 - y0) * 0.75), Q(x1, y1)], t = tube(l, q => w * (0.72 + 0.25 * Math.exp(-q * 7) + 0.75 * Math.pow(Math.max(0, (q - 0.68) / 0.32), 1.6)), 24), e = l[3];
    f.part([...t.L, add(e, [-w * 0.6, w * 0.5]), add(e, [0, w * 1.0]), add(e, [w * 0.6, w * 0.5]), ...t.R.slice().reverse()], { fill: '#d98f1e', shade: 0, k: 0.9, hatch: false, inkW: 1.1, inkHeavy: 1.6, cast: false });
    f.line(t.C.slice(1).map(c => add(c, [w * 0.22, 0])), w * 0.3, '#9a5510', { op: 0.75 }); f.line(t.C.slice(2, 16).map(c => add(c, [-w * 0.16, 0])), w * 0.24, '#ffd987', { op: 0.95 }); f.flat(ell(add(e, [-w * 0.2, -w * 0.1]), w * 0.2, w * 0.3, 0, 8), '#fff8e0', { op: 0.95 }); }
  // the knot and its two ends, by the oil's far side
  for (const l of [[[.012, .123], [.020, .110], [.019, .096], [.024, .083]], [[.010, .123], [.008, .110], [.011, .100]]]) { const p = l.map(q => Q(...q)); f.line(p, 4.6, INK); f.line(p, 2.8, '#a02a20'); f.line(p.map(q => add(q, [-0.8, 0])), 0.9, '#e07a62', { op: 0.7 }); }
  f.part(ell(Q(.011, .1245), 4.2, 3.6, 0, 9), { fill: '#a02a20', shade: 0.42, ...small });
  return f;
}

// ------------------------------------------------------------------ EMPTY MONSTRANCE: a sun of gilt rays, and where the glass should be a little gate stands open on nothing
function emptyMonstrance() {
  const O = [476, 358], a = 0.05, k = 600, f = fig(8303), G = '#c79440', GD = '#7a5426', GL = '#f2d48c', Q = (x, y) => add(O, rot([x * k, -(y - .087) * k], a)), hand = grab(O, a), C = .164, R = (r, q) => Q(Math.cos(q) * r, C + Math.sin(q) * r);
  f.bone('hand'); hand.palm(f);
  f.bone('thing');
  const N = 20;
  for (let i = 0; i < N; i++) {
    const q = Math.PI / 2 + i * 2 * Math.PI / N; if (i === N / 2) continue;
    const cut = i === 14, L = cut ? .076 : i % 2 ? .100 : .124, w = i % 2 ? .0082 : .0105, n = [Math.cos(q + Math.PI / 2), Math.sin(q + Math.PI / 2)], P = (r, s) => Q(Math.cos(q) * r + n[0] * s, C + Math.sin(q) * r + n[1] * s);
    const e = cut ? [[...P(L, -.006), 1], [...P(L - .006, -.001), 1], [...P(L + .002, .003), 1], [...P(L - .002, .007), 1]] : [[...P(L, 0), 1]];
    f.part([P(.044, -w), P((.044 + L) / 2, -w * 0.86), ...e, P((.044 + L) / 2, w * 0.86), P(.044, w)], { fill: G, shade: 0.05, hatch: false, k: 0.3, inkW: 1.3, inkHeavy: 2, cast: false });
    const up = (rot(n.map((z, j) => j ? -z : z), a)[1]) < 0 ? 1 : -1;   // each ray has two sides and a ridge
    f.flat([P(.044, 0), P((.044 + L) / 2, 0), P(L - .002, 0), P((.044 + L) / 2, -up * w * 0.8), P(.044, -up * w * 0.9)], GD, { k: 0.3, op: 0.8 }); f.line([P(.05, up * w * 0.4), P(L * 0.86, up * w * 0.2)], 1.6, GL, { op: 0.9, straight: true });
  }
  // the bead and the point on top, and six drops of glass
  f.part([Q(-.0052, .302), Q(0, .3245), Q(.0052, .302), Q(0, .297)], { fill: G, shade: 0.42, k: 0.5, ...small, hatch: false }); f.part(ell(Q(0, .294), 6, 6, 0, 12), { fill: G, shade: 0.42, ...small, hatch: false }); f.flat(ell(add(Q(0, .294), [-1.8, -2]), 2, 1.8, 0, 8), GL);
  [3, 2, 1, 19, 18, 17].forEach((i, j) => { const q = Math.PI / 2 + i * 2 * Math.PI / N, c = R(i % 2 ? .107 : .130, q), col = ['#b8401c', '#74a4c8', '#d2a22a', '#2f5a9c', '#668f38', '#7552a8'][j]; f.part(ell(c, 6, 6, 0, 12), { fill: col, shade: 0.42, inkW: 1.4, inkHeavy: 2.2, cast: false, hatch: false }); f.flat(ell(add(c, [-1.9, -2]), 1.7, 1.5, 0, 7), '#fff6e4', { op: 0.95 }); f.line(ell(add(c, [0.4, 0.4]), 3.8, 3.8, 0, 12).slice(1, 5), 1.2, mix(col, '#fff', 0.45), { op: 0.8 }); });
  // the frame: an arch like the gate's, hollow right through (one outline, out and back, so that what is behind is seen in it)
  const arc = (w, h0, dw) => [[-w, h0], ...Array.from({ length: 17 }, (_, i) => { const t = Math.PI * i / 16; return [-w * Math.cos(t), .006 + w * Math.sin(t)]; }), [w, h0]].map(([x, y]) => Q(x, C + y));
  const o = arc(.057, -.060), n = arc(.0405, -.044), S1 = p => [...p, 1];
  const fr = [S1(o[0]), ...o.slice(1, -1), S1(o[o.length - 1]), S1(Q(.0002, C - .060)), S1(Q(.0002, C - .044)), S1(n[n.length - 1]), ...n.slice(1, -1).reverse(), S1(n[0]), S1(Q(-.0002, C - .044)), S1(Q(-.0002, C - .060))];
  f.part(fr, { fill: G, shade: 0, hatch: false, k: 0.6, inkW: 0, inkHeavy: 0, cast: false });
  clip(f, fr, () => { f.line(o.map(p => lerp(p, Q(0, C), 0.06)), 3, GL, { op: 0.55 }); f.line(n.map(p => lerp(p, Q(0, C), -0.05)), 3.4, GD, { op: 0.75 }); f.flat([Q(.044, C - .07), Q(.06, C - .07), Q(.06, C + .02), Q(.047, C + .02)], GD, { op: 0.5 }); f.flat([Q(-.06, C - .062), Q(.06, C - .062), Q(.06, C - .054), Q(-.06, C - .054)], GD, { op: 0.6 }); }, 0.6);
  f.line([...o, o[0]], 2.2, INK, { k: 0.4 }); f.line([...n, n[0]], 2, INK, { k: 0.4 });
  const bead = (x, y) => { const c = Q(x, C + y); f.flat(ell(c, 2.7, 2.7, 0, 9), INK); f.flat(ell(c, 1.9, 1.9, 0, 9), GL); };
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) bead(s * .0488, -.047 + i * .0125); for (let i = 0; i < 9; i++) { const t = 0.28 + (Math.PI - 0.56) * i / 8; bead(-.0488 * Math.cos(t), .007 + .0488 * Math.sin(t)); } for (const x of [-.032, -.016, 0, .016, .032]) bead(x, -.052);
  // the two leaves, open wide to either side: flat plates of duller gold on the hinges of the frame, highest where they would meet
  for (const s of [-1, 1]) {
    const L = (u, y) => Q(s * (.0475 + u * .0225), C + y), lf = [S1(L(0, -.043)), S1(L(1, -.046)), S1(L(1, .049)), ...[[.62, .045], [.3, .034]].map(q => L(...q)), S1(L(0, .018))], cl = s < 0 ? '#c18c3a' : '#a97631';
    f.part(lf, { fill: cl, shade: 0, k: 0.4, hatch: false, inkW: 1.5, inkHeavy: 2.4, cast: false });
    clip(f, lf, () => { f.flat([L(.7, -.06), L(1.1, -.06), L(1.1, .06), L(.7, .06)], '#6e4b20', { op: 0.4 }); f.line([L(.2, -.037), L(.82, -.039), L(.82, .040), L(.55, .036), L(.2, .021), L(.2, -.037)], 1.3, '#5c3c18', { op: 0.85 }); f.line([L(.08, -.04), L(.08, .02)], 1.8, GL, { op: 0.85 }); f.flat(ell(L(.68, -.004), 1.9, 1.9, 0, 8), '#3a2410'); }, 0.4);
    for (const y of [-.031, .004]) { const h = [Q(s * .0445, C + y - .0052), Q(s * .0445, C + y + .0052)]; f.line(h, 6.4, INK, { straight: true }); f.line(h, 4, '#b98d45', { straight: true }); }
  }
  // stem, knop and foot
  const Y = at(Q(0, 0), a - Math.PI / 2, k);
  // the foot, turned round: a low bell on a step, one ellipse below
  const ft = [[.004, .062], [.0085, .060], [.0125, .047], [.0185, .029], [.0255, .0185], [.032, .0145], [.038, .013]], El = Array.from({ length: 13 }, (_, i) => { const q = Math.PI * i / 12; return [Math.cos(q), Math.sin(q)]; });
  const fp = [...ft.map(([y, r]) => Q(-r, y)), ...ft.slice().reverse().map(([y, r]) => Q(r, y)), ...El.map(([c, z]) => Q(c * .063, .002 - z * .0125))];
  f.part([Q(-.013, .036), Q(-.0118, .106), Q(.0118, .106), Q(.013, .036)], { fill: G, shade: 0.45, k: 0.3, hatch: false, inkW: 1.5, inkHeavy: 2.4, cast: false }); f.line([Q(-.004, .04), Q(-.004, .104)], 2.6, GL, { op: 0.8 });
  f.part(fp, { fill: G, shade: 0.42, k: 0.7, hatch: false, inkW: 1.6, inkHeavy: 3.2, cast: false });
  clip(f, fp, () => { f.flat([Q(.012, .04), Q(.022, .022), Q(.036, .008), Q(.04, -.02), Q(.08, -.02), Q(.08, .04)], GD, { op: 0.6 }); f.stroke([Q(-.006, .036), Q(-.0125, .024), Q(-.026, .0125), Q(-.042, .0055)], 3.6, GL, { op: 0.8 });
    f.line(El.map(([c, z]) => Q(c * .0615, .0068 - z * .0118)), 1.5, INK, { op: 0.75 }); f.line(El.slice(5, 12).map(([c, z]) => Q(c * .060, .0045 - z * .0118)), 1.5, GL, { op: 0.85 }); f.line(El.map(([c, z]) => Q(c * .0475, .0135 - z * .0085)), 1.2, INK, { op: 0.55 }); });
  turned(f, Y, [[.036, .013], [.041, .019], [.048, .025], [.055, .019], [.060, .013]], G, { hatch: false }); f.line([Q(-.024, .048), Q(0, .0455), Q(.024, .048)], 1.2, INK, { op: 0.8 }); for (const x of [-.018, -.0065, .0065, .018]) { const c = Q(x, .0465); f.flat(ell(c, 3, 3, 0, 9), INK); f.flat(ell(c, 2.1, 2.1, 0, 9), GL); }
  f.bone('front'); hand.fingers(f);
  return f;
}

// how far the forearm is lowered for good, so that what stands on the hand keeps clear of his face when the arm goes up
const all = (low = 0, out = 0) => Object.fromEntries([['vessel', 27], ['vessel__hearth', 35], ['vessel__mouth', 33], ['vessel__whole', 31]].map(([r, z]) => [r, { hand: { as: z + '_hand_f' }, thing: { bone: 'hand_f', z: z + 0.2 }, front: { bone: 'hand_f', z: z + 0.4 },
  ...(r === 'vessel__whole' ? { rest: { upperarm_f: -34 - out, forearm_f: 58 + out * 1.5, hand_f: -24 - out * 0.5 } } : low ? { rest: { forearm_f: low, hand_f: -low } } : {}) }]));   // the Whole reaches out past the chains of his scales
module.exports = {
  heroes: [{ key: 'w_tin_ewer', name: 'Tin Ewer', build: tinEwer }, { key: 'w_chrism_jar', name: 'Chrism Jar', build: chrismJar }, { key: 'w_empty_monstrance', name: 'Empty Monstrance', build: emptyMonstrance }],
  held: { w_tin_ewer: all(), w_chrism_jar: all(0, 15), w_empty_monstrance: all(22, 15) },
  upright: { hand_f: 9 },   // what stands in that hand is full, or holy: it stays upright whatever the arm does
};
