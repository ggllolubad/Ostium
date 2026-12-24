// The three vessels an Alchemist can be given (data/run.json), held by the neck in the far fist, where the flask hangs in all four of his rigs.
// 'gob' is what he slings out of the vessel when he throws: the vessel itself stays in his hand (scripts/held_weapon.gd).
'use strict';
const K = require('./kit_held');
const { E, INK, wire, clip, stain, GREEN, S, small, curve, tube, turned } = K, { add, mul, lerp, mix, ell } = E;
const GF = [496, 390], q = (x, y) => add(GF, [x, y]), V = (y, x) => q(x, y);   // V: turned() wants (along, across), and these stand upright
const glass = '#9db4ac';
const fig = seed => K.figure(seed, ['vessel', 'gob'], GF);
// shine and thickness of glass, over what is in it
function pane(f, pg, l, o = {}) { clip(f, pg, () => { for (const [pts, w, a] of l) f.stroke(pts.map(p => q(...p)), w, '#f4fff8', { op: a }); }, o.k ?? 0.55); }
function gob(f, c, d) {   // a slung mouthful: a heavy head, a tail pulled thin behind it, two drops let go
  f.bone('gob'); K.glow(f, q(0, 60), 24, c, 0.22);
  const pg = [[17, 60], [12, 72], [0, 75], [-12, 70], [-22, 60], [-36, 55], [-27, 52], [-40, 44], [-22, 47], [-12, 48], [0, 46], [12, 49]].map(p => q(...p));
  f.part(pg, { fill: c, light: mix(c, '#fff', 0.4), shadow: d, shade: 0.34, hatch: false, k: 0.85, inkW: 1.5, inkHeavy: 2.6, cast: false }); f.stroke([q(-12, 53), q(0, 51), q(9, 55)], 3.4, '#ffffff', { op: 0.8 });
  for (const [x, y, r] of [[-50, 52, 3.4], [-46, 62, 2.4], [24, 48, 2.6]]) f.part(ell(q(x, y), r * 1.4, r, 0.2, 8), { fill: c, shade: 0.3, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false });
}

// ------------------------------------------------------------------ CRACKED RETORT: field glass, crazed all over, that still holds its green
function crackedRetort() {
  const f = fig(7601), gr = '#8fb83a';
  f.bone('vessel');
  K.glow(f, q(2, 58), 38, '#c8e06a', 0.2);
  // one blown piece: bulb, neck up through the fist, then over and down into the long beak
  const neck = tube([q(0, 30), q(-1, 8), q(0, -14), q(9, -34), q(30, -42), q(54, -30), q(74, -4), q(88, 24)], t => 20 - 12.5 * Math.pow(t, 0.8), 60);
  const bulb = ell(q(1, 57), 32, 31, 0, 30);
  f.part(neck.pg, { fill: glass, shade: 0.34, light: '#d8e8e0', shadow: '#4f6a64', maxShade: 7, hatch: false, k: 0.6, inkW: 1.5, inkHeavy: 2.8 });
  f.part(bulb, { fill: glass, shade: 0.28, light: '#d8e8e0', shadow: '#4f6a64', maxShade: 9, inkW: 1.6, inkHeavy: 3, k: 1 });
  clip(f, bulb, () => {
    f.flat([q(-40, 53), q(-20, 55), q(6, 52), q(24, 54), q(42, 52), q(42, 100), q(-40, 100)], gr); f.flat([q(-40, 66), q(-10, 72), q(20, 68), q(42, 60), q(42, 100), q(-40, 100)], mix(gr, '#22380e', 0.42), { op: 0.8 });
    f.line([q(-31, 53.5), q(-20, 55), q(6, 52), q(24, 54), q(33, 53)], 2.2, '#dcf08a'); for (const [x, y, r] of [[-12, 64, 2.6], [-5, 60, 1.8], [10, 74, 2.2], [15, 62, 2.8], [3, 80, 1.6]]) f.flat(ell(q(x, y), r, r, 0, 8), '#e2f49a', { op: 0.85 });
    f.line([q(20, 50), q(24, 66), q(18, 82)], 1, '#e8fff0', { op: 0.4 });
  }, 1);
  f.flat([q(-9, 24), q(9, 24), q(12, 34), q(-11, 34)], glass, { op: 0.9 });   // no seam where neck and bulb are one glass
  pane(f, bulb, [[[[-24, 58], [-22, 42], [-11, 32]], 6, 0.75], [[[-22, 70], [-18, 78]], 4, 0.5]], { k: 1 });
  f.line(neck.L.slice(16, 54).map((p, i) => lerp(p, neck.C[i + 16], 0.5)), 1.8, '#f4fff8', { op: 0.75 });
  // the cracks: one from an old blow, running out, through to the rope
  for (const l of [[[14, 40], [8, 50], [13, 58], [4, 68], [9, 78]], [[13, 58], [23, 61], [27, 70]], [[8, 50], [-2, 47], [-8, 52]], [[4, 68], [-6, 71]], [[40, -40], [45, -30], [53, -29]]]) { const p = l.map(z => q(...z)); f.line(p, 1.9, INK, { straight: true }); f.line(p.map(z => add(z, [1.1, 0.6])), 0.8, '#f4fff8', { straight: true, op: 0.6 }); }
  // the rope ring it stands in when it stands, tied on
  for (const [y, r, w] of [[84, 23, 9], [76, 28, 8]]) { const c = curve([q(-r, y - 5), q(-r * 0.5, y + 2), q(0, y + 4), q(r * 0.5, y + 2), q(r, y - 5)], 30), t = tube([q(-r, y - 5), q(-r * 0.5, y + 2), q(0, y + 4), q(r * 0.5, y + 2), q(r, y - 5)], () => w, 30); f.part(t.pg, { fill: '#a08a58', shade: 0.4, ...small, hatch: false }); for (let i = 1; i < 29; i += 2) f.line([lerp(t.L[i], c[i], 0.05), lerp(t.R[i + 1], c[i + 1], 0.05)], 1.1, INK, { op: 0.65 }); }
  for (const s of [-1, 1]) { const p = [q(s * 26, 74), q(s * 33, 56), q(s * 27, 36), q(s * 9, 21)]; f.line(p, 4.4, INK); f.line(p, 2.4, '#a08a58'); }
  f.part(ell(q(89, 28), 4.6, 3, 1.1, 10), { fill: '#7f968e', shade: 0.3, ...small }); f.part([q(90, 31), q(93, 39), q(90, 43), q(86, 39)], { fill: gr, shade: 0.25, ...small, hatch: false });   // a drop at the lip
  gob(f, '#a6cc48', '#4e6e1c'); return f;
}

// ------------------------------------------------------------------ BRASS ALEMBIC: pot and head in one brass, luted at the waist, its iron legs still on
function brassAlembic() {
  const f = fig(7602), br = '#b98d42', ir = '#3f4046';
  f.bone('vessel');
  // legs and their ring
  for (const [x0, x1] of [[4, 8], [-24, -31], [25, 32]]) { const p = [q(x0, 50), q((x0 + x1) / 2, 68), q(x1, 84)]; wire(f, p, 5.4, ir); f.part(ell(q(x1 + Math.sign(x1) * 1.5, 85), 5, 3, 0, 8), { fill: ir, shade: 0.4, ...small }); }
  // pot
  const pot = turned(f, V, [[2, 13], [8, 17], [16, 27], [25, 33.5], [35, 34], [45, 29], [54, 19], [57, 10]], br, { rings: [] });
  clip(f, pot, () => { f.flat([q(-40, 44), q(-10, 50), q(20, 47), q(40, 40), q(40, 70), q(-40, 70)], '#241410', { op: 0.5 }); f.stroke([q(-24, 38), q(-26, 28), q(-17, 17)], 6, '#f6dc98', { op: 0.75 }); f.line([q(-34, 33), q(0, 37), q(34, 33)], 1.2, INK, { op: 0.6 }); f.line([q(-34, 30.5), q(0, 34.5), q(34, 30.5)], 1.4, '#e8c878', { op: 0.6 }); });
  wire(f, [q(-26, 52), q(-14, 57), q(0, 58.5), q(14, 57), q(26, 52)], 5, ir);
  // the neck through the fist
  turned(f, V, [[-18, 12], [-8, 11], [4, 12]], br);
  // the head: a helm with its long arm turned down
  const arm = tube([q(13, -46), q(30, -60), q(50, -56), q(68, -34), q(80, -6), q(86, 14)], t => 19 - 9.5 * t, 44);
  f.part(arm.pg, { fill: br, shade: 0.42, k: 0.6, inkW: 1.5, inkHeavy: 2.8 }); f.line(arm.L.slice(3, 41).map((p, i) => lerp(p, arm.C[i + 3], 0.5)), 2.2, '#f6dc98', { op: 0.75 });
  for (const i of [9, 27, 42]) { const n = K.nrm(arm.C, i), h = arm.W(i / 44) / 2 + 2; f.line([add(arm.C[i], mul(n, h)), add(arm.C[i], mul(n, -h))], 5.6, INK); f.line([add(arm.C[i], mul(n, h - 1)), add(arm.C[i], mul(n, 1 - h))], 3.2, '#c49a4a'); }
  const hd = turned(f, V, [[-12, 14], [-18, 24], [-29, 30.5], [-43, 28.5], [-54, 19], [-61, 9], [-64, 5]], br);
  clip(f, hd, () => { f.stroke([q(-22, -24), q(-23, -38), q(-12, -52)], 6.4, '#f6dc98', { op: 0.8 }); f.line([q(-30, -26), q(0, -22), q(30, -26)], 1.3, INK, { op: 0.65 }); f.flat(ell(q(12, -30), 5, 3.6, 0.3, 9), '#8a6428', { op: 0.7 }); });
  turned(f, V, [[-62, 4], [-65, 8], [-71, 8.5], [-76, 5], [-79, 1.5]], '#c49a4a', small);
  // the lute at the waist: clay, and the green that weeps from it
  for (const y of [-14, 15]) { const p = [q(-14, y - 2), q(-6, y + 1), q(5, y + 1.5), q(14, y - 2)]; f.line(p, 7.4, INK); f.line(p, 5, '#5e5348'); f.line(p.map(z => add(z, [0, -1.4])), 1.1, '#9a8c78', { op: 0.7 }); }
  for (const [x, l] of [[-9, 20], [-3, 11], [10, 15]]) f.stroke([q(x, 17), q(x * 1.4, 17 + l * 0.55), q(x * 1.6, 17 + l)], 5, '#6f9c86', { op: 0.9 });
  f.part([q(86.5, 13), q(90, 21), q(87, 27), q(83, 21)], { fill: '#b8d84a', shade: 0.25, ...small, hatch: false });
  gob(f, '#c4cf4a', '#6c6e1c'); return f;
}

// ------------------------------------------------------------------ PHILOSOPHER'S STILL: glass over glass on a gold foot; gold below, and one red mouthful done
function philosophersStill() {
  const f = fig(7603), br = '#b08a3c', au = '#d8982a', rd = '#b02a22', gl = '#c4d4cc';
  f.bone('vessel');
  K.glow(f, q(0, 42), 40, '#ffcf6a', 0.18);
  // the receiver, hanging from the beak's end
  const rc = [q(74, 22), q(84, 22), q(85, 34), q(95, 46), q(95, 56), q(87, 63), q(71, 63), q(63, 56), q(63, 46), q(73, 34)];
  f.part(rc, { fill: gl, shade: 0.28, light: '#eef6f0', shadow: '#5f7a74', maxShade: 6, k: 0.8, hatch: false, inkW: 1.5, inkHeavy: 2.6 });
  clip(f, rc, () => { f.flat([q(58, 45), q(80, 47), q(100, 45), q(100, 70), q(58, 70)], rd); f.flat([q(58, 56), q(80, 58), q(100, 52), q(100, 70), q(58, 70)], '#5e100e', { op: 0.7 }); f.line([q(62, 46), q(80, 47.5), q(96, 45.5)], 1.6, '#ff8a70'); f.stroke([q(68, 54), q(69, 47), q(75, 40)], 3.4, '#ffffff', { op: 0.75 }); }, 0.8);
  // foot
  turned(f, V, [[60, 9], [66, 6], [72, 7], [78, 15], [84, 22], [88, 22]], br, { rings: [3] });
  // pot
  const pot = ell(q(0, 36), 29, 27, 0, 28);
  f.part(pot, { fill: gl, shade: 0.28, light: '#eef6f0', shadow: '#5f7a74', maxShade: 8, hatch: false, inkW: 1.6, inkHeavy: 3 });
  clip(f, pot, () => { f.flat([q(-34, 33), q(0, 36), q(34, 32), q(34, 70), q(-34, 70)], au); f.flat([q(-34, 46), q(0, 53), q(34, 40), q(34, 70), q(-34, 70)], '#8a4e14', { op: 0.7 }); f.line([q(-30, 33.5), q(0, 36), q(30, 32.5)], 2, '#ffe9a0'); for (const [x, y, r] of [[-12, 42, 2.6], [-3, 40, 1.8], [8, 44, 3], [14, 39, 1.8], [2, 52, 2]]) f.flat(ell(q(x, y), r, r, 0, 8), '#ffe49a', { op: 0.9 }); }, 1);
  pane(f, pot, [[[[-21, 42], [-22, 28], [-12, 17]], 5.4, 0.85], [[[22, 26], [24, 36]], 2.6, 0.5]], { k: 1 });
  turned(f, V, [[56, 12], [60, 16], [64, 13]], br, small);
  // beak from the head to the receiver, a red thread running down it
  const bk = tube([q(8, -52), q(26, -64), q(46, -52), q(63, -22), q(76, 8), q(79, 26)], t => 13.5 - 6 * t, 44);
  f.part(bk.pg, { fill: gl, shade: 0.34, light: '#eef6f0', shadow: '#5f7a74', maxShade: 4, hatch: false, k: 0.6, inkW: 1.5, inkHeavy: 2.6 }); f.line(bk.C.slice(13).map((p, i) => add(p, mul(K.nrm(bk.C, i + 13), -1.2))), 2, '#c8402c', { op: 0.9 }); f.line(bk.L.slice(3, 40).map((p, i) => lerp(p, bk.C[i + 3], 0.4)), 1.5, '#ffffff', { op: 0.85 });
  // head: a tall glass bell over the collar in his fist
  const hd = [q(-10, -10), q(10, -10), q(15, -26), q(18.5, -46), q(16, -59), q(7, -68), q(-7, -68), q(-16, -59), q(-18.5, -46), q(-15, -26)];
  f.part(hd, { fill: gl, shade: 0.3, light: '#eef6f0', shadow: '#5f7a74', maxShade: 6, hatch: false, k: 0.8, inkW: 1.6, inkHeavy: 2.8 }); clip(f, hd, () => f.flat([q(-20, -36), q(0, -44), q(20, -34), q(20, -8), q(-20, -8)], '#f0d890', { op: 0.4 }), 0.8);   // vapour, gold in it
  pane(f, hd, [[[[-11, -22], [-13, -42], [-8, -60]], 4.6, 0.85], [[[11, -30], [13, -46]], 2.2, 0.5]], { k: 0.8 });
  turned(f, V, [[-18, 11], [-8, 12], [8, 12], [16, 12]], br);
  for (const y of [-16, 15]) { const p = [q(-13, y - 1), q(0, y + 1.6), q(13, y - 1)]; wire(f, p, 5, br); }
  turned(f, V, [[-66, 8], [-70, 9], [-74, 4.5], [-79, 7], [-85, 5.5], [-90, 1.5]], br, small);
  gob(f, '#eaa83a', '#8a4e14'); return f;
}

const put = n => ({ vessel: { as: n }, gob: { thrown: true } });
const all = () => ({ alchemist: put('18_flask'), alchemist__apothecary: put('22_flask'), alchemist__plaguewright: put('19_flask'), alchemist__transmuter: put('20_flask') });
module.exports = {
  heroes: [{ key: 'w_cracked_retort', name: 'Cracked Retort', build: crackedRetort }, { key: 'w_brass_alembic', name: 'Brass Alembic', build: brassAlembic }, { key: 'w_philosophers_still', name: "Philosopher's Still", build: philosophersStill }],
  held: { w_cracked_retort: all(), w_brass_alembic: all(), w_philosophers_still: all() },
};
