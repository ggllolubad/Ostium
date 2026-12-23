'use strict';
// Transcribe. In the lamp room of a lighthouse he peels a sheet of parchment off a burning foe's breast like the leaf of a book: the same burning stain is on it, line for line, mirrored.
// Anchor: the hinge between breast and sheet; the stain lies as far left of it as its copy lies right. Layers: lamp room -> foe, stain -> sheet, copy -> him, fists on the sheet's edge.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, smooth, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_copy_the_page', { land: [470, 340] }); B.lampRoom(C, {}); const lit = '#ffd890', hx = 392;
  const F = V.foe(C, [262, 800], 700, 1, { bend: [-10, 0, 6, 2, -6], head: -8, L: [560, 90], lit, eyes: 'wide', seed: 4, far: null, w: [120, 112, 104, 98, 44] });
  F.sword(F.sh(-1), [96, 410], [70, 296], -96, 190, 12); F.arm(F.sh(1), [366, 516], [268, 520], 'fist');
  const by = 366; B.burn(C, (x, y) => [298 + x * 0.86, by + y * 0.92], 'cloth', 4);
  // the sheet: hinged on the breast at hx, swung open toward him
  const TL = [hx - 14, 222], TR = [662, 196], BR = [654, 512], BL = [hx + 4, 506], top = [TL, [hx + 40, 196], [530, 210], [610, 200], TR], bot = [BR, [578, 520], [500, 508], [hx + 50, 522], BL], d = `${smooth(top, false)}L${smooth(bot, false).slice(1)}Q${hx + 18},360 ${TL}Z`;
  C.raw(`<path d="${d}" fill="#000" opacity="0.4" transform="translate(10,14)" filter="url(#soft)"/>`); V.P(C, d, V.grad(C, [[0, '#7a5c34'], [0.12, '#c8a870'], [0.3, '#f0dcae'], [0.75, '#f8e8c0'], [1, '#d8bc84']], { x1: hx, x2: 662, y2: 0 }), `stroke="${INK}" stroke-width="6" stroke-linejoin="round"`);
  V.clipIn(C, d, () => { const r = PV.rng11(5); for (let i = 0; i < 40; i++) C.raw(`<path d="M${f(hx + r() * 270)},${f(200 + r() * 320)}q${f(r() * 20)},${f((r() - 0.5) * 6)} ${f(20 + r() * 30)},0" stroke="#a88450" stroke-width="1.6" fill="none" opacity="0.4"/>`); });
  C.raw(`<path d="M${TL[0]},${TL[1]}Q${hx + 18},360 ${BL[0]},${BL[1]}" stroke="#fff4d0" stroke-width="3" fill="none" opacity="0.8" transform="translate(5,0)"/>`);
  // what still joins them: threads of fire drawn out across the hinge
  for (const [y0, dy] of [[298, 10], [352, 14], [404, 12]]) { const q = [[334, y0], [372, y0 + dy], [410, y0 + dy + 2], [470, y0 + 2]]; C.raw(`<path d="${A.ribD(q, [5, 2, 1.6, 5], 30, 0.3, y0)}" fill="#e8641a"/><path d="${A.ribD(q, [2.4, 1, 0.8, 2.4], 30, 0.2, y0)}" fill="#fff0b0"/>`); }
  B.burn(C, (x, y) => [512 - x * 1.0, by + y * 0.98], 'sheet', 4);
  const R = M.monk(C, { torso: 8, head: 6 }, { at: [878, 590], scale: 1.2, mirror: true, lit: { dx: 7, rim: '#ffe4a8' } }, { n: { to: [656, 470], grip: -92, bend: 1, drop: 44, len: 1.05 }, f: { to: [662, 236], grip: -92, bend: 1, len: 1.0, view: 'palm' } });
  V.bright(C, 1.14, () => R.draw());
  return C.svg(); };
