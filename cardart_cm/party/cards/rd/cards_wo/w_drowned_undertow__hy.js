'use strict';
// Undertow (WB, 2026-12-22). The nave of a sunken cathedral, the sea up to its capitals. From the choir step the Oracle turns her hand down over the water -> a round black hole has opened in it -> a foe, sunk to the breast, a pew and the altar candles go round and down into it.
// Layers: nave, water -> whirl far wall -> pew, far candles -> foe (cut by the near lip) -> near lip, near candles -> step -> her. Anchor: the foe in the black hole.
const K = require('../r2kit'), PV = require('../parts_pv'), Q = require('../parts_or4'), V = require('../parts_pv5'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K, D2 = Math.PI / 180;
module.exports = () => { const C = hy.card('w_drowned_undertow', { land: [740, 440] });
  const c = H.drownedNave(C, {}), cx = 1.0, cz = 5.7, s = c.s(cz), w = H.whirl(C, c, cx, cz, 1.72, 1.35); w.far();
  const flo = (a, q, h, wd, lean, y = 0) => { const p = w.at(a * D2, q); H.rings(C, p, wd * 1.4, 0.4, 2, { w: 2.4, seed: a }); H.taper(C, [p[0], p[1] + 3], h, wd, lean); };
  flo(52, 1.75, 46, 12, 8);
  { const o = [cx - 0.42, -0.5, cz + 0.5], q = H.frame3([-1.5, 1.02, 0.75]); w.cut(() => H.pew(C, (a, b, d) => c.P(...q(o, a * 0.98, b * 0.92, -d * 0.92)), { col: '#8a5c38' })); }
  const f0 = c.P(cx, 0, cz), foot = [f0[0] - 8, f0[1] + 262], lit = '#b8f4d4';
  w.cut(() => { H.armed(C, { rim: lit }, [f0[0] + 40, f0[1] + 6], [f0[0] + 116, f0[1] - 6], [f0[0] + 136, f0[1] - 74], 0.56, -60, { kind: 'axe', L: 92, side: -1 });
    H.foe(C, foot, 392, { k: 0.56, face: -1, bend: [60, 46, 20, 0, -8], head: -20, L: [440, 160], lit, eyes: 'wide', shadow: false, mark: 'weed', sd: 1, low: false, armN: [[f0[0] - 96, f0[1] - 22], [f0[0] - 100, f0[1] - 104], { hand: 'open', flip: true }] }); });
  w.near(); flo(-150, 1.5, 54, 15, -18); flo(-38, 1.5, 56, 15, 16);
  // the choir step she stands on
  c.tiled([-3.6, 0, 3.55], [2.25, 0, 0], [0, 0.16, 0], 5, 1, '#8ca894', { brick: false, w: 2.6 }); c.tiled([-3.6, 0.16, 3.55], [2.25, 0, 0], [0, 0, 1.75], 5, 4, '#9cb8a0', { brick: false, w: 2, vary: 0.12 }); c.face([[-1.35, 0, 3.55], [-1.35, 0, 5.3], [-1.35, 0.16, 5.3], [-1.35, 0.16, 3.55]], '#4c6458');
  c.tiled([-3.6, 0.16, 3.95], [1.95, 0, 0], [0, 0.18, 0], 4, 1, '#8ca894', { brick: false, w: 2.6 }); c.tiled([-3.6, 0.34, 3.95], [1.95, 0, 0], [0, 0, 1.2], 4, 3, '#a4c0a8', { brick: false, w: 2, vary: 0.14, cols: ['#a4c0a8', '#6c8878'] }); c.face([[-1.65, 0.16, 3.95], [-1.65, 0.16, 5.15], [-1.65, 0.34, 5.15], [-1.65, 0.34, 3.95]], '#4c6458');
  { const a = c.P(-1.35, 0, 3.55), b = c.P(-1.35, 0, 5.3), l = c.P(-3.6, 0, 3.55); H.line(C, [l, a], 5, '#c8f0dc', 0.6); H.line(C, [a, b], 3.4, '#c8f0dc', 0.6); }
  const p = c.P(-2.2, 0.34, 4.45), R = Q.seer(C, { at: [p[0], p[1] - 300 * 0.62], scale: 0.62, torso: 8, head: 8, lit: { dx: 5, dy: 4, rim: '#c8f4dc' } }, { n: { to: [p[0] + 136, p[1] - 216], hand: 'flat', a: 6 }, f: { to: [p[0] + 164, p[1] - 262], hand: 'flat', a: 4 } }); G.shade(C, p[0], p[1] + 2, 90, 10); R.draw();
  return C.svg(); };
