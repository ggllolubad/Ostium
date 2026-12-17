'use strict';
// Blasting Powder. Chain (wide): the alchemist has thrown the powder keg far ("Throw it far") and dropped into cover
// behind a broken wall at left -> the keg has burst on the floor between the two front foes -> the blast throws them
// apart, one each way, in a flash and a rolling cloud of powder smoke, staves and hoops flying (Deal 3 to ranks 1-2).
// Stance: PEEK (2nd and last; Alkahest peeks over a crate): in cover behind a broken wall, only head and shoulders
// above it, hunched forward with the head bowed (ducking the blast), both arms hidden behind the wall.
// (A far hand clamped on the cap was tried: the rig's forearm then covers the whole face.)
// 3D: the alchemist faces right (toward the foes), hunched and ducking; his near (left) side is toward us. The wall is
// nearer than he is; the foes stand further off at right, the keg burst on the floor between them.
// Anchors: the floor line; the wall's top (slab far/near lines); the alchemist's pelvis set from his measured
// shoulder so the shoulders clear the wall's top by 26 px; the blast centred on the floor between the two foes'
// measured feet; each foe leans away from it.
// Layers: backdrop -> floor (faded) -> the two foes -> the flash and the smoke behind -> staves and hoops -> the smoke's
// near rolls -> the alchemist -> the wall in front of him -> his far fist on the cap again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('fl_blast', { land: [780, 400] });
  P.inkDefs(C);
  const FL = 560;
  S.floorFade(C, FL - 20, { col: '#3a2c20', op: 0.8, band: 100 });
  // ---- the two front foes, thrown apart: the left one pitched forward (away from the blast), the right one back
  const Fa = hy.foe(C, 'pulled', { at: [620, FL + 30], h: 390 });
  const Fb = hy.foe(C, 'recoil', { at: [965, FL + 30], h: 390 });
  const bc = [800, FL - 30];
  // the flash: hot light on the floor and behind the cloud
  C.raw(`<circle cx="${bc[0]}" cy="${bc[1] - 40}" r="260" fill="${C.rad('rgba(255,200,110,0.6)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  A.fireO(C, [bc[0], bc[1] + 20], 200, 240, { n: 5, smoke: 0, embers: 6 });
  // the cloud of powder smoke rolling out of the flash: dark grey-brown, lumpy, lit on top by the fire
  A.dustBurst(C, [bc[0], bc[1] - 30], 170, { n: 10, col: '#6e6458', shade: '#2e2822', lean: [0, -0.3] });
  A.fireO(C, [bc[0] + 10, bc[1] + 24], 120, 150, { n: 4, smoke: 0, embers: 4 });
  // staves and a hoop of the keg flung out of it
  const stave = (p, a, L) => C.g(`translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})`, C2 => {
    C2.cel(`M${-L / 2},-7Q0,-13 ${L / 2},-7L${L / 2},5Q0,-1 ${-L / 2},5Z`, '#8a5a32', { w: 2.4, hatch: 0.2, tone: 0.2, shadow: `M${-L / 2},1Q0,-5 ${L / 2},1L${L / 2},5Q0,-1 ${-L / 2},5Z` });
    C2.raw(`<path d="M${-L / 2 + 4},-6Q0,-12 ${L / 2 - 4},-6" stroke="#d8a068" stroke-width="1.8" fill="none" opacity="0.8"/><path d="M${-L / 2 - 2},-9L${-L / 2 + 3},-2L${-L / 2 - 2},5" stroke="${INK}" stroke-width="2" fill="none"/>`); });
  for (const [dx, dy, a, L] of [[-60, -250, -30, 64], [110, -230, 40, 58], [-10, -330, 100, 50], [40, -190, -70, 44]]) { stave([bc[0] + dx, bc[1] + dy], a, L); A.trail(C, [bc[0] + dx, bc[1] + dy], [dx, dy], { n: 2, len: 60, spread: 20, w: 3, op: 0.35 }); }
  // a length of the iron hoop, sprung open and spinning
  C.raw(`<path d="M${bc[0] + 140},${bc[1] - 300}q40,-26 70,6" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${bc[0] + 140},${bc[1] - 300}q40,-26 70,6" fill="none" stroke="#7a7e86" stroke-width="4.5" stroke-linecap="round"/><path d="M${bc[0] + 150},${bc[1] - 308}q30,-16 52,-2" fill="none" stroke="#e0e4ea" stroke-width="1.8"/>`);
  A.foeEyes(C, Fa); A.foeEyes(C, Fb);
  // ---- the alchemist in cover at left: measured, then set so his shoulders just clear the wall
  const wallFar = 380, wallNear = 404;
  const scale = 0.95, base = { newRest: true, torso: 18, head: 30 }, o0 = { scale, hide: ['flask'] };
  const Rp = A.hero(C, base, Object.assign({ at: [250, 470] }, o0)), shY = Math.min(Rp.J('upperarm_n')[1], Rp.J('upperarm_f')[1]);
  const o = Object.assign({ at: [230, 470 + (wallFar - 26) - shY] }, o0);
  const R = A.hero(C, base, o);
  R.put();
  // the wall in front of him: a broken run of rubble stone, its lit top face, its front face in shadow
  S.slab(C, -30, 470, wallFar, wallNear, { col: '#6e665a', inset: 20, bottom: 640 });
  // its courses: rows of dressed stone, staggered joints, each block's top lip catching the blast's light
  for (let r = 0, y = wallNear + 50; y < 640; r++, y += 54) {
    C.raw(`<path d="M-30,${y}L470,${y + 2}" stroke="#1e1812" stroke-width="3.5" opacity="0.8"/><path d="M-30,${y + 4}L470,${y + 6}" stroke="#a89c86" stroke-width="1.6" opacity="0.5"/>`);
    for (let x = (r % 2 ? 40 : 100); x < 460; x += 120) C.raw(`<path d="M${x},${y - 50 + 6}L${x + 2},${y}" stroke="#1e1812" stroke-width="3" opacity="0.75"/>`); }
  C.raw(`<path d="M${70},${wallNear + 6}L${72},${wallNear + 50}" stroke="#1e1812" stroke-width="3" opacity="0.75"/><path d="M${190},${wallNear + 6}L${192},${wallNear + 50}" stroke="#1e1812" stroke-width="3" opacity="0.75"/><path d="M${330},${wallNear + 6}L${332},${wallNear + 50}" stroke="#1e1812" stroke-width="3" opacity="0.75"/>`);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `blast head ${R.bbox('head').map(Math.round)} sh ${shY.toFixed(0)}\n`);
  return C.svg();
};
