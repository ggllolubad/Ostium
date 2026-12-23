'use strict';
// Touch the Relic (SB, 2026-12-23). A wall of relics by lamp light. The Vessel lays bare fingertips on the roof of a small silver casket -> where he touches, frost flowers break out of the silver, run along its ridge and up through the air -> and close into a round shield of clear ice before the Oracle, who looks at it from behind.
// Close, two half figures. Anchor: the casket's ridge. Layers: wall, niches -> Oracle -> shield of ice -> ledge things -> casket -> frost -> Vessel -> his fingers.
const K = require('../r2kit'), M = require('../parts_ve4'), Q = require('../parts_or4'), G = require('../parts_wo1'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('touch_the_relic', { land: [470, 330] }), c = H.relicNiche(C), rim = '#bfe6ff';
  // left niche: a tall silver candlestick, its candle burning
  { const b = 440, d = `M6,${b}V197.4Q6,120 92,120Q178,120 178,197.4V${b}Z`; C.raw(`<path d="${d}" fill="${G.rad(C, [70, 250], 230, [[0, '#8a5a34'], [0.4, '#40302c'], [1, '#17111a']])}"/>`); G.clip(C, d, () => { require('../parts_al').lathe(C, [66, 440], [[0, 34], [8, 34], [14, 22], [24, 9], [40, 7], [52, 14], [62, 7], [92, 6], [102, 13], [110, 7], [120, 9], [126, 25], [132, 26]], { e: 0.2, col: '#9ca4ac', dark: '#22262c', lite: '#ffffff', w: 4 }); H.fatCandle(C, [66, 310], 15, 54, { fl: 34 }); }); }
  c.lamp(300, 428); c.lamp(1090, 430);
  const O = Q.seer(C, { at: [846, 540], scale: 1.22, mirror: true, torso: -4, head: -2, lit: { dx: 6, dy: 4, rim } }, { n: { to: [806, 452], hand: 'open' }, f: { to: [700, 330], hand: 'open' } }); H.glow(C, 0.12, () => O.draw());
  H.iceRound(C, [740, 256], 176, { from: 150, seed: 6, reach: 0.72 });
  const top = H.silverCasket(C, [480, 446], 188), root = [600, 356]; void root;
  const at = [170, 560], s = 1.36, R = M.monk(C, { torso: 10, head: 10 }, { at, scale: s, lit: { dx: -6, dy: 4, rim } }, { n: { to: [top[0] - 62, top[1] - 14], bend: 1, open: true, view: 'back', point: 22, curls: [0.1, 0.1, 0.16, 0.3], spread: 0.14 }, f: null });
  H.glow(C, 0.12, () => R.draw());
  // the frost: out of the ridge under his fingers, then up to the shield
  for (const [x, a, l, b, sd] of [[-10, -60, 60, 40, 3], [14, -34, 96, -14, 4], [30, -80, 64, 50, 5], [44, 10, 60, -40, 6], [54, -40, 130, -4, 7], [70, -66, 90, 30, 8], [66, 20, 54, 30, 9]]) H.frond(C, [top[0] + x, top[1] + 2], a, l, { seed: sd, bend: b, w: 5 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
