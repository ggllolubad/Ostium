'use strict';
// Bell-Cote (knell; urgent batch 2026-12-22). Night, seen from the churchyard looking up at a chapel's gable against a great moon. She stands on the parapet and throws her weight on the rope -> it runs up to the arm
// of the headstock and the bell in the stone bell-cote swings hard over -> below us, seen from behind, the foes have stopped dead and look up; one has turned to run.
// Anchor: the headstock. Layers: sky, moon -> back of the bell-cote's opening -> bell -> bell-cote -> gable -> rope -> her -> foes.
const K = require('../r2kit'), PV = require('../parts_pv'), A2 = require('../parts_al2'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('knell', { land: [690, 220] }), L = [690, 200], lit = '#cfe0f0', c = [690, 372], W = 236, H = 344; PV.nightSky(C, { moon: [690, 196], mr: 178, top: '#0e1626', low: '#4a5c74', hor: 620, glow: '#dfe8ee', clouds: 6, stars: 46, seed: 5 });
  const hg = [690, 190], a = 34, ax = [hg[0] - Math.cos(a * U.D2) * 128, hg[1] - Math.sin(a * U.D2) * 128 + 0], gr = [318, 250], g2 = [346, 312];
  const B = X.greatBell(C, [hg[0], hg[1] + 14], 118, 72, a, { e: 0.24, lx: -1, col: '#8a6c3c' }); { const p = B.Q(-26, 142); B.clap(p, 13, 0.02); }
  const Z = X.bellCote(C, c, W, H); { const q = t => [hg[0] + Math.cos(a * U.D2) * t, hg[1] + Math.sin(a * U.D2) * t]; X.oakBeam(C, q(-70), q(66), 30, { t: 9 }); PV.fbar(C, [q(-60), q(-128)], 11, { t: 4 }); PV.rivet(C, q(0), 9); PV.rivet(C, q(-52), 5); PV.rivet(C, q(50), 5); C.raw(`<circle cx="${f(ax[0])}" cy="${f(ax[1])}" r="9" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="${f(ax[0])}" cy="${f(ax[1])}" r="9" fill="none" stroke="#9aa4ac" stroke-width="4.5"/>`); }
  X.gableWall(C, c, W, { ledge: [96, 470, 470] }); for (let i = 0; i < 4; i++) { O.ring(C, [700, 270], 170 + i * 42, -34, 22, 1 - i * 0.15); }
  const o = { at: [258, 344], scale: 0.68, hide: ['pin', 'poppet'] }, R = require('../parts_hxv').fit(C, 'hexweaver', { torso: -18, head: -12 }, o, { n: g2, f: gr, feet: { n: [196, 456], f: [334, 456] } }, { back: 30 }); U.feetShadow(C, [220, 336], 468, 0.6); K.lit(C, () => R.draw(), { dx: -5, dy: 3, rim: '#e4eef6' });
  X.ropeCoil(C, [404, 458], 30, 4, 9); U.ropeLine(C, [ax, U.L2(ax, gr, 0.5), gr], 8); U.ropeLine(C, [gr, [329, 276], g2, [358, 346], [376, 384], [404, 410], [420, 438]], 8); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  const bs = { L, lit, glow: 0.16 }; const w = [104, 98, 96, 98, 46], S = (M, sh, el, wr, k, ex) => PV.sleeve(C, sh, el, wr, k, Object.assign({ col: M.col, rim: M.rim, op: 0.9, lw: 3 }, ex));
  { const M = PV.cloak(C, { ...bs, w, spine: [[552, 860], [554, 760], [558, 660], [566, 592], [566, 554]], k: 0.76, face: 1, head: -24, eyes: 'wide', seed: 4 }); S(M, [596, 598], [668, 654], [702, 584], 0.76, { hand: 'open', drop: 0 }); }
  { const M = PV.cloak(C, { ...bs, w, spine: [[850, 860], [846, 760], [840, 650], [830, 566], [826, 524]], k: 0.8, face: -1, head: -22, eyes: 'open', seed: 9 }); S(M, [846, 580], [892, 690], [818, 652], 0.8, { hand: 'fist', drop: 6 }); }
  PV.cloak(C, { ...bs, spine: [[974, 860], [984, 760], [1000, 670], [1018, 596], [1034, 562]], k: 0.76, face: 1, head: 4, eyes: 'wide', seed: 6, wind: 0.4, near: { el: [1074, 660], wr: [1114, 610], hand: 'open' } });
  return C.svg();
};
