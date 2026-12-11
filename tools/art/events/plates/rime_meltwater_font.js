'use strict';
// The Meltwater Font (Sundered Rime): a basin worn into the glacier, rimmed with fitted stones. Meltwater runs into it
// scalding at the left lip and steams; the right side is frozen over, icicles hanging from its lip, and coins lie at
// the bottom under the thin ice.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('rime_meltwater_font', { room: 'rime_crevasse', crop: { cx: 0.5, zoom: 1.3, cy: 0.45, dim: 0.75 }, light: '#e8f2f8' });
  const c = [600, 640], rx = 380, ry = 132;
  // the glacier floor round the basin
  C.raw(`<path d="M-10,520Q600,470 1210,520L1210,1090L-10,1090Z" fill="#a8c4d4" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 10; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(560 + C.r() * 500)}l${f(40 + C.r() * 120)},${f((C.r() - 0.5) * 20)}" stroke="#6a8ca0" stroke-width="2.5" opacity="0.6"/>`);
  // the meltwater: a channel cut in the ice floor running in from the left, scalding, steaming all along, pouring over
  // the left lip
  C.raw(`<path d="M-10,560Q120,590 230,650L250,690Q120,640 -10,620Z" fill="#1a3444" stroke="${INK}" stroke-width="5"/><path d="M-10,580Q120,610 236,664" stroke="#e8f4fa" stroke-width="6" fill="none" opacity="0.8"/><path d="M-10,596Q120,624 240,676" stroke="#6a9ab4" stroke-width="3" fill="none"/>`);
  for (let i = 0; i < 4; i++) T.puffs(C, 20 + i * 60, 590 + i * 16, 220, 50, { op: 0.32, n: 7, drift: 20, col: '#f0f4f6' });
  // the stone rim: fitted blocks round an ellipse, the back half first
  const blocks = (a0, a1, n) => { for (let i = 0; i < n; i++) { const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n, P = (t, k) => [c[0] + Math.cos(t) * rx * k, c[1] + Math.sin(t) * ry * k];
    const q = [P(t0, 1.12), P(t1, 1.12), P(t1, 0.94), P(t0, 0.94)], front = Math.sin((t0 + t1) / 2) > 0;
    C.cel(poly(q), front ? '#5e6266' : '#6e7276', { w: 4.5, shadow: front ? poly([q[2], q[3], [q[3][0], q[3][1] + 40], [q[2][0], q[2][1] + 40]]) : undefined, rim: [-2, -3] });
    if (front) C.cel(poly([q[3], q[2], [q[2][0], q[2][1] + 34], [q[3][0], q[3][1] + 34]]), '#44484c', { w: 4 }); } };
  blocks(Math.PI, Math.PI * 2, 9);
  // the water: steaming and dark on the left, frozen over on the right with coins under the skin
  const wcid = 'w' + C.id_(); C.def(`<clipPath id="${wcid}"><ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx * 0.94}" ry="${ry * 0.94}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${wcid})"><rect x="0" y="0" width="1200" height="1080" fill="#1e3a4a"/>`);
  T.coins(C, [[640, 660], [710, 690], [780, 650], [850, 680], [700, 625], [900, 645], [760, 705], [620, 700], [820, 715], [940, 690]], 0, 10, { size: 24, col: '#a8a49a', hi: '#f0ece0' }); C.glow(780, 670, 160, '#ffffff', 0.35);
  C.raw(`<path d="M560,480C600,600 520,700 580,800L1100,800L1100,480Z" fill="#c8e0ec" opacity="0.6"/><path d="M560,480C600,600 520,700 580,800" stroke="#f0f8fc" stroke-width="5" fill="none"/>`);
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${f(620 + C.r() * 340)},${f(560 + C.r() * 140)}l${f(30 + C.r() * 60)},${f((C.r() - 0.5) * 40)}" stroke="#f4fafc" stroke-width="2" opacity="0.8"/>`);
  for (let i = 0; i < 14; i++) { const x = 260 + C.r() * 280, y = 580 + C.r() * 110, w = 12 + C.r() * 18; C.raw(`<path d="M${f(x - w)},${f(y)}q${f(w)},${f(-w * 0.5)} ${f(w * 2)},0" stroke="#c8e0ec" stroke-width="2.5" fill="none" opacity="0.7"/>`); }
  C.raw('</g>');
  blocks(0, Math.PI, 11);
  // icicles hanging from the right half of the front lip in clumps, long and short together
  for (let i = 0; i < 9; i++) { const t = 0.05 + Math.pow(i / 9, 0.8) * 0.48 + (C.r() - 0.5) * 0.03, x = c[0] + Math.cos(t * Math.PI) * rx * 1.06, y = c[1] + Math.sin(t * Math.PI) * ry * 1.06 + 34, l = [150, 60, 90, 30, 130, 50, 70, 110, 40][i], w = 8 + C.r() * 8;
    C.raw(`<path d="M${f(x - w)},${f(y)}Q${f(x - w * 0.3)},${f(y + l * 0.5)} ${f(x + (C.r() - 0.5) * 6)},${f(y + l)}Q${f(x + w * 0.3)},${f(y + l * 0.5)} ${f(x + w)},${f(y)}Z" fill="#d8ecf4" stroke="${INK}" stroke-width="3"/><path d="M${f(x - w * 0.4)},${f(y + 4)}L${f(x - w * 0.1)},${f(y + l * 0.6)}" stroke="#ffffff" stroke-width="2" opacity="0.8"/>`); }
  // the near floor: ridged, cracked, a blue shadow pooling toward us
  const ng = 'nf' + C.id_(); C.def(`<linearGradient id="${ng}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4a5e" stop-opacity="0"/><stop offset="1" stop-color="#2a4a5e" stop-opacity="0.55"/></linearGradient>`);
  C.raw(`<rect x="0" y="820" width="1200" height="260" fill="url(#${ng})"/>`);
  for (let i = 0; i < 6; i++) { let x = 60 + C.r() * 1080, y = 860 + C.r() * 160, d = `M${f(x)},${f(y)}`; for (let j = 0; j < 4; j++) { x += 30 + C.r() * 60; y += (C.r() - 0.5) * 40; d += `L${f(x)},${f(y)}`; } C.raw(`<path d="${d}" stroke="#1e3646" stroke-width="3" fill="none"/>`); }
  for (const [x, y, r] of [[120, 960, 40], [1060, 900, 52], [980, 1020, 30]]) { const pts = [[x - r, y], [x - r * 0.4, y - r * 0.9], [x + r * 0.6, y - r * 0.7], [x + r, y + r * 0.1], [x + r * 0.2, y + r * 0.5]]; C.cel(poly(pts), '#c8dce8', { w: 4, shadow: F.crescent(pts, r * 0.4), hatch: 0.1 }); }
  // steam off the hot side
  C.haze(330, 520, 420, 240, '#eef4f6', 0.55); C.haze(300, 380, 260, 260, '#eef4f6', 0.35);
  T.puffs(C, 330, 620, 420, 120, { op: 0.55, n: 12, drift: -40, col: '#f0f4f6' }); T.puffs(C, 440, 640, 360, 90, { op: 0.45, n: 10, drift: 30, col: '#f0f4f6' });
  C.safe('coins', 760, 660);
  return C.svg();
};
