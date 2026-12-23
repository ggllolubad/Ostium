s=open('c_the_hand.js').read()
i=s.index("  const heel = smooth([[-10, 60]"); j=s.index("  return { s, inkS };\n}\nfunction handThumb()")
s=s[:i]+s[j:]
new='''// one gauntleted finger along a bent centre line, root to tip: overlapping plates on a leather glove, blunt at the end, the upper
// edge struck by the cards' light and the lower in hatched shadow
function finger(pts, w0, w1, seams) {
  let s = '', inkS = '';
  const N = 14, cl = [], at = t => { const q = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(q)), u = q - k, p = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    return [0, 1].map(c => 0.5 * (2 * p(k)[c] + (p(k + 1)[c] - p(k - 1)[c]) * u + (2 * p(k - 1)[c] - 5 * p(k)[c] + 4 * p(k + 1)[c] - p(k + 2)[c]) * u * u + (3 * p(k)[c] - p(k - 1)[c] - 3 * p(k + 1)[c] + p(k + 2)[c]) * u * u * u)); };
  for (let i = 0; i <= N; i++) cl.push(at(i / N));
  const dir = i => { const a = cl[Math.max(0, i - 1)], b = cl[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const wid = i => w0 + (w1 - w0) * i / N + 2.2 * Math.sin(i * 1.4), off = (i, k) => { const d = dir(i), n = [-d[1], d[0]], up = n[1] < 0 ? 1 : -1, w = wid(i) * k * up; return [cl[i][0] + n[0] * w, cl[i][1] + n[1] * w]; };   // k = 1: the upper edge
  const d1 = dir(N), tip = [0.82, 0.4, -0.05, -0.5, -0.86].map(k => { const o = off(N, k), e = Math.sqrt(1 - k * k) * w1 * 0.92; return [o[0] + d1[0] * e, o[1] + d1[1] * e]; });
  const top = cl.map((_, i) => off(i, 1)), bot = cl.map((_, i) => off(i, -1)), d = smooth(top.concat(tip, bot.slice().reverse()), true, 0.8);
  s += `<path d="${d}" transform="translate(5 13)" fill="#000" opacity="0.5" filter="${blurF(6)}"/>`;
  s += fill(d, ST.front) + `<g clip-path="${clip(d)}">` + fill(smooth(top.concat(tip.slice(0, 2), cl.map((_, i) => off(i, 0.30)).reverse()), true, 0.5), ST.top);
  const dk = smooth(bot.concat(tip.slice(3).reverse(), cl.map((_, i) => off(i, -0.36)).reverse()), true, 0.5);
  s += fill(dk, ST.under, 0.9) + hatch(dk, null, { op: 0.6, cross: true, op2: 0.35 }) + `<path d="${d}" fill="url(#mottle)" opacity="0.75"/><path d="${d}" fill="url(#grit)" opacity="0.65"/>` + ink(smooth(cl.map((_, i) => off(i, 0.72)), false), 3, 0.85, ST.spec);
  for (const i of seams) {   // each plate rides over the next: a bowed edge, a sliver of shade under it, a rivet
    const e = k => { const q = off(i, k); return [q[0] + d1[0] * 7 * (1 - k * k), q[1] + d1[1] * 7 * (1 - k * k)]; }, f = [1.1, 0.5, 0, -0.5, -1.1].map(e);
    s += fill(smooth(f.concat(f.map(q => [q[0] + dir(i)[0] * 9, q[1] + dir(i)[1] * 9]).reverse()), true, 0.3), '#000', 0.4) + ink(smooth(f.map(q => [q[0] - dir(i)[0] * 4, q[1] - dir(i)[1] * 4]).slice(0, 3), false), 2.4, 0.7, ST.spec); inkS += ink(smooth(f, false), LW + 0.4);
  }
  s += '</g>'; for (const i of seams) { const q = off(Math.max(0, i - 2), 0.05); s += rivet(q[0], q[1], 4.2); }
  return { s, inkS: inkS + ink(d, HW) };
}
// the fingers that show: the forefinger's end comes round the edge of the cards from behind (under them), and the last two are curled
// round the cards' foot into the palm (over them), so the hand is seen to hold what it holds (2026-12-23)
const handFore = () => finger([[-20, -50], [-84, -112], [-146, -150]], 30, 23, [5, 10]);
function handCurl() {
  const a = finger([[96, 78], [30, 76], [-34, 88]], 25, 21, [4, 9]), b = finger([[104, 30], [36, 20], [-40, 34]], 28, 24, [4, 9]);
  return { s: a.s + `<g filter="url(#wob)">${a.inkS}</g>` + b.s + `<g filter="url(#wob)">${b.inkS}</g>` };
}
'''
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
R("function handThumb() {",new+"function handThumb() {")
R("const HB = handBack(), HT = handThumb();","const HB = handBack(), HF = handFore(), HC = handCurl(), HT = handThumb();")
R("place(g, a, left, HB.s + `<g filter=\"url(#wob)\">${HB.inkS}</g>`)","place(g, a, left, HB.s + `<g filter=\"url(#wob)\">${HB.inkS}</g>` + HF.s + `<g filter=\"url(#wob)\">${HF.inkS}</g>`)")
R("place(g, a, left, HT.s +","place(g, a, left, HC.s + HT.s +")
R("the fingers are behind the cards and do\n// not show; the thumb","the fingers go up behind the cards\n// (handFore, handCurl: what shows of them); the thumb")
R("title({ x: 630, y: 262, size: 372, sub: 'A Dark Fantasy Roguelike Deckbuilder', subY: 308, subSize: 30 })","title({ x: 630, y: 268, size: 334, sub: 'A Dark Fantasy Roguelike Deckbuilder', subY: 314, subSize: 30 })")
# the King as he is now in the game (2026-12-23)
R("  inkS += ink(beard, LW, 0.8);\n","""  inkS += ink(beard, LW, 0.8);
  // as he is drawn now (rigs_li/drowned_king, 2026-12-22): the wet hair hanging from under the crown past his ears, a moustache drooping
  // either side of the mouth, and the hole rotted through one cheek with the teeth showing
  for (const sx of [1, -1]) {
    const lock = smooth(M([[168, -196], [236, -176], [272, -60], [286, 80], [292, 240], [262, 400], [232, 330], [226, 180], [216, 60], [204, -60], [182, -140]], sx));
    s += fill(lock, '#3c4643') + `<g clip-path="${clip(lock)}">`;
    for (let k = 0; k < 15; k++) { const x0 = 172 + k * 7, w = (R() - 0.5) * 16; s += ink(smooth(M([[x0 - 6, -200], [x0 + 20 + w, -40], [x0 + 26 - w, 130], [x0 + 18 + w, 400]], sx), false), 2 + R() * 3.4, 0.6, k % 3 ? '#141a1b' : '#8d9a96'); }
    s += '</g>'; inkS += ink(lock, LW + 0.6) + ink(smooth(M([[214, -170], [244, -30], [250, 150], [240, 320]], sx), false), LW * 0.8, 0.7);
    const mo = smooth(M([[2, 134], [40, 130], [84, 142], [116, 176], [128, 230], [124, 286], [106, 236], [84, 190], [46, 162], [4, 158]], sx));
    s += fill(mo, '#66716c') + `<g clip-path="${clip(mo)}">`;
    for (let k = 0; k < 7; k++) s += ink(smooth(M([[4, 136 + k * 4], [54, 138 + k * 5], [96 - k * 2, 170 + k * 5], [120 - k * 3, 280]], sx), false), 2.4, 0.65, k % 2 ? '#1a2021' : '#a9b5af');
    s += '</g>'; inkS += ink(mo, LW + 0.4);
  }
  { const hole = smooth(T([[128, 118], [160, 120], [186, 146], [190, 172], [166, 178], [138, 156]]));
    s += fill(hole, '#090b0c') + `<g clip-path="${clip(hole)}">`; for (let k = 0; k < 4; k++) s += `<path d="${smooth(T([[132 + k * 14, 126 + k * 9], [145 + k * 14, 128 + k * 10], [143 + k * 14, 150 + k * 9], [131 + k * 14, 146 + k * 9]]), true, 0.7)}" fill="#b9b294" stroke="${INK}" stroke-width="2"/>`;
    s += '</g>'; inkS += ink(hole, LW + 0.6) + ink(smooth(T([[190, 172], [204, 188], [200, 206]]), false), LW * 0.8) + ink(smooth(T([[128, 118], [116, 104]]), false), LW * 0.8); }
""")
R("  s += fill(band, '#4a4438') + hatch(band, band, { op: 0.55, pat: 'hD', cross: true, op2: 0.3 });\n","""  s += fill(band, '#7b6a40') + hatch(band, band, { op: 0.5, pat: 'hD', cross: true, op2: 0.25 });
  // the gilt circlet: gone green in its seams, dark sea-stones set along it, ermine showing under its lower edge
  for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9; s += `<ellipse cx="${f1(lerp(top[0], top[4], t)[0])}" cy="${f1(oy - 160 * KS - Math.sin(t * Math.PI) * 34)}" rx="${f1(14 + R() * 14)}" ry="6" fill="#3f6a5c" opacity="0.6"/>`; }
  for (const t of [0.14, 0.32, 0.5, 0.68, 0.86]) { const x = lerp(top[0], top[4], t)[0], y = oy - 146 * KS - Math.sin(t * Math.PI) * 38, r = t === 0.5 ? 17 : 12; s += `<rect x="${f1(x - r)}" y="${f1(y - r * 0.8)}" width="${f1(r * 2)}" height="${f1(r * 1.6)}" rx="4" fill="#1f474c" stroke="${INK}" stroke-width="4"/><path d="M${f1(x - r * 0.6)} ${f1(y - r * 0.35)} h${f1(r * 0.8)}" stroke="#a9d8dc" stroke-width="3" opacity="0.8"/>`; }
  { let e = []; for (let k = 0; k <= 26; k++) { const t = k / 26, x = lerp(bot[4], bot[0], t)[0], y = oy - 122 * KS - Math.sin(t * Math.PI) * 37; e.push([x, y + (k % 2 ? 22 : 9) + R() * 5]); } const er = P(bot.slice().reverse().concat(e.reverse())) + ' Z'; s += fill(er, '#8f968f') + hatch(er, er, { op: 0.4, pat: 'hC' }); inkS += ink(er, LW); }
""")
R("wood: '#4f4a40', woodL: '#8d9294'","wood: '#67583a', woodL: '#a3946c'")
open('c_the_hand.js','w').write(s)
