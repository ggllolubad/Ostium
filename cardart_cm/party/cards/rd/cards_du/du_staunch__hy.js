'use strict';
// Staunch (seen close, from his waist to his knee). Chain: the duelist is down on one knee, his thigh cut open above the knee, blood run from it -> he has bound
// a tourniquet (the card's own: a linen band, its turning stick and its tag) round the thigh above the wound -> his
// fist turns the stick, winding the band until it bites (the turn brushed round his fist) -> the bleeding stops: the
// runs end in beads and the drops on the floor below have stopped coming (Heal).
// Anchor: his thigh (rig sections of thigh_n, read off the rig's own polygons): the band is bound across it edge to
// edge, the wound sits on it; the stick stands from the band up through his fist (rig grip).
// Layers: hero, wound and its runs, band, buckle, stick, his hand again over the stick, the turn's curl.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_staunch', { land: [520, 380] });
  const pose = { torso: 12, head: 22, thigh_n: -75, shin_n: 85, thigh_f: -5, shin_f: 95, foot_f: 40, upperarm_n: 40, forearm_n: -76, hand_n: 45, upperarm_f: -30, forearm_f: -150, cape: -10 };
  const Z = 2.3 / 1.32, O = { at: [372, 380], scale: 2.3, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O));
  const S = D.section(R, 'thigh_n', 'shin_n', 0.5), G = D.grip(R);
  const W = D.section(R, 'thigh_n', 'shin_n', 0.84);
  // the turning stick: its foot in the band on top of the thigh, its shaft up through his fist
  const foot = [S.c[0] + S.n[0] * S.lo + 2, S.c[1] + S.n[1] * S.lo + 4], top = [G.g[0] - G.u[0] * 128, G.g[1] - G.u[1] * 128];
  const sv = D.norm([foot[0] - top[0], foot[1] - top[1]]), sl = Math.hypot(foot[0] - top[0], foot[1] - top[1]);
  K.lit(C, () => {
    R.draw();
    // the wound: a slit in the breeches above the knee, blood run from it down the thigh's side, a bead at each end
    const W2 = D.section(R, 'thigh_n', 'shin_n', 0.74), g = [W2.c[0] + W2.n[0] * W2.lo * 0.35, W2.c[1] + W2.n[1] * W2.lo * 0.35];
    P.at(C, g, D.deg(W.u) + 80, 1.5 * Z, C2 => C2.raw(`<path d="M-19,0C-8,-8 8,-8 19,0C8,8 -8,8 -19,0Z" fill="#c08a74" stroke="#1a0302" stroke-width="2"/><path d="M-15,0C-6,-4 6,-4 15,0C6,4 -6,4 -15,0Z" fill="#5a0a06"/><path d="M-10,0C-4,-2 4,-2 10,0" stroke="#c42a18" stroke-width="2.4" fill="none"/>`));
    D.bloodRun(C, [[g[0] - 2, g[1] + 16], [g[0] - 8, g[1] + 44], [W2.c[0] + W2.n[0] * W2.hi * 0.95 - 10, W2.c[1] + W2.n[1] * W2.hi * 0.95 + 6]], 14, 9);
    D.bloodRun(C, [[g[0] + 12, g[1] + 16], [g[0] + 17, g[1] + 38], [g[0] + 15, g[1] + 62]], 11, 7);
    // the band round the thigh, the linen twisted tight under the stick's foot
    const B = D.band(C, S, 44 * Z, { col: '#e6dcc0', over: 8, bow: 12 });
    // the buckle on the band's near face, a square of brass with its tongue through the linen
    P.at(C, B.P2(12, S.lo + (S.hi - S.lo) * 0.62), D.deg(S.u), Z, C2 => { C2.cel(poly([[-17, -17], [17, -17], [17, 17], [-17, 17]]), '#b08a3a', { w: 3.5, light: poly([[-15, -15], [15, -15], [15, -9], [-15, -9]]), hatch: 0.15 }); C2.cel(poly([[-9, -9], [9, -9], [9, 9], [-9, 9]]), '#e6dcc0', { w: 3, hatch: 0, tone: 0.1 }); C2.line('M0,-14L0,12', { w: 3.5, col: '#7a5a20' }); });
    for (const k of [-1, 1]) C.line(`M${f(foot[0] + S.u[0] * 24 * k)},${f(foot[1] + S.u[1] * 24 * k + 7)}Q${f(foot[0] + S.u[0] * 7 * k)},${f(foot[1] - 3)} ${f(foot[0] - S.u[0] * 3 * k)},${f(foot[1] + 14)}`, { w: 3, col: INK, op: 0.6 });
    P.at(C, top, D.deg(sv), 1, C2 => { C2.cel(poly([[-14, -11], [sl + 6, -10], [sl + 12, 0], [sl + 6, 10], [-14, 11], [-20, 0]]), '#b89464', { w: 4.5, shadow: poly([[-20, 2], [sl + 14, 2], [sl + 14, 14], [-20, 14]]), hatch: 0.2, light: poly([[-12, -9], [sl, -8.5], [sl, -3], [-12, -3]]) }); for (const x of [10, 30, sl - 20]) C2.line(`M${x},-9l3,18`, { w: 1.4, col: INK, op: 0.45 }); });
    D.only(C, 'duelist', pose, O, ['hand_n']);
  });
  // the turn: a dry-brush curl round the fist, the way the stick is being wound
  const fc = G.g, pts = []; for (let i = 0; i <= 8; i++) { const a = -2.6 + 1.9 * i / 8; pts.push([fc[0] + Math.cos(a) * 110, fc[1] + Math.sin(a) * 66 - 10]); }
  P.dry(C, pts, 13, C.pal[3], { dry: 1, op: 0.55, bristles: 4, body: false, profile: t => 0.3 + 0.7 * t });
  return C.svg();
};
