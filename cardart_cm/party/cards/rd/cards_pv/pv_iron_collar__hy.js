'use strict';
// Iron Collar. OBJECT (still life): an open confession collar hanging from a chain.
// Chain: a heavy neck collar of thick flat iron band hangs from a chain out of the frame top, the chain made fast at its
// hinge -> the collar swung open on that hinge (three knuckles and a pin): one half hanging, the other half fallen open
// -> its inside edge worn bright where it has rubbed necks, the outside dark and pitted with rust -> at the free ends a
// hasp (a slotted plate on one, a staple on the other) and an open padlock hanging off the staple, its shackle up.
// 3D: the collar seen from a little above (each half an arc of an ellipse, the band's height upright); where we see a
// half's inside, the worn bright face shows; its outside the rust.
// Layers: chain -> back faces of both halves -> front faces -> hinge -> hasp -> padlock.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_iron_collar', { land: [600, 230] });
  P.inkDefs(C);
  let z = 4; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const c = [570, 330], R = 160, e = 0.5, Hb = 44, hinge = [c[0], c[1] - R * e];
  // ---- the chain from the frame top down to the hinge: flat oval links, alternately face-on and edge-on
  { const top = [hinge[0] + 6, -20], n = 5; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = A.lerp2(top, [hinge[0], hinge[1] - 28], t), a = Math.atan2(hinge[1] - top[1], hinge[0] - top[0]) * 180 / Math.PI;
      if (i % 2 === 0) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="26" ry="13" transform="rotate(${f(a)} ${f(p[0])} ${f(p[1])})" fill="none" stroke="${INK}" stroke-width="12"/><ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="26" ry="13" transform="rotate(${f(a)} ${f(p[0])} ${f(p[1])})" fill="none" stroke="#5a5e62" stroke-width="7"/><path d="M${f(p[0] - 14)},${f(p[1] - 10)}q10,-5 22,2" stroke="#c8ced4" stroke-width="2" fill="none" transform="rotate(${f(a)} ${f(p[0])} ${f(p[1])})"/>`);
      else C.raw(`<rect x="${f(p[0] - 28)}" y="${f(p[1] - 5)}" width="56" height="10" rx="5" transform="rotate(${f(a)} ${f(p[0])} ${f(p[1])})" fill="#4a4e52" stroke="${INK}" stroke-width="2.4"/><path d="M${f(p[0] - 22)},${f(p[1] - 2)}L${f(p[0] + 22)},${f(p[1] - 2)}" stroke="#b8bec4" stroke-width="1.6" transform="rotate(${f(a)} ${f(p[0])} ${f(p[1])})"/>`); } }
  // ---- the two halves as flat bands on the ellipse; half B is turned open about the hinge
  const E = (th, rot = 0) => { const p = [c[0] + R * Math.cos(th), c[1] + R * e * Math.sin(th)], r = rot * Math.PI / 180, x = p[0] - hinge[0], y = p[1] - hinge[1]; return [hinge[0] + x * Math.cos(r) - y * Math.sin(r), hinge[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  const seg = (a0, a1, rot, front) => { const pts = []; for (let i = 0; i <= 24; i++) { const th = a0 + (a1 - a0) * i / 24; if ((Math.sin(th) > 0) === front) pts.push(th); } return pts; };
  const band = (ths, rot, front) => { if (ths.length < 2) return; const topE = ths.map(t => { const p = E(t, rot); return [p[0], p[1] - Hb / 2]; }), botE = ths.map(t => { const p = E(t, rot); return [p[0], p[1] + Hb / 2]; });
    const d = 'M' + [...topE, ...botE.reverse()].map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
    if (front) { C.raw(`<path d="${d}" fill="#3a2a22" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      for (let i = 0; i < 14; i++) { const t = ths[Math.floor(rnd() * ths.length)], p = E(t, rot); C.raw(`<circle cx="${f(p[0] + (rnd() - 0.5) * 10)}" cy="${f(p[1] + (rnd() - 0.5) * Hb * 0.7)}" r="${f(1.5 + rnd() * 3)}" fill="${rnd() < 0.5 ? '#8a4a24' : '#1a120e'}" opacity="0.8"/>`); }
      C.raw(`<path d="M${topE.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#a8724a" stroke-width="2.4" fill="none" opacity="0.7"/>`); }
    else { C.raw(`<path d="${d}" fill="#8a9096" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      C.raw(`<path d="M${topE.map(p => f(p[0]) + ',' + f(p[1] + 6)).join('L')}" stroke="#eef2f4" stroke-width="4" fill="none" opacity="0.8"/><path d="M${botE.slice().reverse().map(p => f(p[0]) + ',' + f(p[1] - 8)).join('L')}" stroke="#4a4e52" stroke-width="3" fill="none" opacity="0.6"/>`); } };
  const A0 = -Math.PI / 2, A1 = Math.PI / 2 - 0.08, B0 = Math.PI / 2 + 0.08, B1 = Math.PI * 1.5, rotA = -10, rotB = 10;
  // back faces (inside, worn bright) first, then the fronts (outside, rust)
  band(seg(A0, A1, rotA, false), rotA, false); band(seg(B0, B1, rotB, false), rotB, false);
  band(seg(A0, A1, rotA, true), rotA, true); band(seg(B0, B1, rotB, true), rotB, true);
  // the band's thickness along the visible top edge of each half (a thin lit lip)
  // ---- the hinge: three knuckles on a pin
  for (let i = 0; i < 3; i++) { const y0 = hinge[1] - Hb / 2 + i * (Hb / 3); AL.tube(C, [[hinge[0], y0 + 1], [hinge[0], y0 + Hb / 3 - 1]], 18, 18, { col: i % 2 ? '#4a4e52' : '#5a5e62', dark: '#1a1c1e', lite: '#b8bec4', spec: '#ffffff', lx: 1, w: 2.2, cap: 'butt' }); }
  A.rivet(C, [hinge[0], hinge[1] - Hb / 2 - 4], 5); A.rivet(C, [hinge[0], hinge[1] + Hb / 2 + 4], 5);
  // ---- the hasp: a slotted plate on half A's free end, a staple on half B's; the open padlock hanging off the staple
  const fa = E(A1, rotA), fb = E(B0, rotB);
  A.fbar(C, [[fa[0] + 4, fa[1] - 4], [fa[0] - 30, fa[1] + 4]], 22, { pal: A.PAL.iron, t: 4 }); C.raw(`<rect x="${f(fa[0] - 24)}" y="${f(fa[1] - 3)}" width="16" height="7" fill="#0a0a0a"/>`);
  C.raw(`<path d="M${f(fb[0] - 8)},${f(fb[1] + 4)}q8,-18 18,0" stroke="${INK}" stroke-width="7" fill="none"/><path d="M${f(fb[0] - 8)},${f(fb[1] + 4)}q8,-18 18,0" stroke="#8a9096" stroke-width="4" fill="none"/>`);
  { const lk = [fb[0] + 1, fb[1] + 46]; C.raw(`<path d="M${f(lk[0] - 10)},${f(lk[1] - 18)}L${f(lk[0] - 10)},${f(lk[1] - 40)}A12,12 0 0 1 ${f(lk[0] + 14)},${f(lk[1] - 40)}L${f(lk[0] + 14)},${f(lk[1] - 30)}" stroke="${INK}" stroke-width="8" fill="none"/><path d="M${f(lk[0] - 10)},${f(lk[1] - 18)}L${f(lk[0] - 10)},${f(lk[1] - 40)}A12,12 0 0 1 ${f(lk[0] + 14)},${f(lk[1] - 40)}L${f(lk[0] + 14)},${f(lk[1] - 30)}" stroke="#9aa0a6" stroke-width="4.5" fill="none"/>`);
    C.raw(`<path d="M${f(lk[0] - 20)},${f(lk[1] - 20)}L${f(lk[0] + 22)},${f(lk[1] - 20)}L${f(lk[0] + 20)},${f(lk[1] + 18)}Q${f(lk[0])},${f(lk[1] + 26)} ${f(lk[0] - 18)},${f(lk[1] + 18)}Z" fill="#5a4a2a" stroke="${INK}" stroke-width="2.6"/><circle cx="${f(lk[0])}" cy="${f(lk[1] + 2)}" r="4" fill="#0a0a0a"/><path d="M${f(lk[0])},${f(lk[1] + 4)}l0,8" stroke="#0a0a0a" stroke-width="2.4"/><path d="M${f(lk[0] - 16)},${f(lk[1] - 16)}L${f(lk[0] + 16)},${f(lk[1] - 16)}" stroke="#c8a860" stroke-width="2" opacity="0.7"/>`); }
  A.log('pv_iron_collar', `hinge ${hinge.map(Math.round)} fa ${fa.map(Math.round)} fb ${fb.map(Math.round)}`);
  return C.svg();
};
