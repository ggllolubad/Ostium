'use strict';
// Witch Ball (hx-N 2026-12-22). A cottage window on a sunny forenoon, seen from inside. In it hangs a great green globe of glass, and the whole room behind us is in it, bent round: beams, hearth, boards and the four of them standing there -> outside a foe has put its face and hand to the pane to look in -> and the globe has caught it: its hood is drawn out long down the ball's near side, eyes and all.
// Anchor: the ball. Layers: garden -> foe, its breath on the pane -> lead, frame, wall, sill -> hook, ball (room, heroes, caught foe) -> green light on the sill.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('the_witchs_glass', { land: [404, 300] }), lit = '#fff4c8', L = N.cottageLight(C), c = [398, 300], R = 186;
  L.out(() => { const k = 1.26, M = Y.foe(C, [[934, 850], [930, 700], [920, 540], [902, 412], [866, 312]], k, -1, { L: [1000, 0], lit, eyes: 'wide', rimW: 5, alw: 4.6, seed: 5, head: 2, shadow: false });
    M.axe([970, 440], [1030, 504], [984, 400], -116, 104, 70, -1, 96); J.up(C, M, [856, 448], [790, 540], [738, 408], true); });
  L.frame();
  C.raw(`<ellipse cx="430" cy="548" rx="250" ry="24" fill="#58c070" opacity="0.55" filter="url(#soft)"/><ellipse cx="450" cy="546" rx="120" ry="10" fill="#e0ffb0" opacity="0.8" filter="url(#soft)"/>`);
  N.witchBall(C, c, R, [c[0], 44], P => { N.roundRoom(C, P);
    const fig = (cls, x, y, s, a, pose, o, arms) => C.g(`translate(${P(x, y).map(f).join(',')}) rotate(${a}) scale(${f(1 - Math.abs(x) * 0.12)},1)`, C2 => { s *= 0.88; if (arms.n) arms = { n: arms.n.map(v => v * 0.88), f: arms.f.map(v => v * 0.88) }; const q = Object.assign({ at: [0, -180 * s], scale: s }, o), R1 = U.fit(C2, cls, pose, q, arms); Z.shade(C2, 0, 4, 60 * s / 0.4, 5); N.inGreen(C2, () => R1.draw(), 0.5); });
    N.caughtFoe(C, P);
    fig('bulwark', -0.63, 0.44, 0.33, -14, { torso: 2 }, {}, {});
    fig('alchemist', -0.32, 0.54, 0.35, -7, { torso: 2 }, {}, {});
    fig('duelist', -0.03, 0.53, 0.36, 0, { torso: 2, cape: 0 }, { hide: ['rapier', 'dagger'] }, { n: [22, -72], f: [32, -84] });
    fig('hexweaver', 0.25, 0.53, 0.36, 5, { torso: 0, head: -10 }, { hide: ['pin', 'poppet'] }, { n: [30, -56], f: [40, -92] });
    });
  return C.svg();
};
