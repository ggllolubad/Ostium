// The church: the chamber of doors (run_ui.gd show_hub). Rebuilt 2026-12-02 (Cole: the doors sat on top of an
// unrelated background; they should be part of the wall). The wall is laid out on the door grid the game uses:
// row 0, eight doors at x = 112 + 172c, y 128..353; row 1, seven at x = 198 + 172c, y 390..615; each door 150x225
// (the door art is 240x360, scale 0.625). Every door stands in a niche cut into the wall, its arch ring, jambs and
// impost blocks drawn in a FRONT layer over the door so its frame passes behind the wall face; engaged columns
// between the bays carry candles; row 0 stands on a gallery whose cornice holds the name plates, row 1 on a plinth.
// Writes grim/hub/church_bg.svg (the wall, behind the doors), grim/hub/church_front.svg (over them) and
// grim/hub/door_sel.svg (the chosen door's light).
const { Art, G, INK, smooth, poly, blob } = require('../gr');
const { dressing, mix, dark, light } = require('./kit');
const { masonry } = require('./surfaces');
const fs = require('fs');
const f = n => +(+n).toFixed(1);
fs.mkdirSync('grim/hub', { recursive: true });

const W = 1600, H = 1000, STONE = '#6a6052';
const DOORS = [];
for (let i = 0; i < 15; i++) { const row = i < 8 ? 0 : 1, col = row ? i - 8 : i; DOORS.push({ row, x: 112 + col * 172 + (row ? 86 : 0), y: 128 + row * 262 }); }
// the niche round a door at (x, y): a little wider than the door's own frame (x+6..x+144), a flat arch over it
const NI = { x0: -2, x1: 152, spring: 26 };
const RING = row => row ? 9 : 12;    // the arch ring's depth
const archTop = (d) => d.y - (d.row ? -6 : 2);   // the niche crown: row 0 at y-2, row 1 at y+6 (under the cornice)
// the crypt's side door at row 1's right end (run_ui.gd's crypt door hit area matches it)
const CRYPT = { x0: 1442, x1: 1566, top: 444, bot: 612 };   // lower than the world doors: a side door
const nichePath = (d, grow = 0) => { const x0 = d.x + NI.x0 - grow, x1 = d.x + NI.x1 + grow, ys = d.y + NI.spring, top = archTop(d) - grow;
  return `M${f(x0)} ${f(d.y + 228)} L${f(x0)} ${f(ys)} C${f(x0)} ${f(top - (ys - top) * 0.33)} ${f(x1)} ${f(top - (ys - top) * 0.33)} ${f(x1)} ${f(ys)} L${f(x1)} ${f(d.y + 228)} Z`; };

// ------------------------------------------------------------------ the wall, behind the doors
{
  const a = new Art(W, H, 4242), D = dressing(a), R = a.R;
  a.raw(`<rect width="${W}" height="${H}" fill="#120e0a"/>`);
  // the vault above: dark ribs gathering to a boss over the middle, the oculus's grey light falling on the wall top
  a.raw(`<rect x="0" y="0" width="${W}" height="110" fill="#0e0b08"/>`);
  for (let i = -7; i < 7; i++) { const xa = 800 + i * 128, xb = xa + 128; a.raw(`<path d="M${f(xa)} 110 Q${f(800 + i * 70)} 40 800 -30 Q${f(800 + (i + 1) * 70)} 40 ${f(xb)} 110 Z" fill="${mix('#2a241c', '#000', R() * 0.5)}"/>`); }
  for (let i = -7; i <= 7; i++) { const x = 800 + i * 128; a.raw(`<path d="M${f(x)} 110 Q${f(800 + i * 70)} 40 800 -30" stroke="${INK}" stroke-width="11" fill="none"/><path d="M${f(x)} 110 Q${f(800 + i * 70)} 40 800 -30" stroke="#5a5244" stroke-width="6" fill="none"/><path d="M${f(x - 2)} 108 Q${f(800 + i * 70 - 2)} 38 798 -30" stroke="#a89c80" stroke-width="1.2" fill="none" opacity="0.4"/>`); }
  a.raw(`<rect x="0" y="0" width="${W}" height="110" fill="${a.hatchPat(20, 3.6, 0.6)}" opacity="0.5"/>`);
  a.raw(a.glow(800, 40, 520, '#a8a49a', 0.12));
  // the wall: coursed ashlar from the vault to the floor
  a.raw(masonry(a, R, 0, 104, W, 660, STONE, { course: 28, block: 86, streaks: 14 }));
  // a string course under the vault
  a.shape({ d: `M0 98 L${W} 98 L${W} 118 L0 118 Z`, fill: '#7a705e', depth: 8, hatch: 80, mottle: 0.2, ink: 1.4,
    lines: Array.from({ length: 40 }, (_, k) => `M${k * 40 + 10} 99 L${k * 40 + 10} 117`), lineCol: '#2a241c', lineW: 0.8 });
  // the niches: the cut into the wall, dark inside, the right-hand reveal catching the light from upper left, the
  // left one and the soffit in shadow
  for (const d of DOORS) {
    const np = nichePath(d);
    a.raw(`<path d="${np}" fill="#0a0806" stroke="${INK}" stroke-width="2"/>`);
    const x1 = d.x + NI.x1, x0 = d.x + NI.x0, ys = d.y + NI.spring;
    a.raw(`<path d="M${f(x1 - 9)} ${f(ys)} L${f(x1)} ${f(ys - 4)} L${f(x1)} ${f(d.y + 228)} L${f(x1 - 9)} ${f(d.y + 224)} Z" fill="#7a6e5c" opacity="0.85"/><path d="M${f(x1 - 9)} ${f(ys)} L${f(x1 - 9)} ${f(d.y + 224)}" stroke="${INK}" stroke-width="1"/>`);
    a.raw(`<path d="M${f(x0)} ${f(ys - 4)} L${f(x0 + 9)} ${f(ys)} L${f(x0 + 9)} ${f(d.y + 224)} L${f(x0)} ${f(d.y + 228)} Z" fill="#2a241c"/>`);
    // a cold draught of light from the world beyond, leaking round the frame
    a.raw(a.glow(d.x + 75, d.y + 120, 110, '#6a7a80', 0.12));
  }
  // the gallery under row 0: its floor's edge as a cornice whose face carries the name plates, the shadow it throws
  a.raw(`<rect x="0" y="380" width="${W}" height="14" fill="#000" opacity="0.45"/>`);
  a.shape({ d: `M0 351 L${W} 351 L${W} 359 L0 359 Z`, fill: '#8a806c', depth: 3, hatch: 80, mottle: 0.2, ink: 1.2, hlOp: 0.2 });
  a.shape({ d: `M0 359 L${W} 359 L${W} 380 L0 380 Z`, fill: '#6e6454', depth: 7, hatch: 80, mottle: 0.25, ink: 1.4,
    lines: Array.from({ length: 22 }, (_, k) => `M${k * 76 + 30} 360 L${k * 76 + 30} 379`), lineCol: '#2a241c', lineW: 0.8 });
  a.raw(`<path d="M0 380 L${W} 380 L${W} 384 L0 384 Z" fill="#4a4236" stroke="${INK}" stroke-width="1"/>`);
  // the plinth under row 1, two steps, the name plates on its face
  a.shape({ d: `M0 613 L${W} 613 L${W} 620 L0 620 Z`, fill: '#8a806c', depth: 3, hatch: 80, mottle: 0.2, ink: 1.2, hlOp: 0.2 });
  a.shape({ d: `M0 620 L${W} 620 L${W} 642 L0 642 Z`, fill: '#665c4c', depth: 7, hatch: 80, mottle: 0.25, ink: 1.4,
    lines: Array.from({ length: 22 }, (_, k) => `M${k * 76 + 60} 621 L${k * 76 + 60} 641`), lineCol: '#2a241c', lineW: 0.8 });
  a.shape({ d: `M0 642 L${W} 642 L${W} 660 L0 660 Z`, fill: '#5a5244', depth: 6, hatch: 80, mottle: 0.25, ink: 1.4 });
  // name plates: worn bronze-edged slate tablets let into the cornice and the plinth, one under each door
  for (const d of DOORS) {
    const py = d.row ? 617 : 355, px = d.x - 12, pw = 174, ph = 22;
    a.shape({ d: `M${px} ${py} L${px + pw} ${py} L${px + pw} ${py + ph} L${px} ${py + ph} Z`, fill: '#2a2622', depth: 4, hatch: 30, mottle: 0.2, ink: 1.2, hlOp: 0.1 });
    a.raw(`<path d="M${px + 2} ${py + 1.5} L${px + pw - 2} ${py + 1.5}" stroke="#a8873e" stroke-width="1.2" opacity="0.6"/><path d="M${px + 2} ${py + ph - 1.5} L${px + pw - 2} ${py + ph - 1.5}" stroke="#5a4a2a" stroke-width="1.2" opacity="0.6"/>`);
    for (const nx of [px + 5, px + pw - 5]) a.raw(`<circle cx="${nx}" cy="${py + ph / 2}" r="2" fill="#8a7a50" stroke="${INK}" stroke-width="0.6"/>`);
  }
  // the outer bays at row 1's ends: at the left a hooded saint in a tall niche, candles at his feet; at the right the
  // crypt's side door (Cole, 2026-12-03: the crypt reached through the church itself, not a button): a low round-headed
  // opening, its oak door swung back against the reveal, steps going down into the dark, candlelight from below
  for (const [cx, sg] of [[96, 1]]) {
    const x0 = cx - 70, x1 = cx + 70, top = 396, bot = 612;
    a.raw(`<path d="M${x0} ${bot} L${x0} ${top + 50} C${x0} ${top - 6} ${x1} ${top - 6} ${x1} ${top + 50} L${x1} ${bot} Z" fill="#0a0806" stroke="${INK}" stroke-width="2"/>`);
    const sb = bot - 6, sh = 196, sw = 46;
    a.shape({ d: smooth([[cx - sw, sb], [cx - sw * 1.1, sb - sh * 0.5], [cx - sw * 0.6, sb - sh * 0.9], [cx, sb - sh], [cx + sw * 0.55, sb - sh * 0.9], [cx + sw * 1.05, sb - sh * 0.5], [cx + sw, sb]], true, 0.6), fill: '#4a453c', depth: 18, mottle: 0.3, hatch: 80, wash: 0.5,
      lines: [-0.4, 0, 0.4].map(k => ({ d: `M${f(cx + sw * k)} ${f(sb - sh * 0.8)} C${f(cx + sw * k - 4)} ${f(sb - sh * 0.5)} ${f(cx + sw * k + 4)} ${f(sb - sh * 0.3)} ${f(cx + sw * k)} ${f(sb)}`, w: 0.9, op: 0.7 })),
      decals: `<path d="M${f(cx - sw * 0.4)} ${f(sb - sh * 0.95)} C${f(cx - sw * 0.1)} ${f(sb - sh * 0.8)} ${f(cx + sw * 0.1)} ${f(sb - sh * 0.8)} ${f(cx + sw * 0.4)} ${f(sb - sh * 0.95)} L${f(cx + sw * 0.3)} ${f(sb - sh * 0.7)} L${f(cx - sw * 0.3)} ${f(sb - sh * 0.7)} Z" fill="#0a0806"/>` });
    for (let c = 0; c < 4; c++) { const cxx = cx - 40 + c * 26, ch = 14 + R() * 22; a.raw(`<rect x="${f(cxx - 3)}" y="${f(bot - ch)}" width="6" height="${f(ch)}" fill="#d8ccb0" stroke="${INK}" stroke-width="0.8"/>` + D.flame(cxx, bot - ch, 12, 3.4) + a.glow(cxx, bot - ch - 6, 40, '#ffb060', 0.22)); }
  }
  {
    const { x0, x1, top, bot } = CRYPT, cx = (x0 + x1) / 2, ys = top + 46;
    const opening = `M${x0} ${bot} L${x0} ${ys} C${x0} ${top - 4} ${x1} ${top - 4} ${x1} ${ys} L${x1} ${bot} Z`;
    a.raw(`<clipPath id="cryptOp"><path d="${opening}"/></clipPath><path d="${opening}" fill="#070504" stroke="${INK}" stroke-width="2.2"/>`);
    a.raw('<g clip-path="url(#cryptOp)">');
    // the stairwell, seen in true perspective from the church floor (eye 1.6 m up at the door): a short landing, then
    // the stair drops away down its own slope, so past the first tread's nosing the steps fall out of sight; the
    // side walls' courses and the low barrel over the stair all run down toward the stair's vanishing point, below
    // the eye; at the bottom, far down, candlelight on a landing
    const FP = 92, EYE = 1.35, YH = bot - FP * EYE, K = 0.72, Z0 = 1.08, HW = 0.62;   // a steep old stair beyond a short landing: from the door it drops out of sight below the landing's edge   // a steep old stair: its vanishing point well below the eye
    const Pj = (X, Y, Z) => [cx + FP * X / Z, YH + FP * (EYE - Y) / Z];
    const sl = Z => -K * Math.max(0, Z - Z0);                       // the stair's slope line (its nosings) at depth Z
    const ZF = 6.2, VPy = YH + FP * K;                              // far end; the stair's vanishing point
    const wallPoly = sd => [Pj(sd * HW, 0, 1), Pj(sd * HW, sl(ZF), ZF), Pj(sd * HW, sl(ZF) + 2.1, ZF), Pj(sd * HW, 2.3, 1)];
    for (const sd of [-1, 1]) {
      a.raw(`<path d="${poly(wallPoly(sd))}" fill="${sd < 0 ? '#2a231a' : '#1e1912'}"/>`);
      for (const [za, op] of [[2.2, 0.25], [3.4, 0.25], [4.6, 0.3]]) a.raw(`<path d="${poly([Pj(sd * HW, sl(za) - 0.6, za), Pj(sd * HW, sl(ZF) - 0.6, ZF), Pj(sd * HW, sl(ZF) + 2.4, ZF), Pj(sd * HW, sl(za) + 2.4, za)])}" fill="#000" opacity="${op}"/>`);
      a.raw(`<path d="${poly(wallPoly(sd))}" fill="${a.hatchPat(sd < 0 ? 70 : 110, 3.2, 0.5)}" opacity="0.5"/>`);
      // courses parallel to the stair's slope, and the joints between blocks, all running down into the depth
      for (let h = 0.3; h < 2.3; h += 0.3) { const pts = []; for (let Z = 1; Z <= ZF; Z += 0.25) pts.push(Pj(sd * HW, sl(Z) + h, Z)); a.raw(`<path d="M${pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L')}" stroke="${INK}" stroke-width="0.8" fill="none" opacity="0.55"/>`); }
      for (let Z = 1.3; Z < ZF; Z += 0.55) for (let h = 0.0; h < 2.2; h += 0.3) { const z2 = Z + ((h * 10) % 2 ? 0.27 : 0); const p0 = Pj(sd * HW, sl(z2) + h, z2), p1 = Pj(sd * HW, sl(z2) + h + 0.3, z2); a.raw(`<path d="M${f(p0[0])} ${f(p0[1])} L${f(p1[0])} ${f(p1[1])}" stroke="${INK}" stroke-width="0.6" opacity="0.4"/>`); }
    }
    // the low barrel over the stair, stepping down with it
    { const ceil = []; for (let Z = 1; Z <= ZF; Z += 0.25) ceil.push([Pj(-HW, sl(Z) + 2.1, Z), Pj(HW, sl(Z) + 2.1, Z)]);
      a.raw(`<path d="${poly([...ceil.map(c => c[0]), ...ceil.map(c => c[1]).reverse()])}" fill="#120e0a"/>`);
      for (let Z = 1.4; Z < ZF; Z += 0.7) { const c0 = Pj(-HW, sl(Z) + 2.1, Z), c1 = Pj(HW, sl(Z) + 2.1, Z); a.raw(`<path d="M${f(c0[0])} ${f(c0[1])} Q${f(cx)} ${f(c0[1] - FP * 0.25 / Z)} ${f(c1[0])} ${f(c1[1])}" stroke="${mix('#3a3228', '#e09a54', Math.min(1, Math.max(0, (Z - 2.2) / 3)) * 0.85)}" stroke-width="${f(Math.max(0.8, 3 / Z))}" fill="none"/>`); } }
    // the steps going down, drawn far to near so each nosing hides the near part of the tread below it: from the door
    // only a sliver of each tread shows past the nosing above it, the slivers getting thinner and darker as they fall
    // away, a hard dark line under every nosing
    { const N = 14, G = 0.27, RS = 0.19;
      for (let i = N - 1; i >= 0; i--) {
        const za = Z0 + G * i, zb = za + G, y = -RS * (i + 1), t = i / N, lit = Math.max(0, 0.75 - t * 1.6);
        const q = [Pj(-HW, y, za), Pj(HW, y, za), Pj(HW, y, zb), Pj(-HW, y, zb)];
        a.raw(`<path d="${poly(q)}" fill="${mix('#0e0b08', '#9a8664', lit)}"/>`);
        const n0 = Pj(-HW, y, za), n1 = Pj(HW, y, za); a.raw(`<path d="M${f(n0[0])} ${f(n0[1])} L${f(n1[0])} ${f(n1[1])}" stroke="#f0dcb0" stroke-width="${f(Math.max(0.6, 2.4 - t * 3))}" opacity="${f(Math.max(0, 0.95 - t * 1.7))}"/>`);
        const f0 = Pj(-HW, y, zb), f1 = Pj(HW, y, zb); a.raw(`<path d="M${f(f0[0])} ${f(f0[1])} L${f(f1[0])} ${f(f1[1])}" stroke="#050403" stroke-width="${f(Math.max(0.8, 2.6 - t * 2))}"/>`);
      }
    }
    // the landing inside the door, lit by the candle on it; its edge where the first step drops away
    { const land = [Pj(-HW, 0, 1), Pj(HW, 0, 1), Pj(HW, 0, Z0), Pj(-HW, 0, Z0)]; a.raw(`<path d="${poly(land)}" fill="#3e352a" stroke="${INK}" stroke-width="1"/>`);
      const n0 = Pj(-HW, 0, Z0), n1 = Pj(HW, 0, Z0); a.raw(`<path d="M${f(n0[0])} ${f(n0[1] + 1.5)} L${f(n1[0])} ${f(n1[1] + 1.5)}" stroke="#050403" stroke-width="3.2"/><path d="M${f(n0[0])} ${f(n0[1] - 0.5)} L${f(n1[0])} ${f(n1[1] - 0.5)}" stroke="#f0dcb0" stroke-width="1.6" opacity="0.75"/>`); }
    // an iron handrail on the left wall, on brackets, running down with the stair below the landing's edge
    { const rail = []; for (let Z = Z0; Z <= 5.2; Z += 0.1) rail.push(Pj(-HW + 0.06, sl(Z) + 0.7, Z));
      const d = 'M' + rail.map(p => f(p[0]) + ' ' + f(p[1])).join(' L');
      a.raw(`<path d="${d}" stroke="${INK}" stroke-width="3" fill="none"/><path d="${d}" stroke="#6a645a" stroke-width="1.3" fill="none"/>`);
      { const p = Pj(-HW + 0.06, 0.7, Z0), q = Pj(-HW + 0.06, 0, Z0); a.raw(`<path d="M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])}" stroke="${INK}" stroke-width="3.4"/><path d="M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])}" stroke="#6a645a" stroke-width="1.4"/>`); }   // its newel at the top
      for (const Z of [1.8, 2.7, 3.7]) { const p = Pj(-HW + 0.06, sl(Z) + 0.7, Z), q = Pj(-HW, sl(Z) + 0.64, Z); a.raw(`<path d="M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])}" stroke="${INK}" stroke-width="1.8"/>`); } }
    // a candle stub on the landing inside the door, lighting the reveal and the door
    { const sx = cx - 34, sy = bot - 4; a.raw(a.drip(sx - 2, sy - 12, 8, 1.4, '#d8ccb0') + `<rect x="${f(sx - 3.5)}" y="${f(sy - 16)}" width="7" height="16" fill="#d8ccb0" stroke="${INK}" stroke-width="0.8"/>` + D.flame(sx, sy - 16, 13, 3.6) + a.glow(sx, sy - 22, 60, '#ffb060', 0.35)); }
    a.raw('</g>');
    // the oak door, swung back against the right-hand reveal: its inner face foreshortened, planks, two iron straps,
    // the ring handle; its arched top edge
    { const dx0 = x1 - 34, dx1 = x1 - 4, dt = ys - 26, db = bot;
      const door = `M${dx0} ${db} L${dx0} ${dt + 18} Q${dx0 + 4} ${dt - 6} ${dx1} ${dt - 22} L${dx1} ${db} Z`;
      a.shape({ d: door, fill: '#4a3420', depth: 6, hatch: 80, mottle: 0.25, ink: 1.6, hlOp: 0.15,
        lines: [0.33, 0.66].map(k => `M${f(dx0 + (dx1 - dx0) * k)} ${f(dt + 10 - 30 * k)} L${f(dx0 + (dx1 - dx0) * k)} ${db}`), lineCol: '#1a120a', lineW: 1.2 });
      for (const y of [dt + 40, db - 44]) a.raw(`<path d="M${dx0} ${f(y + 4)} L${dx1} ${f(y - 4)} L${dx1} ${f(y + 4)} L${dx0} ${f(y + 12)} Z" fill="#2a2622" stroke="${INK}" stroke-width="1"/><circle cx="${dx0 + 6}" cy="${f(y + 7)}" r="1.6" fill="#6a645c"/>`);
      a.raw(`<ellipse cx="${dx0 + 14}" cy="${f((dt + db) / 2 + 8)}" rx="5" ry="7" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="${dx0 + 14}" cy="${f((dt + db) / 2 + 8)}" rx="5" ry="7" fill="none" stroke="#5a544c" stroke-width="1.6"/>`);
      }
    // the threshold: a worn sill stone
    a.shape({ d: `M${x0 - 6} ${bot - 4} L${x1 + 6} ${bot - 4} L${x1 + 8} ${bot + 2} L${x0 - 8} ${bot + 2} Z`, fill: '#8a806c', depth: 3, hatch: 80, ink: 1.2, hlOp: 0.2 });
  }
  // a name plate under the crypt door too, like the doors'
  { const px = CRYPT.x0 - 10, py = 617, pw = CRYPT.x1 - CRYPT.x0 + 20, ph = 22;
    a.shape({ d: `M${px} ${py} L${px + pw} ${py} L${px + pw} ${py + ph} L${px} ${py + ph} Z`, fill: '#2a2622', depth: 4, hatch: 30, mottle: 0.2, ink: 1.2, hlOp: 0.1 });
    a.raw(`<path d="M${px + 2} ${py + 1.5} L${px + pw - 2} ${py + 1.5}" stroke="#a8873e" stroke-width="1.2" opacity="0.6"/><path d="M${px + 2} ${py + ph - 1.5} L${px + pw - 2} ${py + ph - 1.5}" stroke="#5a4a2a" stroke-width="1.2" opacity="0.6"/>`); }
  // the floor: flags running back to the wall, the candle ring and the well's rim showing past the table
  a.raw(`<rect x="0" y="660" width="${W}" height="${H - 660}" fill="#2e2820"/>`);
  for (let r = 0; r < 9; r++) {
    const y0 = 660 + (r * r) * 4.4 + r * 10, y1 = 660 + ((r + 1) * (r + 1)) * 4.4 + (r + 1) * 10, n = 10 + r * 2;
    for (let k = 0; k < n; k++) { const t0 = (k + (r % 2) * 0.5) / n, t1 = (k + 1 + (r % 2) * 0.5) / n, X = (t, y) => 800 + (t - 0.5) * W * (1.1 + (y - 660) / 260);
      const q = [[X(t0, y0) + 2, y0 + 1], [X(t1, y0) - 2, y0 + 1], [X(t1, y1) - 2, y1 - 1], [X(t0, y1) + 2, y1 - 1]];
      a.raw(`<path d="${poly(q)}" fill="${mix('#3e382e', R() < 0.4 ? '#a89c80' : '#0c0a08', R() * 0.3)}" stroke="${INK}" stroke-width="1.3"/><path d="M${f(q[0][0] + 3)} ${f(q[0][1] + 2)} L${f(q[1][0] - 3)} ${f(q[1][1] + 2)}" stroke="#fff4dc" stroke-width="0.8" opacity="0.12"/>`); }
  }
  a.raw(`<rect x="0" y="660" width="${W}" height="${H - 660}" fill="${a.hatchPat(160, 3.6, 0.6)}" opacity="0.4"/><linearGradient id="floorD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.15"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient><rect x="0" y="660" width="${W}" height="${H - 660}" fill="url(#floorD)"/>`);
  a.raw(`<ellipse cx="800" cy="900" rx="440" ry="110" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cx="800" cy="900" rx="440" ry="110" fill="none" stroke="#a8873e" stroke-width="5"/>`);
  for (const [x, y] of [[300, 720], [1300, 720], [700, 690], [900, 690]]) for (let i = 0; i < 5; i++) { const cx = x - 24 + i * 12, h = 16 + R() * 30; a.raw(a.drip(cx, y - h, 10, 1.4, '#d8ccb0') + `<rect x="${cx - 4}" y="${f(y - h)}" width="8" height="${f(h)}" fill="#d8ccb0" stroke="${INK}" stroke-width="0.8"/>` + D.flame(cx, y - h, 12, 3.4) + a.glow(cx, y - h - 6, 60, '#ffb060', 0.3)); }
  // light: grey from the vault falling down the wall, warm from the floor candles rising up it, the ends in shadow
  a.raw(`<linearGradient id="wallFall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.35"/><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.15"/></linearGradient><rect width="${W}" height="${H}" fill="url(#wallFall)"/>`);
  a.raw(`<linearGradient id="wallEnds" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.6"/><stop offset="0.12" stop-color="#000" stop-opacity="0"/><stop offset="0.88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/></linearGradient><rect width="${W}" height="${H}" fill="url(#wallEnds)"/>`);
  a.raw(a.glow(800, 700, 700, '#ff9a4a', 0.12));
  fs.writeFileSync('grim/hub/church_bg.svg', a.svg());
}

// ------------------------------------------------------------------ the wall's face, over the doors
{
  const a = new Art(W, H, 4343), D = dressing(a), R = a.R;
  const wedge = (cx, cy, rw, rh, t0, t1, k0, k1) => { const P = (t, k) => [cx - Math.cos(t) * (rw + k), cy - Math.sin(t) * (rh + k)]; return [P(t0, k0), P(t1, k0), P(t1, k1), P(t0, k1)]; };
  for (const [i, d] of DOORS.entries()) {
    const x0 = d.x + NI.x0, x1 = d.x + NI.x1, ys = d.y + NI.spring, cx = d.x + 75, rw = (x1 - x0) / 2, rh = ys - archTop(d) - 4, dep = RING(d.row);
    // jambs: the wall's edge, a few px over the door frame's sides, stone blocks down to the step
    for (const [jx0, jx1, lit] of [[x0 - 6, x0 + 4, false], [x1 - 4, x1 + 6, true]]) {
      let y = ys + 6; const yb = d.y + 214;
      while (y < yb) { const h = Math.min(yb - y, 24 + R() * 14); a.shape({ d: `M${f(jx0)} ${f(y)} L${f(jx1)} ${f(y)} L${f(jx1)} ${f(y + h)} L${f(jx0)} ${f(y + h)} Z`, fill: mix(lit ? '#8a806c' : '#5a5244', R() < 0.5 ? '#d8cbb0' : '#1a1410', R() * 0.15), depth: 3, hatch: 80, mottle: 0.2, ink: 1.1, hl: lit }); y += h; }
    }
    // impost blocks at the springing
    for (const [bx0, bx1] of [[x0 - 9, x0 + 6], [x1 - 6, x1 + 9]]) a.shape({ d: `M${f(bx0)} ${f(ys - 2)} L${f(bx1)} ${f(ys - 2)} L${f(bx1 - 2)} ${f(ys + 7)} L${f(bx0 + 2)} ${f(ys + 7)} Z`, fill: '#8a806c', depth: 3, hatch: 80, ink: 1.2, hlOp: 0.2 });
    // the arch ring: wedge stones, the keystone standing proud; under row 0 the keystone reaches up to the string
    // course, under row 1 it carries the cornice like a corbel
    const n = 11;
    for (let k = 0; k < n; k++) {
      const key = k === Math.floor(n / 2), t0 = Math.PI * k / n, t1 = Math.PI * (k + 1) / n;
      const pts = key ? wedge(cx, ys, rw, rh, t0 - 0.02, t1 + 0.02, -3, dep + (d.row ? 6 : 4)) : wedge(cx, ys, rw, rh, t0, t1, 0, dep);
      if (key && d.row) { pts[2][1] = 383; pts[3][1] = 383; }
      a.shape({ d: poly(pts), fill: mix(key ? '#8a806c' : STONE, R() < 0.5 ? '#d8cbb0' : '#1a1410', R() * 0.18), depth: 3, hatch: 80, mottle: 0.2, ink: 1.2, hlOp: 0.16 });
    }
    // grime run down from the keystone, a crack through a few rings, a cobweb in a corner of every third niche
    if (R() < 0.5) a.raw(`<path d="M${f(cx + (R() - 0.5) * 60)} ${f(archTop(d) - dep + 2)} l${f((R() - 0.5) * 8)} ${f(8 + R() * 8)} l${f((R() - 0.5) * 8)} ${f(6 + R() * 8)}" stroke="${INK}" stroke-width="1" fill="none"/>`);
    if (i % 3 === 1) { const wx = x1 - 4, wy = ys + 8; let w = ''; for (let q = 0; q < 5; q++) w += `<path d="M${wx} ${wy} L${f(wx - 6 - q * 5)} ${f(wy + q * 6)}" stroke="#c8c0b0" stroke-width="0.6" opacity="0.5"/>`; for (let r = 1; r < 4; r++) w += `<path d="M${f(wx - r * 7)} ${f(wy)} Q${f(wx - r * 6)} ${f(wy + r * 4)} ${f(wx - r * 2)} ${f(wy + r * 8)}" stroke="#c8c0b0" stroke-width="0.5" fill="none" opacity="0.45"/>`; a.raw(w); }
  }
  // the crypt door's frame: jambs and a ring of wedge stones, the keystone carved with a skull (memento mori)
  { const { x0, x1, top, bot } = CRYPT, cx = (x0 + x1) / 2, ys = top + 46, rw = (x1 - x0) / 2, rh = ys - top + 2;
    for (const [jx0, jx1, lit] of [[x0 - 8, x0 + 3, false], [x1 - 3, x1 + 8, true]]) { let y = ys + 4; while (y < bot - 6) { const h = Math.min(bot - 6 - y, 22 + R() * 12); a.shape({ d: `M${f(jx0)} ${f(y)} L${f(jx1)} ${f(y)} L${f(jx1)} ${f(y + h)} L${f(jx0)} ${f(y + h)} Z`, fill: mix(mix(lit ? '#8a806c' : '#5a5244', '#1a1410', 0.18), R() < 0.5 ? '#d8cbb0' : '#1a1410', R() * 0.12), depth: 3, hatch: 80, mottle: 0.2, ink: 1.1, hl: lit }); y += h; } }
    const n = 9;
    for (let k = 0; k < n; k++) { const key = k === 4, t0 = Math.PI * k / n, t1 = Math.PI * (k + 1) / n; const pts = key ? wedge(cx, ys, rw, rh, t0 - 0.03, t1 + 0.03, -2, 20) : wedge(cx, ys, rw, rh, t0, t1, 0, 12);
      a.shape({ d: poly(pts), fill: mix(mix(key ? '#8a806c' : STONE, '#1a1410', 0.18), R() < 0.5 ? '#d8cbb0' : '#1a1410', R() * 0.12), depth: 3, hatch: 80, mottle: 0.2, ink: 1.2, hlOp: 0.12 }); }
    // the skull on the keystone, small and worn
    { const kx = cx, ky = top - 6; a.raw(`<path d="M${kx - 7} ${ky + 2} C${kx - 8} ${ky - 9} ${kx + 8} ${ky - 9} ${kx + 7} ${ky + 2} L${kx + 4} ${ky + 7} L${kx - 4} ${ky + 7} Z" fill="#a89c80" stroke="${INK}" stroke-width="1.1"/><path d="M${kx + 1} ${ky - 6} C${kx + 7} ${ky - 5} ${kx + 8} ${ky} ${kx + 6} ${ky + 3} L${kx + 4} ${ky + 7} L${kx + 1} ${ky + 7} Z" fill="${a.hatchPat(60, 2, 0.5)}" opacity="0.8"/><circle cx="${kx - 3}" cy="${ky}" r="2" fill="${INK}"/><circle cx="${kx + 3}" cy="${ky}" r="2" fill="${INK}"/><path d="M${kx - 3} ${ky + 5} L${kx + 3} ${ky + 5}" stroke="${INK}" stroke-width="0.8"/>`); }
  }
  // engaged columns between the bays of each row, each with a candle on its capital; their bases over the ends of
  // the doors' steps
  for (const row of [0, 1]) {
    const ds = DOORS.filter(d => d.row === row), y0 = ds[0].y, y1 = ds[0].y + 225;
    const xs = ds.slice(0, -1).map(d => d.x + 161);
    xs.unshift(ds[0].x - 11); xs.push(ds[ds.length - 1].x + 161);
    for (const x of xs) {
      const cw = 9;
      a.shape({ d: `M${f(x - cw)} ${f(y0 + 34)} L${f(x + cw)} ${f(y0 + 34)} L${f(x + cw)} ${f(y1 - 10)} L${f(x - cw)} ${f(y1 - 10)} Z`, fill: '#7a705e', depth: 7, hatch: 80, mottle: 0.2, ink: 1.3, hlOp: 0.18,
        lines: [`M${f(x - cw * 0.35)} ${f(y0 + 36)} L${f(x - cw * 0.35)} ${f(y1 - 12)}`], lineCol: '#fff4dc', lineW: 1.2 });
      a.shape({ d: `M${f(x - cw - 5)} ${f(y0 + 24)} L${f(x + cw + 5)} ${f(y0 + 24)} L${f(x + cw)} ${f(y0 + 36)} L${f(x - cw)} ${f(y0 + 36)} Z`, fill: '#8a806c', depth: 4, hatch: 80, ink: 1.3, hlOp: 0.2,
        lines: [`M${f(x - cw - 2)} ${f(y0 + 29)} Q${f(x)} ${f(y0 + 33)} ${f(x + cw + 2)} ${f(y0 + 29)}`], lineCol: INK, lineW: 0.8 });
      a.shape({ d: `M${f(x - cw - 3)} ${f(y1 - 12)} L${f(x + cw + 3)} ${f(y1 - 12)} L${f(x + cw + 6)} ${f(y1)} L${f(x - cw - 6)} ${f(y1)} Z`, fill: '#8a806c', depth: 4, hatch: 80, ink: 1.3, hlOp: 0.2 });
      // the candle and its drips over the capital's edge
      const ch = 12 + R() * 12, ct = y0 + 24 - ch;
      a.raw(a.drip(x - 3, y0 + 22, 8, 1.4, '#d8ccb0') + `<rect x="${f(x - 4)}" y="${f(ct)}" width="8" height="${f(ch)}" fill="#ddd0a8" stroke="${INK}" stroke-width="0.8"/><path d="M${f(x - 4)} ${f(ct + 2)} q2 4 0 8 M${f(x + 3)} ${f(ct + 1)} q-1 3 0 6" stroke="#f4ead0" stroke-width="1.2" fill="none"/>` + D.flame(x, ct, 11, 3.2) + a.glow(x, ct - 6, 70, '#ffb060', 0.28));
    }
  }
  fs.writeFileSync('grim/hub/church_front.svg', a.svg(false));
}

// ------------------------------------------------------------------ the chosen door's light, in door coordinates
{
  const a = new Art(240, 360, 7);
  const fr = 'M10 360 L10 40 C10 10 230 10 230 40 L230 360 Z';
  a.raw(`<radialGradient id="sel" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#ffcf80" stop-opacity="0"/><stop offset="0.7" stop-color="#ffb050" stop-opacity="0.12"/><stop offset="1" stop-color="#ffb050" stop-opacity="0.35"/></radialGradient>`);
  a.raw(`<path d="${fr}" fill="url(#sel)"/><path d="${fr}" fill="none" stroke="#ffd890" stroke-width="7" opacity="0.35"/><path d="${fr}" fill="none" stroke="#e8c070" stroke-width="2.4"/>`);
  fs.writeFileSync('grim/hub/door_sel.svg', a.svg(false));
}
{
  const { x0, x1, top, bot } = CRYPT, w = x1 - x0, h = bot - top, ys = 46;
  const a = new Art(w, h, 8);
  const fr = `M3 ${h} L3 ${ys} C3 -2 ${w - 3} -2 ${w - 3} ${ys} L${w - 3} ${h} Z`;
  a.raw(`<radialGradient id="csel" cx="0.5" cy="0.7" r="0.7"><stop offset="0" stop-color="#ffcf80" stop-opacity="0.1"/><stop offset="0.7" stop-color="#ffb050" stop-opacity="0.12"/><stop offset="1" stop-color="#ffb050" stop-opacity="0.3"/></radialGradient>`);
  a.raw(`<path d="${fr}" fill="url(#csel)"/><path d="${fr}" fill="none" stroke="#ffd890" stroke-width="6" opacity="0.35"/><path d="${fr}" fill="none" stroke="#e8c070" stroke-width="2.2"/>`);
  fs.writeFileSync('grim/hub/crypt_sel.svg', a.svg(false));
}
console.log('church: bg, front, door_sel, crypt_sel');
