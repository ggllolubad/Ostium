'use strict';
// Spent Candles (exhaust set; Oracle). Chain: a row of candles has burnt down to guttered stubs on the floor, each in
// its own pool of run wax, wicks black (spent: the more that has burnt, the more of them) -> the Oracle kneels behind
// them, head bowed, her hourglass held to her breast -> the smoke from every wick rises and drifts the same way ->
// over the company standing behind (the Bulwark and the Duelist) it gathers into one low canopy of smoke that hangs
// round them (Ward for every hero).
// Anchor: the wicks. Each stub is drawn standing on the floor line at its own measured base; its smoke starts on its
// wick; the canopy's ends come down to the floor on either side of the two heroes (placed on the same floor, further
// back and smaller).
// Layers: floor -> the company (far, dimmed) -> the canopy behind them? no: in front of them, thin -> the Oracle
// (kneeling) -> the stubs, wax pools -> wicks -> the smoke threads rising into the canopy.
const { rigFig } = require('../rig'), K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('or_spent_candles', { land: [820, 300] }); P.inkDefs(C); const r = C.r;
  const yB = 470;   // the floor's far edge
  const FM = require('../surf').floorFade(C, yB, { col: '#241e1c', op: 1, band: 90, foot: 640 }); C.raw(`<g mask="url(#${FM})">`);   // no ruled horizon (Cole, 2026-12-17)
  for (let k = -5; k <= 12; k++) C.raw(`<path d="M${f(560 + k * 100)},${yB}L${f(560 + k * 180)},640" stroke="#100a08" stroke-width="2.2" opacity="0.55"/>`);
  for (const y of [yB + 30, yB + 80]) C.raw(`<path d="M-20,${y}L1140,${y}" stroke="#100a08" stroke-width="2.4" opacity="0.55"/>`); C.raw('</g>');
  // ---- the company, further back on the same floor (their feet on yB + 26), dimmed by distance
  const yC = yB + 22, comp = [];
  for (const [cls, x, sc, pose, hide] of [['bulwark', 810, 0.44, { torso: 0 }, ['mace']], ['duelist', 965, 0.44, { torso: 2 }, ['dagger', 'upperarm_f', 'forearm_f', 'hand_f']]]) {
    const o = { at: [0, 0], scale: sc, hide }, R0 = X.fig(C, cls, pose, o), feet = Math.max(...['foot_n', 'foot_f', 'shin_n', 'shin_f'].map(b => { const bb = R0.bbox(b); return isFinite(bb[3]) ? bb[3] : -1e9; }));
    o.at = [x, yC - feet]; const R = X.fig(C, cls, pose, o); comp.push({ R, cls, pose, o, x }); }
  const top = Math.min(...comp.map(c => c.R.bbox('head')[1]));
  // the ward: the smoke gathers into a band that winds round the two of them at chest height, its far half passing
  // behind them, its near half in front (drawn after them)
  const rc = [888, top + (yC - top) * 0.36], rx = 176, ry = 30, ring = k0 => { const o2 = []; for (let i = 0; i <= 24; i++) { const a = k0 + i / 24 * Math.PI; o2.push([rc[0] + Math.cos(a) * rx, rc[1] + Math.sin(a) * ry + Math.sin(a * 3) * 4]); } return o2; };
  const back = ring(Math.PI), front = ring(0);
  S.smoke(C, X.even(back, 8), 22, { col: '#7a7780', shade: '#2a2630', op: 0.4 });
  for (const c of comp) { P.ground(C, c.x, 60, yC, 0.5); K.lit(C, () => rigFig(C, c.cls, c.pose, c.o)); }
  C.raw(`<rect x="700" y="0" width="440" height="${yC + 4}" fill="#120e14" opacity="0.24"/>`);
  // ---- the Oracle, kneeling behind the stubs, head bowed, the hourglass at her breast (the rig's resting arm)
  const cls = 'oracle', o = { at: [250, 386], scale: 1.18, hide: ['robe_front', 'upperarm_f', 'forearm_f', 'hand_f'] }, base0 = { torso: 4, head: 26 };
  const R0 = X.fig(C, cls, base0, o), chest = R0.J('torso'), hd = R0.bbox('head');
  const bn = X.reach2(cls, base0, o, 'n', [hd[2] - 20, hd[3] + 60], { ua: [-150, 60], fa: [-40, 120] });
  const KN = X.kneel(C, cls, bn.pose, o, { ky: 0.34, kx: 1.2 }); KN.draw();
  // ---- the stubs: each its own height and girth, standing in its own pool of run wax, wick black
  const stub = (b, w, h, lean) => { const top0 = [b[0] + lean * h, b[1] - h], ry = w * 0.22;
    // the pool of wax it stands in: a low flattened spill with a lit rim
    const pool = []; const lm = S.lumps(r, 18, 3); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, rr = w * (1.1 + 0.5 * lm[i]); pool.push([b[0] + Math.cos(a) * rr * 1.1, b[1] + 3 + Math.sin(a) * rr * 0.26]); }
    C.raw(`<path d="${smooth(pool, true, 0.8)}" fill="#d8ccaa" stroke="#140a06" stroke-width="1.8"/><path d="${smooth(pool.map(q => [q[0], q[1] - 2]), true, 0.8)}" fill="none" stroke="#f4ecd2" stroke-width="1.4" opacity="0.7"/>`);
    const body = [[b[0] - w / 2, b[1]], [top0[0] - w / 2, top0[1]], [top0[0] + w / 2, top0[1]], [b[0] + w / 2, b[1]]];
    C.cel(X.D(body.concat([[b[0] + w / 2, b[1] + ry], [b[0] - w / 2, b[1] + ry]]), true), '#e4d8b6', { w: 2.6, shadow: X.D([[b[0] + w * 0.12, b[1] + 10], [top0[0] + w * 0.12, top0[1]], [top0[0] + w, top0[1]], [b[0] + w, b[1] + 10]], true), sh: 'rgba(60,40,20,0.35)', hatch: 0.2, tone: 0.1 });
    // the guttered top: a ragged rim of wax, a hollow round the wick, a run over the lip
    const rim = []; for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; rim.push([top0[0] + Math.cos(a) * w / 2, top0[1] + Math.sin(a) * ry * (0.6 + 0.8 * r())]); }
    C.raw(`<ellipse cx="${f(top0[0])}" cy="${f(top0[1])}" rx="${f(w / 2)}" ry="${f(ry)}" fill="#b4a47e" stroke="#140a06" stroke-width="2"/><ellipse cx="${f(top0[0] + 1)}" cy="${f(top0[1] + 1)}" rx="${f(w * 0.3)}" ry="${f(ry * 0.55)}" fill="#7a6a4a"/>`);
    const dx = r() < 0.5 ? -1 : 1, d0 = [top0[0] + dx * w * 0.32, top0[1] + 2], dl = h * (0.3 + 0.3 * r());
    C.raw(`<path d="M${f(d0[0] - 3)},${f(d0[1])}Q${f(d0[0] - 4)},${f(d0[1] + dl * 0.6)} ${f(d0[0] - 1.5)},${f(d0[1] + dl)}A3,3 0 0,0 ${f(d0[0] + 4.5)},${f(d0[1] + dl)}Q${f(d0[0] + 4)},${f(d0[1] + dl * 0.5)} ${f(d0[0] + 3)},${f(d0[1])}Z" fill="#ece2c4" stroke="#140a06" stroke-width="1.3"/>`);
    const wk = [top0[0] + 1, top0[1] - 1], wt = [wk[0] + 4, wk[1] - 9];
    C.raw(`<path d="M${f(wk[0])},${f(wk[1] + 2)}Q${f(wk[0] - 1)},${f(wk[1] - 6)} ${f(wt[0])},${f(wt[1])}" fill="none" stroke="#0c0806" stroke-width="3" stroke-linecap="round"/>`);
    return wt; };
  const stubs = [[430, 536, 30, 46, -0.04], [520, 548, 36, 28, 0.02], [610, 530, 26, 62, 0.03], [690, 552, 40, 20, -0.03], [770, 538, 28, 38, 0.05]];
  const wicks = stubs.map(([x, y, w, h, l]) => stub([x, y], w, h, l));
  // ---- the smoke: a thread off every wick, rising and bending the same way, up into the canopy over the company
  // each thread rises waving, then all of them lean the same way and run together into the band at its near end
  const J = [rc[0] - rx + 4, rc[1] + 2];
  wicks.forEach((w, i) => { const hh = [150, 110, 190, 90, 130][i], sw = [8, -10, 6, -6, 10][i], m1 = [w[0] + sw, w[1] - hh * 0.35], m2 = [w[0] - sw * 0.6, w[1] - hh * 0.7], m3 = [w[0] + 10 + (J[0] - w[0]) * 0.25, w[1] - hh], m4 = [J[0] - 50, J[1] - 16 + i * 3];
    const path = [w, [w[0] + 1, w[1] - 20], m1, m2, m3, m4, J];
    P.dry(C, path.slice(0, 3), 2.8, '#d6d0c8', { dry: 0.5, body: false, op: 0.8, bristles: 3 });
    S.smoke(C, X.even(path.slice(1), 7), 9 + i % 2 * 3, { col: '#8a8790', shade: '#2a2630', op: 0.36 }); });
  S.smoke(C, X.even(front, 8), 26, { col: '#8a8790', shade: '#2a2630', op: 0.5 });
  C._R = KN; return C.svg();
};
