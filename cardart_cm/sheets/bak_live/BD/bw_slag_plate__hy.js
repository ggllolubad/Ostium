'use strict';
// Slag Plate (exhaust set; Bulwark, Weld Burn). Chain: a scrap plate, still white-hot from the fire, is laid on the
// door's face -> the Bulwark brings his mace down on it, the head ringing on the plate (a knock and sparks) -> the hot
// iron sears into the planks round it (char) and molten slag runs down the door's face toward his gripping hand: a
// thicker wall, paid for with a burn.
// Anchor: the door's own face polygon (rig polygon 1 of 'door'), measured from a probe. The plate sits on that face
// between its top and middle straps; the mace arm is solved so the mace head lands on the plate's upper-left.
// Layers: glow -> him with his door -> char round the plate -> the plate -> slag runs -> the mace arm again over the
// plate -> knock and sparks -> short smoke.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D;
module.exports = () => {
  const C = hy.card('bw_slag_plate', { land: [690, 330] }); P.inkDefs(C); const r = C.r;
  const o = { at: [470, 566], scale: 1.3, rot: 0 };
  const base = { torso: 4, head: 6 };
  // the door's face, measured
  const R0 = X.fig(C, 'bulwark', base, o), face = X.polysOf(R0, 'bulwark', ['door'])[1];
  const fx = face.map(q => q[0]), fy = face.map(q => q[1]);
  const L = Math.min(...fx), Rt = Math.max(...fx), T = Math.min(...fy);
  // the mace arm: a downward blow, the haft falling at ~38 deg from a fist raised level with the helm (searched in a
  // probe over upper arm, forearm and hand: upperarm_n -200, forearm_n -80, hand_n 0 puts the head on the face)
  const best = { d: 0, pose: Object.assign({}, base, { upperarm_n: -200, forearm_n: -80, hand_n: 0 }) };
  const tip0 = X.fig(C, 'bulwark', best.pose, o).tip('mace');
  // the plate: on the face, under the mace head
  const pc = [tip0[0] - 8, tip0[1] + 30], pw = (Rt - L) * 0.62, ph = 112;
  const plate = [[pc[0] - pw / 2, pc[1] - ph / 2 + 6], [pc[0] - pw * 0.1, pc[1] - ph / 2 - 4], [pc[0] + pw / 2 + 4, pc[1] - ph / 2 + 2], [pc[0] + pw / 2 - 2, pc[1] + ph * 0.18], [pc[0] + pw / 2 + 6, pc[1] + ph / 2], [pc[0] + pw * 0.05, pc[1] + ph / 2 + 6], [pc[0] - pw / 2 + 4, pc[1] + ph / 2 - 4], [pc[0] - pw / 2 - 5, pc[1]]];
  const hitP = [tip0[0] - 14, tip0[1] + 6];
  const R = X.fig(C, 'bulwark', best.pose, o);
  C.glow(pc[0], pc[1], 300, '#ffb050', 0.55);
  R.draw();
  // the planks seared round the plate
  const cid = 'fc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${poly(face)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  C.raw(`<path d="${D(CK.blob(r, [pc[0], pc[1] + 6], pw * 0.66, 16, 0.25, ph / pw * 1.15), true)}" fill="#1a100a" opacity="0.75" filter="url(#soft)"/>`);
  // slag runs: molten, thin where they leave the plate's lip, swelling to a bead, going down the face toward his grip
  const runs = [[0.16, 70, 10], [0.5, 150, 12], [0.8, 44, 9]];
  for (const [u, Lr, w] of runs) {
    const a = [plate[6][0] + (plate[4][0] - plate[6][0]) * u, plate[6][1] + (plate[4][1] - plate[6][1]) * u - 4];
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([a[0] + Math.sin(t * 5 + u * 9) * 7 * t, a[1] + Lr * t]); }
    const side = (t) => w * (0.22 + 0.5 * t + 0.18 * Math.sin(t * 7 + u * 5));
    const lft = pts.map((q, i) => [q[0] - side(i / 10), q[1]]), rgt = pts.map((q, i) => [q[0] + side(i / 10), q[1]]).reverse();
    const end = pts[10], bead = CK.blob(r, [end[0], end[1] + w * 0.5], w * 1.05, 12, 0.15, 1.2);
    C.raw(`<path d="${D(lft.concat(rgt), true)}" fill="#a8461a" stroke="#1a0c06" stroke-width="2.4"/>`);
    C.raw(`<path d="${D(bead, true)}" fill="#c25a1e" stroke="#1a0c06" stroke-width="2.4"/>`);
    // the run cools as it goes: hot near the plate, crusting dark at the bead
    C.raw(`<path d="${D(pts.slice(0, 7), false)}" fill="none" stroke="#ffc25a" stroke-width="${f(w * 0.5)}" stroke-linecap="round" opacity="0.9"/>`);
    C.raw(`<path d="${D(pts.slice(0, 3), false)}" fill="none" stroke="#fff0b8" stroke-width="${f(w * 0.3)}" stroke-linecap="round"/>`);
    C.raw(`<ellipse cx="${f(end[0] - w * 0.3)}" cy="${f(end[1] + w * 0.2)}" rx="${f(w * 0.28)}" ry="${f(w * 0.4)}" fill="#ffd27a" opacity="0.85"/>`);
    C.glow(end[0], end[1], 40, '#ffb050', 0.5);
    if (Lr > 100) { const dp = [end[0] + 2, end[1] + w * 3.6]; C.raw(`<path d="${D(CK.blob(r, dp, w * 0.55, 10, 0.1, 1.5), true)}" fill="#d8722a" stroke="#1a0c06" stroke-width="2"/><circle cx="${f(dp[0] - 2)}" cy="${f(dp[1] - 2)}" r="${f(w * 0.2)}" fill="#ffe0a0"/>`); }
  }
  C.raw('</g>');
  // the plate: torn scrap iron, its edge cooling dark, its middle still white-hot; the rivet holes punched along its edge
  C.raw(`<path d="${D(plate, true)}" fill="#3a2418" stroke="#0e0806" stroke-width="5" stroke-linejoin="round"/>`);
  const inner = plate.map(q => X.lerp(pc, q, 0.84)), core = plate.map(q => X.lerp([pc[0] - 6, pc[1] - 4], q, 0.5));
  C.raw(`<path d="${D(inner, true)}" fill="${C.rad('#ffd98a', '#b8541c', 0.44, 0.42, 0.62)}"/>`);
  C.raw(`<path d="${D(core, true)}" fill="#fff2c4" opacity="0.7" filter="url(#soft)"/>`);
  // hammer marks and a buckle in the plate
  for (const [u, v] of [[-0.25, 0.18], [0.18, 0.25], [0.3, -0.2]]) C.raw(`<path d="M${f(pc[0] + u * pw - 12)},${f(pc[1] + v * ph)} q12,-7 24,0" fill="none" stroke="#7a3412" stroke-width="2.6" opacity="0.7"/>`);
  for (const q of [plate[0], plate[2], plate[4], plate[6]]) { const c2 = X.lerp(pc, q, 0.86); C.raw(`<circle cx="${f(c2[0])}" cy="${f(c2[1])}" r="6.5" fill="#5a2a12" stroke="#0e0806" stroke-width="2"/><circle cx="${f(c2[0] - 1.5)}" cy="${f(c2[1] - 1.5)}" r="2.2" fill="#ffcf80"/>`); }
  C.glow(pc[0], pc[1], 150, '#ffc060', 0.6);
  // the mace again over the plate (it strikes in front of it)
  R.over(['upperarm_n', 'forearm_n', 'hand_n', 'mace']);
  // the knock: a ring of sparks off the struck point
  const tip = R.tip('mace');
  X.knock(C, hitP, [0.4, 0.6], 90, { sp: 80, col: '#ffd27a', fleck: '#ff9a3a' });
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.15 + r() * 0.9), Ls = 60 + r() * 90, s0 = [hitP[0] + Math.cos(a) * 30, hitP[1] + Math.sin(a) * 30]; S.ember(C, [s0[0] + Math.cos(a) * Ls, s0[1] + Math.sin(a) * Ls], 2.5 + r() * 2.5, { glow: true }); }
  S.smoke(C, [[pc[0] + pw * 0.3, pc[1] - ph * 0.5], [pc[0] + pw * 0.4, pc[1] - ph * 0.5 - 60], [pc[0] + pw * 0.25, pc[1] - ph * 0.5 - 130], [pc[0] + pw * 0.45, pc[1] - ph * 0.5 - 200]], 18, { op: 0.4 });
  console.error('  slag plate: d', best.d.toFixed(1), JSON.stringify(best.pose), 'tip', tip.map(Math.round), 'hit', hitP.map(Math.round), 'face', Math.round(L), Math.round(Rt), Math.round(T));
  C._R = R; return C.svg();
};
