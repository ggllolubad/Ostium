'use strict';
// Turned Glass (or_the_turned_glass, Chronomancer). Chain: once, at the door, the Chronomancer turned a great hourglass
// and stood it in the doorway -> its sand stopped mid-fall and has never run on -> the foe at the threshold is held in the
// same instant, its cleaver raised for the blow, beside the glass (Delay the front foe) -> she walks away from it, hands behind her back.
// Anchor: the doorway (its opening measured as the arch's own outline): the hourglass stands on the threshold at the
// opening's middle, as tall as the opening allows (its top cap just under the arch's crown); the foe stands on the same
// threshold beside it (right), its hood and eyes clear of the glass and its cleaver inside the opening. Sand grains hang
// in the air in an arc behind the cleaver, on its swing round the shoulder (frozen with it).
// Layers: wall -> the night outside the doorway -> the foe on the threshold (and its hanging grains) -> the arch's stones
// -> floor -> the hourglass (far cap and far post, glass over the foe, sand, near posts, top cap) -> its shadow on the
// floor -> the Chronomancer at the right, her near arm drawn first and then her body over it (the arm behind her back).
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_the_turned_glass', C = hy.card(id, { land: [600, 170] }); P.inkDefs(C);
  const g = O.g, D = O.D, r = C.r, yb = 470;
  O.wall(C, yb, [600, 170], { lf: [600, 300], col: '#6a6258', lr: 800, warm: 0.2 });
  // ---- the doorway: a round-headed opening, x 210..650, crown at y 58
  const dx0 = 210, dx1 = 650, dc = (dx0 + dx1) / 2, dr = (dx1 - dx0) / 2, ySpr = 58 + dr, arch = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; arch.push([dc + Math.cos(a) * dr, ySpr + Math.sin(a) * dr]); }
  const open = [[dx0, yb]].concat(arch).concat([[dx1, yb]]), oid = 'dopen' + C.id_();
  C.def(`<clipPath id="${oid}"><path d="${D(open, true)}"/></clipPath><linearGradient id="${oid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2840"/><stop offset="0.55" stop-color="#5a5a74"/><stop offset="0.85" stop-color="#8a8698"/><stop offset="1" stop-color="#9a94a0"/></linearGradient>`);
  { let s = `<g clip-path="url(#${oid})"><rect x="${dx0}" y="40" width="${dx1 - dx0}" height="${yb - 40}" fill="url(#${oid}g)"/>`;
    for (let i = 0; i < 14; i++) s += `<circle cx="${g(dx0 + r() * (dx1 - dx0))}" cy="${g(70 + r() * 200)}" r="${g(0.8 + r() * 1.2)}" fill="#e8e4f4" opacity="${g(0.4 + r() * 0.5)}"/>`;
    s += `<circle cx="${dc - 120}" cy="150" r="70" fill="#e8e6f0" opacity="0.18" filter="url(#soft)"/><path d="M${dx0},${yb - 50} Q${dc - 60},${yb - 70} ${dc + 30},${yb - 56} T${dx1},${yb - 62} L${dx1},${yb} L${dx0},${yb} Z" fill="#3a3640"/><path d="M${dx0},${yb - 50} Q${dc - 60},${yb - 70} ${dc + 30},${yb - 56} T${dx1},${yb - 62}" stroke="#b8b4c4" stroke-width="1.5" fill="none" opacity="0.5"/></g>`; C.raw(s); }
  // ---- the hourglass's place: on the threshold, left of the opening's middle, its top cap just under the crown
  const base = [dc - 98, yb + 14], HG = yb + 14 - 74, WG = 214;
  // ---- the foe on the threshold behind it, frozen with its cleaver up; its hood in the upper bulb's glass
  const fh = 330, fat = [dc + 64, yb - 2], FA = [[-88, -400], [-108, -505]];
  const Fm = hy.foe(C, 'raise', { at: fat, h: fh, flip: true, measure: true, F: FA });
  C.raw(`<g clip-path="url(#${oid})">`); const F = hy.foe(C, 'raise', { at: fat, h: fh, flip: true, F: FA }); C.raw('</g>');
  // grains hanging in the air behind the cleaver, stopped with it: a loose arc of sand on the blade's way up (round the
  // elbow, on the side away from the hood); none over the foe itself (its eyes stay clear)
  { const hd = F.hand, el = F.elbow, pg = F.outline || [], ins = (p) => { let c = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const [xi, yi] = pg[i], [xj, yj] = pg[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
    let s = ''; if (hd && el) { const R2 = Math.hypot(hd[0] - el[0], hd[1] - el[1]) + 52, a1 = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
      for (let i = 0; i < 46; i++) { const t = r(), a = a1 + 0.2 + t * 1.2, rr = R2 + (r() - 0.5) * 26 * (1 + t), p = [el[0] + Math.cos(a) * rr, el[1] + Math.sin(a) * rr], z = 2.3 - t * 1.2;
        if (ins(p) || p[0] > dx1 - 8) continue;
        s += `<circle cx="${g(p[0])}" cy="${g(p[1])}" r="${g(z + 0.9)}" fill="#3a2410" opacity="${g(0.7 - t * 0.4)}"/><circle cx="${g(p[0])}" cy="${g(p[1])}" r="${g(z)}" fill="#f0cc84" opacity="${g(0.95 - t * 0.5)}"/>`; } }
    C.raw(s); }
  // ---- the arch's stones (voussoirs) and the jambs, over the opening's edge
  { let s = ''; const n = 13;
    for (let i = 0; i < n; i++) { const a0 = Math.PI + i / n * Math.PI + 0.015, a1 = Math.PI + (i + 1) / n * Math.PI - 0.015, q = [[dc + Math.cos(a0) * (dr - 4), ySpr + Math.sin(a0) * (dr - 4)], [dc + Math.cos(a0) * (dr + 44), ySpr + Math.sin(a0) * (dr + 44)], [dc + Math.cos(a1) * (dr + 44), ySpr + Math.sin(a1) * (dr + 44)], [dc + Math.cos(a1) * (dr - 4), ySpr + Math.sin(a1) * (dr - 4)]];
      s += `<path d="${D(q, true)}" fill="#7a7266" stroke="#120c08" stroke-width="3" stroke-linejoin="round"/><path d="${D(q, true)}" fill="${r() < 0.5 ? '#fff4e0' : '#140c08'}" opacity="${g(0.08 + r() * 0.12)}"/><path d="${D([q[0], q[3]])}" stroke="#e8d6b4" stroke-width="2" opacity="0.5"/>`; }
    for (const [xa, xb] of [[dx0 - 44, dx0 + 4], [dx1 - 4, dx1 + 44]]) for (let y = ySpr; y < yb - 4; y += 70) { const y2 = Math.min(yb - 2, y + 66), q = [[xa, y], [xb, y], [xb, y2], [xa, y2]];
      s += `<path d="${D(q, true)}" fill="#746c60" stroke="#120c08" stroke-width="3"/><path d="${D(q, true)}" fill="${r() < 0.5 ? '#fff4e0' : '#140c08'}" opacity="${g(0.06 + r() * 0.12)}"/>`; }
    C.raw(s); }
  // ---- the floor, the threshold slab across the opening's foot
  O.flags(C, yb, { vp: [560, -300], lp: [560, 560], lr: 520, col: '#5c564e', lop: 0.42 });
  C.cel(D([[dx0 - 50, yb - 2], [dx1 + 50, yb - 2], [dx1 + 62, yb + 22], [dx0 - 62, yb + 22]], true), '#7a7266', { w: 4, shadow: D([[dx0 - 62, yb + 12], [dx1 + 62, yb + 12], [dx1 + 62, yb + 22], [dx0 - 62, yb + 22]], true), hatch: 0.2, tone: 0.15 });
  C.raw(`<path d="M${dx0 - 48},${yb} L${dx1 + 48},${yb}" stroke="#d8c8a8" stroke-width="2" opacity="0.5"/>`);
  // ---- the hourglass, turned: most of the sand still in the upper bulb, the stream stopped half way down
  P.ground(C, base[0], WG * 0.7, base[1] + 4, 0.55);
  const HGd = O.hourglass(C, base, HG, WG, { sand: { up: 0.62, low: 0.16, fall: 0.55 } });
  // ---- the Chronomancer at the right, her back to the door, hands clasped behind her, head up
  const sc0 = 0.8, o = { cls: 'oracle_chronomancer', at: [870, 572 - 301 * sc0], scale: sc0, hide: ['hourglass', 'robe_front', 'staff', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const pose = { torso: -3, head: -10, upperarm_n: 50, forearm_n: 70 };
  P.ground(C, 870, 190, 576, 0.5);
  const R = O.hero(C, pose, o); R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  if (process.env.OR_DBG) console.error(JSON.stringify({ hand: F.hand, head: F.head, keys: Object.keys(F), yT: HGd.yT, neck: HGd.neck }));
  return C.svg();
};
