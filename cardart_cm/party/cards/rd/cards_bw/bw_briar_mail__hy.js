'use strict';
// Briar Mail (repair 2026-12-22). An armoury: a mail shirt sags on its wooden stand, thick thorned briars woven in and out of its rings and
// out at the neck and cuffs -> a foe laid hold of its sleeve -> the hand springs back, pricked and bleeding, a thorn still in the palm.
// Anchor: the shirt's neck; its sleeve is where the hand was. Layers: room, rack -> stand, shirt -> canes -> foe.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K, D = W.D;
module.exports = () => {
  const C = hy.card('bw_briar_mail', { land: [900, 150] }), L = [960, 90], r = PV.rng11(4);
  PV.stoneRoom(C, { floorY: 500, L, R: 760, warm: '#6e6a5c', cold: '#16171a', floorWarm: '#5a5040', floorCold: '#101012', bw: 110, bh: 52, seed: 11 });
  // a barred window high up, and the rack of spears and shields under it
  C.raw(`<path d="M900,-10H1040V108H900Z" fill="#2a2620" stroke="${INK}" stroke-width="6"/><path d="M914,-10H1026V96H914Z" fill="#e8ecd8"/>${[942, 970, 998].map(x => `<path d="M${x},-10V96" stroke="#1a1816" stroke-width="8"/>`).join('')}<path d="M896,108H1044V122H896Z" fill="#8a8270" stroke="${INK}" stroke-width="4"/>`); PV.halo(C, [970, 60], 330, 0.45, '#e8e8c8');
  C.raw(`<path d="M914,96L560,612H920L1026,96Z" fill="#f0f0d0" opacity="0.09" filter="url(#soft)"/>`);
  const pole = (x, y0, y1, lean) => { A.tube(C, [[x + lean, y0], [x + lean / 2, (y0 + y1) / 2], [x, y1]], 6, 6, { col: '#7a5a3a', dark: '#22160c', lite: '#dcb888', lx: 1, w: 3 }); PV.broadBlade ? C.raw(`<path d="M${x + lean},${y0 - 84}Q${x + lean + 17},${y0 - 40} ${x + lean + 7},${y0 + 4}H${x + lean - 7}Q${x + lean - 17},${y0 - 40} ${x + lean},${y0 - 84}Z" fill="#8a9298" stroke="${INK}" stroke-width="4"/><path d="M${x + lean},${y0 - 80}V${y0}" stroke="#eef4f4" stroke-width="2.4" opacity="0.8"/>`) : 0; };
  for (const [x, y, l] of [[892, 236, 6], [944, 216, 3], [1000, 230, -2], [1056, 212, -5], [1100, 240, -8]]) pole(x, y, 520, l);
  for (const y of [286, 452]) C.raw(`<path d="M862,${y}H1140V${y + 20}H862Z" fill="#5a4028" stroke="${INK}" stroke-width="5"/><path d="M864,${y + 3}H1140" stroke="#dcb888" stroke-width="2.6" opacity="0.7"/>`);
  PV.roundShield(C, [1012, 400], 84, 88, 0, { side: 1, seed: 6, lit: '#f0e8c8' });
  // the shirt on its stand
  const N = [640, 134], k = 1.12; W.mailShirt(C, N, k, { L: [900, 60], R: 620 }); const Q = (x, y) => [N[0] + x * k, N[1] + y * k], q = l => l.map(e => Q(...e));
  C.raw('<g filter="url(#fig)">'); const st = (l, w, o) => W.stem(C, q(l), w, Object.assign({ L, crisp: true, thorn: 0.85, every: 48 }, o));
  // four living stems: from under the skirt up across the breast and out at the neck; round the waist and out at the right cuff; down the left sleeve and out at the cuff; a thin one over the right shoulder
  st([[84, 316], [50, 332], [14, 300], [-46, 262], [-78, 222], [-50, 176], [0, 158], [44, 128], [40, 84], [2, 60], [-14, 22], [-6, -28], [-48, -62], [-104, -56], [-138, -84]], 6, { seed: 21, fromDark: true, under: [[0.3, 0.36], [0.56, 0.62], [0.73, 0.77]], leaves: [[0.2, 1, 30], [0.9, -1, 28]] });
  st([[-84, 322], [-50, 316], [-40, 262], [-6, 226], [30, 206], [74, 178], [70, 128], [94, 92], [118, 124], [116, 184], [130, 232], [176, 268], [214, 256], [240, 286]], 5.7, { seed: 33, fromDark: true, under: [[0.17, 0.22], [0.41, 0.47], [0.66, 0.76]], leaves: [[0.3, -1, 30], [0.92, 1, 26]] });
  st([[-46, 116], [-70, 74], [-98, 72], [-116, 112], [-100, 156], [-122, 196], [-132, 240], [-176, 262], [-206, 238], [-244, 252]], 5.2, { seed: 41, fromDark: true, under: [[0.17, 0.22], [0.45, 0.62]], leaves: [[0.84, -1, 26]] });
  st([[30, 60], [58, 26], [62, -14], [96, -44], [132, -34], [160, -58]], 4.8, { seed: 47, fromDark: true, every: 36 }); C.raw('</g>');
  // the foe, snatching its hand back
  const wr = [396, 206], F = { spine: [[236, 620], [226, 530], [196, 440], [160, 360], [128, 316]], k: 1.06, face: 1, head: -14, L, lit: '#e8dcb0', eyes: 'wide', seed: 5, glow: 0.16, near: { el: [330, 330], wr, hand: 'open', sh: [196, 400] }, far: { el: [262, 470], wr: [334, 520], hand: 'open', sh: [200, 380] } };
  PV.halo(C, [230, 330], 300, 0.35, '#c8c0a0'); PV.cloak(C, F);
  // pricks: three small wounds in palm and fingers, running, drops flying off toward the shirt
  for (const [x, y, l, w] of [[404, 168, 40, 5], [382, 150, 26, 4], [428, 142, 30, 4], [412, 196, 58, 6]]) { C.raw(`<circle cx="${x}" cy="${y}" r="${w + 1}" fill="#c42a22" stroke="#2a0406" stroke-width="2"/>`); PV.bleed(C, [x, y], l, w, x); }
  for (const [x, y, z] of [[452, 176, 6], [474, 206, 5], [448, 232, 5], [490, 250, 4], [462, 142, 4]]) C.raw(`<path d="M${x + z * 2},${y + z}Q${x + z},${y + z * 1.6} ${x - z},${y + z * 0.8}Q${x - z * 1.6},${y - z * 0.6} ${x + z * 2},${y + z}Z" fill="#b8241e" stroke="#2a0406" stroke-width="2"/>`);
  C.raw(`<path d="M414,214Q440,206 452,186Q436,192 408,202Z" fill="#b8824e" stroke="${INK}" stroke-width="3"/>`);
  return C.svg();
};
