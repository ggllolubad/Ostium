'use strict';
// Open Book (el-p2, 2026-12-22). The choir of a ruined church by moonlight. A grimoire as wide as his arms lies open on a stone desk; from its right side he lifts one great leaf over by its edge
// -> on the page he leaves the course before burns down to nothing much; from the page he lays bare the next one stands up, and lights him.
// Anchor: the gutter. Layers: choir -> him -> desk -> book -> what rises left and right -> leaf in mid turn -> his hand on its edge.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), EL = require('../parts_el'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_turn_the_page', { land: [520, 340], course }), pv = E6.PREV[course], cl = M.CC[course][3]; E6.ruinChoir(C);
  const S0 = [470, 372], S1 = [470, 530], w = 296, a = [590, 156], b = [622, 286], g = [606, 226];
  const m = M.mage(C, { torso: 20, head: 0 }, { at: [946, 510], scale: 1.16, mirror: true, course }, { f: { to: [g[0] + 26, g[1] + 6], grip: -80, bend: -1, len: 1.36 }, n: { to: [806, 470], open: true, spread: 0.6, curl: 0.2, wrist: 14, bend: 1, len: 1 } });
  PV.halo(C, [860, 260], 300, 0.4, '#0a0c14'); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [650, 380], 460, 1, cl), { op: 0.95, edge: [18, -6] }); m.eye();
  E6.stoneBlock(C, [150, 800, 352], [96, 850, 582]); const T = E6.grimoire(C, S0, S1, w, { tone: [M.CC[pv][1] === '#fff' ? '#e4d6b2' : '#dccdaa', '#ece0be'] }), pL = T.Q(-1, 0.56, 0.44), pR = T.Q(1, 0.6, 0.5);
  E6.script(C, T, -1, 0.12, 0.94, 0.06, 0.26, 2, { seed: 5 }); E6.script(C, T, -1, 0.12, 0.94, 0.72, 0.96, 3, { seed: 7 }); E6.script(C, T, 1, 0.12, 0.94, 0.06, 0.26, 2, { seed: 9 }); E6.script(C, T, 1, 0.12, 0.94, 0.76, 0.96, 2, { seed: 11 });
  for (const [cs, p] of [[pv, pL], [course, pR]]) for (const q of EL.runePts(cs, p, 88, { sx: 1.7, sy: 0.7 })) C.raw(`<path d="M${q.map(e => e.map(f).join(',')).join('L')}" stroke="#2a1a10" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="0.85"/><path d="M${q.map(e => e.map(f).join(',')).join('L')}" stroke="${cs === 'void' ? '#a274e0' : M.CC[cs][0]}" stroke-width="3.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`);
  const up = (cs, p, z, seed) => cs === 'water' ? E6.wellUp(C, p, z, { seed }) : E6.risen(C, cs, p, z, { seed }); up(pv, pL, 112, 6); up(course, pR, course === 'water' ? 132 : 150, 4);
  const Lf = E6.leafUp(C, T, a, b, { l0: M.CC[pv][3], l1: cl, bulge: 26 }); { let s = ''; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const p = Lf.at(0.26 + i * 0.075, 0.18 + j * 0.16), e = Lf.at(Math.min(1, 0.26 + i * 0.075 + 0.05), 0.18 + j * 0.16); if ((i * 5 + j * 3) % 7 === 0) continue; s += `M${p.map(f).join(',')}Q${f((p[0] + e[0]) / 2 + 3)},${f((p[1] + e[1]) / 2 - 2)} ${e.map(f).join(',')}`; } C.raw(`<path d="${s}" stroke="#4a3826" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.6"/>`); }
  m.top('f', ['fore', 'hand']); m.veins('f'); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
