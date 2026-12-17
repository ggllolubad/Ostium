'use strict';
// Blot Spread. No hero. Chain: three foes stand in a line against a great sheet of vellum -> the middle foe is soaked in
// two inks, fire and water -> the ink bleeds out of it sideways through the vellum behind, feathering along the fibres
// like a blot -> it reaches the foes either side, and the same two inks well up on them (copy every course to the
// neighbours).
// Anchors: the vellum hangs by two cords from a rail that runs out of the frame; each foe's inks are on its measured breast.
// Layers: rail; cords; vellum; the bleed through it; foes; their inks (in each foe).
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_blot_spread', C = hy.card(id, { land: [560, 300], course: 'water' });
  P.inkDefs(C);
  // the vellum behind them, hung flat, its ruled lines of writing
  // the rail it hangs from (running out of the frame at both ends) and the two cords that tie its corners up
  C.cel(poly([[-30, 2], [1150, -6], [1150, 22], [-30, 30]]), '#5a3e24', { w: 4.5, shadow: poly([[-30, 16], [1150, 8], [1150, 30], [-30, 34]]), hatch: 0.3 });
  const vat = [560, 318], vh = 510, vrot = -2, V = q => P.objPt(id, vat, vh, vrot, q);
  for (const [cx2, rx2] of [[36, 150], [868, 980]]) { const c = V([cx2, 14]); S.rope(C, [[rx2, 14], [(rx2 + c[0]) / 2 + 4, (14 + c[1]) / 2 + 8], c], 6); S.knot(C, [rx2, 14], 7, 20); S.knot(C, c, 6, -30); }
  EL.obj(C, id, { at: vat, h: vh, rot: vrot });
  // the sheet hangs a little slack: two soft folds of shade down it, and its lower edge in shadow
  for (const [x0, w0] of [[250, 60], [640, 80]]) { const a0 = V([x0, 30]), a1 = V([x0 + w0, 30]), b1 = V([x0 + w0 + 20, 720]), b0 = V([x0 + 10, 720]); C.raw(`<path d="${poly([a0, a1, b1, b0])}" fill="#3a2a16" opacity="0.14" filter="url(#soft)"/>`); }
  // the blot bleeding through it from the middle foe: feathered tendrils of ink spreading left and right along the fibres
  const mid = [560, 352];
  for (const [cs, dy] of [['water', -30], ['fire', 40]]) for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) { const pts = [[mid[0] + sg * 40, mid[1] + dy + (k - 1.5) * 14]]; let q = pts[0];
    for (let i = 0; i < 7; i++) { q = [q[0] + sg * (30 + C.r() * 14), q[1] + (C.r() - 0.5) * 16]; pts.push(q); }
    P.dry(C, pts, 16 - k * 2, EL.INKC[cs].body, { dry: 0.6, op: 0.55, bristles: 6, profile: t => 1 - 0.7 * t }); }
  C.raw(`<path d="${CK.pathD(CK.blob(C.r, mid, 110, 16, 0.5, 1.1), true)}" fill="${EL.INKC.water.body}" opacity="0.35" filter="url(#kRag)"/>`);
  // the three foes; the middle one soaked, the two beside it with the same inks welling up where the blot reached them
  const Fl = hy.foe(C, 'recoil', { at: [290, 606], h: 400, flip: false }), Fm = hy.foe(C, 'stand', { at: [560, 606], h: 450 }), Fr = hy.foe(C, 'stand', { at: [836, 606], h: 380 });
  EL.inFoe(C, Fm, () => { EL.inkBlot(C, EL.onFoe(Fm, 0.62, 0.45), 30, 'water', { runs: 2 }); EL.inkBlot(C, EL.onFoe(Fm, 0.42, 0.5), 28, 'fire', { runs: 2 }); });
  for (const F of [Fl, Fr]) EL.inFoe(C, F, () => { EL.inkBlot(C, EL.onFoe(F, 0.58, 0.5), 17, 'water', { runs: 1 }); EL.inkBlot(C, EL.onFoe(F, 0.4, 0.52), 16, 'fire', { runs: 1 }); });
  return C.svg();
};
