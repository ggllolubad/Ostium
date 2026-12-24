// The Bulwark at rest: down on a field stone, both gauntlets folded on the pommel of the mace stood between the feet, the helm sunk over them. The door has been
// let go of and leans on the back that carried it. Helm, breastplate, faulds, belt, door, mace and bedroll are the standing figure's own; legs, mail and arms sit.
'use strict';
const E = require('../engine'), B = require('../body'), G = require('../gear'), T2 = require('../worlds/kit_touch2'), R = require('./kit_rest');
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, Fig } = E, INK = R.INK;
const own = () => require('../dirAC').heroes.find(h => h.key === 'bulwark').build();
const steel = '#7b8189', steelD = '#5c6168', gamb = '#6e5c43', mail = '#5d6064';

function bulwark() {
  const f = new Fig({ mode: 'ink', seed: 111, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 700, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 }), Q = n => n + 111;
  const P0 = [270, 470], P = [240, 632], body = { at: P0, to: P, turn: 9 }, H = R.from(f, own, body);
  const nk = H.P([300, 262]), head = { at: [300, 262], to: nk, turn: 17 };
  const SN = H.P([262, 276]), SF = H.P([352, 280]), HN = [250, 640], HF = [290, 630];
  const KN = [398, 614], AN = [374, 742], KF = [438, 602], AF = [456, 730], TOP = [408, 494], FOOT = [416, 750];
  const EN = add(SN, [8, 130]), WN = [380, 512], EF = [404, 548], WF = [404, 488];
  f.joint('pelvis', P).joint('torso', [240, 614], 'pelvis').joint('head', nk, 'torso');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('mace', FOOT, null).joint('door', [214, 790], null).joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  R.onGround(f, [[110, 236], [160, 344], [352, 440]], 790);

  // the door, leaning on their back
  H.seat({ at: [530, 787], to: [240, 791], turn: 4 }).put('door', 12);
  // the back is against it: the pack board on the upper hinge band, its shadow on the planks
  f.bone('door'); for (const [dx, op] of [[0, 0.32], [9, 0.4]]) f.flat([[186 + dx * 0.4, 446], [160 + dx, 470], [144 + dx, 510], [136 + dx, 560], [136 + dx, 610], [146 + dx, 660], [150 + dx, 720], [240, 720], [240, 446]], '#0b0706', { op });
  // the stone, and the bedroll off the shoulders at last, stood against it
  f.bone('root'); R.stone(f, [[160, 792], [150, 748], [164, 702], [184, 678], [226, 672], [300, 674], [330, 690], [334, 728], [350, 766], [346, 792]], [[[[172, 712], [190, 672], [300, 662], [332, 684], [268, 706], [206, 722]], 'l', 0.4], [[[268, 706], [332, 684], [352, 792], [286, 792], [274, 750]], 'd', 0.5], [[[172, 712], [206, 722], [214, 792], [150, 792]], 'l', 0.14]], '#6d675d');

  // far leg
  f.bone('thigh_f'); f.part(limb(HF, KF, 62, 48, { p: [[0.3, 0.12, 0.2]] }), { fill: mix(gamb, '#241c18', 0.2), tex: Q('quilt') }); f.part(plate(HF, KF, 0.55, 0.96, 52, 46, { bow: 4 }), { fill: steelD });
  f.bone('shin_f'); f.part(limb(KF, AF, 42, 30, { p: [[0.3, 0.2, 0.18]] }), { fill: gamb }); f.part(plate(KF, AF, 0.05, 0.95, 44, 34, { bow: 3 }), { fill: steelD }); T2.greave(f, KF, AF, 0.05, 0.95, 44, 34, steelD); G.poleyn(f, KF, -0.75, 30, steel, steelD);
  f.bone('foot_f'); B.boot(f, AF, 1, 50, '#5d6268', { tex: Q('mottle'), shaft: 0.2, style: 'sabaton', toe: 1.2, groundY: 780 }); f.flat(ell([478, 782], 44, 3.4, 0, 20), '#070505', { op: 0.85 });
  return { f, H, body, head, SN, SF, HN, HF, KN, AN, KF, AF, TOP, FOOT, EN, WN, EF, WF, Q };
}
function rest() {
  const { f, H, body, head, SN, SF, HN, KN, AN, TOP, FOOT, EN, WN, EF, WF, Q } = bulwark();
  // far arm: out over the far knee and back to the pommel
  f.bone('upperarm_f'); f.part(limb(SF, EF, 44, 38, { q: [[0.4, 0.15, 0.2]] }), { fill: mix(gamb, '#241c18', 0.15), tex: Q('quilt') }); f.part(plate(SF, EF, 0.2, 0.84, 46, 40), { fill: steelD }); T2.rerebrace(f, SF, EF, 46, 38, steelD);
  f.bone('forearm_f'); f.part(limb(EF, WF, 38, 30), { fill: gamb }); f.part(plate(EF, WF, 0.1, 0.9, 40, 32, { bow: 2 }), { fill: steelD }); f.part(ell(add(EF, [5, 5]), 17, 13, 0.7, 14), { fill: steelD, shade: 0.5, k: 0.8 });
  // the mace stands on its head, the haft between the knees
  f.bone('mace'); { const a = Math.atan2(FOOT[1] - TOP[1], FOOT[0] - TOP[0]), top = add(TOP, mul([Math.cos(a), Math.sin(a)], -14)); f.part(limb(top, FOOT, 11, 10, { steps: 6 }), { fill: '#3c2a1c', shade: 0.4, tex: Q('wood') }); for (let i = 0; i < 9; i++) f.line([lp(top, FOOT, 0.03 + i * 0.03, -6), lp(top, FOOT, 0.05 + i * 0.03, 6)], 1.4, '#1a120b', { straight: true }); f.part(ell(add(top, [0, -2]), 9, 7, 0, 12), { fill: '#4d5055', shade: 0.45, inkW: 1.3 }); G.maceHead(f, FOOT, a, 30); f.spatter(FOOT, 18, 12); }
  // trunk
  H.seat(body).put('torso', 8);
  // near leg
  f.bone('thigh_n'); f.part(limb(HN, KN, 70, 50, { p: [[0.35, 0.14, 0.25]] }), { fill: gamb, tex: Q('quilt') }); f.part(plate(HN, KN, 0.72, 0.99, 57, 50, { bow: 4 }), { fill: steel });
  f.line([lp(HN, KN, 0.84, -24), lp(HN, KN, 0.84, 22)], 1.4, INK, { op: 0.6 }); f.scratches(lerp(HN, KN, 0.8), 14, 5);
  f.bone('shin_n'); f.part(limb(KN, AN, 44, 30, { q: [[0.3, 0.25, 0.18]] }), { fill: gamb }); f.part(plate(KN, AN, 0.06, 0.92, 46, 33, { bow: 3 }), { fill: steel }); T2.greave(f, KN, AN, 0.06, 0.92, 46, 33, steel); G.poleyn(f, KN, -0.75, 32, steel, steelD); f.scratches(lerp(KN, AN, 0.5), 14, 5);
  f.bone('foot_n'); B.boot(f, AN, 1, 54, '#666b72', { tex: Q('mottle'), shaft: 0.2, style: 'sabaton', toe: 1.2 });
  // the mail: over the lap, its skirt hanging down the side of the stone, heavy as water
  // the mail makes a lap: from under the belly it runs forward on the near thigh, falls at its side, and lies pressed on the stone behind
  f.bone('pelvis'); { const sk = [[176, 606], [212, 598], [262, 594], [306, 588], [336, 582], [356, 583], [366, 594], [369, 616], [366, 640], [368, 660], [360, 676, 1], [350, 662], [340, 684, 1], [326, 668], [314, 692, 1], [300, 676], [284, 698, 1], [268, 682], [250, 696, 1], [236, 684], [214, 690], [190, 692], [168, 696], [160, 688], [168, 660], [172, 632]];
    const d = f.part(sk, { fill: mail, tex: Q('mail'), texOp: 0.8, maxShade: 16, inkHeavy: 4, cast: true });
    R.clip(f, d, () => { // the thigh's round under it: its top lit from hip to knee, its side turning away, the pit where the belly sits on it
      f.flat([[262, 604], [310, 594], [356, 588], [368, 600], [352, 612], [306, 620], [262, 628]], '#c4c9ce', { op: 0.34 }); f.flat([[230, 650], [290, 646], [350, 632], [372, 626], [372, 700], [150, 704], [160, 672]], '#14121a', { op: 0.36 }); f.flat([[220, 670], [290, 664], [350, 648], [372, 646], [372, 700], [220, 700]], '#14121a', { op: 0.3 });
      f.flat([[170, 596], [250, 598], [322, 582], [334, 594], [280, 612], [214, 620], [170, 616]], '#0c0a10', { op: 0.5 });
      for (const [p, w] of [[[[352, 600], [358, 632], [356, 672]], 9], [[[324, 608], [330, 640], [326, 684]], 11], [[[292, 616], [298, 650], [292, 692]], 11], [[[254, 624], [258, 656], [248, 692]], 11]]) f.stroke(p, w, '#14121a', { op: 0.42 });
      for (const p of [[[186, 640], [200, 664], [196, 688]], [[214, 632], [226, 660], [222, 684]]]) f.stroke(p, 8, '#14121a', { op: 0.4 });
      f.stroke([[160, 688], [196, 690], [236, 684]], 5, '#0c0a10', { op: 0.6 }); });
    f.line([[163, 685], [190, 687], [214, 685], [236, 679], [250, 690], [268, 676], [284, 692], [300, 670], [314, 686], [326, 662], [340, 678], [350, 656], [360, 670]], 1.2, '#2a2a2a', { op: 0.6 }); }
  H.seat(body).put('torso', 10);
  H.seat({ at: [230, 226], to: [122, 762], turn: 38 }).put('bedroll', 7);
  // far hand, laid over the pommel; the helm; the near arm over it all
  f.bone('hand_f'); f.flat(ell(lerp(SF, EF, 0.98), 20, 14, 1.2, 14), '#0b0a10', { op: 0.5 }); B.fist(f, add(TOP, [-1, -13]), -2.75, 24, mix(steel, steelD, 0.5), { plate: true, thumb: false }); 
  H.seat(head).put('head', 11);
  f.bone('upperarm_n'); f.part(limb(SN, EN, 46, 38, { p: [[0.45, 0.15, 0.2]] }), { fill: gamb, tex: Q('quilt') }); T2.rerebrace(f, SN, EN, 48, 38, steel);
  { const PA = Math.atan2(SN[0] - EN[0], EN[1] - SN[1]); G.pauldron(f, add(SN, rot([0, -4], PA)), 42, PA, steel, steelD, 3); f.scratches(add(SN, [0, -8]), 18, 5); f.spatter(add(SN, [20, 4]), 18, 10); }
  f.bone('forearm_n'); f.part(limb(EN, WN, 40, 32, { q: [[0.3, 0.2, 0.2]] }), { fill: gamb }); f.part(plate(EN, WN, 0.12, 0.88, 42, 34, { bow: 2 }), { fill: steel }); T2.greave(f, EN, WN, 0.12, 0.88, 42, 34, steel, { keel: false, straps: false, mud: false, dents: [] });
  f.part(ell(add(EN, [4, 9]), 22, 13, 0.3, 12), { fill: gamb, tex: Q('quilt'), shade: 0.5, cast: false }); f.part(ell(add(EN, [-5, 7]), 17, 13, 0.9, 14), { fill: steelD, shade: 0.5, k: 0.8 }); f.rivet(add(EN, [-9, 11]), 2);
  f.bone('hand_n'); B.grip(f, add(TOP, [1, 16]), EN, -Math.PI / 2, 26, steel, { plate: true, cuff: true, maxBend: 40, name: 'mace at rest', quiet: true });
  return f;
}
module.exports = { heroes: [{ key: 'bulwark', name: 'The Bulwark, resting', w: 600, h: 820, build: rest, standing: own }] };
