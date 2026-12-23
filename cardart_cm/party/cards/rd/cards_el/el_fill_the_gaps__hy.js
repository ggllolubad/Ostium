'use strict';
// Infill (repair 2026-12-22). A glazier's shop: the foe stands leaded up like a church window from neck to hem, five of its panes already alight, each with another course -> he sets the sixth and last piece, of his own course,
// into the one gap left over its breast and presses it home with the flat of his hand -> light runs out along the leads from it.
// Anchor: the empty pane's four corners on the foe's cloak; the piece is that same shape. Layers: shop -> foe -> leads and panes -> last piece -> its light -> him -> hand on the piece.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), X = require('../parts_el14'), { hy, f, smooth } = K;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_fill_the_gaps', { land: [640, 370], course }), cl = M.CC[course][3], c = E4.glazier(C, {}), k = 1.12, rest = M.COURSES.filter(x => x !== course);
  PV.halo(C, [740, 330], 360, 0.5, '#e0d8c0'); const F = PV.cloak(C, { spine: [[742, 616], [742, 520], [736, 420], [730, 330], [726, 280]], w: [128, 118, 112, 112, 46], k, face: -1, head: -6, L: [480, 160], lit: '#d8d4c4', eyes: 'wide', seed: 5, glow: 0.24, far: { el: [558, 452], wr: [540, 528], hand: 'open' }, near: { el: [912, 440], wr: [948, 516], hand: 'open' } });
  const rows = [1, 8, 14.5, 21, 27], cols = [-1.02, -0.36, 0.3, 1.02], hole = '2,2', lit = { '3,1': rest[0], '2,0': rest[1], '1,1': rest[2], '0,2': rest[3], '1,0': rest[4] }, pane = E4.leaded(C, F, rows, cols, lit, { k: 0.95, hole, seed: 7 });
  const q = pane(2, 2), m = [0, 1].map(i => q.reduce((a, p) => a + p[i], 0) / 4); E.eyes(C, F, k);
  // light runs out along the leads round the gap
  M.light(C, course, m, 170, 0.9); C.raw(`<path d="M${q.map(e => e.map(f).join(',')).join('L')}Z" fill="#060404" opacity="0.92"/>`); { const col = course === 'void' ? '#a874f0' : M.CC[course][0], d = [q, pane(3, 2), pane(2, 1), pane(1, 2)].map(p => 'M' + p.map(e => e.map(f).join(',')).join('L') + 'Z').join(''); C.raw(`<path d="${d}" fill="none" stroke="${col}" stroke-width="16" opacity="0.6" filter="url(#soft)"/><path d="${d}" fill="none" stroke="${M.CC[course][1]}" stroke-width="3" opacity="0.85"/>`); }
  const t = -11 * Math.PI / 180, pc = q.map(p => { const x = (p[0] - m[0]) * 0.98, y = (p[1] - m[1]) * 0.98; return [m[0] - 46 + x * Math.cos(t) - y * Math.sin(t), m[1] + 6 + x * Math.sin(t) + y * Math.cos(t)]; }), lx = pc.slice().sort((a, b) => a[0] - b[0]).slice(0, 2), g = [(lx[0][0] + lx[1][0]) / 2, (lx[0][1] + lx[1][1]) / 2 + 12];
  const R = M.mage(C, { torso: 8, head: 2 }, { at: [286, 660], scale: 1.36, course, legs: null }, { n: { to: [g[0] - 8, g[1]], grip: 84, bend: 1, len: 1.05 } });
  R.draw({ near: false }); 
  R.eye(); C.raw(`<path d="M${pc.map(e => [e[0] + 6, e[1] + 9].map(f).join(',')).join('L')}Z" fill="#000" opacity="0.55" filter="url(#soft)"/>`); E4.glassPane(C, pc, course); C.raw(`<path d="M${pc.map(e => e.map(f).join(',')).join('L')}Z" fill="none" stroke="#0a0806" stroke-width="5" stroke-linejoin="round"/><path d="M${pc.map(e => e.map(f).join(',')).join('L')}Z" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round" opacity="0.8"/>`);
  R.top('n'); R.veins('n');
  return C.svg();
});
module.exports.courses = true;
