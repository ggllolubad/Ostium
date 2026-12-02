// Keeper rigs (2026-12-02): a keeper drawn in parts so the game can set them to work. Draw the keeper as usual, but
// start each moving part with a.layer(name, pivot) (the pivot in canvas px: a shoulder, the neck) and go back to a
// still layer with a.layer('body') or a new still layer ('body2') for what lies over the moving part. Layers keep the
// order they are first drawn in, which is the order the game stacks them.
// write() saves <base>.svg (the whole keeper, as before, for the lit reference) and, beside it, one SVG per layer and
// <base>.rig.json: { w, h, layers: [{ name, pivot }], anim }. `tilt` = [deg, cx, cy] tips the whole figure (a keeper
// leaning over a counter), applied to every layer and to the pivots.
const fs = require('fs');
const f = n => +(+n).toFixed(1);

function tip(p, tilt) {
  if (!tilt || !p) return p;
  const [deg, cx, cy] = tilt, t = deg * Math.PI / 180, dx = p[0] - cx, dy = p[1] - cy;
  return [f(cx + dx * Math.cos(t) - dy * Math.sin(t)), f(cy + dx * Math.sin(t) + dy * Math.cos(t))];
}

function write(a, base, anim = {}, tilt = null) {
  const g0 = tilt ? `<g transform="rotate(${tilt[0]} ${tilt[1]} ${tilt[2]})">` : '', g1 = tilt ? '</g>' : '';
  const doc = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="${a.w}" height="${a.h}" viewBox="0 0 ${a.w} ${a.h}"><defs>${a.defs.join('')}</defs><g filter="url(#wob)">${g0}${inner}${g1}</g></svg>`;
  fs.writeFileSync(base + '.svg', doc(a.body.join('\n')));
  const names = [];
  for (const t of a.tags) if (!names.includes(t)) names.push(t);
  const layers = names.map(n => ({ name: n, pivot: tip((a.layers.find(l => l.name === n) || {}).pivot || null, tilt) }));
  for (const l of layers) fs.writeFileSync(`${base}__${l.name}.svg`, doc(a.body.filter((_, i) => a.tags[i] === l.name).join('\n')));
  const an = JSON.parse(JSON.stringify(anim));
  for (const k of Object.keys(an.points || {})) an.points[k] = tip(an.points[k], tilt);
  fs.writeFileSync(base + '.rig.json', JSON.stringify({ w: a.w, h: a.h, layers, anim: an }, null, 1));
}

module.exports = { write, tip };
