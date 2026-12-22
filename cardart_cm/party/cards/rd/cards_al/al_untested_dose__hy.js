'use strict';
// Untested Dose (B+ pass 2026-12-22). A bare upper room, one window, a chair kicked over. The duelist has taken the glass himself and throws it back, head up -> the violet dose is going down, and it has begun: veins
// stand up lit along throat and wrist and one eye burns -> across the room he watches over an open notebook. Layers: room -> him, book -> chair -> duelist -> veins -> glass -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_untested_dose', { land: [520, 180] }); A3.bareRoom(C); const lit = '#f4ecd4';
  const bk = [780, 262], o = { at: [902, 336], scale: 0.82, mirror: true, hide: ['flask'] }, R = A.fig(C, { torso: 2, head: 6, thigh_n: 4, thigh_f: -4 }, o, { f: [bk[0] - 16, bk[1] + 18], n: [bk[0] + 34, bk[1] + 14] }); A2.shadow(C, 902, 576, 120, 12); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: lit }); A3.noteBook(C, bk, 92, -6); R.top(['hand_n']);
  A3.fallenChair(C, [210, 580], 1.0);
  const od = { at: [450, 372], scale: 1.0, hide: ['rapier', 'dagger'] }, D = U.fit(C, 'duelist', { torso: -10, head: -30 }, od, { n: [534, 82], f: [560, 330], feet: { n: [420, 574], f: [520, 566] } }); PV.log('al_unt', `head ${D.bbox('head').map(Math.round)} fist ${D.J('hand_n').map(Math.round)}`); A2.shadow(C, 460, 596, 170, 14); K.lit(C, () => D.draw(), { dx: 6, dy: 3, rim: lit });
  const M = [451, 109], B = [524, 70], a = Math.atan2(M[0] - B[0], -(M[1] - B[1])) * 57.3, L = Math.hypot(M[0] - B[0], M[1] - B[1]);
  // it has begun: veins lit up the throat, jaw and temple, one eye burning
  { const V = { cols: ['#2c0c50', '#a860ff', '#f0dcff'] }; A3.sickVeins(C, [[[424, 176], -84, 40]], { ...V, w: 3.6 }); A3.sickVeins(C, [[[412, 140], -112, 34]], { ...V, w: 2.8 }); A3.sickVeins(C, [[[438, 152], -60, 26]], { ...V, w: 2.6 }); PV.halo(C, [402, 107], 40, 0.9, '#b070ff'); C.raw('<ellipse cx="402" cy="107" rx="7.5" ry="6" fill="#f4e4ff" stroke="#2c0c50" stroke-width="2.4" transform="rotate(-30 402 107)"/>'); PV.halo(C, [402, 107], 14, 0.9, '#ffffff'); }
  const n0 = C.body.length; A.glassVessel(C, B, a, [[0, 22], [6, 25], [L, 33]], { tint: '#b890e8', far: '#1c0c30', rimDark: '#1c0c30', lite: '#ffffff', w: 5, inside: C2 => { C2.raw(`<path d="M-40,8H40V${f(-L * 0.55)}L-40,${f(-L - 6)}Z" fill="#7a34d0"/><path d="M-40,8H-8L-22,${f(-L)}H-40Z" fill="#b478ff" opacity="0.7"/>`); } });
  for (let i = n0; i < C.body.length; i++) C.body[i] = C.body[i].replace(/<path d="[^"]*" stroke="#ffffff" stroke-width="[^"]*" fill="none" stroke-linecap="round" opacity="0\.(9|85)"\/>/g, ''); PV.halo(C, [486, 90], 70, 0.4, '#a860ff');
  D.top(['hand_n']);
  return C.svg();
};
