'use strict';
// Unbroken: a hammer brought down face first on the millstone, and it is the hammer that breaks: the striking end of
// its head shears off at a crack and flies, iron chips skitter across the stone, which is unmarked. The hammer is the
// painted one from the object library, cut along a crack.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f, poly } = K;
module.exports = () => {
  const C = hy.card('bw_unbroken', { land: [700, 200] }), at = [420, 400], h = 380;
  C.raw(`<ellipse cx="${at[0]}" cy="${at[1] + h * 0.47}" rx="${h * 0.78}" ry="26" fill="#000" opacity="0.45" filter="url(#soft2)"/>`);
  K.obj(C, 'bw_unbroken', { at, h, rot: -2 });
  const hit = [600, 300], face = [30, 205], a = -110, s = 0.6, id = 'or_late_blow';
  // the crack across the head, in the hammer's own pixels: the face end lost, the rest kept on the haft
  const crack = [[214, 60], [230, 100], [200, 140], [232, 180], [208, 240]];
  const keep = 'k' + C.id_(), lost = 'l' + C.id_(), ext = [[214, -100], ...[[214, 60], [230, 100], [200, 140], [232, 180], [208, 240]], [208, 1200]];
  C.def(`<clipPath id="${keep}"><path d="${poly([[1200, -100], ...ext, [1200, 1200]])}"/></clipPath><clipPath id="${lost}"><path d="${poly([[-200, -100], ...ext, [-200, 1200]])}"/></clipPath>`);
  const rimD = (C2, sg) => C2.cel(poly(crack.slice(1, -1).concat(crack.slice(1, -1).reverse().map(([x, y]) => [x + sg * 16, y]))), '#b8bcc2', { w: 7, hatch: 0, tone: 0.1, light: poly(crack.slice(1, -1).map(([x, y]) => [x + sg * 6, y]).concat(crack.slice(1, -1).reverse())) });
  // the head and haft, still standing on the stone where it struck
  P.inImg(C, [216, 150], [hit[0] + 10, hit[1] - 10], a, s, C2 => { C2.raw(`<g clip-path="url(#${keep})">`); P.pin(C2, id, [0, 0], [0, 0], 0, 1, { filter: 'url(#fig)' }); C2.raw('</g>'); rimD(C2, 1); });
  // the sheared face, thrown up and back off the stone, turning
  P.inImg(C, [100, 200], [hit[0] - 200, hit[1] - 210], a - 150, s, C2 => { C2.raw(`<g clip-path="url(#${lost})">`); P.pin(C2, id, [0, 0], [0, 0], 0, 1, { filter: 'url(#fig)' }); C2.raw('</g>'); rimD(C2, -1); });
  for (const [dx, dy, r, k] of [[-190, -50, 30, 0.42], [-60, -80, -50, 0.32], [-230, 10, 80, 0.34], [-140, 20, -20, 0.3], [20, -60, 60, 0.26]]) P.ironChip(C, [hit[0] + dx, hit[1] + dy], r, k);
  // its flight: motion strokes back along the path from the stone
  C.streaks({ from: [hit[0] - 60, hit[1] - 60], dir: [-1, -1.1], n: 5, len: 120, spread: 40, col: C.pal[3], op: 0.5 });
  hy.hit(C, [hit[0] - 90, hit[1] + 26], 100, [-1, -0.3]);
  return C.svg();
};
