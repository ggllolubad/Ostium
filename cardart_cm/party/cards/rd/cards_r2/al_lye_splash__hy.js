'use strict';
// Lye. Action map: the bucket has been flung at the foe and is still in the air, mouth first, turning (motion strokes
// behind it) -> the lye leaves its mouth as one sheet and flies on in a falling arc -> it lands on the breastplate the foe
// is wearing (fitted to its chest, on the line of its body) -> where it lands the iron is eaten through, hissing fume
// rises and runs drip off the plate's lower edge; one corroded flake has dropped at the foe's feet (loses 1 Armor).
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('al_lye_splash', { land: [820, 300] });
  const F = hy.foe(C, 'recoil', { at: [880, 610], h: 500 });
  // the plate, worn: its neck at the foe's collar, its centre line on the line from collar to hip
  const hip = [880, 610 - 200 * F.s], ax = [hip[0] - F.collar[0], hip[1] - F.collar[1]], rot = Math.atan2(-ax[0], ax[1]) * 180 / Math.PI;
  const ip = [387, 60], cp = [F.collar[0] - 2, F.collar[1] + 6], s = Math.hypot(ax[0], ax[1]) * 1.05 / 980;
  const at = P.pinAt.bind(null, ip, cp, rot, s);
  P.pin(C, 'el_strip_the_plate', ip, cp, rot, s, { filter: 'url(#fig)' });
  // the holes eaten through it where the lye struck, its left side, the side toward the throw
  const KK = require('../../card_kit');
  for (const [x, y, r] of [[180, 360, 60], [300, 520, 44], [160, 600, 34], [420, 300, 26]]) { const q = at([x, y]);
    C.raw(`<path d="${KK.pathD(KK.blob(C.r, q, r * s, 11, 0.55), true)}" fill="#0e0a08" stroke="#d8dcb8" stroke-width="3.5" stroke-opacity="0.85"/>`); }
  // the bucket, flung, mouth first; motion strokes behind it
  const B = [330, 290], bh = 290;
  C.streaks({ from: [B[0] - 80, B[1] + 10], dir: [-1, 0.1], n: 6, len: 150, spread: 120, col: C.pal[3], op: 0.45 });
  K.obj(C, 'al_lye_splash', { at: B, h: bh, rot: 80 });
  const bs = bh / 1114, mouth = (() => { const r = 80 * Math.PI / 180, v = [(422 - 422) * bs, (110 - 557) * bs]; return [B[0] + v[0] * Math.cos(r) - v[1] * Math.sin(r), B[1] + v[0] * Math.sin(r) + v[1] * Math.cos(r)]; })();
  // the lye: one sheet from the mouth, falling as it flies, landing on the plate
  const hit = at([200, 420]);
  // a thrown liquid's path: a smooth arc, rising a little off the mouth and falling onto the plate
  const m0 = [mouth[0] - 10, mouth[1]], arc = []; for (let i = 0; i <= 6; i++) { const t = i / 6; arc.push([m0[0] + (hit[0] - m0[0]) * t, m0[1] + (hit[1] - m0[1]) * t - Math.sin(Math.PI * t) * 40]); }
  P.liquid(C, arc, 80, 40, { body: '#7a9fbe', core: '#dce8f0', shade: '#2a4a68' });
  // the hiss off the plate, and the drips off its lower edge, and the flake on the floor
  P.puffs(C, [hit[0] + 10, hit[1] - 30], 200, { w: 34, n: 6, drift: 0.35, col: '#dcdcc4', shade: '#5a5a40', op: 0.75 });
  for (const x of [140, 260, 400]) { const q = at([x, 900]); C.drops([[q[0], q[1] + 16, 0.6], [q[0] + 2, q[1] + 50, 0.45]], '#7a9fbe', { r: 8, dir: [0, 1] }); }
  P.at(C, [hit[0] - 60, 604], 8, 1, C2 => C2.cel(K.poly([[-26, -8], [18, -12], [28, 2], [6, 10], [-24, 8]]), '#5a5e64', { w: 3.5, light: K.poly([[-26, -8], [18, -12], [16, -6], [-20, -3]]) }));
  return C.svg();
};
