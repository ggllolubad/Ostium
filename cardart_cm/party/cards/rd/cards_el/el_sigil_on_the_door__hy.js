'use strict';
// Warded Door (el-p2, 2026-12-22; repaired by EI, 2026-12-23). A farmhouse by night, seen from its yard. The heavy door stands shut in its frame and the ward sign burns on it in the living course -> what laid hands on it has been
// flung off the step and is still in the air, on its back, both legs kicked up. In the lit window beside the door the bulwark waits, his helm clear against the lit room; facing him, he who set the sign, his eye alight.
// Anchor: the sign on the door's leaf. Layers: house -> room behind the window (bulwark, him) -> window bars -> sign -> foe -> burst out of the sign -> hit.
const Z = require('../parts_el15'), { E9, PV, M, W, E, E4, E6, EL, hy, f, G, solid } = Z;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
module.exports = (course = 'fire') => {
  const C = hy.card('el_sigil_on_the_door', { land: [560, 330], course }), cl = M.CC[course][3], c = E6.farmNight(C, { warm: cl }), l = c.leaf, o = [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[2][1]) / 2 - 8];
  c.room(() => { const w = c.win, y = w[0][1], x0 = w[0][0], x1 = w[1][0]; const m = M.mage(C, { torso: 0, head: 0 }, { at: [x0 + 22, y + 52], scale: 0.62, course }, { n: { to: [x0 + 62, y + 24], open: true, bend: 1, len: 1 }, f: { to: [x0 + 60, y + 26], open: true, bend: 1 } }); m.draw(); m.eye(); const b = W.him(C, { torso: 0, head: 2 }, { at: [x1 - 50, y + 84], scale: 0.62, mirror: true, lit: { dx: 3.4, dy: 2.6, rim: '#ffe6b0', solid: 1 } }, { n: { to: [x1 - 74, y + 96], bend: 1, len: 1 } }); b.draw(); });
  // the sign, burning on the planks
  const st = EL.runePts('ward', o, 236, { sx: 1.0 }), ds = `M${l.map(p => p.map(f).join(',')).join('L')}Z`; M.light(C, course, o, 330, 0.75); C.raw(`<path d="${ds}" fill="${cl}" opacity="${course === 'void' ? 0.1 : 0.16}"/>`); E4.cutGlyph(C, st, 15, course, { k: 0.8 });
  const line = (q, W, i, n, k) => course === 'frost' ? E6.iceLine(C, q, W * 1.35, { seed: 4 + i * 5, n }) : E4.living(C, q, W, course, { seed: 4 + i * 5, ks: [0.5, 0.8, 0.5, 0.9, 0.6, 0.5], k });
  st[0].slice(1).forEach((b, i) => { const a = st[0][i], q = Array.from({ length: 41 }, (_, j) => [a[0] + (b[0] - a[0]) * j / 40 + Math.sin(j * 0.2 + i * 2) * 2.4, a[1] + (b[1] - a[1]) * j / 40]); line(q, 11, i, 3, course === 'water' || course === 'toxin' ? 0.5 : 0.8); });
  // the boss: one closed line, quieter than the rim
  { const z = st[1], q = z.slice(1).flatMap((b, i) => Array.from({ length: 12 }, (_, j) => [z[i][0] + (b[0] - z[i][0]) * j / 12, z[i][1] + (b[1] - z[i][1]) * j / 12])); q.push(z[0]); if (['fire', 'frost', 'void'].includes(course)) line(q, 7, 9, 2, 0.4); }
  // the foe, off its feet, thrown out over the yard: back down, arms still reaching for the door, both boots in the air
  C.raw('<ellipse cx="262" cy="586" rx="210" ry="14" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const k = 0.86, F = Z.flung15(C, { hip: [312, 452], neck: [206, 316], k, legs: [[[414, 408], [470, 474], -20], [[404, 470], [446, 540], -30]], face: 1, head: -20, L: o, lit: cl, eyes: 'wide', seed: 6, glow: 0.3, hem: 88, far: { sh: [240, 330], el: [312, 268], wr: [374, 210], hand: 'open' }, near: { sh: [214, 356], el: [150, 412], wr: [84, 398], hand: 'open' } });
  const h = [286, 372]; solid(C, Object.assign(F, { limbs: [], kl: 1 }), () => { T18(C, course, F, h, 50, () => Z.take11(C, course, F, { c: [h[0] - 6, h[1] + 34], r: 56 }, { seed: 5, k: 0.7 }, h, 50), { bolt: false, burn: 1 }); });
  const a = [o[0] - 84, o[1] + 6]; if (course === 'water') solid(C, F, () => E9.flux(C, course, [[a[0] + 1, a[1] - 4], [(a[0] + h[0]) / 2 + 40, (a[1] + h[1]) / 2 - 30], [(a[0] + h[0]) / 2 - 50, (a[1] + h[1]) / 2 - 22], [h[0] + 8, h[1] - 4]], 42, { seed: 7, w0: 0.05, end: 0.8, drops: 18, down: 0.6 })); else if (course === 'toxin') solid(C, F, () => N25.slime25(C, course, [[a[0] + 3, a[1] - 4], [(a[0] + h[0]) / 2 + 50, (a[1] + h[1]) / 2 - 34], [(a[0] + h[0]) / 2 - 50, (a[1] + h[1]) / 2 - 20], [h[0] + 8, h[1] - 8]], 40, { seed: 7, hang: 0.8 })); else if (course === 'lightning') N25.bolt25(C, [[a[0] - 6, a[1] - 2], [(a[0] + h[0]) / 2, (a[1] + h[1]) / 2 - 20], [h[0] + 4, h[1]]], 8, { seed: 7, roots: [[a[0] + 5, a[1] - 58], [a[0] + 8, a[1] + 46], [a[0] + 2, a[1] - 4]], w1: 0.8 }); else Z.str15(C, course, [a, [(a[0] + h[0]) / 2, (a[1] + h[1]) / 2 - 20], [h[0] + 8, h[1] - 2]], 40, { seed: 7, w0: 0.7, end: 0.7 });
  solid(C, F, () => course === 'toxin' ? N25.slimeHit25(C, course, h, 56, { seed: 5, a: -8, up: 0.42, runs: [[-0.62, 0.35, 0.09], [-0.22, 1.75, 0.13], [0.2, 0.22, 0.07], [0.5, 0.95, 0.09]] }) : Z.hit11(C, course, h, 56, { dir: [-1, 0.1], avoid: F.eyesAt.map(e => [...e, 40]), seed: 6 })); E.eyes(C, F, k * 0.64);
  return C.svg();
};
module.exports.courses = true;
