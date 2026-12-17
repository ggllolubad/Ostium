'use strict';
// Polychrome. Seen wide: the elementalist stands under a tall window at the left, facing it, his back to the foes, his far
// arm raised gripping the edge of the heavy curtain he is drawing back; his near arm hangs.
// Chain: behind the curtain is a window of stained glass in the six courses -> he draws the curtain back -> the light
// comes through the six panes as one broad beam split into their six colours, slanting down across the hall -> it falls
// on every foe; on each, the inks it already wears catch the light of their own colour and flare (every foe takes damage
// for each course in its Spectrum).
// Anchors: the window, its stone frame and leading are drawn from one measured rectangle (the lancet's box); the
// curtain hangs from the rod over the window and its gathered edge is placed IN his measured far fist (solved); the
// beam's two edges run from the glass's two outer corners to the floor past the last foe; the foes stand on the floor
// inside the beam and their marks are laid on their measured bodies (onFoe), each mark's flare in its own colour.
// Layers: wall; window (frame, panes, leading); beam (behind foes: on the floor); foes and marks; beam's light over
// them; curtain; hero; his fist over the curtain; the beam in the air; the light on him.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_every_colour', C = hy.card(id, { land: [760, 420], course: 'lightning' });
  P.inkDefs(C);
  const floor = 596, COL = ['fire', 'lightning', 'toxin', 'water', 'frost', 'void'];
  // the window: a lancet, its box measured once; everything about it drawn from that box
  const wx0 = 112, wx1 = 292, wy0 = 46, wy1 = 330, wm = (wx0 + wx1) / 2, arch = (x, k = 0) => { const r = (wx1 - wx0) / 2 + k; return wy0 + 70 - Math.sqrt(Math.max(0, r * r - (x - wm) ** 2)) * (70 / r) * 1.0; };
  const lancet = k => { const pts = []; for (let i = 0; i <= 20; i++) { const x = wx0 - k + (wx1 - wx0 + 2 * k) * i / 20; pts.push([x, arch(x, k) - k * 0.6]); } return [[wx0 - k, wy1 + k], ...pts, [wx1 + k, wy1 + k]]; };
  // the wall it is set in: a band of dressed stone round it, the deep reveal in shade
  C.cel(smooth(lancet(30), true, 0.15), '#5a544c', { w: 3.5, tone: 0.3, hatch: 0.2 });
  for (const [a, b] of [[-0.6, 0.15], [0.15, 0.55]]) { }
  C.cel(smooth(lancet(14), true, 0.15), '#3a3632', { w: 3, tone: 0.2, hatch: 0 });
  // the panes: two lights side by side, three rows, one colour each; leading between, a glow through each
  const gid = 'gw' + C.id_(); C.def(`<clipPath id="${gid}"><path d="${smooth(lancet(0), true, 0.15)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${gid})">`);
  const rows = [wy0 - 30, wy0 + 100, wy0 + 200, wy1 + 2];
  COL.forEach((k, i) => { const c = i % 2, r = Math.floor(i / 2), x0 = c ? wm : wx0 - 2, x1 = c ? wx1 + 2 : wm, y0 = rows[r], y1 = rows[r + 1], ic = EL.INKC[k];
    C.raw(`<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" fill="${ic.glow}"/><rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" fill="${ic.body}" opacity="0.45"/>`);
    // the glass's own unevenness: a brighter streak and a darker swirl in each pane
    C.raw(`<path d="M${f(x0 + 12)},${f(y1 - 14)}Q${f((x0 + x1) / 2)},${f((y0 + y1) / 2)} ${f(x1 - 14)},${f(y0 + 16)}" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.35"/><path d="M${f(x0 + 20)},${f(y0 + 20)}q20,30 50,24" stroke="${ic.dark}" stroke-width="4" fill="none" opacity="0.3"/>`); });
  C.raw('</g>');
  // the leading: the mullion between the two lights, the transoms between the rows, a quarry line in each pane
  const lead = (d, w = 5) => C.raw(`<path d="${d}" stroke="#141210" stroke-width="${w}" fill="none" stroke-linecap="round"/>`);
  C.raw(`<g clip-path="url(#${gid})">`); lead(`M${f(wm)},${f(wy0 - 40)}L${f(wm)},${f(wy1)}`, 9); for (const y of rows.slice(1, 3)) lead(`M${f(wx0)},${f(y)}L${f(wx1)},${f(y)}`, 6);
  COL.forEach((k, i) => { const c = i % 2, r = Math.floor(i / 2), x0 = c ? wm : wx0, x1 = c ? wx1 : wm, y0 = Math.max(rows[r], wy0), y1 = rows[r + 1]; lead(`M${f(x0)},${f(y0 + (y1 - y0) * 0.6)}L${f(x1)},${f(y0 + (y1 - y0) * 0.3)}`, 3); });
  C.raw('</g>'); C.cel(smooth(lancet(0), true, 0.15), 'none', { w: 5, tone: 0 });
  // the sill
  C.cel(poly([[wx0 - 44, wy1 + 12], [wx1 + 44, wy1 + 12], [wx1 + 36, wy1 + 26], [wx0 - 36, wy1 + 26]]), '#8a847a', { w: 3, tone: 0.3, hatch: 0 });
  C.cel(poly([[wx0 - 36, wy1 + 26], [wx1 + 36, wy1 + 26], [wx1 + 36, wy1 + 44], [wx0 - 36, wy1 + 44]]), '#4a463e', { w: 3, tone: 0.2, hatch: 0 });
  // the beam: from the glass, slanting down to the right across the floor; six strips, each a pane's colour, broadening;
  // first its fall on the floor (where it lies), then the foes in it, then its light in the air over them
  const g0 = [wx0 + 10, wy0 + 30], g1 = [wx1, wy1 - 10], e0 = [1200, 210], e1 = [1060, floor + 40];
  const at = (t, u) => { const a = [g0[0] + (g1[0] - g0[0]) * u, g0[1] + (g1[1] - g0[1]) * u], b = [e0[0] + (e1[0] - e0[0]) * u, e0[1] + (e1[1] - e0[1]) * u]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const bid = 'bm' + C.id_(); C.def(`<filter id="${bid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`);
  const fm = 'bf' + C.id_(), fg = 'bg' + C.id_(); C.def(`<linearGradient id="${fg}" gradientUnits="userSpaceOnUse" x1="${f(wx1)}" y1="${f(wy0 + 150)}" x2="${f(1100)}" y2="${f(420)}"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0.35"/></linearGradient><mask id="${fm}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect x="0" y="0" width="1120" height="612" fill="url(#${fg})"/></mask>`);
  const strips = op => { C.raw(`<g mask="url(#${fm})">`); COL.forEach((k, i) => C.raw(`<path d="${poly([at(0, i / 6), at(1, i / 6), at(1, (i + 1) / 6), at(0, (i + 1) / 6)])}" fill="${EL.INKC[k].glow}" opacity="${op}" filter="url(#${bid})" style="mix-blend-mode:screen"/>`)); C.raw('</g>'); };
  P.ground(C, 640, 620, floor + 4);
  strips(0.3);
  // the foes in the light, each wearing its own inks
  const FO = [[700, 470, [['fire', 0.62, 0.35, 20], ['water', 0.44, 0.55, 17]]], [850, 510, [['lightning', 0.66, 0.3, 19], ['toxin', 0.5, 0.6, 18], ['void', 0.34, 0.4, 16]]], [1000, 450, [['frost', 0.6, 0.4, 19], ['fire', 0.45, 0.62, 15], ['toxin', 0.32, 0.3, 14], ['water', 0.68, 0.7, 13]]]];
  FO.forEach(([x, h, marks]) => { const F = hy.foe(C, 'stand', { at: [x, floor + 4], h });
    EL.inFoe(C, F, () => { marks.forEach(([k, v, u, r], j) => { const q = EL.onFoe(F, v, u); EL.inkBlot(C, q, r, k, { runs: 1, a: j * 60 + x });
      // the light of its own colour finds it: it flares, a hot core and the colour burning off it
      EL.glow(C, q, r * 3.2, k, 0.95); C.glow(q[0], q[1], r * 1.2, '#ffffff', 0.6); });
      // the beam's light lying over the cloak
      COL.forEach((k, i) => C.raw(`<path d="${poly([at(0, i / 6), at(1, i / 6), at(1, (i + 1) / 6), at(0, (i + 1) / 6)])}" fill="${EL.INKC[k].glow}" opacity="0.16" style="mix-blend-mode:screen"/>`)); }); });
  // the hero: facing the window, his back to the foes, his far fist high on the curtain's gathered edge
  const cls = 'elementalist', ao = { mirror: true, hide: ['sign', 'book'] }, sc = 1.0, hat = [490, 480];
  const edgeT = [wx1 + 44, wy0 + 176];
  let pose = Object.assign({ torso: -2, head: -10, thigh_n: -6, shin_n: 6, thigh_f: 8 }, EL.HANG);
  pose = EL.reachAlly(C, cls, pose, hat, sc, ao, '_f', A => A.grip(), edgeT, { sh: [-150, 0], el: [0, 72] }).pose;
  const A = EL.ally(C, cls, pose, hat, sc, ao), g = A.grip();
  console.warn('curtain grip off ' + Math.round(Math.hypot(g[0] - edgeT[0], g[1] - edgeT[1])));
  // the curtain: heavy dark red cloth hung from a rod over the window, drawn back to the right; its leading edge in his
  // fist, gathered there and falling in deep folds to the floor
  const rodY = wy0 - 46; C.raw(`<path d="M${f(wx0 - 60)},${f(rodY)}L${f(g[0] + 120)},${f(rodY)}" stroke="#141210" stroke-width="10" stroke-linecap="round"/><path d="M${f(wx0 - 60)},${f(rodY - 1)}L${f(g[0] + 120)},${f(rodY - 1)}" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/>`);
  const cx0 = g[0] + 26, cx1 = g[0] + 170, cur = [[cx0, rodY], [cx1, rodY], [cx1 + 6, g[1] + 80], [cx1 + 14, floor], [g[0] + 16, floor], [g[0] - 2, g[1] + 80], [g[0] - 6, g[1] + 6], [g[0] + 4, g[1] - 40]];
  const kid = 'cu' + C.id_(); C.def(`<clipPath id="${kid}"><path d="${smooth(cur, true, 0.25)}"/></clipPath>`);
  C.cel(smooth(cur, true, 0.25), '#6a1a16', { w: 3.5, tone: 0.3, hatch: 0 });
  C.raw(`<g clip-path="url(#${kid})">`);
  for (let k = 0; k < 6; k++) { const x = cx0 + 16 + k * (cx1 - cx0) / 6, xb = g[0] + k * (cx1 + 18 - g[0]) / 6; C.raw(`<path d="M${f(x)},${f(rodY)}Q${f(g[0] + 8 + k * 6)},${f(g[1])} ${f(xb)},${f(floor)}" stroke="${k % 2 ? '#2a0806' : '#b04a3a'}" stroke-width="${k % 2 ? 9 : 4}" fill="none" opacity="${k % 2 ? 0.6 : 0.55}"/>`); }
  C.raw('</g>');
  for (let k = 0; k < 7; k++) { const x = cx0 + 16 + k * (cx1 - cx0 - 16) / 6; C.raw(`<circle cx="${f(x)}" cy="${f(rodY + 2)}" r="6" fill="none" stroke="#8a6a3a" stroke-width="3"/>`); }
  C.raw(`<g clip-path="url(#${kid})">`); for (const [k, top, bot] of [[0, [g[0] - 6, rodY + 6], [g[0] - 2, floor - 10]], [1, [g[0] + 30, rodY + 6], [g[0] + 40, floor - 10]], [2, [g[0] + 64, rodY + 6], [g[0] + 80, floor - 10]]]) C.raw(`<path d="M${f(top[0])},${f(top[1])}Q${f(g[0] + 6)},${f(g[1] - 40)} ${f(g[0] + 2)},${f(g[1])}Q${f(g[0] + 4)},${f(g[1] + 50)} ${f(bot[0])},${f(bot[1])}" stroke="${k === 1 ? '#2a0806' : '#b04a3a'}" stroke-width="${k === 1 ? 6 : 3}" fill="none" opacity="0.6"/>`); C.raw('</g>');
  A.put();
  // the curtain gathered in his fist: its folds drawn in to it from the rod and spreading again below, a bunch of cloth
  // bulging out of the fist
  A.put(['hand_f']);
  // the cloth bunched in his fist shows above and below it
  for (const [dx, dy, r] of [[6, -24, 10], [-2, 22, 11]]) C.cel(CK.pathD(CK.blob(C.r, [g[0] + dx, g[1] + dy], r, 8, 0.4, 0.8), true), '#7a2420', { w: 2.6, tone: 0.3, hatch: 0 });
  // the beam's light in the air, over the curtain and him
  strips(0.22);
  // the window's light on him: on his face and raised arm, in the colours of the lower panes
  EL.lightOn(C, cls, pose, Object.assign({ at: hat, scale: sc }, ao), { from: [wm, wy1 - 60], cols: ['water', 'frost', 'void'], band: [[hat[0] - 60, 200], [hat[0] - 40, 520]], k: 10, rim: 0.85, wash: 0.25, reach: 380 });
  return C.svg();
};
