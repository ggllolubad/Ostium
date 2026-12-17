'use strict';
// Medicine Chest (al_magnum_opus). Chain: the alchemist has thrown open his medicine chest on the flagstones and holds
// its heavy lid up -> inside, packed in straw, stand three things just brewed, still steaming: a small keg of blasting
// powder with its fuse, a wineskin, a stone bottle of mead (Brew Blasting Powder, a Wineskin and a Mead). Stance LID
// ASPERGE (2nd and last; Wormwood is the first; the planned LID put the near fist across his face, which the rig
// cannot avoid): from the knees up behind the chest's left end (it hides his legs); far arm raised, forearm upright,
// the fist above his head on the lid's corner; near fist low on the chest's front rim.
// Anchors: the floor line y = 590; the chest stands on it (front face, its top opening seen a little from above, the
// lid hinged on the back rim and standing up from it, tilted back); every item stands IN the straw: its base on the
// straw line inside the opening and its lower part hidden by the chest's front wall; the alchemist's near fist is
// solved onto the lid's top-left corner; steam rises from each item's mouth.
// Layers: floor shadow -> the lid (inside face) -> the alchemist -> his near fist again over the lid edge -> the chest's
// inside (dark, the back wall) -> straw -> the three items -> the chest's front wall (planks, iron corners, hasp) ->
// the straw spilling over the front rim -> steam.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_magnum_opus', { land: [760, 160] });
  P.inkDefs(C);
  const floorY = 590, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // the chest: front face x0..x1, its front rim at yF, the back rim higher by dep (seen from a little above)
  const x0 = 380, x1 = 780, yF = 430, dep = 46, sk = 26;      // sk: the back rim sits a little to the right (3/4 view)
  const FL = [x0, yF], FR = [x1, yF], BL = [x0 + sk, yF - dep], BR = [x1 + sk, yF - dep];
  P.ground(C, (x0 + x1) / 2 + 10, x1 - x0 + 80, floorY + 4, 0.6);
  // the lid: hinged on the back rim, standing up from it, tilted back; its inside face toward us
  const lh = 250, lt = 18, LT = [BL[0] + lt, BL[1] - lh], RT = [BR[0] + lt, BR[1] - lh];
  const WOOD = '#7a4a26', WD = '#3a2010', WL = '#c08a52';
  { const gi = 'ld' + C.id_(); C.def(`<linearGradient id="${gi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a3a"/><stop offset="1" stop-color="#4a2a14"/></linearGradient>`);
    C.raw(`<path d="${A.DL([BL, BR, RT, LT], true)}" fill="url(#${gi})" stroke="${INK}" stroke-width="3.4"/>`);
    let pl = ''; for (let i = 1; i < 5; i++) { const t = i / 5, a = A.lerp2(BL, LT, t), b = A.lerp2(BR, RT, t); pl += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; }
    C.raw(`<path d="${pl}" stroke="${WD}" stroke-width="2.4"/>`);
    // iron straps down the lid and a rim board along its edge
    for (const t of [0.12, 0.88]) { const a = A.lerp2(BL, BR, t), b = A.lerp2(LT, RT, t); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#1a1a1e" stroke-width="16"/><path d="M${f(a[0] - 4)},${f(a[1])}L${f(b[0] - 4)},${f(b[1])}" stroke="#7a7a84" stroke-width="3"/>`); }
    C.raw(`<path d="M${f(LT[0])},${f(LT[1])}L${f(RT[0])},${f(RT[1])}" stroke="${WL}" stroke-width="4" opacity="0.8"/>`); }
  // the alchemist behind the chest's left end, knees up; placed FROM the lid: his far fist (arm raised, forearm
  // upright above his head, set from a scan of the rig: pr/p6.js) on the lid's top-left corner; near fist solved low
  // onto the chest's front rim
  const scale = 1.1, pose0 = { torso: 0, head: -6, upperarm_f: -10, forearm_f: 20 }, oP = { at: [0, 0], scale, hide: ['flask'], hand: 'hand_n' };
  const grip = [LT[0] + 16, LT[1] + 26], f00 = A.hero(C, pose0, oP).fist('f'), at = [grip[0] - f00[0], grip[1] - f00[1]], o = Object.assign({}, oP, { at });
  const bf = { d: 0 }, bn = A.reach(C, pose0, 'n', [x0 + 30, yF - 6], Object.assign({ bend: [-160, 0] }, o), { ua: [-180, 180, 3], fa: [-170, 60, 3] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  R.over(['hand_f']);
  // the chest's inside: the back wall and the dark well, then straw heaped in it
  { C.raw(`<path d="${A.DL([FL, BL, BR, FR], true)}" fill="#1a0e06" stroke="${INK}" stroke-width="3"/>`);
    C.raw(`<path d="${A.DL([BL, BR, [BR[0], BR[1] + 30], [BL[0], BL[1] + 30]], true)}" fill="#3a2212"/>`); }
  const strawY = x => yF - 14 - 6 * Math.sin((x - x0) / 40);
  const sid = 'st' + C.id_(); C.def(`<clipPath id="${sid}"><path d="${A.DL([[FL[0], FL[1] + 2], [BL[0], BL[1]], [BR[0], BR[1]], [FR[0], FR[1] + 2]], true)}"/></clipPath>`);
  const straw = (ya, n) => { let s = ''; for (let i = 0; i < n; i++) { const x = x0 + 10 + r() * (x1 - x0), y = ya(x) + (r() - 0.5) * 16, a = (r() - 0.5) * 1.4, L = 18 + r() * 24; s += `M${f(x)},${f(y)}l${f(Math.cos(a) * L)},${f(Math.sin(a) * L * 0.5)}`; } return s; };
  C.raw(`<g clip-path="url(#${sid})"><path d="${A.DL([[x0, yF + 4], ...Array.from({ length: 21 }, (_, i) => { const x = x0 + (x1 + sk - x0) * i / 20; return [x, strawY(x) - 8 - r() * 8]; }), [x1 + sk, yF + 4]], true)}" fill="#a08040" stroke="#3a2a10" stroke-width="2"/><path d="${straw(strawY, 50)}" stroke="#e0c070" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="${straw(strawY, 30)}" stroke="#6a5020" stroke-width="2" fill="none" stroke-linecap="round"/></g>`);
  // the three new brews standing in the straw (their bases below the front wall's top)
  const items = [];
  // 1. blasting powder: a small black-hooped keg, a fuse curling out of its bung
  { const kb = [x0 + 100, yF + 40];
    const keg = A.lathe(C, kb, [[0, 40], [20, 46], [50, 50], [80, 46], [100, 40], [104, 38]], { lx: 1, e: 0.3, col: '#6a4a2a', dark: '#1e1208', lite: '#c89a62', spec: '#fff0d8', top: 'flat' });
    for (const h of [26, 76]) A.seam(C, keg, h, { nr: 0, lx: 1, groove: '#0e0e10', lip: '#9a9aa4', col: '#2a2a2e' });
    const bung = [kb[0] + 4, kb[1] - 104]; C.raw(`<path d="M${f(bung[0])},${f(bung[1])}q-8,-26 14,-34q22,-8 10,-28" stroke="#1e140a" stroke-width="5" fill="none"/><path d="M${f(bung[0])},${f(bung[1])}q-8,-26 14,-34q22,-8 10,-28" stroke="#c8a870" stroke-width="2" fill="none" stroke-dasharray="5 4"/><ellipse cx="${f(bung[0])}" cy="${f(bung[1])}" rx="8" ry="3" fill="#3a2a1a" stroke="${INK}" stroke-width="1.6"/>`);
    items.push([bung[0] + 6, bung[1] - 10]); }
  // 2. the wineskin: a fat leather bag, tied at the neck with a horn spout
  { const sp = [x0 + 232, yF - 132];
    A.sack(C, sp, 6, 0.62, { col: '#7a3a24', dark: '#2a0e06', lit: '#c07a52', split: false, lumps: [[-6, 150, 40], [-40, 110, 18]] });
    C.raw(`<path d="M${f(sp[0] - 6)},${f(sp[1] + 2)}l2,-20l10,0l2,20z" fill="#d8c8a0" stroke="${INK}" stroke-width="2"/>`);
    items.push([sp[0] + 2, sp[1] - 22]); }
  // 3. mead: a stoneware bottle, honey-gold glaze, corked
  { const mb = [x0 + 330, yF + 30];
    const bt = A.lathe(C, mb, [[0, 30], [10, 36], [60, 38], [86, 30], [100, 14], [118, 11], [126, 13]], { lx: 1, e: 0.3, col: '#b8862e', dark: '#3a2006', lite: '#f8d888', spec: '#fffbe8', top: 'flat' });
    const ck = [mb[0], mb[1] - 128]; C.raw(`<path d="M${f(ck[0] - 9)},${f(ck[1] + 4)}l2,-16l14,0l2,16z" fill="#a8845a" stroke="${INK}" stroke-width="2"/>`);
    items.push([ck[0], ck[1] - 14]); }
  // the chest's front wall: planks, iron corner brackets, the hasp; the end board on the right
  { const yB = floorY - 6, front = [FL, FR, [x1, yB], [x0, yB]], side = [FR, BR, [BR[0], yB - dep], [x1, yB]];
    const gi = 'cf' + C.id_(); C.def(`<linearGradient id="${gi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#4a2a14"/></linearGradient>`);
    C.raw(`<path d="${A.DL(side, true)}" fill="#4a2a14" stroke="${INK}" stroke-width="3"/><path d="${A.DL(front, true)}" fill="url(#${gi})" stroke="${INK}" stroke-width="3.4"/>`);
    let pl = ''; for (let i = 1; i < 4; i++) { const y = yF + (yB - yF) * i / 4; pl += `M${f(x0)},${f(y)}L${f(x1)},${f(y)}`; }
    C.raw(`<path d="${pl}" stroke="${WD}" stroke-width="2.6"/><path d="M${f(x0)},${f(yF + 3)}L${f(x1)},${f(yF + 3)}" stroke="${WL}" stroke-width="3" opacity="0.8"/>`);
    for (const [cx, sd] of [[x0, 1], [x1, -1]]) { C.raw(`<path d="M${f(cx)},${f(yF)}l${f(sd * 40)},0l0,14l${f(-sd * 26)},0l0,26l${f(-sd * 14)},0z" fill="#2a2a2e" stroke="${INK}" stroke-width="2"/><path d="M${f(cx)},${f(yB)}l${f(sd * 40)},0l0,-14l${f(-sd * 26)},0l0,-26l${f(-sd * 14)},0z" fill="#2a2a2e" stroke="${INK}" stroke-width="2"/>`);
      for (const [dx, dy] of [[sd * 30, 7], [sd * 7, 30], [sd * 30, yB - yF - 7], [sd * 7, yB - yF - 30]]) C.raw(`<circle cx="${f(cx + dx)}" cy="${f(yF + dy)}" r="3" fill="#8a8a94" stroke="${INK}" stroke-width="1"/>`); }
    const hc = [(x0 + x1) / 2, yF + 30]; C.raw(`<rect x="${f(hc[0] - 22)}" y="${f(hc[1] - 26)}" width="44" height="54" rx="4" fill="#2a2a2e" stroke="${INK}" stroke-width="2.4"/><path d="M${f(hc[0])},${f(hc[1] - 4)}l0,16" stroke="#0a0a0a" stroke-width="5" stroke-linecap="round"/><circle cx="${f(hc[0])}" cy="${f(hc[1] - 6)}" r="5" fill="#0a0a0a"/><path d="M${f(hc[0] - 18)},${f(hc[1] - 22)}l36,0" stroke="#9a9aa4" stroke-width="2"/>`); }
  // straw spilling over the front rim
  C.raw(`<path d="${straw(() => yF - 2, 22)}" stroke="#e0c070" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  // steam off each new brew
  for (const q of items) P.puffs(C, q, 120, { n: 4, w: 30, op: 0.65, drift: 0.2 });
  require('fs').appendFileSync(dbg, `chest at ${at.map(Math.round)} bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} grip ${grip.map(Math.round)}\n`);
  return C.svg();
};
