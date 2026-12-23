'use strict';
// Fresh Towel (WA, 2026-12-23). A bench by the wall of the baths, a pile of clean towels on it. The Elementalist has come in alight: fire runs down his arm from the shoulder -> the Vessel has laid a clean towel over that shoulder and holds it there with both hands -> the fire goes up into the linen: on his arm it sinks to thin threads, and the towel's woven border turns to embers.
// Close. Anchor: the shoulder. Layers: hall, bench -> Vessel (his far hand) -> Elementalist -> his fire -> towel -> Vessel's near arm and hand.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A2 = require('../parts_al2'), M2 = require('../parts_el2'), VE = require('../parts_ve4'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_baths_fresh_towel', { land: [340, 440], course: 'fire' });
  const c = G.baths(C, { v: [760, 250], H: 1.55, F: 640, zb: 4.6, xl: -4.6, xr: 2.6, win: [0.9, 0.85], pil: [-3.6, -1.35, 2.3], L: [-1, 1.4, 2.4], rose: '#f09c98', amb: 0.3 }); G.bench(C, c, -4.4, 2.5, 4.05);
  const lit = { dx: -5, dy: 4, rim: '#ffc890' };
  G.towelPile(C, c, 1.36, 4.16, 0.48, 3, { w: 0.66, h: 0.17 });
  const fist = [548, 432], v = VE.monk(C, { torso: 11, head: 16 }, { at: [822, 650], scale: 1.56, mirror: true, legs: null, lit }, { n: { to: [446, 352], bend: 1, open: true, view: 'back', point: 188 }, f: { to: fist, bend: 1, grip: -70, view: 'palm' } });
  const m = M2.mage(C, { torso: -4, head: 2 }, { at: [330, 646], scale: 1.62, legs: null, lit: { ...lit, dx: 5 } }, { n: { to: [430, 720], grip: 30 }, f: { to: [500, 720], grip: 30 } });
  m.draw(); m.eye();
  // one towel right round his shoulders; its free end runs out into the Vessel's fist
  const top = PV.curve([[250, 262], [292, 236], [350, 262], [410, 300], [446, 322], [500, 372], [544, 416]], 60), hem = PV.curve([[202, 452], [236, 492], [310, 512], [392, 500], [452, 492], [512, 470], [552, 446]], 60), at = (c, u) => { const x = u * 60, i = Math.min(59, Math.floor(x)); return G.lerp(c[i], c[i + 1], x - i); };
  // what is left of the fire, under the hem, going out in smoke
  A2.tornFire(C, [A.ribD([[214, 548], [262, 566], [320, 570], [384, 566], [436, 552]], [4, 13, 16, 13, 3], 40, 0.3, 4), A2.tongue([226, 556], -112, 92, 17, -20, 2), A2.tongue([262, 572], -94, 88, 20, 16, 3), A2.tongue([312, 578], -88, 84, 22, -14, 4), A2.tongue([366, 574], -84, 88, 20, 14, 5), A2.tongue([416, 562], -72, 84, 15, 18, 6)], [], { seed: 5, warp: 26, r: [5, 11, 18], eat: 0.4, glow: 0.8 });
  G.drape(C, (u, v) => { const t = at(top, u), h = at(hem, u), g = Math.pow(v, 0.9), x = t[0] + (h[0] - t[0]) * g, y = t[1] + (h[1] - t[1]) * g, fr = Math.max(0, (u - 0.62) / 0.38), z = 90 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.5 + 0.5 * v) + (1 - fr) * (8 + 24 * v) * Math.sin(u * 27 + Math.sin(v * 3) * 0.9) * (0.35 + 0.65 * v) + G.fanFolds([452, 352], x, y, { n: 12, full: 90, h: 12 * (1 - fr), a0: 0.6 }) + 16 * Math.min(1, fr * 2) * (1 - fr * 0.7) * Math.sin(v * 12 + 0.6); return [x, y + z * 0.06 + 5 * v * Math.sin(u * 27), z]; },
    { nu: 150, nv: 60, cols: ['#5a4a40', '#8e7c6c', '#c4b4a0', '#e8dccc', '#fffaf0'], L: [-0.4, -0.6, 0.7], ink: 5, gain: 1.05, lines: [[[[0.98, 0.3], [0.8, 0.3], [0.6, 0.34]], 8], [[[0.98, 0.7], [0.8, 0.66], [0.62, 0.66]], 8], [[[0.12, 0.98], [0.15, 0.74], [0.2, 0.46]], 7], [[[0.35, 0.98], [0.36, 0.76], [0.4, 0.5]], 7], [[[0.52, 0.98], [0.53, 0.74], [0.55, 0.5]], 6]] });
  // the woven border, and embers along the very edge
  const row = (v, a = 0, b = 60) => Array.from({ length: b - a + 1 }, (_, i) => { const u = (a + i) / 60, t = at(top, u), h = at(hem, u); return [t[0] + (h[0] - t[0]) * v, t[1] + (h[1] - t[1]) * v + 6 * Math.sin(u * 27)]; }); for (const v of [0.8, 0.86]) G.line(C, row(v, 1, 54), 4, '#a04434', 0.8);
  { const e = row(1, 0, 44); C.raw(`<path d="${A.ribD(e.filter((_, i) => i % 4 === 0), [3, 9, 6, 11, 7, 10, 3], 60, 0.5, 4)}" fill="#2a1008"/><path d="${K.smooth(e, false)}" stroke="#ff7a20" stroke-width="9" fill="none" opacity="0.6" ${G.blur(C, 5)}/>`); const r = PV.rng11(5); for (let i = 0; i < 46; i++) { const p = e[Math.floor(r() * 44)], z = 1.6 + r() * 3.4; C.raw(`<path d="M${p[0] - z},${p[1] + (r() - 0.5) * 9}l${z},${-z}l${z * 1.2},${z * 0.8}l${-z},${z * 0.9}Z" fill="${r() < 0.6 ? '#ff8a28' : '#ffd070'}"/>`); } }
  G.steamCloud(C, [[[206, 500], [170, 440], [186, 360], [150, 290], [176, 210], [208, 250], [200, 330], [226, 400], [214, 470]]], { body: '#a89c96', shade: '#5a4e4a', lite: '#d8ccc4', seed: 4, tear: 44, thin: 0.5, op: 0.7, blur: 2.4, deep: 12 });
  G.clothRoll(C, [[520, 402], [548, 432], [560, 452]], [16, 13, 13], [18, 74], { col: '#d8cab6', dark: '#5a4a3c', lite: '#fffaf0', turns: 4 });
  v.draw();
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
