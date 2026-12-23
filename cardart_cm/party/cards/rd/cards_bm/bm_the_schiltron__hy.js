'use strict';
// The Schiltron (bm-g, redrawn 2026-12-22). An open moor from a little above, low sun. Five men shoulder to shoulder in one tight ring, every back to the middle and every bill level, pointing outward -> the billman and the Bulwark close it at the front, nearest and biggest -> the foes have stopped well short of the points.
// Anchor: the ring as one knot with points out all round. Light: low sun, upper left. Layers: moor, trodden ring -> far man (back) -> side men -> foes -> the two in front -> near foe.
const K = require('../r2kit'), BM = require('../parts_bm'), F5 = require('../parts_fix5'), B2 = require('../parts_bm2'), B4 = require('../parts_bm4'), U = require('../parts_du2'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), GR = require('../parts_grip'), F6 = require('../parts_fix6'), D9 = require('../parts_du9'), { hy } = K;
module.exports = () => { let back, el; const C = hy.card('bm_the_schiltron', { land: [560, 260] }), lit = '#ffe0a4', L = [170, 80]; D9.moorPlain(C);
  Y.grass(C, [[-20, 1140, 150, 160, 150, 7], [-20, 1140, 250, 270, 110, 12], [-20, 1140, 380, 400, 80, 18]], { lit: '#d8b878', dark: '#2a2014', mid: '#7c6438', seed: 5 });
  C.raw('<ellipse cx="560" cy="500" rx="360" ry="104" fill="#1c140a" opacity="0.5" style="filter:blur(14px)"/>');
  C.raw('<g transform="translate(22.4,8) scale(0.96)">'); D9.inkOnly(C, () => {
    // the far man, his back to us, his bill level to the right behind the next man's hat
    { const b = BM.bill(C, [396, 121], [932, 104], { side: 1, k: 0.5, hk: 1.15 }); BM.shade(C, 550, 340, 80);
      // his right arm in the same leather as his left: shoulder, elbow, wrist as manBack sets them, laid beside his shoulder plate, up to the cuff of his glove
      { const sh = [550 + 98 * 0.46, 94 + 44 * 0.46], wr = b.haft(0.66), sc = 0.552, d = Math.hypot(wr[0] - sh[0], wr[1] - sh[1]), h = Math.sqrt(Math.max(400, 112 * 112 * sc * sc - d * d / 4)); el = [(sh[0] + wr[0]) / 2 + 9, (sh[1] + wr[1]) / 2 + Math.min(h, 46)]; back = () => D9.coatSleeve(C, sh, el, U.L2(el, wr, 0.74), { k: 0.56, r: [28, 26, 21], col: '#94703c', cuff: 0, round: true, lit, dx: 3, dy: 3 }); }
      B2.manBack(C, [550, 94], 0.46, b, 0.17, 0.66, { lit, side: -1, elR: el }); B4.inside(C, 'M617,60V124L605,143L603,330H780V60Z', back); }
    const man = (x, y, s, m, bt, tip, sd, tor, n, f) => { const b = BM.bill(C, bt, tip, { side: sd, k: s + 0.04, hk: 1.3 }), P = BM.man(C, { at: [x, y], scale: s, mirror: m, pose: { torso: tor, head: -2 }, feet: { n: [x + (m ? 46 : -46) * s * 1.5, y + 236 * s], f: [x + (m ? -52 : 52) * s * 1.6, y + 240 * s] }, bill: b, n, f, lit, dx: 4, noBill: true, el: { n: m ? -1 : 1 } }); BM.shade(C, x, y + 252 * s, 90); P.putWith(b); return P; };
    man(312, 362, 0.66, true, [470, 288], [122, 282], -1, 4, [352, 286], [252, 284]); const PR = man(806, 360, 0.66, false, [656, 256], [1014, 246], 1, 2, [784, 252], [908, 249]);
    BM.shade(C, 460, 596, 150); BM.shade(C, 690, 598, 150);
    man(492, 398, 0.8, true, [570, 351], [206, 346], -1, 8, [536, 351], [404, 349]);
    C.raw('<g transform="translate(-24,0)">'); const B = W.him(C, { torso: 6, head: 0 }, { at: [694, 404], scale: 0.84, feet: { n: [648, 582], f: [758, 584] } }, { n: { to: [824, 440], len: 1.45, bend: 1, grip: -80 }, f: { to: [826, 372], grip: -80, len: 1.5, bend: 1 } });
    K.lit(C, () => B.draw(), { dx: 4, dy: 3, rim: lit }); W.doorAt(C, [868, 446], 3, 0.62); GR.overEdge(C, [826, 438], 0, 0.86); GR.overEdge(C, [826, 372], 0, 0.82); C.raw('</g>'); require('../parts_fix8').clipOut(C, 'M808,284L908,276V640H808Z', () => F5.inked(C, () => PR.over(['arm_f', 'fist_f'])));  }); C.raw('</g>');
  Y.grass(C, [[-20, 1140, 560, 610, 90, 24]], { lit: '#d8b878', dark: '#1c140c', mid: '#6c5630', seed: 9 });
  { const M = Y.foe(C, [[34, 594], [36, 500], [40, 404], [46, 322], [50, 276]], 0.74, 1, { L, lit, glow: 0.14, rimW: 4, eyes: 'open', seed: 4, head: 0 }); F6.foeSword(C, M, [30, 344], [88, 470], [126, 432], -84, 124, 10); }
  { const M = Y.foe(C, [[1088, 594], [1086, 500], [1080, 404], [1072, 322], [1066, 276]], 0.74, -1, { L, lit, glow: 0.14, rimW: 4, eyes: 'open', seed: 8, head: 2 }); M.axe([1088, 344], [1034, 480], [990, 470], -94, 100, 60, -1, 70); }
  return C.svg(); };
