'use strict';
// Posset. In an attic sick room, rain on the panes, he holds out a big two-handled posset pot; the Oracle, sitting up in bed, has taken its other handle, the Alchemist in the next bed is already drinking from a cup of it; its steam goes from face to face and the colour is back in their cheeks.
// Anchor: the pot between two hands. Layers: attic, window -> bed heads, pillows -> Oracle, Alchemist -> quilts -> him -> pot -> hands -> steam.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), U = require('../parts_du2'), Q4 = require('../parts_or4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), X = require('../parts_fxb'), Y = require('../parts_vez'), { hy } = K;
module.exports = () => { const C = hy.card('ve_warm_breath', { land: [430, 300] }), lit = '#fff0d0'; H.attic(C, { L: [520, 300] }); H.herbBundle(C, [246, 60], 92, { seed: 4 }); H.herbBundle(C, [884, 62], 84, { seed: 7, col: '#8c7450' });
  const y = 486; H.sickBed(C, 316, 742, y, 600, 'back'); H.sickBed(C, 806, 1190, y, 600, 'back', { seed: 7 });
  const pc = [412, 330], hr = [pc[0] + 82, pc[1] - 8], hl = [pc[0] - 82, pc[1] - 8];
  const S = Q4.seer(C, { at: [660, 500], scale: 0.86, mirror: true, torso: 4, head: 2 }, { n: { to: [hr[0] - 8, hr[1] + 2], hand: 'fist', abs: 186 }, f: { to: [pc[0] + 40, pc[1] + 40], hand: 'cup', abs: 200 } });
  const inBed = fn => V.clipIn(C, 'M-10,-10H1130V552H790V480H742V552H-10Z', fn); inBed(() => H.crisp(C, () => S.draw(), { k: 1.14 }));
  const al = U.fit(C, 'alchemist', { torso: 2, head: -4 }, { at: [1034, 500], scale: 0.86, mirror: true, hide: ['flask', 'still', 'hose', 'pipe', 'pack'] }, { n: [952, 290], f: [954, 420] });
  V.clipIn(C, 'M-10,-10H1130V552H790V480H742V552H-10ZM1050,256V292L1080,298V256Z', () => H.crisp(C, () => BM.litUp(C, () => al.draw(), { dx: 4, rim: lit }), { k: 1.12 })); V.beaker(C, [951, 276], 62, 0.68, {}); Y.cupFingers(C, [953, 275], 62, 21, 0.76, -5, { col: '#725c46', lt: '#c4aa84', dk: '#2a2018' });
  for (const [x, y0] of [[1004, 264], [622, 330]]) { PV.halo(C, [x, y0], 17, 0.75, '#e0583c'); }
  H.sickBed(C, 316, 742, y, 600, 'front', { lap: [[322, 482], [346, 458], [378, 456], [420, 470], [480, 466], [534, 448], [580, 460], [640, 482], [700, 484], [732, 482]] });
  H.sickBed(C, 806, 1190, y, 600, 'front', { seed: 7, lap: [[812, 484], [832, 460], [860, 456], [900, 464], [944, 450], [984, 462], [1030, 484], [1100, 484], [1180, 482]] });
  const R2 = M.monk(C, { torso: 10, head: 4 }, { at: [176, 440], scale: 0.98, lit: { dx: -4, rim: lit } }, { n: { to: hl, grip: -90, bend: 1, drop: 40 }, f: { to: [pc[0] - 30, pc[1] + 50], flat: true, point: -8, cup: 0.3, bend: 1, drop: 36 } });
  H.crisp(C, () => R2.draw(), { k: 1.12 });
  H.crisp(C, () => H.possetPot(C, pc, 1), { k: 1, glow: 0.1 });
  H.crisp(C, () => { R2.top('n', ['hand']); R2.top('f', ['front']); }, { k: 1.12 }); H.crisp(C, () => S.hand('n'), { k: 1.14 });
  F9.steamUp(C, [pc[0] + 4, pc[1] - 54], 200, 96, { seed: 5, lean: 0.16, op: 0.85 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
