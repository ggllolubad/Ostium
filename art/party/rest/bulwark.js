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
  const SN = H.P([262, 276]), SF = H.P([352, 280]), HN = [226, 642], HF = [274, 634];
  const KN = [396, 614], AN = [384, 742], KF = [440, 603], AF = [450, 742], TOP = [414, 504], FOOT = [424, 752];
  const EN = add(SN, [6, 132]), WN = [384, 524], EF = [446, 566], WF = [424, 496];
  f.joint('pelvis', P).joint('torso', [240, 614], 'pelvis').joint('head', nk, 'torso');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('mace', FOOT, null).joint('door', [214, 790], null).joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  R.onGround(f, 98, 516, 790);

  // the door, leaning on their back
  H.seat({ at: [530, 787], to: [222, 791], turn: 4 }).put('door', 12);
  // the stone, and the bedroll off the shoulders at last, stood against it
  f.bone('root'); R.stone(f, [[160, 792], [148, 748], [164, 700], [184, 674], [226, 666], [294, 668], [322, 686], [326, 728], [344, 766], [340, 792]], [[[[172, 712], [190, 672], [300, 662], [332, 684], [268, 706], [206, 722]], 'l', 0.4], [[[268, 706], [332, 684], [352, 792], [286, 792], [274, 750]], 'd', 0.5], [[[172, 712], [206, 722], [214, 792], [150, 792]], 'l', 0.14]], '#6d675d');

  // far leg
  f.bone('thigh_f'); f.part(limb(HF, KF, 62, 48, { p: [[0.3, 0.12, 0.2]] }), { fill: mix(gamb, '#241c18', 0.2), tex: Q('quilt') }); f.part(plate(HF, KF, 0.55, 0.96, 52, 46, { bow: 4 }), { fill: steelD });
  f.bone('shin_f'); f.part(limb(KF, AF, 42, 30, { p: [[0.3, 0.2, 0.18]] }), { fill: gamb }); f.part(plate(KF, AF, 0.05, 0.95, 44, 34, { bow: 3 }), { fill: steelD }); T2.greave(f, KF, AF, 0.05, 0.95, 44, 34, steelD); G.poleyn(f, KF, -0.75, 30, steel, steelD);
  f.bone('foot_f'); B.boot(f, AF, 1, 52, '#5d6268', { tex: Q('mottle'), shaft: 0.2, style: 'sabaton', toe: 1.2 });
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
  f.bone('thigh_n'); f.part(limb(HN, KN, 70, 50, { p: [[0.35, 0.14, 0.25]] }), { fill: gamb, tex: Q('quilt') }); f.part(plate(HN, KN, 0.58, 0.97, 56, 48, { bow: 4 }), { fill: steel });
  f.line([lp(HN, KN, 0.62, -20), lp(HN, KN, 0.62, 18)], 1.4, INK, { op: 0.6 }); f.scratches(lerp(HN, KN, 0.8), 14, 5);
  f.bone('shin_n'); f.part(limb(KN, AN, 44, 30, { q: [[0.3, 0.25, 0.18]] }), { fill: gamb }); f.part(plate(KN, AN, 0.06, 0.92, 46, 33, { bow: 3 }), { fill: steel }); T2.greave(f, KN, AN, 0.06, 0.92, 46, 33, steel); G.poleyn(f, KN, -0.75, 32, steel, steelD); f.scratches(lerp(KN, AN, 0.5), 14, 5);
  f.bone('foot_n'); B.boot(f, AN, 1, 54, '#666b72', { tex: Q('mottle'), shaft: 0.2, style: 'sabaton', toe: 1.2 });
  // the mail: over the lap, its skirt hanging down the side of the stone, heavy as water
  f.bone('pelvis'); { const sk = [[178, 600], [172, 638], [168, 670], [174, 696], [188, 714, 1], [204, 696], [222, 718, 1], [240, 692], [258, 708, 1], [274, 682], [290, 690, 1], [304, 666], [318, 672, 1], [326, 646], [338, 642, 1], [338, 610], [330, 590], [310, 582], [270, 584]];
    const d = f.part(sk, { fill: mail, tex: Q('mail'), texOp: 0.8, maxShade: 26, inkHeavy: 4 });
    R.clip(f, d, () => { f.flat([[196, 604], [250, 604], [312, 588], [356, 590], [350, 616], [290, 628], [236, 636], [190, 632]], '#b4b9be', { op: 0.26 }); f.flat([[176, 656], [230, 656], [300, 640], [360, 622], [350, 700], [170, 730]], '#14121a', { op: 0.38 });
      for (const [p, w] of [[[[206, 612], [204, 660], [200, 716]], 9], [[[238, 626], [234, 672], [234, 720]], 11], [[[272, 628], [274, 670], [272, 716]], 11], [[[302, 612], [310, 650], [306, 688]], 9], [[[320, 604], [326, 630], [320, 662]], 7]]) { f.stroke(p, w, '#14121a', { op: 0.42 }); f.stroke(p.map(q => add(q, [-w * 0.8, 0])), w * 0.6, '#b2b6ba', { op: 0.14 }); } });
    for (const q of [[188, 714], [222, 718], [258, 708], [290, 690], [318, 672]]) f.line([add(q, [-10, -8]), q, add(q, [10, -10])], 1.2, '#2a2a2a', { op: 0.6 }); }
  H.seat(body).put('torso', 10);
  H.seat({ at: [230, 226], to: [122, 762], turn: 38 }).put('bedroll', 7);
  // far hand, laid over the pommel; the helm; the near arm over it all
  f.bone('hand_f'); B.fist(f, add(TOP, [-1, -13]), -2.75, 24, mix(steel, steelD, 0.5), { plate: true, thumb: false }); f.part(plate(EF, WF, 0.72, 1.06, 38, 40, { bow: 1 }), { fill: steelD, inkW: 1.4 });
  H.seat(head).put('head', 11);
  f.bone('upperarm_n'); f.part(limb(SN, EN, 46, 38, { p: [[0.45, 0.15, 0.2]] }), { fill: gamb, tex: Q('quilt') }); T2.rerebrace(f, SN, EN, 48, 38, steel);
  { const PA = Math.atan2(SN[0] - EN[0], EN[1] - SN[1]); G.pauldron(f, add(SN, rot([0, -4], PA)), 42, PA, steel, steelD, 3); f.scratches(add(SN, [0, -8]), 18, 5); f.spatter(add(SN, [20, 4]), 18, 10); }
  f.bone('forearm_n'); f.part(limb(EN, WN, 40, 32, { q: [[0.3, 0.2, 0.2]] }), { fill: gamb }); f.part(plate(EN, WN, 0.12, 0.88, 42, 34, { bow: 2 }), { fill: steel }); T2.greave(f, EN, WN, 0.12, 0.88, 42, 34, steel, { keel: false, straps: false, mud: false, dents: [] });
  f.part(ell(add(EN, [4, 9]), 22, 13, 0.3, 12), { fill: gamb, tex: Q('quilt'), shade: 0.5, cast: false }); f.part(ell(add(EN, [-5, 7]), 17, 13, 0.9, 14), { fill: steelD, shade: 0.5, k: 0.8 }); f.rivet(add(EN, [-9, 11]), 2);
  f.bone('hand_n'); B.grip(f, add(TOP, [1, 16]), EN, -Math.PI / 2, 26, steel, { plate: true, cuff: true, maxBend: 40, name: 'mace at rest', quiet: true });
  return f;
}
module.exports = { heroes: [{ key: 'bulwark', name: 'The Bulwark, resting', w: 600, h: 820, build: rest }] };
