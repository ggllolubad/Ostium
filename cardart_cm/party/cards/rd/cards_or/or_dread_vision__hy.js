'use strict';
// Dread Vision. Chain: the Oracle, at the right, faces the foe and swings the front of her robe open with her raised far
// arm, like a wing -> its lining is not cloth but night: deep dark with stars, and the brightest of them gathered in the
// shape of a watching eye -> the foe, at the left, has looked into it and reels back, its hood flaking away into motes
// where the starlight falls on it (deal damage for each Void on it).
// Anchor: the rig. The robe's opened panel is built on her measured points: its fixed edge runs down her front from
// the far shoulder (R.J upperarm_f) to her hem on the floor; its free edge hangs from her far fist (R.fist, solved with
// O.reach) down to the floor in folds. The foe is placed (hy.foe measure) so its face is level with the eye in the
// lining. The motes leave the foe's measured hood outline on the side that faces her.
// Layers: sky -> floor shadows -> the foe -> the motes -> the Oracle (her robe front hidden) -> the opened panel (wool
// outside showing at its rolled edges, the starry lining, its folds) -> her far arm again over the panel's top, the fist
// gripping its edge.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_dread_vision';
  const C = hy.card(id, { land: [330, 220] }); P.inkDefs(C);
  const floor = 604;
  // ---- the Oracle, mirrored at the right, head lifted; far arm raised up and out toward the foe
  const o = { at: [850, 470], scale: 1.26, mirror: true, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: -6, head: -12, upperarm_n: 34, forearm_n: 60, hand_n: 0, hand_f: 0 };
  const bf = O.reach(C, base, 'f', [640, 150], o, { ua: [-200, 20], fa: [-150, 30] });
  const R = O.hero(C, bf.pose, o), fist = R.fist('f'), sh = R.J('upperarm_f'), tb = R.bbox('torso'), sk = R.bbox('skirt');
  // ---- the foe at the left, reeling back from it
  const Fm = hy.foe(C, 'recoil', { at: [210, floor], h: 470, flip: true });
  P.ground(C, 210, 150, floor + 2, 0.5); P.ground(C, 850, 170, floor + 2, 0.5);
  // motes flaking off its hood on the side toward her, drifting back away from the light
  { const hp = Fm.outline.filter(q => q[1] < Fm.head[1] + 40 && q[0] > Fm.head[0] - 10); for (let k = 0; k < 16; k++) { const q = hp[Math.floor(C.r() * hp.length)], d = 8 + C.r() * 70, p = [q[0] - d * 0.7 + 6, q[1] - d * 0.35 + (C.r() - 0.5) * 30], r = 1.8 + C.r() * 3.6 * (1 - d / 90);
      C.raw(`<rect x="${f(p[0] - r)}" y="${f(p[1] - r)}" width="${f(r * 2)}" height="${f(r * 2)}" transform="rotate(${f(C.r() * 90)},${f(p[0])},${f(p[1])})" fill="${k % 3 ? '#1c1424' : '#b89ae8'}" stroke="${C.pal[3]}" stroke-width="0.8" opacity="${f(0.9 - d / 120)}"/>`); } }
  // the stare: a faint cone of cold starlight from where the eye will open to the foe's face (drawn under her)
  const ecP = [fist[0] - 60, fist[1] + 150];
  C.raw(`<path d="M${f(ecP[0])},${f(ecP[1] - 30)}L${f(Fm.head[0] + 30)},${f(Fm.head[1] - 40)}L${f(Fm.head[0] + 30)},${f(Fm.head[1] + 50)}L${f(ecP[0])},${f(ecP[1] + 30)}Z" fill="#dcd0ff" opacity="0.1" filter="url(#soft)"/>`);
  R.put();
  // ---- the opened panel: fixed edge down her front from the far shoulder to the hem, free edge from the fist to the floor
  const front = [[sh[0] - 4, sh[1] + 6], [tb[0] + 6, (tb[1] + tb[3]) / 2], [sk[0] + 8, sk[1] + (floor - sk[1]) * 0.5], [sk[0] + 2, floor + 4]];
  const free = [[fist[0] - 6, fist[1] + 8], [fist[0] - 92, fist[1] + 150], [fist[0] - 150, fist[1] + 300], [fist[0] - 176, floor + 6]];
  // the free edge swings out forward from the fist (the panel thrown open like a wing), its hem fanned wide along the floor
  const hem = []; for (let k = 0; k <= 10; k++) { const t = k / 10, x = free[3][0] + (front[3][0] - free[3][0]) * t; hem.push([x, floor + 6 - Math.abs(Math.sin(t * Math.PI * 3)) * 16]); }
  const top = [[fist[0] - 4, fist[1] + 10], O.lerp(fist, sh, 0.5).map((v, i) => v + (i ? -16 : 0)), [sh[0] - 4, sh[1] + 6]];
  const panel = [...top, ...front.slice(1), ...hem.slice().reverse().slice(1, -1), ...free.slice().reverse()];
  const pd = smooth(panel, true, 0.5), cid = 'pn' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${pd}"/></clipPath>`);
  // the lining: deep night, a soft violet glow toward its middle
  C.raw(`<path d="${pd}" fill="#0a0a1e"/><g clip-path="url(#${cid})"><ellipse cx="${f((free[1][0] + sk[0]) / 2)}" cy="${f(fist[1] + 200)}" rx="160" ry="220" fill="${C.rad('rgba(110,80,190,0.55)', 'rgba(20,10,50,0)', 0.5, 0.5, 0.5)}"/>`);
  // stars: many small, a few large with four points, scattered through the lining
  const star = (p, r, op = 1) => C.raw(`<path d="M${f(p[0])},${f(p[1] - r * 2.4)}L${f(p[0] + r * 0.45)},${f(p[1] - r * 0.45)}L${f(p[0] + r * 2.4)},${f(p[1])}L${f(p[0] + r * 0.45)},${f(p[1] + r * 0.45)}L${f(p[0])},${f(p[1] + r * 2.4)}L${f(p[0] - r * 0.45)},${f(p[1] + r * 0.45)}L${f(p[0] - r * 2.4)},${f(p[1])}L${f(p[0] - r * 0.45)},${f(p[1] - r * 0.45)}Z" fill="#fff6e0" opacity="${op}"/>`);
  const bx = [Math.min(...panel.map(q => q[0])), Math.min(...panel.map(q => q[1])), Math.max(...panel.map(q => q[0])), Math.max(...panel.map(q => q[1]))];
  for (let k = 0; k < 90; k++) { const p = [bx[0] + C.r() * (bx[2] - bx[0]), bx[1] + C.r() * (bx[3] - bx[1])], r = 0.8 + Math.pow(C.r(), 3) * 2.4; C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="#f4eedc" opacity="${f(0.5 + C.r() * 0.5)}"/>`); }
  // the watching eye: its lids traced in stars, the iris a ring of them, the pupil the brightest star, level with the foe's face
  const ec = [(free[1][0] + sk[0]) / 2 - 6, Math.max(Fm.head[1] + 20, fist[1] + 150)], ew = 84, eh = 38;
  for (let k = 0; k <= 14; k++) { const t = k / 14, x = ec[0] - ew + 2 * ew * t, y = Math.sin(t * Math.PI) * eh; star([x, ec[1] - y], k % 7 === 0 ? 2.2 : 1.5, 0.95); star([x, ec[1] + y * 0.85], k % 7 === 0 ? 2.2 : 1.5, 0.95); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; star([ec[0] + Math.cos(a) * 22, ec[1] + Math.sin(a) * 22], 1.4, 0.9); }
  C.raw(`<circle cx="${f(ec[0])}" cy="${f(ec[1])}" r="26" fill="${C.rad('rgba(255,240,200,0.6)', 'rgba(255,220,160,0)', 0.5, 0.5, 0.5)}"/>`); star(ec, 4.2);
  // folds: dark valleys running down from the fist, fanning to the hem, each with a faint lit ridge beside it
  for (let k = 1; k <= 4; k++) { const t = k / 5, a = O.lerp(fist, sh, t * 0.6), b = O.lerp(hem[0], hem[hem.length - 1], t * 0.9), m = [(a[0] + b[0]) / 2 - 10, (a[1] + b[1]) / 2];
    C.raw(`<path d="M${f(a[0])},${f(a[1] + 20)}Q${f(m[0])},${f(m[1])} ${f(b[0])},${f(b[1])}" fill="none" stroke="#000" stroke-width="22" opacity="0.55" filter="url(#soft)"/><path d="M${f(a[0] + 13)},${f(a[1] + 22)}Q${f(m[0] + 13)},${f(m[1])} ${f(b[0] + 13)},${f(b[1])}" fill="none" stroke="#8a7ac0" stroke-width="5" opacity="0.14" filter="url(#soft)"/>`); }
  C.raw('</g>');
  // the robe's dark wool showing where the panel's edges roll over: along the free edge and the top
  C.raw(`<path d="${O.D(CK.catmull([...free.slice().reverse()], 6))}" fill="none" stroke="#3a3238" stroke-width="12" stroke-linecap="round"/><path d="${O.D(CK.catmull(free.slice().reverse(), 6))}" fill="none" stroke="#5e5458" stroke-width="4" opacity="0.8"/>`);
  C.raw(`<path d="${smooth(top, false, 0.5)}" fill="none" stroke="#3a3238" stroke-width="12" stroke-linecap="round"/>`);
  C.raw(`<path d="${pd}" fill="none" stroke="#120c14" stroke-width="3.4" stroke-linejoin="round"/>`);
  R.over(['upperarm_f', 'forearm_f', 'hand_f'], true);
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_dv.txt', JSON.stringify({ fist, d: bf.d, sh, tb, sk, head: Fm.head }));
  C._R = R; return C.svg();
};
