'use strict';
// Red Letter (close crop). Chain: the Oracle holds up her page of the round's fate; two lines already carry a red tick in
// the margin (the Primes spent this round) -> with a reed pen she draws a wet red line along one line of the script ->
// the same red line opens across the chest of the foe beyond the page, the same shape, bleeding: what is marked in red
// on the page is cut on the foe (Deal 3, plus 3 per Prime spent this round).
// Anchor: the page (trace/or__or_red_letter.json: each written line's centre line, the page's corners). Her far fist is
// solved to the page's left edge at the height of the marked line (it holds the page there); the page is placed from
// that grip. The red stroke runs along the marked line's own traced centre line, from the margin to the pen's nib; the
// pen lies in her near fist (solved to stand over the nib), along her grip axis. The foe's wound is the same traced line,
// scaled to the foe's measured chest width at its chest point and laid across it. The blot (patched) lay on lines 3-6:
// the page's own script from five lines lower is laid over the patch through a soft mask, so its lines run on.
// Layers: foe -> its wound (red stroke, its blood running) -> the Oracle -> page -> script redrawn over the patch -> the
// margin ticks -> the red line -> pen -> both fists again.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_red_letter', { land: [820, 240] }); P.inkDefs(C);
  const id = 'or_red_letter', F = O.feats(id), RED = { col: '#a3161a', dark: '#4e0608', lite: '#f2a8a0' };
  const mark = F.lines.l4, sc = 0.4;
  // the foe beyond the page, at the right
  const Fo = hy.foe(C, 'stand', { at: [930, 650], h: 500 });
  // the wound: the marked line's own shape, scaled to the foe's chest width, across its chest
  const ch = Fo.chest, sp = O.spanAt(O.foePoly(Fo), ch[1]), wW = (sp[1] - sp[0]) * 0.86, m0 = mark[0], m1 = mark[mark.length - 1], k = wW / (m1[0] - m0[0]);
  const wound = mark.map(q => [sp[0] + (sp[1] - sp[0]) * 0.07 + (q[0] - m0[0]) * k, ch[1] - 10 + (q[1] - m0[1]) * k * 1.6]);
  O.inkStroke(C, wound, 9, Object.assign({ pool: false }, RED));
  C.raw(`<path d="${CK.pathD(CK.catmull(wound, 6))}" fill="none" stroke="#240204" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>`);   // the cut's dark core
  for (const t of [0.3, 0.62, 0.86]) { const q = wound[Math.round(t * (wound.length - 1))]; O.bloodRun(C, [[q[0], q[1] + 3], [q[0] - 1, q[1] + 18 + t * 10], [q[0] + 1, q[1] + 30 + t * 22]], 5, 3); }
  // the Oracle at the left, close, upright; her far fist holds the page's left edge, her near fist the pen
  const o = { at: [230, 740], scale: 1.7, hide: ['hourglass', 'robe_front'], hand: 'hand_n' }, base = { torso: -2, head: -8, hand_n: 0, hand_f: 0 };
  const gripI = [F.points.tl[0] + 4, mark[0][1] - 10], gripC = [500, 404];
  const bf = O.reach(C, base, 'f', gripC, o), Rf = O.hero(C, bf.pose, o), ff = Rf.fist('f');
  // the page from the grip: its left edge at the far fist, upright, square to us
  const H = O.place(id, gripI, [ff[0] + 6, ff[1]], 0, sc);
  const nibI = mark[Math.round(mark.length * 0.46)], nib = H.at(nibI), pen = { len: 120, a: -58 };
  const bn = O.reach(C, bf.pose, 'n', [nib[0] - 30, nib[1] + 62], o), R = O.hero(C, bn.pose, o);
  R.put();
  O.drawPin(C, H);
  // the blot's patch (x 465..695, y 225..402 on the page) is smeared; the page's own script five lines further down
  // (256 px, l3..l6 -> l8..l10 and the line below) is laid over it through a soft-edged mask, so the lines run on
  O.inImg(C, H, C2 => { const mk = 'pm' + C.id_(), bl = 'pb' + C.id_();
    C2.def(`<filter id="${bl}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><mask id="${mk}" maskUnits="userSpaceOnUse" x="0" y="0" width="906" height="747"><rect x="478" y="236" width="204" height="156" fill="#fff" filter="url(#${bl})"/></mask>`);
    C2.raw(`<g mask="url(#${mk})"><use href="#${O.def(C, id)}" transform="translate(0,-256)"/></g>`); });
  // the margin: two red ticks already there (the round's Primes), each at the start of its line
  for (const nm of ['l0', 'l2']) { const q = H.at(F.lines[nm][0]); O.inkStroke(C, [[q[0] - 22, q[1] + 1], [q[0] - 14, q[1] - 1], [q[0] - 5, q[1] - 2]], 5, Object.assign({ pool: false }, RED));   // a short rubric dash (not a check mark) }
  // the red line along the marked line, from the margin to the nib
  const red = mark.filter(q => q[0] <= nibI[0]).map(q => H.at([q[0], q[1] + 2]));
  O.inkStroke(C, red, 7, RED);
  // the pen: a cut reed, its nib on the end of the red line, lying in her near fist along its grip axis
  const nf = R.fist('n'), ax = R.gripAxis('n'), dn = ax[1] > 0 ? ax : [-ax[0], -ax[1]];
  const back = O.norm([nf[0] - nib[0], nf[1] - nib[1]]), Lp = Math.hypot(nf[0] - nib[0], nf[1] - nib[1]) + 30;
  K.lit(C, () => O.stylus(C, nib, back, Lp, { w: 4.6, col: '#b89a62', dark: '#6a5230', lite: '#f0e0b0' }));
  C.raw(`<path d="M${f(nib[0])},${f(nib[1])}l${f(back[0] * 12)},${f(back[1] * 12)}" stroke="#a3161a" stroke-width="4" stroke-linecap="round"/>`);
  R.over(['hand_f', 'hand_n']);
  C._R = R; return C.svg();
};
