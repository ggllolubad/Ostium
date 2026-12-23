'use strict';
// Settle (SE, 2026-12-23). A hay loft on a still afternoon, one window open. The Duelist has stood wound up like a spring -> the Vessel has laid a palm between his shoulder blades and now takes it away: its warmth still stands on the cloth -> the shoulders have come down, the hands hang open, the eyes are shut -> even the dust in the light is settling.
// Medium, both upright, an arm's length apart. Anchor: the palm just off the back. Layers: loft -> light -> Duelist, print -> Vessel -> motes.
const K = require('../r2kit'), U = require('../parts_du2'), M = require('../parts_ve4'), C6 = require('../parts_ve6'), X = require('../parts_sh4'), { G, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('t_ve_settle', { land: [560, 260] }), lit = '#ffeac0', c = X.gableLoft(C, { to: [[520, 640], [900, 640]] });
  const s = 1.36, hip = [752, 600], D = U.fit(C, 'duelist', { torso: 2, head: 12, sash: 0 }, { at: hip, scale: s, hide: ['rapier', 'dagger', 'cape'] }, { n: [hip[0] + 28, hip[1] - 26], f: [hip[0] + 70, hip[1] - 34], feet: { n: [hip[0] - 20, 960], f: [hip[0] + 40, 956] } });
  X.halo(C, 0.25, () => X.dimmed(C, 1.12, () => K.lit(C, () => D.draw(), { dx: 5, dy: 4, rim: lit, solid: 1 })));
  // the scowl gone, the eyes shut
  X.el(C, 809, 249, 17, 13, '#96745c', 1, X.lb(C, 3)); X.el(C, 834, 257, 6, 6, '#584036', 1, X.lb(C, 1)); X.line(C, [[798, 254], [804, 259], [811, 260], [819, 257]], 2.4, '#24120c'); X.line(C, [[800, 260], [806, 264], [813, 264]], 1.6, '#6a4632', 0.8); X.line(C, [[829, 258], [833, 261], [838, 259]], 2.4, '#1c0e0a'); X.line(C, [[793, 244], [801, 238], [811, 237], [821, 241]], 3.8, '#24140e');
  const pw = [698, 372]; X.clip(C, 'M672,250H800V520H672Z', () => X.palmWarm(C, null, pw, 36, -8, { k: 0.72 })); PV.halo(C, [680, 372], 80, 0.35, '#ffc870');
  const v = 1.36, R = M.monk(C, { torso: 3, head: 8 }, { at: [316, 600], scale: v, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: [584, 356], bend: 1, open: true, view: 'back', point: -24, curls: [0.1, 0.06, 0.1, 0.18], spread: 0.2 }, f: { to: [452, 566], bend: 1, open: true, view: 'back', point: 66, curls: [0.4, 0.4, 0.45, 0.5] } });
  X.halo(C, 0.25, () => C6.inked(C, () => R.draw(), { k: 1.1 }));
  c.beam(0.55); c.motes(380, { clear: [[790, 270, 60], [380, 260, 70]] }); return C.svg(); };
