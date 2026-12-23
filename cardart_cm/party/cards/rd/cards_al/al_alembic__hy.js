'use strict';
// Alembic (still life). Chain: a fire burns in the door of a squat brick furnace -> on the furnace top stands the
// copper alembic, its pot warmed from below -> the vapour rises into the head and runs down the long beak -> at the
// beak's tip the dark ironbark tincture gathers into a drop, one more falls, and lands in the round receiving flask
// standing on a stone block below, rippling the dark tincture already in it (Brew an Ironbark Tincture) -> beside the
// flask lies a sawn billet of the furrowed iron-grey bark it is made from (Gain 2 Block: the bark's hardness). No figure: the
// alembic does the work (STILL).
// The alembic is DRAWN here (parts_al.lathe/seam/tube), not the library cut-out, whose faceted painting had a hard
// light/dark split down the middle: a round copper cucurbit on a short foot ring, its girth seam riveted, a narrow
// neck; the domed head (the helm) seated over the neck on a riveted collar, a finial on top; the tapering beak runs out
// of the head's right flank down to its open tip. Shading is ring by ring from one light (upper right, the card's
// light) with the fire's orange bounce on the undersides, and a lit rim on the light's side.
// Anchors: the furnace top is a slab; the cucurbit's foot stands on the slab's top face, mid-depth; the head's base
// ring sits on the cucurbit's neck ring (computed from the cucurbit's own profile); the beak's root is a point of the
// head's surface (head.at), its tip set out from it; the receiving flask is placed FROM the tip: its mouth straight
// under it, the block it stands on has its top at the flask's foot; the drops fall straight down from the tip to the
// mouth; the bark lies on the block's top face.
// Layers: floor shadow -> furnace (slab, bricks, door, fire) -> the beak (its root goes under the head) -> the
// cucurbit -> its seam and rivets -> the head -> its collar rivets, the beak's flange, the finial -> the block ->
// the bark -> the flask -> the drops.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), PV = require('../parts_pv'), AR = require('../parts_alr'), Z = require('../parts_al6'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_alembic', { land: [600, 300] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // the place (AR, 2026-12-23): a still-house cellar at dusk: rough stone, one deep lancet with the last green daylight in it, shelves of jars, bundles of bark hung to dry, casks in the corner
  { const c = AR.chamber(C, { v: [600, 250], H: 1.3, zb: 3.9, hw: 3.4, h: 2.9, wall: 'stone', col: '#6c6a5c', floor: 'flags', fcol: '#5a5446', ccol: '#4a3626', L: [-0.9, 1.0, 2.6], R: 5.6, warm: '#ffb468', cold: '#0a0c0b', amb: 0.2, wins: [{ x: 0.75, y: 1.15, w: 0.62, h: 1.35, kind: 'lancet', sky: ['#7c9a90', '#d8dca8'], bars: [2, 5], glow: 210 }], seed: 11, spill: 0.08 });
    AR.jars(C, c, 1.62, 2.75, 1.9, 3.75, { seed: 9 }); AR.jars(C, c, 1.62, 2.75, 1.25, 3.75, { seed: 14 }); AR.jars(C, c, -3.0, -1.9, 1.75, 3.75, { seed: 21 });
    for (const [x, k, s] of [[-0.55, 0.8, 5], [-0.2, 0.66, 8], [1.35, 0.7, 11]]) { const p = c.P(x, 2.66, 3.3); A.herbHang(C, p, k, { seed: s, col: '#5c5038', lite: '#a89468' }); }
    PV.halo(C, [470, 540], 330, 0.55, '#ff9a40'); }
  // the furnace: a squat block of brick, its top face lit, a fire door in its front
  const fx0 = 300, fx1 = 660, fyFar = 420, fyNear = 454;
  P.ground(C, (fx0 + fx1) / 2, 360, floorY + 4, 0.5);
  S.slab(C, fx0, fx1, fyFar, fyNear, { col: '#7a5a48', inset: 40, bottom: 650 });
  { // brick courses on the front face: rows, alternate joints offset
    let d = ''; for (let y = fyNear + 26, i = 0; y < 640; y += 26, i++) { d += `M${fx0 + 6},${y}L${fx1 - 6},${y}`; for (let x = fx0 + (i % 2 ? 30 : 60); x < fx1 - 10; x += 62) d += `M${x},${y - 26}L${x},${y}`; }
    C.raw(`<path d="${d}" stroke="#2a1a12" stroke-width="2.2" opacity="0.55"/>`);
    // the fire door: an arched opening, the fire in it, its glow spilling on the bricks and the floor
    const dc = [(fx0 + fx1) / 2 - 20, 560], dw = 54, door = [[dc[0] - dw, 640], [dc[0] - dw, dc[1]], [dc[0] - dw * 0.7, dc[1] - 40], [dc[0], dc[1] - 54], [dc[0] + dw * 0.7, dc[1] - 40], [dc[0] + dw, dc[1]], [dc[0] + dw, 640]];
    C.glow(dc[0], dc[1], 160, '#ff9a40', 0.6);
    C.raw(`<path d="${smooth(door, true, 0.5)}" fill="#1a0c06" stroke="${INK}" stroke-width="3.5"/>`);
    const cid = 'fd' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(door, true, 0.5)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})">`); A.fireO(C, [dc[0], 612], 70, 90, { n: 3, smoke: 0, drift: 0.1, embers: 3 }); for (let i = 0; i < 6; i++) S.ember(C, [dc[0] - 40 + i * 16, 606 - (i % 2) * 6], 7, { glow: false }); C.raw('</g>');
    // the arch's voussoirs: a ring of wedge bricks round the door
    C.raw(`<path d="${smooth(door.slice(1, 6).map(([x, y]) => [dc[0] + (x - dc[0]) * 1.28, dc[1] + (y - dc[1]) * 1.3 - 4]), false, 0.5)}" stroke="${INK}" stroke-width="3" fill="none"/>`); }
  // the alembic, drawn: light from the upper right, the fire's glow bouncing up under every belly
  const lx = 1, CU = { lx, col: '#a4542a', dark: '#2a0e04', lite: '#f0965a', spec: '#fff4e0', bounce: '#ff8a30', kb: 0.4, rimLit: '#ffd8a8', e: 0.2, amb: 0.04, Lv: [0.8, 0.5, 0.36], sp: 34, ks: 0.95 };
  const foot = [fx0 + 140, (fyFar + fyNear) / 2 + 2];
  P.ground(C, foot[0], 170, foot[1] + 2, 0.55);
  // the heat of the furnace showing round the pot's foot, where it is set into the top
  C.raw(`<ellipse cx="${f(foot[0])}" cy="${f(foot[1] + 1)}" rx="78" ry="14" fill="#ff8a30" opacity="0.5" filter="${A.blurF(C, 6)}"/>`);
  // the beak first: its root lies under the head's flank
  const neckH = 176, hb = [foot[0], foot[1] - neckH + 6];
  const HP = [[0, 40], [10, 44], [16, 62], [30, 78], [52, 78], [80, 62], [104, 36], [118, 14], [124, 0]];
  const head0 = A.lathe(C, hb, HP, Object.assign({ draw: false }, CU));
  const root = head0.at(40, 0.62), tip = [root[0] + 300, root[1] + 74];
  const beak = A.tube(C, [root, [root[0] + 90, root[1] - 6], [root[0] + 200, root[1] + 26], tip], 30, 10, Object.assign({ open: true, inside: '#1a0a04' }, CU));
  // the cucurbit on its foot ring: round belly, girth seam riveted, a narrow neck
  const CB = [[0, 50], [8, 54], [12, 58], [26, 84], [56, 100], [86, 98], [116, 80], [140, 52], [156, 38], [176, 34]];
  const cu = A.lathe(C, foot, CB, CU);
  A.seam(C, cu, 12, { nr: 7, rr: 3.6, lx, col: CU.col, u0: -0.9, u1: 0.9 });
  A.seam(C, cu, 72, { nr: 13, rr: 3.4, lx, col: CU.col });
  // hammered copper: shallow dents across the belly, each a short arc on its ring, dark under, lit over
  { let dk = '', lt = ''; for (let i = 0; i < 16; i++) { const h = 24 + r() * 110, u0 = -0.9 + r() * 1.7, du = 0.08 + r() * 0.06, P1 = cu.ring(h, u0, Math.min(0.95, u0 + du), 4);
      dk += A.DL(P1, false); lt += A.DL(P1.map(q => [q[0], q[1] - 3]), false); }
    C.raw(`<g clip-path="${cu.clip}"><path d="${dk}" stroke="#4a1e08" stroke-width="2" fill="none" opacity="0.35"/><path d="${lt}" stroke="#ffd8b0" stroke-width="1.4" fill="none" opacity="0.3"/></g>`); }
  // the head, seated over the neck
  const hd = A.lathe(C, hb, HP, CU);
  A.seam(C, hd, 10, { nr: 7, rr: 3.4, lx, col: CU.col, u0: -0.9, u1: 0.9 });
  A.seam(C, hd, 30, { nr: 0, lx, col: CU.col });
  { let dk = '', lt = ''; for (let i = 0; i < 7; i++) { const h = 34 + r() * 60, u0 = -0.85 + r() * 1.6, P1 = hd.ring(h, u0, Math.min(0.92, u0 + 0.1), 4); dk += A.DL(P1, false); lt += A.DL(P1.map(q => [q[0], q[1] - 3]), false); }
    C.raw(`<g clip-path="${hd.clip}"><path d="${dk}" stroke="#4a1e08" stroke-width="2" fill="none" opacity="0.35"/><path d="${lt}" stroke="#ffd8b0" stroke-width="1.3" fill="none" opacity="0.3"/></g>`); }
  // the finial: a little turned knob on the crown
  A.lathe(C, [hb[0], hb[1] - 120], [[0, 9], [6, 6], [12, 10], [20, 8], [26, 0]], Object.assign({}, CU, { w: 2.4, rimLit: null }));
  // the beak's flange where it leaves the head: a ring round the pipe, lit on its upper lip
  { const u = [beak.Pp[3][0] - beak.Pp[0][0], beak.Pp[3][1] - beak.Pp[0][1]], an = Math.atan2(u[1], u[0]) * 180 / Math.PI, fp = beak.Pp[Math.round(beak.Pp.length * 0.1)];
    C.raw(`<ellipse cx="${f(fp[0])}" cy="${f(fp[1])}" rx="7" ry="21" transform="rotate(${f(an)} ${f(fp[0])} ${f(fp[1])})" fill="#8a4a24" stroke="${INK}" stroke-width="2.6"/><path d="M${f(fp[0] - 2)},${f(fp[1] - 18)}q5,6 4,16" stroke="#ffd8a8" stroke-width="2" fill="none" opacity="0.7"/>`); }
  // the receiving flask straight under the tip; the stone block it stands on, its top at the flask's foot
  const k = 1.5, fGap = 64, mouth = [tip[0] + 2, tip[1] + fGap], fFoot = mouth[1] + 108 * k, bx0 = mouth[0] - 110, bx1 = mouth[0] + 190;
  S.slab(C, bx0, bx1, fFoot - 20, fFoot + 6, { col: '#6e6a62', inset: 22, bottom: 650 });
  P.ground(C, mouth[0], 120, fFoot, 0.5);
  // the ironbark: curls of furrowed grey bark on the block beside the flask
  // a billet of ironbark lying on the block, its sawn end toward us: pale wood with its rings and a check, ringed by
  // a thick crust of grey bark; the bark along its length is cut by deep furrows and lit along its top
  { const e = [mouth[0] + 74, fFoot - 26], rx = 22, ry = 25, L = 80, dz = [L * 0.8, -L * 0.34], far = [e[0] + dz[0], e[1] + dz[1]];
    const top0 = [e[0], e[1] - ry], bot0 = [e[0], e[1] + ry], top1 = [far[0], far[1] - ry * 0.92], bot1 = [far[0], far[1] + ry * 0.92];
    C.raw(`<path d="M${f(top0[0])},${f(top0[1])}L${f(top1[0])},${f(top1[1])}Q${f(far[0] + rx * 1.1)},${f(far[1])} ${f(bot1[0])},${f(bot1[1])}L${f(bot0[0])},${f(bot0[1])}Z" fill="#56514a" stroke="${INK}" stroke-width="2.8"/>`);
    let fu = ''; for (let i = 1; i < 6; i++) { const t = i / 6, a0 = [e[0], e[1] - ry + 2 * ry * t], a1 = [far[0], far[1] - ry * 0.92 + 2 * ry * 0.92 * t]; fu += `M${f(a0[0] + 6)},${f(a0[1])}L${f(a1[0] - 2)},${f(a1[1])}`; }
    C.raw(`<path d="${fu}" stroke="#1e1a16" stroke-width="2.4" stroke-dasharray="24 6 30 8 12 5" fill="none"/><path d="M${f(top0[0] + 8)},${f(top0[1] + 5)}L${f(top1[0] - 4)},${f(top1[1] + 4)}" stroke="#a49e92" stroke-width="3" opacity="0.8"/><path d="M${f(bot0[0])},${f(bot0[1] - 6)}L${f(bot1[0])},${f(bot1[1] - 5)}" stroke="#000" stroke-width="8" opacity="0.3"/>`);
    C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${rx}" ry="${ry}" fill="#3e3a34" stroke="${INK}" stroke-width="2.8"/><ellipse cx="${f(e[0] + 1)}" cy="${f(e[1])}" rx="${rx * 0.72}" ry="${ry * 0.74}" fill="#d0ac7a" stroke="#4a3220" stroke-width="1.6"/>`);
    for (const k of [0.5, 0.28]) C.raw(`<ellipse cx="${f(e[0] + 1)}" cy="${f(e[1] + 1)}" rx="${f(rx * k)}" ry="${f(ry * k)}" fill="none" stroke="#9a7a50" stroke-width="1.2"/>`);
    C.raw(`<path d="M${f(e[0] + 1)},${f(e[1])}l${f(rx * 0.55)},${f(-ry * 0.35)}" stroke="#4a3220" stroke-width="1.6"/>`);
    P.ground(C, e[0] + dz[0] * 0.5, 120, fFoot, 0.4); }
  const TINC = { body: '#4a2a12', core: '#c89a6a', shade: '#1a0c04' };
  A.flask(C, mouth, k, { liq: TINC.body, level: mouth[1] + 96 * k - 34, tint: '#e0ece6', cork: false });
  // the drops: one swelling at the beak's tip, one falling halfway, and the ring where the last one landed
  {
    C.raw(`<path d="M${f(tip[0] - 4)},${f(tip[1] - 2)}Q${f(tip[0] - 7)},${f(tip[1] + 12)} ${f(tip[0])},${f(tip[1] + 15)}Q${f(tip[0] + 7)},${f(tip[1] + 12)} ${f(tip[0] + 4)},${f(tip[1] - 2)}Z" fill="${TINC.body}" stroke="${INK}" stroke-width="1.6"/><circle cx="${f(tip[0] - 2)}" cy="${f(tip[1] + 9)}" r="1.6" fill="${TINC.core}"/>`);
    A.bead(C, [mouth[0] + 1, tip[1] + fGap * 0.55], 5, [0, 1], TINC);
    const lv = mouth[1] + 96 * k - 34, rw = 22;
    C.raw(`<ellipse cx="${f(mouth[0])}" cy="${f(lv + 4)}" rx="${rw}" ry="5" fill="none" stroke="${TINC.core}" stroke-width="1.6" opacity="0.7"/><ellipse cx="${f(mouth[0])}" cy="${f(lv + 4)}" rx="${rw * 0.5}" ry="2.6" fill="none" stroke="${TINC.core}" stroke-width="1.2" opacity="0.6"/>`); }
  // a thread of vapour leaking at the joint of the head and neck, short
  { const q = hd.at(8, -0.78); P.puffs(C, [q[0] - 4, q[1] - 2], 54, { n: 3, w: 16, op: 0.45, drift: -0.4 }); }
  require('fs').appendFileSync(dbg, `alembic tip ${tip.map(Math.round)} mouth ${mouth.map(Math.round)} foot ${fFoot.toFixed(0)}\n`);
  return C.svg();
};
