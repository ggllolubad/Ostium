'use strict';
// Incendiary Quarrel (repair 2026-12-21). A hayfield after dark. At the right, facing left, the loosed bow low in his near fist,
// far forearm thrown up beside his face against the flare -> the pitch-wrapped bolt has gone in and out of the first foe, leaving a
// burning hole that is climbing its cloak -> and is buried, still blazing, in the second (Pierce, carrying Fire), with the
// rick behind it beginning to catch.
// 3D: he, foe one and foe two stand on one line, 4 m and 8 m apart. All light in the picture is the fire's.
// Layers: sky, ricks -> field -> foe two, bolt, fire -> wake -> foe one, holes, fire -> smoke line -> him, bow3, fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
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
  const Q = A.aim(C, base, o, { butt: [sh[0] - 2 * s, sh[1] + 108 * s], deg: 176, far: false, ua: [-180, 180, 6], fa: [-160, 40, 6], wrist: [-120, 120] }), rf = A.reach(C, Q.pose, 'f', [hj[0] - 104 * s, hj[1] - 22 * s], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] }), b3 = { s, state: 'loosed', cant: 42, span: 1.25 }, m0 = A.bow3(C, Q.B, b3).muzzle, u = Q.B.dir, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  const LT = [396, 330], fl = '#ff9c48';
  const F2 = { spine: [[206, 586], [204, 484], [186, 388], [158, 312], [176, 256]], k: 0.72, face: 1, head: 12, L: LT, lit: fl, col0: '#070403', seed: 14, eyes: 'wide', glow: 0.42, wind: 0.1, far: { el: [244, 256], wr: [286, 184], hand: 'open' }, near: { el: [240, 424], wr: [306, 460], hand: 'open' } }, F1 = { spine: [[592, 604], [562, 496], [546, 392], [526, 304], [552, 244]], k: 0.82, face: 1, head: 14, L: [420, 330], lit: fl, col0: '#070403', seed: 5, eyes: 'wide', glow: 0.36, far: { el: [612, 268], wr: [664, 200], hand: 'open' }, near: { el: [486, 424], wr: [448, 500], hand: 'open', flip: true } };
  const M2 = A.cloakAt(C, F2), M1 = A.cloakAt(C, F1), t2 = A.crossings(M2.outline, m0, u)[0], ts = A.crossings(M1.outline, m0, u), en2 = P1(t2 + 20), ex1 = P1(ts[ts.length - 1]), en1 = P1(ts[0] + 22), L = 190, tail = P1(t2 + 20 + 56 - L), up = Math.atan2(-u[1], -u[0]) * 180 / Math.PI;
  // foe two, the bolt in it and burning
  A.cloak(C, F2);
  // one fire, not a row of tongues: tall ones behind, roots staggered down the cloth, all leaning the way the shot went, over
  // cloth charred black under them
  const blaze = (p, H, W, n, sd, lean) => { const q = A.rng11(sd), l = []; C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1] - 6)}" rx="${f(W * 1.3)}" ry="${f(W * 1.5)}" fill="#020101" opacity="0.85" filter="url(#soft)"/>`); A.halo(C, [p[0] + lean, p[1] - H * 0.35], H * 1.1, 0.65); for (let i = 0; i < n; i++) { const t = q() * 2 - 1, k = Math.pow(1 - Math.abs(t), 0.6) * (1 - 0.6 * i / n); l.push({ b: [p[0] + t * W, p[1] + 10 + q() * W * 0.9 + (i / n) * 18], a: -90 + lean + t * 10 + (q() - 0.5) * 16, L: H * (0.28 + 0.8 * k), w: W * (0.55 + 0.5 * k), s: (q() - 0.5) * W * 1.1, ph: q() * 6 }); } A.flames(C, l, { glow: 0.35 }); };
  A.pierce(C, en2, u, 1.05, { runs: [[2, 56]], lit: '#ffb060' }); A.halo(C, en2, 130, 0.75);
  blaze([en2[0] - 14, en2[1] + 6], 190, 40, 13, 3, -24);
  A.bolt(C, P1(t2 + 20 + 56), u, L, { w: 15, head: 'heavy', keep: [54, L + 10], vane: '#e2c48a' });
  // the pitch wrap behind the head, just outside the cloth: tarred tow bound with cord, alight
  { const c = P1(t2 - 14), n = [-u[1], u[0]], q = (a, b) => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b]; C.cel(K.smooth([q(-34, -9), q(-16, -15), q(10, -16), q(30, -11), q(32, 10), q(10, 16), q(-16, 15), q(-34, 9)], true, 0.8), '#2a170c', { w: 3, tone: 0.2, hatch: 0 }); for (let i = -2; i <= 3; i++) C.raw(`<path d="M${q(i * 10 - 6, -14).map(f)}L${q(i * 10 + 2, 14).map(f)}" stroke="#c8782c" stroke-width="2.6" opacity="0.9"/>`); A.halo(C, c, 90, 0.8);
    const l = []; for (let i = 0; i < 9; i++) l.push({ b: [q(-30 + i * 7, -8)[0], q(0, -8)[1] + (i % 3) * 4], a: -62 - (i % 4) * 9, L: 34 + ((i * 37) % 5) * 13, w: 15 + (i % 3) * 5, s: 8 - (i % 5) * 4, ph: i }); A.flames(C, l, { glow: 0.45 }); }
  // the wake: fire dragged from hole to bolt, thinning toward the hole it came out of
  { const q = A.rng11(12), a = [ex1[0], ex1[1]], b = tail, l = []; for (let i = 0; i < 12; i++) { const t = i / 11, p = A.lerp2(a, b, t); l.push({ b: [p[0], p[1] + (q() - 0.5) * 8], a: -8 - q() * 30, L: 24 + 34 * Math.abs(t - 0.45) + q() * 22, w: 9 + q() * 8, s: (q() - 0.5) * 12, ph: q() * 6 }); } A.streak(C, a, b, 13, { col: '#ffb050', lines: 3, op: 0.9 }); A.flames(C, l, { glow: 0.3 }); }
  // foe one: gone through. Out of its far side the cloth is torn and alight; on our side the hole it went in by, burning upward
  A.streak(C, P1(4), P1(ts[0] - 2), 13, { col: '#ffcf90', lines: 3, op: 0.6 }); A.tear(C, ex1, u, 42, { n: 6, col: '#160a05', lit: '#ff9a40' }); A.cloak(C, F1);
  blaze([ex1[0] + 14, ex1[1] + 8], 92, 20, 7, 8, -20); { const e = [en1[0] - 6, en1[1]];  blaze([e[0] - 14, e[1] - 22], 136, 26, 10, 11, -26); A.burntHole(C, e, [-u[0], u[1]], 0.95, { seed: 6, flaps: false }); }
  for (let i = 0; i < 46; i++) { const p = [100 + r() * 640, 90 + r() * 330]; if (i % 3 === 0) A.halo(C, p, 12, 0.6, '#ff8a30'); A.fleck(C, p, 1.3 + r() * 2.2, [0.2 - r() * 0.4, -1], 3 + r() * 3); }
  // him
  { const a = R0.J('foot_f'), b = R0.J('foot_n'), y = Math.max(a[1], b[1]) + 14; for (const q of [a, b]) C.raw(`<ellipse cx="${f(q[0] + 14)}" cy="${f(y)}" rx="54" ry="8" fill="#000" opacity="0.6" filter="url(#soft)"/>`); }
  const R = A.hero(C, rf.pose, o); A.bowman(C, { pose: rf.pose, R, B: Q.B }, o, b3, { overF: [] });
  A.log('pv_incendiary_quarrel', `d ${Q.d.toFixed(1)} rf ${rf.d.toFixed(1)} en1 ${en1.map(Math.round)} ex1 ${ex1.map(Math.round)} en2 ${en2.map(Math.round)} m ${m0.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
