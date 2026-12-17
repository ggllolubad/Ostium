// node probe.js '<pose json>' atx aty scale [rot]  -> prints the elementalist's joints, hand boxes, grip, palm, pinch
const K = require('../party/cards/rd/r2kit'), EL = require('../party/cards/rd/parts_el'), { hy } = K;
const pose = JSON.parse(process.argv[2]), at = [+process.argv[3], +process.argv[4]], sc = +process.argv[5];
const C = hy.card(process.argv[7] || 'el_wash_of_colour', {}); if (process.argv[6] != null && process.argv[6] !== '') C.tilt = +process.argv[6];
const R = EL.hero(C, pose, at, sc, { hide: ['sign', 'book'] });
const r = a => a.map(v => Math.round(v));
for (const b of ['head', 'torso', 'upperarm_f', 'forearm_f', 'hand_f', 'upperarm_n', 'forearm_n', 'hand_n', 'pelvis']) console.log(b, 'J', r(R.J(b)), 'bbox', r(R.bbox(b)));
console.log('grip', r(R.grip()), 'axis', R.gripAxis().map(v => v.toFixed(2)), 'palm', r(R.palm()), 'pinch', r(R.pinch()), 'index', r(R.tipOf('index')), 'tilt', C.tilt);
