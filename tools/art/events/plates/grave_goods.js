'use strict';
// Grave Goods (Hollow Barrow): "A side tomb, unopened. The seal is old and the cold has kept everything." A low tomb
// cut into the barrow wall, seen a little from the side: a heavy slab across its mouth, its joints stopped with lead
// and sealed with a stamped disc on a cord; frost furred along every edge and the seal. One corner of the slab has
// cracked away, and through the gap, in our light, the edge of what was laid in with the dead: a silver cup, a sword's
// hilt, coins, all bright, unspoiled.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('grave_goods', { room: 'barrow_tomb', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.45 }, light: '#c8d4d0' });
  // the barrow wall: big dressed stones in the mound's earth, running away to the left
  C.raw(`<path d="M-10,-10L1210,-10L1210,900L-10,900Z" fill="#26241e"/>`);
  for (const [x, y, w, h] of [[-20, 40, 300, 200], [300, 20, 340, 170], [660, 30, 300, 190], [980, 10, 260, 220], [-20, 260, 220, 250], [1000, 250, 230, 280], [-20, 530, 260, 220], [980, 550, 240, 200]]) {
    const st = [[x, y + 10], [x + w * 0.1, y], [x + w * 0.9, y + 6], [x + w, y + h * 0.4], [x + w - 10, y + h], [x + 6, y + h - 6]];
    C.cel(smooth(st, true, 0.3), '#3e3a32', { w: 5, shadow: F.crescent(st, h * 0.3, undefined, 0.3), hatch: 0.25 }); }
  C.floor(880, '#14120e');
  // the tomb's mouth: a lintel and two jambs of great stones, the slab set into it, seen a little from the left
  const D = [[260, 250], [960, 230], [960, 900], [260, 900]];
  C.cel(poly([[230, 200], [990, 180], [996, 260], [226, 280]]), '#5a5850', { w: 7, shadow: F.crescent([[230, 200], [990, 180], [996, 260], [226, 280]], 20, undefined, 0.2), rim: [-3, -4] });
  for (const [x0, x1] of [[226, 300], [920, 996]]) C.cel(poly([[x0, 270], [x1, 262], [x1, 900], [x0, 900]]), '#4e4c44', { w: 6, hatch: 0.25 });
  const slab = [[300, 276], [920, 262], [920, 900], [300, 900]];
  C.cel(poly(slab), '#5e5c54', { w: 6, shadow: F.crescent(slab, 120, undefined, 0.1), hatch: 0.2 });
  for (let i = 0; i < 10; i++) C.raw(`<ellipse cx="${f(330 + C.r() * 560)}" cy="${f(320 + C.r() * 540)}" rx="${f(20 + C.r() * 40)}" ry="${f(8 + C.r() * 16)}" fill="#3a4030" opacity="0.35"/>`);
  // the joints stopped with lead, grey seams round the slab
  C.raw(`<path d="M300,276L920,262L920,900M300,276L300,900" stroke="#7a7c80" stroke-width="12" fill="none"/><path d="M300,276L920,262L920,900M300,276L300,900" stroke="${INK}" stroke-width="3" fill="none"/>`);
  // the corner cracked away at the lower right, and in the dark behind it, in our light, the goods
  const gap = [[620, 900], [920, 900], [920, 540], [870, 580], [840, 660], [760, 700], [700, 780], [660, 840]];
  C.raw(`<path d="${poly(gap)}" fill="#060504" stroke="${INK}" stroke-width="6"/>`);
  C.lightPool(800, 800, 240, '#e8e8e0', 0.45);
  C.raw(`<g clip-path="url(#gp${C.seed})">`); C.def(`<clipPath id="gp${C.seed}"><path d="${poly(gap)}"/></clipPath>`);
  // a silver goblet standing, a sword hilt with its pommel, a spill of coins
  const gob = [[730, 740], [800, 740], [796, 790], [774, 812], [770, 850], [800, 870], [730, 870], [756, 850], [752, 812], [734, 790]];
  C.cel(smooth(gob, true, 0.3), '#c8ccd0', { w: 4.5, shadow: F.crescent(gob, 14, undefined, 0.3), rim: [-3, -3], rimCol: '#ffffff' });
  C.raw(`<ellipse cx="765" cy="740" rx="35" ry="9" fill="#5a5e62" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`<path d="M870,640L880,780" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M870,640L880,780" stroke="#7a5a3a" stroke-width="10"/><path d="M830,790L930,782" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M830,790L930,782" stroke="#b8b8b0" stroke-width="7" stroke-linecap="round"/><circle cx="868" cy="630" r="15" fill="#b8b8b0" stroke="${INK}" stroke-width="4"/>`);
  T.coins(C, [[680, 892], [710, 884], [900, 880], [860, 892], [820, 896], [760, 892]], 0, 6, { size: 14, col: '#b8a060', hi: '#f0e0a0' });
  C.raw('</g>');
  C.glow(830, 830, 90, '#ffffff', 0.4);
  // the seal over the middle joint: a stamped disc of lead hung on a cord across the slab
  const S = [610, 520];
  C.raw(`<path d="M330,430Q${S[0]},${S[1] + 40} 900,420" stroke="${INK}" stroke-width="10" fill="none"/><path d="M330,430Q${S[0]},${S[1] + 40} 900,420" stroke="#8a7a5a" stroke-width="5" fill="none"/>`);
  const seal = [[S[0] - 54, S[1] - 6], [S[0] - 30, S[1] - 48], [S[0] + 30, S[1] - 50], [S[0] + 56, S[1] - 4], [S[0] + 36, S[1] + 44], [S[0] - 34, S[1] + 44]];
  C.cel(smooth(seal, true, 0.7), '#6a6c70', { w: 6, shadow: F.crescent(seal, 20), rim: [-3, -3] });
  C.raw(`<path d="M${S[0] - 20},${S[1] - 20}l40,0l0,40l-40,0Z M${S[0]},${S[1] - 20}l0,40" stroke="#34363a" stroke-width="4" fill="none"/>`);
  // frost furred along every edge and thick on the seal: a soft white rime, crystals standing out of it
  const bl = 'fb' + C.id_(); C.def(`<filter id="${bl}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/></filter>`);
  C.raw(`<path d="M300,900L300,276L920,262L920,540" stroke="#e8f2f6" stroke-width="44" fill="none" opacity="0.32" filter="url(#${bl})"/><path d="${smooth(seal, true, 0.7)}" stroke="#e8f2f6" stroke-width="20" fill="none" opacity="0.5" filter="url(#${bl})"/>`);
  let cr = ''; for (let i = 0; i < 60; i++) { const t = C.r(), p = t < 0.45 ? [300 + 620 * (t / 0.45), 276 - 14 * (t / 0.45)] : t < 0.75 ? [300, 276 + 620 * ((t - 0.45) / 0.3)] : [920, 262 + 280 * ((t - 0.75) / 0.25)]; cr += `M${f(p[0] + (C.r() - 0.5) * 16)},${f(p[1] + (C.r() - 0.5) * 16)}l${f((C.r() - 0.5) * 10)},${f(-4 - C.r() * 8)}`; }
  C.raw(`<path d="${cr}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.55"/>`);
  C.haze(610, 300, 760, 120, '#e8f2f6', 0.2);
  C.safe('goods', 840, 840);
  return C.svg();
};
