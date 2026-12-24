// Four backs for the men of one crew (2026-12-24), so that no two carry the same folds: give one as `belt` to kit_fleet_men's sailor(). Drawn after the coat and before the head and the near arm.
// U(x, y): x toward his front, y 0 at the waist, 1 at the neck; the back itself is x < 0.
'use strict';
const M = require('./kit_fleet_men'), H5 = require('./kit_hand5');
const { E, INK, dim, ridge } = M, { add, sub, mul, lerp, mix } = E;
void ridge; void dim; void sub;
const pull = (f, l, w, t) => { f.stroke(l, w, t[4], { op: 0.62 }); f.stroke(l.map(p => add(p, [w * 0.35, -w * 0.62])), w * 0.6, t[1], { op: 0.55 }); };
const patch = (f, q, c, thread) => { f.part(q.map(p => [...p, 1]), { fill: c, shadow: mix(c, '#0c0d14', 0.55), light: mix(c, '#e8e4d8', 0.35), shade: 0.35, maxShade: 6, inkW: 1.6, inkHeavy: 2.8, hatch: false, cast: false }); const m = mul(q.reduce((a, p) => add(a, p), [0, 0]), 1 / q.length), n = q.length; for (let i = 0; i < n; i++) for (const t of [0.14, 0.38, 0.62, 0.86]) { const p = lerp(q[i], q[(i + 1) % n], t); f.line([lerp(m, p, 0.86), lerp(m, p, 1.13)], 1.7, thread); } };
const say = (f, draw) => H5.re(f, () => 0, draw);
// two braces crossed between the shoulders, the coat pulled in under them
const braces = (f, t, k = 1) => (U, z) => { f.bone(z('torso')); say(f, () => { for (const l of [[U(-47, -0.04), U(-22, 0.42), U(12, 0.86)], [U(-2, -0.12), U(-20, 0.36), U(-42, 0.86)]]) M.strapOn(f, l, 9 * k); for (const l of [[U(-36, 0.3), U(-22, 0.36), U(-4, 0.28)], [U(-38, 0.62), U(-22, 0.5), U(-2, 0.6)]]) pull(f, l, 6 * k, t); }); };
// split down the back seam and sewn up with twine
const seam = (f, t, k = 1) => (U, z) => { f.bone(z('torso')); say(f, () => { const l = [U(-20, 0.92), U(-25, 0.66), U(-22, 0.4), U(-27, 0.14)]; f.line(l, 6 * k, INK); f.line(l, 2.6 * k, mix(t[1], '#b9a98a', 0.5)); for (let i = 0; i < 9; i++) { const y = 0.88 - i * 0.088; f.line([U(-31, y + 0.015), U(-14, y - 0.02)], 2.2 * k, '#a8966c'); } for (const s of [[U(-44, 0.7), U(-34, 0.6), U(-26, 0.62)], [U(8, 0.5), U(-6, 0.4), U(-18, 0.42)], [U(-42, 0.26), U(-34, 0.2), U(-28, 0.24)]]) pull(f, s, 6 * k, t); }); };
// a great patch cut from an old sail, and one long fold thrown across from the hip to the far shoulder
const sailPatch = (f, t, k = 1) => (U, z) => { f.bone(z('torso')); say(f, () => { pull(f, [U(-46, 0.44), U(-20, 0.4), U(20, 0.5)], 8 * k, t); pull(f, [U(-44, 0.9), U(-26, 0.82), U(0, 0.88)], 6 * k, t); patch(f, [U(-44, 0.04), U(-10, -0.02), U(-6, 0.3), U(-40, 0.36)], '#8d8672', '#3a3630'); }); };
// a coil of line slung over one shoulder, the coat bunched along it
const sling = (f, t, k = 1) => (U, z) => { f.bone(z('torso')); say(f, () => { for (const d of [0, 1]) M.rope(f, [U(-52, 0.0 + d * 0.1), U(-20, 0.34 + d * 0.09), U(20, 0.8 + d * 0.06)], 8 * k, d ? M.T.linen[2] : '#8a7a58', { cast: !d }); for (const l of [[U(-36, 0.06), U(-20, 0.16), U(4, 0.14)], [U(-40, 0.5), U(-32, 0.62), U(-14, 0.68)], [U(-38, 0.74), U(-26, 0.8), U(-12, 0.78)]]) pull(f, l, 6 * k, t); }); };
module.exports = { braces, seam, sailPatch, sling };
