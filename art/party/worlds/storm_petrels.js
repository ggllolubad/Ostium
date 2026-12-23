// World VI, the Storm Petrels, redrawn (2026-12-23). "Sailors call them the storm's chickens and pray not to see them."
// Eleven birds and no two in the same beat: some hang on lifted wings, one banks and shows its underside, one is on the
// down stroke, two run on the water, one has a wing broken and dragging, one is turned back at its neighbour. Every
// feather stands on end from the strikes, so each is a ruffled burr with a tail; the white band over the rump is burnt.
// One carries a ship's button, two share a snarl of fishing line, one drags a strip of sail, and one is dead and floating.
// They come in over the wash low and in a stream, nearest largest. The water ends by itself. Built facing right.
'use strict';
const { K, E, INK, rnd, clipDraw, rib, water, foamLine, splash, jet, drip, rope , glow } = require('./kit_foe3');
const V = require('./kit_VI');
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig } = E;
const W = 600, H = 820, ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);

function stormPetrels() {
  const f = new Fig(V.base(626, H, { grimeY: null })), wl = 748;
  // one feather: a blade on its shaft, split near the tip, scorched toward it
  const feather = (p, a, l, w, col, o = {}) => {
    const q = frame(p, a, 1), c = o.curl || 0, cy = x => c * (x / l) ** 2, poly = q([[0, -w * 0.3], [l * 0.35, -w * 0.5 + cy(l * 0.35)], [l * 0.8, -w * 0.42 + cy(l * 0.8)], [l, cy(l) - w * 0.05, 1], [l * 0.86, w * 0.2 + cy(l * 0.86), 1], [l * 0.8, w * 0.46 + cy(l * 0.8)], [l * 0.35, w * 0.5 + cy(l * 0.35)], [0, w * 0.3]]);
    f.flat(poly, col, { stroke: INK, sw: o.sw || 1.2 });
    f.flat(q([[l * 0.05, 0], [l * 0.4, cy(l * 0.4)], [l * 0.9, cy(l * 0.9)], [l * 0.8, w * 0.42 + cy(l * 0.8)], [l * 0.35, w * 0.46 + cy(l * 0.35)]]), '#0b0d11', { op: 0.5 });
    f.line(q([[l * 0.04, 0], [l * 0.5, cy(l * 0.5)], [l * 0.94, cy(l * 0.94)]]), 1, o.lit || '#7c868f', { op: 0.75 });
    if (o.split) f.line(q([[l * 0.6, cy(l * 0.6)], [l * 0.72, -w * 0.4 + cy(l * 0.72)]]), 1.4, INK);
  };
  // a wing: S shoulder, W wrist, T tip, ch the chord at the elbow; sd which side the trailing edge falls on; under: its pale lining
  const wing = (S, Wr, T, ch, sd, col, o = {}) => {
    const k = E.len(sub(T, Wr)) / 60, a1 = ang(S, Wr), a2 = ang(Wr, T), lin = o.under ? mix(col, '#98a2a8', 0.3) : col;
    const tr1 = a1 + sd * 1.75; let d2 = a2 - tr1; while (d2 > Math.PI) d2 -= 2 * Math.PI; while (d2 < -Math.PI) d2 += 2 * Math.PI;
    for (let i = 0; i < 7; i++) { const t = i / 6; feather(lerp(S, Wr, 0.1 + t * 0.86), tr1 + d2 * 0.16 * t + rnd(f, -0.1, 0.1), ch * rnd(f, 0.84, 1.08), ch * 0.24, mix(lin, '#000', 0.14), { split: i % 3 === 1 }); }
    const n = 7, L = E.len(sub(T, Wr)); for (let i = 0; i < n; i++) { const t = i / (n - 1), a = tr1 + d2 * (0.2 + 0.8 * Math.pow(t, 0.8)) + rnd(f, -0.035, 0.035), l = (ch * (1 - t) + L * t) * rnd(f, 0.93, 1.05); if (o.gap === i) continue; feather(lerp(Wr, T, t * 0.22), a, l, 9.5 * k, mix(lin, '#000', 0.1 + 0.25 * t), { curl: sd * -5 * k, split: i % 2 === 0 }); }
    // two rows of coverts, then the arm itself along the leading edge
    for (const [r, h, m] of [[0.62, 0.5, 8], [0.38, 0.36, 7]]) for (let i = 0; i < m; i++) { const t = i / (m - 1), p = t < 0.62 ? lerp(S, Wr, 0.05 + t * 1.45) : lerp(Wr, T, (t - 0.62) * 0.55); feather(p, tr1 + d2 * 0.34 * Math.pow(t, 2) + rnd(f, -0.12, 0.12), ch * h * rnd(f, 0.85, 1.15), ch * 0.2, mix(lin, '#fff', r < 0.5 ? 0.12 : 0.05), { sw: 1, lit: '#8d979f' }); }
    const R = rib([S, lerp(S, Wr, 0.5), Wr, lerp(Wr, T, 0.35), lerp(Wr, T, 0.72)], [6 * k, 5.4 * k, 4.6 * k, 3 * k, 1 * k], 6), arm = R.band(0, 1, 1, -1, 16);
    f.part(arm, { fill: mix(col, '#fff', 0.08), shadow: '#0a0c10', light: '#87929b', shade: 0.4, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false });
    for (let i = 0; i < 9; i++) { const p = R.on(0.05 + i * 0.09, -sd * 0.7), a = tr1 + Math.PI + rnd(f, -0.7, 0.7); f.stroke([p, add(p, rot([rnd(f, 4, 10) * k, 0], a))], 2.4, INK); } // feathers stood up off the leading edge
  };
  // the bird. c its breast, k size, t tilt; near / far wings as [wrist, tip] from the shoulder in its own units
  const bird = (c, k, t, o = {}) => {
    const col = o.col || '#3e434d', dir = o.back ? -1 : 1, F = p => p.map(q => { const r = add(c, rot([q[0] * k * dir, q[1] * k], t * dir)); return q[2] ? [...r, 1] : r; }), A = q => F([q])[0];
    if (o.lift) { const z = A([0, -8]); glow(f, z, 86 * k, 70 * k, '#b9c6cc', o.lift); }
    if (o.far) wing(A([6, -14]), A(o.far[0]), A(o.far[1]), (o.fch || 34) * k, (o.fs ?? 1) * dir, mix(col, '#0a0c12', 0.35), { gap: 3 });
    // legs, thin and black, with webs
    const feet = []; for (const [x, kn, ft] of o.legs || [[-4, [-10, 34], [-18, 50]], [6, [4, 38], [-2, 56]]]) { const p = [A([x, 14]), A(kn), A(ft)]; f.line(p, 5 * k, INK); f.line(p, 2.6 * k, '#4b4e55'); const a = A(ft), w = o.run ? 0.1 : 0.6; const web = [a, add(a, rot([15 * k * dir, -3 * k], w * dir)), [...add(a, rot([13 * k * dir, 3 * k], w * dir)), 1], add(a, rot([14 * k * dir, 7 * k], w * dir)), [...add(a, rot([8 * k * dir, 6 * k], w * dir)), 1], add(a, rot([5 * k * dir, 10 * k], w * dir))]; f.flat(web, '#3a3c44', { stroke: INK, sw: 1.3 }); f.line([a, web[1]], 1, '#8b9098', { op: 0.7 }); feet.push(a); }
    // tail: five square feathers, fanned
    for (let i = 0; i < 5; i++) { const p = A([-36, -2 + i * 1.6]), a = (dir > 0 ? Math.PI : 0) + t * dir + dir * ((i - 2) * (o.fan || 0.16) - (o.tl || 0)); feather(p, a, (34 - Math.abs(i - 2) * 3) * k, 11 * k, mix(col, '#000', 0.18), { split: i === 1 }); }
    // body and head in one outline, every feather of it on end
    const base = [[36, -20], [33, -30], [22, -35], [10, -31], [-2, -23], [-18, -19], [-32, -13], [-42, -4], [-36, 8], [-20, 18], [0, 22], [18, 18], [30, 6], [35, -4], [38, -10]], sp = [];
    for (let i = 0; i < base.length; i++) { const a = base[i], b = base[(i + 1) % base.length], m = lerp(a, b, 0.5), n = E.norm(sub(m, [2, -6])), face = i === 0 || i >= 13; sp.push([a[0], a[1], face ? 0 : 1]); if (!face) for (const u of [0.3, 0.75]) { const q = lerp(a, b, u), L = rnd(f, 5, 13) * (o.ruff || 1); sp.push([q[0] + n[0] * L - 4, q[1] + n[1] * L + rnd(f, -2, 2), 1]); if (u < 0.5) sp.push([...lerp(a, b, 0.5), 1]); } }
    const poly = F(sp); f.part(poly, { fill: col, shadow: '#0c0e13', light: '#78828b', shade: 0.36, maxShade: 15 * k, inkW: 1.5, inkHeavy: 2.8, tex: 'barb626', texOp: 0.25 });
    clipDraw(f, poly, () => {
      f.flat(F([[-31, -24], [-19, -24], [-14, -4], [-19, 22], [-33, 20], [-27, -2]]), '#cdd3d3'); for (let i = 0; i < 8; i++) { const y = -18 + i * 5; f.stroke(F([[-12, y], [-20, y + 1], [-24 - (i % 3) * 3, y + 3]]), 2.6 * k, col); f.stroke(F([[-36, y], [-29, y + 1]]), 2.6 * k, col); } // the rump band, feathers of the back laid over it
      f.line(F([[-26, -16], [-22, -4], [-25, 8]]), 1.6 * k, '#4a2a24'); f.line(F([[-22, -5], [-17, 1]]), 1.2 * k, '#4a2a24'); f.line(F([[-24, 2], [-30, 5]]), 1.2 * k, '#4a2a24'); // burnt
      for (let i = 0; i < 26; i++) { const q = [rnd(f, -14, 30), rnd(f, -28, 16)], n = mul(E.norm(sub(q, [6, -6])), rnd(f, 5, 10)); f.stroke(F([q, [q[0] + n[0] - 4, q[1] + n[1]]]), 2 * k, i % 3 ? '#0c0e13' : '#828d96', { op: i % 3 ? 0.75 : 0.6 }); }
      f.flat(F([[14, 8], [30, 0], [24, 18], [0, 26], [-16, 20]]), '#0c0e13', { op: 0.4 });
    });
    // the bill: hooked, tube on top, open; the eye a bead under a frown
    const g = o.gape ?? 0.4, b0 = [35, -18], lo = p => add(b0, rot(sub(p, b0), g));
    f.flat(F([[34, -20], [45, -20], lo([46, -13]), lo([35, -12])]), '#5c343a', { stroke: INK, sw: 1.1 });
    f.flat(F([[33, -16], lo([38, -15]), lo([47, -14]), lo([52, -12]), lo([46, -10]), lo([36, -9])]), '#2a2c32', { stroke: INK, sw: 1.4 });
    f.flat(F([[33, -26], [42, -27], [50, -24], [56, -18], [55, -11, 1], [50, -18], [42, -19], [34, -18]]), '#3f424a', { stroke: INK, sw: 1.5 }); f.flat(F([[36, -27], [44, -30], [47, -27], [44, -25]]), '#5a5e67', { stroke: INK, sw: 1.1 }); f.line(F([[38, -24], [48, -22], [53, -17]]), 1.2 * k, '#9aa3aa', { op: 0.7 });
    f.flat(F(ell([26, -23], 3.8, 3.4, 0, 9)), '#08090c'); f.flat(F(ell([27, -24.2], 1.1, 1, 0, 6)), '#dfe5e6'); f.line(F([[20, -27], [27, -27.5], [32, -24]]), 1.8 * k, INK); f.line(F([[21, -19], [26, -18], [30, -20]]), 1.1 * k, '#8b959d', { op: 0.7 });
    if (o.near) wing(A([2, -10]), A(o.near[0]), A(o.near[1]), (o.nch || 38) * k, (o.ns ?? 1) * dir, col, { under: o.under, gap: o.gap });
    return { A, F, feet };
  };
  const J = (n, p) => f.joint(n, p, 'water');
  f.joint('water', [300, 740]);
  const at = { 1: [110, 372], 2: [300, 318], 3: [486, 420], 4: [208, 524], 5: [404, 552], 6: [66, 560], 7: [540, 640], 8: [306, 640], 9: [140, 672], 10: [424, 706], 11: [252, 742] };   // two well clear of the rest; the far ones pale with spray, the near ones dark
  for (const [i, p] of Object.entries(at)) J('bird_' + i, p); J('dead', [492, 760]); f.joint('sail', [226, 780], 'bird_11');

  f.bone('water'); water(f, { x0: 30, x1: 572, y: wl, d: 82, foam: 0.6 });
  foamLine(f, [[80, 730], [150, 724], [236, 732]], 8, { op: 0.7 }); foamLine(f, [[330, 728], [420, 722], [520, 730]], 9, { op: 0.75 });

  f.bone('bird_1'); bird(at[1], 0.78, -0.12, { col: '#7b858d', far: [[14, -56], [4, -112]], near: [[-14, -52], [-46, -104]], gape: 0.25 });
  f.bone('bird_2'); bird(at[2], 0.8, 0.34, { col: '#828c94', far: [[30, -46], [64, -92]], fs: -1, near: [[-20, 34], [-44, 84]], ns: 1, under: true, gape: 0.35, legs: [[-6, [-22, 22], [-36, 30]], [0, [-16, 28], [-30, 40]]] });
  f.bone('bird_3'); bird(at[3], 0.84, 0.05, { col: '#747e87', far: [[24, -40], [-6, -92]], near: [[-30, -34], [-90, -50]], nch: 30, gape: 0.5, fan: 0.26 });
  f.bone('bird_6'); bird(at[6], 0.92, -0.2, { col: '#646d76', far: [[24, 20], [30, 66]], fs: 1, near: [[4, 34], [-22, 84]], ns: 1, gape: 0.45, gap: 4, legs: [[-10, [-26, 26], [-42, 30]], [-4, [-20, 32], [-36, 40]]] });
  f.bone('bird_4'); const b4 = bird(at[4], 0.96, 0.12, { lift: 0.26, col: '#5f6871', far: [[34, -38], [64, -84]], fs: -1, near: [[-18, -44], [-76, -86]], gape: 0.2, tl: 0.2 });
  f.bone('bird_5'); const b5 = bird(at[5], 0.98, -0.08, { lift: 0.26, col: '#69727b', far: [[20, -52], [40, -106]], fs: -1, near: [[2, -58], [18, -124]], nch: 34, gape: 0.12, gap: 5 });
  { const q = b5.A([52, -12]); f.part(ell(q, 8, 7.4, 0.3, 12), { fill: '#8f7a46', shadow: '#40331a', light: '#cdb87c', shade: 0.4, inkW: 1.5, inkHeavy: 2, cast: false, hatch: false }); f.line(ell(q, 5, 4.6, 0.3, 12).slice(2, 9), 1.2, '#40331a'); f.stroke([add(q, [-3, 2]), add(q, [0, -3]), add(q, [3, 2])], 1.8, '#40331a'); f.flat([b5.A([47, -19]), b5.A([57, -14]), b5.A([54, -10]), b5.A([49, -15])], '#3f424a', { stroke: INK, sw: 1.2 }); }
  f.bone('bird_8'); const b8 = bird(at[8], 1.0, 0.1, { lift: 0.34, col: '#4d555f', back: true, far: [[26, -40], [40, -96]], fs: -1, near: [[-34, -36], [-86, -14]], nch: 36, gape: 0.6, ruff: 1.3, legs: [[-4, [2, 34], [-10, 52]], [6, [16, 32], [10, 54]]] });
  f.bone('bird_7'); const b7 = bird(at[7], 0.98, -0.16, { lift: 0.3, col: '#565e68', far: [[4, -52], [-30, -104]], near: [[-32, -40], [-94, -78]], gape: 0.55, run: true, legs: [[-4, [-22, 30], [-40, 50]], [6, [16, 34], [14, 66]]] });
  f.bone('bird_9'); const b9 = bird(at[9], 1.08, -0.1, { lift: 0.4, col: '#434a54', far: [[10, -52], [-10, -112]], gape: 0.62, ruff: 1.3, run: true, legs: [[-6, [-16, 34], [-26, 58]], [4, [12, 36], [6, 58]]] });
  // the broken wing: folded wrong at the wrist, dragged behind through the wash
  { const A = b9.A, S = A([-2, -8]), Wr = A([-34, 6]), T = A([-72, 54]); wing(S, Wr, T, 34, -1, '#434a54', { gap: 2 }); f.flat(ell(add(Wr, [0, 1]), 7, 5, 0.5, 9), '#5c1a17', { stroke: INK, sw: 1.2 }); f.stroke([add(Wr, [-3, 3]), add(Wr, [-10, -9])], 4.4, '#ddd6c4'); f.line([add(Wr, [-3, 3]), add(Wr, [-10, -9])], 1.2, INK, { op: 0.6 }); f.stroke([add(Wr, [2, 4]), add(Wr, [3, 18])], 3, '#5c1a17'); }
  f.bone('bird_10'); const b10 = bird(at[10], 1.18, 0.02, { lift: 0.42, col: '#353b45', far: [[30, -40], [70, -78]], fs: -1, near: [[-22, -48], [-54, -112]], nch: 42, gape: 0.7, ruff: 1.25, run: true, gap: 3, legs: [[-6, [-20, 30], [-32, 44]], [6, [16, 30], [18, 42]]] });

  // the snarl of line between two of them: round a wing, round a leg, a cork float in the middle of it
  f.bone('bird_4'); { const a = b4.A([-10, 6]), b = b8.A([10, -8]), m = add(lerp(a, b, 0.5), [18, 0]); const L = [b4.A([18, 10]), b4.A([-4, 20]), b4.A([-22, 4]), b4.A([-8, -12]), a, add(lerp(a, b, 0.25), [-14, 6]), m, add(m, [8, 12]), add(m, [-8, 14]), add(m, [-3, -4]), b, b8.A([-6, 12]), b8.A([-20, 0]), b8.A([-2, -14]), b8.A([14, 6])]; f.line(L, 3, INK, { op: 0.8 }); f.line(L, 1.4, '#cfcab8'); f.line([add(m, [-8, 14]), add(m, [-16, 40]), add(m, [-10, 62])], 1.4, '#cfcab8', { op: 0.9 }); f.part(ell(add(m, [2, 6]), 9, 6.5, 0.6, 10), { fill: '#86613c', shadow: '#3a2716', light: '#b08a5c', shade: 0.4, inkW: 1.4, inkHeavy: 2, cast: false }); }

  // the dead one, on its back on the water: feet in the air, wings loose, the wash going round it
  f.bone('dead'); { const c = [486, 762]; const q = frame(c, 0.06, 1); for (const [p, a, l] of [[[-14, 2], 2.9, 52], [[-14, 4], 2.75, 46], [[-12, 6], 2.6, 38], [[14, 4], 0.3, 50], [[14, 5], 0.46, 42], [[12, 7], 0.62, 32]]) feather(q([p])[0], a, l, 11, '#2b2e35', { split: true });
    const by = q([[-34, 2], [-24, -9], [-6, -15], [14, -13], [30, -8], [44, -10], [54, -4], [50, 5], [34, 7], [10, 11], [-18, 10]]); f.part(by, { fill: '#454951', shadow: '#12151a', light: '#8a949c', shade: 0.4, inkW: 1.5, inkHeavy: 2.4, cast: false }); for (let i = 0; i < 12; i++) { const p = q([[rnd(f, -26, 34), rnd(f, -10, 4)]])[0]; f.stroke([p, add(p, [-7, -3])], 1.8, i % 2 ? '#12151a' : '#98a2a9', { op: 0.7 }); }
    f.flat(q([[52, -5], [62, -1], [70, 3], [62, 4], [52, 3]]), '#3f424a', { stroke: INK, sw: 1.4 }); f.line(q([[42, -5], [46, -1]]), 1.6, INK); f.line(q([[46, -5], [42, -1]]), 1.6, INK); // the eye shut
    for (const [x, d] of [[-8, -5], [2, 4]]) { const p = q([[x, -12], [x + d * 0.4, -26], [x + d + 3, -36]]); f.line(p, 4.4, INK); f.line(p, 2, '#4b4e55'); const a = p[2]; f.flat([a, add(a, [d - 8, -7]), add(a, [d, -10]), add(a, [d + 6, -5])], '#3a3c44', { stroke: INK, sw: 1.2 }); }
    foamLine(f, [[420, 770], [470, 776], [540, 772], [566, 764]], 8, { op: 0.8 }); }

  // nearest: running on the water with a strip of sail
  f.bone('bird_11'); const b11 = bird(at[11], 1.22, -0.12, { lift: 0.4, col: '#3a3f49', far: [[22, -48], [46, -104]], fs: -1, near: [[-34, -40], [-92, -62]], nch: 42, gape: 0.5, ruff: 1.2, run: true, gap: 2, legs: [[-6, [-20, 24], [-26, 36]], [8, [18, 26], [24, 34]]] });
  f.bone('sail'); { const p = add(b11.feet[0], [4, -2]), q = v => v.map(z => [...add(p, z), z[2] || 0]);   // twisted tight at the leg it is caught on, spread on the water behind
    const sl = q([[6, -8], [-8, -12], [-26, -4], [-46, -8], [-74, -2], [-104, -4], [-140, 4, 1], [-126, 9, 1], [-146, 17, 1], [-112, 18], [-84, 25, 1], [-62, 17], [-38, 21, 1], [-22, 11], [-4, 9], [8, 2]]); f.part(sl, { fill: '#9a9684', shadow: '#4c4a44', light: '#cbc6b2', shade: 0.4, tex: 'weave626', texOp: 0.5, inkW: 1.6, inkHeavy: 2.8 });
    clipDraw(f, sl, () => { for (const [a, b, c] of [[[-2, -10], [-20, 0], [-44, 6]], [[-10, 4], [-34, 0], [-70, 6]], [[-40, -8], [-66, 8], [-90, 22]], [[-86, -4], [-104, 8], [-120, 16]]]) { f.stroke(q([a, b, c]), 5, '#3c3a36', { op: 0.8 }); f.stroke(q([a, b, c].map(z => [z[0] + 1, z[1] - 4])), 3, '#d8d3be', { op: 0.6 }); } });
    f.line(q([[-30, -3], [-70, 2], [-128, 7]]), 1.4, '#4c4a44', { dash: '5 4' }); f.stroke(q([[-140, 4], [-160, 8], [-172, 4]]), 2.6, '#9a9684'); f.flat(q([[-146, 16], [-122, 8], [-112, 14], [-124, 20]]), '#241f1c', { op: 0.7 });
    f.line(q([[-6, -13], [4, -6], [10, 4]]), 5, INK); f.line(q([[-6, -13], [4, -6], [10, 4]]), 2.6, '#b9b4a0'); foamLine(f, q([[-150, 20], [-90, 26], [-30, 20]]), 7, { op: 0.8 }); }

  // what their feet kick up, and the wash in front
  f.bone('water');
  for (const [b, i, h] of [[b7, 1, 22], [b9, 0, 18], [b9, 1, 20], [b10, 0, 20], [b10, 1, 22], [b11, 0, 20], [b11, 1, 22]]) { const p = add(b.feet[i], [2, 8]); jet(f, p, h, -14, 4.5); jet(f, add(p, [7, 1]), h * 0.8, 12, 4); foamLine(f, [[p[0] - 26, p[1] + 3], [p[0], p[1] + 5], [p[0] + 26, p[1] + 2]], 8); }
  foamLine(f, [[120, 772], [190, 778], [286, 774], [350, 778]], 10); foamLine(f, [[60, 754], [96, 758], [140, 754]], 7, { op: 0.7 });
  for (let i = 0; i < 22; i++) { const q = [70 + f.r() * 470, 560 + f.r() * 170], r = rnd(f, 1, 2.6); f.flat([[q[0] - r * 2, q[1] + r], [q[0], q[1] - r * 0.6], [q[0] + r * 2.4, q[1] - r]], '#dfe6e4', { op: 0.75 }); }
  return require('./kit_foe3').tidy(f);
}
module.exports = { build: stormPetrels, heroes: [{ key: 'storm_petrels', name: 'Storm Petrels', tier: 'small', w: W, h: H, flip: true, build: stormPetrels }] };
