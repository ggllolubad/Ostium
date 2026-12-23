'use strict';
// Wineskin. Chain: the alchemist holds Sister Wenna's wineskin up at arm's length, its horn nozzle turned toward him ->
// his fist is closed round the soft leather and squeezes: the skin is nipped in under his fingers and bulges fat either
// side of them, creased where it is crushed -> the red draught jets from the nozzle in one thin thread that twists and
// arcs down -> into his open mouth, head thrown back; a drop or two has gone into his beard (heals 4).
// Anchors: the skin is drawn round the rig's measured far fist (the fist sits in its waist); the jet starts at the
// nozzle's tip and ends at the rig's own mouth point.
// Layers: the alchemist -> the skin's strap -> the skin -> his fist over its waist -> his open mouth -> the jet -> drops.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), M4 = require('../parts_al4'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_heal', { land: [560, 220] });
  P.inkDefs(C);
  // at the head of a vineyard toward evening, the grapes it came from down both sides
  M4.lay(C, () => require('../parts_bm6').vineyard(C, { seed: 8 }), { flip: true, wash: ['#3a1c14', 0.3], pool: [560, 200, 420, '#ffd890', 0.3], dim: 0.55 });

  const at = [330, 640], scale = 1.16, base = { head: -26, torso: -4 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), mouth = R0.mouth();
  const fist = [mouth[0] + 176, mouth[1] - 104], R = M4.man(C, base, { at, scale, rot: 2 }, { f: { to: fist, grip: 165, front: true, maxBend: 70, held: C2 => skin(C2) }, n: {} });
  // the skin in its own frame: nozzle tip at the origin, the bag running out along +x; the fist sits at x 122
  const th = -15, k = 1.0, GX = 122, rot = th * Math.PI / 180, toC = q => [fist[0] + ((q[0] - GX) * Math.cos(rot) - q[1] * Math.sin(rot)) * k, fist[1] + ((q[0] - GX) * Math.sin(rot) + q[1] * Math.cos(rot)) * k];
  const skin = C => A.inImg(C, [GX, 0], fist, th, k, C2 => {
    // its carrying strap, hanging slack under it from the far end to the neck
    C2.raw(`<path d="M292,20C300,120 200,170 150,150C104,132 78,80 70,26" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M292,20C300,120 200,170 150,150C104,132 78,80 70,26" fill="none" stroke="#6a4426" stroke-width="4.5" stroke-linecap="round"/><path d="M292,20C300,120 200,170 150,150" fill="none" stroke="#c89a62" stroke-width="1.2" opacity="0.7"/>`);
    // the bag: nipped in at x 122 where the fist has it, a small fat bulge on the nozzle side, the belly beyond
    const bag = smooth([[46, -12], [66, -25], [92, -30], [110, -22], [122, -19], [134, -22], [150, -40], [184, -62], [232, -68], [276, -52], [302, -16], [300, 14], [284, 50], [240, 74], [190, 72], [152, 52], [134, 26], [122, 22], [110, 26], [94, 34], [68, 29], [46, 12]], true, 0.75);
    A.vol(C2, bag, '#a2683c', '#3e2210', { light: [0.62, 0.2], w: 3.6, hatch: 0.28, shadow: smooth([[46, 6], [100, 12], [122, 8], [150, 22], [230, 30], [310, 8], [310, 90], [40, 90]], true, 0.6) });
    // the seam it is sewn along (underneath), creases crushed out from the grip, and the light on the fat of the belly
    C2.raw(`<path d="M60,22C90,32 104,26 122,21C140,30 150,50 190,64C236,68 276,48 292,14" fill="none" stroke="#24120a" stroke-width="1.8" stroke-dasharray="5 4" opacity="0.85"/>`);
    for (const [a0, b0, c0] of [[[136, -18], [158, -6], [176, 14]], [[138, -8], [164, 10], [172, 34]], [[140, -24], [176, -36], [206, -34]], [[108, -16], [96, -4], [88, 16]], [[106, -6], [86, 0], [72, 10]], [[142, 12], [158, 30], [156, 46]]]) C2.raw(`<path d="M${a0[0]},${a0[1]}Q${b0[0]},${b0[1]} ${c0[0]},${c0[1]}" stroke="#2a160a" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${a0[0] + 3},${a0[1] - 3}Q${b0[0] + 3},${b0[1] - 3} ${c0[0] + 3},${c0[1] - 3}" stroke="#d8a878" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.5"/>`);
    C2.raw(`<path d="M188,-50C218,-58 252,-52 272,-36" stroke="#f0c896" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/><path d="M70,-18C80,-24 92,-25 100,-20" stroke="#f0c896" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.55"/>`);
    // the horn nozzle, its bound collar, and its bore
    A.vol(C2, poly([[0, -5], [40, -11], [42, 11], [0, 5]]), '#e6d6a8', '#7a6440', { w: 2.8, hatch: 0.12 });
    A.vol(C2, smooth([[36, -15], [50, -16], [52, 16], [38, 15]], true, 0.4), '#6a4426', '#2a160a', { w: 2.8, hatch: 0.2 });
    C2.raw(`<path d="M41,-13L41,13M46,-14L46,14" stroke="#c89a62" stroke-width="1.2" opacity="0.7"/><ellipse cx="0" cy="0" rx="2.6" ry="5" fill="#2a0806" stroke="${INK}" stroke-width="1.8"/>`);
  });
  R.put();
  // his open mouth, in the rig's own mouth point
  C.raw(`<ellipse cx="${f(mouth[0] - 2)}" cy="${f(mouth[1] + 2)}" rx="8" ry="10.5" transform="rotate(-20 ${f(mouth[0])} ${f(mouth[1])})" fill="#2a0806" stroke="${INK}" stroke-width="2"/><ellipse cx="${f(mouth[0] - 2)}" cy="${f(mouth[1] + 7)}" rx="4.6" ry="3.2" fill="#8a2a24"/>`);
  // the jet: out of the nozzle along its line, falling in an arc into the mouth
  const m0 = toC([-2, 0]), d0 = [Math.cos((th + 180) * Math.PI / 180), Math.sin((th + 180) * Math.PI / 180)], kk = (mouth[0] - m0[0]) / 2 / d0[0], c0 = [m0[0] + d0[0] * kk, m0[1] + d0[1] * kk];
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([(1 - t) * (1 - t) * m0[0] + 2 * (1 - t) * t * c0[0] + t * t * mouth[0], (1 - t) * (1 - t) * m0[1] + 2 * (1 - t) * t * c0[1] + t * t * (mouth[1] + 2)]); }
  A.stream(C, pts, 8, 5, { twists: 3, col: A.WINE, lw: 1.8 });
  // spatter at the lip, and what has run into his beard
  A.bead(C, [mouth[0] + 14, mouth[1] - 12], 2.6, [0.8, -0.6], A.WINE); A.bead(C, [mouth[0] - 7, mouth[1] + 30], 3.4, [0, 1], A.WINE); A.bead(C, [mouth[0] + 5, mouth[1] + 50], 2.4, [0, 1], A.WINE);
  return C.svg();
};
