const Z = require('../parts_el7');
module.exports = () => { const { hy, E, foe7, him7 } = Z, C = hy.card('el_backdraft', { land: [560, 300] }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#6a6458"/>'); const c = E.cam(C, { v: [560, 240], H: 1.5, F: 900, L: [0, 2, 1] });
 const m = him7(C, c, [-1.2, 3], { torso: 6 }, { course: 'fire' }, (a, s) => ({ n: { to: [a[0] + 150 * s, a[1] - 150 * s], open: true }, f: { to: [a[0] + 60 * s, a[1] - 40 * s], grip: 0 } })); m.draw();
 const F = foe7(C, c, [-0.1, 3], { near: { el: [-52, -222], wr: [-120, -250], hand: 'open' } }); F.axe([30, -292], [96, -240], [110, -330], -80, 110, 60, 1, 60);
 const F2 = foe7(C, c, [1.1, 3], { near: { el: [-32, -212], wr: [-50, -130], hand: 'fist' } }); F2.cleaver([30, -292], [96, -240], [110, -330], -80, 1);
 return C.svg(); };
