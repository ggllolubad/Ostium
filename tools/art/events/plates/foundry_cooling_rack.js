'use strict';
// The Cooling Rack (Storm Foundry): an iron rack of new sword blades hung by their tangs to cool, running back into the
// shop at an angle. One went cold long ago and is dull grey; one has never cooled and glows orange, lighting the blades
// beside it and the scorched wall behind.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('foundry_cooling_rack', { room: 'foundry_floor', crop: { cx: 0.47, zoom: 1.25, cy: 0.42, dim: 0.5 }, light: '#ffa04a' });
  C.shade(480, 1080, 0.65);
  C.floor(905, '#110b07', { tilt: -40 });
  // the rack runs from near left (big, low) back to the right (smaller, higher); t along it 0..1
  const A = [96, 150], B = [1070, 300], k0 = 1.18, k1 = 0.74;
  const at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], sc = t => k0 + (k1 - k0) * t;
  const floorY = t => 930 - 70 * t;
  const N = 7, hot = 4, cold = 1, ts = Array.from({ length: N }, (_, i) => 0.1 + i * 0.13);
  const H0 = at(ts[hot]);
  // scorch on the wall behind the hot blade, and its glow on wall and floor
  C.lightPool(H0[0], 520, 460, '#ff7a22', 0.55);
  C.lightPool(H0[0], floorY(ts[hot]) + 10, 300, '#ff6a12', 0.5);
  C.shadowAt(560, 900, 560, 40, 0.65);
  // the scorch on the wall: soot thrown up the planks above where the hot one hangs, black at the root, feathering out
  { const sc = 'sc' + C.id_(); C.def(`<filter id="${sc}" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.05" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="60"/><feGaussianBlur stdDeviation="4"/></filter>`);
    C.raw(`<path d="M${H0[0] - 120},${H0[1] + 300}Q${H0[0] - 160},${H0[1] - 40} ${H0[0] - 60},${-10}L${H0[0] + 120},${-10}Q${H0[0] + 200},${H0[1] - 40} ${H0[0] + 130},${H0[1] + 300}Z" fill="#050302" opacity="0.85" filter="url(#${sc})"/>`); }

  // uprights at the two ends, splayed feet
  for (const t of [0.02, 0.98]) { const [x, y] = at(t), s = sc(t), fy = floorY(t);
    C.cel(poly([[x - 16 * s, y + 6], [x + 16 * s, y + 6], [x + 20 * s, fy], [x - 20 * s, fy]]), '#2c2826', { shadow: poly([[x, y], [x + 40, y], [x + 40, fy], [x, fy]]), w: 6 });
    C.cel(poly([[x - 70 * s, fy + 8], [x - 18 * s, fy - 26 * s], [x + 18 * s, fy - 26 * s], [x + 70 * s, fy + 8]]), '#22201e', { w: 5 }); }
  // the crossbar
  const a0 = at(0), a1 = at(1);
  C.cel(poly([[a0[0] - 10, a0[1] - 20 * k0], [a1[0] + 10, a1[1] - 20 * k1], [a1[0] + 10, a1[1] + 14 * k1], [a0[0] - 10, a0[1] + 16 * k0]]), '#34302c',
    { shadow: poly([[a0[0] - 20, a0[1] + 2], [a1[0] + 20, a1[1] + 2], [a1[0] + 20, a1[1] + 30], [a0[0] - 20, a0[1] + 30]]), w: 6, rim: [-3, 4], rimCol: '#ff9a4a' });
  // the blades, back to front so the near ones overlap
  [...ts.keys()].reverse().forEach(i => {
    const t = ts[i], [x, y] = at(t), s = sc(t), isHot = i === hot, isCold = i === cold;
    const w = 52 * s, len = (500 + ((i * 41) % 5) * 16) * s, ty = y + 18 * s, sh = ty + 40 * s, pt = sh + len;
    const hk = `M${f(x)},${f(y - 14 * s)}c${f(14 * s)},0 ${f(14 * s)},${f(16 * s)} 0,${f(16 * s)}c${f(-14 * s)},0 ${f(-14 * s)},${f(16 * s)} 0,${f(16 * s)}`;
    C.raw(`<path d="${hk}" fill="none" stroke="${INK}" stroke-width="${f(8 * s)}"/><path d="${hk}" fill="none" stroke="#6a625a" stroke-width="${f(3.5 * s)}"/>`);
    const tang = poly([[x - 7 * s, ty], [x + 7 * s, ty], [x + 12 * s, sh], [x - 12 * s, sh]]);
    const blade = smooth([[x - w / 2, sh], [x + w / 2, sh], [x + w / 2 - 2, sh + len * 0.6], [x + w * 0.3, sh + len * 0.88], [x, pt], [x - w * 0.3, sh + len * 0.88], [x - w / 2 + 2, sh + len * 0.6]], true, 0.35);
    const right = poly([[x, sh - 10], [x + w, sh - 10], [x + w, pt + 10], [x, pt + 10]]);
    if (isHot) {
      const g = C.lin('#fff0c0', '#c8400c', 0, [[0, '#c8400c'], [0.28, '#ff8a2a'], [0.5, '#fff0b8'], [0.72, '#ff8a2a'], [1, '#c8400c']]);
      C.glow(x, sh + len * 0.45, 260, '#ff7a1a', 1);
      C.cel(tang, '#c85a1a', { w: 4, hatch: 0, tone: 0 });
      C.cel(blade, g, { w: 4.5, hatch: 0, tone: 0 });
      C.line(`M${f(x)},${f(sh + 16)}L${f(x)},${f(sh + len * 0.8)}`, { w: 5 * s, col: '#fffbe8', op: 0.95 });
      C.glow(x, sh + len * 0.4, 110, '#ffd890', 0.9);
      for (let k = 0; k < 4; k++) C.raw(`<path d="M${f(x - 18 + k * 12)},${f(ty - 20)}q-8,-22 0,-44q8,-22 0,-44" fill="none" stroke="#ffd8a0" stroke-width="2.4" opacity="0.32"/>`);
      C.safe('hot blade', x, sh + len * 0.5);
    } else {
      const base = isCold ? '#8e8e8c' : '#4c4642', near = Math.max(0, 1 - Math.abs(i - hot) / 2.5);
      C.cel(tang, '#3a3632', { w: 4 });
      // forged steel: dark flats either side of a bright ground edge, not a plank
      const stl = isCold ? C.lin('#6a6a68', '#6a6a68', 0, [[0, '#5a5a58'], [0.45, '#a8a8a4'], [0.55, '#7a7a78'], [1, '#4a4a48']]) : C.lin('#2a2624', '#2a2624', 0, [[0, '#2a2624'], [0.45, '#6a625a'], [0.55, '#3a3430'], [1, '#1e1a18']]);
      C.cel(blade, stl, { shadow: right, sh: isCold ? 'rgba(40,40,44,0.35)' : 'rgba(10,6,4,0.35)', hatch: 0, tone: 0, w: 5, rim: near ? [i < hot ? -6 : 6, 0] : null, rimCol: '#ffa04a', rimW: 6 + near * 12 });
      C.line(`M${f(x - w / 2 + 4)},${f(sh + 6)}L${f(x - w / 2 + 5)},${f(sh + len * 0.6)}L${f(x - 2)},${f(pt - 8)}`, { w: 2.5, col: isCold ? '#e0e0dc' : '#c8b8a0', op: 0.7 });
      // the bevel: a ridge down the middle, its lit side lighter
      C.line(`M${f(x)},${f(sh + 10)}L${f(x)},${f(pt - 20)}`, { w: 2.5, col: isCold ? '#5e5e5c' : '#1e1a16', op: 0.9 });
      if (!isCold) C.line(`M${f(x - w * 0.3)},${f(sh + 24)}L${f(x - w * 0.24)},${f(sh + len * 0.6)}`, { w: 3, col: '#e8dcc8', op: 0.4 });
      if (near) C.raw(`<path d="${blade}" fill="#ff8a2a" opacity="${(near * 0.28).toFixed(2)}" style="mix-blend-mode:screen"/>`);
      for (let k = 0; k < 3; k++) C.raw(`<ellipse cx="${f(x + (C.r() - 0.5) * w * 0.6)}" cy="${f(sh + C.r() * len * 0.85)}" rx="${f(2 + C.r() * 4)}" ry="${f(1 + C.r() * 2)}" fill="${isCold ? '#6a645e' : '#16100c'}" opacity="0.75"/>`);
    }
  });
  // in front, on the floor: the quench tub, its water steaming where a blade went in, and a pair of tongs left on the rim
  const QX = 300, QY = 1000;
  C.cel(smooth([[QX - 200, QY - 110], [QX + 200, QY - 120], [QX + 180, QY + 80], [QX - 180, QY + 90]], true, 0.3), '#3a2a1c', { w: 6, shadow: F.crescent([[QX - 200, QY - 110], [QX + 200, QY - 120], [QX + 180, QY + 80], [QX - 180, QY + 90]], 50), rim: [6, -4], rimCol: '#ffa04a' });
  for (const y of [QY - 60, QY + 30]) C.raw(`<path d="M${QX - 196},${y}Q${QX},${y + 14} ${QX + 194},${y - 6}" stroke="${INK}" stroke-width="14" fill="none"/><path d="M${QX - 196},${y}Q${QX},${y + 14} ${QX + 194},${y - 6}" stroke="#3a3632" stroke-width="7" fill="none"/>`);
  C.raw(`<ellipse cx="${QX}" cy="${QY - 114}" rx="198" ry="34" fill="#141210" stroke="${INK}" stroke-width="6"/><ellipse cx="${QX + 40}" cy="${QY - 112}" rx="120" ry="16" fill="#ff8a2a" opacity="0.18"/>`);
  T.puffs(C, QX + 20, QY - 120, 300, 70, { op: 0.3, n: 9, drift: 40, col: '#e8e0d8' });
  C.raw(`<path d="M${QX + 60},${QY - 150}L${QX + 330},${QY - 40}M${QX + 70},${QY - 130}L${QX + 336},${QY - 20}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M${QX + 60},${QY - 150}L${QX + 330},${QY - 40}M${QX + 70},${QY - 130}L${QX + 336},${QY - 20}" stroke="#4a4642" stroke-width="7" stroke-linecap="round"/>`);
  return C.svg();
};
