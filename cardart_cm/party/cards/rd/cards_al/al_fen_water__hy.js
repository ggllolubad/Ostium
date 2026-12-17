'use strict';
// Fen Water. Chain: the foe is on its knees -> the alchemist stands over it and upends the green bottle of fen water at
// the reach of his arm, its cork out -> the foul water glugs from the neck in a twisting rope -> it breaks on the foe's
// hood and sheets down it (Volatile Water) -> and the fen's sickness comes up off the wet cloak in a green reek (3 Toxin).
// Anchors: the bottle is in the rig's measured far fist; the water starts at the bottle's mouth (the cut-out's own
// point) and ends on the foe's measured crown; the wet is clipped to the foe; the reek rises from the wet.
// Layers: foe -> wet on it (clipped) -> the reek -> the rope of water and its splash -> the alchemist -> bottle -> fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_fen_water', { land: [720, 300] });
  P.inkDefs(C);
  const F = hy.foe(C, 'kneel', { at: [770, 612], h: 520 }), crown = [F.top[0] - 4, F.top[1] + 6];
  A.drench(C, F, [F.top[0], F.top[1]], 170, { runs: 6, drips: 2, col: A.FEN, film: 0.4 });
  C.raw(A.FXR.fume(C.r, [F.top[0] + 40, F.top[1] + 60], 54, { rise: 230, drift: 0.25, n: 5 }));
  A.foeEyes(C, F);
  const scale = 0.9, at = [372, 598 - 262 * scale], base = { torso: 4, head: 14, thigh_f: -12, shin_f: 8, thigh_n: 10 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const best = A.reach(C, base, 'f', [crown[0] - 132, crown[1] - 150], o, { ua: [-180, 180, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, best.pose, o), fist = R.fist('f');
  const id = 'al_fen_water', H = A.hold(C, id, [270, 760], [250, 76], fist, 52, 104, { skip: true }), mouth = H.at([250, 72]);
  A.stream(C, [mouth, [mouth[0] + 12, mouth[1] + 14], [A.lerp2(mouth, crown, 0.55)[0] + 10, A.lerp2(mouth, crown, 0.55)[1]], crown], 15, 10, { twists: 2, col: A.FEN, lw: 2 });
  A.burst(C, crown, 66, { dir: -Math.PI / 2, spread: 3.3, n: 6, drops: 3, sag: 0.7, col: A.FEN, shift: 5 });
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  R.put();
  // the bottle, its cork out (the cut-out below its lip), and the water in it gone to the neck end
  A.shard(C, id, [[-20, 70], [560, 70], [560, 1100], [-20, 1100]], H.ip, H.cp, H.a, H.s, { body: '#3e5a44', band: 0.01, filter: 'url(#fig)' });
  K.lit(C, () => A.inImg(C, H.ip, H.cp, H.a, H.s, C2 => C2.raw(`<path d="M52,660L486,660L486,1020Q270,1066 52,1020Z" fill="#33503c"/><path d="M196,90L306,90L318,250L420,330L452,520L88,520L120,330L184,250Z" fill="#4f84a6" opacity="0.85"/><path d="M92,518Q270,496 450,518" stroke="#cfe6ee" stroke-width="10" fill="none" opacity="0.6"/><path d="M120,700C104,800 108,900 130,980" stroke="#dfeee4" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.6"/>`)));
  R.over(['hand_f']);
  return C.svg();
};
