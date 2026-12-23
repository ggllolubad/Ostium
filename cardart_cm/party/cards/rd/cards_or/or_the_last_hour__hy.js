'use strict';
// Last Light (or_the_last_hour; first drawing 2026-12, repaired by OT, 2026-12-23). The Chronomancer closes her fist on the clock at her breast -> the great clock-window of the hall stops: every hand stands on the same hour, a star of cracks in the glass -> behind it the sun stays a sliver on the hills, and the last light of the day lies on the floor and on her, as long as she says.
// Anchor: the window (centre W, radius RW). Layers: wall -> window (reveal, sky, sun, panes, tracery, hands, cracks) -> floor, pool of light -> beam -> her shadow -> her.
const T = require('../parts_ort'), K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_the_last_hour', W = [790, 214], RW = 176, C = hy.card(id, { land: W }); P.inkDefs(C);
  const yb = 452;
  O.wall(C, yb, W, { lf: W, col: '#6e665c', lr: 760, warm: 0.42 });
  const g = O.g, D = O.D, r = C.r, pol = (a, R2, c = W) => [c[0] + Math.cos(a) * R2, c[1] + Math.sin(a) * R2];
  // ---- the window
  { const sid = 'lsky' + C.id_(), cid = 'lwin' + C.id_(), hor = W[1] + RW * 0.42, sun = [W[0] - RW * 0.32, hor];
    C.def(`<linearGradient id="${sid}" x1="0" y1="${g(W[1] - RW)}" x2="0" y2="${g(hor)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3a2238"/><stop offset="0.45" stop-color="#8a3a32"/><stop offset="0.8" stop-color="#e2742a"/><stop offset="1" stop-color="#ffc25a"/></linearGradient><clipPath id="${cid}"><circle cx="${g(W[0])}" cy="${g(W[1])}" r="${g(RW)}"/></clipPath>`);
    // the reveal: a ring of wedge-shaped stones round the opening, the inner edge lit by the sun, the outer joints dark
    const n = 16; let s = '';
    for (let i = 0; i < n; i++) { const a0 = i / n * 2 * Math.PI + 0.02, a1 = (i + 1) / n * 2 * Math.PI - 0.02, q = [pol(a0, RW + 4), pol(a0, RW + 46), pol((a0 + a1) / 2, RW + 48), pol(a1, RW + 46), pol(a1, RW + 4)], tn = 0.85 + r() * 0.3;
      s += `<path d="${D(q, true)}" fill="#7a7064" stroke="#140c08" stroke-width="3" stroke-linejoin="round"/><path d="${D(q, true)}" fill="${r() < 0.5 ? '#fff0d8' : '#100806'}" opacity="${g(Math.abs(tn - 1) * 1.2)}"/>`;
      s += `<path d="${D([pol(a0 + 0.03, RW + 10), pol(a1 - 0.03, RW + 10)])}" stroke="#ffcf8a" stroke-width="3" opacity="${g(0.35 + 0.35 * Math.max(0, Math.cos((a0 + a1) / 2 - 2.2)))}" fill="none"/>`; }
    C.raw(s);
    // the sky behind the glass: dusk above, the glow on the horizon, the sun's last sliver on the hills
    s = `<g clip-path="url(#${cid})"><rect x="${g(W[0] - RW)}" y="${g(W[1] - RW)}" width="${g(RW * 2)}" height="${g(RW * 2)}" fill="url(#${sid})"/>`;
    s += `<circle cx="${g(sun[0])}" cy="${g(sun[1])}" r="120" fill="#ffb24a" opacity="0.5" filter="url(#soft)"/><circle cx="${g(sun[0])}" cy="${g(sun[1])}" r="44" fill="#fff0b0"/><circle cx="${g(sun[0])}" cy="${g(sun[1])}" r="38" fill="#fffbe6"/>`;
    for (const [dy, w2, op] of [[-60, 210, 0.5], [-92, 150, 0.4], [-30, 260, 0.35]]) s += `<path d="M${g(W[0] - w2)},${g(hor + dy)} q${g(w2 * 0.6)},-8 ${g(w2 * 1.3)},2 t${g(w2 * 0.8)},-3" stroke="#3a1c26" stroke-width="7" fill="none" opacity="${op}" stroke-linecap="round"/>`;
    const hills = [[W[0] - RW - 10, hor + 6]]; for (let i = 0; i <= 12; i++) { const x = W[0] - RW + i * RW * 2 / 12; hills.push([x, hor + 4 - Math.max(0, Math.sin(i * 0.9 + 1.2)) * 26 - r() * 6 + (Math.abs(x - sun[0]) < 50 ? 8 : 0)]); }
    hills.push([W[0] + RW + 10, hor + 6], [W[0] + RW + 10, W[1] + RW + 10], [W[0] - RW - 10, W[1] + RW + 10]);
    s += `<path d="${D(hills, true)}" fill="#1a0e14"/><path d="${D(hills.slice(0, 14))}" stroke="#ff9a40" stroke-width="1.6" fill="none" opacity="0.6"/>`;
    // the panes: a faint tint of old glass in each, a little different each, with a sheen
    for (let i = 0; i < 12; i++) { const a0 = (i - 3) / 12 * 2 * Math.PI, a1 = a0 + Math.PI / 6, q = [W, ...[0, 0.25, 0.5, 0.75, 1].map(k => pol(a0 + (a1 - a0) * k, RW))];
      s += `<path d="${D(q, true)}" fill="${['#ffd8a0', '#e8b8a0', '#f0e0c0'][i % 3]}" opacity="${g(0.06 + r() * 0.08)}"/>`; }
    s += `<path d="M${g(W[0] - RW * 0.8)},${g(W[1] - RW * 0.3)} Q${g(W[0] - RW * 0.4)},${g(W[1] - RW * 0.85)} ${g(W[0] + RW * 0.2)},${g(W[1] - RW * 0.92)}" stroke="#fff6e6" stroke-width="10" fill="none" opacity="0.12" stroke-linecap="round"/></g>`;
    C.raw(s);
    // the tracery: an iron chapter ring with its twelve hour bars, the spokes (lead cames) from a small inner ring
    s = ''; const ink = '#120a08', iron = '#3a3430';
    const ringP = (R2, w2) => `<circle cx="${g(W[0])}" cy="${g(W[1])}" r="${g(R2)}" fill="none" stroke="${ink}" stroke-width="${g(w2 + 4)}"/><circle cx="${g(W[0])}" cy="${g(W[1])}" r="${g(R2)}" fill="none" stroke="${iron}" stroke-width="${g(w2)}"/><path d="M${g(pol(-2.6, R2 - w2 * 0.25)[0])},${g(pol(-2.6, R2 - w2 * 0.25)[1])} A${g(R2 - w2 * 0.25)},${g(R2 - w2 * 0.25)} 0 0 1 ${g(pol(-0.6, R2 - w2 * 0.25)[0])},${g(pol(-0.6, R2 - w2 * 0.25)[1])}" stroke="#d8b890" stroke-width="1.6" fill="none" opacity="0.7"/>`;
    for (let i = 0; i < 12; i++) { const a = (i - 3) / 12 * 2 * Math.PI, p0 = pol(a, RW * 0.3), p1 = pol(a, RW * 0.86); s += `<path d="${D([p0, p1])}" stroke="${ink}" stroke-width="5.5"/><path d="${D([p0, p1])}" stroke="#4a403a" stroke-width="2.4"/>`; }
    s += ringP(RW * 0.86, 12) + ringP(RW * 0.3, 8) + ringP(RW - 3, 7);
    for (let i = 0; i < 12; i++) { const a = (i - 3) / 12 * 2 * Math.PI, b0 = pol(a, RW * 0.86 - 2), b1 = pol(a, RW * 0.98), wide = i % 3 === 0 ? 11 : 6;
      s += `<path d="${D([b0, b1])}" stroke="${ink}" stroke-width="${wide + 4}"/><path d="${D([b0, b1])}" stroke="#8a6a3a" stroke-width="${wide}"/><path d="${D([b0, b1])}" stroke="#e2c084" stroke-width="1.4" opacity="0.6" transform="translate(-1.5,-1.5)"/>`; }
    C.raw(s);
    // the hands: hour, minute and the thin second hand, all standing on the same hour (the eleventh), stacked
    const ah = -90 - 30, hand = (L, w2, spade) => { const u = [Math.cos(ah * Math.PI / 180), Math.sin(ah * Math.PI / 180)], nn = [-u[1], u[0]], tip = [W[0] + u[0] * L, W[1] + u[1] * L], tail = [W[0] - u[0] * L * 0.18, W[1] - u[1] * L * 0.18];
      const q = [[tail[0] + nn[0] * w2 * 0.6, tail[1] + nn[1] * w2 * 0.6], [W[0] + nn[0] * w2, W[1] + nn[1] * w2], [tip[0] - u[0] * (spade ? 26 : 0) + nn[0] * w2 * 0.35, tip[1] - u[1] * (spade ? 26 : 0) + nn[1] * w2 * 0.35]];
      let pth = q.concat(spade ? [[tip[0] - u[0] * 30 + nn[0] * 11, tip[1] - u[1] * 30 + nn[1] * 11], tip, [tip[0] - u[0] * 30 - nn[0] * 11, tip[1] - u[1] * 30 - nn[1] * 11]] : [tip]).concat(q.slice().reverse().map(p => { const d = [p[0] - W[0], p[1] - W[1]], al = d[0] * u[0] + d[1] * u[1], pr = [W[0] + u[0] * al, W[1] + u[1] * al]; return [2 * pr[0] - p[0], 2 * pr[1] - p[1]]; }));
      return `<path d="${D(pth, true)}" fill="#1e2430" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="${D([W, [tip[0] - u[0] * 8, tip[1] - u[1] * 8]])}" stroke="#8a9ab8" stroke-width="1.2" opacity="0.7" transform="translate(${g(-nn[0] * w2 * 0.3)},${g(-nn[1] * w2 * 0.3)})"/>`; };
    C.raw(hand(RW * 0.82, 6, false) + hand(RW * 0.56, 9, true) + hand(RW * 0.9, 2.2, false) + `<circle cx="${g(W[0])}" cy="${g(W[1])}" r="14" fill="#6a5432" stroke="${ink}" stroke-width="3"/><circle cx="${g(W[0] - 3)}" cy="${g(W[1] - 3)}" r="4" fill="#e8cc90"/>`);
    // the crack: struck low at the right of the hub: a star of fine rays, a few chords between them, clipped to the glass
    { C.raw(`<g clip-path="url(#${cid})">`); T.starCrack(C, pol(0.5, RW * 0.58), RW * 0.62, { n: 8, seed: 8, dark: '#ffe8c0', lite: '#4a1c10', w: 1.7, chords: 0 }); C.raw('</g>'); }
    // the bloom: the low sun's glow spilling into the hall round the window
    C.raw(`<circle cx="${g(W[0])}" cy="${g(W[1])}" r="${g(RW + 70)}" fill="#ffb060" opacity="0.14" filter="url(#soft)"/>`); }
  // ---- the floor, and the window's light thrown down on it: the circle squashed along the beam, its spokes in shadow
  const FL = O.flags(C, yb, { vp: [W[0], -300], lp: [370, 520], lr: 420, col: '#5c544c', lop: 0.4 });
  const PC = [370, 506], PR = [230, 40];
  { const pid = 'lpool' + C.id_(); C.def(`<radialGradient id="${pid}"><stop offset="0" stop-color="#ffc070" stop-opacity="0.8"/><stop offset="0.75" stop-color="#ffa050" stop-opacity="0.5"/><stop offset="1" stop-color="#ff9040" stop-opacity="0"/></radialGradient>`);
    C.raw(`<ellipse cx="${g(PC[0])}" cy="${g(PC[1])}" rx="${g(PR[0] * 1.15)}" ry="${g(PR[1] * 1.3)}" fill="url(#${pid})"/><ellipse cx="${g(PC[0])}" cy="${g(PC[1])}" rx="${g(PR[0] * 0.8)}" ry="${g(PR[1] * 0.8)}" fill="#ffd090" opacity="0.18"/>`); let s = '';
    for (let i = 0; i < 12; i++) { const a = (i - 3) / 12 * 2 * Math.PI, p1 = [PC[0] + Math.cos(a) * PR[0] * 0.86, PC[1] + Math.sin(a) * PR[1] * 0.86], p0 = [PC[0] + Math.cos(a) * PR[0] * 0.3, PC[1] + Math.sin(a) * PR[1] * 0.3]; s += `<path d="${D([p0, p1])}" stroke="#1a0c08" stroke-width="3" opacity="0.32"/>`; }
    s += `<ellipse cx="${g(PC[0])}" cy="${g(PC[1])}" rx="${g(PR[0] * 0.86)}" ry="${g(PR[1] * 0.86)}" fill="none" stroke="#1a0c08" stroke-width="5" opacity="0.3"/>`;
    // the stacked hands' shadow in the pool, on the eleventh spoke
    { const a = (11 - 3) / 12 * 2 * Math.PI, p1 = [PC[0] + Math.cos(a) * PR[0] * 0.8, PC[1] + Math.sin(a) * PR[1] * 0.8]; s += `<path d="${D([PC, p1])}" stroke="#1a0c08" stroke-width="6" opacity="0.4" stroke-linecap="round"/>`; }
    C.raw(`<g filter="url(#soft)">${s}</g>`);
    // the beam itself: from the window down to the pool, very faint, motes in it
    const bid = 'lbeam' + C.id_(); C.def(`<linearGradient id="${bid}" x1="${g(W[0])}" y1="${g(W[1])}" x2="${g(PC[0])}" y2="${g(PC[1])}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc070" stop-opacity="0.3"/><stop offset="1" stop-color="#ffc070" stop-opacity="0.12"/></linearGradient>`);
    C.raw(`<path d="${D([pol(-2.2, RW), pol(0.9, RW), [PC[0] + PR[0], PC[1]], [PC[0] - PR[0], PC[1]]], true)}" fill="url(#${bid})" filter="url(#soft)"/>`);
    for (let i = 0; i < 26; i++) { const t = r(), p = O.lerp(W, PC, t), q = [p[0] + (r() - 0.5) * 300 * (0.4 + t), p[1] + (r() - 0.5) * 40]; C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="${g(0.8 + r() * 1.4)}" fill="#ffe8b8" opacity="${g(0.3 + r() * 0.4)}"/>`); } }
  // ---- the Chronomancer, standing in the pool, head lifted to the window: one fist closed on the clock at her breast, the other hand open at her side
  const sc0 = 0.8, at = [PC[0] - 24, PC[1] + 6 - 300 * sc0], o = { cls: 'oracle_chronomancer', at, scale: sc0, torso: -4, head: -20, lit: { dx: 5, dy: 3, rim: '#ffd090' } }, clk = T.Q.seer(C, o, {}).P('torso', [320.5, 362.5]);
  const mk = () => T.Q.seer(C, o, { n: { to: [clk[0] + 8, clk[1] + 12], hand: 'fist', abs: -52, dir: [-0.4, 1] }, f: { to: [at[0] + 118, at[1] + 34], hand: 'open', abs: 66, dir: [-0.3, 1], side: 1 } });
  { const F = [at[0], PC[1] + 6], n0 = C.body.length; mk().draw(); const b = C.body.splice(n0).join(''), fid = 'lflat' + C.id_(); C.def(`<filter id="${fid}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="1100"><feColorMatrix values="0 0 0 0 0.05 0 0 0 0 0.02 0 0 0 0 0.02 0 0 0 1.6 -0.8"/><feGaussianBlur stdDeviation="2.5"/></filter>`);
    C.raw(`<g opacity="0.72" transform="translate(${g(F[0])},${g(F[1])}) matrix(1,0,0.5,-0.42,0,0) translate(${g(-F[0])},${g(-F[1])})"><g filter="url(#${fid})">${b}</g></g>`); }
  mk().draw();
  return C.svg();
};
