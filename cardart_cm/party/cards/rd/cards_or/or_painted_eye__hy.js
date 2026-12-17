'use strict';
// Painted Eye (or_painted_eye). Chain: the Oracle has painted an eye -> it stands on her easel, and it opens wide, its
// iris turned hard on one foe -> that foe, seen, cowers with its forearms over its hood (Vulnerable, Marked); the Oracle
// stands back with her hands behind her (the wet brush still in them, its gold tip showing past her hip).
// Anchor: the panel (library cut-out, patched): its traced frame's bottom edge sits on the easel's tray; the easel's legs
// meet at the apex over the frame's top middle and stand on the floor; the new eye is painted in the panel's own pixel
// frame over its traced eye (the lids opened wider along the eye's own axis, the iris moved along that axis toward the foe).
// Layers: sky -> floor -> shadows -> foe -> brush (behind her) -> the Oracle (arms hidden) -> easel back leg -> front
// legs -> panel -> the eye repainted -> tray lip over the panel's foot -> clamp over its top.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_painted_eye', C = hy.card(id, { land: [500, 260] }); P.inkDefs(C);
  const fl = O.flags(C, 410, { vp: [560, -300], lp: [500, 560], lr: 520, col: '#5e5652', lop: 0.42 });
  // ---- the panel: upright (the cut-out's frame is turned 10.5 degrees), its bottom edge's middle on the tray
  const T = O.traced(id, 'outer'), rot = -Math.atan2(T[1][1] - T[0][1], T[1][0] - T[0][0]) * 180 / Math.PI;
  const wI = Math.hypot(T[1][0] - T[0][0], T[1][1] - T[0][1]), cx = 500, yT = 388, s = 380 / wI;
  const bm = [(T[3][0] + T[2][0]) / 2, (T[3][1] + T[2][1]) / 2], H = O.place(id, bm, [cx, yT], rot, s);
  const corners = T.map(q => H.at(q)), topY = Math.min(corners[0][1], corners[1][1]);
  // ---- the foe at left, cowering from the eye
  P.ground(C, 172, 170, 572, 0.5); P.ground(C, cx, 330, 600, 0.45);
  const F = hy.foe(C, 'cower', { at: [172, 570], h: 400, flip: true });
  // ---- the Oracle at right, mirrored, hands behind her back
  // her near upper arm swung back (elbow behind her), the forearms and hands behind her back (hidden by her body)
  const pose = { torso: -3, head: -12, upperarm_n: 85, forearm_n: 15 }, at = [906, 468];
  const o = { at, scale: 1.24, mirror: true, hide: ['hourglass', 'robe_front', 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const R = O.hero(C, pose, o), R2 = O.hero(C, pose, Object.assign({}, o, { hide: ['hourglass', 'robe_front'] })), tb = R.bbox('torso'), hd = R2.J('hand_n');
  P.ground(C, at[0], 220, 612, 0.4);
  // the brush behind her: from her hands at the small of her back (the near hand's measured place) out past her back,
  // its tip wet with gold, a drop falling from it
  const b0 = hd, b1 = [tb[2] + 34, hd[1] + 70], bu = O.norm([b1[0] - b0[0], b1[1] - b0[1]]), bn = [-bu[1], bu[0]];
  O.litG(C, () => { O.rod(C, b0, b1, 9, { col: '#6a4a2c', dark: '#2e1c0e', lite: '#c09868' });
    const fe = [b1[0] + bu[0] * 8, b1[1] + bu[1] * 8], tip = [b1[0] + bu[0] * 40, b1[1] + bu[1] * 40];
    C.raw(`<path d="${O.D([[b1[0] + bn[0] * 6, b1[1] + bn[1] * 6], [fe[0] + bn[0] * 6, fe[1] + bn[1] * 6], [fe[0] - bn[0] * 6, fe[1] - bn[1] * 6], [b1[0] - bn[0] * 6, b1[1] - bn[1] * 6]], true)}" fill="#8a8a92" stroke="#120a04" stroke-width="2"/>`
      + `<path d="${O.D([[fe[0] + bn[0] * 7, fe[1] + bn[1] * 7], [tip[0] + bn[0] * 2, tip[1] + bn[1] * 2], tip, [tip[0] - bn[0] * 2, tip[1] - bn[1] * 2], [fe[0] - bn[0] * 7, fe[1] - bn[1] * 7]], true)}" fill="#d8a838" stroke="#3a2406" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="${O.D([[fe[0] + bn[0] * 3, fe[1] + bn[1] * 3], [tip[0] - bu[0] * 4 + bn[0] * 1, tip[1] - bu[1] * 4 + bn[1] * 1]])}" stroke="#fff0b0" stroke-width="2" opacity="0.8"/>`);
    P.bloodDrop && C.raw(`<path d="M${f(tip[0] + 2)},${f(tip[1] + 22)} q-5,9 0,12 q5,-3 0,-12z" fill="#e0b040" stroke="#3a2406" stroke-width="1.4"/>`); });
  R.put(); R2.over(['upperarm_n'], true);
  // ---- the easel: back leg, two front legs meeting at the apex above the frame's top middle
  const wood = { col: '#7a5634', dark: '#33200f', lite: '#d0a070' }, apex = [cx, topY - 30];
  O.litG(C, () => { O.rod(C, apex, [cx + 34, 556], 13, wood); O.rod(C, [cx, yT], [cx, apex[1] - 26], 16, wood); O.rod(C, apex, [cx - 150, 598], 15, wood); O.rod(C, apex, [cx + 150, 598], 15, wood); });
  // ---- the panel, then the eye painted again over it, open wide and turned on the foe
  O.drawLit(C, H);
  const Wt = O.traced(id, 'white'), ir = require(`${'/home/claude/cardart_cm'}/trace/or__${id}.json`).ir;
  const ec = O.cen(Wt), th = -rot * Math.PI / 180, ax = [Math.cos(th), Math.sin(th)], nx = [-ax[1], ax[0]];
  const along = q => (q[0] - ec[0]) * ax[0] + (q[1] - ec[1]) * ax[1], acr = q => (q[0] - ec[0]) * nx[0] + (q[1] - ec[1]) * nx[1];
  const half = Math.max(...Wt.map(q => Math.abs(along(q)))), lidO = q => { const u = along(q), v = acr(q) * 1.34; return [ec[0] + ax[0] * u + nx[0] * v, ec[1] + ax[1] * u + nx[1] * v]; };
  const Wn = Wt.map(lidO), Wc = O.D(Wn, true), irisC = [ec[0] - ax[0] * half * 0.33 + nx[0] * 6, ec[1] - ax[1] * half * 0.33 + nx[1] * 6];
  O.inImg(C, H, C2 => { const cid = 'ew' + C.id_();
    C.def(`<clipPath id="${cid}"><path d="${Wc}"/></clipPath><radialGradient id="${cid}g" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#f4ecd4"/><stop offset="0.8" stop-color="#dccfae"/><stop offset="1" stop-color="#b8a882"/></radialGradient>`);
    C2.raw(`<path d="${Wc}" fill="#f0d070" opacity="0.5" filter="url(#soft2)" transform="translate(${f(ec[0])},${f(ec[1])}) scale(1.08) translate(${f(-ec[0])},${f(-ec[1])})"/>`);
    C2.raw(`<g clip-path="url(#${cid})"><path d="${Wc}" fill="url(#${cid}g)"/>`
      // the iris: gold, ringed dark, its fibres drawn from the pupil out; the pupil small and black; a hard catch-light
      + `<circle cx="${f(irisC[0])}" cy="${f(irisC[1])}" r="${f(ir)}" fill="#c8962c" stroke="#2a1806" stroke-width="9"/>`
      + Array.from({ length: 36 }, (_, k) => { const a = k / 36 * Math.PI * 2, r0 = ir * 0.42, r1 = ir * (0.82 + 0.12 * ((k * 7) % 5) / 5); return `<path d="M${f(irisC[0] + Math.cos(a) * r0)},${f(irisC[1] + Math.sin(a) * r0)}L${f(irisC[0] + Math.cos(a) * r1)},${f(irisC[1] + Math.sin(a) * r1)}" stroke="${k % 2 ? '#8a5a14' : '#f0c860'}" stroke-width="5" opacity="0.7"/>`; }).join('')
      + `<circle cx="${f(irisC[0])}" cy="${f(irisC[1])}" r="${f(ir * 0.36)}" fill="#0c0806"/>`
      + `<ellipse cx="${f(irisC[0] + ir * 0.2)}" cy="${f(irisC[1] - ir * 0.24)}" rx="${f(ir * 0.12)}" ry="${f(ir * 0.09)}" fill="#fffaf0"/>`
      // the ball's shade under the upper lid
      + `<path d="${O.D(Wn.filter(q => acr(q) < 0).sort((p, q) => along(p) - along(q)), false)}" fill="none" stroke="#5a4a38" stroke-width="44" opacity="0.32"/></g>`
      + `<path d="${Wc}" fill="none" stroke="#120a04" stroke-width="9" stroke-linejoin="round"/>`); });
  // ---- the tray: a ledge across the front legs, its lip over the frame's foot; a clamp block over the frame's top
  O.litG(C, () => { const x0 = cx - 210, x1 = cx + 210, y = yT;
    C.raw(`<path d="${O.D([[x0, y - 8], [x1, y - 8], [x1 + 6, y + 2], [x1, y + 16], [x0, y + 16], [x0 - 6, y + 2]], true)}" fill="${wood.col}" stroke="#120a04" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="${O.D([[x0, y - 6], [x1, y - 6]])}" stroke="${wood.lite}" stroke-width="2.4" opacity="0.8"/><path d="${O.D([[x0, y + 11], [x1, y + 11]])}" stroke="${wood.dark}" stroke-width="5" opacity="0.6"/>`);
    // the top clamp: a block sliding on the mast, its lip hooked down over the frame's top edge, a wing screw through it
    const cy0 = topY - 20;
    C.raw(`<path d="${O.D([[cx - 17, cy0], [cx + 17, cy0], [cx + 17, topY + 14], [cx - 17, topY + 14]], true)}" fill="#6a4a2c" stroke="#120a04" stroke-width="3"/><path d="${O.D([[cx + 13, cy0 + 3], [cx + 13, topY + 11]])}" stroke="${wood.lite}" stroke-width="2" opacity="0.7"/>`
      + `<path d="M${cx - 13},${f(cy0 + 8)} l-9,-5 l0,10z M${cx + 13},${f(cy0 + 8)} l9,-5 l0,10z" fill="#4a4a52" stroke="#0a0604" stroke-width="1.4"/><circle cx="${cx}" cy="${f(cy0 + 8)}" r="3.6" fill="#5a5a62" stroke="#0a0604" stroke-width="1.4"/>`); });
  if (process.env.OR_DBG) console.error(JSON.stringify({ corners, topY, rot, s, tb, irisC }));
  return C.svg();
};
