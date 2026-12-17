'use strict';
// Goat's-Foot Lever (object card: it floats, no figure). Chain: the goat's-foot lever, one forged iron tool, floating at
// a 3/4 angle -> its pair of hinged, curved flat claw-arms hooked over a short taut length of the crossbow's string ->
// its fork ("the goat's foot"), the cloven front end of the handle, about to bear on the tiller's pins -> the long flat
// handle pulled back: the claws drag the string toward the nut (Span).
// Construction (one forged tool): a flat hammered bar handle (broad face, a thinner edge that shows as a strip below it,
// a scrolled eye at its grip end), widening into the cloven fork; the claw piece is a pair of flat curved arms riveted
// on a pivot through the fork's cheeks, each ending in a hook. Material: dark patinated iron, hammer dents, a lit edge
// along every top edge, a shadow side, rivets domed and lit. Only the string's length that the claws need shows, taut,
// fading out at both ends; under the fork the end of the tiller with its iron pin, fading out the same way.
// Drawn in the lever's own frame (x along the handle from the eye toward the fork, y across), mapped to the card by an
// affine 3/4 view (turned -30 deg, its width foreshortened 0.72). Light from the upper right.
// Layers: shadow haze -> tiller end and pin -> far claw arm -> string -> handle and fork (side strip, face, dents, lit
// edges) -> pivot rivet -> near claw arm, its hook over the string.
const K = require('../r2kit'), P = require('../r2parts'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_goats_foot_lever', { land: [1010, 70] });
  P.inkDefs(C);
  const O = [170, 500], th = -27 * Math.PI / 180, sq = 0.72, Z = 1.22, ex = [Math.cos(th) * Z, Math.sin(th) * Z], ey = [-Math.sin(th) * sq * Z, Math.cos(th) * sq * Z];
  const M = ([x, y]) => [O[0] + ex[0] * x + ey[0] * y, O[1] + ex[1] * x + ey[1] * y];
  const D = (pts, z = true) => 'M' + pts.map(M).map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  const Dc = (pts, z = true) => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  const IRON = '#44484c', IRON_D = '#1c1e20', IRON_L = '#a8aeb4', EDGE = '#d4d9de';
  C.glow(520, 380, 380, '#000000', 0.3);
  // a flat bar along a centre line (lever frame), widths per point: its side strip (thickness t, below on the card),
  // then its face shaded across (lit toward its upper edge), dents, and the lit top edge
  const bar = (cl, ws, t = 9, { dents = 0, seed = 1 } = {}) => {
    const n = cl.length, nrm = i => { const a = cl[Math.max(0, i - 1)], b = cl[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; };
    const up = cl.map((p, i) => { const nn = nrm(i); return [p[0] + nn[0] * ws[i] / 2, p[1] + nn[1] * ws[i] / 2]; });
    const dn = cl.map((p, i) => { const nn = nrm(i); return [p[0] - nn[0] * ws[i] / 2, p[1] - nn[1] * ws[i] / 2]; });
    const face = [...up, ...dn.slice().reverse()];
    // the side: the lower edge's thickness (toward the viewer's below), in shade
    const dnC = dn.map(M), side = [...dnC, ...dnC.slice().reverse().map(p => [p[0], p[1] + t])];
    C.raw(`<path d="${Dc(side)}" fill="${IRON_D}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
    C.raw(`<path d="M${dnC.map(p => f(p[0]) + ',' + f(p[1] + t - 1.5)).join('L')}" stroke="#5a5f64" stroke-width="1.4" fill="none" opacity="0.7"/>`);
    // the face: a gradient across it (lit along the edge toward the light, darkening toward the lower edge), mottled
    const gid = 'lv' + C.id_(), a = M(cl[Math.floor(n / 2)]), nn = nrm(Math.floor(n / 2)), w2 = ws[Math.floor(n / 2)] / 2, pU = M([cl[Math.floor(n / 2)][0] + nn[0] * w2, cl[Math.floor(n / 2)][1] + nn[1] * w2]), pD = M([cl[Math.floor(n / 2)][0] - nn[0] * w2, cl[Math.floor(n / 2)][1] - nn[1] * w2]);
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(pU[0])}" y1="${f(pU[1])}" x2="${f(pD[0])}" y2="${f(pD[1])}"><stop offset="0" stop-color="${IRON_L}"/><stop offset="0.35" stop-color="${IRON}"/><stop offset="1" stop-color="#26292c"/></linearGradient>`);
    C.cel(D(face), `url(#${gid})`, { w: 2.8, hatch: 0.12, tone: 0.1, rough: true });
    // hammer dents: shallow oval pits, dark on their lit side's far wall and lit on the near
    let z = Math.abs(seed * 97) + 5; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < dents; k++) { const i = Math.floor(rnd() * (n - 1)), tt = rnd(), p = [cl[i][0] + (cl[i + 1][0] - cl[i][0]) * tt, cl[i][1] + (cl[i + 1][1] - cl[i][1]) * tt], o = (rnd() - 0.5) * ws[i] * 0.6, q = nrm(i), c = M([p[0] + q[0] * o, p[1] + q[1] * o]), r = 2.5 + rnd() * 2.5;
      C.raw(`<path d="M${f(c[0] - r)},${f(c[1])}A${f(r)},${f(r * 0.6)} 0 0 1 ${f(c[0] + r)},${f(c[1])}" stroke="#141618" stroke-width="1.3" fill="none" opacity="0.7"/><path d="M${f(c[0] - r)},${f(c[1] + 0.5)}A${f(r)},${f(r * 0.6)} 0 0 0 ${f(c[0] + r)},${f(c[1] + 0.5)}" stroke="#b8bec4" stroke-width="1" fill="none" opacity="0.55"/>`); }
    // the lit top edge
    C.raw(`<path d="${D(up.map(p => p), false)}" stroke="${EDGE}" stroke-width="2.2" fill="none" opacity="0.85" stroke-linecap="round"/>`);
    return { up, dn };
  };
  const rivet = (p, r = 7) => { const c = M(p); C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="#4a4e52" stroke="${INK}" stroke-width="2"/><circle cx="${f(c[0] + r * 0.25)}" cy="${f(c[1] - r * 0.3)}" r="${f(r * 0.38)}" fill="#dfe4e8" opacity="0.85"/><path d="M${f(c[0] - r * 0.7)},${f(c[1] + r * 0.3)}A${f(r)},${f(r)} 0 0 0 ${f(c[0] + r * 0.6)},${f(c[1] + r * 0.6)}" stroke="#141618" stroke-width="1.4" fill="none" opacity="0.7"/>`); };
  // ---- the tiller's end under the fork, and its pin: a short length of dark wood fading out at both ends
  const LH = 440;   // the handle's length to the fork
  { const fm = 'lvf' + C.id_(), a = M([LH + 10, 120]), b = M([LH + 70, -120]);
    C.def(`<linearGradient id="${fm}g" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.3" stop-color="#fff" stop-opacity="1"/><stop offset="0.7" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${fm}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="url(#${fm}g)"/></mask>`);
    C.raw(`<g mask="url(#${fm})">`);
    const tl = [[LH + 20, 130], [LH + 20, -130], [LH + 64, -130], [LH + 64, 130]];
    C.cel(D(tl), '#5c412e', { w: 2.6, hatch: 0.15, tone: 0.12 });
    for (const yy of [-90, -40, 20, 70]) C.raw(`<path d="${D([[LH + 28, yy], [LH + 56, yy + 6]], false)}" stroke="#3a281c" stroke-width="1.2" opacity="0.6"/>`);
    C.raw(`<path d="${D([[LH + 22, -130], [LH + 22, 130]], false)}" stroke="#a88a66" stroke-width="1.6" opacity="0.7"/>`);
    C.raw('</g>');
    rivet([LH + 40, -8], 9);   // the iron pin through the tiller's side
  }
  // ---- the claws: a pair of flat curved arms hinged on the pivot (through the fork's cheeks, a little behind its end),
  // reaching forward and round, each ending in a hook that comes down behind the string
  const PV = [LH - 34, 0];
     // where the hooks hold the string
  const claw = (dy, dark) => { const cl = [[PV[0], PV[1] + dy], [PV[0] + 55, dy - 40], [PV[0] + 120, dy - 54], [PV[0] + 165, dy - 40], [PV[0] + 184, dy - 12], [PV[0] + 176, dy + 12]];
    bar(cl, [36, 34, 30, 26, 21, 16], dark ? 8 : 11, { dents: 2, seed: dark ? 3 : 4 });
    if (dark) { const c = cl.map(M); C.raw(`<path d="${Dc(c, false)}" stroke="#000" stroke-width="18" fill="none" opacity="0.25" stroke-linecap="round"/>`); }
    return cl; };
  claw(-16, true);
  // the string: a short taut length crossing under the hooks, whipped, fading out at both ends
  { const a = M([LH + 160, -170]), b = M([LH + 150, 190]), sm = 'lvs' + C.id_();
    C.def(`<linearGradient id="${sm}g" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.25" stop-color="#fff" stop-opacity="1"/><stop offset="0.75" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${sm}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="url(#${sm}g)"/></mask>`);
    // pulled back into a shallow V by the hooks
    const v = M([LH + 144, 0]), pts = [a, v, b];
    C.raw(`<g mask="url(#${sm})"><path d="${Dc(pts, false)}" stroke="#2e2416" stroke-width="12" fill="none" stroke-linejoin="round"/><path d="${Dc(pts, false)}" stroke="#cbbd98" stroke-width="8.5" fill="none" stroke-linejoin="round"/>`);
    for (let i = 1; i < 26; i++) { const t = i / 26, seg = t < 0.5 ? [a, v, t * 2] : [v, b, t * 2 - 1], q = [seg[0][0] + (seg[1][0] - seg[0][0]) * seg[2], seg[0][1] + (seg[1][1] - seg[0][1]) * seg[2]], d = [seg[1][0] - seg[0][0], seg[1][1] - seg[0][1]], l = Math.hypot(d[0], d[1]), nn = [-d[1] / l * 4.5, d[0] / l * 4.5], tg = [d[0] / l * 2.5, d[1] / l * 2.5];
      C.raw(`<path d="M${f(q[0] - nn[0] - tg[0])},${f(q[1] - nn[1] - tg[1])}L${f(q[0] + nn[0] + tg[0])},${f(q[1] + nn[1] + tg[1])}" stroke="#6a5a3a" stroke-width="1.3" opacity="0.8"/>`); }
    C.raw(`<path d="${Dc(pts.map(p => [p[0] - 1.5, p[1] - 2]), false)}" stroke="#f4ead0" stroke-width="2" fill="none" opacity="0.7"/></g>`); }
  // ---- the handle: a long flat hammered bar, its grip end rolled into an eye, widening into the cloven fork
  const hcl = [], hw = []; for (let i = 0; i <= 12; i++) { const t = i / 12; hcl.push([40 + (LH - 60) * t, 6 * Math.sin(t * 2.4)]); hw.push(42 + 22 * t * t); }
  bar(hcl, hw, 13, { dents: 7, seed: 7 });
  // the eye at the grip end: a ring of the same bar, its hole dark
  { const c = M([22, 0]); C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="32" ry="26" transform="rotate(${f(th * 180 / Math.PI)} ${f(c[0])} ${f(c[1])})" fill="${IRON}" stroke="${INK}" stroke-width="2.8"/><ellipse cx="${f(c[0] + 1)}" cy="${f(c[1] + 1)}" rx="14" ry="10" transform="rotate(${f(th * 180 / Math.PI)} ${f(c[0])} ${f(c[1])})" fill="#141210" stroke="${INK}" stroke-width="1.6"/><path d="M${f(c[0] - 20)},${f(c[1] - 8)}A24,19 0 0 1 ${f(c[0] + 18)},${f(c[1] - 14)}" stroke="${EDGE}" stroke-width="2.2" fill="none" opacity="0.85"/>`); }
  // the fork: the bar splits into two cheeks curving down at their tips into notches that bear on the pin
  for (const [dy, t] of [[-24, 10], [24, 13]]) bar([[LH - 60, dy * 0.6], [LH - 20, dy], [LH + 14, dy * 1.05], [LH + 36, dy * 0.8 + 6]], [28, 26, 23, 20], t, { dents: 1, seed: 11 + dy });
  rivet(PV, 11);
  // the near claw arm over everything, its hook over the string
  claw(16, false);
  rivet([PV[0], PV[1] + 16], 9);
  return C.svg();
};
