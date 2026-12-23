'use strict';
// Knucklebones (OA, 2026-12-22). A lowered drawbridge at evening, seen from the height of its planks. Her hand has just thrown -> four knucklebones come bouncing over the boards, huge, up to a foe's boots -> it stops with its axe up and looks down at them.
// Anchor: the bones. Layers: sky, hill, bank, moat -> planks -> far bones' dust -> foe -> bones -> her arm in from the right.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Y = require('../parts_x2'), B = require('../parts_bm'), U = require('../parts_du2'), Q = require('../parts_or4'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_knucklebones', { land: [560, 500] }), r = rng(9), lit = '#ffc080', hz = 404, vx = 420;
  A2.sky(C, hz, '#34406c', '#f4a468'); PV.halo(C, [610, 372], 420, 0.95, '#ffcc80'); C.raw('<circle cx="612" cy="366" r="44" fill="#ffe8a8"/>');
  for (const [x, y, w] of [[180, 90, 190], [480, 150, 170], [760, 84, 220], [1000, 190, 160], [660, 250, 200], [60, 250, 120]]) path(C, S([[x - w, y + 8], [x - w * 0.5, y - 9], [x, y - 15], [x + w * 0.5, y - 6], [x + w, y + 7], [x, y + 13]]), y > 180 ? '#ffb078' : '#b87078', `opacity="0.5" ${SOFT}`);
  // the land beyond: hills, the road, poplars, the far bank with its reeds
  path(C, S([[-20, 350], [120, 318], [300, 352], [520, 372], [700, 350], [880, 310], [1010, 326], [1140, 296], [1140, 430], [-20, 430]], 0.7), '#74586c', 'stroke="#3c2a3c" stroke-width="2.6"'); path(C, S([[-20, 384], [200, 368], [420, 386], [640, 382], [860, 366], [1140, 372], [1140, 440], [-20, 440]], 0.7), '#54465a', 'stroke="#2c1e30" stroke-width="2.6"');
  for (const [x, h] of [[716, 86], [750, 104], [788, 92], [118, 78], [88, 96]]) body(C, S([[x - 9, 380], [x - 12, 380 - h * 0.5], [x - 4, 380 - h * 0.9], [x + 1, 380 - h], [x + 6, 380 - h * 0.86], [x + 12, 380 - h * 0.45], [x + 8, 380]]), { col: '#3c3c44', dark: '#141218', lite: '#f0a870', w: 2.6, r: 5, sh: [x < 600 ? -5 : 5, 2] });
  // moat on both sides, below the bridge
  path(C, `M-10,${hz}H1130V640H-10Z`, lg(C, [[0, '#d89070'], [0.25, '#6c5068'], [1, '#1c1c30']], 0, hz, 0, 560)); for (let i = 0; i < 90; i++) { const y = hz + 4 + Math.pow(r(), 1.4) * 150, k = (y - hz) / 150, x = r() * 1120, w = 10 + 60 * k; line(C, [[x - w, y], [x, y - 1.5], [x + w, y]], 1.4 + 2.4 * k, r() < 0.5 ? '#ffc890' : '#241c34', 0.5); }
  for (let i = 0; i < 70; i++) { const x = r() * 1120, h = 10 + r() * 22; line(C, [[x, hz + 6], [x + 1, hz + 6 - h * 0.6], [x + (r() - 0.5) * 8, hz + 6 - h]], 2.4, '#2c2028', 0.9); }
  // the bridge: long planks running to the vanishing point, an iron strap across, the kerb beam either side
  const G = (x, d) => [vx + x * d, hz + 34 * d], deck = [G(-250, 1), G(250, 1), G(250, 9), G(-250, 9)];   // d 1 = its far end, larger = nearer
  path(C, PL(deck), lg(C, [[0, '#c08050'], [0.25, '#8c5c3c'], [1, '#5c3c2c']], 0, hz + 34, 0, 612), `stroke="${INK}" stroke-width="5"`);
  clip(C, PL(deck), () => { const N = 17; for (let i = 0; i < N; i++) { const x0 = -250 + 500 * i / N, x1 = x0 + 500 / N; path(C, PL([G(x0, 1), G(x1, 1), G(x1, 9), G(x0, 9)]), r() < 0.5 ? '#ffd8a0' : '#140a08', `opacity="${f(0.05 + r() * 0.16)}"`); line(C, [G(x0, 1), G(x0, 9)], 5, '#1c0e08'); line(C, [G(x0 + 1.6, 1.2), G(x0 + 1.6, 9)], 2, '#f0b880', 0.45); for (let j = 0; j < 7; j++) { const x = x0 + (0.15 + r() * 0.7) * 500 / N, d0 = 1.2 + r() * 4, d1 = d0 + 0.3 + r() * 1.1; line(C, [G(x, d0), G(x + 0.5, (d0 + d1) / 2), G(x, d1)], 1.2 + d0 * 0.45, '#2c160c', 0.6); } const d = 1.5 + r() * 3.6; line(C, [G(x0, d), G(x1, d)], 4, '#1c0e08', 0.9); }
    for (const d of [1.35, 3.0]) { const h = 0.09 * d; path(C, PL([G(-250, d), G(250, d), G(250, d + h * 1.7), G(-250, d + h * 1.7)]), '#4c4a54', `stroke="${INK}" stroke-width="3.4"`); line(C, [G(-250, d + 0.02), G(250, d + 0.02)], 2, '#ffd8b0', 0.7); for (let i = 0; i < 17; i++) { const z = G(-235 + i * 29.4, d + h * 0.85); C.raw(`<ellipse cx="${f(z[0])}" cy="${f(z[1])}" rx="${f(2.6 * d)}" ry="${f(1.3 * d)}" fill="#8c8890" stroke="${INK}" stroke-width="1.8"/>`); } } path(C, 'M-10,560H1130V640H-10Z', '#1c0e10', `opacity="0.35" ${SOFT}`); });
  for (const s of [-1, 1]) { body(C, PL([G(s * 250, 1), G(s * 262, 1), G(s * 262, 9), G(s * 250, 9)]), { col: '#6c4630', dark: '#1c0e08', lite: '#ffc890', w: 4, r: 4 }); // the lifting chain: an iron plate bolted on the kerb beam, a staple in it, the chain made fast to the staple
    const e = s > 0 ? G(256, 1.55) : G(-256, 1.5), t = s > 0 ? [1150, -40] : [-60, 120]; C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1] + 5)}" rx="26" ry="6" fill="#0c0406" opacity="0.6" ${SOFT}/>`); body(C, PL([[e[0] - 23, e[1] - 7], [e[0] + 23, e[1] - 7], [e[0] + 27, e[1] + 7], [e[0] - 27, e[1] + 7]]), { col: '#5c5a64', dark: '#17161c', lite: '#ffd8b0', w: 3.6, r: 3 }); for (const o of [-18, 18]) C.raw(`<circle cx="${f(e[0] + o)}" cy="${f(e[1])}" r="3" fill="#a8a4a8" stroke="${INK}" stroke-width="1.8"/>`);
    require('../parts_du').chain(C, [[e[0] + s * 4, e[1] - 20], L2([e[0], e[1] - 20], t, 0.5), t], { r: 9 }); for (const [w, c2] of [[9.5, INK], [4.6, '#8c8890']]) C.raw(`<path d="M${f(e[0] - 9)},${f(e[1] + 1)}V${f(e[1] - 12)}A9,10 0 0 1 ${f(e[0] + 9)},${f(e[1] - 12)}V${f(e[1] + 1)}" fill="none" stroke="${c2}" stroke-width="${w}" stroke-linecap="round"/>`); }
  // the foe, seen from its boots
  const fx = 300, fy = 516; C.raw(`<ellipse cx="${fx + 6}" cy="${fy + 4}" rx="150" ry="13" fill="#0c0406" opacity="0.7" ${SOFT}/>`);
  const Lm = { rim: '#ffb478' }; B.foeLeg(C, Lm, [fx - 34, 410], [fx - 42, 450], [fx - 46, fy - 26], 2, 0.8); B.foeLeg(C, Lm, [fx + 40, 410], [fx + 58, 446], [fx + 66, fy - 22], 2, 0.86);
  const M = Y.foe(C, [[fx + 4, 470], [fx - 2, 392], [fx - 2, 304], [fx + 14, 214], [fx + 34, 168]], 0.98, 1, { L: [612, 366], lit, eyes: 'open', seed: 7, head: 26, rimW: 4, glow: 0.34, shadow: false, near: { sh: [fx + 60, 246], el: [fx + 118, 322], wr: [fx + 184, 264], hand: 'open', drop: 0 } });
  Q.foeAxe(C, M, [fx - 52, 236], [fx - 146, 222], [fx - 138, 142], 0.98, -112, 84, { W: 66, sd: 1, back: 78 });
  // the bones, bouncing: each with the knock of dust where it last struck and the path it took
  const dust = (x, y, k) => { C.raw(`<ellipse cx="${x}" cy="${y}" rx="${70 * k}" ry="${10 * k}" fill="#0c0406" opacity="0.6" ${SOFT}/>`); for (const [a, b, z] of [[-52, -6, 18], [-34, -14, 15], [48, -7, 19], [30, -14, 13], [66, -3, 12]]) C.raw(`<ellipse cx="${x + a * k}" cy="${y + b * k}" rx="${z * k}" ry="${z * 0.6 * k}" fill="#f0c8a0" opacity="0.6" ${SOFT}/>`); for (const [a, l] of [[-155, 40], [-128, 30], [-52, 32], [-24, 42]]) { const t = a * U.D2; line(C, [[x + Math.cos(t) * 46 * k, y + Math.sin(t) * 22 * k], [x + Math.cos(t) * (46 + l) * k, y + Math.sin(t) * (22 + l) * k]], 3 * k, '#ffe0b0', 0.75); } };
  const arc = (q, w) => C.raw(`<path d="${A.ribD(q, [0.5, w * 0.4, w * 0.75, w], 30, 0, 3)}" fill="#fff0cc" opacity="0.42"/>`);
  // four real knucklebones, each no longer than her palm is wide: two still in the air, two just bounced
  const sh = (x, y, a, b) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#0c0406" opacity="0.6" ${SOFT}/>`); sh(712, 560, 44, 7); sh(560, 522, 26, 5); dust(462, 526, 0.36); dust(622, 588, 0.68);
  arc([[790, 372], [730, 380], [676, 440], [636, 530]], 10); arc([[800, 356], [690, 330], [600, 380], [562, 446]], 7); arc([[790, 340], [660, 290], [530, 370], [470, 494]], 5);
  const LT = [-0.6, -0.7, 0.3], tones = ['#1c140e', '#54452f', '#8f7f60', '#c2b490', '#efe6cc'];
  Q.bone3(C, [464, 510], 48, [22, -8, -24], { seed: 4, light: LT, ink: 3, tones });
  Q.bone3(C, [556, 458], 66, [42, -26, 38], { seed: 6, light: LT, ink: 3.2, tones });
  Q.bone3(C, [626, 556], 92, [26, 6, -10], { seed: 8, light: LT, ink: 4, tones });
  Q.bone3(C, [722, 470], 102, [16, -14, 28], { seed: 3, light: LT, ink: 4, tones });
  // her hand, close to us, just opened
  const R = Q.seer(C, { at: [1330, 560], scale: 3.7, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [884, 300], hand: 'open', a: -6, e: [1300, 330], dir: [0, 1] } }); R.wrap(() => R.arm('n'));
  return C.svg();
};
