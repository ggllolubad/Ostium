'use strict';
// Blasting Powder (redo). Chain (wide): the alchemist has thrown the powder keg far ("Throw it far") and turned his back
// on it -> the keg has burst on the floor between the two front foes -> a white-yellow flash, a burst of orange fire and
// dark smoke rolling out in lobes, staves and a sprung hoop flying -> both foes thrown back, one each way (Deal 3 to
// ranks 1-2). The blast is the biggest shape.
// Stance: SHIELD (new): full figure at the left edge, MIRRORED (facing left, his back to the blast), hunched, the near
// arm thrown up over the back of his head (forearm across the crown of his cap), far arm hidden.
// 3D: he faces away (left), his back and tank toward the blast at right; the blast is on the floor between the two foes,
// who face left; the left one is thrown back toward us at the left (leaning left), the right one back to the right.
// Anchors: one floor line; his feet measured onto it; his near fist solved onto the top-back of his measured head; the
// blast's centre on the floor between the foes' measured feet; the foes lean away from it; the debris flies out of the
// flash along rays from its centre.
// Layers: backdrop -> floor (faded) -> the far smoke lobes -> the flash -> the two foes -> the fire -> the near smoke
// lobes -> staves, hoop and embers -> the foes' eyes again -> the alchemist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const g = v => (+v).toFixed(2);
const SMOKE = { body: '#4a403a', shade: '#1e1814', lit: '#7a6050', ink: '#120c08' };
module.exports = () => {
  const C = hy.card('fl_blast', { land: [720, 380] });
  P.inkDefs(C);
  const FL = 548, bc = [730, FL - 10];
  S.floorFade(C, FL - 20, { col: '#3a2c20', op: 0.8, band: 100 });
  // the far smoke: big dark lobes rolling up and out behind the flash
  A.billows(C, [[bc[0] - 20, bc[1] - 120], [bc[0] - 120, bc[1] - 250], [bc[0] - 220, bc[1] - 330]], 70, 100, { n: 6, col: SMOKE, op: 0.9, wisps: 2 });
  A.billows(C, [[bc[0] + 30, bc[1] - 130], [bc[0] + 150, bc[1] - 260], [bc[0] + 270, bc[1] - 320]], 70, 96, { n: 6, col: SMOKE, op: 0.9, wisps: 2 });
  // the flash: white at the core, yellow, then orange light on everything near
  C.raw(`<circle cx="${bc[0]}" cy="${bc[1] - 70}" r="330" fill="${C.rad('rgba(255,214,140,0.7)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  // the two foes thrown apart
  const Fa = hy.foe(C, 'recoil', { at: [540, FL + 20], h: 370, flip: true });
  const Fb = hy.foe(C, 'recoil', { at: [940, FL + 20], h: 370 });
  // the fire: a burst of tongues out of the flash, with a white-yellow heart
  A.fireO(C, [bc[0], bc[1] + 10], 300, 320, { n: 6, smoke: 0, embers: 8 });
  C.raw(`<ellipse cx="${bc[0]}" cy="${bc[1] - 60}" rx="90" ry="70" fill="${C.rad('#ffffff', 'rgba(255,230,140,0)', 0.5, 0.5, 0.5)}"/>`);
  // near smoke rolling out low along the floor both ways
  A.billows(C, [[bc[0] - 60, bc[1] + 10], [bc[0] - 170, bc[1] - 10], [bc[0] - 250, bc[1] - 40]], 40, 64, { n: 5, col: SMOKE, op: 0.92, wisps: 1 });
  A.billows(C, [[bc[0] + 60, bc[1] + 10], [bc[0] + 170, bc[1] - 6], [bc[0] + 250, bc[1] - 36]], 40, 60, { n: 5, col: SMOKE, op: 0.92, wisps: 1 });
  // staves and the hoop flying out along rays from the flash
  const stave = (p, a, L) => C.g(`translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})`, C2 => {
    C2.cel(`M${-L / 2},-8Q0,-15 ${L / 2},-8L${L / 2},6Q0,-1 ${-L / 2},6Z`, '#8a5a32', { w: 2.6, hatch: 0.2, tone: 0.2, shadow: `M${-L / 2},1Q0,-5 ${L / 2},1L${L / 2},6Q0,-1 ${-L / 2},6Z` });
    C2.raw(`<path d="M${-L / 2 + 4},-7Q0,-13 ${L / 2 - 4},-7" stroke="#e0a870" stroke-width="2" fill="none" opacity="0.85"/><path d="M${-L / 2 - 2},-10L${-L / 2 + 4},-2L${-L / 2 - 2},6" stroke="${INK}" stroke-width="2" fill="none"/>`); });
  for (const [ang, d, rot, L] of [[-125, 330, -20, 70], [-100, 330, 60, 60], [-70, 340, 120, 64], [-88, 240, 10, 46], [-112, 250, 150, 50]]) { const a = ang * Math.PI / 180, p = [bc[0] + Math.cos(a) * d, bc[1] - 60 + Math.sin(a) * d * 0.8];
    stave(p, rot, L); A.trail(C, p, [Math.cos(a), Math.sin(a)], { n: 2, len: 70, spread: 18, w: 3, op: 0.4 }); }
  C.raw(`<path d="M${bc[0] + 110},${bc[1] - 300}q46,-30 84,6" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${bc[0] + 110},${bc[1] - 300}q46,-30 84,6" fill="none" stroke="#7a7e86" stroke-width="5" stroke-linecap="round"/><path d="M${bc[0] + 122},${bc[1] - 309}q34,-18 60,-2" fill="none" stroke="#e0e4ea" stroke-width="2"/>`);
  A.foeEyes(C, Fa); A.foeEyes(C, Fb);
  // ---- the alchemist at the left edge, his back to it all, arm over his head
  const scale = 0.86, base = { newRest: true, torso: 22, head: 26 }, hide = ['flask', 'upperarm_f', 'forearm_f', 'hand_f'];
  const R0 = A.hero(C, base, { at: [170, 400], scale, hide, mirror: true }), sole = Math.max(R0.bbox('shin_n')[3], R0.bbox('shin_f')[3]);
  const o = { at: [170, 400 + FL + 14 - sole], scale, hide, mirror: true }, R1 = A.hero(C, base, o), hb = R1.bbox('head');
  const bn = A.reach(C, base, 'n', [hb[2] - 20, hb[1] + 12], o, { ua: [-180, 180, 6], fa: [-160, 160, 6] });
  const R = A.hero(C, bn.pose, o);
  P.ground(C, R.J('pelvis')[0], 160, FL + 14, 0.5);
  R.put(); R.over(['upperarm_n', 'forearm_n', 'hand_n']);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `blast bn ${bn.d.toFixed(1)} head ${hb.map(Math.round)} fist ${R.fist('n').map(Math.round)}\n`);
  return C.svg();
};
