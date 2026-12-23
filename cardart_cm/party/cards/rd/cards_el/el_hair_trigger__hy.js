'use strict';
// Hair Trigger (EV1: one fire on the chest, uneven foot. EB, repaired by ED 2026-12-23; EK, 23 Dec: what lands lies on the robe, fire from many heights, slime with a round edge). A watchmaker's bench by lamplight, close. The tip of one finger has just touched the hair-fine wire of a spring snap -> the coil has let go, the steel arm has flown over (the sweep of its light
// hangs in the air) -> the phial in its clip bursts on the breast of the foe leaning across the bench, and the course is out. Anchor: finger on the wire; phial on the breast.
// Layers: shop -> foe -> bench -> base -> him -> wire -> his hand -> arm's sweep -> arm, clip, broken phial -> course.
const N = require('../parts_el24'), P = require('../parts_el16'), X19 = require('../parts_el19'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_hair_trigger', { land: [760, 300], course }), cl = M.CC[course][3], w = P.watchShop(C, {}), vd = course === 'void';
  C.raw('<rect x="106" y="66" width="32" height="31" fill="#1c2838"/><circle cx="121.5" cy="81.5" r="11.5" fill="#e8e4cc"/>');   // the moon whole in one pane
  const o = [566, 432], hair = [408, 368], end = [716, 322], S = P.brassSnap(C, o, { hair, armTo: end });
  const F = P.foe10(C, null, [], { p: [904, 690], k: 1.2, lit: cl, L: [620, 320], glow: 0.34, shadow: false, rimW: 4, alw: 4, bend: [0, 0, 0, -10, -14], dy: [0, 0, 3, 8, 12], face: -1, head: -12, eyes: 'wide', seed: 6, far: { sh: [54, -236], el: [118, -262], wr: [124, -356], hand: 'open' } });
  const h = F.at(19.6, 0.24); if (course === 'water' || course === 'void') F.solid(() => P.take16(C, course, F, [h[0] + 74, h[1] + 14], 30, { seed: 6 }), { cut: 430 });
  const a = -10, k = 0.66, H0 = E4.handPoint(C, [0, 0], a, k, { course }), wr = [hair[0] - 5 - H0.tip[0], hair[1] + 2 - H0.tip[1]];
  const m = M.mage(C, { torso: -4, head: 6 }, { at: [14, 640], scale: 1.42, course }, { n: { to: wr, grip: 0, bend: 1, len: 1.0, roll: 0.6 }, f: { to: [296, 566], grip: -14, bend: 1, len: 1.12 } });
  m.draw({ near: false, far: false }); w.bench(); S.base(); m.top('f', ['mouth', 'fore', 'sleeve'], true); m.top('f', ['hand']);
  F.front([6, -226], [-34, -128], [-94, -88], 'open', true); P.armLine(C, F, [6, -226], [-34, -128]);
  F.solid(() => M.light(C, course, h, 300, 0.7), { cut: 430 }); m.draw({ near: false, far: false }); m.eye();
  S.hairWire(); PV.halo(C, hair, 44, 0.8, cl);
  const H = E4.handPoint(C, wr, a, k, { course }); m.top('n', ['mouth']); P.graded(C, () => { H.draw(); P.bare16(C, m.el_n, wr, a, k, { course }); }, 0.98); m.top('n', ['sleeve']); m.only(['head']); m.eye();
  // the arm's sweep over the top
  const R = P.len(o, end), arcp = (d0, d1, rr) => Array.from({ length: 13 }, (_, i) => { const t = (d0 + (d1 - d0) * i / 12) * Math.PI / 180; return [o[0] + Math.cos(t) * rr, o[1] + Math.sin(t) * rr]; });
  for (const [d0, d1, rr, W, op] of [[-150, S.ang - 4, R, 24, 0.35], [-138, S.ang - 3, R + 6, 9, 0.8], [-120, S.ang - 4, R - 22, 6, 0.6], [-100, S.ang - 4, R - 48, 4, 0.5]]) C.raw(`<path d="${A.ribD(arcp(d0, d1, rr), [0.4, W * 0.4, W], 40, 0.12, 3)}" fill="${vd ? '#8a5ad0' : M.CC[course][0]}" opacity="${op}" ${W > 20 ? 'filter="url(#soft)"' : ''}/>`);
  S.arm();
  // what is left of the phial: its foot in the clip, its walls broken off, shards going on
  const t = S.ang * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]], Q = (x, y) => [end[0] + u[0] * x + n[0] * y, end[1] + u[1] * x + n[1] * y];
  const am = P.ampoule16(C, Q, vd ? '#2a1246' : M.CC[course][0]);
  F.solid(() => { const a = Q(4, 0), q = [a, [P.lerp(a, h, 0.45)[0], P.lerp(a, h, 0.45)[1] - 14], h]; if (course === 'fire') P.fire10(C, [[a[0], a[1] - 9], [q[1][0] + 6, q[1][1] - 30], [h[0] + 14, h[1] - 34]], [[a[0], a[1] + 9], [q[1][0] - 10, q[1][1] + 26], [h[0] - 18, h[1] + 24]], { seed: 6, lick: 34, n: 6, soft: 0.02 }); else if (course === 'frost') P.shards16(C, q, 21, { seed: 6, n: 9 }); else P.stream10(C, course, q, course === 'lightning' ? 24 : 32, { seed: 6, w0: 0.35, end: 0.9, down: 0.7, n: 2 }); }, { cut: 430 }); am.body(); S.clip();
  if (course === 'fire') F.solid(() => { M.light(C, 'fire', h, 120, 0.7); N.blaze24(C, [[-56, 2], [-34, 22], [-8, 10], [18, 34], [44, 20], [66, -2]].map(([x, y]) => [h[0] + x, h[1] + y]), [[0.06, 40, -0.16, 0.2], [0.27, 92, -0.06, 0.26], [0.52, 122, 0.1, 0.28], [0.75, 66, 0.02, 0.24], [0.95, 78, 0.12, 0.18]], { seed: 7 }); const r = PV.rng11(8); for (let i = 0; i < 12; i++) PV.fleck(C, [h[0] - 60 + r() * 110, h[1] - 90 + r() * 90], 1.4 + r() * 2, [r() - 0.5, -1]); }, { cut: 430 });
  else if (course === 'toxin') F.solid(() => N30.slimeHit25(C, course, [h[0] + 4, h[1] - 2], 62, { seed: 8, F, a: -9, up: 0.52, runs: [[-0.66, 0.42, 0.1], [-0.3, 1.5, 0.12], [0.1, 0.3, 0.06], [0.34, 0.72, 0.09], [0.7, 0.24, 0.05]] }), { cut: 430 });
  else F.solid(() => P.hit16(C, course, h, 66, { dir: [1, -0.1], seed: 5, avoid: F.keep(70) }), { cut: 430 });
  am.neck([776, 266], -28, 1.15); if (course !== 'frost') for (const [x, y, s, r, kd] of [[66, 40, 12, 130, 1], [40, 48, 9, 70, 2], [28, -62, 11, 300, 1]]) am.shard(Q(x, y), s, r, kd);
  F.eyes();
  return C.svg();
});
module.exports.courses = true;
