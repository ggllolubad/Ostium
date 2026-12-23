'use strict';
// Orrery. In a round library under a dome he turns the crank of a brass planet machine as big as a cart; its six glass balls, a course alive in each, have swung into one line, and one beam runs from the lamp through all of them and through a foe's breast.
// Anchor: the row of balls and its beam. Layers: library -> beam's far end -> foe -> far ring, column, arms -> beam -> balls, sun -> near ring -> crank -> him, both fists on the handle.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_whole_conjunction', { land: [700, 240] }), lit = '#ffe0a0'; H.domeStudy(C, { win: [-0.76, -0.4], L: [0.3, 1.25, 2.0] });
  const s = [410, 236], ring = [430, 424, 322, 50], fy = 578, balls = [[482, 22, 'fire'], [534, 25, 'water'], [592, 28, 'frost'], [656, 31, 'lightning'], [725, 34, 'toxin'], [795, 31, 'void']];
  const p = [984, 594], hit = [958, 244];
  H.oneBeam(C, [1000, 247], [1150, 256], 11, 13, { op: 0.9 });
  const F = B.foe(C, p, 486, -1, { bend: [10, 2, 2, 16, 34], head: 10, L: s, lit, eyes: 'wide', seed: 5, far: null });
  F.sword(F.sh(-1), [1066, 288], [1080, 196], -76, 150, 11);
  V.foeArm(C, F, F.sh(1), [922, 366], [884, 424], { open: 150, curl: 0.3 }, 0.8);
  H.orrery(C, s, balls, ring, fy, 'back');
  PV.halo(C, hit, 90, 0.9, '#ffd070');
  H.oneBeam(C, s, [hit[0] + 4, hit[1]], 5, 11);
  // where it goes in
  V.P(C, K.smooth([[hit[0] - 8, hit[1] - 24], [hit[0] + 8, hit[1] - 22], [hit[0] + 18, hit[1] - 6], [hit[0] + 15, hit[1] + 14], [hit[0] + 2, hit[1] + 25], [hit[0] - 10, hit[1] + 18], [hit[0] - 15, hit[1] - 2]], true, 0.7), '#ff8a2c', 'opacity="0.9" style="filter:blur(4px)"');
  C.raw(`<ellipse cx="${hit[0]}" cy="${hit[1]}" rx="9" ry="15" fill="#fffbe8"/>`);
  V.bright(C, 1.3, () => balls.forEach(([x, R, c], i) => H.courseBall(C, [x, s[1]], R, c, { seed: i + 4 })));
  // the shaft goes on through the glass
  H.oneBeam(C, s, [hit[0], hit[1]], 2.4, 5, { op: 0.34 });
  C.raw(`<circle cx="${s[0]}" cy="${s[1]}" r="42" fill="${INK}"/><circle cx="${s[0]}" cy="${s[1]}" r="38" fill="${V.grad(C, [[0, '#fffbe0'], [0.5, '#ffd868'], [1, '#a8600c']], { x1: s[0] - 24, y1: s[1] - 30, x2: s[0] + 22, y2: s[1] + 34 })}"/>`); H.L(C, [[s[0] - 37, s[1] + 4], [s[0], s[1] + 13], [s[0] + 37, s[1] + 4]], 3, '#7a480c', 0.8); H.L(C, [[s[0] - 35, s[1] - 9], [s[0], s[1] - 2], [s[0] + 35, s[1] - 9]], 3, '#7a480c', 0.8); C.raw(`<path d="M${s[0] - 24},${s[1] - 14}q8,-14 22,-16" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`);
  H.orrery(C, s, balls, ring, fy, 'front');
  const up = [254, 262], h = [130, 268]; H.crank(C, [272, 424], up, h);
  const R = M.monk(C, { torso: 12, head: 0 }, { at: [96, 356], scale: 0.78, lit: { dx: -4, rim: '#e0b878' }, legs: { n: { a: [36, 566] }, f: { a: [166, 566] } } }, { n: { to: [160, 266], grip: 180, bend: 1, drop: 34 }, f: { to: [222, 263], grip: 180, bend: 1, drop: 34 } });
  V.shade(C, 100, 588, 120, 12, 0.6); H.crisp(C, () => R.draw(), { k: 1.14 });
  H.crank(C, [272, 424], up, h); H.crisp(C, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, { k: 1.14 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
