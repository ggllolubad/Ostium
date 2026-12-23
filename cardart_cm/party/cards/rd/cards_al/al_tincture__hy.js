'use strict';
// Tincture (AA, 2026-12-23, repaired). Close, inside a travelling coach at dusk, the lamp swinging on its hook. From a small round glass vial in his raised hand one brown drop is falling -> on to a cube of sugar in the big spoon he holds level ->
// held for the Oracle, who leans in with her hand cupped under it. Layers: coach, window, lamp -> Oracle -> him -> spoon, sugar, the vial by its neck in his fist -> drop.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), PV = require('../parts_pv'), Q = require('../parts_or4'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const S = [530, 346], C = hy.card('al_tincture', { land: [520, 260] }), lit = '#ffd890', r = Z.rng(4);
  Z.coach(C, { lamp: [452, 96] });
  // her, leaning in out of her corner
  const O = Q.seer(C, { at: [196, 664], scale: 1.5, torso: 16, head: 6, cls: 'oracle' }, { n: { to: [486, 434], hand: 'cup' }, f: { to: [330, 760], hand: 'fist' } }); O.draw();
  // him: far arm high with the dropper, near arm level with the spoon
  const VA = 158, VC = [-0.927, 0.375], T0 = [554, 180], back = d => [T0[0] - VC[0] * d, T0[1] + 2 - VC[1] * d], D0 = back(72), V0 = back(202), H = [700, 364], R = Z.al(C, { torso: 10, head: 6 }, { at: [962, 690], scale: 1.42, mirror: true, ground: false, lit: { dx: 5, dy: 4, rim: lit } }, {
    f: { to: D0, grip: VA, front: true, held: X => Z.vial(X, V0, VA, 1.05, { sd: -1, neck: 56, stopper: false }) },
    n: { to: H, grip: 188, held: X => Z.spoon(X, S, [762, 374], 1) } });
  R.put();
  // the lump and the drop
  Z.sugarCube(C, [S[0] - 4, S[1] + 1], 46); const dp = [T0[0] - 6, 254]; PV.halo(C, dp, 46, 0.6, '#ffd890'); C.raw(`<path d="M${dp[0]},${dp[1] - 27}C${dp[0] + 4},${dp[1] - 12} ${dp[0] + 14},${dp[1] - 4} ${dp[0] + 14},${dp[1] + 7}A14,14 0 0 1 ${dp[0] - 14},${dp[1] + 7}C${dp[0] - 14},${dp[1] - 4} ${dp[0] - 4},${dp[1] - 12} ${dp[0]},${dp[1] - 27}Z" fill="${Z.lin(C, [dp[0] - 14, 0], [dp[0] + 14, 0], [[0, '#b8661c'], [0.5, '#7a380c'], [1, '#3a1604']])}" stroke="${INK}" stroke-width="3.6"/><ellipse cx="${dp[0] - 5}" cy="${dp[1] + 4}" rx="3" ry="6" fill="#ffe8b8"/>`);
  return C.svg(); };
