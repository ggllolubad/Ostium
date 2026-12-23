'use strict';
// Overfill (repair 2026-12-23). His own cell by night; the only light is his. He holds a deep stone bowl up before his breast, one palm flat under its foot, the other on its flank -> the light he pours out of his open collar has filled it till it stands over the brim in a dome -> and it goes over the far side in one broad torn fall.
// Anchor: the bowl. Layers: cell -> him, light at his breast, the runs into the bowl -> far palm -> bowl, dome of light -> the fall over the rim -> near hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), M = require('../parts_ve4'), C6 = require('../parts_ve6'), H8 = require('../parts_ve8'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy, f, smooth } = K;
module.exports = () => { const C = hy.card('ve_overfill', { land: [600, 300] }), r = PV.rng11(6), bw = [598, 334], R0 = 116, ry = R0 * 0.25, T = { k: 1.12, tint: [1.08, 1, 0.9], w: 4 }; Z.monkCell(C, {});
  PV.halo(C, [600, 320], 360, 0.5, '#ffc870');
  const R = M.monk(C, { torso: 4, head: 6 }, { at: [398, 566], scale: 1.34, lit: { dx: 5, rim: '#ffe0a0' } }, { n: { to: [bw[0] - 70, bw[1] + 52], open: true, view: 'back', point: -30, bend: 1, spread: 0.14, curls: [0.2, 0.22, 0.28, 0.34], drop: 48 }, f: { to: [bw[0] + 6, bw[1] + R0 * 0.98 + 12], flat: true, point: -4, cup: 0.35, bend: 1, drop: 40, len: 1.05 } });
  H.crisp(C, () => R.draw(), T); const b = R.breast(), th = R.throat(); PV.halo(C, b, 110, 0.75, '#ffd070'); PV.halo(C, th, 60, 0.7, '#ffe6a0');
  H8.torn(C, () => { U.lightFall(C, [[th[0] - 8, th[1] + 2], [th[0] + 16, th[1] + 24], [th[0] + 58, bw[1] - 24], [bw[0] - 78, bw[1] - 22], [bw[0] - 52, bw[1] + 6]], 5, 20, { seed: 7, drops: 8 }); }, { k: 10, freq: 0.03, seed: 7 });
  H.crisp(C, () => R.top('f', ['back']), T);
  const prof = [[0, 0.36], [0.06, 0.4], [0.15, 0.3], [0.26, 0.5], [0.44, 0.78], [0.68, 0.95], [0.98, 1.0]].map(([y, w]) => [y * R0, w * R0]); A.lathe(C, [bw[0], bw[1] + 0.98 * R0], prof, { e: 0.24, col: '#6c6a70', dark: '#16151a', lite: '#d8d0c0', lx: 1, top: 'open', inside: '#ffdc90', w: 6 });
  for (const y of [0.26, 0.34]) C.raw(`<path d="M${bw[0] - R0 * (0.97 - y * 0.12)},${bw[1] + y * R0}Q${bw[0]},${bw[1] + y * R0 + R0 * 0.32} ${bw[0] + R0 * (0.97 - y * 0.12)},${bw[1] + y * R0}" stroke="#2a282e" stroke-width="3" fill="none" opacity="0.7"/>`);
  H.crisp(C, () => R.top('f', ['front']), T);
  // the light stands over the brim
  const dome = Array.from({ length: 21 }, (_, i) => { const t = -1 + i / 10; return [bw[0] + t * R0 * 0.985, bw[1] - 34 * Math.pow(Math.max(0, 1 - t * t), 0.6)]; }), lo = Array.from({ length: 21 }, (_, i) => { const t = 1 - i / 10; return [bw[0] + t * R0 * 0.985, bw[1] + ry * Math.sqrt(Math.max(0, 1 - t * t))]; }); PV.halo(C, [bw[0], bw[1] - 14], 170, 0.6, '#ffe0a0'); C.raw(`<path d="${smooth([...dome, ...lo], true, 0.7)}" fill="#ffd580" stroke="#a8641c" stroke-width="3.4"/><path d="${smooth([...dome.slice(2, 19).map(p => [p[0], p[1] + 5]), ...lo.slice(2, 19).map(p => [p[0], p[1] - 7])], true, 0.7)}" fill="#fff0b8"/><ellipse cx="${bw[0] - 14}" cy="${bw[1] - 14}" rx="${R0 * 0.55}" ry="11" fill="#fffef4"/>`);
  // over the far side: one broad fall, torn at its edges, thinner runs beside it
  const e0 = [bw[0] + R0 * 0.8, bw[1] - 4]; H8.torn(C, () => U.lightFall(C, [[e0[0] - 34, e0[1] - 8], [e0[0] + 8, e0[1] + 6], [e0[0] + 40, e0[1] + 60], [e0[0] + 52, e0[1] + 160], [e0[0] + 50, 640]], 20, 46, { seed: 5 }), { k: 13, freq: 0.03, seed: 4 });
  U.lightRun(C, [[bw[0] + R0 * 0.42, bw[1] + ry * 0.86], [bw[0] + R0 * 0.44, bw[1] + 44], [bw[0] + R0 * 0.36, bw[1] + 76]], 7, { seed: 8 }); U.lightRun(C, [[bw[0] + R0 * 0.1, bw[1] + ry], [bw[0] + R0 * 0.11, bw[1] + 40]], 4.6, { seed: 12 });
  for (let i = 0; i < 18; i++) U.lightDrop(C, [e0[0] + 50 + (r() - 0.5) * 190, 420 + r() * 180], 1.8 + r() * 3.4);
  H.crisp(C, () => R.top('n', ['hand']), T);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
