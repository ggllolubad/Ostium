'use strict';
// Paralysing Sting (WD, 2026-12-23). Inside a spire, before a slab of comb that has come down off the wall. The Hexweaver holds a wasp's sting as long as a dagger -> she has driven it into the foe's shoulder -> it stands locked in the middle of a step, axe up, its robe drawn over the raised knee, one boot off the floor; small lightning runs under its cloth from the wound.
// Anchor: the sting in the shoulder. Layers: hall, hole -> slab -> axe arm, leg, foe -> lightning in the cloth -> sting -> her, near fist over it.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), A5 = require('../parts_al5'), U = require('../parts_du2'), N = require('../parts_hxu'), V = require('../parts_pv5'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_hive_paralysing_sting', { land: [560, 260], course: 'toxin' }), lit = '#e8d0ff';
  D.combHall(C, { hole: [912, 132, 124, 112], slab: [[-70, 120], [480, 30], [610, 500], [40, 600]], seed: 5 });
  D.wasp(C, [1036, 574], 0.95, 168, { wing: 1, out: false, flip: false }); G.shade(C, 1034, 594, 90, 9, 0.6, '#080306');
  const M0 = { L: [880, 130], lit, glow: 0.16, eyes: 'wide', seed: 5 }, ft = [330, 596], k = 0.9;
  G.shade(C, 330, 598, 150, 13, 0.75, '#080306'); G.shade(C, 500, 592, 80, 9, 0.6, '#080306');
  V.armed(C, [286, 236], [186, 230], [166, 140], k, -76, { kind: 'axe', L: 92, side: 1, rim: lit });
  BM.foeLeg(C, { rim: lit }, [384, 402], [486, 416], [500, 516], -14, 0.9, { top: 0.3 });
  const M = A5.foeTall(C, ft, 510, { ...M0, k, face: 1, bend: [-24, -10, 6, 22, 30], head: -14, shadow: false });
  require('../parts_lx').strideRobe(C, M, [406, 340], [494, 412], [523, 458], [398, 590], { k: 0.9, rim: lit }); const P = [392, 266]; D.crawl(C, M, P, { seed: 7, w: 2.2, n: 8 });
  const gp = [550, 194], g = [gp[0] + 21, gp[1] + 6], an = Math.atan2(P[1] - gp[1], P[0] - gp[0]) * 57.3, s = 1.0, R = U.fit(C, 'hexweaver', { torso: 10, head: 4, skirt: 10 }, { at: [856, 340], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, { f: g, n: [770, 336], feet: { n: [948, 548], f: [764, 548] } });
  G.shade(C, 860, 584, 170, 14, 0.75, '#080306');
  const st = () => D.sting(C, P, an, 238, 17, { kl: 0.66, bead: false, seed: 4 });
  G.clip(C, `M${P[0] + 6},-10H1130V622H${P[0] - 60}V${P[1] + 60}Z`, st);
  require('../parts_lvm').wound(C, P, [Math.cos(an / 57.3), Math.sin(an / 57.3)], 1.15, { runs: [[-6, 74, 7], [10, 40, 5]], rim: lit });
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: lit, solid: 1 }); G.clip(C, 'M-10,-10H640V622H-10Z', st); N.farFist(C, R, s, { m: -1 }); R.top(['hand_n']);
  return C.svg(); };
