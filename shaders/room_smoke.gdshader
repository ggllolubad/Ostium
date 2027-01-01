// Smoke that stands over a painted fight room and rises (2027-01-01): the Pyre's stakes, its burned tower. The painter's columns were made by a formula in the room's .cpp (smokeC); they are taken out of the
// painting there and worked out here by the same one, in the room's own space, with the noise carried up. Its rolls grow as the column widens, as they do. What stands nearer hides it (move_map, a).
// Played by scripts/room_smoke.gd; data: "smoke" in data/rooms/<room>_move.json, written by room_move.py (SMOKE).
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D move_map : filter_linear, repeat_disable;
uniform vec4 box = vec4(0.0, 0.0, 1480.0, 330.0);      // the part of the painting this covers
uniform int n = 0;
uniform vec4 foot[8];      // x, y, z where it rises (metres), how thick it is there (radius)
uniform vec4 way[8];       // how much wider with every metre up, how far it leans with every metre, seed, how dense
uniform float now = 0.0;
uniform vec3 dark = vec3(0.105, 0.092, 0.098);
uniform vec3 lit = vec3(0.300, 0.245, 0.190);          // where the low sun reaches a roll of it
uniform vec2 sun = vec2(-0.80, 0.35);                  // from where, in the picture, y up
varying vec4 vcol;
void vertex() { vcol = COLOR; }

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 g22(vec2 i) { float a = 6.2832 * h21(i); return vec2(cos(a), sin(a)); }
float gn(vec2 p) {
	vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
	return 1.45 * mix(mix(dot(g22(i), f), dot(g22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x), mix(dot(g22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(g22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
}
// rolls: round backs with folds between, large ones first; not too many, or it is a plait of hair
float roll(vec2 p, float t) { p += 0.35 * vec2(gn(p * 0.8 + vec2(5.0, 0.11 * t)), gn(p * 0.8 + vec2(0.0, 9.0 - 0.13 * t))); return 0.58 * sqrt(abs(gn(p + vec2(0.0, 0.12 * t))) + 0.02) + 0.27 * sqrt(abs(gn(p * 2.3 + vec2(3.7, 0.21 * t))) + 0.02) + 0.20 * (0.5 + 0.5 * gn(p * 5.1 + vec2(1.1, 0.5 * t))); }

void fragment() {
	vec2 rp = box.xy + UV * box.zw; vec3 c = vec3(0.0); float T = 1.0;
	for (int i = 0; i < n; i++) {
		float z = foot[i].z, x = (rp.x - 740.0) * z / 652.0, y = 1.2 - (rp.y - 300.0) * z / 652.0, t = y - foot[i].y, r0 = foot[i].w, grow = way[i].x, lean = way[i].y, seed = way[i].z;
		if (t <= 0.0) { continue; }
		float r = r0 + grow * t, h = log(r / r0) / grow, up = now * 0.62 / sqrt(r0 / 0.28);      // h: how many of its own widths it has risen; it rolls up by so many a second
		float cx = foot[i].x + lean * t * (1.0 + 0.02 * t) + r * (0.34 * sin(h * 0.9 - up * 0.9 + seed * 2.1) + 0.14 * sin(h * 2.3 - up * 2.3 + seed)) * smoothstep(0.0, 2.0, h), u = (x - cx) / r;
		if (abs(u) > 2.0) { continue; }
		float L = sqrt(1.0 + lean * lean), u_ = u / L, s_ = h * L - up + u * lean / L;      // across it and along it, square to one another: laid off level the rolls of a leaning column came out slanted, like a rope
		vec2 q = vec2(u_ + seed * 7.3, s_) * 0.78; float e = roll(q, now * 0.7), big = gn(vec2(u_ * 0.45 + seed * 3.1, s_ * 0.40));
		float d = abs(u) - 0.52 * (e - 0.55) - 0.30 * big, body = max(smoothstep(1.12, 0.28, d), 0.92 * smoothstep(0.75, 0.30, abs(u)));      // (whatever the rolls do, the heart of it is whole: a gap let its top hang there with nothing under it)
		float e2 = roll(q + sun * 0.16, now * 0.7), side = clamp(0.5 + 0.55 * u * sign(sun.x), 0.0, 1.0), l = clamp(0.20 + 1.7 * (e - e2) + 0.55 * side, 0.0, 1.0);      // lit on the side to the sun, and there roll by roll
		// what stands before it, asked at four points
		float lim = log2(max(z - 0.3, 0.05) * 0.5) / 5.3, clear = 0.0;
		for (int k = 0; k < 4; k++) { clear += 0.25 * step(min(lim, 0.985), texture(move_map, (rp + vec2(float(k & 1), float(k >> 1)) * 0.8 - 0.4) / vec2(1480.0, 624.0)).a); }
		float a = (1.0 - exp(-way[i].w * 2.0 * r * body / (1.0 + 0.02 * t / r0))) * smoothstep(0.0, 1.1 * r0, t) * clear * smoothstep(0.0, 0.45, body);
		a = max(a, 0.985 * smoothstep(0.30, 0.72, body) * smoothstep(0.5 * r0, 2.0 * r0, t) * smoothstep(26.0, 9.0, t / r0) * clear * smoothstep(0.8, 1.2, way[i].w));      // (black smoke hides what stands behind it: the church's ink came through as a ladder. Only the three at the stakes, and thinner the higher they are)
		vec3 s = mix(dark, lit, 0.60 * smoothstep(0.35, 0.95, l) * smoothstep(0.0, 1.2, h)); s *= 0.86 + 0.24 * smoothstep(0.35, 0.75, e);
		c += s * a * T; T *= 1.0 - a;
	}
	float al = 1.0 - T; COLOR = vec4(al > 0.001 ? c / al : vec3(0.0), al) * vcol;
}
