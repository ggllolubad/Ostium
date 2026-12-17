'use strict';
// Woven Mantle (or_woven_mantle, Oracle). Chain: the company stands together (Bulwark, Duelist, Elementalist) with the
// Oracle at its end -> a great mantle, woven through with lines of red script (every fate bent today), settles down over
// all four -> it lies over their heads and shoulders and falls to the floor at both ends (every hero gains Block).
// Anchor: the four heads (each rig's drawn head polygon): the mantle's lower edge passes just over each head's highest
// point and sags between them; its ends fall from the outermost heads to the floor beyond the outer shoulders; its upper
// edge billows in an arch above. The script rows are laid in the cloth's own lattice (between its upper and lower edge),
// so they bend with it.
// Layers: floor -> shadows -> the four figures (spaced so they do not merge) -> the mantle's inside (dark, seen under
// the sag between heads) -> the mantle (weave, folds, script rows) -> its fringe along the lower edge.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_woven_mantle', C = hy.card(id, { land: [560, 120] }); P.inkDefs(C);
  O.flags(C, 400, { vp: [560, -300], lp: [560, 560], lr: 620, col: '#5c5652', lop: 0.42 });
  // ---- the company, left to right: the Oracle (head lifted, arms hanging), the Bulwark, the Duelist, the Elementalist
  const figs = [
    { cls: 'oracle', at: [250, 470], scale: 0.7, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'], pose: { torso: -2, head: -26, upperarm_n: 82, forearm_n: 74 } },
    { cls: 'bulwark', at: [470, 470], scale: 0.66, hide: ['door', 'mace', 'bedroll', 'upperarm_f', 'forearm_f', 'hand_f'], pose: { torso: 0, head: -8, upperarm_n: 6, forearm_n: 20 } },
    { cls: 'duelist', at: [660, 470], scale: 0.7, hide: ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'], pose: { torso: 0, head: -10 } },
    { cls: 'elementalist', at: [860, 470], scale: 0.7, hide: ['upperarm_f', 'forearm_f', 'hand_f'], pose: { torso: 0, head: -14 } }];
  const Rs = figs.map(fg => O.hero(C, fg.pose, fg));
  // stand each on the floor: its lowest drawn point on y 598
  Rs.forEach((R, i) => { const low = Math.max(...['foot_n', 'foot_f', 'skirt', 'shin_n'].map(b => R.bbox(b)[3]).filter(isFinite)); figs[i].at = [figs[i].at[0], figs[i].at[1] + 598 - low]; Rs[i] = O.hero(C, figs[i].pose, figs[i]); });
  Rs.forEach((R, i) => P.ground(C, figs[i].at[0], 80, 600, 0.5));
  Rs.forEach(R => R.put());
  // ---- the mantle's edges, from the heads
  const tops = Rs.map(R => { const b = R.bbox('head'), pts = R.pts('head'), x = (b[0] + b[2]) / 2; return [x, b[1]]; });
  const t0 = tops[0], t3 = tops[3];
  // the lower edge: up the left end (hanging down the Oracle's back to her knees), over each head (resting on it), sagging
  // between the heads, and down the right end (over the Elementalist's front to his hips)
  const low = [[t0[0] - 20, t0[1] + 290], [t0[0] - 34, t0[1] + 130], [t0[0] - 34, t0[1] + 44]];
  tops.forEach((t, i) => { low.push([t[0] - 14, t[1] + 16], [t[0] + 14, t[1] + 14]); if (i < 3) { const n = tops[i + 1]; low.push([(t[0] + n[0]) / 2, Math.max(t[1], n[1]) + 104]); } });
  low.push([t3[0] + 20, t3[1] + 26], [t3[0] + 50, t3[1] + 46], [t3[0] + 96, t3[1] + 120]);
  const lowP = require('../../card_kit').catmull(low, 8);
  // the upper edge: billowing a little above the heads (air still under it as it settles), down the outer ends
  const yTop = Math.min(...tops.map(t => t[1])) - 58;
  const up = [[t0[0] - 70, t0[1] + 300], [t0[0] - 84, t0[1] + 60], [t0[0] - 50, yTop + 18], [tops[1][0] - 30, yTop - 6], [(tops[1][0] + tops[2][0]) / 2, yTop + 12], [tops[2][0] + 40, yTop - 10], [t3[0] - 10, yTop + 10], [t3[0] + 90, t3[1] + 20], [t3[0] + 128, t3[1] + 104]];
  const upP = require('../../card_kit').catmull(up, 10);
  // a point in the cloth: u 0..1 across (left to right), v 0 at the upper edge .. 1 at the lower edge
  const atU = (Pp, u) => { const i = Math.min(Pp.length - 2, Math.floor(u * (Pp.length - 1))), k = u * (Pp.length - 1) - i; return O.lerp(Pp[i], Pp[i + 1], k); };
  const cloth = (u, v) => O.lerp(atU(upP, u), atU(lowP, u), v);
  // ---- the mantle
  const cid = 'mt' + C.id_(), gid = 'mg' + C.id_();
  const outline = [...upP, ...lowP.slice().reverse()];
  C.def(`<clipPath id="${cid}"><path d="${O.D(outline, true)}"/></clipPath><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a2a26"/><stop offset="0.6" stop-color="#5a1a1a"/><stop offset="1" stop-color="#3a0e10"/></linearGradient>`);
  O.litG(C, () => { const r = C.r;
    C.raw(`<path d="${O.D(outline, true)}" fill="url(#${gid})" stroke="#120404" stroke-width="3"/>`);
    let s = `<g clip-path="url(#${cid})"><path d="${O.D(outline, true)}" fill="${O.weave(C, '#000', 0.2, 5)}"/>`;
    // folds: soft vertical troughs and ridges running from the upper edge down to each sag and each head
    for (let i = 1; i < 16; i++) { const u = i / 16, a = cloth(u, 0.05), b = cloth(u, 0.98), m = cloth(u, 0.5), dark = i % 2;
      s += `<path d="M${f(a[0])},${f(a[1])} Q${f(m[0] + (dark ? 8 : -6))},${f(m[1])} ${f(b[0])},${f(b[1])}" fill="none" stroke="${dark ? '#1e0608' : '#b0544a'}" stroke-width="${dark ? 16 : 7}" opacity="${dark ? 0.35 : 0.25}" filter="url(#soft)"/>`; }
    // the light on its crown
    const c0 = cloth(0.5, 0.08); s += `<ellipse cx="${f(c0[0])}" cy="${f(c0[1] + 20)}" rx="300" ry="60" fill="#f0a890" opacity="0.18" filter="url(#soft)"/>`;
    // the script: rows of red-gold writing woven across it, bending with the cloth; words of short strokes with gaps
    for (const v of [0.22, 0.36, 0.5, 0.64, 0.78]) { let u = 0.05 + r() * 0.03; while (u < 0.95) { const wl = 0.02 + r() * 0.05; let w = '';
      for (let uu = u; uu < u + wl; uu += 0.006) { const p = cloth(uu, v + (r() - 0.5) * 0.01), h = 4 + r() * 6; w += `M${f(p[0])},${f(p[1] - h)} l${f(1.5 + r() * 2)},${f(h * (r() < 0.3 ? 0.4 : 1))} `; }
      s += `<path d="${w}" fill="none" stroke="#e0503a" stroke-width="2" stroke-linecap="round" opacity="0.85"/>`; u += wl + 0.012 + r() * 0.02; } }
    // a darker band of selvedge just inside the lower edge, and a woven border line
    s += `<path d="${O.D(lowP.map((q, i) => { const u = i / (lowP.length - 1), p = cloth(u, 0.93); return p; }))}" fill="none" stroke="#c8a060" stroke-width="3" opacity="0.7"/>`;
    s += `</g>`; C.raw(s); });
  // ---- the fringe along the lower edge (short tassels hanging plumb), over the heads and down the ends
  { let s = ''; for (let i = 0; i < lowP.length; i += 2) { if (i > 10 && i < lowP.length - 10) continue; const q = lowP[i], L = 9 + C.r() * 6; s += `<path d="M${f(q[0])},${f(q[1])} l${f((C.r() - 0.5) * 2)},${f(L)}" stroke="#c8a060" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`; }
    C.raw(s); }
  if (process.env.OR_DBG) console.error(JSON.stringify({ tops, ats: figs.map(x => x.at) }));
  return C.svg();
};
