'use strict';
// The Warm Place (White Silence): "A circle of bare ground in the snow, the size of a sleeping body. It is warm to the
// hand. Nothing warm has ever lived here." Night on the open snow: a black sky, the snowfield running flat and unmarked
// to the horizon, wind-carved and pale. Close in front of us one bare patch, the length of a body, the shape of one
// curled on its side pressed into the dark earth; the snow round it melted back to a wet glazed rim, a faint warm light
// in the ground and vapour standing off it in the still air.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('silence_warm_place', { room: 'silence_tundra', crop: { cx: 0.3, zoom: 1.2, cy: 0.5, dim: 0.6 }, light: '#dce4ec' });
  // the black sky down to a low horizon, a few cold stars
  C.raw(`<rect x="0" y="0" width="1200" height="480" fill="#06080c" opacity="0.94"/><path d="M-10,474Q200,452 420,468T820,458T1210,466L1210,480L-10,480Z" fill="#3a4450"/>`);
  for (let i = 0; i < 60; i++) C.raw(`<circle cx="${f(C.r() * 1200)}" cy="${f(C.r() * 420)}" r="${f(0.8 + C.r() * 1.8)}" fill="#dce4ec" opacity="${(0.3 + C.r() * 0.6).toFixed(2)}"/>`);
  // the snowfield: pale, darkening toward the horizon, carved by the wind into long ridges
  const g = 'sn' + C.id_(); C.def(`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6470"/><stop offset="0.35" stop-color="#a8b4c0"/><stop offset="1" stop-color="#d8e0e8"/></linearGradient>`);
  C.raw(`<path d="M-10,474Q200,462 420,476T820,466T1210,472L1210,1090L-10,1090Z" fill="url(#${g})" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 26; i++) { const y = 480 + Math.pow(C.r(), 1.6) * 600, x = C.r() * 1300 - 100, w = 40 + (y - 470) * 0.5;
    C.raw(`<path d="M${f(x)},${f(y)}q${f(w * 0.5)},${f(-6 - (y - 470) * 0.02)} ${f(w)},${f(-2)}" stroke="#ffffff" stroke-width="${f(1.5 + (y - 470) * 0.006)}" fill="none" opacity="0.7"/><path d="M${f(x + 6)},${f(y + 4)}q${f(w * 0.5)},${f(-4)} ${f(w)},0" stroke="#6a7888" stroke-width="${f(1.5 + (y - 470) * 0.006)}" fill="none" opacity="0.5"/>`); }
  // the patch: melted back to a wet rim, glazed and dark at its edge
  const O = [600, 800];
  const rim = [[O[0] - 400, O[1] + 10], [O[0] - 330, O[1] - 90], [O[0] - 80, O[1] - 122], [O[0] + 220, O[1] - 110], [O[0] + 390, O[1] - 40], [O[0] + 380, O[1] + 60], [O[0] + 160, O[1] + 128], [O[0] - 160, O[1] + 124], [O[0] - 360, O[1] + 80]];
  const bl = 'bl' + C.id_(); C.def(`<filter id="${bl}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>`);
  C.raw(`<path d="${smooth(rim, true, 0.7)}" fill="#6a7682" opacity="0.8" filter="url(#${bl})"/>`);
  // the bare earth, the shape of someone lying curled on their side: head at the left, the back along the top, the
  // knees drawn up underneath
  const earth = [[O[0] - 320, O[1]], [O[0] - 260, O[1] - 70], [O[0] - 80, O[1] - 98], [O[0] + 140, O[1] - 94], [O[0] + 300, O[1] - 50], [O[0] + 330, O[1] + 14], [O[0] + 220, O[1] + 80], [O[0], O[1] + 100], [O[0] - 220, O[1] + 80]];
  C.cel(smooth(earth, true, 0.7), '#2a1e16', { w: 3, shadow: F.crescent(earth, 30, [0, 1]), hatch: 0.35 });
  for (let i = 0; i < 70; i++) { const x = O[0] - 300 + C.r() * 600, y = O[1] - 70 + C.r() * 140; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(3 + C.r() * 8)}" ry="${f(2 + C.r() * 4)}" fill="${C.r() < 0.5 ? '#120c08' : '#4a3626'}" opacity="0.85"/>`); }
  // the hollow pressed into it: a shoulder, a hip, the head's round dent
  C.raw(`<ellipse cx="${O[0] - 250}" cy="${O[1] - 10}" rx="56" ry="30" fill="#0e0806" opacity="0.35"/><path d="M${O[0] - 170},${O[1] - 20}C${O[0] - 60},${O[1] - 60} ${O[0] + 120},${O[1] - 60} ${O[0] + 250},${O[1] - 10}C${O[0] + 160},${O[1] + 30} ${O[0]},${O[1] + 20} ${O[0] - 170},${O[1] + 10}Z" fill="#0e0806" opacity="0.3"/>`);
  // the snow's ragged edge lapping over the earth, and stones in it
  { const inner = []; for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2, k = 0.94 + 0.05 * Math.sin(3 * t + 1) + 0.03 * Math.sin(7 * t) + (C.r() - 0.5) * 0.03; inner.push([O[0] + Math.cos(t) * 318 * k, O[1] - 4 + Math.sin(t) * 96 * k]); }
    const ring = `M${O[0] - 380},${O[1]}a380,130 0 1,0 760,0a380,130 0 1,0 -760,0Z` + smooth(inner, true, 0.8);
    C.raw(`<path d="${ring}" fill="#9aa6b2" fill-rule="evenodd" opacity="0.9"/>`);
    C.raw(`<path d="${smooth(inner, true, 0.8)}" fill="none" stroke="#1a1410" stroke-width="4"/><path d="${smooth(inner, true, 0.8)}" fill="none" stroke="#e8f0f4" stroke-width="3" opacity="0.8" transform="translate(0 -4)"/>`); }
  for (const [x, y, r] of [[O[0] - 120, O[1] + 30, 14], [O[0] + 90, O[1] - 40, 10], [O[0] + 200, O[1] + 20, 12]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#4a4440" stroke="${INK}" stroke-width="3"/>`);
  // our own tracks: boot prints coming in from the bottom edge and stopping short; none on the far side
  for (let i = 0; i < 5; i++) { const x = 240 + i * 36 + (i % 2) * 40, y = 1080 - i * 34, s2 = 1 - i * 0.08; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(26 * s2)}" ry="${f(12 * s2)}" fill="#7a8894" opacity="0.8" transform="rotate(-24 ${f(x)} ${f(y)})"/><ellipse cx="${f(x - 2)}" cy="${f(y - 2)}" rx="${f(18 * s2)}" ry="${f(7 * s2)}" fill="#5a6672" opacity="0.8" transform="rotate(-24 ${f(x)} ${f(y)})"/>`); }
  // warmth: a dull glow in the ground, lighting the vapour from beneath
  C.lightPool(O[0], O[1] - 10, 380, '#d88a50', 0.45); C.lightPool(O[0], O[1] - 200, 300, '#d88a50', 0.2); C.glow(O[0] - 40, O[1] - 20, 220, '#c87040', 0.35);
  T.puffs(C, O[0] - 220, O[1] - 30, 300, 90, { op: 0.34, n: 10, drift: 10, col: '#f0e8e0' });
  T.puffs(C, O[0] + 40, O[1] - 40, 360, 110, { op: 0.38, n: 12, drift: -10, col: '#f0e8e0' });
  T.puffs(C, O[0] + 240, O[1] - 30, 280, 80, { op: 0.32, n: 9, drift: 20, col: '#f0e8e0' });
  C.safe('patch', O[0], O[1]);
  return C.svg();
};
