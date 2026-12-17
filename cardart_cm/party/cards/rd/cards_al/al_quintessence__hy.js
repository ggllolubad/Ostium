'use strict';
// Fifth Phial (al_quintessence). Chain: the alchemist sits on his stool beside a wooden rack of five phials -> four
// stand in it, one for each element (red fire, blue water, green earth, pale-gold air) -> the fifth socket is empty:
// he holds the fifth phial up by its neck to the light -> it is clear, and it shines (the fifth essence, drawn off the
// top; Brew an Eyebright, Improve a flask on the belt).
// Stance SIT (2nd and last; Liquid Courage is the first, leaning in with an arm reaching up to another figure): seated
// upright on a three-legged stool, face turned up to the phial; near hand on his knee; far arm raised forward, the
// phial at head height.
// Anchors: the floor line y = 598; his feet are measured onto it; the stool's seat is set under his measured pelvis
// and its feet on the floor; the far fist is solved to a point ahead of his face; the phial is hung FROM the fist (its
// neck in it); the crate stands on the floor beside his knee (measured); the rack sits on the crate's top face; the
// four phials stand in the rack's holes.
// Layers: floor shadows -> the stool -> the alchemist -> the crate -> the rack's top face and holes -> the four phials
// -> the rack's front face (hides their feet) -> the near lips of the holes -> the fifth phial and its glow -> his far
// fist again round its neck.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const land = [560, 170];
  const C = hy.card('al_quintessence', { land });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  // ---- the alchemist seated: thighs level, shins down, upright, face turned up
  const sc = 1.0, base = { torso: 2, head: -20, thigh_n: -84, shin_n: 86, thigh_f: -80, shin_f: 82 }, o0 = { scale: sc, hide: ['flask', 'apron'], hand: 'hand_f' };
  const A0 = A.hero(C, base, Object.assign({ at: [330, 400] }, o0)), low = Math.max(A0.J('foot_n')[1], A0.J('foot_f')[1]) + 12 * sc;
  const o = Object.assign({ at: [330, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis'), kneeN = R0.J('shin_n'), hd = R0.J('head');
  // near hand on his knee; far fist up ahead of his face
  const bn = A.reach(C, base, 'n', [hip[0] + 52, hip[1] - 4], o, { ua: [-120, 180, 4], fa: [-150, 90, 4] });
  const fT = [hd[0] + 150, hd[1] - 30];
  const bf = A.reach(C, bn.pose, 'f', fT, o, { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, bf.pose, o), ff = R.fist('f');
  require('fs').appendFileSync(dbg, `quint hip ${hip.map(Math.round)} knee ${kneeN.map(Math.round)} hd ${hd.map(Math.round)} bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} ff ${ff.map(Math.round)} fT ${fT.map(Math.round)} feet ${R0.J('foot_n').map(Math.round)} ${R0.J('foot_f').map(Math.round)}\n`);
  P.ground(C, hip[0] + 20, 260, floorY + 4, 0.5);
  // ---- the stool: a round seat under his pelvis, three splayed legs to the floor, a stretcher between them
  const seatY = hip[1] + 26 * sc, sx = hip[0] - 4;
  { const W = 70, legs = [[-0.78, 0], [0.8, 0], [0.12, 1]];
    for (const [u, back] of legs) { const top = [sx + u * W * 0.7, seatY + 8], foot = [sx + u * W * 1.02, floorY - (back ? 10 : 0)];
      C.raw(`<path d="${poly([[top[0] - 7, top[1]], [top[0] + 7, top[1]], [foot[0] + 6, foot[1]], [foot[0] - 6, foot[1]]])}" fill="${back ? '#3a2416' : '#6a4426'}" stroke="${INK}" stroke-width="3"/><path d="M${f(top[0] - 3)},${f(top[1] + 6)}L${f(foot[0] - 3)},${f(foot[1] - 4)}" stroke="#a07040" stroke-width="2" opacity="${back ? 0.2 : 0.6}"/>`); }
    const sy2 = seatY + (floorY - seatY) * 0.6; C.raw(`<path d="M${f(sx - W * 0.9)},${f(sy2)}L${f(sx + W * 0.92)},${f(sy2)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${f(sx - W * 0.9)},${f(sy2)}L${f(sx + W * 0.92)},${f(sy2)}" stroke="#5a3a20" stroke-width="5" stroke-linecap="round"/>`);
    C.raw(`<path d="M${f(sx - W)},${f(seatY)}L${f(sx - W)},${f(seatY + 12)}A${W},14 0 0 0 ${f(sx + W)},${f(seatY + 12)}L${f(sx + W)},${f(seatY)}Z" fill="#4a2c18" stroke="${INK}" stroke-width="3"/><ellipse cx="${f(sx)}" cy="${f(seatY)}" rx="${W}" ry="14" fill="#8a5a30" stroke="${INK}" stroke-width="3"/><path d="M${f(sx - W + 12)},${f(seatY - 4)}Q${f(sx)},${f(seatY - 14)} ${f(sx + W - 16)},${f(seatY - 5)}" stroke="#c8925a" stroke-width="2.4" fill="none"/>`); }
  R.put();
  // ---- the crate beside his knee, the rack of phials on it
  const cx0 = kneeN[0] + 70, cw = 250, cTop = floorY - 150, cDepth = 34;
  { const fr = [[cx0, cTop + cDepth], [cx0 + cw, cTop + cDepth], [cx0 + cw, floorY], [cx0, floorY]], top = [[cx0 + 22, cTop], [cx0 + cw + 22, cTop], [cx0 + cw, cTop + cDepth], [cx0, cTop + cDepth]], side = [[cx0 + cw, cTop + cDepth], [cx0 + cw + 22, cTop], [cx0 + cw + 22, floorY - 30], [cx0 + cw, floorY]];
    P.ground(C, cx0 + cw / 2 + 10, cw + 50, floorY + 4, 0.5);
    C.raw(`<path d="${poly(side)}" fill="#2a1a10" stroke="${INK}" stroke-width="3"/><path d="${poly(fr)}" fill="#5e3c22" stroke="${INK}" stroke-width="3.4"/><path d="${poly(top)}" fill="#a87448" stroke="${INK}" stroke-width="3"/>`);
    for (let k = 1; k < 4; k++) { const y = cTop + cDepth + (floorY - cTop - cDepth) * k / 4; C.raw(`<path d="M${f(cx0 + 3)},${f(y)}L${f(cx0 + cw - 3)},${f(y + (r() - 0.5) * 2)}" stroke="#2a180c" stroke-width="2.4"/><path d="M${f(cx0 + 3)},${f(y + 3)}L${f(cx0 + cw - 3)},${f(y + 3)}" stroke="#8a5e38" stroke-width="1.4" opacity="0.6"/>`); }
    for (const x of [cx0 + 14, cx0 + cw - 14]) C.raw(`<path d="M${f(x)},${f(cTop + cDepth + 4)}L${f(x)},${f(floorY - 4)}" stroke="#3a2414" stroke-width="7"/><circle cx="${f(x)}" cy="${f(cTop + cDepth + 16)}" r="3" fill="#1a1008"/><circle cx="${f(x)}" cy="${f(floorY - 16)}" r="3" fill="#1a1008"/>`);
    C.raw(`<path d="M${f(cx0 + 24)},${f(cTop + 3)}L${f(cx0 + cw + 18)},${f(cTop + 3)}" stroke="#e0aa72" stroke-width="2"/>`); }
  // the rack: a long block lying on the crate's top, five holes bored in its top face; the first (nearest him) empty
  const rk = { x0: cx0 + 16, x1: cx0 + cw + 6, top: cTop - 26, front: 34 }, holeX = i => rk.x0 + 30 + i * ((rk.x1 - rk.x0 - 60) / 4), holeY = rk.top + 10;
  const rTop = [[rk.x0 + 12, rk.top], [rk.x1 + 12, rk.top], [rk.x1, rk.top + 20], [rk.x0, rk.top + 20]], rFr = [[rk.x0, rk.top + 20], [rk.x1, rk.top + 20], [rk.x1, rk.top + 20 + rk.front], [rk.x0, rk.top + 20 + rk.front]];
  C.raw(`<path d="${poly([[rk.x1, rk.top + 20], [rk.x1 + 12, rk.top], [rk.x1 + 12, rk.top + rk.front], [rk.x1, rk.top + 20 + rk.front]])}" fill="#2a1a10" stroke="${INK}" stroke-width="2.6"/><path d="${poly(rTop)}" fill="#b88050" stroke="${INK}" stroke-width="2.6"/>`);
  for (let i = 0; i < 5; i++) C.raw(`<ellipse cx="${f(holeX(i) + 6)}" cy="${f(holeY)}" rx="17" ry="5.5" fill="#160c06" stroke="${INK}" stroke-width="1.6"/>`);
  // four phials standing in holes 1..4: red, blue, green, pale gold
  const liqs = ['#b02a1a', '#2e68b0', '#3e8a3a', '#d8b040'];
  for (let i = 1; i < 5; i++) A.phial(C, [holeX(i) + 6, holeY - 96 * 0.92 + 14], 0, 0.92, { liq: liqs[i - 1], level: holeY - 46 + i * 3 });
  C.raw(`<path d="${poly(rFr)}" fill="#6e4628" stroke="${INK}" stroke-width="3"/><path d="M${f(rk.x0 + 4)},${f(rk.top + 24)}L${f(rk.x1 - 4)},${f(rk.top + 24)}" stroke="#d09a64" stroke-width="2"/>`);
  for (let i = 0; i < 5; i++) C.raw(`<path d="M${f(holeX(i) + 6 - 17)},${f(holeY)}A17,5.5 0 0 0 ${f(holeX(i) + 6 + 17)},${f(holeY)}" stroke="#c89060" stroke-width="2" fill="none"/>`);
  // ---- the fifth phial, hung from the fist by its neck: clear, its essence shining
  const pm = [ff[0] + 2, ff[1] - 16], pk = 1.05;
  C.raw(`<circle cx="${f(pm[0])}" cy="${f(pm[1] + 62 * pk)}" r="120" fill="#fff4d0" opacity="0.28" filter="${A.blurF(C, 30)}"/><circle cx="${f(pm[0])}" cy="${f(pm[1] + 62 * pk)}" r="54" fill="#fffaf0" opacity="0.45" filter="${A.blurF(C, 14)}"/>`);
  A.phial(C, pm, -4, pk, { liq: '#fff6d8', level: pm[1] + 40 * pk, tint: '#e8f4f0', fn: C2 => {
    C2.raw(`<ellipse cx="0" cy="66" rx="20" ry="26" fill="#ffffff" opacity="0.9" filter="${A.blurF(C, 6)}"/><ellipse cx="-4" cy="62" rx="7" ry="11" fill="#ffffff"/>`); } });
  // a few motes of light rising in it
  for (let k = 0; k < 4; k++) C.raw(`<circle cx="${f(pm[0] - 10 + r() * 20)}" cy="${f(pm[1] + (52 + r() * 40) * pk)}" r="${f(1.4 + r() * 1.6)}" fill="#ffffff"/>`);
  R.over(['hand_f']);
  return C.svg();
};
