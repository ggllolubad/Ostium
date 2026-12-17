'use strict';
// Weld Burn (hybrid): a still life of the bulwark's forearm with the barbed plate welded onto the gauntlet's cuff. The
// weld seam glows orange, the skin above the cuff is blistered red, and a wisp of smoke rises off the seam. No foe, no
// bandage, no table; the only light in it is the seam's.
const hy = require('../hy');
const P = require('../parts');
const { smooth, f } = require('../kit');
module.exports = () => {
  const A = -16, X0 = 150, Y0 = 470, S = 1.18, rad = A * Math.PI / 180;
  const W = (x, y) => [X0 + S * (x * Math.cos(rad) - y * Math.sin(rad)), Y0 + S * (x * Math.sin(rad) + y * Math.cos(rad))];
  const C = hy.card('weld_burn', { land: W(525, -66) }), pal = C.pal;
  const SK = '#bf8a70', RUST = '#5a4436';
  C.raw('<g filter="url(#fig)">');
  C.g(`translate(${X0},${Y0}) rotate(${A}) scale(${S})`, G => {
    // the upper arm in its mail sleeve, down out of the frame from the elbow
    G.cel('M-70,-40C-20,-30 30,10 40,60L-40,520L-260,520C-200,300 -150,80 -110,0C-100,-30 -90,-44 -70,-40Z', P.MAIL, { w: 5, shadow: 'M-110,0C-60,20 -20,60 -30,120L-150,520L-260,520C-200,300 -150,80 -110,0Z' });
    for (let y = 30; y < 520; y += 22) G.line(`M${-150 + y * -0.28},${y}Q${-80 + y * -0.2},${y + 8} ${20 + y * -0.12},${y - 2}`, { w: 2, col: '#2a2a2e', op: 0.5 });
    // the bare forearm, from the elbow, reddened and blistered for a hand's width above the cuff
    const arm = 'M-30,-70C60,-84 260,-64 450,-50L450,48C260,60 90,80 -10,76C-60,72 -76,-60 -30,-70Z';
    const cid = 'wbarm'; G.def(`<clipPath id="${cid}"><path d="${arm}"/></clipPath>`);
    G.cel(arm, SK, { w: 5, shadow: 'M-60,20C60,24 260,20 450,16L450,48C260,60 90,80 -10,76C-50,72 -60,40 -60,20Z', light: 'M-20,-62C60,-74 260,-54 450,-42L450,-30C260,-40 60,-56 -20,-48Z', li: 'rgba(255,230,200,0.4)' });
    G.raw(`<g clip-path="url(#${cid})"><ellipse cx="450" cy="-4" rx="160" ry="80" fill="#c03a22" opacity="0.5" filter="url(#soft2)"/><ellipse cx="455" cy="-10" rx="70" ry="60" fill="#a82414" opacity="0.5" filter="url(#soft)"/></g>`);
    G.line('M180,-20Q260,-26 330,-22', { w: 2.5, col: '#6a3a28', op: 0.45 });
    for (const [x, y, r] of [[348, -30, 5], [366, -14, 7], [384, -40, 5.5], [404, 2, 8], [376, 18, 4.5], [418, -26, 6.5], [430, 22, 5], [336, 2, 3.5], [398, -48, 4.5], [358, 34, 3.5], [424, -6, 4], [392, -22, 3.5], [440, -40, 4.5]]) {
      G.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="#eebca0" stroke="#5a1a0c" stroke-width="2"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff4e8" opacity="0.8"/>`); }
    // the gauntlet's cuff: a flared bell of plate over the wrist, a rolled edge where it meets the skin, rivets round it
    G.cel('M430,-70C470,-62 540,-58 610,-56L610,56C540,58 470,62 430,70Z', P.STEEL_M, { w: 5, shadow: 'M430,20C470,22 540,24 610,24L610,56C540,58 470,62 430,70Z', light: 'M440,-56C480,-50 540,-48 610,-46L610,-34C540,-36 480,-38 440,-42Z', li: 'rgba(255,250,235,0.45)' });
    G.cel('M422,-74C432,-70 440,-40 440,0C440,40 432,70 422,74C412,70 408,40 408,0C408,-40 412,-70 422,-74Z', P.STEEL, { w: 4.5 });
    for (const [x, y] of [[470, -36], [470, 34], [560, -34], [560, 34]]) G.raw(`<circle cx="${x}" cy="${y}" r="5" fill="${P.STEEL_D}" stroke="#141010" stroke-width="2"/>`);
    // the gauntleted fist beyond: the lames over the back of the hand, the knuckle plates, the thumb's plate below
    G.cel('M604,-54C660,-58 720,-58 772,-50C808,-44 820,-20 820,6C820,34 806,52 772,56C720,60 660,58 604,54Z', P.STEEL, { w: 5, shadow: 'M604,16C660,20 720,22 772,22C800,22 816,18 820,10C820,34 806,52 772,56C720,60 660,58 604,54Z', light: 'M612,-46C660,-50 720,-50 766,-44L762,-32C720,-38 660,-38 612,-34Z', li: 'rgba(255,250,235,0.45)' });
    for (const x of [646, 690, 734]) G.line(`M${x},-56C${x + 6},-20 ${x + 6},20 ${x},58`, { w: 3, col: '#141010', op: 0.8 });
    for (const y of [-34, -8, 18, 42]) G.cel(`M${780},${y - 12}C${812},${y - 14} ${826},${y - 4} ${826},${y + 2}C${826},${y + 10} ${812},${y + 14} ${780},${y + 12}Z`, P.STEEL_M, { w: 3.5, rough: false });
    G.cel('M640,50C680,66 730,78 760,70C772,66 770,56 756,54C720,58 680,52 650,40Z', P.STEEL_M, { w: 4, rough: false });
    // the barbed plate welded on top of the cuff: a curved iron strap with hooked barbs raked back toward the elbow
    G.cel('M446,-64C500,-72 560,-74 612,-70L612,-96C560,-100 500,-98 446,-90Z', RUST, { w: 4.5, light: 'M450,-88C500,-96 560,-98 610,-94L610,-88C560,-92 500,-90 450,-84Z', li: 'rgba(255,220,180,0.3)' });
    for (const x of [462, 500, 538, 576, 610]) { const h = 56 + (x % 3) * 8;
      G.cel(`M${x - 12},-94L${x + 8},-96C${x + 6},${-96 - h * 0.6} ${x - 6},${-96 - h * 0.9} ${x - 26},${-96 - h}C${x - 14},${-96 - h * 0.7} ${x - 10},${-96 - h * 0.4} ${x - 12},-94Z`, '#4a3e36', { w: 3.5, rough: false }); }
  });
  C.raw('</g>');
  // the weld seam, where the strap meets the cuff: a bead of molten metal, the hottest light in the picture
  const seam = []; for (let x = 448; x <= 612; x += 8) seam.push(W(x, -64 - Math.sin(x * 0.3) * 1.5));
  for (const [p, r, o] of [[seam[10], 150, 0.35], [seam[4], 70, 0.5], [seam[16], 70, 0.5], [seam[10], 60, 0.6]]) C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="#ff7a1a" opacity="${o}" filter="url(#soft2)"/>`);
  for (const p of seam) C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="16" fill="#ffb050" opacity="0.5" filter="url(#soft)"/>`);
  for (const [i, p] of seam.entries()) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="10" ry="7.5" transform="rotate(${A} ${f(p[0])} ${f(p[1])})" fill="${i % 2 ? '#ffa23a' : '#ffc45a'}" stroke="#3a1404" stroke-width="2.4"/>`);
  for (const p of seam) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1] - 1)}" rx="5" ry="2.6" fill="#fff6d8"/>`);
  // the wisp of smoke off the seam: a thin pale band rising and curling over
  const s0 = seam[8];
  C.raw(`<path d="M${f(s0[0])},${f(s0[1] - 10)}C${f(s0[0] - 30)},${f(s0[1] - 80)} ${f(s0[0] + 40)},${f(s0[1] - 130)} ${f(s0[0] + 6)},${f(s0[1] - 190)}C${f(s0[0] - 24)},${f(s0[1] - 240)} ${f(s0[0] + 30)},${f(s0[1] - 270)} ${f(s0[0] + 60)},${f(s0[1] - 250)}" fill="none" stroke="#d8cfc0" stroke-width="30" stroke-linecap="round" opacity="0.3" filter="url(#soft)"/>`);
  C.raw(`<path d="M${f(s0[0])},${f(s0[1] - 10)}C${f(s0[0] - 30)},${f(s0[1] - 80)} ${f(s0[0] + 40)},${f(s0[1] - 130)} ${f(s0[0] + 6)},${f(s0[1] - 190)}C${f(s0[0] - 24)},${f(s0[1] - 240)} ${f(s0[0] + 30)},${f(s0[1] - 270)} ${f(s0[0] + 60)},${f(s0[1] - 250)}" fill="none" stroke="#efe8dc" stroke-width="8" stroke-linecap="round" opacity="0.4"/>`);
  return C.svg();
};
