'use strict';
// Noose. Chain: of the two foes, the one already beaten down to its knees (below half HP) is condemned; the one
// still standing whole is not -> the duelist casts the noose (the card's own: a hangman's knot of coiled rope) from his
// fist, standing tall with his weight back, the rope arcing out after it -> the loop drops over the kneeling foe's head and settles round its neck, the
// knot at its nape (Mark for 2 rounds); the standing foe is left untouched.
// Anchor: the kneeling foe's neck (its outline's span at collar height): the loop is fitted to it, the knot hangs at
// its nape, and the rope runs from the knot back into his fist (rig). Layers: far foe, rope, hero, kneeling foe, loop, knot.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, poly, INK } = K;
module.exports = () => {
  const C = hy.card('du_condemned', { land: [700, 320] });
  // the whole foe, set back, untouched
  hy.foe(C, 'stand', { at: [990, 560], h: 380, back: true });
  const pose = { torso: -6, head: -10, upperarm_n: -86, forearm_n: -12, hand_n: -10, upperarm_f: -100, forearm_f: 0, thigh_n: -20, shin_n: 20, thigh_f: -15, shin_f: 40, cape: -20 };
  const O = { at: [260, 470], scale: 1.0, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O));
  const fist = R.J('rapier'), G = D.grip(R);
  // the condemned foe, down on its knees
  const F = hy.foe(C, 'kneel', { at: [760, 612], h: 470 });
  P.ground(C, 270, 190); P.ground(C, 760, 160);
  // the loop is as wide as the foe's own neck where it lies (the outline's span at collar height), plus the rope
  const ny = F.collar[1] - 4, sp = D.spanAt(D.foePoly(F), ny), nk = [(sp[0] + sp[1]) / 2, ny], rx = (sp[1] - sp[0]) / 2 + 5, ry = 16, tilt = -10;
  // (the loop's far half lies behind the neck, hidden by the hood, so only its near half is drawn)
  // the rope: from inside his fist, arcing out over the gap and down to the knot at the foe's nape
  const knotTop = [nk[0] + rx - 8, nk[1] - 60], knotBot = [nk[0] + rx - 8, nk[1] - 6];
  D.rope(C, [[fist[0] - G.u[0] * 8, fist[1] - G.u[1] * 8], [fist[0] + 120, fist[1] - 70], [(fist[0] + knotTop[0]) / 2 + 40, fist[1] - 90], [knotTop[0] - 40, knotTop[1] - 70], knotTop], 8);
  K.lit(C, () => R.draw());
  // the loop's near half round the front of the neck, and the knot: rope coiled round itself, the wraps stacked
  { const tr = tilt * Math.PI / 180, arc = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8), x = rx * Math.cos(a), y = ry * 1.25 * Math.sin(a); arc.push([nk[0] + x * Math.cos(tr) - y * Math.sin(tr), nk[1] + x * Math.sin(tr) + y * Math.cos(tr)]); }
    D.rope(C, arc, 8); }
  P.at(C, [(knotTop[0] + knotBot[0]) / 2, (knotTop[1] + knotBot[1]) / 2], 0, 1, C2 => { const n = 7, hgt = knotBot[1] - knotTop[1];
    for (let i = 0; i < n; i++) { const y = -hgt / 2 + (i + 0.5) * hgt / n; C2.cel(`M-13,${f(y - 4)}C-13,${f(y - 9)} 13,${f(y - 9)} 13,${f(y - 4)}L13,${f(y + 4)}C13,${f(y + 9)} -13,${f(y + 9)} -13,${f(y + 4)}Z`, '#b08a52', { w: 3, hatch: 0, tone: 0.2, light: poly([[-11, y - 6], [-3, y - 6], [-3, y + 4], [-11, y + 4]]) }); } });
  D.rope(C, [[knotBot[0], knotBot[1] - 4], [knotBot[0] + 1, knotBot[1] + 8]], 8);
  return C.svg();
};
