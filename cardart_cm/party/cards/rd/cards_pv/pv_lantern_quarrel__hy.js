'use strict';
// Lantern Quarrel. Night, wide. Chain: the Pursuivant small at the far left, just loosed -> his bolt, big mid-frame, a
// pitch-soaked rag bound behind its head and burning, the flames streaming back off it (orange) -> its light a warm pool
// travelling with it: lighting the floor under it and the raised wooden shield of the foe at the right -> its point a
// hand from the shield's lit face, which the fire is already scorching (loses all Block).
// The light is the bolt's (land on it); the room otherwise dark. The shield: a round wooden buckler of planks with an iron
// rim and boss, held up on the foe's forearm (foeArm), its face lit hot on the side toward the bolt.
// Layers: dark -> floor lit under the bolt -> foe -> its arm -> shield -> him (small) -> trail -> bolt -> fire -> glow.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_lantern_quarrel', { land: [620, 280] });
  P.inkDefs(C);
  const dk = 'ld' + C.id_(); C.def(`<radialGradient id="${dk}" gradientUnits="userSpaceOnUse" cx="620" cy="290" r="760"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.35" stop-color="#000" stop-opacity="0.4"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></radialGradient>`);
  S.floorFade(C, 470, { col: '#3a2c20', op: 0.9, band: 100 });
  // the floor lit under the bolt
  
  C.raw(`<rect width="1120" height="612" fill="url(#${dk})"/>`);
  const Fh = 500, Fk = Fh / 600, F = hy.foe(C, 'stand', { at: [960, 612], h: Fh });
  { const DK = require('../../dyn_kit'); if (F.cloak) F.dress(C, { rim: '#e08a3a' }); else C.raw(`<path d="${K.smooth(F.outline, true, 0.75)}" fill="${DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000', 0.4)}" stroke="#e08a3a" stroke-width="4" stroke-opacity="0.5"/>`); AL.foeEyes(C, F); }   // solid; its edge lit by the fire
  // its shield arm and the shield up before it
  const sc = [F.shoulder[0] - 60 * Fk, F.chest[1] - 40 * Fk], Rs = 80 * Fk * 1.3;
  A.foeArm(C, [F.shoulder[0] + 10, F.shoulder[1] + 30 * Fk], [F.shoulder[0] - 20, F.chest[1] + 30], [sc[0] + 20, sc[1] + 10], Fk, { hand: 'fist' });
  { const ell = (k, n = 40) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [sc[0] + Math.cos(t) * Rs * 0.42 * k, sc[1] + Math.sin(t) * Rs * k]; }), Dp = pp => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
    const gid = 'ls' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d89a58"/><stop offset="0.5" stop-color="#8a5a32"/><stop offset="1" stop-color="#3a2414"/></linearGradient>`);
    C.raw(`<path d="${Dp(ell(1).map(p => [p[0] + 9, p[1]]))}" fill="#2a1a0e" stroke="${INK}" stroke-width="3"/><path d="${Dp(ell(1))}" fill="url(#${gid})" stroke="${INK}" stroke-width="3"/>`);
    for (const k of [-0.5, 0, 0.5]) C.raw(`<path d="M${f(sc[0] + k * Rs * 0.42)},${f(sc[1] - Rs * Math.sqrt(1 - k * k) * 0.98)}L${f(sc[0] + k * Rs * 0.42)},${f(sc[1] + Rs * Math.sqrt(1 - k * k) * 0.98)}" stroke="#2a1a0e" stroke-width="2.2" opacity="0.8"/>`);
    C.raw(`<path d="${Dp(ell(1))}" fill="none" stroke="#5a5048" stroke-width="7"/><path d="${Dp(ell(1))}" fill="none" stroke="${INK}" stroke-width="2"/>`);
    A.rivet(C, sc, 13, '#6a6058');
    // scorch spreading on its face where the flame is licking toward it
    C.raw(`<ellipse cx="${f(sc[0] - Rs * 0.22)}" cy="${f(sc[1] - 6)}" rx="${f(Rs * 0.2)}" ry="${f(Rs * 0.45)}" fill="#1a0e06" opacity="0.55" filter="url(#soft)"/>`); }
  // him, small at the far left
  const s = 0.36, o = { at: [110, 420], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const Q = A.aim(C, {}, o, { butt: [hj[0] + 22 * s, hj[1] - 40 * s], deg: Math.round(Math.atan2(sc[1] - hj[1], sc[0] - hj[0]) * 180 / Math.PI), ua: [-180, 180, 4], fa: [-160, 40, 4], bend: [-150, 5], wrist: [-150, 150] });
  Q.R.put();
  const m = Q.B.boltTip, u0 = [sc[0] - Rs * 0.5 - m[0], sc[1] - m[1]], ul = Math.hypot(...u0), u = [u0[0] / ul, u0[1] / ul];
  const tip = [sc[0] - Rs * 0.5 - 50, m[1] + u[1] * (sc[0] - Rs * 0.5 - 50 - m[0]) / u[0]], Lb = 260;
  A.trailBack(C, [tip[0] - u[0] * (Lb + 10), tip[1] - u[1] * (Lb + 10)], u, 240, { n: 3, spread: 8, op: 0.4 });
  // the light it carries, and its pool on the floor below
  C.raw(`<ellipse cx="${f(tip[0] - 120)}" cy="566" rx="260" ry="34" fill="#e08a3a" opacity="0.3" filter="url(#soft)"/>`);
  const rag = [tip[0] - u[0] * 70, tip[1] - u[1] * 70];
  C.glow(rag[0], rag[1], 260, '#ffa040', 0.6);
  // flames streaming back off the rag (it flies right; the flames trail left)
  A.bolt(C, tip, u, Lb, { w: 14, halo: 3, vane: '#e2d4ae' });
  { const tow = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; tow.push([rag[0] + Math.cos(a) * 22 * (0.8 + 0.3 * Math.sin(i * 2.3)), rag[1] + Math.sin(a) * 16]); } C.cel(K.smooth(tow, true, 0.6), '#2a1a10', { w: 2.4, hatch: 0.2, tone: 0.15 }); for (const dx of [-10, 6]) C.raw(`<path d="M${f(rag[0] + dx)},${f(rag[1] - 15)}L${f(rag[0] + dx + 3)},${f(rag[1] + 15)}" stroke="#8a8e92" stroke-width="2"/>`); }
  C.raw(`<g transform="translate(${f(rag[0])},${f(rag[1])}) rotate(${f(Math.atan2(u[1], u[0]) * 180 / Math.PI - 90)})">`);
  AL.fireO(C, [0, 6], 70, 210, { n: 4, smoke: 0.35, drift: 0, embers: 8, bare: true });
  C.raw('</g>');
  A.log('pv_lantern_quarrel', `d ${Q.d.toFixed(1)} tip ${tip.map(Math.round)} sc ${sc.map(Math.round)}`);
  return C.svg();
};
