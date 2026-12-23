'use strict';
// Alkahest (repair 2026-12-21). On a castle wall in grey morning light: the foe has got its iron shield up, and it does no good. He leans in with
// his arm right out over it and pours from a squat lead-stoppered flask -> the solvent has eaten a ragged hole clean through the iron, its edges
// gone thin, melted metal running off its lower lip, and behind the hole there is nothing left but the foe itself. The foe bends back, eyes wide.
// Layers: sky, merlons, wall walk -> foe -> eaten breast -> shield with its hole -> foe's fist on the rim -> pour -> him -> flask -> his fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), Y1 = require('../parts_aly'), { hy, f, smooth, INK } = K;
const Y = '#e8f08a', YL = '#fbffd8', YD = '#8a9a2c';
module.exports = () => {
  const C = hy.card('al_alkahest', { land: [640, 200] }), L = [480, 60], lit = '#e8dcb8', r = PV.rng11(5);
  PV.nightSky(C, { moon: null, hor: 400, top: '#4a5458', low: '#d8c49a', glow: '#fff0cc', stars: 0, clouds: 11, seed: 6, roofs: [[[-10, 440], [-10, 372], [160, 356], [330, 376], [560, 350], [800, 372], [1130, 350], [1130, 440]]], tone: ['#6a6a5c'] });
  for (const [a, b] of [[-30, 104], [250, 420], [566, 736], [882, 1052]]) PV.slabWall(C, [[a, 262], [b, 262]], 420, a + 40, { col: [112, 104, 92], end: 22, lit: '#fff0d0' });
  PV.slabWall(C, [[-30, 396], [1160, 396]], 520, 7, { col: [104, 97, 86], end: 0, lit: '#ffe8c0' }); PV.flagFloor(C, { floorY: 512, L: [560, 300], R: 800, floorWarm: '#7c7260', floorCold: '#2c2822', joint: '#16130f' });
  // the foe, bent back behind its shield
  const F = { spine: [[866, 612], [850, 510], [842, 414], [868, 322], [912, 280]], k: 0.98, face: -1, head: 2, L, lit, eyes: 'wide', seed: 15, glow: 0.24, far: { el: [1000, 372], wr: [1050, 460], hand: 'open', sh: [896, 348] } }, M = PV.cloakAt(C, F);
  PV.cloak(C, F);
  const c = [712, 356], w = 112, h = 142, al = -10 * Math.PI / 180, Q = (x, y) => [c[0] + x * w * Math.cos(al) - y * h * Math.sin(al), c[1] + x * w * Math.sin(al) + y * h * Math.cos(al)], ring = (k, n = 48) => Array.from({ length: n }, (_, i) => Q(Math.cos(i / n * 6.2832) * k, Math.sin(i / n * 6.2832) * k)), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z';
  // the hole: ragged, long lobes eaten downward where it ran
  const hk = [0.6, 0.66, 0.7, 0.64, 0.6, 0.64, 0.72, 0.76, 0.7, 0.6, 0.56, 0.6, 0.66, 0.6, 0.5, 0.48, 0.54, 0.6, 0.56, 0.54], hole = hk.map((k, i) => { const a = i / 20 * 6.2832; return Q(Math.cos(a) * k * 0.95 + 0.04, Math.sin(a) * k * 0.95 - 0.02); }), hd = smooth(hole, true, 1), id = 'ir' + C.id_();
  // seen through it: the breast, eaten in its turn
  C.def(`<clipPath id="${id}h"><path d="${hd}"/></clipPath><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(c[0] - 40)}" cy="${f(c[1] - 70)}" r="230"><stop offset="0" stop-color="#d4d8d4"/><stop offset="0.35" stop-color="#8a9294"/><stop offset="0.75" stop-color="#464c50"/><stop offset="1" stop-color="#1e2224"/></radialGradient>`);
  C.raw(`<g clip-path="url(#${id}h)"><rect x="560" y="180" width="320" height="360" fill="#0d0a08"/>`); for (const [x, b] of [[668, -14], [704, 10], [752, -8]]) C.raw(`<path d="M${x},230q${b},110 ${b * 0.4},260" stroke="${lit}" stroke-width="3" fill="none" opacity="0.3"/>`); C.raw(`<path d="${hd}" fill="none" stroke="#000" stroke-width="34" opacity="0.8" transform="translate(5,9)" filter="url(#soft)"/></g>`);
  // the shield: a domed iron face, a rolled rim with rivets, hammer marks
  C.raw(`<path fill-rule="evenodd" d="${D(ring(1).map(p => [p[0] + 13, p[1] + 4]))}${hd}" fill="#15181a" stroke="${INK}" stroke-width="4"/><path fill-rule="evenodd" d="${D(ring(1))}${hd}" fill="url(#${id})" stroke="${INK}" stroke-width="4.5"/><path d="${D(ring(0.86))}" fill="none" stroke="#14181a" stroke-width="4" opacity="0.8"/><path d="${D(ring(0.93))}" fill="none" stroke="#e8ece8" stroke-width="3" opacity="0.35"/>`);
  const hid = 'mk' + C.id_(); C.def(`<mask id="${hid}" maskUnits="userSpaceOnUse" x="500" y="150" width="440" height="440"><path fill-rule="evenodd" d="${D(ring(0.84))}${hd}" fill="#fff"/></mask>`); C.raw(`<g mask="url(#${hid})">`); for (let i = 0; i < 46; i++) { const a = r() * 6.28, k = 0.5 + r() * 0.36, p = Q(Math.cos(a) * k, Math.sin(a) * k); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(5 + r() * 9)}" ry="${f(4 + r() * 6)}" fill="${r() < 0.5 ? '#0e1214' : '#f0f4f0'}" opacity="${f(0.1 + r() * 0.16)}"/>`); }
  // heat-blued, pitted, thinned metal round the hole
  C.raw(`<path d="${hd}" fill="none" stroke="#5a4a2c" stroke-width="52" opacity="0.5" filter="url(#soft)"/><path d="${hd}" fill="none" stroke="#1a140a" stroke-width="24" opacity="0.6" filter="url(#soft)"/>`); for (let i = 0; i < 13; i++) { const j = hole[i % 20], a = Math.atan2(j[1] - c[1], j[0] - c[0]), k = 10 + r() * 22; C.raw(`<ellipse cx="${f(j[0] + Math.cos(a) * k)}" cy="${f(j[1] + Math.sin(a) * k)}" rx="${f(2 + r() * 5)}" ry="${f(2 + r() * 4)}" fill="#0a0806" stroke="${YD}" stroke-width="1.2" opacity="0.85"/>`); } C.raw('</g>');
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + 0.1, p = Q(Math.cos(a) * 0.925, Math.sin(a) * 0.925); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5.4" fill="#5a6266" stroke="#0e1214" stroke-width="2"/><circle cx="${f(p[0] - 1.6)}" cy="${f(p[1] - 1.8)}" r="1.8" fill="#f4f8f4"/>`); }
  C.raw(`<path d="${hd}" fill="none" stroke="${YD}" stroke-width="5.5" stroke-linejoin="round"/><path d="${hd}" fill="none" stroke="${YL}" stroke-width="2.4" stroke-linejoin="round"/>`);
  // what runs off its lower lip
  { const lip = [3, 4, 5, 6, 7, 8].map(i => hole[i]); A.meltRopes(C, [[4, 80, 30], [5, 128, 40], [6, 70, 30], [7, 108, 36]].map(([i, l, z]) => ({ p: [hole[i][0], hole[i][1] + 2], L: l, w: z })), { col: '#59625f', rim: '#0e1210', lite: YL, seed: 6, lw: 2, join: smooth([...lip.map(p => [p[0], p[1] - 5]), ...lip.slice().reverse().map((p, i) => [p[0], p[1] + 9 + (i % 2) * 5])], true, 0.8) }); C.raw(`<path d="${smooth(lip.map(p => [p[0], p[1] - 4]), false)}" stroke="${YL}" stroke-width="3" fill="none"/>`); }
  // the foe's fist over the shield's edge
  { const g = Q(0.74, 0.7); Y1.foeBend(C, [884, 356], [962, 446], [g[0] + 26, g[1] - 4], 0.94, { rim: lit, col: '#15100c' }); PV.gripFist(C, g, [0.35, 1], 0.96, { col: '#15100c', rim: lit, op: 0.9 }); }
  // him: right in, arm out over the shield
  const m = [672, 208], pu = [0.46, 0.888], o = { at: [358, 440], scale: 1.12, hide: ['flask', 'apron'] }, gp = [m[0] - pu[0] * 42, m[1] - pu[1] * 42], nk = Math.atan2(pu[1], pu[0]) * 57.3, R = M4.man(C, { torso: 26, head: -10, thigh_n: 14, thigh_f: -34, shin_f: 22, shin_n: 8 }, { ...o, fore: [1, 1.3], lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: gp, grip: nk + 180 }, f: { to: [574, 132], hand: 'under', turn: -4, fore: [0.75, 1.05] } });
  
  for (const q of ['foot_n', 'foot_f']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] + 10)}" cy="${f(Math.min(606, e[1] + 14))}" rx="60" ry="9" fill="#000" opacity="0.55" filter="url(#soft)"/>`); } R.put();
  // the flask: squat, thick glass, its lead stopper hanging by a wire; what is in it glows a sick yellow
  const dir = [m[0] - gp[0], m[1] - gp[1]], a = Math.atan2(dir[1], dir[0]) * 180 / Math.PI + 90, Ld = Math.hypot(...dir), T = 34, u = [dir[0] / Ld, dir[1] / Ld], base = [m[0] - u[0] * 158, m[1] - u[1] * 158];
  PV.halo(C, [base[0] + u[0] * 60, base[1] + u[1] * 60], 110, 0.45, Y);
  A.glassVessel(C, base, a, [[0, 40], [14, 58], [50, 64], [84, 50], [104, 27], [146, 24], [158, 32]], { tint: '#d8dc90', far: '#4a5020', rimDark: '#23260c', lite: '#ffffff', w: 4, inside: C2 => { // the glass is tilted, what is in it is not: a level top, everything below it gathered at the neck
    const lv = 46; C2.raw(`<g transform="rotate(${f(-a)})"><rect x="-120" y="${lv}" width="240" height="180" fill="${Y}" opacity="0.8"/><rect x="-120" y="${lv + 34}" width="240" height="160" fill="${YD}" opacity="0.4" filter="url(#soft)"/><ellipse cx="14" cy="${lv}" rx="62" ry="7" fill="${YL}" stroke="${YD}" stroke-width="2.4"/>`); for (let i = 0; i < 11; i++) C2.raw(`<circle cx="${f(8 + (r() - 0.3) * 56)}" cy="${f(lv + 14 + r() * 48)}" r="${f(2 + r() * 3)}" fill="none" stroke="${YL}" stroke-width="2"/>`); C2.raw('</g>'); } });
  R.put({ arms: 'n' }); Y1.bright(C, () => R.put({ arms: 'n' }), 1.4, [gp[0] - 60, gp[1] - 50, 100, 96]);
  // the pour: thin at the lip, running to the hole's top, thick and slow
  const top = hole[15]; A.liquidBody ? 0 : 0; const pts = [[m[0] + 4, m[1] + 2], [m[0] + 26, m[1] + 16], [m[0] + 38, m[1] + 48], [top[0] - 4, top[1] + 6]]; { const q = PV.curve(pts, 30), U = [], V = []; q.forEach((p, i) => { const t = i / 30, z = 4 + 7 * Math.sin(t * 5 + 0.4) * 0.35 + 5 * t; U.push([p[0] - z, p[1]]); V.unshift([p[0] + z, p[1] + 2]); }); const d = smooth([...U, ...V], true, 0.8); C.raw(`<path d="${d}" fill="${YD}" stroke="#2c300c" stroke-width="5"/><path d="${d}" fill="${Y}"/><path d="${smooth(U.slice(2, 26).map(p => [p[0] + 4, p[1]]), false)}" stroke="#ffffff" stroke-width="2.6" fill="none"/>`); }
  // thin fumes off the bite
  for (const [q, s] of [[hole[0], 3], [hole[17], 5], [hole[10], 8]]) PV.steamJet(C, [[q[0], q[1]], [q[0] + 16, q[1] - 60], [q[0] + 4, q[1] - 120], [q[0] + 30, q[1] - 176]], 7, 20, { op: 0.34, seed: s, col: '#f4f8d0', cool: '#b8c090', hot: '#ffffe0' });
  return C.svg();
};
