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
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), Z = require('../parts_al6'), AR = require('../parts_alr'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const land = [560, 170];
  const C = hy.card('al_quintessence', { land });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  // ---- the place (AR, 2026-12-23): the top room of a tower on a clear night: a great open lancet full of stars, a brass armillary on the sill, books and jars, a rug of moonlight on the boards
  { const c = AR.chamber(C, { v: [620, 236], H: 1.36, zb: 3.9, hw: 3.3, h: 3.2, wall: 'stone', col: '#62606a', floor: 'boards', fcol: '#544a40', ceil: null, L: [0.0, 1.9, 2.4], R: 5.6, warm: '#ffe6b0', cold: '#090a10', amb: 0.2, seed: 41, spill: 0.12, wins: [{ x: 0.75, y: 0.95, w: 1.5, h: 1.95, kind: 'lancet', sky: ['#101a38', '#4a6490'], bars: [1, 1], glow: 0, view: c => { const q = Z.rng(9); for (let i = 0; i < 120; i++) { const p = c.P(q() * 1.6 - 0.05, 0.95 + q() * 2, 3.88), z = 0.6 + q() * q() * 2.6; C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(z)}" fill="${q() < 0.8 ? '#f4f6ff' : '#ffe2b0'}" opacity="${f(0.5 + q() * 0.5)}"/>`); } const h0 = c.P(-0.1, 1.2, 3.88), h1 = c.P(1.6, 1.12, 3.88), b = c.P(0, 0.9, 3.88); C.raw(`<path d="M${h0.map(f)}Q${f((h0[0] + h1[0]) / 2)},${f(h0[1] - 26)} ${h1.map(f)}V${f(b[1])}H${f(h0[0])}Z" fill="#101624"/>`); } }] });
    AR.jars(C, c, -2.9, -1.35, 1.95, 3.75, { seed: 5 }); AR.jars(C, c, -2.9, -1.35, 1.35, 3.75, { seed: 17 });
    const p = c.P(2.3, 0.95, 3.4), R0 = 44; c.box(1.95, 2.7, 0, 0.95, 3.2, 3.6, '#5a4634'); for (const [rx, ry, a] of [[R0, R0, 0], [R0, R0 * 0.34, -24], [R0, R0 * 0.3, 40], [R0 * 0.34, R0, 12]]) for (const [w, k] of [[7, INK], [3.6, '#c8a050']]) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1] - R0 - 24)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${a} ${f(p[0])} ${f(p[1] - R0 - 24)})" fill="none" stroke="${k}" stroke-width="${w}"/>`); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1] - R0 - 24)}" r="9" fill="#e0b860" stroke="${INK}" stroke-width="3"/>`); A.lathe(C, p, [[0, 24], [5, 22], [9, 6], [24, 5]], { e: 0.24, col: '#a8803c', dark: '#241606', lite: '#f0d898', w: 3, top: 'none' }); }
  // ---- the alchemist seated: thighs level, shins down, upright, face turned up
  const sc = 1.0, base = { torso: 2, head: -20, thigh_n: -84, shin_n: 86, thigh_f: -80, shin_f: 82 }, o0 = { scale: sc, hide: ['flask', 'apron'], hand: 'hand_f' };
  const A0 = A.hero(C, base, Object.assign({ at: [330, 400] }, o0)), low = Math.max(A0.J('foot_n')[1], A0.J('foot_f')[1]) + 12 * sc;
  const o = Object.assign({ at: [330, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis'), kneeN = R0.J('shin_n'), hd = R0.J('head');
  // near hand on his knee; far fist up ahead of his face, round the phial's neck
  const ff = [hd[0] + 164, hd[1] - 40], pm = [ff[0] + 2, ff[1] - 6], pk = 1.12;
  const glowPh = X => { X.raw(`<path d="M${pm[0] - 10},${pm[1] - 22}V${pm[1] + 10}H${pm[0] + 10}V${pm[1] - 22}Z" fill="#cfe0dc" fill-opacity="0.6" stroke="${INK}" stroke-width="3"/><path d="M${pm[0] - 13},${pm[1] - 23}h26" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${pm[0] - 12},${pm[1] - 23}h24" stroke="#e4f0ec" stroke-width="4" stroke-linecap="round"/>`); A.phial(X, pm, -4, pk, { liq: '#ffe084', level: pm[1] + 40 * pk, tint: '#e8f4f0', fn: C2 => { C2.raw(`<ellipse cx="0" cy="66" rx="20" ry="26" fill="#ffffff" opacity="0.9" filter="${A.blurF(C, 6)}"/><ellipse cx="-4" cy="62" rx="7" ry="11" fill="#ffffff"/>`); } }); };
  const R = M4.man(C, base, { at: o.at, scale: sc, hide: ['flask', 'apron'], fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: '#ffeec0' } }, { n: { to: [kneeN[0] - 26, kneeN[1] - 30], hand: 'open', turn: 10 }, f: { to: ff, grip: -92, held: glowPh } });
  P.ground(C, hip[0] + 20, 260, floorY + 4, 0.5);
  // ---- the stool: a round seat under his pelvis, three splayed legs to the floor, a stretcher between them
  const seatY = hip[1] + 26 * sc, sx = hip[0] - 4;
  { const W = 70, legs = [[-0.78, 0], [0.8, 0], [0.12, 1]];
    for (const [u, back] of legs) { const top = [sx + u * W * 0.7, seatY + 8], foot = [sx + u * W * 1.02, floorY - (back ? 10 : 0)];
      C.raw(`<path d="${poly([[top[0] - 7, top[1]], [top[0] + 7, top[1]], [foot[0] + 6, foot[1]], [foot[0] - 6, foot[1]]])}" fill="${back ? '#3a2416' : '#6a4426'}" stroke="${INK}" stroke-width="3"/><path d="M${f(top[0] - 3)},${f(top[1] + 6)}L${f(foot[0] - 3)},${f(foot[1] - 4)}" stroke="#a07040" stroke-width="2" opacity="${back ? 0.2 : 0.6}"/>`); }
    const sy2 = seatY + (floorY - seatY) * 0.6; C.raw(`<path d="M${f(sx - W * 0.9)},${f(sy2)}L${f(sx + W * 0.92)},${f(sy2)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${f(sx - W * 0.9)},${f(sy2)}L${f(sx + W * 0.92)},${f(sy2)}" stroke="#5a3a20" stroke-width="5" stroke-linecap="round"/>`);
    C.raw(`<path d="M${f(sx - W)},${f(seatY)}L${f(sx - W)},${f(seatY + 12)}A${W},14 0 0 0 ${f(sx + W)},${f(seatY + 12)}L${f(sx + W)},${f(seatY)}Z" fill="#4a2c18" stroke="${INK}" stroke-width="3"/><ellipse cx="${f(sx)}" cy="${f(seatY)}" rx="${W}" ry="14" fill="#8a5a30" stroke="${INK}" stroke-width="3"/><path d="M${f(sx - W + 12)},${f(seatY - 4)}Q${f(sx)},${f(seatY - 14)} ${f(sx + W - 16)},${f(seatY - 5)}" stroke="#c8925a" stroke-width="2.4" fill="none"/>`); }
  PV.halo(C, [pm[0], pm[1] + 70], 230, 0.75, '#fff0c4'); R.put();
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
  { const c = [pm[0], pm[1] + 66]; PV.halo(C, c, 86, 0.85, '#fff0b0'); PV.halo(C, c, 34, 0.9, '#ffffff'); for (let i = 0; i < 12; i++) { const a = i * 0.5236 + 0.2, l = i % 3 === 0 ? 92 : i % 3 === 1 ? 62 : 74, u = [Math.cos(a), Math.sin(a)]; Z.poly(C, [[c[0] + u[0] * 44 - u[1] * 2.4, c[1] + u[1] * 50 + u[0] * 2.4], [c[0] + u[0] * l, c[1] + u[1] * l], [c[0] + u[0] * 44 + u[1] * 2.4, c[1] + u[1] * 50 - u[0] * 2.4]], '#fff4c8', 0.01, 'opacity="0.75"'); } }
  // a few motes of light rising in it
  for (let k = 0; k < 4; k++) C.raw(`<circle cx="${f(pm[0] - 10 + r() * 20)}" cy="${f(pm[1] + (52 + r() * 40) * pk)}" r="${f(1.4 + r() * 1.6)}" fill="#ffffff"/>`);

  return C.svg();
};
