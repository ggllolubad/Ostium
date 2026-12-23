'use strict';
// Penance (id bw_penitents_blow; batch bw-A, 2026-12-22). A bare chapel at first light, nobody else in it. He has set his door and mace against the wall and gone down on one knee ->
// he strikes his own breastplate with his closed fist: a bright dent, dust out of the seams, the iron barbs on his shoulder standing up. Anchor: fist and dent. Layers: wall, window, altar, door, mace -> him -> barbs -> dent -> near arm -> dust.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_penitents_blow', { land: [440, 290] }); Z.bareChapel(C, {});
  Z.soft(C, 600, 530, 70, 9, 0.6); Z.hisDoor(C, [[566, 214], [658, 206], [640, 518], [542, 530]], { edge: 'l', th: [-14, 4], kn: 'r', lx: 1, sk: 0.75, shade: 0.12 });
  Z.maceStaff(C, [704, 250], [676, 532], { w: 12, L: 82 });
  const o = { at: [306, 408], scale: 1.0, feet: { n: [150, 560], f: [404, 562] } }, hit = [346, 298];
  const R = W.him(C, { torso: -4, head: 16 }, o, { n: { to: [206, 440], open: true, spread: 0.15, curl: 0.5, len: 1.25, bend: 1 }, f: { to: [hit[0] + 14, hit[1] + 2], len: 1.5, bend: -1, grip: -70 } });
  R.shadow(606); R.draw();
  const sh = R.sh_n, S = (b, a, l, o2) => W.ironSpike(C, b, a, l, 11, Object.assign({ lx: 1 }, o2)); C.raw('<g>'); S([sh[0] - 36, sh[1] - 22], -140, 66); S([sh[0] - 8, sh[1] - 40], -104, 74); S([sh[0] + 24, sh[1] - 34], -66, 66); S([sh[0] - 40, sh[1] + 14], 176, 58); S([sh[0] - 4, sh[1] - 4], -120, 46, { toward: 0.7 }); C.raw('</g>');
  Z.blowMark(C, [hit[0] - 8, hit[1] + 2], 44); R.top('f', ['fore', 'hand'], true);
  Z.crumbs(C, [hit[0] - 6, hit[1] + 30], 100, 90, 90, 14, { seed: 3, col: '#c8b898', s: 0.5 }); Z.crumbs(C, [hit[0] - 20, hit[1] - 30], -110, 60, 70, 8, { seed: 5, col: '#c8b898', s: 0.5 });
  Z.crumbs(C, [hit[0] + 20, hit[1] - 34], -50, 60, 100, 12, { seed: 9, col: '#d8c8a8', s: 0.45 }); Z.dustLow(C, [[hit[0] + 20, 346], [hit[0] + 90, 366], [hit[0] + 150, 360]], 10, 26, { n: 14, op: 0.42, col: '#fff0d4', seed: 9 });
  return C.svg();
};
