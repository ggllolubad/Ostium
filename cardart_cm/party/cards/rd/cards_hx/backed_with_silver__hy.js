'use strict';
// Silvered Shield (hx-b1 2026-12-22). An armourer's yard by day. She has thrown herself before the duelist with a shield polished like water, both arms and a shoulder behind it -> the foe's cleaver comes down on it and meets its own
// reflection edge to edge, the foe's face behind it. Anchor: where the two edges meet. Layers: yard -> duelist -> her -> shield, reflection -> foe -> cleaver -> its fist.
const K = require('../r2kit'), PV = require('../parts_pv'), HX = require('../parts_hx'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('backed_with_silver', { land: [640, 260] }), L = [700, 60], lit = '#fff0d0'; X.armourYard(C); U.feetShadow(C, [120, 250], 590);
  const D = U.fit(C, 'duelist', { torso: 20, head: 6, cape: 12 }, { at: [180, 400], scale: 0.9, hide: ['rapier', 'dagger'] }, { n: [262, 330], f: [270, 270], feet: { n: [110, 560], f: [250, 560] } }); K.lit(C, () => D.draw(), { dx: 5, dy: 3, rim: '#fff0d0' }); U.rapier(C, [262, 330], 100, 200, { k: 0.9 }); D.top(['hand_n']);
  const o = { at: [436, 396], scale: 1.12, hide: ['pin', 'poppet'] }; U.feetShadow(C, [350, 520], 604); const R = U.fit(C, 'hexweaver', { torso: 12, head: 0 }, o, { n: [622, 366], f: [634, 262], feet: { n: [350, 584], f: [520, 584] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#fff0d0' });
  const hit = [758, 226], w = [872, 180], u = [-0.94, 0.34], Fo = { spine: [[1016, 640], [1012, 530], [992, 420], [964, 330], [920, 278]], k: 1.04, face: -1, head: 4, L, lit, eyes: 'slit', seed: 5, glow: 0.14, wind: 0.2 };
  const raw0 = C.raw; C.raw = t => { const m = /^<path d="M(\d+)[^"]*" fill="#c8d0d6"/.exec(t); if (m && +m[1] < 704 && !/^<path d="M6[67]\d/.test(t)) return; return raw0.call(C, t); };   // no spike towards her
  X.silverShield(C, [704, 330], 104, 196, () => { C.raw('<g transform="translate(1502,0) scale(-1,1)" opacity="0.92">'); PV.cloak(C, { ...Fo, k: 0.74, spine: [[880, 620], [878, 540], [868, 450], [850, 390], [822, 350]], shadow: false, lit: '#d8ecf8' }); HX.steelCleaver(C, [846, 206], u, 1, 0.95); C.raw('</g>'); }); C.raw = raw0;
  const M = PV.cloak(C, Fo); const cl = HX.steelCleaver(C, w, u, 1, 1.12); U.LOG('bite ' + JSON.stringify(cl.bite) + ' edge ' + JSON.stringify(cl.edge)); PV.sleeve(C, [958, 340], [990, 236], [w[0] + 26, w[1] - 6], 1.0, { col: M.col, rim: M.rim, op: 0.9, hand: null, drop: 0, lw: 3 }); PV.gripFist(C, w, u, 1.0, { rim: '#fff0d0', op: 0.9 });
  O.knockLines(C, hit, 14, 5); PV.halo(C, hit, 80, 0.7, '#ffffff');
  return C.svg();
};
