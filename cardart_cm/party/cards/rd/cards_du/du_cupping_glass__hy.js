'use strict';
// Cupping Glass. Chain: the foe bleeds from a cut on its chest -> the duelist, down on one knee, sets a cupping glass
// over the cut, mouth first, and holds it there by its domed end in his fist: a round-bellied glass bell with a thick
// rolled rim, the rim pressed into the foe -> the glass draws: the foe's body is sucked up domed into the bell and its
// blood is pulled out of the cut and pools in the bottom of the bell (the more the foe bleeds, the more it draws: Heal
// for the hero who needs it); a little escapes under the rim and runs down the foe. Drawn here (the library cut-out is a
// flat jar), after the card's own object.
// Anchor: his fist (rig hand box): the bell's domed end sits in it and its axis runs on from his forearm; the foe is
// placed FROM the bell's mouth (D.foeTo: its front edge meets the rim). Layers: foe, escaped blood, bell's inside
// (drawn flesh, cut, pooled blood), glass, rim, hero, his hand again over the dome's crown.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('du_cupping_glass', { land: [700, 330] });
  const pose = { torso: 14, head: -6, upperarm_n: -50, forearm_n: -8, hand_n: 0, upperarm_f: -100, forearm_f: 0, thigh_n: -75, shin_n: 85, thigh_f: -5, shin_f: 95, cape: -16 };
  const O = { at: [300, 456], scale: 1.08, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O));
  const el = R.J('forearm_n'), wr = R.J('hand_n'), u0 = D.norm([wr[0] - el[0], wr[1] - el[1]]), knuck = R.most('hand_n', u0);
  // the foe's front edge, measured from its own outline (drawn at x 0): the bell's axis is set square to that edge
  // where the mouth meets it, and the foe is then placed so its edge lies just inside the rim
  const hb = R.bbox('hand_n'), fc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2], L = 190, k = 0.74, feet = 640, fh = 578;
  const m0 = hy.foe(C, 'stand', { at: [0, feet], h: fh, measure: true }), pg0 = D.foePoly(m0), ex = y => D.spanAt(pg0, y)[0];
  let a = D.deg(u0), ug, ng, top, mouth;
  for (let it = 0; it < 3; it++) { const ar = a * Math.PI / 180; ug = [Math.cos(ar), Math.sin(ar)]; ng = [-ug[1], ug[0]];
    top = [fc[0] - ug[0] * 10, fc[1] - ug[1] * 10]; mouth = [top[0] + ug[0] * L * k, top[1] + ug[1] * L * k];   // the domed end sits in the middle of his fist
    a = D.deg([50, -(ex(mouth[1] + 25) - ex(mouth[1] - 25))]); }
  const F = hy.foe(C, 'stand', { at: [mouth[0] - ex(mouth[1]) - 4, feet], h: fh });
  P.ground(C, 290, 200); P.ground(C, F.outline[0][0] + 90, 150);
  // the bell's profile (local: x along the axis from the dome to the mouth, y across it)
  const rOf = x => x < 52 ? 80 * Math.sqrt(Math.max(0, 1 - Math.pow((52 - x) / 52, 2))) : x < 124 ? 80 + 7 * Math.sin(Math.PI * (x - 52) / 72) : 80 - (x - 124) * 0.22;
  const top_ = [], bot_ = []; for (let i = 0; i <= 24; i++) { const x = L * i / 24, r = rOf(x); top_.push([x, -r]); bot_.push([x, r]); }
  const out = [...top_, ...bot_.slice().reverse()], toC = q => [top[0] + (ug[0] * q[0] + ng[0] * q[1]) * k, top[1] + (ug[1] * q[0] + ng[1] * q[1]) * k], outC = out.map(toC);
  // a little blood escaped under the rim, running down the foe
  P.blood(C, toC([L + 6, rOf(L) - 2]), 6, { runs: 2, run: 40, fleck: 0 });
  const cid = 'cg' + C.id_(); C.def(`<clipPath id="${cid}"><path d="M${outC.map(q => `${f(q[0])},${f(q[1])}`).join('L')}Z"/></clipPath>`);
  K.lit(C, () => {
    // inside the bell: the dark far wall, the foe's body domed up into the mouth, the drawn blood pooled level at the bottom
    C.raw(`<g clip-path="url(#${cid})">`);
    C.raw(`<path d="M${outC.map(q => `${f(q[0])},${f(q[1])}`).join('L')}Z" fill="#2a3436" opacity="0.55"/>`);
    const dome = [[L + 4, -60], [L - 30, -48], [L - 52, -10], [L - 46, 30], [L - 24, 56], [L + 4, 62]].map(toC);
    C.raw(`<path d="${smooth(dome, true, 0.6)}" fill="#1c140e" stroke="${C.pal[3]}" stroke-width="2.2" stroke-opacity="0.7"/>`);
    D.gash(C, [toC([L - 30, -22]), toC([L - 44, 0]), toC([L - 34, 24])], 6, { well: false });
    D.bloodRun(C, [toC([L - 42, 6]), toC([L - 40, 40]), toC([L - 30, 60])], 4, 3, { bead: false });
    const ys = Math.max(...outC.map(q => q[1])) - 44 * k, pool = D.below(outC, ys);
    C.raw(`<path d="M${pool.map(q => `${f(q[0])},${f(q[1])}`).join('L')}Z" fill="#7a0c08"/><path d="M${pool.map(q => `${f(q[0])},${f(q[1] + 6)}`).join('L')}Z" fill="#3a0402" opacity="0.5"/>`);
    const xs = pool.filter(q => Math.abs(q[1] - ys) < 0.5).map(q => q[0]); if (xs.length > 1) C.line(`M${f(Math.min(...xs) + 6)},${f(ys + 2)}L${f(Math.max(...xs) - 6)},${f(ys + 2)}`, { w: 3, col: '#e8907a', op: 0.9 });
    for (const [x, y, r] of [[L - 60, 20, 5], [L - 90, 30, 3.5], [L - 40, 40, 4]]) { const q = toC([x, y]); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r * 0.7)}" fill="none" stroke="#f0c8c0" stroke-width="1.3" opacity="0.8"/>`); }
    C.raw('</g>');
    // the glass itself: a pale tint, refraction brightening the lower wall, the far wall's edge dark, a bright catch-light
    C.raw(`<path d="M${outC.map(q => `${f(q[0])},${f(q[1])}`).join('L')}Z" fill="#c8dce0" opacity="0.18" stroke="#1a2628" stroke-width="3.5"/>`);
    const band = (y0, y1, x0, x1) => { const A = [], B = []; for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10, r = rOf(x); A.push(toC([x, y0 * r])); B.push(toC([x, y1 * r])); } return `M${[...A, ...B.reverse()].map(q => `${f(q[0])},${f(q[1])}`).join('L')}Z`; };
    C.raw(`<path d="${band(-0.98, -0.8, 8, L - 6)}" fill="#0e1618" opacity="0.5"/><path d="${band(0.62, 0.86, 30, L - 20)}" fill="#e8f4f6" opacity="0.28"/>`);
    const hl = [toC([30, -40]), toC([70, -58]), toC([120, -60])]; C.raw(`<path d="M${f(hl[0][0])},${f(hl[0][1])}Q${f(hl[1][0])},${f(hl[1][1])} ${f(hl[2][0])},${f(hl[2][1])}" stroke="#ffffff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    const hp = toC([54, -32]); C.raw(`<circle cx="${f(hp[0])}" cy="${f(hp[1])}" r="3.4" fill="#ffffff" opacity="0.9"/>`);
    // the thick rolled rim, an ellipse seen side-on, pressed into the foe
    P.at(C, mouth, a, k, C2 => { const r = rOf(L); C2.raw(`<ellipse cx="0" cy="0" rx="10" ry="${f(r + 4)}" fill="none" stroke="#1a2628" stroke-width="14"/><ellipse cx="0" cy="0" rx="10" ry="${f(r + 4)}" fill="none" stroke="#b8ccd0" stroke-width="8"/><path d="M-6,${f(-r + 6)}A10,${f(r)} 0 0,0 -6,${f(r * 0.2)}" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.85"/>`); });
    R.draw();
    // he holds it by its domed end: the dome's crown lies in his palm and his hand is drawn again over it
    D.only(C, 'duelist', pose, O, ['hand_n']); });
  return C.svg();
};
