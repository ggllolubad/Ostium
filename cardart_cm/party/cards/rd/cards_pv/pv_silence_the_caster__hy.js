'use strict';
// Silence the Caster. Stance CLAMP (new): standing behind a kneeling caster, both fists closed round the bridle on its
// head (near fist on the mouth band at the back, by the padlock; far fist on the crown strap). Figure-left; the caster
// faces the same way, in near-profile; close crop on its head (attempt 3: the box head and chunky bands of attempt 2
// read as a robot / welding helmet, gallery bad_robot_bridle; the rig's empty near hand read as a flat paddle).
// Chain: the Pursuivant stands behind the kneeling hooded caster -> clamps a scold's bridle on its head: thin forged
// bands, one round the head at mouth level crossing the face hollow with a small hinged gag-plate pushed into the mouth
// gap, one strap over the crown, a padlock hanging at the back -> his fists are wrapped round the bands, fingers over
// the iron -> the caster's eye glares above the band; low in front of it, its hand's spell gutters to a thread of smoke;
// its pale ward breaks off its shoulders in shards.
// 3D: the head a soft hooded form (rounded crown, the hood's peak drooping back onto the shoulders, the face a recess
// at the front); the mouth band an ellipse round it (front arc seen, back arc hidden by the head); the crown strap from
// the near ear over the top. His fists placed on measured band points.
// Layers: floor -> him (rig, hands hidden) -> caster body + shards -> hood, folds, face hollow, eye -> crown strap ->
// mouth band, gag-plate, hasp, padlock -> his fists (kit fist round the bands) -> the low spell hand.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), Kit = require('../kit'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_silence_the_caster', { land: [700, 280] });
  P.inkDefs(C);
  S.floorFade(C, 440, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 17; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const DK = require('../../dyn_kit'), FD = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.45), RIM = '#dce8f4';
  // ---- the head and the bridle's geometry
  const hc = [596, 318], HH = 176;                                  // head centre, hood height
  const mb = { c: [hc[0] + 4, hc[1] + 40], rx: 76, ry: 15, a: -6 };   // the mouth band: an ellipse round the head
  const E = t => { const r = mb.a * Math.PI / 180, x = Math.cos(t) * mb.rx, y = Math.sin(t) * mb.ry; return [mb.c[0] + x * Math.cos(r) - y * Math.sin(r), mb.c[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  const front = Array.from({ length: 25 }, (_, i) => E(Math.PI * (1 - i / 24)));   // t from pi (back) through pi/2 (near side, low) to 0 (front)
  const back = E(Math.PI), fr = E(0), ear = E(Math.PI * 0.5 + 0.35);
  const strap = A.curve([ear, [ear[0] - 6, hc[1] - 10], [hc[0] - 22, hc[1] - 66], [hc[0] - 44, hc[1] - 84]], 16);   // up over the crown, going over the top toward the far side
  const lockAt = (q => [q[0], q[1] + 2])(E(Math.PI * 0.78));
  // ---- him: the rig with its hands hidden (fists drawn round the bands below); solve the wrists onto the band points
  const s = 1.0, o = { at: [300, 500], scale: s, hide: ['crossbow', 'hand_n', 'hand_f'], skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 12, head: 16 };
  const gripN = [back[0] + 6, back[1] - 18], gripF = strap[11];
  const rn = A.reach(C, base, 'n', [gripN[0] - 22, gripN[1] + 8], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const rf = A.reach(C, rn.pose, 'f', [gripF[0] - 24, gripF[1] - 6], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, rf.pose, o); R.put();
  // ---- the caster's body: kneeling, shoulders below the head, robe to the frame's foot
  const body = [[478, 612], [486, 520], [500, 450], [520, 410], [560, 392], [640, 392], [684, 410], [706, 460], [716, 530], [730, 612]];
  const bg = 'bg' + C.id_(); C.def(`<linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#1e161c"/><stop offset="1" stop-color="#4a3e48"/></linearGradient>`);
  C.raw(`<path d="${K.smooth(body, true, 0.55)}" fill="url(#${bg})" stroke="${RIM}" stroke-width="3.5" stroke-opacity="0.55" stroke-linejoin="round"/>`);   // robe and hood one garment
  A.wardSkin(C, { outline: body }, { amt: 0.45, seed: 6, dir: [0.3, 1], n: 9, k: 1, from: 0.2, to: 0.8, spread: 60 });
  // ---- the hood: soft draped cloth, lighter than the face hollow; rounded crown, the peak drooping back onto the
  // shoulders, a soft lip round the face, 3 fold lines
  const hood = [[hc[0] - 74, hc[1] + 86], [hc[0] - 84, hc[1] + 30], [hc[0] - 92, hc[1] - 6], [hc[0] - 118, hc[1] - 26], [hc[0] - 100, hc[1] - 56], [hc[0] - 64, hc[1] - 90], [hc[0] - 20, hc[1] - 98], [hc[0] + 30, hc[1] - 80], [hc[0] + 64, hc[1] - 46], [hc[0] + 80, hc[1] - 6], [hc[0] + 80, hc[1] + 36], [hc[0] + 66, hc[1] + 76], [hc[0] + 30, hc[1] + 96], [hc[0] - 30, hc[1] + 96]];   // the peak flops back off the crown
  const hg = 'hg' + C.id_(); C.def(`<linearGradient id="${hg}" gradientUnits="userSpaceOnUse" x1="${hc[0] - 100}" y1="${hc[1] - 90}" x2="${hc[0] + 80}" y2="${hc[1] + 60}"><stop offset="0" stop-color="#241c22"/><stop offset="0.55" stop-color="#52444e"/><stop offset="1" stop-color="#7a6874"/></linearGradient>`);
  C.raw(`<path d="${K.smooth(hood, true, 0.6)}" fill="url(#${hg})" stroke="${RIM}" stroke-width="3" stroke-opacity="0.6"/>`);
  // folds: soft troughs with a lit ridge beside each, following the cloth over the skull and down to the shoulders
  for (const pts of [[[hc[0] + 2, hc[1] - 92], [hc[0] + 34, hc[1] - 72], [hc[0] + 52, hc[1] - 44]], [[hc[0] + 12, hc[1] - 60], [hc[0] + 18, hc[1] - 20], [hc[0] + 14, hc[1] + 20]], [[hc[0] - 20, hc[1] + 62], [hc[0] + 14, hc[1] + 80], [hc[0] + 52, hc[1] + 84]], [[hc[0] - 40, hc[1] + 70], [hc[0] - 30, hc[1] + 90]]])
    C.raw(`<path d="${K.smooth(pts, false, 0.6)}" stroke="#16101a" stroke-width="7" fill="none" opacity="0.85" stroke-linecap="round"/><path d="${K.smooth(pts.map(q => [q[0] + 6, q[1] - 2]), false, 0.6)}" stroke="#b0a0b0" stroke-width="3" fill="none" opacity="0.75" stroke-linecap="round"/>`);
  // the hood's hem draping onto the shoulders: a soft wavy lower edge over the robe
  C.raw(`<path d="M${hc[0] - 76},${hc[1] + 84}Q${hc[0] - 50},${hc[1] + 106} ${hc[0] - 22},${hc[1] + 96}Q${hc[0] + 10},${hc[1] + 110} ${hc[0] + 40},${hc[1] + 94}Q${hc[0] + 60},${hc[1] + 90} ${hc[0] + 68},${hc[1] + 74}" stroke="${RIM}" stroke-width="2.4" fill="none" opacity="0.5"/>`);
  // the face: a recess at the front under the hood's soft lip; the mouth gap a darker slit at band level
  const face = [[hc[0] + 40, hc[1] - 50], [hc[0] + 66, hc[1] - 20], [hc[0] + 72, hc[1] + 24], [hc[0] + 62, hc[1] + 62], [hc[0] + 40, hc[1] + 70], [hc[0] + 26, hc[1] + 30], [hc[0] + 24, hc[1] - 20]];
  C.raw(`<path d="${K.smooth(face, true, 0.6)}" fill="none" stroke="#7a6a78" stroke-width="14" stroke-linejoin="round"/><path d="${K.smooth(face, true, 0.6)}" fill="#0a0507" stroke="#16101a" stroke-width="2"/><path d="${K.smooth([face[6], face[0], face[1], face[2]], false, 0.6).replace(/^M/, 'M')}" stroke="#c0b0bc" stroke-width="2.4" fill="none" opacity="0.8" transform="translate(2,-5)" stroke-linecap="round"/>`);   // the hood's rolled lip round the face
  C.raw(`<path d="M${hc[0] + 40},${hc[1] + 42}Q${hc[0] + 56},${hc[1] + 36} ${hc[0] + 70},${hc[1] + 40}" stroke="#000" stroke-width="7" fill="none"/>`);
  C.raw(`<circle cx="${hc[0] + 50}" cy="${hc[1] - 4}" r="7" fill="${C.pal[3]}"/><circle cx="${hc[0] + 50}" cy="${hc[1] - 4}" r="17" fill="${C.pal[3]}" opacity="0.22" filter="url(#soft)"/><circle cx="${hc[0] + 32}" cy="${hc[1] - 2}" r="4.5" fill="${C.pal[3]}" opacity="0.7"/>`);
  // ---- the bridle: thin forged bands (about 1/8 of the head), lit along the top edge, rivets at the joins
  const pal = { base: '#7a8088', dark: '#22262a', lite: '#c8ced4', edge: '#f4f8fa' };
  A.fbar(C, strap, 11, { pal, t: 3, dents: 2, seed: 3 });
  A.fbar(C, front, 12, { pal, t: 3, dents: 3, seed: 4 });
  A.rivet(C, ear, 4.5, '#8a9098');
  // the gag-plate: a small hinged iron plate on the band's front, swung in and pushed into the mouth gap
  { const hg0 = [fr[0] - 6, fr[1] + 1]; A.rivet(C, hg0, 4, '#8a9098');
    C.raw(`<path d="${Dp([[hg0[0] - 2, hg0[1] - 6], [hg0[0] - 26, hg0[1] - 8], [hg0[0] - 30, hg0[1] - 1], [hg0[0] - 2, hg0[1] + 5]])}" fill="#8a9098" stroke="${INK}" stroke-width="2"/><path d="M${hg0[0] - 4},${hg0[1] - 5}L${hg0[0] - 26},${hg0[1] - 7}" stroke="#eef2f4" stroke-width="1.4"/>`); }
  // hasp and padlock hanging at the back
  C.raw(`<path d="M${f(lockAt[0] - 8)},${f(lockAt[1] + 6)}A9,10 0 0 1 ${f(lockAt[0] + 8)},${f(lockAt[1] + 6)}" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${f(lockAt[0] - 8)},${f(lockAt[1] + 6)}A9,10 0 0 1 ${f(lockAt[0] + 8)},${f(lockAt[1] + 6)}" stroke="#a8aeb4" stroke-width="3" fill="none"/>`);
  C.raw(`<path d="${Dp([[lockAt[0] - 13, lockAt[1] + 6], [lockAt[0] + 13, lockAt[1] + 6], [lockAt[0] + 11, lockAt[1] + 30], [lockAt[0] - 11, lockAt[1] + 30]])}" fill="#5e6268" stroke="${INK}" stroke-width="2.4"/><circle cx="${f(lockAt[0])}" cy="${f(lockAt[1] + 16)}" r="3" fill="${INK}"/><path d="M${f(lockAt[0])},${f(lockAt[1] + 16)}l0,7" stroke="${INK}" stroke-width="2"/><path d="M${f(lockAt[0] - 10)},${f(lockAt[1] + 9)}L${f(lockAt[0] + 10)},${f(lockAt[1] + 9)}" stroke="#d8dee4" stroke-width="1.4"/>`);
  // ---- his fists closed round the bands: the near one on the mouth band at the back above the lock, the far one on
  // the crown strap (kit fist: knuckles over the grip, the grip line along the band there)
  R.over(['forearm_f']); R.over(['forearm_n']);   // both forearms over the hood, so no fist floats (FAULTS 2)
  const gl = { glove: '#3a2c24', dark: '#1a120c', light: 'rgba(255,230,200,0.3)' };
  const tang = (pp, i) => Math.atan2(pp[Math.min(pp.length - 1, i + 1)][1] - pp[Math.max(0, i - 1)][1], pp[Math.min(pp.length - 1, i + 1)][0] - pp[Math.max(0, i - 1)][0]) * 180 / Math.PI;
  const iN = 1, nPt = front[iN];
  Kit.fist(C, [nPt[0] - 2, nPt[1] - 4], tang(front, iN) + 90, 0.55, gl);
  Kit.fist(C, gripF, tang(strap, 11) + 90, 0.55, gl);
  // the iron showing past each fist (the band runs through the grip)
  A.fbar(C, front.slice(0, 2), 12, { pal, t: 3 }); A.fbar(C, strap.slice(12, 16), 11, { pal, t: 3 });
  // ---- its spell hand, low in front (not competing): palm up, the light dying to a thread of smoke
  const sp = [784, 470];
  A.foeArm(C, [680, 440], [730, 490], [sp[0] - 8, sp[1] + 12], 0.8, { hand: 'open', dark: 0.5 });
  C.raw(`<circle cx="${sp[0]}" cy="${sp[1] - 6}" r="30" fill="#c8d8ff" opacity="0.22" filter="url(#soft)"/><ellipse cx="${sp[0]}" cy="${sp[1] - 8}" rx="9" ry="6" fill="#f0f4ff" opacity="0.6" filter="url(#soft)"/>`);
  S.smoke(C, [[sp[0], sp[1] - 10], [sp[0] + 8, sp[1] - 44], [sp[0] - 4, sp[1] - 80], [sp[0] + 8, sp[1] - 112]], 13, { col: '#c8ccd4', shade: '#5a5e66', op: 0.5 });
  A.log('pv_silence_the_caster', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} wristN ${R.J('hand_n').map(Math.round)} grip ${nPt.map(Math.round)} wristF ${R.J('hand_f').map(Math.round)} gripF ${gripF.map(Math.round)}`);
  return C.svg();
};
