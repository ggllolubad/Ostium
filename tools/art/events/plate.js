'use strict';
// Event plates (Cole, 2026-12-10; brief "Event illustration brief: 28 new events"): one picture per event for the story
// page's 600 x 540 frame, drawn at 1200 x 1080. Each plate is the world's own room painting, cropped, softened and pushed
// back, with the event's subject drawn over it large and close in the card art's inked language (rd/kit.js: cel shapes,
// heavy rough ink line, hatched shadow, the gritty grade and wear). The subject takes its rim light and its palette
// from the room behind it, so a plate sits in its world.
//
// Standing rules carried here so a plate file only says what is particular to it:
// - the subject sits a little off centre and inside the safe box (5% in from every edge: x 60..1140, y 54..1026);
// - one light: the room's, or the subject's own (a lamp, a glow, a fire); nothing else glows;
// - gold only on holy things, red only for blood, doom and rubric, lightning only as burns on a surface;
// - eyes only in the void: people are seen turned away, hooded, veiled or with the face in shadow;
// - no lettering that has to be read: labels, numbers and books are texture;
// - any figure is whole inside the frame.
process.env.RD_STYLE = process.env.RD_STYLE || 'grit';
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const K = require('../cards/rd/kit');
const G = require('../cards/rd/grit');
const { smooth, poly, capsule, f, INK } = K;
const ROOT = path.resolve(__dirname, '../../..');
const W = 1200, H = 1080, SAFE = [60, 54, 1140, 1026];

// the room painting, cropped to the plate: `cx` the crop's centre across the panorama (0..1), `zoom` > 1 crops closer,
// `cy` the crop's centre down it (0..1, used when zoomed); softened and dimmed so the subject reads in front of it
function backdrop(room, { cx = 0.5, cy = 0.5, zoom = 1, dim = 0.78, blur = 1.6, sat = 0.85, flip = false } = {}) {
  let src = path.join(ROOT, 'assets/art/rooms', room + '_far.webp');
  if (!fs.existsSync(src)) src = src.replace('.webp', '.png');
  const py = `
import sys, json, base64, io, warnings
warnings.filterwarnings("ignore")
from PIL import Image, ImageFilter, ImageEnhance, ImageOps
im = Image.open(sys.argv[1]).convert('RGB')
W, H, cx, cy, zoom, dim, blur, sat, flip = 1200, 1080, ${cx}, ${cy}, ${zoom}, ${dim}, ${blur}, ${sat}, ${flip ? 1 : 0}
s = H / im.height * zoom
big = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
x0 = min(max(0, round(big.width * cx - W / 2)), big.width - W); y0 = min(max(0, round(big.height * cy - H / 2)), big.height - H)
c = big.crop((x0, y0, x0 + W, y0 + H))
if flip: c = ImageOps.mirror(c)
c = c.filter(ImageFilter.GaussianBlur(blur))
c = ImageEnhance.Color(c).enhance(sat); c = ImageEnhance.Brightness(c).enhance(dim)
# the room's own colours for the subject: a dark, a mid, a field and its brightest light
px = sorted(c.resize((60, 54)).getdata(), key=lambda p: 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2])
pick = lambda q: '#%02x%02x%02x' % tuple(int(sum(p[i] for p in px[int(len(px) * q[0]):int(len(px) * q[1])]) / max(1, int(len(px) * q[1]) - int(len(px) * q[0]))) for i in range(3))
b = io.BytesIO(); c.save(b, 'JPEG', quality=90)
print(json.dumps({'img': base64.b64encode(b.getvalue()).decode(), 'pal': [pick((0.45, 0.65)), pick((0.02, 0.15)), pick((0.25, 0.45)), pick((0.96, 1.0))]}))
`;
  return JSON.parse(execFileSync('python3', ['-c', py, src], { maxBuffer: 64 << 20 }).toString());
}

class Plate extends K.Card {
  constructor(id, { room, crop = {}, seed, light } = {}) {
    const bd = backdrop(room, crop);
    const sd = seed || [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 9973 + 1;
    // the subject's palette: the room's dark and mid, its field, and the plate's one light (the room's, unless the
    // subject makes its own)
    const pal = [bd.pal[2], bd.pal[1], bd.pal[0], light || bd.pal[3]];
    super(id, { seed: sd, pal, back: false });
    this.W = W; this.H = H; this.room = room; this.warns = [];
    this.raw(`<image href="data:image/jpeg;base64,${bd.img}" x="0" y="0" width="${W}" height="${H}"/>`);
  }
  // a soft darkening laid over the backdrop where the subject will stand, so its silhouette reads (a, b: the band's
  // top and bottom; op its depth)
  shade(y0, y1, op = 0.5, col = '#0a0604') { const id = 'sh' + this.id_();
    this.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity="${op}"/></linearGradient>`);
    return this.raw(`<rect x="0" y="${f(y0)}" width="${W}" height="${f(y1 - y0)}" fill="url(#${id})"/>`); }
  // a floor the subject stands on: a dark band from y to the bottom, its near edge darker, with a little grit
  floor(y, col = '#16100c', { op = 0.92, tilt = 0 } = {}) {
    this.raw(`<path d="M0,${f(y)}L${W},${f(y + tilt)}L${W},${H}L0,${H}Z" fill="${col}" opacity="${op}"/>`);
    for (let i = 0; i < 70; i++) { const x = this.r() * W, yy = y + 8 + this.r() * (H - y), s = 1 + this.r() * 3;
      this.raw(`<ellipse cx="${f(x)}" cy="${f(yy)}" rx="${f(s * 2)}" ry="${f(s * 0.7)}" fill="${this.r() < 0.5 ? '#000' : '#5a4a3a'}" opacity="${(0.25 + this.r() * 0.3).toFixed(2)}"/>`); }
    return this;
  }
  // a cast shadow under a thing standing on the floor
  shadowAt(x, y, rx, ry, op = 0.55) { const id = 'cs' + this.id_();
    this.def(`<radialGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity="${op}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`);
    return this.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${id})"/>`); }
  // a pool of light thrown by the subject's own light source (screen-blended, so it lifts what is under it)
  lightPool(x, y, r, col, op = 0.55) { const id = 'lp' + this.id_();
    this.def(`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${op * 0.35}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`);
    return this.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`); }
  // drifting haze: steam, breath, smoke; a soft turbulent band
  haze(x, y, w, h, col = '#d8d0c4', op = 0.35) { const id = 'hz' + this.id_();
    this.def(`<filter id="${id}" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="3" seed="${this.seed % 97}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.2 -0.9"/><feComposite in2="SourceGraphic" operator="in"/><feGaussianBlur stdDeviation="6"/></filter>`);
    return this.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w / 2)}" ry="${f(h / 2)}" fill="${col}" opacity="${op}" filter="url(#${id})"/>`); }
  // a check that a point (a head, a hand, a lamp) is inside the safe box
  safe(name, x, y) { if (x < SAFE[0] || x > SAFE[2] || y < SAFE[1] || y > SAFE[3]) { this.warns.push(`${name} at ${Math.round(x)},${Math.round(y)} outside the safe box`); console.warn(`  PLATE ${this.id}: ${name} outside the safe box`); } return this; }
  svg() {
    const g = G.finish(W, H, this.seed || 1);
    // the card kit lays a heavy grime over every form; at the plate's size and closeness it reads as mud, so it is
    // thinned to a stain the forms keep their colour through
    const body = this.body.join('').split('filter="url(#gGrime)" opacity="0.55"').join(`filter="url(#gGrime)" opacity="${this.grime ?? 0.22}"`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${this.defs.join('')}${g.defs}</defs><g filter="url(#gGrade)">${body}</g>${g.over}</svg>`;
  }
}

const plate = (id, o) => new Plate(id, o);
module.exports = { plate, Plate, W, H, SAFE, smooth, poly, capsule, f, INK };
