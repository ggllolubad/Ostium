'use strict';
// The Shift Bell (Storm Foundry): "A bell hangs over the line, its rope worn to threads. Nobody has rung the end of
// the shift in a hundred years. The smiths keep glancing at it." A big bronze bell on an iron bracket high at the left,
// its rope hanging down past us, frayed to a few threads at our eye level. Beyond, the line: smiths at their anvils
// against the forge glow, hammers up; the nearest has stopped and stands with his face lifted toward the bell.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('foundry_shift_bell', { room: 'foundry_floor', crop: { cx: 0.55, zoom: 1.2, cy: 0.42, dim: 0.42 }, light: '#ffa04a' });
  // the forge glow behind the line
  C.lightPool(900, 700, 600, '#ff8a30', 0.45); C.glow(950, 760, 300, '#ffb060', 0.5);
  C.raw(`<path d="M-10,900L1210,880L1210,1090L-10,1090Z" fill="#141010"/>`);
  // the smiths at the line, small against the glow: two at work, the nearest stopped, looking up at the bell
  const anvil = (x, y, s) => { C.cel(poly([[x - 70 * s, y - 70 * s], [x + 60 * s, y - 70 * s], [x + 110 * s, y - 60 * s], [x + 50 * s, y - 40 * s], [x + 30 * s, y - 40 * s], [x + 40 * s, y], [x - 40 * s, y], [x - 30 * s, y - 40 * s], [x - 70 * s, y - 50 * s]]), '#2a2624', { w: 5, rim: [-3, -3], rimCol: '#ffb060' }); };
  const smith = (x, y, h, { face = 1, up = true, mod = {} } = {}) => {
    const J = F.pose('stand', [x, y], h, { face, mod: Object.assign(up ? { el1: [40 * face, -h * 0.2], ha1: [30 * face, -h * 0.42], el0: [30 * face, -h * 0.05], ha0: [70 * face, -h * 0.08] } : {}, mod) });
    F.fig(C, J, { top: '#3a2a20', legs: '#241c16', robe: { hem: 0.6, col: '#5a3a22' }, hood: { col: '#2a201a' }, bareArms: true, skin: '#a8785a', hands: ['grip', 'grip'], rimCol: '#ffb060', light: [1, -0.6] });
    const hd = J.ha[1], d = up ? [0.3 * face, -1] : [0.2 * face, 1], l = Math.hypot(d[0], d[1]), u = [d[0] / l, d[1] / l], e = [hd[0] + u[0] * h * 0.22, hd[1] + u[1] * h * 0.22];
    C.raw(`<path d="M${f(hd[0])},${f(hd[1])}L${f(e[0])},${f(e[1])}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${f(hd[0])},${f(hd[1])}L${f(e[0])},${f(e[1])}" stroke="#6a4a2a" stroke-width="6"/>`);
    C.cel(poly([[e[0] - 24, e[1] - 14], [e[0] + 24, e[1] - 14], [e[0] + 24, e[1] + 14], [e[0] - 24, e[1] + 14]]), '#3a3634', { w: 4 });
    return J; };
  anvil(1060, 930, 0.8); smith(960, 930, 360);
  anvil(860, 950, 0.9); smith(750, 950, 400);
  anvil(360, 1020, 0.95);
  const S = smith(455, 1020, 430, { face: -1, up: false, mod: { head: [22, -6], neck: [6, 0], el1: [10, 20], ha1: [30, 40] } });
  C.haze(900, 880, 800, 120, '#3a2418', 0.4);
  // the iron bracket out of the wall at the upper left, the bell hung from it on a yoke with a rope wheel
  C.raw(`<path d="M-10,140L420,140" stroke="${INK}" stroke-width="40"/><path d="M-10,140L420,140" stroke="#2a2624" stroke-width="28"/><path d="M-10,330L200,150" stroke="${INK}" stroke-width="28"/><path d="M-10,330L200,150" stroke="#2a2624" stroke-width="16"/>`);
  const B = [330, 360];
  C.cel(poly([[B[0] - 80, 150], [B[0] + 80, 150], [B[0] + 70, 200], [B[0] - 70, 200]]), '#2a2624', { w: 5 });
  // the wheel the rope runs off
  C.raw(`<circle cx="${B[0] + 150}" cy="220" r="62" fill="none" stroke="${INK}" stroke-width="20"/><circle cx="${B[0] + 150}" cy="220" r="62" fill="none" stroke="#3a3430" stroke-width="10"/><path d="M${B[0] + 90},220L${B[0] + 210},220M${B[0] + 150},160L${B[0] + 150},280" stroke="#3a3430" stroke-width="8"/><path d="M${B[0] + 60},200L${B[0] + 150},220" stroke="${INK}" stroke-width="12"/>`);
  const bell = [[B[0] - 70, 196], [B[0] + 70, 196], [B[0] + 96, 260], [B[0] + 110, 380], [B[0] + 160, 460], [B[0] + 156, 486], [B[0] - 156, 486], [B[0] - 160, 460], [B[0] - 110, 380], [B[0] - 96, 260]];
  C.cel(smooth(bell, true, 0.5), '#8a6a3a', { w: 7, shadow: F.crescent(bell, 70, [1, -0.6], 0.5), hatch: 0.25, rim: [4, -3], rimCol: '#ffb060', rimW: 8 });
  for (const y of [300, 420, 470]) C.raw(`<path d="M${B[0] - 120 - (y - 300) * 0.2},${y}Q${B[0]},${y + 14} ${B[0] + 120 + (y - 300) * 0.2},${y}" stroke="${INK}" stroke-width="4" fill="none" opacity="0.7"/>`);
  C.raw(`<ellipse cx="${B[0]}" cy="486" rx="156" ry="26" fill="#120c08" stroke="${INK}" stroke-width="6"/>`);
  C.raw(`<path d="M${B[0] - 10},486L${B[0] - 4},520" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><circle cx="${B[0] - 4}" cy="528" r="18" fill="#3a3430" stroke="${INK}" stroke-width="5"/>`);
  // verdigris and the forge's light on the bronze
  C.raw(`<path d="M${B[0] - 140},470Q${B[0] - 120},420 ${B[0] - 90},440" stroke="#5a7a62" stroke-width="10" opacity="0.6" fill="none"/>`);
  // the rope off the wheel, hanging down past us to the floor; at our eye level worn to a few threads
  const rx = B[0] + 210, fy0 = 640, fy1 = 760;
  C.raw(`<path d="M${rx},220L${rx + 10},${fy0}" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M${rx},220L${rx + 10},${fy0}" stroke="#a8885a" stroke-width="20"/>`);
  C.raw(`<path d="M${rx + 14},${fy1}L${rx + 30},1090" stroke="${INK}" stroke-width="30"/><path d="M${rx + 14},${fy1}L${rx + 30},1090" stroke="#a8885a" stroke-width="20"/>`);
  for (let y = 240; y < 1080; y += 22) { if (y > fy0 - 10 && y < fy1 + 10) continue; const x = rx + (y - 220) * (y < fy0 ? 0.024 : 0.02); C.raw(`<path d="M${f(x - 9)},${y}l18,10" stroke="#5a4428" stroke-width="3"/>`); }
  // the frayed stretch: the rope burst into loose fibres, only three strands still carrying the weight
  for (let i = 0; i < 18; i++) { const a = rx + 10 + (C.r() - 0.5) * 20, b = fy0 + 10 + C.r() * 40; C.raw(`<path d="M${f(a)},${fy0 - 4}q${f((C.r() - 0.5) * 60)},${f(20 + C.r() * 20)} ${f((C.r() - 0.5) * 50)},${f(b - fy0 + 6)}" stroke="#c8a872" stroke-width="2" fill="none"/>`); }
  for (let i = 0; i < 14; i++) { const a = rx + 14 + (C.r() - 0.5) * 20; C.raw(`<path d="M${f(a)},${fy1 + 4}q${f((C.r() - 0.5) * 60)},${f(-20 - C.r() * 20)} ${f((C.r() - 0.5) * 50)},${f(-30 - C.r() * 30)}" stroke="#c8a872" stroke-width="2" fill="none"/>`); }
  for (const dx of [-5, 3, 9]) C.raw(`<path d="M${rx + 10 + dx},${fy0}Q${rx + 14 + dx * 1.6},${(fy0 + fy1) / 2} ${rx + 14 + dx},${fy1}" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${rx + 10 + dx},${fy0}Q${rx + 14 + dx * 1.6},${(fy0 + fy1) / 2} ${rx + 14 + dx},${fy1}" stroke="#c8a872" stroke-width="3" fill="none"/>`);
  C.safe('fray', rx, (fy0 + fy1) / 2); C.safe('head', S.head[0], S.head[1]);
  return C.svg();
};
