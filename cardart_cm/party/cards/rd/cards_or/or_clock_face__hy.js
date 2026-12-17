'use strict';
// Dial (or_clock_face, Chronomancer). Chain: the great brass dial on the abbey wall, glowing -> one numeral (four
// o'clock) has been prised off it: its seat is bare, the brass there unweathered, two empty screw holes and the scratches
// of the blade that lifted it -> the Chronomancer stands before it, head lifted to it, her staff planted, the stolen
// numeral tucked in her rope belt: one hour kept back for the company (next round's vigour).
// Anchor: the dial (cut-out, patched; centre and numeral ring traced): the bare seat is drawn on the traced ring at the
// four o'clock angle in the dial's own pixel frame, between the traced chapter-ring lines (r 277 and 389), which are
// carried across it; the dial hangs on the wall from a forged hook over its top (the hook from the dial's traced top).
// The numeral in her belt is placed on her rope belt (the rig's torso, at the belt's measured height in front of her hip).
// Layers: sky -> wall -> floor -> the dial's shadow on the wall -> its glow -> hook -> dial -> bare seat -> the
// Chronomancer (mirrored) -> the numeral in her belt.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), S = require('../surf'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_clock_face', C = hy.card(id, { land: [430, 230] }); P.inkDefs(C);
  const yb = 520, Lp = [860, 60];
  O.wall(C, yb, Lp, { lf: [690, 240], lr: 640, dark: 0.93, warm: 0.3 });
  O.flags(C, yb, { vp: [560, -300], lp: [560, 600], lr: 520, col: '#605852', lop: 0.4 });
  // ---- the dial: centre on the wall, 400 px across
  const c0 = O.traced(id, 'c'), Fd = require(`${'/home/claude/cardart_cm'}/trace/or__${id}.json`), s = 200 / Fd.r, dc = [700, 262];
  const H = O.place(id, c0, dc, 0, s), R = 200;
  // its shadow on the wall (the lamp is up and to the right), and its glow
  C.raw(`<circle cx="${f(dc[0] - 16)}" cy="${f(dc[1] + 20)}" r="${R + 4}" fill="#100808" opacity="0.55" filter="url(#soft)"/>`);
  C.raw(`<circle cx="${f(dc[0])}" cy="${f(dc[1])}" r="${R + 40}" fill="#f0c060" opacity="0.22" filter="url(#soft2)"/>`);
  // the hook: an iron hook driven into a joint of the wall above, the dial's top rim resting in its crook
  O.litG(C, () => { const t = [dc[0], dc[1] - R + 4]; C.raw(`<path d="M${f(t[0] - 6)},${f(t[1] - 42)} L${f(t[0] + 6)},${f(t[1] - 42)} L${f(t[0] + 5)},${f(t[1] - 6)} Q${f(t[0] + 5)},${f(t[1] + 8)} ${f(t[0] - 8)},${f(t[1] + 8)} L${f(t[0] - 8)},${f(t[1] - 2)} Q${f(t[0] - 4)},${f(t[1] - 2)} ${f(t[0] - 5)},${f(t[1] - 10)} Z" fill="#3a3a40" stroke="#0a0a0c" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(t[0] + 3)},${f(t[1] - 40)} L${f(t[0] + 3)},${f(t[1] - 8)}" stroke="#a8a8b4" stroke-width="1.6" opacity="0.8"/><ellipse cx="${f(t[0])}" cy="${f(t[1] - 44)}" rx="10" ry="5" fill="#2a2a30" stroke="#0a0a0c" stroke-width="2"/>`); });
  O.drawLit(C, H);
  // ---- the bare seat of the four o'clock numeral, in the dial's own frame
  O.inImg(C, H, C2 => { const [cx, cy] = c0, a0 = 17, a1 = 51, r0 = 262, r1 = 404, rad = a => a * Math.PI / 180, P2 = (a, r) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
    const arc = (r, A0, A1) => { const p = []; for (let k = 0; k <= 16; k++) p.push(P2(A0 + (A1 - A0) * k / 16, r)); return p; };
    const sector = [...arc(r0, a0, a1), ...arc(r1, a1, a0)], cid = 'ds' + C.id_();
    C.def(`<mask id="${cid}m" maskUnits="userSpaceOnUse" x="0" y="0" width="964" height="971"><path d="${O.D(sector, true)}" fill="#fff" filter="url(#soft)"/></mask><clipPath id="${cid}"><path d="${O.D(sector, true)}"/></clipPath><filter id="${cid}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.26  0 0 0 0 0.12  0 0 0 0.55 0"/></filter>`);
    // the plate's bed: a shallow sunk rectangle (radial, like the numerals), clean bright brass inside where the plate
    // kept the grime off, a dark lip of old grime round it, its far side in shadow
    const u = [Math.cos(rad(30)), Math.sin(rad(30))], n = [-u[1], u[0]], Q = (r, t) => [cx + u[0] * r + n[0] * t, cy + u[1] * r + n[1] * t];
    const bed = [Q(292, -44), Q(376, -44), Q(376, 44), Q(292, 44)];
    C2.raw(`<g mask="url(#${cid}m)"><path d="${O.D(sector, true)}" fill="#8e7442"/><rect x="${f(cx + 150)}" y="${f(cy + 40)}" width="300" height="340" filter="url(#${cid}n)" opacity="0.55"/>`
      + `<path d="${O.D(bed, true)}" fill="#2a1e0c" opacity="0.55" transform="translate(4,5)"/><path d="${O.D(bed, true)}" fill="#d4b46c" stroke="#3a2a10" stroke-width="6" stroke-linejoin="round"/>`
      + `<path d="${O.D([bed[0], bed[1]])}" stroke="#5a4420" stroke-width="7" opacity="0.7"/><path d="${O.D([Q(296, 40), Q(372, 40)])}" stroke="#fff4cc" stroke-width="3" opacity="0.7"/>`
      // two empty screw holes, and the scratches of the blade that prised it up
      + [292, 376].map(r => { const p = P2(30, r); return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="9" fill="#1a1208"/><circle cx="${f(p[0] - 2)}" cy="${f(p[1] - 2)}" r="3" fill="#6a5430"/>`; }).join('')
      + [[22, 330, 40], [26, 346, 52], [37, 312, 22]].map(([a, r, L]) => { const p = P2(a, r), q = P2(a + 3, r + L); return `<path d="M${f(p[0])},${f(p[1])}L${f(q[0])},${f(q[1])}" stroke="#fff0c0" stroke-width="2.4" opacity="0.8"/>`; }).join('')
      + `</g>`
      // the chapter ring's two lines carried across
      + `<path d="${O.D(arc(277, a0 - 2, a1 + 2))}" fill="none" stroke="#2a1e10" stroke-width="5"/><path d="${O.D(arc(389, a0 - 2, a1 + 2))}" fill="none" stroke="#2a1e10" stroke-width="5"/>`); });
  // ---- the Chronomancer at left, her staff planted (the rig's own staff in her near fist), head lifted to the dial
  const o = { cls: 'oracle_chronomancer', at: [236, 468], scale: 1.24, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'] }, pose = { torso: -6, head: -26, upperarm_n: 24, forearm_n: 10 };
  const Rc = O.hero(C, pose, o);
  P.ground(C, 236, 230, 612, 0.45);
  Rc.put();
  // ---- the numeral in her belt: a brass plate with four bars, tucked behind the rope in front of her hip
  // the belt: the rig's rope crosses her hip on the line y = 447.5 + 0.07 (x - 150) here (measured on the render: its
  // middle at x 150, 190, 230 is y 447, 449, 453). The plate is tucked behind it at x 196, and the rope is drawn again
  // over the plate along that same line, in the rope's own tones, so it passes in front
  { const ry = x => 447.5 + 0.07 * (x - 150), bx = 196, by = ry(196);
    C.raw(`<g transform="translate(${f(bx)},${f(by - 6)}) rotate(8)"><rect x="-15" y="-28" width="30" height="50" rx="3" fill="#c8a050" stroke="#1a1006" stroke-width="2.4"/>`
      + [-9, -3, 3, 9].map(x => `<rect x="${x - 2.1}" y="-22" width="4.2" height="38" fill="#3a2810"/>`).join('') + `<path d="M-13,-25 L13,-25" stroke="#fff0c0" stroke-width="2" opacity="0.8"/></g>`);
    S.rope(C, [[bx - 22, ry(bx - 22)], [bx, by], [bx + 22, ry(bx + 22)]], 9, { col: '#56422e', dark: '#241a10', lite: '#8a7050' }); }
  return C.svg();
};
