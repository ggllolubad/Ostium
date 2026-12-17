'use strict';
// Weathercock (or_read_the_signs, Augur). Chain: the foe raises its cleaver (it means to attack) -> the wind off it swings
// the old copper weathercock on its pole round to face it, the arrow's point on the foe -> the Augur, at the back,
// head lifted to the creak of it, listens and reads the sign, clutching her mantle shut at her throat against the wind.
// Anchor: the pole (planted in a stone plinth on the floor, measured from the plinth's top): the vane's pivot is the
// pole's top; the arrow is laid level along the line from the pivot toward the foe's measured hood; the rooster stands on
// the arrow; the cross-arms sit on the pole below. Her near fist is solved (O.reach) to a point just inside her far
// shoulder (the rig's far shoulder joint), the forearm across her chest.
// Layers: sky -> floor -> shadows -> foe -> plinth -> pole -> cross-arms -> arrow -> rooster -> the Augur (far arm
// hidden) -> her near arm over her chest -> leaves in the wind.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), S = require('../surf'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_read_the_signs', C = hy.card(id, { land: [560, 200] }); P.inkDefs(C);
  O.flags(C, 430, { vp: [560, -300], lp: [560, 560], lr: 540, col: '#5e5652', lop: 0.42 });
  // ---- the foe at right, cleaver raised
  const fat = [930, 604]; P.ground(C, fat[0], 170, 606, 0.5);
  const F = hy.foe(C, 'strike', { at: fat, h: 420 });
  // ---- the plinth and the pole
  const px = 590, plTop = 548;
  P.ground(C, px, 190, 606, 0.5);
  S.slab(C, px - 70, px + 70, plTop, plTop + 18, { col: '#6e685e', inset: 20, bottom: 606 });
  const top = [px, 206], CU = { col: '#4f7a6a', dark: '#22382e', lite: '#b4dcc4', ink: '#0c120e' };
  O.litG(C, () => O.rod(C, [px, plTop + 8], top, 11, { col: '#3e3e44', dark: '#18181c', lite: '#a8a8b4' }));
  // ---- cross-arms: a level bar with ball ends across the pole, the second bar seen end-on (foreshortened)
  O.litG(C, () => { const y = top[1] + 74; O.rod(C, [px - 92, y], [px + 92, y], 7, { col: '#3e3e44', dark: '#18181c', lite: '#a8a8b4' }); O.rod(C, [px - 22, y - 9], [px + 22, y + 9], 7, { col: '#34343a', dark: '#18181c', lite: '#8a8a96' });
    for (const x of [px - 96, px + 96]) C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="8" fill="#3e3e44" stroke="#0a0a0c" stroke-width="2"/><circle cx="${f(x + 2)}" cy="${f(y - 2.5)}" r="2.6" fill="#b8b8c4"/>`);
    C.raw(`<circle cx="${px}" cy="${f(y)}" r="9" fill="#3e3e44" stroke="#0a0a0c" stroke-width="2"/>`); });
  // ---- the vane: the arrow level along the line to the foe's hood (its point on the foe), the rooster on it facing it
  const dirX = Math.sign(F.head[0] - px) || 1, k = 1.15;
  const L = (x, y) => [top[0] + x * k * dirX, top[1] + y * k];
  O.litG(C, () => {
    // the arrow: a shaft, a broad head, a swallow-tailed fin plate at the back; copper gone green
    const shaft = [L(-150, -6), L(150, -6), L(150, 4), L(-150, 4)], head = [L(146, -18), L(196, -1), L(146, 16), L(156, -1)], fin = [L(-112, -6), L(-150, -40), L(-186, -40), L(-160, -2), L(-186, 30), L(-150, 30), L(-112, 4)];
    C.raw(`<path d="${O.D(fin, true)}" fill="${CU.col}" stroke="${CU.ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="${O.D([L(-118, -6), L(-152, -36), L(-178, -36)])}" fill="none" stroke="${CU.lite}" stroke-width="2" opacity="0.7"/>`
      + `<path d="${O.D(shaft, true)}" fill="${CU.col}" stroke="${CU.ink}" stroke-width="2.4"/><path d="${O.D(head, true)}" fill="${CU.col}" stroke="${CU.ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="${O.D([L(150, -14), L(190, -2)])}" stroke="${CU.lite}" stroke-width="2" opacity="0.8"/>`
      + `<circle cx="${f(top[0])}" cy="${f(top[1] - 1)}" r="7" fill="#3e3e44" stroke="#0a0a0c" stroke-width="2"/>`);
    // the rooster: cut from one sheet, standing on the shaft: comb, beak, wattle, a sickle tail; its edge lit along the
    // top, a raised rib along the wing, rivets where it is fixed to the shaft, a pierced eye
    const R = [[14, -6], [12, -28], [40, -46], [58, -68], [62, -90], [72, -96], [66, -104], [86, -112], [68, -118], [66, -126], [60, -140], [54, -128], [48, -144], [42, -130], [35, -140], [32, -122], [36, -108], [30, -88], [6, -78], [-20, -84], [-34, -124], [-48, -148], [-60, -142], [-50, -114], [-68, -132], [-86, -122], [-66, -98], [-90, -96], [-94, -82], [-62, -72], [-40, -54], [-10, -38], [-4, -28], [-6, -6]];
    const Rp = R.map(([x, y]) => L(x, y));
    C.raw(`<path d="${O.D(Rp, true)}" fill="${CU.col}" stroke="${CU.ink}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="${O.D([L(-10, -40), L(-62, -74), L(-90, -86)])}" fill="none" stroke="${CU.dark}" stroke-width="5" opacity="0.6"/>`
      + `<path d="${O.D([L(-30, -82), L(-46, -120), L(-56, -138)])}" fill="none" stroke="${CU.dark}" stroke-width="3" opacity="0.5"/>`
      + `<path d="${O.D([L(30, -86), L(6, -76), L(-18, -82)])}" fill="none" stroke="${CU.lite}" stroke-width="2.4" opacity="0.75"/><path d="${O.D([L(36, -112), L(42, -130), L(48, -142)])}" fill="none" stroke="${CU.lite}" stroke-width="2" opacity="0.7"/>`
      + `<path d="${O.D([L(-6, -62), L(18, -54), L(36, -60)])}" fill="none" stroke="${CU.ink}" stroke-width="2" opacity="0.8"/><path d="${O.D([L(-4, -60), L(18, -52)])}" fill="none" stroke="${CU.lite}" stroke-width="1.4" opacity="0.6"/>`
      + `<circle cx="${f(L(52, -106)[0])}" cy="${f(L(52, -106)[1])}" r="4.2" fill="#0a0c0a"/>`
      + [[2, -10], [-4, -14]].map(([x, y]) => `<circle cx="${f(L(x, y)[0])}" cy="${f(L(x, y)[1])}" r="2.6" fill="#22382e" stroke="#0a0c0a" stroke-width="1"/>`).join(''));
    // patches where the green has flaked and the copper shows
    for (const [x, y, r] of [[20, -58, 9], [-44, -66, 7], [-70, -112, 5], [120, -1, 5]]) { const c = L(x, y); C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${r}" ry="${f(r * 0.6)}" fill="#9a6438" opacity="0.75"/>`); } });
  // ---- the Augur at left: head lifted to it, her near fist clutching the mantle at her far shoulder, far arm hidden
  const o = { cls: 'oracle_augur', at: [262, 470], scale: 1.22, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f', 'staff'] }, base = { torso: -4, head: -18 };
  const R0 = O.hero(C, base, o), sf = R0.J('upperarm_f'), tgt = [sf[0] - 6, sf[1] + 20];
  const rn = O.reach(C, base, 'n', tgt, o), pose = Object.assign({}, base, rn.pose), RA = O.hero(C, pose, o);
  P.ground(C, 262, 220, 606, 0.5);
  const Rb = O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })); Rb.put();
  // the mantle's front edge gathered in her fist: a wedge of the robe's cloth pulled forward off her breast into the fist,
  // its folds converging on it (drawn after the body, under the arm)
  { const q = RA.fist('n'), x0 = q[0] - 44, cl = '#3a3438';
    const wedge = [[x0, q[1] - 46], [q[0] - 8, q[1] - 12], [q[0] - 6, q[1] + 12], [x0 - 4, q[1] + 64]];
    O.litG(C, () => { C.raw(`<path d="M${f(wedge[0][0])},${f(wedge[0][1])} Q${f(q[0] - 26)},${f(q[1] - 30)} ${f(wedge[1][0])},${f(wedge[1][1])} L${f(wedge[2][0])},${f(wedge[2][1])} Q${f(q[0] - 24)},${f(q[1] + 40)} ${f(wedge[3][0])},${f(wedge[3][1])} Z" fill="${cl}" stroke="#0c080a" stroke-width="2.2" stroke-linejoin="round"/>`);
      for (const k of [0.25, 0.5, 0.75]) { const a2 = O.lerp(wedge[0], wedge[3], k); C.raw(`<path d="M${f(a2[0])},${f(a2[1])} Q${f((a2[0] + q[0]) / 2)},${f(a2[1] + (q[1] - a2[1]) * 0.3)} ${f(q[0] - 8)},${f(q[1] + (k - 0.5) * 14)}" fill="none" stroke="#0c080a" stroke-width="1.8" opacity="0.7"/><path d="M${f(a2[0] + 2)},${f(a2[1] - 3)} Q${f((a2[0] + q[0]) / 2)},${f(a2[1] + (q[1] - a2[1]) * 0.3 - 3)} ${f(q[0] - 10)},${f(q[1] + (k - 0.5) * 14 - 3)}" fill="none" stroke="#8a8090" stroke-width="1.2" opacity="0.5"/>`); } }); }
  RA.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // ---- leaves on the wind, coming off the foe's side toward her
  const leaf = (c, a, s) => P.at(C, c, a, s, C2 => C2.raw(`<path d="M-14,0 C-8,-9 6,-10 14,0 C6,9 -8,8 -14,0Z" fill="#7a5a2a" stroke="#1a1006" stroke-width="1.6"/><path d="M-14,0 L14,0" stroke="#3a2a10" stroke-width="1.2"/><path d="M-12,-1 C-4,-6 4,-6 10,-2" fill="none" stroke="#c09858" stroke-width="1.2" opacity="0.8"/><path d="M14,0 l5,1" stroke="#1a1006" stroke-width="1.4"/>`));
  for (const [x, y, a, s] of [[760, 330, -20, 1.2], [470, 250, 25, 1], [380, 120, -40, 0.9]]) { leaf([x, y], a, s); C.raw(`<path d="M${x + 22},${y - 2} q28,-8 60,2" fill="none" stroke="#d8d0c0" stroke-width="1.6" opacity="0.4"/>`); }
  if (process.env.OR_DBG) console.error(JSON.stringify({ sf, tgt, q: rn.q, d: rn.d, head: F.head }));
  return C.svg();
};
