'use strict';
// Warded Door (el-p2, 2026-12-22). A farmhouse by night, seen from its yard. The heavy door stands shut in its frame and the ward sign burns on it in the living course -> the foe that laid hands on it has been
// flung off the step and is still in the air, on its back. In the lit window beside the door the bulwark waits with his mace; facing him, he who set the sign, his eye alight.
// Anchor: the sign on the door's leaf. Layers: house -> room behind the window (bulwark, him) -> window bars -> sign -> burst -> foe over the yard.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), EL = require('../parts_el'), W = require('../parts_bw'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_sigil_on_the_door', { land: [560, 330], course }), cl = M.CC[course][3], c = E6.farmNight(C, { warm: cl }), l = c.leaf, o = [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[2][1]) / 2 - 8];
  c.room(() => { const w = c.win, y = w[0][1], x0 = w[0][0], x1 = w[1][0]; const m = M.mage(C, { torso: 0, head: 0 }, { at: [x0 + 22, y + 52], scale: 0.62, course }, { n: { to: [x0 + 62, y + 24], open: true, bend: 1, len: 1 }, f: { to: [x0 + 60, y + 26], open: true, bend: 1 } }); m.draw(); m.eye(); const b = W.him(C, { torso: 0, head: 2 }, { at: [x1 - 48, y + 70], scale: 0.62, mirror: true }, { n: { to: [x1 - 98, y - 8], mace: true, grip: -92, bend: 1, len: 1.3 } }); b.draw(); });
  // the sign, burning on the planks
  const st = EL.runePts('ward', o, 236, { sx: 1.0 }), ds = `M${l.map(p => p.map(f).join(',')).join('L')}Z`; M.light(C, course, o, 330, 0.75); C.raw(`<path d="${ds}" fill="${cl}" opacity="${course === 'void' ? 0.1 : 0.16}"/>`); E4.cutGlyph(C, st, 15, course, { k: 0.8 });
  const line = (q, W, i, n, k) => course === 'frost' ? E6.iceLine(C, q, W * 1.35, { seed: 4 + i * 5, n }) : E4.living(C, q, W, course, { seed: 4 + i * 5, ks: [0.5, 0.8, 0.5, 0.9, 0.6, 0.5], k });
  st[0].slice(1).forEach((b, i) => { const a = st[0][i], q = Array.from({ length: 41 }, (_, j) => [a[0] + (b[0] - a[0]) * j / 40 + Math.sin(j * 0.2 + i * 2) * 2.4, a[1] + (b[1] - a[1]) * j / 40]); line(q, 11, i, 3, course === 'water' || course === 'toxin' ? 0.5 : 0.8); });
  // the boss: one closed line, quieter than the rim
  { const z = st[1], q = z.slice(1).flatMap((b, i) => Array.from({ length: 12 }, (_, j) => [z[i][0] + (b[0] - z[i][0]) * j / 12, z[i][1] + (b[1] - z[i][1]) * j / 12])); q.push(z[0]); if (['fire', 'frost', 'void'].includes(course)) line(q, 7, 9, 2, 0.4); }
  // the foe, off its feet, thrown out over the yard
  C.raw('<ellipse cx="270" cy="578" rx="230" ry="17" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const fo = { spine: [[398, 492], [372, 444], [322, 392], [262, 340], [234, 306]], w: [148, 124, 94, 80, 42], k: 0.94, face: 1, head: -26, L: o, lit: cl, eyes: 'wide', seed: 6, glow: 0.3, shadow: false, wind: 0, near: { el: [378, 292], wr: [462, 262], hand: 'open' }, far: { el: [330, 246], wr: [402, 180], hand: 'open' } }; E6.tornHem(C, PV.cloakAt(C, fo), cl);
  const F = PV.cloak(C, fo), h = F.at(11.5, 0.3);
  E6.take6(C, course, F, { c: h, r: 60 }, { seed: 5, k: 0.7 }); M.cast(C, course, [o[0] - 74, o[1] + 14], [h[0] + 34, h[1] - 6], { w: 66, seed: 7 }); E6.hit6(C, course, [h[0] + 14, h[1] - 4], 50, { dir: [-1, 0.1], avoid: F.eyesAt.map(e => [...e, 40]), seed: 6 }); E.eyes(C, F, 0.94);
  return C.svg();
};
module.exports.courses = true;
