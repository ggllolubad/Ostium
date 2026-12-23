'use strict';
// Untested Dose (B+ pass 2026-12-22). A bare upper room, one window, a chair kicked over. The duelist has taken the glass himself and throws it back, head up -> the violet dose is going down, and it has begun: veins
// stand up lit along throat and wrist and one eye burns -> across the room he watches over an open notebook. Layers: room -> him, book -> chair -> duelist -> veins -> glass -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), U = require('../parts_du2'), M4 = require('../parts_al4'), AR = require('../parts_alr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_untested_dose', { land: [520, 180] }); A3.bareRoom(C); const lit = '#f4ecd4';
  // he reads his own notes: the book lies open TO HIM on his far hand, we see its covers and the edge of its leaves; the near hand steadies it
  const bk = [798, 262], R = M4.man(C, { torso: 2, head: 14, thigh_n: 4, thigh_f: -4 }, { at: [906, 336], scale: 0.82, mirror: true, hide: ['flask'], fore: [1, 1.3], lit: { dx: 6, dy: 3, rim: lit } }, { f: { to: [bk[0] - 4, bk[1] + 26], hand: 'none' }, n: { to: [bk[0] + 40, bk[1] + 22], hand: 'clasp', span: 0.9 } }); A2.shadow(C, 906, 576, 120, 12); R.put(); AR.bookAway(C, bk, 1); R.put({ arms: 'n' });
  A3.fallenChair(C, [210, 580], 1.0);
  const od = { at: [450, 372], scale: 1.0, hide: ['rapier', 'dagger'] }, D = U.fit(C, 'duelist', { torso: -10, head: -30 }, od, { n: [562, 82], f: [560, 330], feet: { n: [398, 574], f: [592, 564] } }); PV.log('al_unt', `head ${D.bbox('head').map(Math.round)} fist ${D.J('hand_n').map(Math.round)}`); A2.shadow(C, 460, 596, 170, 14); K.lit(C, () => D.draw(), { dx: 6, dy: 3, rim: lit });
  const M = [449, 110], B = [556, 58], a = Math.atan2(M[0] - B[0], -(M[1] - B[1])) * 57.3, L = Math.hypot(M[0] - B[0], M[1] - B[1]);
  // it has begun: veins lit up the throat, jaw and temple, one eye burning
  { const V = { cols: ['#2c0c50', '#a860ff', '#f0dcff'] }; A3.sickVeins(C, [[[424, 176], -84, 40]], { ...V, w: 3.6 }); A3.sickVeins(C, [[[412, 140], -112, 34]], { ...V, w: 2.8 }); A3.sickVeins(C, [[[438, 152], -60, 26]], { ...V, w: 2.6 }); PV.halo(C, [402, 107], 40, 0.9, '#b070ff'); C.raw('<ellipse cx="402" cy="107" rx="7.5" ry="6" fill="#f4e4ff" stroke="#2c0c50" stroke-width="2.4" transform="rotate(-30 402 107)"/>'); PV.halo(C, [402, 107], 14, 0.9, '#ffffff'); }
  // a round-bellied flask of clear glass, its neck at the lips: the violet runs level inside it and down into the neck
  const n0 = C.body.length, t = a / 57.3, w2 = (x, y) => { const X = x - B[0], Y = y - B[1]; return [X * Math.cos(t) + Y * Math.sin(t), -X * Math.sin(t) + Y * Math.cos(t)].map(f).join(','); }; A.glassVessel(C, B, a, [[0, 18], [6, 28], [22, 39], [42, 40], [60, 28], [70, 14], [78, 10.5], [L - 6, 10.5], [L, 14]], { tint: '#e4e8f0', far: '#2a2436', rimDark: '#2a2436', lite: '#ffffff', w: 5, inside: C2 => { C2.raw(`<path d="M${w2(420, 72)}L${w2(620, 72)}L${w2(620, 180)}L${w2(420, 180)}Z" fill="#7a2ee0"/><path d="M${w2(420, 72)}L${w2(620, 72)}L${w2(620, 80)}L${w2(420, 80)}Z" fill="#c89cff"/><path d="M${w2(420, 98)}L${w2(620, 98)}L${w2(620, 180)}L${w2(420, 180)}Z" fill="#3e1088" opacity="0.5"/>`); } });
  for (let i = n0; i < C.body.length; i++) C.body[i] = C.body[i].replace(/<path d="[^"]*" stroke="#ffffff" stroke-width="[^"]*" fill="none" stroke-linecap="round" opacity="0\.(9|85)"\/>/g, ''); PV.halo(C, [486, 90], 70, 0.4, '#a860ff');
  D.top(['hand_n']);
  return C.svg();
};
