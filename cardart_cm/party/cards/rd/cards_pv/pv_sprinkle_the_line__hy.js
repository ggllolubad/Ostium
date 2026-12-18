'use strict';
// Sprinkle the Line. Stance SOW (new): the end of a big swing: leaning forward, the far arm swept down and through low
// at the hip with the aspergill in the far fist, the near arm back for balance; bow hidden. Figure-left, wide; the foe
// line recedes to the right (vs pv_aspergill: full figure, a hip fling; pv_asperges: a reach-in close, reversed).
// Chain: the Pursuivant has swung the aspergill (a turned handle and a pierced silver ball) from high behind him down
// and through -> a long arc of holy water flies off along the swing: clear drops of many sizes with highlights, dense
// near the ball, thinning as they fly -> they spatter the whole line of four foes: wet sheen and drops on each hood and
// shoulders, small splash crowns where they strike, the nearest flinching.
// Anchors: the aspergill in the MEASURED far fist; the arc of drops from its ball along the swing's tangent, landing on
// each foe's measured crown.
// Layers: floor -> foes (far to near) + their wet -> swing streak -> him -> aspergill -> drops in flight.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_sprinkle_the_line', { land: [620, 220] });
  P.inkDefs(C);
  S.floorFade(C, 440, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 33; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const HW = { body: '#9ec4dc', core: '#ffffff', shade: '#3a6a8a', foam: '#e4f0f8' }, BD = { body: '#8ab8d8', core: '#ffffff', shade: '#2a5a7a', edge: '#10263a' };
  // ---- him (measured): far fist low and through at the hip, near arm back
  const s = 0.76, o = { at: [220, 398], scale: s, hide: ['crossbow'], skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 18, head: 2, thigh_f: -34, shin_f: 16, thigh_n: 20 };
  const rf = A.reach(C, base, 'f', [220 + 175 * s, 398 + 0 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const rn = A.reach(C, rf.pose, 'n', [220 - 160 * s, 398 - 70 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const R = A.hero(C, rn.pose, o), ff = R.fist('f');
  // ---- foes, far to near, spaced; each spattered
  const FD = [[965, 532, 330], [855, 550, 370], [715, 572, 410], [560, 600, 460]], Fs = [];
  for (const [x, y, h] of FD) { P.ground(C, x, h * 0.35, y - 2, 0.4); const F = A.darkFoe(C, 'recoil', { at: [x, y], h }); Fs.push(F);
    AL.drench(C, F, [F.top[0] + 4, F.top[1] + 6], h * 0.22, { col: HW, runs: 0, drips: 0, film: 0.14, wide: 0.6 }); AL.foeEyes(C, F);
    for (let i = 0; i < 5; i++) A.waterDrop(C, [F.top[0] - 30 + rnd() * 60, F.top[1] + 20 + rnd() * h * 0.35], 2.2 + rnd() * 2, [0.2, 1], { long: 1.7 });   // drops running on its cloak
    for (let i = 0; i < 2; i++) A.splashSmall(C, [F.top[0] - 14 + i * 26 + rnd() * 8, F.top[1] + 8 + i * h * 0.12], 0.8 + h / 800, { seed: x + i });   // splashes where drops land
  }
  // ---- the swing: a soft pale streak of the ball's path from high behind his head down to his fist
  { const sw = A.curve([[ff[0] - 260, ff[1] - 300], [ff[0] - 200, ff[1] - 160], [ff[0] - 110, ff[1] - 30], [ff[0] + 40, ff[1]]], 30);
    C.raw(`<path d="M${sw.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#e8eef4" stroke-width="22" fill="none" opacity="0.12" stroke-linecap="round" filter="url(#soft)"/>`); }
  R.put();
  const ball = A.aspergill(C, R, 'f', -12, 1.05);
  R.over(['hand_f']);
  // ---- the arc of drops thrown off the ball: rising off it, arching over the line, falling on each foe in turn
  const bc = ball.bc;
  // the arc of drops thrown off the ball (pv water standard): round teardrops spaced along the swing's arc, big near
  // the ball, smaller and scattered further on; then drops falling onto each foe
  A.dropsArc(C, [bc, [bc[0] + 30, bc[1] - 170], [560, 84], [760, 100], [930, 160], [1010, 220]], { n: 70, r0: 6.5, r1: 2.6, spread: 34, seed: 8 });
  for (const F of Fs) for (let i = 0; i < 4; i++) A.waterDrop(C, [F.top[0] - 20 + rnd() * 40, F.top[1] - 40 - rnd() * 70], 2.4 + rnd() * 2, [0.15, 1], { long: 1.6 });
  A.log('pv_sprinkle_the_line', `rf ${rf.d.toFixed(1)} rn ${rn.d.toFixed(1)} ff ${ff.map(Math.round)} ball ${ball.bc.map(Math.round)}`);
  return C.svg();
};
