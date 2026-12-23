'use strict';
// The Last Word. Small on the floor of a ruined theatre he has said one word: a ring of dust and lightning runs out from him up the benches and lays the armed foes down, row on row; only the topmost still stand.
// Anchor: the ring round him. Layers: theatre -> top rows (standing) -> foes it is just reaching -> ring -> the fallen rows -> him, seen from behind.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_last_word', { land: [560, 260] }), T = D.ruinTheatre(C, {}), lit = '#ffe4b0', LL = [560, 330];
  const stand = (R, a, seed, wp, o = {}) => { const p = T.at(R, a), H = T.sAt(R, a) * 2.05, d = p[0] < 560 ? 1 : -1, k = H / 510, q = (x, y) => [p[0] + x * k * d, p[1] - y * k]; V.shade(C, p[0], p[1], 60 * k, 8, 0.6); const F = B.foe(C, p, H, d, Object.assign({ L: LL, lit, eyes: 'open', seed, head: 6 }, o)); wp(F, q, d, k); return F; };
  const sw = (F, q, d, k) => V.dagger(C, F, F.sh(1), q(104, 300), q(112, 420), d > 0 ? -76 : -104, 190 * k, k * 1.25), ax = (F, q, d, k) => V.axe(C, F, F.sh(1), q(110, 300), q(126, 404), d > 0 ? -80 : -100, 74 * k, 96 * k, d, 60 * k, 15 * k);
  stand(8.85, 121.5, 4, ax); stand(8.85, 99, 6, sw); stand(8.85, 81, 7, ax); stand(8.85, 60, 9, sw);
  // the row it has just reached: thrown back, arms up, weapon leaving the hand
  const reel = (R, a, seed, wp) => { const p = T.at(R, a), H = T.sAt(R, a) * 2.05, d = p[0] < 560 ? 1 : -1, k = H / 510, q = (x, y) => [p[0] + x * k * d, p[1] - y * k]; const F = B.foe(C, p, H, d, { bend: [20 * k * d, 0, -34 * k * d, -92 * k * d, -140 * k * d], dy: [0, 0, 6 * k, 26 * k, 48 * k], head: 8, L: LL, lit, eyes: 'wide', seed }); F.arm(F.sh(1), q(30, 380), q(76, 452), 'open'); const w = q(130, 520); if (wp === 'axe') { const b = q(210, 590); require('../parts_bw').battleAxe(C, w, b, { sd: d, W: 88 * k }); } else C.g(`translate(${w[0]},${w[1]}) rotate(${d > 0 ? -40 : -140}) scale(${k * 1.2})`, C2 => { C2.raw('<path d="M-46,-6H10V6H-46Z" fill="#5a3e28" stroke="#120c0a" stroke-width="5"/><path d="M22,-10H140L166,0L140,10H22Z" fill="#a8b0b4" stroke="#120c0a" stroke-width="5"/><path d="M12,-26H22V26H12Z" fill="#8a8c90" stroke="#120c0a" stroke-width="4"/>'); }); };
  D.dustWave(C, Array.from({ length: 15 }, (_, i) => T.at(7.02, 176 - i * 172 / 14)), 42, { seed: 6, part: 'thin' });
  reel(7.5, 112, 11, 'sword'); reel(7.5, 69, 12, 'axe'); reel(7.5, 141, 13, 'axe'); reel(7.5, 40, 14, 'sword');
  D.dustWave(C, Array.from({ length: 15 }, (_, i) => T.at(7.02, 176 - i * 172 / 14)), 42, { seed: 6, part: 'dense' });
  PV.halo(C, [560, 420], 150, 0.8, '#fff0c8');
  const lie = (R, a, dir, seed, arm = 1) => { const p = T.at(R, a), k = T.sAt(R, a) * 2.0 / 648, t = C6.dg(T.at(R, a + 6), T.at(R, a - 6)); C.g(`rotate(${t.toFixed(1)} ${p[0]} ${p[1]})`, () => C6.laid(C, [p[0], p[1] - 6], k, dir, { lit, L: LL, seed, arm, rimW: 2 })); };
  lie(6.2, 121, 1, 3); lie(6.2, 66, -1, 4, 2); lie(6.2, 96, -1, 6); lie(6.2, 147, -1, 9); lie(6.2, 35, 1, 10); lie(4.5, 117, 1, 5, 2); lie(4.5, 71, -1, 7); lie(4.5, 31, 1, 8);
  const p = T.P3(0, 0, T.zc), s = 0.31, R0 = (r, o, w) => C.raw(`<ellipse cx="${p[0]}" cy="${p[1] - 4}" rx="${r}" ry="${r * 0.42}" fill="none" stroke="#fff0cc" stroke-width="${w}" opacity="${o}" stroke-dasharray="${r * 0.9} ${r * 0.16} ${r * 0.5} ${r * 0.1}"/>`);
  for (const [r, o, w] of [[110, 0.9, 6], [190, 0.6, 5], [280, 0.4, 5]]) R0(r, o, w);
  const h = [p[0], p[1] - 316 * s], m = (x, y) => [h[0] + x * s, h[1] + y * s];
  const R = M.monkBack(C, { at: h, scale: s, turn: 0.4, lit: { rim: '#fff0cc' } }, { n: { to: m(-150, 34), open: true, view: 'back', point: 122, bend: -1, flip: true, spread: 0.2 }, f: { to: m(170, -180), open: true, view: 'back', point: -62, bend: 1, spread: 0.22 } });
  V.shade(C, p[0], p[1] + 2, 60, 12, 0.7); V.bright(C, 1.2, () => R.draw());
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
