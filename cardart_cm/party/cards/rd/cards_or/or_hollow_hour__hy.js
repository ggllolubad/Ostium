'use strict';
// Hollow Sand (OC, 2026-12-23). A dry cistern full of columns. She has drawn the stopper from a giant glass hung mouth down under the vault -> the black, starlit sand pours out of it -> it has filled the floor and holds two foes to the waist.
// Anchor: the glass and its pour. Layers: cistern -> far sand -> glass, pour -> foes, sand round them -> the stair she stands on -> her, stopper.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), B = require('../parts_bm'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), OF = require('../parts_orf'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_hollow_hour', { land: [640, 330] }), r = rng(5), lit = '#d8ccff', P = V.cam(640, 330, 2.3, 620), gc = [640, 164];
  G.cistern(C, P, { seed: 3, cols: [-13.4, -10.4, -7.4, -4.4, -1.5, 1.5, 4.4, 7.4, 10.4, 13.4] });
  // the far slope of the sand
  const far = [[-30, 500], [120, 492], [250, 474], [340, 454], [450, 424], [560, 396], [616, 378], [640, 372], [664, 378], [720, 396], [830, 420], [950, 446], [1060, 462], [1140, 468]]; PV.halo(C, [640, 380], 260, 0.7, '#7c60ff');
  // the glass, and what runs from it
  PV.halo(C, gc, 210, 0.55, '#8c78ff'); G.hangGlass(C, gc, 104, 300, { level: 142, nw: 20 });
  { const q = [[640, 300], [641, 340], [639, 380], [640, 420]], d = A.ribD(q, [18, 12, 14, 34], 30, 0.12, 4); C.raw(`<path d="${d}" fill="#8c74ff" stroke="#8c74ff" stroke-width="16" opacity="0.5" ${SOFT}/>`); G.nightSand(C, d, [600, 296, 680, 424], { seed: 9, n: 300 }); for (const s of [-1, 1]) line(C, [[640 + s * 17, 302], [640 + s * 11, 336], [640 + s * 13, 366], [640 + s * 24, 392]], 2, '#d8ccff', 0.9); }
  G.nightSand(C, PL([...PV.curve(far, 60), [1140, 650], [-30, 650]]), [-30, 370, 1140, 650], { seed: 6, lip: far, n: 1900 });
  { const r2 = rng(4); for (let i = 0; i < 110; i++) { const a = r2() * 3.14, d = r2() * r2() * 80, x = 640 + Math.cos(a) * d * 1.3, y = 378 - Math.sin(a) * d * 0.7; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + r2() * 1.8)}" fill="${i % 3 ? '#3c3068' : '#ffffff'}"/>`); } }
  // the two in it: one hacks, one heaves; sand banked up round both
  const foeIn = (x, y, H, fc, o, arms, seed) => { const k = o.k || 0.66; PV.halo(C, [x, y - 120], 130, 0.35, '#8c78ff'); if (arms.far) Q.T.backArm(C, { col: '#0a080c' }, add([x, y], arms.far[0]), add([x, y], arms.far[1]), add([x, y], arms.far[2]), k, arms.far[3], '#b8a8f0'); const M = G.foe(C, [x, y + 150], H, fc, { k, L: [640, 120], lit, eyes: 'wide', seed, glow: 0.2, shadow: false, ...o }); arms.near(M);
    const lip = [[-128, 26], [-96, 8], [-64, 2], [-34, 12], [0, 18], [34, 14], [64, 3], [98, 9], [130, 28]].map(p => [x + p[0], y + p[1]]); G.nightSand(C, PL([...PV.curve(lip, 40), [x + 170, y + 90], [x + 160, y + 180], [x - 160, y + 180], [x - 170, y + 90]]), [x - 170, y, x + 170, y + 180], { seed: seed + 3, lip, n: 700 }); };
  foeIn(872, 470, 390, -1, { lean: [0, 0, 0, -10, -18], head: -14 }, { far: [[-12, -146], [-86, -168], [-104, -238], 'open'], near: M => { M.arm(M.at(24.4, -0.1), [958, 372], [1004, 318], null); const u = dir(-66), h = [1004, 318]; require('../parts_bw').sword(C, h, add(h, mul(u, 128)), { w: 8 }); M.grip(h, -66); } }, 6);
  foeIn(452, 512, 400, 1, { lean: [0, 0, 4, 16, 28], head: 12, k: 0.7 }, { far: [[40, -146], [112, -96], [106, 34], null], near: M => { M.arm(M.at(24.4, 0), [386, 420], [378, 548], null); } }, 8);
  // the stair she came down: three worn steps and a landing
  const st = { col: '#a8a294', dark: '#2c2c30', lite: '#f0e8d8', w: 5, r: 10 }; for (const [x, y, h] of [[318, 598, 60], [284, 566, 40], [250, 534, 40]]) { body(C, PL([[-20, y], [x, y], [x, y + h], [-20, y + h]]), { ...st, col: '#7c7870' }); body(C, PL([[-20, y - 16], [x + 5, y - 16], [x + 5, y + 4], [-20, y + 4]]), st); }
  // her, the stopper in her hand
  V.under(C, 122, 520, 100, 9, 0.6); const h1 = [246, 338], R0 = Q.seer(C, { at: [116, 296], scale: 0.74, torso: 0, head: -10, lit: { dx: -5, dy: 3, rim: '#c0b0ff' } }, { n: { to: h1, hand: 'fist', a: -14 }, f: { to: [262, 214], hand: 'open', a: 6, dir: [0.3, 1] } });
  let e; R0.draw({ mid: () => { e = OF.bung(C, [231, 320], 82, { k: 0.8 }); } });
  { const r3 = rng(6); for (let i = 0; i < 70; i++) { const t = r3(), x = e[0] + (r3() - 0.5) * (26 + t * 22), y = e[1] + 4 + t * t * 92; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.9 + r3() * 1.5)}" fill="${['#1c1638', '#8c78e0', '#efeaff'][i % 3]}" opacity="0.95"/>`); } }
  return C.svg();
};
