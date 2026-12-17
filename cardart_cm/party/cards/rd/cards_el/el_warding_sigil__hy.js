'use strict';
// Talisman. Holding it out on its cord for another, the spare arm hanging.
// Chain: the elementalist holds the talisman out by its cord before the oracle, the ward rune cut in its face and lit
// -> a ward stands round her: a clear domed shell with thickness, the same rune faint on it -> a thrown cleaver has
// just glanced off the shell and spins away, sparks where it struck (Block and Ward, more for each Conjunction).
// Anchors: the talisman hangs by its cord from his far fist and the rune is cut at its face's own centre (image point);
// the shell is built from the oracle's measured head top and body line and stands on the floor; the blow strikes a
// point of the shell's own curve. Layers: oracle; elementalist; talisman and rune; the shell; the blow and its sparks.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_warding_sigil', C = hy.card(id, { land: [560, 300], course: 'water' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, base = Object.assign({ torso: 2, head: 4, upperarm_f: -78, forearm_f: 4, thigh_n: -10, shin_n: 12, thigh_f: 10 }, EL.HANG);
  const R = EL.hero(C, base, [230, 490], 1.0, o), g = R.grip();
  // the oracle, facing him, the ward settling over her
  const A = EL.ally(C, 'oracle', { torso: -4, head: 6 }, [880, 480], 1.0, { mirror: true, hide: ['hourglass'] });
  P.ground(C, 300, 150, 600); P.ground(C, 880, 150, 600);
  A.put();
  R.put();
  // the talisman on its cord from his fist, hanging still, its face to us
  const s = 0.19, ip = [267, 0], M = q => P.pinAt(ip, g, 0, s, q), mc = M([315, 600]);
  EL.glow(C, mc, 150, 'water', 0.8);
  EL.pin(C, id, ip, g, 0, s, { filter: 'url(#fig)' });
  EL.runeCut(C, 'ward', mc, 58, { groove: '#0e1a2a', lip: '#cfe8f8', wall: '#2a4a6a', w: 6.5 });   // the ward rune cut into the talisman's face, its groove lit
  // the ward: a clear domed shell with thickness standing round the oracle, from the floor over her head (her own
  // measured head top and body line): a faint glass fill, its wall between an outer and an inner curve, bright along the
  // side toward the talisman, the same rune faint on its face
  const CK = require('../../card_kit'), hd = A.most('head', [0, -1]), cx = A.J('torso')[0] - 6, floorY = 612, rx = 176, ry = floorY - (hd[1] - 44), outer = [], inner = [];
  for (let i = 0; i <= 24; i++) { const t = Math.PI + Math.PI * i / 24, th = 9 + 9 * Math.sin(Math.PI * i / 24); outer.push([cx + Math.cos(t) * rx, floorY + Math.sin(t) * ry]); inner.push([cx + Math.cos(t) * (rx - th), floorY + Math.sin(t) * (ry - th)]); }
  const gid = 'wo' + C.id_(), gid2 = 'wf' + C.id_();
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(cx - rx)}" y1="${f(floorY - ry)}" x2="${f(cx + rx)}" y2="${f(floorY)}"><stop offset="0" stop-color="#f4fbff" stop-opacity="0.8"/><stop offset="0.5" stop-color="#bfe0f4" stop-opacity="0.4"/><stop offset="1" stop-color="#8fb8d8" stop-opacity="0.25"/></linearGradient><radialGradient id="${gid2}" gradientUnits="userSpaceOnUse" cx="${f(cx - rx * 0.3)}" cy="${f(floorY - ry * 0.6)}" r="${f(ry)}"><stop offset="0" stop-color="#e8f6ff" stop-opacity="0.2"/><stop offset="1" stop-color="#bfe0f4" stop-opacity="0.04"/></radialGradient>`);
  C.raw(`<path d="${CK.pathD(outer, false)}L${f(cx + rx)},${floorY}L${f(cx - rx)},${floorY}Z" fill="url(#${gid2})"/><path d="${CK.pathD([...outer, ...inner.slice().reverse()], true)}" fill="url(#${gid})" stroke="#d8eefa" stroke-width="1.3" stroke-opacity="0.7"/>`);
  P.dry(C, outer.slice(2, 13), 5, '#ffffff', { dry: 0.5, op: 0.95, bristles: 2, body: false, profile: t => Math.sin(Math.PI * t) });
  P.dry(C, inner.slice(4, 11).map(q => [q[0] + 12, q[1] + 10]), 9, '#ffffff', { dry: 0.9, op: 0.3, bristles: 4, body: false });   // a reflection lying inside the glass
  C.raw('<g opacity="0.42">'); EL.runePaint(C, 'ward', [cx - rx * 0.52, floorY - ry * 0.52], 92, { ink: 'water', w: 10 }); C.raw('</g>');
  // a blow glancing off it: a thrown cleaver has struck the shell high on its far side and spins away, sparks where it hit
  const ht = Math.PI * 1.7, hp = [cx + Math.cos(ht) * rx, floorY + Math.sin(ht) * ry];
  P.dry(C, [[hp[0] + 150, hp[1] - 40], [hp[0] + 70, hp[1] - 14], [hp[0] + 8, hp[1] - 2]], 6, C.pal[3], { dry: 1, op: 0.5, bristles: 3, body: false, profile: t => 0.3 + 0.7 * t });
  C.glow(hp[0], hp[1], 44, '#eaf6ff', 0.9);
  for (const [an, L] of [[-150, 30], [-110, 44], [-70, 26], [-30, 38], [20, 24]]) { const a = an * Math.PI / 180; C.raw(`<path d="M${f(hp[0] + Math.cos(a) * 8)},${f(hp[1] + Math.sin(a) * 8)}L${f(hp[0] + Math.cos(a) * L)},${f(hp[1] + Math.sin(a) * L)}" stroke="#fff4d8" stroke-width="${f(2.8 - L * 0.03)}" stroke-linecap="round" opacity="0.95"/>`); }
  K.lit(C, () => P.cleaver(C, [hp[0] + 52, hp[1] - 78], -128, 0.62));
  for (const k of [0, 1]) P.dry(C, [[hp[0] + 14 + k * 10, hp[1] - 20 - k * 4], [hp[0] + 30 + k * 12, hp[1] - 44 - k * 6]], 4, C.pal[3], { dry: 1, op: 0.55, bristles: 2, body: false });
  return C.svg();
};
