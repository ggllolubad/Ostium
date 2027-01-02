// What hangs in the air of a painted room and was painted in one place (2027-01-01): steam over hot water, smoke in a shaft of light, haze between trees, light that comes down through the sea. The painting stays as
// it is. Over it goes a veil of the same kind that drifts: as much lighter here as darker there, so that the room is no brighter on the whole. It lies in a quad whose sides fade; what stands nearer hides it.
// Played by scripts/room_mist.gd; the lists: tools/art/room_mist.py.
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D move_map : filter_linear, repeat_disable;
uniform bool deep = false;                 // there is such a map (a: how far off everything is)
uniform vec4 box = vec4(0.0, 0.0, 1480.0, 480.0);
uniform vec4 quad = vec4(0.0, 1480.0, 0.0, 1480.0);      // top edge from, to; bottom edge from, to (x, the painting's units; its rows are the box's)
uniform vec4 soft = vec4(0.25, 0.25, 0.10, 0.25);        // how far in from left, right, top, bottom it fades (shares)
uniform float stands = 10.0;               // metres off
uniform vec2 way = vec2(8.0, -3.0);        // units a second
uniform vec2 grain = vec2(120.0, 60.0);    // how large its clouds are
uniform vec3 pale = vec3(0.9);
uniform vec3 dark = vec3(0.3);
uniform float much = 0.4;
uniform float kind = 0.0;                  // 0 haze; 1 steam, which rises in rolls and thins; 2 shafts of light, which go slowly to and fro
uniform float now = 0.0;
varying vec4 vcol;
void vertex() { vcol = COLOR; }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 g22(vec2 i) { float a = 6.2832 * h21(i); return vec2(cos(a), sin(a)); }
float gn(vec2 p) {
	vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
	return 1.45 * mix(mix(dot(g22(i), f), dot(g22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x), mix(dot(g22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(g22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
}
float cloud(vec2 p, float t) {
	p += 0.30 * vec2(gn(p * 0.6 + vec2(3.0, 0.05 * t)), gn(p * 0.6 + vec2(0.06 * t, 8.0)));      // (stirred harder it was drawn out to threads and rings)
	return 0.52 * gn(p) + 0.28 * gn(p * 2.1 + vec2(1.7, 0.10 * t)) + 0.20 * gn(p * 4.7 + vec2(0.13 * t, 5.1));
}
void fragment() {
	vec2 rp = box.xy + UV * box.zw; float v = UV.y, l = mix(quad.x, quad.z, v), r = mix(quad.y, quad.w, v), u = (rp.x - l) / max(r - l, 1.0);
	if (u < 0.0 || u > 1.0) { discard; }
	float a = smoothstep(0.0, soft.x + 1e-3, u) * smoothstep(1.0, 1.0 - soft.y - 1e-3, u) * smoothstep(0.0, soft.z + 1e-3, v) * smoothstep(1.0, 1.0 - soft.w - 1e-3, v);
	if (deep) {      // (asked at four points: its edge beside what hides it is a smooth one)
		float lim = min(log2(max(stands, 2.0) * 0.5) / 5.3, 0.985), clear = 0.0;
		for (int k = 0; k < 4; k++) { clear += 0.25 * step(lim, texture(move_map, (rp + vec2(float(k & 1), float(k >> 1)) * 0.9 - 0.45) / vec2(1480.0, 624.0)).a); }
		a *= clear;
	}
	if (a < 0.004) { discard; }
	float n;
	if (kind > 2.5) {      // a thin fall: threads that run down, faster the lower, its edge never the same
		float fall_ = sqrt(v + 0.06) * box.w * 1.3; vec2 q = vec2(u * (quad.w - quad.z) / grain.x, (fall_ - way.y * now) / grain.y); n = 1.5 * (0.7 * gn(q) + 0.5 * gn(q * vec2(2.1, 1.7) + 4.0)); a *= smoothstep(0.0, 0.25, u + 0.20 * gn(vec2(1.0, q.y * 1.5)) - 0.08) * smoothstep(1.0, 0.75, u + 0.20 * gn(vec2(7.0, q.y * 1.4)));
	} else if (kind > 1.5) {      // across the beam only, so that they stay beams; two sets that cross, one slower
		float x = u * (quad.w - quad.z) / grain.x; n = 0.62 * gn(vec2(x + 0.05 * now, 0.11 * now)) + 0.50 * gn(vec2(x * 1.9 - 0.08 * now, 7.0 + 0.16 * now)) + 0.22 * gn(vec2(x * 4.1 + 0.04 * now, 3.0 - 0.22 * now)); n *= 1.35;
	} else { n = 1.5 * cloud((rp - way * now) / grain, now); }
	if (kind > 0.5 && kind < 1.5) { n = n * 1.15 + 0.10; a *= 0.75 + 0.25 * smoothstep(0.0, 0.6, v); }
	float k = smoothstep(0.02, 0.75, abs(n)) * much * a * (n > 0.0 ? 1.0 : 0.75);
	COLOR = vec4(n > 0.0 ? pale : dark, k) * vcol;
}
