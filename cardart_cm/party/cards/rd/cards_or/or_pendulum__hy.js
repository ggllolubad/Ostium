'use strict';
// Pendulum (OB, 2026-12-23). A round hall under a dome. She has let the great brass weight go -> it swings on its long rod across the bed of raked sand, its point scoring the line -> and takes a foe full in the breast off its feet.
// Anchor: the ball. Layers: dome, cornice, wall with columns and doors -> floor, sand bed -> foe's legs, foe -> rod, ball -> sand thrown up -> her.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Y = require('../parts_x2'), B = require('../parts_bm'), U = require('../parts_du2'), Q = require('../parts_or4'), V = require('../parts_or5'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_pendulum', { land: [400, 330] }), r = rng(5), lit = '#ffe2a8', fy = 432, cx = 600;
  const P = V.cam(cx, 383, 0.6, 900), bed = [-0.12, 3.72, 1.16], H = V.rotunda(C, { P, bed });
  // the light from the crown's window falls on the bed
  path(C, 'M560,-10L330,580H860L740,-10Z', lg(C, [[0, '#fff0c8', 0.46], [1, '#fff0c8', 0.12]], 0, 0, 0, 580), SOFT);
  // the sand bed: a marble kerb, the sand raked, the lines the point has scored in the swings before
  const G = (x, z) => P(bed[0] + x, 0.06, bed[1] + z), rg2 = (k, h) => Array.from({ length: 48 }, (_, i) => P(bed[0] + Math.sin(i / 48 * 6.2832) * k, h, bed[1] + Math.cos(i / 48 * 6.2832) * k)), kb = { col: '#a4a4a4', dark: '#24262e', lite: '#fff4d8', w: 5, r: 6 };
  body(C, S(rg2(bed[2] + 0.12, 0)), { ...kb, col: '#74747a' }); body(C, S(rg2(bed[2] + 0.12, 0.09)), { ...kb, sh: [0, -4] });
  body(C, S(rg2(bed[2], 0.06)), { col: '#d4b484', dark: '#5c4428', lite: '#fff4d0', w: 4, r: 9, sh: [0, 7], inside: () => { for (let i = 0; i < 420; i++) { const x = (r() - 0.5) * 2.3, z = (r() - 0.5) * 2.3, q = G(x, z); line(C, [q, [q[0] + 6 + r() * 10, q[1] + r() - 0.5]], 1.8, i % 2 ? '#8c6c44' : '#fff0c8', 0.5); }
    for (const t of [-15, 9]) { const a = t * V.D2, n = 24, up = [], dn = []; for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, w = 0.026 * Math.sqrt(1 - u * u) + 0.004, x = u * bed[2] * 0.93; up.push(G(x * Math.cos(a) - w * Math.sin(a), x * Math.sin(a) + w * Math.cos(a))); dn.unshift(G(x * Math.cos(a) + w * Math.sin(a), x * Math.sin(a) - w * Math.cos(a))); } path(C, PL([...up, ...dn]), '#6c4a28', 'stroke="#4c3018" stroke-width="1.6"'); line(C, up.map(p => [p[0], p[1] - 3]), 3, '#fff4d0', 0.85); line(C, dn.map(p => [p[0], p[1] + 2.4]), 2.4, '#fff4d0', 0.6); } } });
  // geometry of the swing
  const piv = [640, -330], c = [446, 340], R = 94, d = Math.hypot(piv[0] - c[0], piv[1] - c[1]), up = [(piv[0] - c[0]) / d, (piv[1] - c[1]) / d], th = Math.atan2(c[1] - piv[1], c[0] - piv[0]), sw = (k, rr = d) => { const a = th - k; return [piv[0] + Math.cos(a) * rr, piv[1] + Math.sin(a) * rr]; };
  V.under(C, 470, 540, 120, 13, 0.5);
  // sand scored up by the point and by the boots
  for (const [x, y, n, s] of [[560, 552, 60, 2], [500, 570, 40, 5]]) { const r2 = rng(s + 7); for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * r2()), l = 14 + r2() * r2() * 90; C.raw(`<circle cx="${f(x + Math.cos(a) * l)}" cy="${f(y + Math.sin(a) * l * 0.7)}" r="${f(1.2 + r2() * 2.2)}" fill="${i % 3 ? '#ffe8b8' : '#8c6838'}"/>`); } }
  // the foe: struck in the breast, off its feet
  V.under(C, 330, 566, 150, 12, 0.5); const Lm = { rim: '#d8b478' }; B.foeLeg(C, Lm, [410, 470], [470, 506], [520, 540], -34, 0.84); B.foeLeg(C, Lm, [360, 490], [410, 530], [448, 566], -30, 0.88);
  const M = Y.foe(C, [[398, 532], [354, 462], [312, 384], [262, 306], [214, 262]], 0.94, 1, { pre: m => V.dent(C, c, R, m, [160, 250], 0), L: [470, 200], lit, eyes: 'wide', seed: 6, head: -6, rimW: 4.2, glow: 0.4, shadow: false });
  M.sword([222, 338], [152, 408], [92, 416], 104, 158, 9);
  // rod and ball, and the way it came
  { const q = []; for (let i = 0; i <= 12; i++) q.push(sw(0.42 - 0.42 * i / 12)); for (const [o, w, op] of [[0, 78, 0.34], [-52, 15, 0.6], [-12, 9, 0.5], [40, 13, 0.6]]) C.raw(`<path d="${A.ribD(q.map(p => [p[0] + up[0] * o, p[1] + up[1] * o]), [0.5, w * 0.35, w * 0.8, w], 40, 0, 3)}" fill="#fff0c0" opacity="${op}" ${o ? '' : SOFT}/>`); }
  const rod = [c[0] + up[0] * R * 1.3, c[1] + up[1] * R * 1.3]; PV.fbar(C, [rod, L2(rod, piv, 0.3), L2(rod, piv, 0.6)], [8, 8, 8], { pal: { base: '#8c7448', dark: '#2c1c0c', lite: '#e8cc8c', edge: '#fff4d0' }, t: 3 });
  M.arm([266, 326], [318, 236], [384, 176], 'open');
  // torn cloth dragged in round the blow, then the ball
  path(C, PL([[312, 296], [326, 272], [352, 243], [396, 265], [410, 300], [372, 350], [330, 330]]), M.col); line(C, [[352, 243], [372, 256], [395, 264]], 3.4, '#d8b478', 0.8);
  V.brassBob(C, c, R, up, { lit: '#fff2c4', point: false });
  // her
  V.under(C, 960, 604, 130, 11); const R0 = Q.seer(C, { at: [956, 338], scale: 0.88, mirror: true, torso: 6, head: 4, lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: [770, 326], hand: 'open', a: -8 }, f: { to: [806, 246], hand: 'open', a: -6, dir: [0.4, 1] } }); R0.draw();
  return C.svg();
};
