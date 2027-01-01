// A writ (the Pursuivant's): parchment with creases and stains, a hand's script in iron gall ink, a wax seal on a ribbon. It curls as it flies, and burns from below with a ragged
// edge: brown, black, a thread of glow (2027-01-01; before: twelve strips with a yellow bar). Quad: 120 x 130 units round its middle.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform float turn = 0.1;      // about its upright
uniform float curl = 0.0;      // how much it waves (1: in the air)
uniform float way = 0.0;       // where the wave is
uniform float burn = 0.0;
uniform float seed = 1.0;
const vec2 BOX = vec2(120.0, 130.0);
const vec2 HALF = vec2(21.0, 31.0);
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float script_(vec2 q, float n) {      // q.x along the line in units, q.y from the line: one hand's writing
	float word = smoothstep(0.30, 0.36, fnoise(vec2(q.x * 0.17 + n * 7.3, n * 3.1)));
	float wob = sin(q.x * 2.3 + 1.7 * sin(q.x * 0.9 + n)) * (0.55 + 0.75 * fnoise(vec2(q.x * 0.9, n * 5.0)));
	float tall = step(0.74, fnoise(vec2(q.x * 0.62 + 3.0, n * 9.0)));
	return word * (1.0 - smoothstep(0.34, 0.80, abs(q.y - wob * (1.0 + 0.7 * tall))));
}
void fragment() {
	vec2 p = (UV - 0.5) * BOX;
	float v = p.y / (HALF.y * 2.0) + 0.5, c = cos(turn);
	float wave = sin(v * 3.4 + way + seed), slope = cos(v * 3.4 + way + seed);
	float mid_ = wave * 6.0 * curl + (v - 0.5) * (v - 0.5) * 7.0 * (1.0 - curl) * (0.5 + burn);
	float wide = HALF.x * max(abs(c), 0.05);
	float s = (p.x - mid_) / wide;      // -1 .. 1 over the sheet
	float u = s * HALF.x * sign(c);
	vec2 q = vec2(u, p.y);      // on the sheet, in units
	float rag = (fnoise(vec2(p.y * 0.30 + seed * 3.0, s > 0.0 ? 4.0 : 9.0)) - 0.5) * 2.2, rag2 = (fnoise(vec2(u * 0.35 + seed, p.y > 0.0 ? 2.0 : 7.0)) - 0.5) * 2.4;
	float in_ = min((1.0 - abs(s)) * wide + rag * abs(c), HALF.y - abs(p.y) + rag2);      // distance inside the edge
	// fire: the front climbs, ahead of itself here, behind there
	float y_ = v + (ffbm(q * 0.085 + seed * 2.0) - 0.5) * 0.55 + (fnoise(q * 0.45) - 0.5) * 0.07;
	float left = (1.32 - burn * 1.65) - y_;      // above 0: still paper
	float a = smoothstep(-0.4, 0.5, in_) * (burn > 0.0 ? smoothstep(-0.006, 0.010, left) : 1.0);
	if (a < 0.01) { discard; }
	float stain = ffbm(q * 0.07 + seed * 5.0), fibre = fnoise(q * vec2(0.9, 2.1) + seed);
	vec3 col = vec3(0.70, 0.60, 0.42) * (0.78 + 0.34 * stain) * (0.94 + 0.12 * fibre);
	col *= 1.0 - 0.30 * smoothstep(7.0, 0.0, in_) * (0.5 + stain);      // handled at the edges
	col *= 1.0 - 0.28 * exp(-pow((abs(p.y) - 10.5) * 1.3, 2.0)) + 0.10 * exp(-pow((abs(p.y) - 12.0) * 1.3, 2.0));      // folded in three
	bool back = c < 0.0;
	if (!back) {
		float ln = 4.1, r = p.y + HALF.y - 9.5, n = floor(r / ln), off = (fract(r / ln) - 0.5) * ln;
		float last = n > 9.5 ? 0.0 : 1.0, side = smoothstep(HALF.x - 3.2, HALF.x - 3.9, abs(u)) * (n < 2.5 ? step(-HALF.x + 11.5, u) : 1.0) * (n > 8.5 ? step(u, 4.0) : 1.0);
		float ink = n >= 0.0 ? script_(vec2(u * 1.25, off), n + floor(seed * 10.0)) * last * side : 0.0;
		vec2 cap = (q - vec2(-HALF.x + 7.2, -HALF.y + 13.0)) / vec2(3.4, 4.8);      // the first letter, large
		float ring = abs(length(cap) - 0.80);
		ink = max(ink, max(1.0 - smoothstep(0.12, 0.30, ring), (1.0 - smoothstep(0.10, 0.25, abs(cap.x + 0.2 * cap.y))) * step(abs(cap.y), 1.15)));
		col = mix(col, vec3(0.115, 0.075, 0.05), ink * 0.82 * (0.75 + 0.4 * fibre));
	} else { col *= 0.80; }
	float bright = 0.90 + 0.20 * slope * (curl + 0.15) * (back ? -1.0 : 1.0) + 0.12 * s * (1.0 - abs(c));
	vec3 nrm = normalize(vec3(s * 0.25 + 0.5 * sin(turn), slope * 0.45 * (curl + 0.2), 1.0));
	// wax and ribbon
	vec2 w = (q - vec2(7.5, HALF.y - 7.0));
	if (!back) {
		float rib = min(abs(w.x + 1.6 + w.y * 0.25), abs(w.x - 1.9 - w.y * 0.12));
		if (w.y > 0.0 && w.y < 8.0 + 1.5 * step(0.0, w.x)) { float k = smoothstep(1.35, 1.0, rib); col = mix(col, vec3(0.26, 0.035, 0.03) * (0.8 + 0.4 * smoothstep(1.0, 0.0, rib)), k); }
		float an = atan(w.y, w.x), rr = 4.9 * (1.0 + 0.09 * sin(an * 5.0 + seed * 9.0) + 0.05 * sin(an * 11.0)), d = length(w);
		float wax = smoothstep(rr + 0.5, rr - 0.3, d);
		if (wax > 0.0) {
			float dent = smoothstep(rr * 0.72, rr * 0.60, d), lip = smoothstep(rr * 0.60, rr * 0.80, d);
			vec2 g = w / max(d, 0.01);
			float lit = 0.75 + 0.45 * dot(g, normalize(vec2(-0.5, -0.9))) * lip - 0.30 * dot(g, normalize(vec2(-0.5, -0.9))) * dent * smoothstep(0.0, rr * 0.5, d);
			float cross_ = max(smoothstep(0.75, 0.35, abs(w.x)) * step(abs(w.y), rr * 0.45), smoothstep(0.75, 0.35, abs(w.y + 0.6)) * step(abs(w.x), rr * 0.36));
			vec3 wx = vec3(0.40, 0.045, 0.035) * lit * (1.0 + 0.45 * cross_) * (1.0 - 0.55 * smoothstep(rr - 1.0, rr - 0.1, d));
			wx += vec3(0.5, 0.35, 0.3) * smoothstep(1.3, 0.2, length(w - vec2(-1.9, -2.9))) * 0.5;
			col = mix(col, wx, wax);
		}
	}
	// its line, thin, as the rooms' things have it
	col = mix(col, vec3(0.085, 0.06, 0.045), smoothstep(1.75, 0.75, in_) * 0.94);
	vec2 suv = stage_uv(world);
	vec3 L = side_of(suv, 2) * 0.55 + (side_of(suv, 0) + side_of(suv, 1)) * 0.24 + side_of(suv, 4) * 0.42;
	L = mix(L, vec3(dot(L, vec3(0.30, 0.55, 0.15))), 0.35) * 1.25;
	col *= bright * (L + 0.06 + thrown_on(world, nrm, 0.0) * 0.8);
	if (burn > 0.0) {
		float brown = smoothstep(0.26, 0.02, left), black = smoothstep(0.105, 0.03, left);
		col = mix(col, col * vec3(0.52, 0.34, 0.20), brown);
		col = mix(col, vec3(0.022, 0.017, 0.015), black);
		float live = smoothstep(0.35, 0.65, fnoise(q * 0.30 + vec2(0.0, TIME * 1.6)));
		col += vec3(1.0, 0.36, 0.07) * smoothstep(0.034, 0.006, left) * (0.35 + 1.5 * live) + vec3(0.9, 0.22, 0.03) * smoothstep(0.10, 0.02, left) * pow(fnoise(q * 0.9 + TIME), 3.0) * 1.2;
	}
	COLOR = vec4(col, a * COLOR.a);
}
