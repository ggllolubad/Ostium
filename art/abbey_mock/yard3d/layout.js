// The yard's plan as numbers, for the python builders: node layout.js > layout.json (houses, ways, green, pond, wall: ring.js / plan.js)
const R = require('../ring'); const { frame, camera, wallR, ...o } = R; o.wallPts = o.LY.wall.map(([a]) => [a, wallR(a)]);
o.life = frame('pano', 0).LAYOUT.life; o.keepers = {}; for (let i = 0; i < 16; i++) for (const k of frame('pano', i).LAYOUT.life.keepers.concat(frame('pano', i).LAYOUT.keepers || [])) o.keepers[k.key] = k; console.log(JSON.stringify(o));
