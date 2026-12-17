'use strict';
// Written Ahead. Chain: the Oracle stands at the back of a flagged floor, her near arm at her side holding a scroll by
// its top roller -> the scroll falls from her fist to the floor and runs out along it, toward us, written line after
// line all the way -> at its near end the last turns are still rolled up, and the newest lines there are in red: she
// has written the coming days already and keeps hold of it (Retain; Prime; draw more next round).
// Anchor: her near fist (O.reach, the arm hanging): the roller lies along that fist's grip axis, centred on it. The
// hanging sheet runs straight down from the roller to the floor line under her feet (the skirt's measured foot); the
// floor part is a strip laid on the floor's perspective (O.flags' depth function), its far edge the hanging sheet's foot,
// its near edge on the roll. Lines of script are laid across the strip at depths from the same function, so their
// spacing grows toward us.
// Layers: sky -> the flagged floor -> her shadow -> the scroll's floor strip and its script -> the roll at its near end
// -> the Oracle -> the hanging sheet -> the roller -> her near fist again over it.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_written_ahead';
  const C = hy.card(id, { land: [420, 150] }); P.inkDefs(C);
  const r = C.r;
  const yFar = 300, FL = O.flags(C, yFar, { vp: [480, -260], lp: [420, 470], lr: 560 });
  // ---- the Oracle, small at the back, near arm at her side
  const o = { at: [380, 262], scale: 0.7, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' }, base = { torso: 0, head: 12, hand_n: 0, hand_f: 0 };
  const bn = { pose: Object.assign({}, base, { upperarm_n: 58, forearm_n: 72 }), d: 0 };   // the near arm hanging at her side: the grip axis lies level
  const R = O.hero(C, bn.pose, o), fN = R.fist('n'), ax = R.gripAxis('n'), skirt = R.bbox('skirt'), feet = skirt[3] - 4;
  P.ground(C, (skirt[0] + skirt[2]) / 2, (skirt[2] - skirt[0]) * 0.7, feet + 2, 0.55);
  // ---- the scroll: roller across the fist, sheet hanging to the floor, then laid out along the floor toward us
  const half = 50, rl = [fN[0] - ax[0] * half, fN[1] - ax[1] * half], rr = [fN[0] + ax[0] * half, fN[1] + ax[1] * half];
  const dropY = feet + 10, hangL = [rl[0], dropY], hangR = [rr[0], dropY];
  // the floor strip: far edge = the hanging sheet's foot; it runs toward us and a little right, widening with the
  // perspective (width scaled by depth), to the roll at y = 560
  const yNear = 588, sc = y => (y - 150) / (dropY - 150), cx0 = (rl[0] + rr[0]) / 2, cxN = cx0 + 330, wAt = y => 2 * half * sc(y), cxAt = y => cx0 + (cxN - cx0) * (y - dropY) / (yNear - dropY);
  const stripL = [], stripR = []; for (let i = 0; i <= 12; i++) { const y = dropY + (yNear - dropY) * i / 12; stripL.push([cxAt(y) - wAt(y) / 2, y]); stripR.push([cxAt(y) + wAt(y) / 2, y]); }
  // its shadow on the flags, then the vellum
  C.raw(`<path d="${O.D([...stripL.map(q => [q[0] + 6, q[1] + 6]), ...stripR.slice().reverse().map(q => [q[0] + 6, q[1] + 6])], true)}" fill="#0c0806" opacity="0.45"/>`);
  const stripD = O.D([...stripL, ...stripR.slice().reverse()], true);
  C.raw(`<path d="${stripD}" fill="#e6dab8" stroke="#2a1c10" stroke-width="2.4" stroke-linejoin="round"/>`);
  // a soft ripple across it (the vellum does not lie quite flat): two faint shade bands
  for (const t of [0.3, 0.62]) { const y = dropY + (yNear - dropY) * t; C.raw(`<path d="M${f(cxAt(y) - wAt(y) / 2)},${f(y)}L${f(cxAt(y) + wAt(y) / 2)},${f(y)}" stroke="#8a7a58" stroke-width="${f(6 * sc(y))}" opacity="0.25"/>`); }
  // script: lines across the strip, spaced by depth; the nearest lines red (the newest)
  let ln = 0; for (let y = dropY + 8; y < yNear - 10; y += 9 * sc(y)) { const x0 = cxAt(y) - wAt(y) / 2 + 0.12 * wAt(y), x1 = cxAt(y) + wAt(y) / 2 - 0.1 * wAt(y), red = y > yNear - 22; let x = x0, s = '';
    while (x < x1) { const wl = (18 + 26 * r()) * sc(y), xe = Math.min(x1, x + wl), pts = []; for (let k = 0; k <= 6; k++) pts.push([x + (xe - x) * k / 6, y + Math.sin(k * 1.9 + ln) * 0.9 * sc(y)]); s += `<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="${red ? '#a8201a' : '#2a1a10'}" stroke-width="${f(1.7 * sc(y))}" stroke-linecap="round" opacity="0.85"/>`; x = xe + 8 * sc(y); }
    C.raw(s); ln++; }
  // the roll at the near end: a cylinder of vellum lying across, its spiral end showing, a wooden roller knob each side
  { const y = yNear, w = wAt(y), c = cxAt(y), rr2 = 15 * sc(y) / 1.6, a = [c - w / 2 - 4, y + rr2 * 0.2], b = [c + w / 2 + 4, y + rr2 * 0.2];
    O.litG(C, () => { C.raw(`<path d="M${f(a[0])},${f(a[1] - rr2)}L${f(b[0])},${f(b[1] - rr2)}A${f(rr2 * 0.45)},${f(rr2)} 0 0 1 ${f(b[0])},${f(b[1] + rr2)}L${f(a[0])},${f(a[1] + rr2)}Z" fill="#e6dab8" stroke="#2a1c10" stroke-width="2.4"/>`
      + `<path d="M${f(a[0])},${f(a[1] + rr2 * 0.55)}L${f(b[0])},${f(b[1] + rr2 * 0.55)}" stroke="#8a7a58" stroke-width="${f(rr2 * 0.6)}" opacity="0.45"/><path d="M${f(a[0])},${f(a[1] - rr2 * 0.6)}L${f(b[0])},${f(b[1] - rr2 * 0.6)}" stroke="#fff8e4" stroke-width="2" opacity="0.7"/>`
      + `<ellipse cx="${f(a[0])}" cy="${f(a[1])}" rx="${f(rr2 * 0.45)}" ry="${f(rr2)}" fill="#d8ccac" stroke="#2a1c10" stroke-width="2.2"/><path d="M${f(a[0])},${f(a[1])} m0,${f(-rr2 * 0.6)} a${f(rr2 * 0.27)},${f(rr2 * 0.6)} 0 1 0 0.1,0 m0,${f(rr2 * 0.3)} a${f(rr2 * 0.13)},${f(rr2 * 0.3)} 0 1 0 0.1,0" fill="none" stroke="#8a7a58" stroke-width="1.4"/>`
      + [a, b].map((q, i) => `<path d="M${f(q[0] + (i ? 2 : -2))},${f(q[1])}l${f(i ? 16 : -16)},0" stroke="#1a0e06" stroke-width="${f(rr2 * 0.7 + 3)}" stroke-linecap="round"/><path d="M${f(q[0] + (i ? 2 : -2))},${f(q[1])}l${f(i ? 16 : -16)},0" stroke="#7a5230" stroke-width="${f(rr2 * 0.7)}" stroke-linecap="round"/><circle cx="${f(q[0] + (i ? 20 : -20))}" cy="${f(q[1])}" r="${f(rr2 * 0.55)}" fill="#7a5230" stroke="#1a0e06" stroke-width="2"/>`).join('')); }); }
  // ---- the Oracle over the floor part, then the hanging sheet (in front of her skirt), the roller, her fist
  R.put();
  // the hanging sheet: vellum, not a board: its sides sway in a slow S, it bellies a little (a shade down one side, a
  // lit band down the other), and at the floor it bends over in a soft rounded fold into the strip
  { const n = 14, Ls = [], Rs = []; for (let i = 0; i <= n; i++) { const t = i / n, y = rl[1] + (dropY - rl[1]) * t, sw = Math.sin(t * Math.PI * 1.3) * 6; Ls.push([rl[0] + sw - 2 * t, y]); Rs.push([rr[0] + sw + 3 * t, y]); }
    const fold = [[Rs[n][0] + 4, dropY + 6], [(Rs[n][0] + Ls[n][0]) / 2 + 6, dropY + 14], [Ls[n][0] - 3, dropY + 6]];
    const hd = `M${f(Ls[0][0])},${f(Ls[0][1])}${Rs.map(q => `L${f(q[0])},${f(q[1])}`).join('')}Q${f(fold[0][0])},${f(fold[0][1])} ${f(fold[1][0])},${f(fold[1][1])}Q${f(fold[2][0])},${f(fold[2][1])} ${f(Ls[n][0])},${f(Ls[n][1])}${Ls.slice().reverse().map(q => `L${f(q[0])},${f(q[1])}`).join('')}Z`, cid = 'hs' + C.id_();
    O.litG(C, () => C.raw(`<path d="${hd}" fill="#e6dab8" stroke="#2a1c10" stroke-width="2.2" stroke-linejoin="round"/>`));
    C.def(`<clipPath id="${cid}"><path d="${hd}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})">`);
    C.raw(`<path d="${O.D(Rs.map(q => [q[0] - 9, q[1]]))}" stroke="#7a6a48" stroke-width="16" opacity="0.35" fill="none"/><path d="${O.D(Ls.map(q => [q[0] + 12, q[1]]))}" stroke="#fff8e4" stroke-width="6" opacity="0.45" fill="none"/>`);
    let s2 = ''; for (let i = 1; i < n; i++) { const t = i / n, y0 = rl[1] + (dropY - rl[1]) * t; for (let k = 0; k < 2; k++) { const y = y0 + k * (dropY - rl[1]) / n / 2 + 6; if (y > dropY - 8) continue; const xl = Ls[i][0] + 10, xr = Rs[i][0] - 9; let x = xl; while (x < xr) { const xe = Math.min(xr, x + 10 + 16 * r()); s2 += `<path d="M${f(x)},${f(y)}L${f(xe)},${f(y + Math.sin(x) * 0.6)}" stroke="#2a1a10" stroke-width="1.3" opacity="0.8"/>`; x = xe + 5; } } }
    C.raw(s2 + '</g>'); }
  O.litG(C, () => { for (const [q, sg] of [[rl, -1], [rr, 1]]) C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f(sg * 10 * Math.abs(ax[0]))},${f(sg * 10 * ax[1])}" stroke="#1a0e06" stroke-width="10" stroke-linecap="round"/><path d="M${f(q[0])},${f(q[1])}l${f(sg * 10 * Math.abs(ax[0]))},${f(sg * 10 * ax[1])}" stroke="#7a5230" stroke-width="6.5" stroke-linecap="round"/>`);
    C.raw(`<path d="M${f(rl[0])},${f(rl[1])}L${f(rr[0])},${f(rr[1])}" stroke="#1a0e06" stroke-width="8" stroke-linecap="round"/><path d="M${f(rl[0])},${f(rl[1])}L${f(rr[0])},${f(rr[1])}" stroke="#8a6238" stroke-width="4.5" stroke-linecap="round"/>`); });
  R.over(['hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ fN, ax, d: bn.d, skirt, dropY }));
  C._R = R; return C.svg();
};
