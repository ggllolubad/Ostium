'use strict';
// Saint's Ash (WE, 2026-12-23). A side chapel of the burning cathedral, its shrine shut behind an iron door, lead vials on the ledge. The Duelist's cloak is alight with the black flame: he holds it away from him by its two corners -> the Vessel tips a small lead vial over its upper edge -> grey ash runs out and settles on the cloth -> from the top down the flame is out; it still burns along the hem.
// Anchor: the edge between ash and flame. Layers: chapel -> flame behind the hem -> cloak -> ash on it -> flame before the hem -> Duelist's fists -> Vessel, vial, sift.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), U = require('../parts_du2'), VE = require('../parts_ve4'), W = require('../parts_bw'), G = require('../parts_wo1'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_pyre_saints_ash', { land: [560, 330], course: 'void' }), lit = '#e0ccff';
  const c = J.saintChapel(C, { v: [704, 240], zb: 6, xw: 4.1, h: 4.6, L: [0, 2.6, 3.2] }); J.sootUp(C, [[262, 300, 260, 52], [1056, 420, 380, 70]], 0.5); { const p = c.P(3.0, 0, 5.3); J.burntSaint(C, p, 1.02, { g: -1, seed: 8, plinth: 70 }); J.blackFire(C, [[p[0] - 60, p[1] + 8], [p[0], p[1] + 14], [p[0] + 66, p[1] + 6]], 84, { seed: 12 }); }
  // the Duelist, his cloak hung over the arm he holds out
  const fist = [688, 240], o = { at: [824, 352], scale: 0.9, mirror: true, rot: 2, hide: ['rapier', 'dagger', 'cape'] }, R = U.fit(C, 'duelist', { torso: -6, head: 2, sash: 10 }, o, { n: fist, f: [946, 318], feet: { n: [744, 580], f: [920, 584] } });
  U.feetShadow(C, [744, 920], 604); J.blackFire(C, [[610, 520], [720, 556], [850, 536]], 230, { seed: 5, glow: 0.7, n: 16, fat: 0.8 });
  K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit, solid: 1 });
  const sh = R.J('upperarm_n'), top = PV.curve([[656, 244], [676, 228], [724, 214], [776, sh[1] - 8], [812, sh[1] - 18], [836, sh[1] + 2]], 60), hem = PV.curve([[596, 512], [636, 542], [698, 552], [760, 542], [812, 550], [842, 528]], 60), at = (q, u) => { const x = u * 60, i = Math.min(59, Math.floor(x)); return G.lerp(q[i], q[i + 1], x - i); }, r = PV.rng11(5), nz = Array.from({ length: 40 }, () => r());
  const edge = u => { const x = u * 16, i = Math.floor(x), e = x - i, h = e * e * (3 - 2 * e); return 0.5 + 0.1 * ((nz[i] + (nz[i + 1] - nz[i]) * h) - 0.5) * 2 + 0.05 * Math.sin(u * 7); }, ASH = ['#2c2a30', '#54525c', '#7a7882', '#9c9aa4', '#bebcc6'], CL = ['#0c0708', '#2a1618', '#4c2826', '#74403a', '#a46a5c'];
  const Q = (u, v) => { const t = at(top, u), h = at(hem, u), g = Math.pow(v, 0.94); return [t[0] + (h[0] - t[0]) * g, t[1] + (h[1] - t[1]) * g + 7 * v * Math.sin(u * 23)]; };
  const char = ['#040304', '#0a080a', '#141014', '#221a22', '#382c38'];
  G.drape(C, (u, v) => { const [x, y] = Q(u, v), z = 60 * Math.sin(Math.PI * Math.min(1, v * 6) / 2) + (6 + 26 * v) * Math.sin(u * 20 + Math.sin(v * 2.6) * 0.9) + G.fanFolds(fist, x, y, { n: 9, full: 120, h: 14 * (1 - v), a0: 0.2 }); return [x, y + z * 0.04, z]; }, { nu: 150, nv: 100, cols: CL, L: [-0.4, -0.55, 0.7], ink: 5, tint: (u, v) => { const d = edge(u) - v + (r() - 0.5) * 0.12, a = Math.max(0, Math.min(1, d / 0.16)), b = Math.max(0, 1 - Math.abs(d + 0.06) / 0.16); return CL.map((c, i) => W.mix(W.mix(c, char[i], b * 0.9), ASH[i], a)); } });
  // the ash lies on it in grains, thick at the top, a few still sliding down over the burnt cloth; under it the flame
  { let s1 = '', s2 = ''; for (let i = 0; i < 2600; i++) { const u = r(), v = r() * (edge(u) + 0.12 * r()), p = Q(u, v), z = 0.5 + r() * r() * 1.7, d = `M${K.f(p[0] - z)},${K.f(p[1])}l${K.f(z)},${K.f(-z)}l${K.f(z)},${K.f(z * 0.7)}l${K.f(-z)},${K.f(z)}Z`; if (r() < 0.55) s1 += d; else s2 += d; } C.raw(`<path d="${s1}" fill="#dcd8e4" opacity="0.75"/><path d="${s2}" fill="#46444e" opacity="0.8"/>`); }
  J.blackFire(C, [Q(0, 0.92), Q(0.25, 0.95), Q(0.5, 0.93), Q(0.75, 0.95), Q(1, 0.93)], 176, { seed: 21, glow: 0.35, n: 22, fat: 0.62, env: t => 0.75 + 0.35 * Math.sin(t * 9) });
  R.top(['hand_n']);
  // the Vessel and the vial
  const w = [612, 112], va = 40, v = VE.monk(C, { torso: 7, head: 12 }, { at: [438, 332], scale: 0.87, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [548, 326], bend: 1, open: true, view: 'back', point: -20 }, f: { to: w, bend: 1, grip: va, view: 'palm' } });
  G.shade(C, 438, 604, 130, 12, 0.6); const m = [w[0] + Math.cos(va * G.D2) * 54, w[1] + Math.sin(va * G.D2) * 54]; v.draw({ near: false });
  J.leadVial(C, m, va, 0.92); v.top('f', ['hand']); v.top('n'); J.ashFall(C, [m[0], m[1]], [[690, 222], [728, 212], [772, 194]], 16);
  return C.svg(); void A; };
