'use strict';
// Painted Sky (EB, 2026-12-22). A great vaulted hall seen from just under its ceiling. On his back on a high scaffold he paints a storm of the course over the vault, brush at the plaster -> farther along, the storm has come loose and falls
// out of the painting -> on the foes on the floor seven metres down. Anchor: the brush's tip on the ceiling; the place where the storm lets go. Layers: hall -> storm -> fall, foes -> scaffold -> him.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_painted_sky', { land: [330, 300], course }), cl = M.CC[course][3], c = P.paintedVault(C, {});
  c.storm(course);
  const g = c.P(-1.62, 0, 9.3), t = c.V(0.4, 6.6);
  const mk = (x, z, o) => P.foe8(C, c, [x, z], { lit: cl, L: [t[0], 200], glow: 0.4, rimW: 2.6, alw: 2.2, eyes: 'wide', ...o });
  mk(-3.78, 9.6, { bend: [0, -4, -14, -34, -46], dy: [0, 0, 4, 12, 20], face: 1, head: -20, seed: 4, near: { sh: [-10, -244], el: [44, -310], wr: [30, -402], hand: 'open' }, far: { sh: [-60, -240], el: [-120, -180], wr: [-150, -100], hand: 'open' } });
  P.fadeIn(C, [t[0], t[1] - 36], [t[0] - 14, t[1] + 74], () => { P.pour8(C, course, [[t[0] - 90, t[1] - 44], [t[0] - 116, 220], [g[0] - 84, 440], [g[0] - 104, g[1]]], [[t[0] + 104, t[1] - 50], [t[0] + 34, 220], [g[0] + 60, 440], [g[0] + 84, g[1] + 4]], { k: 0.85, seed: 6, tear: 0.7, soft: 0.1 }); });
  P.land8(C, course, [g[0] - 8, g[1] + 2], 78, { seed: 5, e: 0.26 });
  const F1 = mk(-1.56, 9.15, { bend: [0, 2, 4, 14, 24], dy: [0, 4, 12, 26, 34], face: -1, head: -6, seed: 6, near: { sh: [50, -236], el: [148, -250], wr: [174, -350], hand: 'open' }, far: { sh: [-34, -232], el: [-116, -262], wr: [-112, -362], hand: 'open' } });
  E6.hit6(C, course, F1.H(-16, -164), 26, { dir: [0, 1], seed: 5, avoid: F1.eyesAt.map(q => [...q, 20]) }); E.eyes(C, F1, F1.k);
  mk(0.42, 9.5, { bend: [0, 8, 22, 44, 54], dy: [0, 2, 8, 18, 24], face: -1, head: -18, seed: 9, back: { arm: [[80, -244], [150, -286], [160, -384]], axe: [-50, 88, 66, -1, 50] }, far: { sh: [0, -240], el: [-74, -286], wr: [-104, -372], hand: 'open' } });
  // him on his back, head to the left
  c.scaffold(); const y = c.P(0, c.deck, 2.95)[1], k = 0.6, at = [890, y - 46];
  const tip = [752, 44], m = M.mage(C, { torso: 4, head: -6 }, { at, scale: k, rot: -90, course, bag: false }, { n: { to: [tip[0] + 24, tip[1] + 84], grip: -74, bend: -1, len: 1.05 }, f: { to: [at[0] - 10, at[1] - 44], bend: 1, open: true, spread: 0.3, len: 1 } });
  { const p = [618, y + 4]; C.raw(`<path d="M${p[0] - 21},${p[1] - 34}q-4,20 5,34h32q9,-14 5,-34Z" fill="#a87850" stroke="#14100c" stroke-width="3.2"/><ellipse cx="${p[0]}" cy="${p[1] - 34}" rx="21" ry="6.5" fill="${course === 'void' ? '#1a0a2c' : M.CC[course][0]}" stroke="#14100c" stroke-width="2.8"/>`); M.lick(C, course, [p[0], p[1] - 34], 20); }
  C.raw(`<ellipse cx="${at[0] - 10}" cy="${y + 2}" rx="210" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`); m.draw({ near: false });
  const w = m.wr_n, b = [w[0] + 8, w[1] + 44], u = [(tip[0] - b[0]), (tip[1] - b[1])], l = Math.hypot(...u), q = d => [b[0] + u[0] / l * d, b[1] + u[1] / l * d]; A.tube(C, [b, q(l * 0.5), q(l - 26)], 5, 6, { col: '#a07444', dark: '#2c1a0a', lite: '#ecc890', w: 2.8 }); A.tube(C, [q(l - 34), q(l - 22)], 8, 9, { col: '#9aa0a4', dark: '#24282c', lite: '#f0f6f8', w: 2.6 }); C.raw(`<path d="${A.ribD([q(l - 24), q(l - 12), q(l + 2)], [17, 22, 3], 20, 0.06, 3)}" fill="${course === 'void' ? '#5a2e9c' : M.CC[course][0]}" stroke="${course === 'void' ? '#c8a8f0' : '#14100c'}" stroke-width="2.8"/>`); PV.halo(C, tip, 60, 0.8, cl); if (course !== 'void' && course !== 'water') M.lick(C, course, [tip[0] - 6, tip[1] + 6], 22);
  m.top('n'); m.eye(); m.veins('n'); c.front();
  return C.svg();
};
module.exports.courses = true;
