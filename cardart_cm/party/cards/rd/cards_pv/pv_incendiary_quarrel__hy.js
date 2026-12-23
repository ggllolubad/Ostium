'use strict';
// Incendiary Quarrel (repair 2026-12-21). A hayfield after dark. At the right, facing left, the loosed bow at his hip, both
// fists on it -> the pitch-wrapped bolt has gone in and out of the first foe, leaving a
// burning hole that is climbing its cloak -> and is buried, still blazing, in the second (Pierce, carrying Fire), with the
// rick behind it beginning to catch.
// 3D: he, foe one and foe two stand on one line, 4 m and 8 m apart. All light in the picture is the fire's.
// Layers: sky, ricks -> field -> foe two, bolt, fire -> wake -> foe one, holes, fire -> smoke line -> him, bow3, fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), G = S.G, { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_incendiary_quarrel', { land: [330, 300] }), r = A.rng11(9), s = 0.84, D = (q, z = true) => 'M' + q.map(p => p.map(f).join(',')).join('L') + (z ? 'Z' : '');
  A.nightSky(C, { moon: null, hor: 440, top: '#10151e', low: '#3a3e48', stars: 50, clouds: 6, seed: 52, roofs: [[[-10, 440], [-10, 396], [200, 384], [460, 398], [760, 380], [1130, 394], [1130, 440]]], tone: ['#1a1c22'] });
  A.halo(C, [250, 300], 420, 0.8, '#ff7a24'); A.halo(C, [560, 300], 320, 0.55, '#ff7a24');
  // ricks: domed stacks of hay, combed downward, lit on the side the fire is
  const rick = (x, y, w, h, sd, lx) => { const q = A.rng11(sd), O = K.smooth([[x - w / 2, y], [x - w * 0.54, y - h * 0.45], [x - w * 0.36, y - h * 0.8], [x - w * 0.05, y - h], [x + w * 0.05, y - h], [x + w * 0.36, y - h * 0.8], [x + w * 0.54, y - h * 0.45], [x + w / 2, y]], true, 0.8), id = 'rk' + C.id_(), dx = lx > x ? 1 : 0; C.def(`<linearGradient id="${id}" x1="${1 - dx}" y1="0" x2="${dx}" y2="0"><stop offset="0" stop-color="#1c140e"/><stop offset="0.6" stop-color="#5a3c1e"/><stop offset="1" stop-color="#c88238"/></linearGradient><clipPath id="${id}c"><path d="${O}"/></clipPath>`);
    C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w * 0.62}" ry="${w * 0.06}" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="${O}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/><g clip-path="url(#${id}c)">`); let a = '', b = ''; for (let i = 0; i < 190; i++) { const t = q() * 2 - 1, v = Math.pow(q(), 0.8), px = x + t * w * 0.52 * Math.sqrt(Math.min(1, v * 1.5 + 0.06)), py = y - h + v * h, z = `M${f(px)},${f(py)}q${f(t * 5)},${f(9)} ${f(t * 8 + (q() - 0.5) * 6)},${f(16 + q() * 14)}`; if (q() < 0.55) a += z; else b += z; } C.raw(`<path d="${a}" stroke="#140c06" stroke-width="2.2" fill="none" opacity="0.55"/><path d="${b}" stroke="#f0b45a" stroke-width="1.7" fill="none" opacity="0.5"/></g>`); for (let i = 0; i < 26; i++) { const t = q() * 2 - 1; C.raw(`<path d="M${f(x + t * w * 0.52)},${f(y - 2)}l${f(t * 14 + (q() - 0.5) * 12)},${f(3 + q() * 8)}" stroke="#a87838" stroke-width="1.8" opacity="0.7"/>`); } };
  rick(1030, 456, 170, 140, 6, 300);
  A.turf(C, { gy: 434, L: [330, 380], lit: '#e08a3c', mid: '#4a3420', dark: '#120d0a', tufts: 210, seed: 5 });
  rick(74, 516, 216, 238, 8, 300);
  // ---- him measured: far forearm up by the brim, bow low
  const o = { at: [936, 366], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: -7, head: -6, thigh_f: -14, shin_f: 10, thigh_n: 12 }, R0 = A.hero(C, base, o), sh = R0.J('upperarm_n'), hj = R0.J('head');
  void sh; void hj; const HB = G.bowman(C, base, { at: o.at, scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: '#ffc890' } }, { deg: 4, hold: 'hip', state: 'loosed', cant: 42, span: 1.25 }), m0 = HB.X.muzzle, u = HB.X.u, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  const LT = [396, 330], fl = '#ff9c48';
  const F2 = { spine: [[206, 586], [204, 484], [186, 388], [158, 312], [176, 256]], k: 0.72, face: 1, head: 12, L: LT, lit: fl, col0: '#070403', seed: 14, eyes: 'wide', glow: 0.12, wind: 0.1, far: { el: [244, 256], wr: [286, 184], hand: 'open' }, near: { el: [240, 424], wr: [306, 460], hand: 'open' } }, F1 = { spine: [[592, 604], [562, 496], [546, 392], [526, 304], [552, 244]], k: 0.82, face: 1, head: 14, L: [420, 330], lit: fl, col0: '#070403', seed: 5, eyes: 'wide', glow: 0.12, far: { el: [612, 268], wr: [664, 200], hand: 'open' }, near: { el: [486, 424], wr: [448, 500], hand: 'open', flip: true } };
  const M2 = A.cloakAt(C, F2), M1 = A.cloakAt(C, F1), t2 = A.crossings(M2.outline, m0, u)[0], ts = A.crossings(M1.outline, m0, u), en2 = P1(t2 + 20), ex1 = P1(ts[ts.length - 1]), en1 = P1(ts[0] + 22), L = 190, tail = P1(t2 + 20 + 56 - L), up = Math.atan2(-u[1], -u[0]) * 180 / Math.PI;
  // foe two, the bolt in it and burning
  A.cloak(C, F2);
  S.onFire(C, [en2[0] - 22, en2[1] + 20], 104, 172, { n: 4, seed: 3, lean: -0.16, glow: 0.4 });
  A.bolt(C, P1(t2 + 20 + 56), u, L, { w: 15, head: 'heavy', keep: [54, L + 10], vane: '#e2c48a' });
  // the pitch wrap behind the head, just outside the cloth: tarred tow bound with cord, alight
  { const c = P1(t2 - 14), n = [-u[1], u[0]], q = (a, b) => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b]; C.cel(K.smooth([q(-34, -9), q(-16, -15), q(10, -16), q(30, -11), q(32, 10), q(10, 16), q(-16, 15), q(-34, 9)], true, 0.8), '#2a170c', { w: 3, tone: 0.2, hatch: 0 }); for (let i = -2; i <= 3; i++) C.raw(`<path d="M${q(i * 10 - 6, -14).map(f)}L${q(i * 10 + 2, 14).map(f)}" stroke="#c8782c" stroke-width="2.6" opacity="0.9"/>`); A.halo(C, c, 90, 0.8);
    const l = []; for (let i = 0; i < 9; i++) l.push({ b: [q(-30 + i * 7, -8)[0], q(0, -8)[1] + (i % 3) * 4], a: -62 - (i % 4) * 9, L: 34 + ((i * 37) % 5) * 13, w: 15 + (i % 3) * 5, s: 8 - (i % 5) * 4, ph: i }); A.flames(C, l, { glow: 0.45 }); }
  // the wake: fire dragged from hole to bolt, thinning toward the hole it came out of
  { const q = A.rng11(12), a = [ex1[0], ex1[1]], b = tail, l = []; for (let i = 0; i < 12; i++) { const t = i / 11, p = A.lerp2(a, b, t); l.push({ b: [p[0], p[1] + (q() - 0.5) * 8], a: -8 - q() * 30, L: 24 + 34 * Math.abs(t - 0.45) + q() * 22, w: 9 + q() * 8, s: (q() - 0.5) * 12, ph: q() * 6 }); } A.streak(C, a, b, 13, { col: '#ffb050', lines: 3, op: 0.9 }); A.flames(C, l, { glow: 0.3 }); }
  // foe one: gone through. Out of its far side the cloth is torn and alight; on our side the hole it went in by, burning upward
  A.streak(C, P1(4), P1(ts[0] - 2), 13, { col: '#ffcf90', lines: 3, op: 0.6 }); A.tear(C, ex1, u, 42, { n: 6, col: '#160a05', lit: '#ff9a40' }); A.cloak(C, F1);
  S.onFire(C, ex1, 44, 56, { n: 2, seed: 8, lean: -0.6, char: false }); { const e = [en1[0] - 6, en1[1]];  S.onFire(C, [e[0] - 30, e[1] - 34], 60, 92, { n: 3, seed: 11, lean: -0.2 }); S.holeBurnt(C, e, 0.95, { seed: 6 });
    // the way it went, seen: a line of fire in at the hole on our side and out of the torn one on the other
    A.streak(C, P1(ts[0] - 130), [e[0] + 4, e[1]], 15, { col: '#ffd9a0', lines: 3, op: 0.95 }); }
  for (let i = 0; i < 46; i++) { const p = [100 + r() * 640, 90 + r() * 330]; if (i % 3 === 0) A.halo(C, p, 12, 0.6, '#ff8a30'); A.fleck(C, p, 1.3 + r() * 2.2, [0.2 - r() * 0.4, -1], 3 + r() * 3); }
  // him
  { const a = R0.J('foot_f'), b = R0.J('foot_n'), y = Math.max(a[1], b[1]) + 14; for (const q of [a, b]) C.raw(`<ellipse cx="${f(q[0] + 14)}" cy="${f(y)}" rx="54" ry="8" fill="#000" opacity="0.6" filter="url(#soft)"/>`); }
  HB.put();
  return C.svg();
};
