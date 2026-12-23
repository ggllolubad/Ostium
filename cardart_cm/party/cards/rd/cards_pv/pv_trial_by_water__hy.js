'use strict';
// Trial by Water. OBJECT: a see-saw ducking stool over black water, the long beam rising across the whole card.
// Chain: a forked post on the bank -> an iron pin through both its cheeks and the beam -> the tail held down by a taut
// rope to a stake -> from the beam's far end one iron eye, a plumb chain, a ring, four chains -> a heavy oak chair, empty,
// its iron waist-bar shut across the arms, weed hanging from it, running wet -> its drops fall plumb onto the water ->
// each at the centre of its rings.
// 3D: seen from the bank, a little above the water. The chair is turned three-quarter; every part of it comes from one box
// projection (right = across the seat, back = away from us). The ring hangs over the middle of the seat.
// Layers: far water mist -> water -> far bank reeds -> far cheek -> beam -> near cheek, pin, braces -> bank -> stake, rope
// -> chain, back chains -> chair back to front -> bar -> weed -> front chains -> drops -> rings.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_trial_by_water', { land: [830, 470] }), r = A.rng11(31), W = A.PAL.wood; A.marsh(C, { seed: 9, sky: ['#16202a', '#6a7c80'], water: ['#5c7074', '#0c1418'], tree: '#1c2828', gy: 384 }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0c141a" opacity="0.34"/>'); A.halo(C, [760, 330], 300, 0.4, '#c8dce0');
  const Dp = (q, c = true) => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const wetW = { base: '#4e4234', dark: '#1a130c', lite: '#8e8270', edge: '#cfd8dc' }, oldW = { base: '#5e4630', dark: '#22160c', lite: '#96785a', edge: '#c0a482' };
  // ---- the water: black, a cold sheen lying on it in broken strokes, going off into mist with no far line
  { const id = 'tw' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1218" stop-opacity="0"/><stop offset="0.35" stop-color="#0a1016" stop-opacity="0.9"/><stop offset="1" stop-color="#05080b"/></linearGradient>`);
    C.raw(`<rect x="0" y="400" width="1120" height="212" fill="url(#${id})"/>`);
    for (let i = 0; i < 90; i++) { const t = Math.pow(r(), 1.4), y = 452 + t * 156, x = 360 + r() * 760, w = 14 + t * 60 * r() + 10, cl = Math.max(0, 1 - Math.abs(x - 830) / 420); C.raw(`<path d="M${f(x - w)},${f(y)}Q${f(x)},${f(y + 2 + t * 3)} ${f(x + w)},${f(y)}" stroke="#7ea4b8" stroke-width="${f(0.8 + t * 1.6)}" fill="none" opacity="${f(0.06 + 0.26 * cl * r() + 0.08 * t)}" stroke-linecap="round"/>`); } }
  // ---- the beam and its post
  const pv = [292, 214], an = -14.5 * Math.PI / 180, u = [Math.cos(an), Math.sin(an)], n = [-u[1], u[0]], B = (t, o = 0) => [pv[0] + u[0] * t + n[0] * o, pv[1] + u[1] * t + n[1] * o];
  const t0 = -286, t1 = 580, post = (dx, top, w, pal, sd) => A.fbar(C, [[pv[0] + dx, top], [pv[0] + dx + 1, 330], [pv[0] + dx - 1, 450], [pv[0] + dx, 572]], [w * 0.92, w, w * 1.04, w * 1.1], { pal, t: 9, down: [1, 0.1], grain: 12, dents: 3, seed: sd });
  post(30, 166, 40, { base: '#3c2d1f', dark: '#140c06', lite: '#5e4a36', edge: '#7e6850' }, 4);
  A.fbar(C, [B(t0), B(t0 * 0.5), B(0), B(200), B(400), B(t1)], [44, 43, 42, 37, 32, 27], { pal: oldW, t: 10, grain: 16, dents: 7, seed: 3 });
  for (const [t, w] of [[t0 + 26, 48], [150, 44], [t1 - 34, 34]]) { A.fbar(C, [B(t, -w / 2 - 1), B(t, w / 2 + 8)], 13, { pal: A.PAL.iron, t: 0 }); A.rivet(C, B(t, -w * 0.25), 3.4); A.rivet(C, B(t, w * 0.28), 3.4); }
  for (const [t, o, L] of [[-190, -4, 70], [60, 6, 60], [262, -3, 80], [440, 4, 50]]) { const a = B(t, o), b = B(t + L, o + 2); C.raw(`<path d="M${a.map(f)}L${B(t + L * 0.5, o + 2.6).map(f)}L${b.map(f)}" stroke="#120a05" stroke-width="2.4" fill="none" opacity="0.8"/>`); }
  // braces from the post's foot, housed into it, then the near cheek and the pin through everything
  for (const [a, b, sd] of [[[178, 580], [272, 424], 5], [[414, 580], [312, 424], 6]]) A.fbar(C, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], [25, 25, 24], { pal: oldW, t: 6, grain: 7, seed: sd });
  post(-12, 158, 46, oldW, 9);
  C.raw(`<circle cx="${pv[0] - 10}" cy="${pv[1]}" r="21" fill="#2c3034" stroke="${INK}" stroke-width="3"/><circle cx="${pv[0] - 12}" cy="${pv[1] - 2}" r="17" fill="none" stroke="#7c848c" stroke-width="1.8" opacity="0.8"/>`); A.rivet(C, [pv[0] - 10, pv[1]], 11.5, '#7a828a'); C.raw(`<path d="M${pv[0] - 10},${pv[1] + 21}q-3,22 1,44" stroke="#8a4a22" stroke-width="7" opacity="0.4" fill="none" filter="url(#soft)"/>`);
  for (const y of [178, 268]) { A.fbar(C, [[pv[0] - 37, y], [pv[0] + 13, y]], 11, { pal: A.PAL.iron, t: 3 }); A.rivet(C, [pv[0] - 28, y], 3.4); A.rivet(C, [pv[0] + 4, y], 3.4); }
  // ---- the bank: wet mud and turf, rounding into the water; reeds
  { const top = [[-20, 548], [60, 536], [150, 544], [240, 552], [330, 548], [410, 556], [470, 574], [510, 596], [530, 620]], id = 'bk' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3228"/><stop offset="1" stop-color="#120e0a"/></linearGradient>`);
    C.raw(`<path d="${K.smooth(top.concat([[530, 660], [-20, 660]]), true, 0.5)}" fill="url(#${id})" stroke="#0a0806" stroke-width="2.4"/>`);
    for (const [x, rx] of [[288, 90], [178, 40], [414, 40]]) C.raw(`<ellipse cx="${x}" cy="566" rx="${rx}" ry="10" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
    for (let i = 0; i < 90; i++) { const x = r() * 480, y = 548 + r() * 20 + Math.max(0, x - 380) * 0.22, h = 9 + r() * 17, b = (r() - 0.5) * 14; C.raw(`<path d="M${f(x)},${f(y)}q${f(b * 0.3)},${f(-h * 0.6)} ${f(b)},${f(-h)}" stroke="${['#4c5238', '#5e6444', '#33382a'][i % 3]}" stroke-width="${f(1.4 + r() * 1.4)}" fill="none" stroke-linecap="round"/>`); }
    C.raw(`<path d="M440,566Q490,584 516,606" stroke="#8fb0c0" stroke-width="2" fill="none" opacity="0.5"/>`);
    for (let i = 0; i < 9; i++) { const x = 486 + i * 9 + r() * 6, h = 60 + r() * 70, b = (r() - 0.3) * 26; C.raw(`<path d="M${f(x)},612Q${f(x + b * 0.2)},${f(612 - h * 0.6)} ${f(x + b)},${f(612 - h)}" stroke="#23281c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${f(x)},612Q${f(x + b * 0.2)},${f(612 - h * 0.6)} ${f(x + b)},${f(612 - h)}" stroke="#5c6446" stroke-width="1.5" fill="none" stroke-linecap="round"/>`); } }
  // ---- the tail rope, taut to a stake
  { const tl = B(t0 + 26, 28), sk = [tl[0] + 10, 520]; A.fbar(C, [[sk[0] + 6, 486], [sk[0] + 3, 530], [sk[0], 584]], [21, 21, 16], { pal: oldW, t: 5, down: [1, 0.1], grain: 5, seed: 12 }); C.raw(`<ellipse cx="${f(sk[0] + 2)}" cy="582" rx="24" ry="6" fill="#120e0a"/>`);
    for (const d of [-2.5, 2.5]) S.rope(C, [[tl[0] + d, tl[1] - 48], [tl[0] + d, tl[1]], [tl[0] + 5 + d, 420], [sk[0] + d, 508]], 6.5);
    for (const y of [506, 514, 522]) S.rope(C, [[sk[0] - 9, y], [sk[0] + 4, y + 4], [sk[0] + 18, y]], 6.5); S.rope(C, [[sk[0] + 14, 522], [sk[0] + 24, 546], [sk[0] + 20, 574], [sk[0] + 36, 582]], 5.5); }
  // ---- the eye, the plumb chain, the ring
  const e = B(t1 - 34, 24), rg = [e[0], e[1] + 52]; C.raw(`<path d="M${f(e[0])},${f(e[1] - 8)}v12" stroke="${INK}" stroke-width="10"/><path d="M${f(e[0])},${f(e[1] - 8)}v12" stroke="#80868c" stroke-width="6"/><circle cx="${f(e[0])}" cy="${f(e[1] + 10)}" r="9" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="${f(e[0])}" cy="${f(e[1] + 10)}" r="9" fill="none" stroke="#80868c" stroke-width="4.4"/>`);
  A.chainLinks(C, [[e[0], e[1] + 10], [rg[0], rg[1] - 6]], { lk: 13, w: 4.6 });
  // ---- the chair: a box projection: x across the seat, y up, z toward us; origin = middle of the seat
  const O = [rg[0], rg[1] + 252], X = [0.93, 0.13], Z = [-0.52, 0.3], pt = (x, y, zz) => [O[0] + x * X[0] + zz * Z[0], O[1] + x * X[1] + zz * Z[1] - y];
  const w2 = 87, d2 = 66, bh = 164, ah = 66, lg = 74;
  const chain = (a, b) => A.chainLinks(C, [a, b], { lk: 11, w: 3.8 }), beam3 = (a, b, w, sd = 1, t = 6) => A.fbar(C, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], w, { pal: wetW, t, grain: 5, dents: 1, seed: sd });
  chain(rg, pt(-w2, bh - 8, -d2)); chain(rg, pt(w2, bh - 8, -d2));
  // back legs, back posts, slats
  beam3(pt(-w2, -2, -d2), pt(-w2, -lg, -d2), 15, 2); beam3(pt(w2, -2, -d2), pt(w2, -lg, -d2), 15, 3);
  for (const [y, h, sd] of [[126, 30, 5], [86, 26, 6], [48, 26, 7]]) A.fbar(C, [pt(-w2, y, -d2), pt(0, y + (y > 100 ? 7 : 0), -d2), pt(w2, y, -d2)], h, { pal: wetW, t: 5, grain: 7, dents: 2, seed: sd });
  beam3(pt(-w2, 0, -d2), pt(-w2, bh, -d2), 18, 8); beam3(pt(w2, 0, -d2), pt(w2, bh, -d2), 18, 9);
  // far arm (right), seat planks, near arm
  beam3(pt(w2, 0, d2), pt(w2, ah, d2), 15, 10); A.fbar(C, [pt(w2, ah, -d2), pt(w2, ah + 2, 0), pt(w2, ah, d2 + 10)], 17, { pal: wetW, t: 6, grain: 4, seed: 11 });
  { const id = 'se' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3f32"/><stop offset="1" stop-color="#8c8474"/></linearGradient>`); const q = [pt(-w2 - 4, 4, -d2), pt(w2 + 4, 4, -d2), pt(w2 + 4, 4, d2 + 4), pt(-w2 - 4, 4, d2 + 4)];
    C.cel(Dp(q), `url(#${id})`, { w: 3, tone: 0.15, hatch: 0, rough: false }); for (const x of [-26, 26]) C.raw(`<path d="${Dp([pt(x, 4, -d2), pt(x, 4, d2 + 4)], false)}" stroke="#0e0a06" stroke-width="3"/>`);
    for (let i = 0; i < 6; i++) { const x = -60 + r() * 120, zz = -40 + r() * 70; C.raw(`<path d="${Dp([pt(x - 14, 4, zz), pt(x + 12, 4, zz + 3)], false)}" stroke="#d8ecf6" stroke-width="2.2" opacity="0.6" stroke-linecap="round"/>`); }
    A.fbar(C, [pt(-w2 - 4, -4, d2 + 4), pt(0, -4, d2 + 4), pt(w2 + 4, -4, d2 + 4)], 19, { pal: wetW, t: 4, grain: 8, seed: 13 }); }
  beam3(pt(w2, -12, d2), pt(w2, -lg, d2), 16, 14); beam3(pt(-w2, -12, d2), pt(-w2, -lg, d2), 16, 15);
  A.fbar(C, [pt(-w2, -46, d2), pt(w2, -46, d2)], 11, { pal: wetW, t: 4, grain: 4, seed: 16 });
  beam3(pt(-w2, 4, d2), pt(-w2, ah, d2), 16, 17); A.fbar(C, [pt(-w2, ah, -d2), pt(-w2, ah + 2, 0), pt(-w2, ah, d2 + 10)], 19, { pal: wetW, t: 6, grain: 4, seed: 18 });
  // the iron waist-bar: a flat strap bowed forward across the arms, hinged at one, hasped and padlocked at the other
  { const bar = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 - 1; bar.push(pt(w2 * t, ah + 12, d2 - 18 + 30 * (1 - t * t))); } A.fbar(C, bar, 17, { pal: { base: '#727a82', dark: '#23282d', lite: '#ccd6de', edge: '#eef4f8' }, t: 4, dents: 5, seed: 20 }); A.rivet(C, bar[0], 7); A.rivet(C, bar[12], 6);
    const lk = [bar[12][0] - 2, bar[12][1] + 8]; C.raw(`<path d="M${f(lk[0] - 6)},${f(lk[1] + 8)}v-7a6,6 0 0 1 12,0v7" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${f(lk[0] - 6)},${f(lk[1] + 8)}v-7a6,6 0 0 1 12,0v7" stroke="#a8b0b8" stroke-width="3" fill="none"/><rect x="${f(lk[0] - 11)}" y="${f(lk[1] + 7)}" width="22" height="19" rx="3" fill="#565c62" stroke="${INK}" stroke-width="2.6"/><path d="M${f(lk[0])},${f(lk[1] + 13)}v7" stroke="#0c0e10" stroke-width="3" stroke-linecap="round"/>`);
    // pondweed caught on the bar, the arm and the seat's edge: limp strands, clinging leaves
    const weed = (p, L, k, sd) => { const q = A.rng11(sd); for (let i = 0; i < k; i++) { const x = p[0] + (i - (k - 1) / 2) * 5 + q() * 4, l = L * (0.55 + q() * 0.5), b = (q() - 0.5) * 12, d = `M${f(x)},${f(p[1] - 5)}q${f(b)},${f(l * 0.5)} ${f(b * 0.2)},${f(l)}`; C.raw(`<path d="${d}" stroke="#10160c" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${['#4a5c34', '#5c6e3c', '#3c4c2c'][i % 3]}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#b8cc98" stroke-width="1" fill="none" opacity="0.6" transform="translate(-1,0)"/>`); for (let j = 1; j < 4; j++) { const t = j / 4, s = q() < 0.5 ? 1 : -1; C.raw(`<path d="M${f(x + b * t * 0.8)},${f(p[1] + l * t)}q${f(8 * s)},2 ${f(11 * s)},${f(10 + q() * 6)}" stroke="#4e6036" stroke-width="3.4" fill="none" stroke-linecap="round"/>`); } } };
    weed(bar[4], 84, 5, 3); weed(bar[6], 56, 4, 8); weed(pt(w2, ah, d2 + 6), 62, 3, 5); weed(pt(-30, -8, d2 + 4), 66, 4, 7); weed(pt(-w2, bh - 20, -d2), 50, 2, 6); }
  chain(rg, pt(-w2, ah + 10, d2 - 4)); chain(rg, pt(w2, ah + 10, d2 - 4));
  C.raw(`<circle cx="${f(rg[0])}" cy="${f(rg[1])}" r="13" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="${f(rg[0])}" cy="${f(rg[1])}" r="13" fill="none" stroke="#868e96" stroke-width="5.6"/><path d="M${f(rg[0] - 9)},${f(rg[1] - 9)}A13,13 0 0 1 ${f(rg[0] + 6)},${f(rg[1] - 12)}" stroke="#eef4f8" stroke-width="1.8" fill="none"/>`);
  // ---- drops, plumb from the legs and the seat's edge, and each one's rings where it lands
  const feet = [pt(-w2, -lg, d2), pt(w2, -lg, d2), pt(-w2, -lg, -d2), pt(w2, -lg, -d2)], lands = [];
  const fall = (p, yW, ys, big) => { for (const [y, rr] of ys) A.waterDrop(C, [p[0], p[1] + y], rr, [0, 1], { op: 0.95 }); lands.push([p[0], yW, big]); };
  fall([feet[0][0], feet[0][1] + 6], 584, [[2, 5]], 1); fall([feet[1][0], feet[1][1] + 6], 590, [[4, 4], [22, 5.4]], 1.15); fall([feet[3][0], feet[3][1] + 6], 560, [[3, 4], [30, 4.6]], 0.75);
  for (const [x, y, k] of lands) { for (const [R, o, sw] of [[13, 0.95, 2.6], [32, 0.75, 2.4], [60, 0.5, 2], [96, 0.28, 1.6]]) C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R * k)}" ry="${f(R * k * 0.24)}" fill="none" stroke="#bfe0f0" stroke-width="${sw}" opacity="${o}"/><path d="M${f(x - R * k * 0.8)},${f(y + R * k * 0.17)}A${f(R * k)},${f(R * k * 0.24)} 0 0 0 ${f(x + R * k * 0.6)},${f(y + R * k * 0.2)}" stroke="#04070a" stroke-width="${sw}" fill="none" opacity="0.6" transform="translate(0,3)"/>`); A.splashSmall(C, [x, y], 0.8 * k, { seed: Math.round(x) }); }
  return C.svg();
};
