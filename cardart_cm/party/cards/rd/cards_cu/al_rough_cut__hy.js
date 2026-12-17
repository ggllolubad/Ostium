'use strict';
// Rough Cut (Alchemist; adds a Bad Batch). Chain: he has hurled a retort still on the boil -> it has burst on the foe's
// hood: green froth and orange flame break over it, glass flying -> the froth throws drops back across the gap ->
// they spatter his raised glove: he has flung his forearm up over his brow and leans away (the rough work costs him).
// Anchor: the foe's hood (the burst sits on it); the drops fly from the burst to his near glove (solved to the brow).
// Layers: glow -> foe -> burst froth -> flame -> glass -> him -> drops on the glove and the hiss off it.
const K = require('../r2kit'), S = require('../surf'), P = require('../r2parts'), A = require('../parts_al'), U = require('../parts_cu'), { hy, f } = K;
const TOX = { body: '#7f9e2a', core: '#eef4c8', shade: '#2e3e10', foam: '#c8dc7a' };
module.exports = () => {
  const C = hy.card('al_rough_cut', { land: [800, 250] });
  const o = { at: [300, 396], scale: 0.9, hide: ['flask'] };
  const base = { torso: -16, head: -12, upperarm_f: 125, forearm_f: 50, thigh_n: -14, thigh_f: 12 };
  const probe = hy.heroProbe(C, 'alchemist', base, o), hb = probe.bbox('head');
  const brow = [hb[2] + 50, hb[1] + (hb[3] - hb[1]) * 0.3];
  const B = U.reachS(C, 'alchemist', base, o, 'n', brow, { ua: [-200, -60, 4], fa: [-150, 0, 4] });
  const R = A.hero(C, B.pose, o), glove = R.fist('n');
  // the foe, knocked back by the burst on its hood
  const F = hy.foe(C, 'recoil', { at: [820, 612], h: 450 });
  const hit = [F.head[0] - 14, F.head[1] - 92];
  C.glow(hit[0], hit[1], 200, '#c8dc6a', 0.3);
  P.ground(C, 300, 260); P.ground(C, 850, 200);
  // froth and flame breaking over the hood
  A.fireO(C, [hit[0] + 56, hit[1] + 46], 84, 120, { n: 3 });
  A.burst(C, hit, 84, { dir: -Math.PI / 2 - 0.6, spread: 3.0, n: 7, drops: 4, sag: 0.7, heart: 0.22, col: TOX, shift: 3 });
  A.run(C, [hit[0] - 40, hit[1] + 40], 80, 8, TOX); A.run(C, [hit[0] + 30, hit[1] + 50], 100, 7, TOX);
  // glass of the retort flying off
  for (const [dx, dy, a, s] of [[-120, -60, 20, 1], [-90, 40, -30, 0.8], [90, -110, 50, 0.9], [-170, -10, 70, 0.7]]) { const p = [hit[0] + dx, hit[1] + dy];
    C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(16 * s)},${f(-6 * s)}l${f(-4 * s)},${f(18 * s)}z" fill="#dfeee6" fill-opacity="0.7" stroke="#1a140e" stroke-width="2" transform="rotate(${a} ${f(p[0])} ${f(p[1])})"/>`); }
  R.put();
  // the drops thrown back across the gap, the last of them spattering the raised glove
  const D = [glove[0] - hit[0], glove[1] - hit[1]];
  const ua = Math.atan2(D[1], D[0]);
  for (const [t, off, r] of [[0.18, -26, 10], [0.34, 22, 8], [0.5, -8, 9], [0.66, 28, 7], [0.8, -14, 8]]) { const p = [hit[0] + D[0] * t, hit[1] + D[1] * t + off - 34 * Math.sin(t * Math.PI)], L = r * 4.2;
    // a bead with its tail trailing back toward the burst it came from
    C.raw(`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(ua * 180 / Math.PI)})"><path d="M${f(-L)},0C${f(-L * 0.5)},${f(-r * 0.3)} ${f(-r)},${f(-r)} 0,${f(-r)}A${r},${r} 0 0 1 0,${r}C${f(-r)},${f(r)} ${f(-L * 0.5)},${f(r * 0.3)} ${f(-L)},0z" fill="${TOX.body}" stroke="${TOX.shade}" stroke-width="2"/><circle cx="${f(r * 0.2)}" cy="${f(-r * 0.35)}" r="${f(r * 0.3)}" fill="#fff" opacity="0.8"/></g>`); }
  for (const [dx, dy, r] of [[-6, -14, 7], [12, 2, 5], [-16, 10, 4], [4, 16, 5]]) C.raw(`<circle cx="${f(glove[0] + dx)}" cy="${f(glove[1] + dy)}" r="${r}" fill="${TOX.body}" stroke="${TOX.shade}" stroke-width="1.6"/>`);
  S.smoke(C, [[glove[0] + 4, glove[1] - 18], [glove[0] + 16, glove[1] - 44], [glove[0] + 4, glove[1] - 74]], 14, { col: '#a8b860', shade: '#3c4a1a', op: 0.5 });
  console.error('  rough cut: glove', glove.map(Math.round), 'brow', brow.map(Math.round), 'err', B.d.toFixed(1), JSON.stringify(B.pose), 'hit', hit.map(Math.round), 'head bbox', hb.map(Math.round));
  return C.svg();
};
