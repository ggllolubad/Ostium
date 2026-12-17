'use strict';
// Calcination (redo). Chain (wide): the alchemist, full figure at left, thrusts a white-hot fireclay crucible on long
// iron tongs held couched at his hip -> it swings up past the foe's chest, the air round it shaking -> every course on
// the foe boils off at once: stains of fire, toxin and water lift off its cloak as coloured fumes -> each fume pales to
// grey as it rises and comes down as a fall of pale ash (Remove every course; deal damage per stack).
// (The Transmuter's own chained crucible was tried: its chain is too short to reach a foe from any free stance; the
// note does not name the path, so the base alchemist.)
// Stance: COUCH (2nd and last; Lance the Boil couches a pole): near fist at the hip on the tongs' handles, far fist
// forward at the hip on the shafts, the tongs running forward and a little up to the crucible.
// 3D: he faces right, near (left) side toward us; the tongs run across the front of his body at hip height to the
// crucible, just in front of the foe's chest (nearer to us than the foe's front edge). The foe faces left.
// Anchors: one floor line; the near fist solved to the hip; the crucible's centre on the foe's measured front edge at
// chest height (a little in front of it); the tongs run from the near fist to the crucible; the far fist solved onto
// that line; each stain sits on the foe's outline (onFoe); each fume rises from its stain; the ash falls from the
// fumes' pale tops.
// Layers: backdrop -> floor (faded) -> the foe -> stains (clipped) -> fumes and ash -> the foe's eyes -> the heat glow
// -> the alchemist -> the tongs, the crucible, the near jaw over it -> his fists again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const KK = require('../../card_kit');
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('al_calcination', { land: [640, 300] });
  P.inkDefs(C);
  const FL = 566, dbg = process.env.AL_DBG || '/dev/null';
  S.floorFade(C, FL - 20, { col: '#3a2a1e', op: 0.75, band: 100 });
  const o = { at: [240, 384], scale: 0.8, hide: ['flask'] }, base = { newRest: true, torso: 4, head: -4 };
  const R00 = A.hero(C, base, o), sole = Math.max(R00.bbox('shin_n')[3], R00.bbox('shin_f')[3]); o.at = [240, 384 + FL - sole];
  const R0 = A.hero(C, base, o), pel = R0.J('pelvis');
  const bn = A.reach(C, base, 'n', [pel[0] + 10, pel[1] - 36], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const nf0 = A.hero(C, bn.pose, o).fist('n');
  P.ground(C, 810, 190, FL + 20, 0.55);
  C.raw(`<ellipse cx="800" cy="320" rx="230" ry="260" fill="${C.rad('rgba(255,200,130,0.24)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  const F = hy.foe(C, 'recoil', { at: [820, FL + 20], h: 440 });
  const fr = A.frontAt(F, nf0[1] - 80), cc = [fr.p[0] - 54, fr.p[1]];
  // the stains of its courses on the cloak: ragged, each its own shape, curling up off the cloth at the top
  const stains = [['#e07a1e', '#ffd27a', A.frontAt(F, F.head[1] + 120).p, 34, 26], ['#7a9a2a', '#d8ec70', A.frontAt(F, F.head[1] + 240, true).p, -46, 24], ['#3a7ab0', '#a8d8f0', A.frontAt(F, F.head[1] + 330).p, 58, 28]];
  A.onFoe(C, F, () => { for (const [c0, c1, p, dx, rr] of stains) { const q = [p[0] + dx, p[1]], bl = KK.blob(C.r, q, rr, 12, 0.5, 0.9), d = smooth(bl, true, 0.6);
    C.raw(`<path d="${d}" fill="${C.rad(c1, c0, 0.45, 0.4, 0.7)}" opacity="0.75"/>`);
    C.raw(`<path d="${smooth(bl.filter(z => z[1] < q[1] - 4), false, 0.6)}" stroke="#fffaf0" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>`); } });
  // fumes: each course boils up in its own colour and pales to grey as it rises; ash comes down from the grey
  const ash = [];
  for (const [c0, c1, p, dx] of stains) { const q = [p[0] + dx, p[1]], up = [[q[0], q[1] - 8], [q[0] + 8, q[1] - 60], [q[0] - 4, q[1] - 110]];
    S.smoke(C, up, 28, { col: c0, shade: '#2a1a10', op: 0.65, lit: c1 });
    S.smoke(C, [up[2], [q[0] + 12, q[1] - 160], [q[0] - 2, q[1] - 200]], 30, { col: '#9a9a9a', shade: '#5a5a5c', op: 0.5 });
    ash.push([q[0], q[1] - 190]); }
  // the ash: pale grey flakes of many sizes drifting down from the fumes' tops, thinning as they fall
  for (const a of ash) for (let i = 0; i < 12; i++) { const t = i / 11, x = a[0] + (C.r() - 0.5) * 80 * (0.4 + t), y = a[1] + 20 + t * 260 + C.r() * 20, r = 1.4 + C.r() * 2.4 * (1 - t * 0.5);
    C.raw(`<path d="M${g(x - r)},${g(y)}L${g(x - r * 0.1)},${g(y - r * 0.7)}L${g(x + r)},${g(y + r * 0.1)}L${g(x + r * 0.1)},${g(y + r * 0.7)}Z" fill="#b4b6ba" stroke="#5c5f64" stroke-width="0.8" opacity="${g(0.85 - t * 0.4)}"/>`); }
  A.foeEyes(C, F);
  // heat round the crucible
  C.raw(`<circle cx="${g(cc[0])}" cy="${g(cc[1])}" r="190" fill="${C.rad('rgba(255,225,160,0.85)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  // the alchemist; the far fist solved onto the line from the near fist to the crucible
  const u = [cc[0] - nf0[0], cc[1] - nf0[1]], ul = Math.hypot(u[0], u[1]), un = [u[0] / ul, u[1] / ul], nn = [-un[1], un[0]];
  const bf = A.reach(C, bn.pose, 'f', [nf0[0] + un[0] * 118, nf0[1] + un[1] * 118], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, bf.pose, o); R.put();
  const nf = R.fist('n');
  // the tongs: two iron arms from the handles past his fists to a rivet, then the jaws bowed round the crucible
  const piv = [cc[0] - un[0] * 100, cc[1] - un[1] * 100];
  const arm = sd => [[nf[0] - un[0] * 30 + nn[0] * sd * 5, nf[1] - un[1] * 30 + nn[1] * sd * 5], [piv[0] + nn[0] * sd * 3, piv[1] + nn[1] * sd * 3], [cc[0] - un[0] * 40 - nn[0] * sd * 26, cc[1] - un[1] * 40 - nn[1] * sd * 26]];
  const IRON = { col: '#4a4a4e', dark: '#141416', lite: '#a8a8b0', spec: '#e8e8f0' };
  A.tube(C, arm(-1), 7, 6, IRON);
  // the crucible: thick fireclay, tapering to a narrow foot, a pouring lip, the wall's thickness at the rim, white-hot
  const k = 1.1, base0 = [cc[0], cc[1] + 56 * k];
  const L = A.lathe(C, base0, [[0, 12 * k], [8 * k, 18 * k], [44 * k, 30 * k], [80 * k, 40 * k], [88 * k, 42 * k]], { col: '#ffd070', dark: '#d85a10', lite: '#ffffff', spec: '#ffffff', e: 0.32, top: 'open', inside: '#fff8d8', w: 3.4, lx: -1, rimLit: '#fffbe8' });
  const tr = L.top;
  // the rim's thickness: a pale band round the mouth, the melt a little below it, white at the heart
  C.raw(`<ellipse cx="${g(tr.c[0])}" cy="${g(tr.c[1])}" rx="${g(tr.rx)}" ry="${g(tr.ry)}" fill="#ffe2a0" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`<ellipse cx="${g(tr.c[0])}" cy="${g(tr.c[1] + 2)}" rx="${g(tr.rx * 0.74)}" ry="${g(tr.ry * 0.66)}" fill="${C.rad('#ffffff', '#ff9a30', 0.45, 0.45, 0.6)}" stroke="#7a2a06" stroke-width="2"/>`);
  // the pouring lip: a short beak in the rim on the side toward the foe
  const lp = [tr.c[0] + tr.rx, tr.c[1]];
  C.raw(`<path d="M${g(lp[0] - 10)},${g(lp[1] - 6)}L${g(lp[0] + 14)},${g(lp[1] - 4)}L${g(lp[0] - 4)},${g(lp[1] + 8)}Z" fill="#ffd27a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
  C.raw(`<path d="${L.d}" fill="none" stroke="#ffb050" stroke-width="14" opacity="0.35" filter="url(#soft)"/>`);
  // heat shimmer: specks of white boiling off the melt
  for (const [dx, dy, r] of [[-12, -18, 2.4], [6, -28, 2], [18, -14, 1.8], [-4, -40, 1.6]]) C.raw(`<circle cx="${g(tr.c[0] + dx)}" cy="${g(tr.c[1] + dy)}" r="${r}" fill="#fff4c0"/>`);
  // the near jaw: its tip bowed in against the crucible's near wall, below the rim (the far jaw holds the far wall)
  const wallY = tr.c[1] + 40 * k, wallX = cc[0] - L.rAt(56 * k) + 2;
  A.tube(C, [...arm(1).slice(0, 2), [wallX - 40, wallY + 6], [wallX + 6, wallY]], 8, 7, { col: '#6a5a50', dark: '#1a1210', lite: '#ffb070', spec: '#fff0d0' });
  C.raw(`<ellipse cx="${g(wallX + 6)}" cy="${g(wallY)}" rx="9" ry="12" fill="#3a2a22" stroke="${INK}" stroke-width="2"/>`);
  C.raw(`<circle cx="${g(piv[0])}" cy="${g(piv[1])}" r="6" fill="#6a6a70" stroke="${INK}" stroke-width="2"/>`);
  R.over(['hand_n', 'hand_f']);
  require('fs').appendFileSync(dbg, `calc bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} cc ${cc.map(Math.round)}\n`);
  return C.svg();
};
