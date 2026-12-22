'use strict';
// Pour It Out (Alchemist; takes every Bad Batch out, Toxin per card; rebuilt 2026-12-21). He stands over the foe, facing left,
// the spoiled batch upended at arm's length in his fist -> the green falls out of its neck in one sheet, twisting and breaking up
// -> it bursts on the foe's hood and runs down the cloak; the foe has flung its hands up too late. Another bottle of
// the same, already emptied, lies behind it.
// Anchor: his far fist is solved first; the flask hangs mouth-down from it by the neck; the pour runs from the measured mouth to
// the foe's measured crown.
// Layers: glow -> empties -> foe -> flask -> him -> fist over the neck -> pour -> splash, runs.
const K = require('../r2kit'), S = require('../surf'), P = require('../r2parts'), A = require('../parts_al'), U = require('../parts_cu'), V = require('../parts_pv'), { hy, f, INK } = K;
const TOX = { body: '#7f9e2a', core: '#eef4c8', shade: '#2e3e10', foam: '#c8dc7a' };
module.exports = () => {
  const C = hy.card('al_pour_it_out', { land: [520, 250] }), r = V.rng11(17), lit = '#d2de88', col = '#0a0c06';
  const o = { at: [800, 398], scale: 0.92, hide: ['flask'], mirror: true }, base = { newRest: true, torso: 2, head: 12, thigh_n: 8, thigh_f: -6 };
  const Bf = U.reachS(C, 'alchemist', base, o, 'f', [566, 116], { ua: [-200, 60, 6], fa: [-150, 60, 6] }), R = A.hero(C, Bf.pose, o), fs = R.fist('f');
  V.halo(C, [470, 260], 360, 0.5, '#a8c840'); P.ground(C, 400, 200); P.ground(C, 800, 200);
  // the empty on the floor
  for (const [x, y, a] of [[236, 590, 74]]) { P.ground(C, x, 60, y + 8, 0.5); A.flask(C, [x, y - 12], 0.9, { tint: '#d8e8c8', cork: false, a }); V.halo(C, [x, y], 40, 0.35, '#a8c840'); C.raw(`<path d="M${x - 34},${y + 6}q30,-7 64,1q-20,9 -44,7Z" fill="${TOX.body}" stroke="${TOX.shade}" stroke-width="1.6" opacity="0.9"/>`); }
  // the foe, buckling under it, hands thrown up either side of its hood
  const F = { spine: [[424, 640], [430, 566], [452, 490], [502, 430], [530, 392]], w: [128, 108, 92, 80, 42], k: 0.74, face: 1, head: -34, L: [560, 120], lit, col0: col, seed: 12, eyes: 'wide', glow: 0.32, far: { el: [620, 492], wr: [640, 408], hand: 'open' }, near: { el: [398, 458], wr: [372, 370], hand: 'open', flip: true } };
  const M = V.cloak(C, F), ys = M.H(-30, -178), crown = [ys[0] + 10, ys[1] + 8];
  // the flask, mouth down, held round the neck; what is left in it lies against the low side, running out
  const k = 1.32, ang = 190, rr = ang * Math.PI / 180, mouth = [fs[0] + Math.sin(rr) * 24 * k - 2, fs[1] - Math.cos(rr) * 24 * k];
  C.raw('<g filter="url(#fig)">'); A.flask(C, mouth, k, { liq: '#6f8c1e', level: mouth[1] - 92 * k, tint: '#e4f0e8', cork: false, a: ang }); C.raw('</g>');
  { const c = [mouth[0] - Math.sin(rr) * 78 * k, mouth[1] + Math.cos(rr) * 78 * k]; U.crack(C, U.jag(C, [c[0] - 32, c[1] + 18], [c[0] + 24, c[1] - 22], 5, 5), { w: 2.8, branch: 2 }); }
  R.put(); K.lit(C, () => require('../rig').rigFig(C, 'alchemist', Bf.pose, { at: o.at, scale: o.scale, rot: C.tilt, mirror: true, hide: o.hide, only: ['hand_f'] }));
  // the pour: narrow at the lip, spreading and twisting as it drops, holes torn in it, breaking into ropes low down
  { const a = mouth, b = crown, h = b[1] - a[1], P2 = (t, w) => [a[0] + (b[0] - a[0]) * Math.pow(t, 1.7) + w, a[1] + h * t], W = t => (6 + 30 * Math.pow(t, 0.8)) * (1 + 0.13 * Math.sin(t * 9)), Lf = [], Rt = []; for (let i = 0; i <= 16; i++) { const t = i / 16, tw = Math.sin(t * 6) * 5; Lf.push(P2(t, -W(t) / 2 + tw)); Rt.unshift(P2(t, W(t) / 2 + tw * 0.4)); } const id = 'pw' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${TOX.shade}"/><stop offset="0.3" stop-color="${TOX.body}"/><stop offset="0.62" stop-color="#b8d050"/><stop offset="1" stop-color="#5c7418"/></linearGradient>`);
    C.raw(`<path d="${K.smooth([...Lf, ...Rt], true, 0.7)}" fill="url(#${id})" stroke="${INK}" stroke-width="2.4"/>`); for (const [o2, t0, t1, w] of [[0.2, 0.05, 0.62, 4], [-0.18, 0.3, 0.9, 2.6], [0.34, 0.5, 0.97, 2.2]]) { const q = []; for (let i = 0; i <= 8; i++) { const t = t0 + (t1 - t0) * i / 8; q.push(P2(t, W(t) * o2 + Math.sin(t * 6) * 3)); } C.raw(`<path d="${K.smooth(q, false, 0.8)}" stroke="${TOX.core}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.85"/>`); }
    // the splash on the crown: a low skirt of thrown liquid, each lobe its own length, drops off them
    for (let i = 0; i < 7; i++) { const an = -Math.PI * (0.02 + 0.96 * (i + r() * 0.6) / 7), L = 20 + r() * 34, w = 4 + r() * 6, e = [b[0] + Math.cos(an) * L * 1.5, b[1] - 4 + Math.sin(an) * L * 0.8], m = [b[0] + Math.cos(an) * L * 0.7, b[1] - 10 + Math.sin(an) * L * 0.75]; C.raw(`<path d="M${b.map(f)}Q${m.map(f)} ${e.map(f)}" stroke="${INK}" stroke-width="${f(w + 3)}" fill="none" stroke-linecap="round"/><path d="M${b.map(f)}Q${m.map(f)} ${e.map(f)}" stroke="${TOX.body}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/><path d="M${b.map(f)}Q${m.map(f)} ${e.map(f)}" stroke="${TOX.core}" stroke-width="${f(w * 0.24)}" fill="none" stroke-linecap="round" opacity="0.8" transform="translate(-1,-2)"/>`); if (i % 2) A.bead(C, [e[0] + Math.cos(an) * 16, e[1] + Math.sin(an) * 14 + 4], 3 + r() * 4, [Math.cos(an), Math.sin(an)], TOX); } }
  // over the hood and down the cloak: a cap of it following the crown, then runs, each its own length and weight
  { const cap = [M.H(-62, -60), M.H(-74, -110), M.H(-66, -152), M.H(-46, -180), M.H(-20, -172), M.H(12, -154), M.H(42, -132), M.H(38, -118), M.H(20, -124), M.H(8, -120), M.H(0, -92), M.H(-10, -90), M.H(-16, -122), M.H(-30, -118), M.H(-38, -60), M.H(-50, -58), M.H(-54, -96)]; C.raw(`<path d="${K.smooth(cap, true, 0.75)}" fill="${TOX.body}" stroke="${TOX.shade}" stroke-width="2.6"/><path d="${K.smooth([M.H(-64, -122), M.H(-52, -160), M.H(-26, -166), M.H(8, -148)], false, 0.8)}" stroke="${TOX.core}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
  for (const [i, u, L, w] of [[24, 0.5, 150, 6], [21, -0.45, 176, 7], [19, 0.1, 118, 5], [15, 0.62, 90, 4.4], [13, -0.2, 128, 5]]) A.run(C, M.at(i, u), L, w, TOX);
  if (process.env.AL_DBG) console.error(fs, mouth, crown, Bf.d);
  return C.svg();
};
