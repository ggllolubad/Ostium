'use strict';
// Witch Ball (hx-N 2026-12-22). A cottage window on a sunny forenoon, seen from inside. In it hangs a great green globe of glass, and the whole room behind us is in it, bent round: beams, hearth, boards and the four of them standing there -> outside a foe has put its face and hand to the pane to look in -> and the globe has caught it: its hood is drawn out long down the ball's near side, eyes and all.
// Anchor: the ball. Layers: garden -> foe, its breath on the pane -> lead, frame, wall, sill -> hook, ball (room, heroes, caught foe) -> green light on the sill.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hx8'), HR = require('../parts_hxr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('the_witchs_glass', { land: [404, 300] }), lit = '#fff4c8', L = N.cottageLight(C), c = [398, 300], R = 186;
  L.out(() => { const k = 1.26, M = Y.foe(C, [[908, 850], [904, 700], [894, 540], [876, 412], [840, 312]], k, -1, { L: [1000, 0], lit, eyes: 'wide', rimW: 5, alw: 4.6, seed: 5, head: 2, shadow: false });
    HR.thickAxe(C, M, [930, 440], [1020, 516], [1000, 412], -84, 116, 58, -1, 96, 15); J.up(C, M, [830, 460], [770, 566], [716, 436], true); });
  L.frame();
  C.raw(`<ellipse cx="430" cy="548" rx="250" ry="24" fill="#58c070" opacity="0.55" filter="url(#soft)"/><ellipse cx="450" cy="546" rx="120" ry="10" fill="#e0ffb0" opacity="0.8" filter="url(#soft)"/>`);
  const rw = C.raw; C.raw = t => /#8c7048/.test(t) ? undefined : rw.call(C, t);   // no loose cord ends down the glass
  N.witchBall(C, c, R, [c[0], 44], P => { N.roundRoom(C, P); C.raw(`<path d="${smooth([[-0.36, -0.26], [0.08, -0.27], [0.1, 0.168], [-0.38, 0.176]].map(q => P(...q)), true, 0.2)}" fill="#b8d49c"/><path d="M${P(-0.42, 0.18).map(f)}Q${P(-0.15, 0.158).map(f)} ${P(0.14, 0.166).map(f)}" stroke="#1c4430" stroke-width="3.4" fill="none" opacity="0.8"/>`);
    const fig = (cls, x, y, s, a, pose, o, arms) => C.g(`translate(${P(x, y).map(f).join(',')}) rotate(${a}) scale(${f(1 - Math.abs(x) * 0.12)},1)`, C2 => { s *= 0.88; if (arms.n) arms = { n: arms.n.map(v => v * 0.88), f: arms.f.map(v => v * 0.88) }; const q = Object.assign({ at: [0, -180 * s], scale: s }, o), R1 = U.fit(C2, cls, pose, q, arms); Z.shade(C2, 0, 4, 60 * s / 0.4, 5); N.inGreen(C2, () => R1.draw(), 0.5); });
    N.caughtFoe(C, P);
    fig('bulwark', -0.66, 0.42, 0.3, -14, { torso: 2 }, {}, {});
    fig('alchemist', -0.4, 0.52, 0.32, -8, { torso: 2 }, {}, {});
    fig('duelist', -0.15, 0.54, 0.33, -3, { torso: 2, cape: 0 }, { hide: ['rapier', 'dagger'] }, { n: [20, -66], f: [29, -77] });
    fig('hexweaver', 0.11, 0.54, 0.33, 2, { torso: 0, head: -10 }, { hide: ['pin', 'poppet'] }, { n: [27, -52], f: [36, -82] });
    });
  C.raw = rw; return C.svg();
};
