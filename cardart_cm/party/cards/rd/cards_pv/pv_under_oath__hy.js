'use strict';
// Under Oath. Stance PRESS (new): his far arm reaching over and down, fist pressing a hand onto a book; near arm low.
// Mirrored, medium-close, cropped at the knees; the foe at the left, cropped.
// Chain: a lectern stands between them, a thick closed Bible on its desk (iron corners, two straps with clasps, a
// tooled cover with the order's door in relief) -> the foe has its gauntleted hand flat on the cover, fingers splayed
// -> his far fist presses down on the back of its hand, holding it there (the oath).
// Anchors: the book on the measured desk; the foe's arm through its measured shoulder to the book; his far fist reached
// onto the back of the foe's measured hand.
// Layers: lectern post -> desk -> book -> foe -> foe arm + gauntlet -> him -> his far fist over -> contact shadow.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_under_oath', { land: [560, 260] });
  P.inkDefs(C);
  const wood = { base: '#5a3c26', dark: '#24140a', lite: '#8a6444', edge: '#b88a60' };
  // the lectern: a post on a foot, a sloped desk with a lip
  A.fbar(C, [[566, 420], [570, 640]], 46, { pal: wood, t: 10, grain: 4, seed: 2 });
  const desk = [[330, 262], [820, 232], [852, 438], [306, 476]];
  C.raw(`<path d="M${[desk[3], desk[2], [desk[2][0], desk[2][1] + 18], [desk[3][0], desk[3][1] + 18]].map(p => p.join(',')).join('L')}Z" fill="#2e1e10" stroke="${INK}" stroke-width="2.6"/><path d="M${desk.map(p => p.join(',')).join('L')}Z" fill="#6a4a30" stroke="${INK}" stroke-width="3"/><path d="M${desk[0].join(',')}L${desk[1].join(',')}" stroke="#b88a60" stroke-width="2.4"/>`);
  // ---- the Bible, closed, seen well from above: the top board overhangs a cream page block that shows along the near
  // and right (fore-) edges with fine page lines; the lower board a dark strip under it; a rounded spine with raised
  // bands on the left; metal corners; tooled border and the door in relief on the cover; two clasps on the fore-edge
  const bt = [[400, 226], [770, 204], [806, 392], [370, 424]], th = 30;
  const Bp = (u, v) => A.lerp2(A.lerp2(bt[0], bt[1], u), A.lerp2(bt[3], bt[2], u), v);
  const dn = p => [p[0], p[1] + th], In = (u, v) => Bp(u, v);
  // lower board (dark strip at the very bottom), then the page block between the boards on the near and right sides
  const pb = [Bp(0.02, 0.985), Bp(0.985, 0.985), Bp(0.985, 0.02)];
  C.raw(`<path d="M${[bt[3], bt[2], bt[1], dn(bt[1]), dn(bt[2]), dn(bt[3])].map(p => f(p[0] + 2) + ',' + f(p[1] + 4)).join('L')}Z" fill="#26140c" stroke="${INK}" stroke-width="2.6"/>`);
  C.raw(`<path d="M${[pb[0], pb[1], pb[2], dn(pb[2]), dn(pb[1]), dn(pb[0])].map(p => f(p[0]) + ',' + f(p[1] - 2)).join('L')}Z" fill="#efe4c8" stroke="${INK}" stroke-width="2"/>`);
  for (let i = 1; i < 6; i++) { const o = i * (th - 6) / 6; C.raw(`<path d="M${f(pb[0][0] + 4)},${f(pb[0][1] + o)}L${f(pb[1][0])},${f(pb[1][1] + o)}L${f(pb[2][0])},${f(pb[2][1] + o)}" stroke="#b8a888" stroke-width="1" fill="none"/>`); }
  // the top board
  const cid = 'bk' + C.id_(); C.def(`<linearGradient id="${cid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a3a26"/><stop offset="1" stop-color="#26160e"/></linearGradient>`);
  C.raw(`<path d="M${bt.map(p => p.join(',')).join('L')}Z" fill="url(#${cid})" stroke="${INK}" stroke-width="3"/><path d="M${f(bt[0][0])},${f(bt[0][1])}L${f(bt[1][0])},${f(bt[1][1])}" stroke="#8a5a3a" stroke-width="2.4"/>`);
  // the spine on the left: a rounded bulge with raised bands
  { const s0 = bt[0], s1 = bt[3], sp = []; for (let i = 0; i <= 10; i++) { const t = i / 10, p = A.lerp2(s0, s1, t); sp.push([p[0] - 16 * Math.sin(Math.PI * 0.5) , p[1] + th * 0.5]); }
    C.raw(`<path d="M${f(s0[0])},${f(s0[1])}Q${f(s0[0] - 26)},${f(s0[1] + th * 0.5)} ${f(s0[0] - 4)},${f(s0[1] + th)}L${f(s1[0] - 4)},${f(s1[1] + th)}Q${f(s1[0] - 26)},${f(s1[1] + th * 0.5)} ${f(s1[0])},${f(s1[1])}Z" fill="#3a2216" stroke="${INK}" stroke-width="2.6"/>`);
    for (const t of [0.2, 0.4, 0.6, 0.8]) { const p = A.lerp2(s0, s1, t); C.raw(`<path d="M${f(p[0] + 2)},${f(p[1] - 2)}Q${f(p[0] - 24)},${f(p[1] + th * 0.5)} ${f(p[0] - 2)},${f(p[1] + th + 2)}" stroke="#7a4a2e" stroke-width="4" fill="none"/><path d="M${f(p[0] + 2)},${f(p[1] - 2)}Q${f(p[0] - 24)},${f(p[1] + th * 0.5)} ${f(p[0] - 2)},${f(p[1] + th + 2)}" stroke="${INK}" stroke-width="1.2" fill="none" transform="translate(3,0)"/>`); } }
  C.raw(`<path d="M${[Bp(0.07, 0.1), Bp(0.93, 0.1), Bp(0.93, 0.9), Bp(0.07, 0.9)].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="none" stroke="#a06a3a" stroke-width="2" opacity="0.85"/><path d="M${[Bp(0.1, 0.16), Bp(0.9, 0.16), Bp(0.9, 0.84), Bp(0.1, 0.84)].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="none" stroke="#a06a3a" stroke-width="1" opacity="0.6"/>`);
  { const c = Bp(0.7, 0.3); C.raw(`<path d="M${f(c[0] - 22)},${f(c[1] + 20)}L${f(c[0] - 22)},${f(c[1] - 6)}A22,16 0 0 1 ${f(c[0] + 22)},${f(c[1] - 6)}L${f(c[0] + 22)},${f(c[1] + 20)}Z" fill="#4a1c14" stroke="#c08a48" stroke-width="3"/><path d="M${f(c[0] - 22)},${f(c[1] + 6)}L${f(c[0] + 22)},${f(c[1] + 6)}M${f(c[0])},${f(c[1] - 20)}L${f(c[0])},${f(c[1] + 20)}" stroke="#c08a48" stroke-width="2.6"/>`); }
  for (const [u, v, su, sv] of [[0, 0, 1, 1], [1, 0, -1, 1], [1, 1, -1, -1], [0, 1, 1, -1]]) { const a = Bp(u, v), b = Bp(u + su * 0.1, v), c = Bp(u, v + sv * 0.2); C.raw(`<path d="M${[b, a, c].map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#2a2d30" stroke-width="10" fill="none" stroke-linejoin="round"/><path d="M${[b, a, c].map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#8a9096" stroke-width="6" fill="none" stroke-linejoin="round"/>`); A.rivet(C, a, 3); }
  for (const v of [0.3, 0.7]) { const a = Bp(0.88, v), b = Bp(1, v); A.fbar(C, [a, b, [b[0] + 3, b[1] + th - 6]], 12, { pal: { base: '#3a1e14', dark: '#160a06', lite: '#6a3a28', edge: '#8a5a40' }, t: 2 }); C.raw(`<rect x="${f(b[0] - 7)}" y="${f(b[1] + 6)}" width="14" height="13" rx="2" fill="#8a9096" stroke="${INK}" stroke-width="2"/>`); }
  // ---- the foe at the left; its arm to the wrist, then the gauntlet laid flat IN the cover's plane (drawn in book
  // coordinates): back plate, knuckle arcs, four fingers pointing away across the book, the thumb out to the left
  const F = hy.foe(C, 'stand', { at: [210, 760], h: 620, flip: true }), k = 620 / 600;
  const wr = Bp(0.36, 0.86);
  A.foeArm(C, F.shoulder, [F.shoulder[0] + 60, F.shoulder[1] + 80], wr, k, { hand: 'fist' });
  const HS = 1.6, Hc = [0.42, 0.66], Hp = (u, v) => Bp(Hc[0] + (u - Hc[0]) * HS, Hc[1] + (v - Hc[1]) * HS);   // the hand, scaled about its middle
  const quad = (u0, u1, v0, v1, col, lite) => { const q = [Hp(u0, v0), Hp(u1, v0), Hp(u1, v1), Hp(u0, v1)]; C.raw(`<path d="M${q.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="${col}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` + (lite ? `<path d="M${f(q[3][0])},${f(q[3][1])}L${f(q[0][0])},${f(q[0][1])}" stroke="#c8ced4" stroke-width="1.8"/>` : '')); };
  C.raw(`<path d="M${[Hp(0.33, 0.42), Hp(0.53, 0.42), Hp(0.53, 0.8), Hp(0.33, 0.8)].map(p => f(p[0] + 6) + ',' + f(p[1] + 8)).join('L')}Z" fill="#000" opacity="0.3"/>`);
  quad(0.355, 0.47, 0.68, 0.8, '#3a3e42', true);                                   // cuff
  for (const [u0, du, Lf] of [[0.358, 0.026, 3], [0.386, 0.026, 3.3], [0.414, 0.026, 3.2], [0.442, 0.024, 2.7]]) for (let sg = 0; sg < 3; sg++) { const v0 = 0.51 - sg * 0.052 * Lf / 3, sp = (u0 - 0.4) * 0.08 * sg; quad(u0 + sp, u0 + du + sp - sg * 0.002, v0 - 0.058 * Lf / 3, v0 + 0.006, sg % 2 ? '#3a3e42' : '#4a4e52', true); }
  quad(0.33, 0.35, 0.56, 0.66, '#3a3e42', true); quad(0.305, 0.33, 0.52, 0.6, '#4a4e52', true);   // thumb, out to the left
  quad(0.355, 0.475, 0.5, 0.68, '#4a4e52', true);                                    // back-of-hand plate
  for (let i = 0; i < 4; i++) { const c = Hp(0.381 + i * 0.025, 0.5); C.raw(`<path d="M${f(c[0] - 9)},${f(c[1] + 3)}Q${f(c[0])},${f(c[1] - 8)} ${f(c[0] + 9)},${f(c[1] + 3)}" stroke="#c8ced4" stroke-width="2" fill="#5a5e62"/>`); }   // knuckle arcs
  // ---- him: far arm over and down, fist on the back of its hand
  const s = 1.1, o = { at: [850, 470], scale: s, mirror: true, hide: ['crossbow'] }, base = { torso: 18, head: 22 };
  const hb = Bp(0.415, 0.64), tgt = [hb[0] + 4, hb[1] - 12];   // on the back of its hand, from above
  const rf = A.reach(C, base, 'f', tgt, o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  const ff = R.fist('f');
  C.raw(`<ellipse cx="${f(ff[0] - 6)}" cy="${f(ff[1] + 18)}" rx="26" ry="7" fill="#000" opacity="0.35"/>`);
  R.over(['hand_f']);
  A.log('pv_under_oath', `rf ${rf.d.toFixed(1)} ff ${ff.map(Math.round)} hb ${hb.map(Math.round)}`);
  return C.svg();
};
