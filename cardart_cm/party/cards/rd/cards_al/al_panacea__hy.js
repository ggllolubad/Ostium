'use strict';
// Unicorn Horn (al_panacea). Chain: the duelist, poisoned (green-sick, sweating, hunched), holds out the cup he drank
// from -> the alchemist grips the unicorn horn by its silver cap and dips its point into the cup -> where the point
// touches it the green poison boils off in a fume and the drink clears from the point outward (Remove ailments; heal).
// Stance DIP (new): from the thighs up, standing; near fist at chest height in front of him, the horn hanging point
// down from it into the cup; far arm hanging. Two-shot: the duelist at right facing left (mirrored rig), stooped,
// his near hand out low with the cup.
// Anchors: the duelist is placed first; his near fist is solved onto the cup's grip point (the cup's mouth set from
// it); the horn's point is set on the drink's surface at the cup's middle; the alchemist's near fist is solved onto
// the horn's cap (the cut-out pinned by its cap, image (520, 770), its point image (10, 14) along the dip angle); the
// fume starts at the point's touch and rises; the cleared ring is drawn on the drink's own ellipse.
// Layers: the duelist -> green pallor and sweat on his head (masked to the head) -> the alchemist -> the cup -> the
// drink (green, the clear ring round the point) -> the duelist's near hand again round the cup -> the horn -> the
// alchemist's near hand again round its cap -> the fume and bubbles.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_panacea', { land: [560, 120] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const POI = { body: '#7aa83a', shade: '#2a4a10', lit: '#d8f08a', ink: '#1a2a08' };
  // ---- the alchemist at left: his near fist solved low in front of his chest (elbow down), the horn held out from
  // it down and forward at 40 degrees; its point fixes the drink's surface, the cup, and the duelist's grip on it
  const aO = { at: [380, 500], scale: 1.12, hide: ['flask'], hand: 'hand_n' };
  const aBase = { head: 16, torso: 6 };
  const ba = A.reach(C, aBase, 'f', [aO.at[0] + 20, aO.at[1] + 30], aO, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const sh = A.hero(C, ba.pose, aO).J('upperarm_n'), capAt = [sh[0] + 112, sh[1] + 92];
  const bn = A.reach(C, ba.pose, 'n', capAt, Object.assign({ bend: [-150, -50] }, aO), { ua: [-180, 180, 4], fa: [-170, 60, 4] });
  const R = A.hero(C, bn.pose, aO), nf = R.fist('n');
  const L = 218, ang = 27, gI = [520, 770], tI = [10, 14];
  const tip0 = [nf[0] + Math.cos(ang * Math.PI / 180) * L, nf[1] + Math.sin(ang * Math.PI / 180) * L];
  const cupH = 92, cupBase = [tip0[0] - 4, tip0[1] + cupH - 8];
  const cupGrip = [cupBase[0] + 4, cupBase[1] - 34];
  // ---- the duelist at right, facing left, stooped; his near hand on the cup
  const dO = { cls: 'duelist', at: [cupGrip[0] + 160, 572], scale: 1.12, mirror: true, hide: ['rapier', 'dagger'] };
  const dBase0 = { torso: -12, head: 18 };
  const D0 = A.hero(C, dBase0, dO), dp = D0.J('pelvis');
  const bdf = A.reach(C, dBase0, 'f', [dp[0] + 6, dp[1] + 60], dO, { ua: [-180, 180, 8], fa: [-160, 160, 8] }), dBase = bdf.pose;
  const bd = A.reach(C, dBase, 'n', cupGrip, dO, { ua: [-180, 180, 6], fa: [-160, 160, 6] });
  const D = A.hero(C, bd.pose, dO), dfist = D.fist('n');
  // the scene drawn 1.3x round the cup (a closer two-shot: the horn is the named thing and must read large)
  C.raw(`<g transform="translate(${f(-0.3 * 600)},${f(-0.3 * 420)}) scale(1.3)">`);
  D.put();
  // poison on him: a sick green pallor over his head (masked to the head's own drawing) and beads of sweat
  { const m = A.limbMask(C, bd.pose, Object.assign({}, dO, { only: ['head'] })), hb = D.bbox('head');
    C.raw(`<rect x="${f(hb[0])}" y="${f(hb[1])}" width="${f(hb[2] - hb[0])}" height="${f(hb[3] - hb[1])}" fill="#8ab84a" opacity="0.6" mask="url(#${m})" style="mix-blend-mode:multiply"/>`);
  }
  R.put();
  // ---- the cup and its poisoned drink
  const cup = A.lathe(C, cupBase, [[0, 26], [6, 30], [12, 27], [50, 30], [cupH - 8, 36], [cupH, 38]], { lx: -1, e: 0.26, col: '#8a8e94', dark: '#2a2c30', lite: '#dfe4ea', spec: '#ffffff', top: 'open', inside: '#1a2a08', w: 3, rimLit: '#e8eef4', rough: false });
  const sc = [cupBase[0], cupBase[1] - cupH + 8], srx = cup.rAt(cupH - 8) - 3, sry = srx * 0.26;
  C.raw(`<ellipse cx="${f(sc[0])}" cy="${f(sc[1])}" rx="${f(srx)}" ry="${f(sry)}" fill="#5a8a22" stroke="#1a2a08" stroke-width="1.6"/>`);
  // the cleared ring round the point: the drink gone pale and clear there, with a bright edge
  const tip = [sc[0] + 4, sc[1]];
  C.raw(`<ellipse cx="${f(tip[0])}" cy="${f(tip[1])}" rx="${f(srx * 0.72)}" ry="${f(sry * 0.72)}" fill="#e4f4f8" opacity="0.95"/><ellipse cx="${f(tip[0])}" cy="${f(tip[1])}" rx="${f(srx * 0.72)}" ry="${f(sry * 0.72)}" fill="none" stroke="#ffffff" stroke-width="2.2"/><ellipse cx="${f(tip[0])}" cy="${f(tip[1])}" rx="${f(srx * 0.3)}" ry="${f(sry * 0.3)}" fill="none" stroke="#a0c8d0" stroke-width="1.2"/>`);
  D.over(['hand_n']);
  C.glow(tip[0], tip[1], 40, '#f4fbff', 0.7);
  // ---- the horn: pinned by its cap in his fist, its point on the drink
  const realCap = nf, dx = tip[0] - realCap[0], dy = tip[1] - realCap[1], La = Math.hypot(dx, dy), aa = Math.atan2(dy, dx) * 180 / Math.PI;
  A.hold(C, 'al_panacea', gI, tI, realCap, aa, La);
  require('../rig').rigFig(C, 'alchemist', bn.pose, { at: aO.at, scale: aO.scale, rot: C.tilt, hide: aO.hide, only: ['hand_n'] });
  // ---- the poison driven off: a green fume boiling up from round the point, bubbles bursting on the drink
  const S = require('../surf');
  S.smoke(C, [[tip[0] + 10, tip[1] - 6], [tip[0] + 18, tip[1] - 40], [tip[0] + 6, tip[1] - 80], [tip[0] - 10, tip[1] - 110]], 34, { col: '#8ab84a', shade: '#2a4a10', op: 0.9, lit: '#e0f8a0' });
  S.smoke(C, [[tip[0] - 16, tip[1] - 4], [tip[0] - 26, tip[1] - 34], [tip[0] - 22, tip[1] - 60]], 22, { col: '#8ab84a', shade: '#2a4a10', op: 0.85, lit: '#e0f8a0' });
  for (let j = 0; j < 5; j++) { const q = [sc[0] + (r() - 0.5) * srx * 1.6, sc[1] + (r() - 0.5) * sry * 1.2], rr = 2 + r() * 3; if (Math.hypot((q[0] - tip[0]) / srx, (q[1] - tip[1]) / sry) < 0.6) continue; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="none" stroke="#c8e870" stroke-width="1.4"/>`); }
  C.raw('</g>');
  require('fs').appendFileSync(dbg, `panacea bd ${bd.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} capAt ${capAt.map(Math.round)} dfist ${dfist.map(Math.round)} horn ${La.toFixed(0)} @ ${aa.toFixed(0)}\n`);
  return C.svg();
};
