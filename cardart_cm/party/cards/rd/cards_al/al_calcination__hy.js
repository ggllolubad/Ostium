'use strict';
// Calcination. Chain (wide): the alchemist, full figure at left, swings a white-hot crucible on long iron tongs held
// couched at his hip -> it sweeps up past the foe's chest, so hot the air shakes -> every course on the foe boils off
// it at once: the stains of fire, toxin and water on its cloak lift away as coloured fumes -> and each fume turns to
// white ash as it rises and drifts down again (Remove every course; deal damage per stack).
// Stance: COUCH (2nd and last; Lance the Boil couches a pole): near fist at the hip on the tongs' handles, far fist
// forward at the hip on the shafts, the tongs running forward and a little up to the crucible.
// 3D: he faces right, his near (left) side toward us; the tongs are held across the front of his body at hip height
// and run forward to the foe; the crucible is in the jaws, just in front of the foe's chest (nearer to us than the
// foe's front edge). The foe faces left.
// Anchors: the floor line; the near fist solved to the hip; the crucible's centre set on the foe's measured front
// edge at chest height (a little in front of it); the tongs run from the near fist to the crucible; the far fist solved
// onto that line; each stain sits on the foe's outline (onFoe) and its fume rises from the stain's own centre.
// Layers: backdrop -> floor (faded) -> the foe -> the stains on its cloak (clipped) -> the fumes rising, turning to ash
// -> the foe's eyes -> the heat glow and the swing's trail -> the alchemist -> the tongs and crucible -> his fists
// again over the handles -> falling ash.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const g = v => (+v).toFixed(2);
const KK = require('../../card_kit');
module.exports = () => {
  const C = hy.card('al_calcination', { land: [640, 330] });
  P.inkDefs(C);
  const FL = 560;
  S.floorFade(C, FL, { col: '#3a2a1e', op: 0.75, band: 100 });
  // the alchemist's pose first (the crucible's height follows his near fist)
  const o = { at: [240, 384], scale: 0.8, hide: ['flask'] }, base = { newRest: true, torso: 4, head: -4 };
  const R0 = A.hero(C, base, o), pel = R0.J('pelvis');
  const bn = A.reach(C, base, 'n', [pel[0] + 10, pel[1] - 36], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const nf0 = A.hero(C, bn.pose, o).fist('n');
  // the foe
  P.ground(C, 800, 190, FL + 34, 0.55);
  C.raw(`<ellipse cx="800" cy="320" rx="230" ry="260" fill="${C.rad('rgba(255,200,130,0.28)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  const F = hy.foe(C, 'recoil', { at: [810, FL + 34], h: 440 });
  // the crucible: in front of the foe's chest, a little above the line of the near fist (the tongs rise to it)
  const fr = A.frontAt(F, nf0[1] - 70), cc = [fr.p[0] - 44, fr.p[1]];
  // the stains of its courses, lifting off the cloak: fire (orange), toxin (green), water (blue)
  const stains = [['#e07a1e', '#ffd27a', A.frontAt(F, F.head[1] + 170).p, 24], ['#7a9a2a', '#d8ec70', A.frontAt(F, F.head[1] + 280, true).p, -40], ['#3a7ab0', '#a8d8f0', A.frontAt(F, F.head[1] + 340).p, 56]];
  A.onFoe(C, F, () => { for (const [c0, c1, p, dx] of stains) { const q = [p[0] + dx, p[1]];
    const bl = KK.blob(C.r, q, 30, 12, 0.45, 0.9), d = smooth(bl, true, 0.6);
    C.raw(`<path d="${d}" fill="${C.rad(c1, c0, 0.45, 0.4, 0.7)}" opacity="0.8"/><path d="${d}" fill="none" stroke="#f0ece4" stroke-width="2" opacity="0.55"/>`);
    // the stain curling up off the cloth at its upper edge, its own colour going pale where it lifts
    C.raw(`<path d="${smooth(bl.filter(z => z[1] < q[1] - 6), false, 0.6)}" stroke="#fffaf0" stroke-width="3.5" fill="none" opacity="0.6" stroke-linecap="round"/>`); } });
  // each course boiling off as a short coloured fume that turns to white ash as it rises
  for (const [c0, c1, p, dx] of stains) { const q = [p[0] + dx, p[1]], up = [[q[0], q[1] - 10], [q[0] + 10, q[1] - 70], [q[0] - 6, q[1] - 130]];
    S.smoke(C, up, 30, { col: c0, shade: '#2a1a10', op: 0.7, lit: c1 });
    S.smoke(C, [up[2], [q[0] + 14, q[1] - 190], [q[0] + 2, q[1] - 250]], 34, { col: '#d8d4cc', shade: '#6a645a', op: 0.6 }); }
  A.foeEyes(C, F);
  // the heat: a white-hot glow round the crucible, and the arc it was swung through (a smear of heat behind it)
  C.raw(`<circle cx="${g(cc[0])}" cy="${g(cc[1])}" r="170" fill="${C.rad('rgba(255,210,140,0.75)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  // the alchemist, the far fist solved onto the line from the near fist to the crucible
  const u = [cc[0] - nf0[0], cc[1] - nf0[1]], ul = Math.hypot(u[0], u[1]), un = [u[0] / ul, u[1] / ul];
  const bf = A.reach(C, bn.pose, 'f', [nf0[0] + un[0] * 118, nf0[1] + un[1] * 118], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, bf.pose, o); R.put();
  const nf = R.fist('n'), ff = R.fist('f'), nn = [-un[1], un[0]];
  // the tongs: two long iron arms from behind his near fist to the jaws, crossing at a rivet near the front
  const piv = [cc[0] - un[0] * 90, cc[1] - un[1] * 90];
  for (const sd of [-1, 1]) {
    A.tube(C, [[nf[0] - un[0] * 30 + nn[0] * sd * 5, nf[1] - un[1] * 30 + nn[1] * sd * 5], [piv[0] + nn[0] * sd * 3, piv[1] + nn[1] * sd * 3], [cc[0] - un[0] * 34 - nn[0] * sd * 20, cc[1] - un[1] * 34 - nn[1] * sd * 20], [cc[0] - un[0] * 4 - nn[0] * sd * 26, cc[1] - un[1] * 4 - nn[1] * sd * 26]], 7, 6, { col: '#4a4a4e', dark: '#141416', lite: '#a8a8b0', spec: '#e8e8f0' }); }
  C.raw(`<circle cx="${g(piv[0])}" cy="${g(piv[1])}" r="6" fill="#6a6a70" stroke="${INK}" stroke-width="2"/>`);
  // the crucible in the jaws: a squat clay pot, white-hot, its mouth toward us a little, a glowing melt in it
  const L = A.lathe(C, [cc[0], cc[1] + 48], [[0, 12], [8, 19], [40, 33], [70, 45], [80, 47]], { col: '#ffc860', dark: '#c8501a', lite: '#fffbe8', spec: '#ffffff', e: 0.34, top: 'open', inside: '#fff6c8', w: 3, lx: -1, rimLit: '#ffffff' });
  // the glow of the white-hot clay itself, over its edge
  C.raw(`<path d="${L.d}" fill="none" stroke="#ffe8a0" stroke-width="10" opacity="0.35"/>`);
  // the melt in it: white at the heart, a skin of orange round its edge, a few bright specks boiling off
  C.raw(`<ellipse cx="${g(L.top.c[0])}" cy="${g(L.top.c[1])}" rx="${g(L.top.rx * 0.86)}" ry="${g(L.top.ry * 0.76)}" fill="${C.rad('#ffffff', '#ffa040', 0.5, 0.5, 0.6)}"/>`);
  for (const [dx, dy, r] of [[-10, -16, 2.4], [6, -26, 2], [16, -12, 1.8], [-2, -36, 1.6]]) C.raw(`<circle cx="${g(L.top.c[0] + dx)}" cy="${g(L.top.c[1] + dy)}" r="${r}" fill="#fff4c0"/>`);
  // the jaws over it (the iron's tips bitten round its waist)
  // the jaws: the near arm's tip curls round the pot's waist in front of it (the far arm's tip is behind the pot)
  A.tube(C, [[cc[0] - un[0] * 34 - nn[0] * 20, cc[1] - un[1] * 34 - nn[1] * 20], [cc[0] - 40, cc[1] + 10], [cc[0] - 8, cc[1] + 22], [cc[0] + 26, cc[1] + 14]], 8, 7, { col: '#6a5a50', dark: '#1a1210', lite: '#ffb070', spec: '#fff0d0' });
  R.over(['hand_n', 'hand_f']);
  // ash: white flakes drifting down from the fumes
  for (let i = 0; i < 22; i++) { const x = 640 + C.r() * 320, y = 60 + C.r() * 280, r = 1.6 + C.r() * 2.6;
    C.raw(`<path d="M${g(x - r)},${g(y)}L${g(x)},${g(y - r * 0.7)}L${g(x + r)},${g(y + r * 0.2)}L${g(x + r * 0.1)},${g(y + r * 0.8)}Z" fill="#ece8e0" opacity="${g(0.5 + C.r() * 0.4)}"/>`); }
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `calc bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} cc ${cc.map(Math.round)}\n`);
  return C.svg();
};
