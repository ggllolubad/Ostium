'use strict';
// Tongs. In the smithy he leans back on long smith's tongs: their jaws have a white-hot knot of two courses, fire and lightning, and pull it off the foe's breastplate; both still cling to the steel in two stretched cords, and sparks stream back.
// Anchor: the knot in the jaws. Layers: smithy -> anvil -> foe, breastplate -> cords -> far jaw, knot, near jaw -> him at the left.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK, smooth } = K;
module.exports = () => { const C = hy.card('ve_bite', { land: [640, 320] }); V.smithyIn(C, {}); const lit = '#ffb468';
  W.anvil(C, [560, 556], 0.86, 1, { lit: '#ffb868' });
  const F = V.foe(C, [914, 590], 520, -1, { bend: [18, 6, -14, -26, -34], L: [620, 320], lit, eyes: 'wide', seed: 4, head: 4, far: null });
  V.axe(C, F, F.sh(-1), [1042, 262], [1048, 172], -98, 90, 58, -1, 92, 17);
  const cp = [896, 334], at = V.cuirass(C, cp, 0.94, -4, -1, { heat: [-40, -6] }), hot = at(-40, -6);
  F.arm(F.at(25.5, -0.42), [1006, 372], [1022, 470], 'open');
  const j = [664, 318], e = [314, 345], R = 34;
  PV.halo(C, j, 190, 0.9, '#ff9a40');
  // two cords of the courses, stretched from the steel to the knot, wound once about each other
  const cord = (q, w, cols, seed) => { C.raw(`<path d="${A.ribD(q, [w * 1.5, w * 0.72, w * 0.5, w * 0.8, w * 1.3], 60, 0.16, seed)}" fill="${cols[0]}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${A.ribD(q, [w * 1.0, w * 0.46, w * 0.3, w * 0.5, w * 0.9], 60, 0.3, seed + 1)}" fill="${cols[1]}"/><path d="${A.ribD(q, [w * 0.45, w * 0.2, w * 0.12, w * 0.22, w * 0.45], 60, 0.4, seed + 2)}" fill="${cols[2]}"/>`); };
  const fire = ['#c8481a', '#ff9a38', '#fff0b0'], bolt = ['#3c2c8c', '#8c78f0', '#f0ecff'];
  cord([[hot[0] + 4, hot[1] + 16], [810, 356], [768, 322], [724, 300], [682, 312]], 13, bolt, 4); cord([[hot[0], hot[1] - 16], [806, 296], [764, 316], [724, 338], [682, 326]], 13, fire, 9);
  // where they are torn from: the steel runs, white in the middle
  { const r = PV.rng11(8), bl = z => smooth(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, l = z * (0.86 + 0.16 * Math.sin(i * 2.3) + r() * 0.12); return [hot[0] + 6 + Math.cos(a) * l * 0.62, hot[1] + Math.sin(a) * l]; }), true, 0.7); for (const [x, l, w] of [[-8, 46, 7], [10, 78, 9], [24, 30, 5]]) { const q = V.runD(hot[0] + x, hot[1] + 24, l, w, r); C.raw(`<path d="${q.d}" fill="#f07a24" stroke="#4a1408" stroke-width="3"/><ellipse cx="${f(q.e[0] - q.b * 0.2)}" cy="${f(q.e[1])}" rx="${f(q.b * 0.4)}" ry="${f(q.b * 0.5)}" fill="#ffe08a"/>`); } C.raw(`<path d="${bl(46)}" fill="#b8401c" stroke="#3a1008" stroke-width="3"/><path d="${bl(36)}" fill="#ff9a3a"/><path d="${bl(24)}" fill="#fff0b8"/>`); PV.halo(C, hot, 90, 0.7, '#ffb050'); }
  V.smithTongs(C, e, j, R, 'far');
  // the knot: two ropes of light tied into a lump, white at the heart
  { const P = (x, y) => [j[0] + x * R, j[1] + y * R], rp = (q, cols) => { const d = smooth(q.map(p => P(...p)), false); C.raw(`<path d="${d}" stroke="${INK}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${cols[0]}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${cols[1]}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${cols[2]}" stroke-width="5" fill="none" stroke-linecap="round"/>`); };
    C.raw(`<circle cx="${j[0]}" cy="${j[1]}" r="${R * 0.8}" fill="#fff4cc"/>`); rp([[0.9, 0.3], [0.2, 0.9], [-0.7, 0.6], [-0.8, -0.2]], bolt); rp([[0.9, -0.3], [0.3, -0.9], [-0.6, -0.7], [-0.9, 0.1], [-0.4, 0.8]], fire); rp([[-0.8, -0.2], [-0.2, -0.7], [0.5, -0.2], [0.3, 0.5]], bolt); rp([[-0.3, 0.7], [0.4, 0.6], [0.7, 0], [0.1, -0.2]], fire); PV.halo(C, j, R * 1.4, 0.75, '#fff0b8'); }
  V.smithTongs(C, e, j, R, 'near');
  const r = PV.rng11(5); for (let i = 0; i < 26; i++) { const x = 700 + r() * 130, y = 318 + (r() - 0.5) * 90, l = 12 + r() * 26, a = (y - 318) * 0.01 + (r() - 0.5) * 0.3; C.raw(`<path d="M${f(x)},${f(y)}l${f(Math.cos(a) * l)},${f(Math.sin(a) * l)}" stroke="${i % 3 ? '#ffd070' : '#d8d0ff'}" stroke-width="${f(1.6 + r() * 2)}" stroke-linecap="round"/>`); }
  const u = M.norm ? 0 : 0, pt = t => M.lerp(e, j, t); void u; PV.halo(C, [250, 300], 260, 0.35, '#ffc080');
  const MM = M.monk(C, { torso: -8, head: 6 }, { at: [218, 352], scale: 0.87, lit: { rim: '#ffb060' }, legs: { n: { a: [120, 566] }, f: { a: [306, 566] } } }, { n: { to: pt(0.06), grip: -4, bend: 1 }, f: { to: pt(0.31), grip: -4, bend: 1 } });
  MM.shadow(212, 590, 130); V.bright(C, 1.14, () => { MM.draw(); }, [1.08, 0.98, 0.9]); V.smithTongs(C, e, j, R, 'near'); V.bright(C, 1.14, () => { MM.top('f', ['hand']); MM.top('n', ['hand']); }, [1.08, 0.98, 0.9]);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
