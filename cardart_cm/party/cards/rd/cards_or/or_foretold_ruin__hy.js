'use strict';
// Foretold Ruin (OC, 2026-12-23). A meadow by an old watch tower. She holds up a small painted panel: on it a tower breaks and comes down on a foe -> behind it the real tower is coming down on the real foe in the very same shape.
// Anchor: the panel. Layers: sky, woods, meadow -> real foe, real tower -> her, panel, her fingers over its edge.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_foretold_ruin', { land: [800, 260] }), r = rng(6), lit = '#ffecc0', hz = 372;
  A2.sky(C, hz + 10, '#4478a0', '#f0dcb8'); PV.halo(C, [980, 60], 460, 0.85, '#fff0c4');
  for (const [x, y, w, h] of [[640, 80, 170, 18], [880, 150, 220, 15], [420, 180, 190, 14], [180, 60, 200, 20], [1040, 230, 170, 12]]) for (const [dx, dy, k, c] of [[-0.4, 0.2, 0.7, '#fff4dc'], [0.3, -0.3, 0.8, '#fff8e8'], [0, 0.5, 1, '#8c98a4']]) C.raw(`<ellipse cx="${f(x + dx * w)}" cy="${f(y + dy * h)}" rx="${f(w * k * 0.7)}" ry="${f(h * k)}" fill="${c}" opacity="0.5" ${SOFT}/>`);
  // far hills and a wood's edge
  path(C, S([[-20, 350], [160, 318], [340, 340], [560, 306], [760, 334], [940, 312], [1140, 338], [1140, 400], [-20, 400]], 0.7), '#8c9c98', 'stroke="#4c5c5c" stroke-width="2.5"');
  for (let i = 0; i < 120; i++) { const x = i * 9.6 - 10, h = 20 + 16 * Math.sin(i * 0.31) + r() * 12; C.raw(`<ellipse cx="${f(x)}" cy="${f(hz - h * 0.4)}" rx="${f(11 + r() * 7)}" ry="${f(h * 0.7)}" fill="${['#5c7058', '#4c6050', '#6c7c5c'][i % 3]}" stroke="#2c3c30" stroke-width="1.6"/>`); }
  body(C, `M-20,${hz}L1140,${hz - 4}V640H-20Z`, { col: '#8c9850', dark: '#3c4a28', lite: '#e8e0a0', w: 3, r: 26, sh: [0, -8], inside: () => { for (let i = 0; i < 620; i++) { const t = Math.pow(r(), 0.7), y = hz + 4 + t * 236, x = r() * 1120, h = 3 + t * 13; line(C, [[x, y], [x + (r() - 0.5) * h, y - h]], 1 + t * 1.6, ['#5c7038', '#b4b468', '#74843c'][i % 3], 0.75); } for (let i = 0; i < 60; i++) { const t = r(), y = hz + 14 + t * 220, x = r() * 1120; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.4 + t * 2.4)}" fill="${['#fff4d8', '#e8c050', '#c86c5c'][i % 3]}" stroke="#3c4420" stroke-width="1"/>`); } } });
  for (let i = 0; i < 150; i++) { const x = r() * 1120, h = 7 + r() * 10; line(C, [[x, hz + 5], [x + (r() - 0.5) * 9, hz + 4 - h]], 2.2, ['#5c7038', '#8c9850', '#4c6038'][i % 3], 0.9); }
  // the real one
  C.g('translate(528,-22) scale(1.16)', C2 => { G.ruinFoe(C2, { lit }); G.towerRuin(C2, { lit }); });
  // her
  const o = { at: [150, 412], scale: 1.06, torso: 2, head: 2, lit: { dx: -5, dy: 3, rim: lit } }, pw = 232, ph = 262, pc = [398, 246], pa = 3, Zp = frame(pc, pa);
  const OV = Object.assign({}, Q.HANDS.hook, { thumb: { d: 34, seg: [26, 18], b: [30] } });
  const R0 = Q.seer(C, o, { n: { to: Zp(-pw / 2 + 12, 46), hand: 'hook', a: -4, fg: OV, dir: [-0.4, 1] }, f: { to: Zp(-34, ph / 2 - 8), hand: 'hook', abs: -72, fg: OV, dir: [0.2, 1] } });
  R0.wrap(() => { R0.arm('f'); R0.body();
  G.panel(C, pc, pw, ph, pa, C2 => { C2.g('translate(-104,-128) scale(0.4,0.47)', C3 => { path(C3, 'M-40,-20H580V640H-40Z', lg(C3, [[0, '#ecb430'], [0.7, '#ffe888']], 0, 0, 0, 480)); path(C3, S([[-40, 470], [120, 440], [300, 462], [580, 430], [580, 640], [-40, 640]], 0.6), '#5c7440', 'stroke="#24301c" stroke-width="6"'); G.ruinFoe(C3, { lit: '#ffe0a0' }); G.towerRuin(C3, { lit: '#fff0c8', dust: false }); }); });
  R0.arm('n'); R0.over('f', ['index', 'middle', 'ring', 'little']); });
  return C.svg();
};
