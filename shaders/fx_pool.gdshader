// Liquid lying on the floor: it has an edge with a thickness, ink about it, the light of the room lying in it, and it moves where something falls in or bubbles up (scripts/elements.gd, pool()).
// The quad lies flat already: as wide as it is, and about a quarter as high.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform vec2 box = vec2(320.0, 84.0);
uniform float grow = 1.0;          // how far it has run out, 0 to 1
uniform float fade = 1.0;
uniform float now = 0.0;
uniform float seed = 0.0;
uniform vec4 milk : source_color = vec4(0.33, 0.41, 0.075, 0.9);      // its own colour, and how much of the floor it hides
uniform vec4 ink_ = vec4(0.05, 0.07, 0.02, 0.9);
uniform float boils = 0.0;         // bubbles that come up in it
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float shape(vec2 p) {      // over nothing inside; p: -1 to 1 both ways
	float a = atan(p.y, p.x), r = length(p);
	float lobes = fnoise(vec2(cos(a), sin(a)) * 1.7 + seed) * 0.55 + fnoise(vec2(cos(a), sin(a)) * 4.2 + seed * 2.0) * 0.28 + (fnoise(vec2(cos(a), sin(a)) * 11.0 + seed * 3.0) - 0.5) * 0.16;
	return grow * (0.60 + 0.46 * lobes) - r + 0.11 * (fnoise(vec2(p.x * 7.0 + seed, 2.0 + step(0.0, p.y) * 5.0)) - 0.5) * smoothstep(0.1, 0.5, abs(p.y));
}
void fragment() {
	vec2 p = (UV - 0.5) * 2.0;
	float d = shape(p), px = max(fwidth(UV.x) * 2.0, 1e-4), s = d / px;      // points of the screen to its edge (across)
	vec2 g = vec2(shape(p + vec2(0.01, 0.0)) - d, shape(p + vec2(0.0, 0.01)) - d) * 100.0;
	s = d / max(length(g * vec2(px, fwidth(UV.y) * 2.0)), 1e-4);
	float in_ = smoothstep(-0.6, 0.6, s);
	if (in_ <= 0.0) { discard; }
	vec2 suv = stage_uv(world);
	vec3 up = side_of(suv, 2), bk = side_of(suv, 5), fr = side_of(suv, 4);
	vec2 q = p * box * 0.5;      // px, as it lies
	// its skin: long slow swells, and a ring where a bubble has just burst
	float sw = ffbm(q * vec2(0.018, 0.075) + vec2(now * 0.25, seed)) + 0.5 * fnoise(q * vec2(0.05, 0.20) - vec2(now * 0.4, now * 0.2));
	float dome = 0.0, ring = 0.0, shine = 0.0;
	if (boils > 0.0) {
		for (int i = 0; i < 16; i++) {
			float k = float(i), T = 0.62 + 0.5 * fhash(vec2(k, seed)), u = now / T + fhash(vec2(k, 7.0)), n = floor(u), f = fract(u);
			vec2 c = vec2(fhash(vec2(k + n * 3.0, 1.0)) - 0.5, fhash(vec2(k + n * 3.0, 2.0)) - 0.5) * vec2(1.15, 1.0) * 0.9;
			if (shape(c * 1.3) < 0.10) { continue; }
			float R = (4.0 + 9.0 * fhash(vec2(k, 5.0))) * boils; vec2 e = q - c * 0.65 * box; e.y = e.y < 0.0 ? e.y * 1.25 : e.y * 3.0; float l = length(e);      // (half a ball standing out of it, not a ring lying on it)
			if (f < 0.62) { float rr = R * smoothstep(0.0, 0.5, f); float in2 = smoothstep(rr, rr - 1.4, l); dome = max(dome, in2); shine = max(shine, in2 * smoothstep(rr * 0.42, rr * 0.10, length(e - vec2(-0.30, -0.42) * rr))); ring = max(ring, smoothstep(1.5, 0.3, abs(l - rr)) * step(1.5, rr)); }
			else { float rr = R * (1.0 + 2.4 * (f - 0.62)); ring = max(ring, smoothstep(1.3, 0.2, abs(l - rr)) * (1.0 - (f - 0.62) / 0.38) * 0.8); }
		}
	}
	vec3 body = milk.rgb * (up * 0.55 + fr * 0.25 + bk * 0.15 + thrown_on(world, vec3(0.0, -0.9, 0.4), 0.0) * 0.8);
	vec3 c = body * (0.50 + 0.62 * sw);
	// the light of the room lies in it as in a dark glass, broken by the swells
	float gl_ = sw * 0.62 + 0.16 * p.y + 0.16 * (ffbm(q * vec2(0.10, 0.42) + now * 0.5) - 0.5), glass = (smoothstep(0.52, 0.56, gl_) - smoothstep(0.60, 0.65, gl_)) * smoothstep(0.30, 0.55, fnoise(q * vec2(0.06, 0.3) + 9.0));      // (broken small: as large patches it was camouflage)
	c += (bk * 0.7 + up * 0.3) * glass * 0.42;
	// rings go out from whoever stands in it; the far side lies dark and dull, the near side takes the light: it is a floor and not a hill
	float e_ = length(q * vec2(1.0, 4.4)), wave = sin(e_ * 0.30 - now * 7.0) * exp(-e_ / 70.0) * smoothstep(14.0, 30.0, e_);
	c += (bk * 0.6 + up * 0.4) * smoothstep(0.35, 0.95, wave * 1.7) * 0.34; c *= 1.0 - 0.35 * smoothstep(0.3, 1.0, -wave * 1.7);
	c *= mix(0.62, 1.12, smoothstep(-0.8, 0.6, p.y));
	// its edge stands up a little: bright on the far side, dark on the near one
	float lip = smoothstep(7.0, 2.2, s) * in_;
	float wall_ = smoothstep(11.0, 5.0, s) * in_ * smoothstep(0.05, 0.45, p.y); c = mix(c, body * 0.42, wall_ * step(0.6, milk.a)); c += (up * 0.8 + bk * 0.3) * smoothstep(1.6, 0.4, abs(s - 11.0)) * smoothstep(0.05, 0.45, p.y) * 0.42 * step(0.6, milk.a);      // the near edge is a thick one: dark below, a lit brim above
	c += (up * 0.6) * lip * smoothstep(0.1, -0.7, p.y) * 0.22; c *= 1.0 - 0.45 * lip * smoothstep(-0.2, 0.7, p.y);
	c = mix(c, body * 1.45 + up * 0.08, dome * 0.75); c = mix(c, ink_.rgb, ring * 0.65); c += (up * 0.9 + 0.1) * shine * 0.75;
	float line = smoothstep(2.4, 0.8, s) * in_;
	c = mix(c, ink_.rgb * (0.4 + 0.6 * up), line * ink_.a);
	float a = max(milk.a, max(line * ink_.a, glass * 0.5)) * in_;
	COLOR = vec4(c, a * fade * COLOR.a);
}
