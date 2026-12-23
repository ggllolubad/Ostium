// room_kit3: fight rooms built in real space, then drawn in ink (2026-12-22). How to use it: art/process/ROOM_METHOD.md
//
// A room is two files: bg_<room>.js (this kit called with the room's name and look) and room3/<room>.cpp (where everything
// stands and what it is made of). The pieces every room shares are in room3/:
//   march.h   noise, shapes, joins, `strata` (bedded, jointed rock), `cask`, wood grain, `onto` (relief on a curved wall)
//   things.h  furniture and gear: cloth, cradle, basket, birthing stool, hide boat, net, weed, shoe, ...
//   main.h    the camera of the fights, light with real shadows, mirrors in water, lit air
//   ink.py    outline, crease, worn edge, cel tone, hatching, air: every line comes from the shapes, none is guessed
// room({ room, look, over }) writes <out>/<room>_{far,mid,fore}.svg and <room>.camera.json, as every room script does.
//   look: changes to LOOK in ink.py.  over: { far: svg, mid: svg, fore: svg } drawn on top, in room units (0..1480, 0..480).
// RK3_SCALE sets the density (3.5 for the game). OMP_NUM_THREADS sets the threads.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const W = 1480, H = 480, DIR = path.join(__dirname, 'room3');
const run = (c, a, o = {}) => execFileSync(c, a, { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...o });
// where a point of the room (metres) falls in the picture (room units), and how many units a metre is there
const P = (X, Y, Z) => [740 + X * 652 / Z, 300 - (Y - 1.2) * 652 / Z], K = Z => 652 / Z;

function room({ room, look = {}, over = {}, world = 'I', boss = null }) {
  const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', world), S = +(process.env.RK3_SCALE || 3.5);
  fs.mkdirSync(OUT, { recursive: true });
  const bin = path.join(OUT, room + '.bin'), lk = path.join(OUT, room + '.look.json');
  run('g++', ['-O3', '-march=native', '-ffast-math', '-fopenmp', '-o', bin, path.join(DIR, room + '.cpp')]);
  fs.writeFileSync(lk, JSON.stringify(look));
  run(bin, [path.join(OUT, room), String(S), '012']);
  ['far', 'mid', 'fore'].forEach((l, g) => {
    const pre = path.join(OUT, `${room}.g${g}`), png = pre + '.png';
    run('python3', [path.join(DIR, 'ink.py'), pre, png, String(S), String(g), lk]);
    if (process.env.RK3_PNG && !over[l]) { fs.renameSync(png, path.join(OUT, `${room}_${l}.png`)); for (const e of ['.g', '.r', '.s', '.v']) fs.rmSync(pre + e, { force: true }); return; }   // rooms_render.py: nothing drawn over it, so no browser is needed
    const b = fs.readFileSync(png).toString('base64');
    fs.writeFileSync(path.join(OUT, `${room}_${l}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}"><defs></defs>${g ? '' : `<rect width="${W}" height="${H}" fill="#0a0e12"/>`}<image width="${W}" height="${H}" xlink:href="data:image/png;base64,${b}"/>${over[l] || ''}</svg>`);
    for (const e of ['.g', '.r', '.s', '.v', '.png']) fs.rmSync(pre + e, { force: true });
  });
  fs.rmSync(bin, { force: true }); fs.rmSync(lk, { force: true });
  fs.writeFileSync(path.join(OUT, `${room}.camera.json`), JSON.stringify({ w: W, h: H, shown_at: 2, camera: { horizon: 300, eye_m: 1.2, focal_px: 652, cx: 740 }, fighters: { z_m: 6.0, feet_y: 430, human_px: 190, figure_scale: 0.2971 }, ...(boss ? { boss_stage: boss } : {}) }, null, 1));
  console.log(room, 'layers written');
}
module.exports = { room, P, K, W, H };
