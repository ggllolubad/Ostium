'use strict';
// Cold Plunge (WA, 2026-12-23). The cold pool of the baths, bronze lions spouting into it. The Bulwark has barged a foe that glowed with heat off the edge with his door -> it strikes the water on its back, red cracks still alight, steam bursting up -> from where it lies ice shoots out over the whole pool.
// Drawn with him at the left, turned over at the end. Anchor: the foe at the waterline. Layers: hall, pool -> ice sheet -> steam -> foe (clipped at the water) -> ice blocks -> him -> door -> his fingers.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), A5 = require('../parts_al5'), V = require('../parts_pv5'), Z7 = require('../parts_bw7'), { overEdge } = require('../parts_grip'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_baths_cold_plunge', { land: [800, 420] }), L = [820, 200];
  const c = G.baths(C, { v: [600, 130], H: 1.9, zb: 6, xl: -4.4, xr: 5.4, L: [1.4, 2.4, 4.2], R: 8, win: null, pil: [-3.8, -1.3, 1.2, 3.7], h: 3.4, amb: 0.3, floor: true, rose: '#f09c98' });
  const x0 = -0.85, zp = 5.3, yw = -0.3, pool = [c.P(x0, 0, 1), c.P(x0, 0, zp), c.P(6, 0, zp), c.P(6, 0, 1)], wat = [c.P(x0 + 0.02, yw, 1), c.P(x0 + 0.02, yw, zp - 0.02), c.P(6, yw, zp - 0.02), c.P(6, yw, 1)];
  C.raw(`<path d="${G.PL(pool)}" fill="#3a1c1e" stroke="#050302" stroke-width="4"/>`); c.tiled([x0, yw, zp], [6.9, 0, 0], [0, -yw, 0], 14, 1, '#7a4644', { brick: false, w: 2 });
  C.raw(`<path d="${G.PL(wat)}" fill="${G.lin(C, [0, wat[1][1]], [0, 612], [[0, '#4a8c96'], [0.4, '#1c5262'], [1, '#0a2430']])}"/>`); { const r = PV.rng11(4); let a = ''; for (let i = 0; i < 90; i++) { const z = 1.6 + r() * 3.6, p = c.P(x0 + r() * 6, yw, z), w = c.s(z) * (0.08 + r() * 0.2); if (p[0] < c.P(x0, 0, z)[0] + w) continue; a += `M${p[0] - w},${p[1]}q${w},${-w * 0.12} ${w * 2},0`; } C.raw(`<path d="${a}" stroke="#b8e4ea" stroke-width="2.2" fill="none" opacity="0.4"/>`); }
  for (const x of [-0.02, 2.5]) { const p = c.P(x, 1.62, 5.95); G.lion(C, p, 0.95, c.P(x, yw, 5.2)[1]); }
  // the coping: a rounded lip of cream marble along the two edges we see
  c.box(-0.9, 6, 0, 0.08, zp, zp + 0.3, '#d8b8a0'); C.raw(`<path d="${G.PL([c.P(x0 - 0.42, 0.03, 1), c.P(x0 - 0.42, 0.03, zp), c.P(x0, 0.03, zp), c.P(x0, 0.03, 1)])}" fill="${G.lin(C, [0, 330], [0, 612], [[0, '#8a6a5c'], [1, '#d0ac94']])}" stroke="#050302" stroke-width="3"/>`); for (const z of [1.7, 2.3, 3, 3.8, 4.6]) C.raw(`<path d="${G.PL([c.P(x0 - 0.42, 0.03, z), c.P(x0, 0.03, z)], false)}" stroke="#2a1410" stroke-width="2.4"/>`);
  const fx = 1.02, fz = 2.72, w0 = c.P(fx, yw, fz);
  { const q = (x, y) => [w0[0] + x, w0[1] + y]; G.steamCloud(C, [[q(-170, -6), q(-190, -110), q(-150, -220), q(-190, -330), q(-110, -400), q(-20, -330), q(-60, -210), q(-20, -90), q(-60, -4)], [q(40, -4), q(60, -120), q(110, -230), q(80, -330), q(150, -420), q(230, -350), q(210, -230), q(240, -110), q(190, -4)]], { seed: 6, thin: 0.44, op: 0.72 }); }
  G.icePlates(C, c, fx, yw, fz, 1.75, { seed: 6, zmin: 1.2, zmax: zp - 0.15, xmin: x0 + 0.1 });
  C.def(`<clipPath id="cpw"><path d="M-10,-10H1130V${w0[1] + 4}Q${w0[0] + 60},${w0[1] + 16} ${w0[0]},${w0[1] + 12}T${w0[0] - 160},${w0[1]}H-10Z"/></clipPath>`); C.raw('<g clip-path="url(#cpw)">');
  V.armed(C, [w0[0] + 40, w0[1] - 150], [w0[0] + 132, w0[1] - 150], [w0[0] + 176, w0[1] - 236], 0.84, -62, { kind: 'axe', L: 96, side: -1, rim: '#ff9a60' });
  const M = PV.cloak(C, { spine: [[w0[0] - 70, w0[1] + 150], [w0[0] - 44, w0[1] + 60], [w0[0] - 14, w0[1] - 20], [w0[0] + 26, w0[1] - 106], [w0[0] + 48, w0[1] - 152]], k: 0.86, face: -1, head: -16, L: [w0[0] - 100, w0[1] - 60], lit: '#ff8a50', glow: 0.2, eyes: 'wide', shadow: false, seed: 5 });
  // still red-hot at the shoulder where the frost has not got to yet
  G.frostClimb(C, M, [[w0[0] - 110, w0[1] + 14], [w0[0] - 50, w0[1] + 22], [w0[0] + 20, w0[1] + 22], [w0[0] + 80, w0[1] + 14]], [70, 46, 84, 60, 104, 72, 92, 54], { seed: 5 }); G.sign(C, M, 'scale', { sd: -1, hem: false });
  A5.foeArm(C, M, M.at(24, 0.3), [w0[0] - 70, w0[1] - 140], [w0[0] - 118, w0[1] - 222], 0.86, { hand: 'open', flip: true }); C.raw('</g>');
  G.iceUp(C, [[w0[0] - 126, w0[1] - 2, 15, 26, -16], [w0[0] - 98, w0[1] + 8, 26, 74, -34], [w0[0] - 66, w0[1] + 14, 17, 22, -4], [w0[0] + 98, w0[1] + 2, 26, 84, 40], [w0[0] + 128, w0[1] - 2, 14, 24, 14], [w0[0] + 62, w0[1] + 12, 22, 34, 16], [w0[0] - 26, w0[1] + 18, 28, 19, -6], [w0[0] + 24, w0[1] + 18, 20, 13, 4]]);
  { const e = M.H(20, -90), q = [w0[0] - 30, w0[1] - 60, 116]; G.spray(C, [w0[0] - 110, w0[1] - 6], 26, 210, -155, -80, { seed: 4, z: 7, x: 40, clear: [[...e, 84], q] }); G.spray(C, [w0[0] + 110, w0[1] - 6], 26, 200, -100, -30, { seed: 9, z: 7, x: 40, clear: [[...e, 84], q] }); }
  const R = W.him(C, { torso: 36, head: -16 }, { at: [196, 352], scale: 0.8, feet: { n: [66, 548], f: [300, 548] }, lit: { dx: -6, dy: 5, rim: '#ffd8b8' } }, { n: { to: [434, 322], len: 1.45, bend: 1, grip: -70 }, f: { to: [446, 214], len: 1.6, bend: 1, grip: -70 } });
  R.shadow(596); R.draw(); const P = Z7.door(C, [[486, 108], [596, 138], [556, 462], [446, 440]], [-24, 4], { L: [900, 200], lite: '#ffe0c0', seed: 9 });
  for (const y of [0.32, 0.64]) { const p = P(0, y); overEdge(C, [p[0] - 22, p[1] + 4], 8, 1.02, { lit: '#ffe0c0' }); }
  PV.flipCard(C); return C.svg(); };
