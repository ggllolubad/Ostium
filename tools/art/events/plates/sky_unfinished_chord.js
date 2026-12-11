'use strict';
// The Unfinished Chord (Torn Sky): six weathered stone angels in a half circle, heads lifted, mouths open in song; five
// have a faint gold light in their throats (they are holy, so gold is allowed), the sixth is dark, silent and cracked.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('sky_unfinished_chord', { room: 'sky_choir', crop: { cx: 0.42, zoom: 1.35, cy: 0.45, dim: 0.55 }, light: '#f0d890' });
  C.floor(820, '#1e1a16');
  // the half circle: three at the back, two nearer at the left, and the silent one nearest us at the right
  const ring = [[560, 720, 0.6, true, 6], [760, 730, 0.62, true, -6], [360, 760, 0.7, true, 10], [180, 900, 0.88, true, 14], [980, 760, 0.68, true, -12], [860, 1050, 1.02, false, -16]].sort((a, b) => a[1] - b[1]);
  const angel = (x, y, k, sing, tilt) => {
    const stone = sing ? '#9a958a' : '#5a5650', dk = sing ? '#6a665e' : '#3a3834', P = (px, py) => [x + px * k, y + py * k];
    const cel = (pts, col, kk, t = 0.6, o = {}) => C.cel(smooth(pts, true, t), col, Object.assign({ w: 5.5, shadow: F.crescent(pts, kk * k, undefined, t), hatch: 0.25, rim: [-4, -4], rimW: 6 }, o));
    C.shadowAt(x, y + 4, 150 * k, 18 * k, 0.6);
    // the wings, tall, folded up behind, their tips over the head; rows of feathers scalloped down them
    for (const sx of [-1, 1]) { const w = [P(sx * 30, -430), P(sx * 110, -640), P(sx * 160, -600), P(sx * 170, -420), P(sx * 140, -240), P(sx * 90, -150), P(sx * 50, -260)];
      cel(w, dk, 30, 0.55);
      for (let r = 0; r < 4; r++) { let d = ''; for (let i = 0; i < 3; i++) { const a = P(sx * (60 + i * 32), -540 + r * 90 + i * 10), b2 = P(sx * (92 + i * 32), -540 + r * 90 + i * 10); d += `M${f(a[0])},${f(a[1])}Q${f((a[0] + b2[0]) / 2)},${f(a[1] + 26 * k)} ${f(b2[0])},${f(b2[1])}`; } C.line(d, { w: 2.5, col: '#1e1c18', op: 0.7 }); } }
    // the plinth
    cel([P(-110, -40), P(110, -40), P(110, 0), P(-110, 0)], '#4a4640', 10, 0.2);
    // the robe: shoulders, a girdle, the skirt falling in folds to the plinth
    const robe = [P(-70, -420), P(-80, -360), P(-60, -280), P(-90, -40), P(90, -40), P(60, -280), P(80, -360), P(70, -420), P(0, -436)];
    cel(robe, stone, 40);
    for (let i = 0; i < 4; i++) C.line(`M${f(P(-48 + i * 32, -270)[0])},${f(P(0, -270)[1])}q${f(6 * k)},${f(110 * k)} ${f((-10 + i * 6) * k)},${f(226 * k)}`, { w: 2.5, col: '#1e1c18', op: 0.6 });
    C.line(`M${f(P(-60, -284)[0])},${f(P(0, -284)[1])}L${f(P(60, -284)[0])},${f(P(0, -284)[1])}`, { w: 6, col: '#1e1c18', op: 0.6 });
    // the arms in their sleeves, bent, the hands together at the breast
    for (const sx of [-1, 1]) { const sh = P(sx * 66, -400), el = P(sx * 74, -300), ha = P(sx * 8, -340);
      for (const pts of [F.limb(sh, el, 24 * k, 22 * k), F.limb(el, ha, 22 * k, 18 * k)]) cel(pts, stone, 10, 0.7); }
    cel([P(-16, -330), P(-10, -380), P(0, -392), P(10, -380), P(16, -330), P(0, -320)], stone, 6, 0.6);
    // the head lifted back, the face turned up: curls of stone hair, the lids worn shut, the mouth open on its note
    C.g(`rotate(${tilt} ${f(P(0, -470)[0])} ${f(P(0, -470)[1])})`, () => {
      const hd = [P(-40, -470), P(-36, -516), P(0, -534), P(36, -516), P(40, -470), P(28, -430), P(0, -418), P(-28, -430)];
      cel(hd, stone, 14, 0.7);
      for (let i = 0; i < 7; i++) { const c = P(-36 + i * 12, -520 + Math.abs(i - 3) * 5); C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(9 * k)}" fill="${dk}" stroke="#1e1c18" stroke-width="2.5"/>`); }
      C.line(`M${f(P(-24, -478)[0])},${f(P(0, -478)[1])}q${f(10 * k)},${f(6 * k)} ${f(18 * k)},0M${f(P(6, -478)[0])},${f(P(0, -478)[1])}q${f(10 * k)},${f(6 * k)} ${f(18 * k)},0`, { w: 2.6, col: '#1e1c18' });
      const m = P(0, -444);
      if (sing) { C.glow(m[0], m[1], 70 * k, '#f0c860', 0.9); C.raw(`<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(11 * k)}" ry="${f(14 * k)}" fill="#e8c060" stroke="${INK}" stroke-width="3"/><ellipse cx="${f(m[0])}" cy="${f(m[1] + 2 * k)}" rx="${f(5 * k)}" ry="${f(7 * k)}" fill="#fff4c8"/>`); }
      else C.raw(`<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(12 * k)}" ry="${f(15 * k)}" fill="#3a3a3c" stroke="${INK}" stroke-width="4"/><path d="M${f(m[0] - 8 * k)},${f(m[1] - 6 * k)}l${f(16 * k)},${f(12 * k)}M${f(m[0] + 8 * k)},${f(m[1] - 6 * k)}l${f(-16 * k)},${f(12 * k)}" stroke="#1a1a1c" stroke-width="2.5"/>`);
    });
    if (sing) { C.lightPool(P(0, -444)[0], P(0, -444)[1], 160 * k, '#f0c860', 0.25); }
    else { // the crack running down it from the crown to the plinth, chips fallen at its foot; its mouth stopped with lead
      C.raw(`<path d="M${f(P(14, -534)[0])},${f(P(0, -534)[1])}l${f(-14 * k)},${f(60 * k)}l${f(20 * k)},${f(50 * k)}l${f(-30 * k)},${f(110 * k)}l${f(18 * k)},${f(120 * k)}l${f(-24 * k)},${f(150 * k)}" stroke="${INK}" stroke-width="${f(6 * k + 1)}" fill="none"/>`);
      for (let i = 0; i < 7; i++) C.raw(`<path d="M${f(x - 80 * k + C.r() * 160 * k)},${f(y - 6)}l${f(12 + C.r() * 14)},${f(-8)}l${f(6)},${f(12)}Z" fill="#5a5650" stroke="${INK}" stroke-width="2"/>`); }
  };
  for (const [x, y, s2, sing, tilt] of ring) angel(x, y, s2, sing, tilt);
  // the five notes: faint gold threads of light from the singing mouths meeting in the air over the ring
  C.haze(600, 200, 900, 200, '#f0d890', 0.15);
  C.safe('silent one', 860, 500);
  return C.svg();
};
