// A wall of water or of venom that stands up out of the floor before somebody (scripts/elements.gd, wall()). Water is thrown up in a sheet: it runs up, tears at the top, hangs, and runs down again.
// Venom is hauled up in heavy ropes that melt into each other, sag and sink. Worked out here, lit by the room; nothing behind it is bent (2027-01-01).
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform int kind = 0;                  // 3 a throw of venom on its way; 0 water, 1 venom, 2 black water that falls from above and goes into the floor
uniform float front = 1.0;             // of two sheets of it, before somebody (1: torn open, he is seen through it) and behind him (0)
uniform vec2 box = vec2(240.0, 260.0);
uniform float foot = 246.0;            // where the floor is, px from the top
uniform float tall = 200.0;
uniform float u = 0.0;                 // its life, 0 to 1
uniform float now = 0.0;
uniform float seed = 0.0;
uniform vec2 pa = vec2(0.0);           // kind 3: the bow it flies, px in the box: from, over, to; where its tail and its head are on it (0 to 1), how thick its head is
uniform vec2 pc = vec2(0.0);
uniform vec2 pb = vec2(0.0);
uniform float s0 = 0.0;
uniform float s1 = 0.0;
uniform float wide_ = 24.0;
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec4 water(vec2 p) {
	float x = p.x - box.x * 0.5, W = box.x * 0.5 - 18.0, h = foot - p.y + 9.0 * (1.0 - x * x / (W * W)) + 7.0 * (fnoise(vec2(x * 0.06, seed + now * 1.2)) - 0.5);      // (it stands on the floor in a bow, not on a line)
	float up_to = (1.0 - pow(1.0 - clamp(u / 0.30, 0.0, 1.0), 2.2)) * (1.0 - pow(clamp((u - 0.56) / 0.44, 0.0, 1.0), 2.0));
	float q = x / W, jets = ffbm(vec2(q * 2.6 + seed, now * 1.1)), fing = ffbm(vec2(x * 0.055 + seed * 3.0, now * 2.2));
	float top = tall * up_to * max(1.0 - 0.80 * q * q, 0.0) * (0.50 + 0.78 * jets) + 52.0 * (fing - 0.45) * up_to;
	float wide = W * (0.50 + 0.50 * pow(clamp(h / max(tall * up_to * 0.8, 1.0), 0.0, 1.0), 0.8)) + 30.0 * (ffbm(vec2(h * 0.030 - now * 3.0, seed + 9.0 * step(0.0, x))) - 0.5) - 4.0;
	float dt = top - h, ds = wide - abs(x), d = min(dt, ds);
	if (d < -1.0 || h < -7.0) { return vec4(0.0); }
	float fall = mix(-1.0, 1.0, smoothstep(0.30, 0.62, u)), run = now * 230.0 * fall + 60.0 * u;      // up at first, then down
	float k = clamp(h / max(top, 1.0), 0.0, 1.0);
	vec2 s = vec2(x * 0.052 + 0.35 * sin(h * 0.021 + seed), (h + run) * 0.0105);
	s.x += 0.55 * (fnoise(vec2(x * 0.03, h * 0.018 - now * 2.0)) - 0.5); float ropes = ffbm(s + seed), fine = ffbm(s * vec2(5.2, 2.9) + 11.0 + seed), mesh = ffbm(vec2(x * 0.05, (h + run) * 0.028) + 23.0 + seed);
	float hole = smoothstep(0.50, 0.58, mesh + 0.34 * (k - 0.78)) * smoothstep(0.30, 0.75, k);      // it tears where it is thin: high up
	float in_ = smoothstep(-0.9, 0.9, d) * (1.0 - hole) * smoothstep(-7.0, -1.0, h);
	if (in_ < 0.01) { return vec4(0.0); }
	float rim = smoothstep(7.0, 1.0, d) * smoothstep(0.30, 0.60, fine) + smoothstep(0.0, 0.5, hole) * (1.0 - hole), foam = smoothstep(26.0, 0.0, h + 22.0 * (fine - 0.5)) * (0.25 + 0.75 * smoothstep(0.30, 0.66, ffbm(vec2(x * 0.16 + seed, h * 0.22 - now * 6.0))));
	float mid = ffbm(s * vec2(1.9, 1.5) + 31.0 + seed), thick = clamp(smoothstep(0.38, 0.72, 0.6 * ropes + 0.4 * mid) * 0.95 + rim * 0.50 + 0.18 * (1.0 - k), 0.0, 1.0);
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), bk = side_of(suv, 5), sd = x > 0.0 ? side_of(suv, 0) : side_of(suv, 1), T = thrown_on(world, vec3(0.0, -0.1, 0.95), 0.0);
	vec3 c = mix(vec3(0.075, 0.185, 0.205), vec3(0.50, 0.70, 0.71), thick * 0.85) * (up * 0.48 + fr * 0.30 + sd * 0.16 + bk * 0.22 + T + 0.06);
	float gl = smoothstep(0.57, 0.70, fine) * smoothstep(0.40, 0.64, mid) * 0.85 + rim * smoothstep(0.52, 0.66, fnoise(vec2(x * 0.07, h * 0.05) + now * 2.0)) * 0.45;
	c += (up * 0.9 + bk * 0.3 + 0.10) * (gl * 0.58 + foam * 0.42);
	float ink = smoothstep(3.0, 1.2, d) * smoothstep(-0.6, 0.8, d) * (0.35 + 0.35 * fnoise(vec2(x, h) * 0.06));
	c = mix(c, vec3(0.05, 0.12, 0.13), ink);
	return vec4(c, clamp(0.20 + 0.52 * thick + 0.45 * clamp(gl + foam, 0.0, 1.0) + ink * 0.35, 0.0, 0.95) * in_);
}
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float venom_d(vec2 q) {      // q: x from the middle, height; less than 0 inside
	float W = box.x * 0.5 - 26.0, d = 1e3; vec2 was = vec2(0.0); q.y += 9.0 * (1.0 - q.x * q.x / (W * W));
	for (int i = 0; i < 9; i++) {
		float f = float(i), r = mix(fhash(vec2(f + 1.0, seed + 2.0)), (i & 1) == 0 ? 0.95 : 0.15, 0.42), r2 = fhash(vec2(f + 7.0, seed + 5.0)), c = (f - 4.0) / 4.0;
		float t = clamp((u - 0.03 * abs(f - 4.0) - 0.05 * r) / 0.38, 0.0, 1.0), up_ = 1.0 - pow(1.0 - t, 2.5), sink = clamp((u - 0.52 - 0.10 * r2) / 0.40, 0.0, 1.0);
		float H = tall * (1.0 - 0.42 * c * c) * (0.42 + 0.66 * r) * up_ * (1.0 - sink * sink);
		float y = clamp(q.y, 0.0, max(H, 0.0)), k = H > 1.0 ? y / H : 0.0;
		float cx = c * W * 0.80 + 20.0 * (r2 - 0.5) + 6.0 * sin(y * 0.03 + now * 2.4 + f * 2.0) * k + 16.0 * c * k;
		float w = mix(21.0, 3.6 + 3.0 * r2, pow(smoothstep(0.0, 0.95, k), 0.62)) + (1.0 + 3.5 * r) * smoothstep(0.90, 1.0, k) + (1.0 + 1.6 * r2) * sin(y * 0.085 - now * 7.0 + f) * (1.0 - 0.6 * k);      // thick at its foot, a neck, a heavy head; lumps run down it
		w *= 0.55 + 0.45 * up_;
		d = smin(d, length(vec2(q.x - cx, q.y - y)) - w, 9.0);
		vec2 head_ = vec2(c * W * 0.80 + 20.0 * (r2 - 0.5) + 6.0 * sin(H * 0.03 + now * 2.4 + f * 2.0) + 16.0 * c, H);
		if (i > 0 && H > 30.0 && was.y > 30.0) {      // threads between them, that sag and get thin as they part
			float l = clamp((q.x - was.x) / max(head_.x - was.x, 1.0), 0.0, 1.0), sag = (14.0 + 40.0 * r2) * (0.6 + u);
			d = smin(d, abs(q.y - (mix(was.y, head_.y, l) * 0.86 - 4.0 * sag * l * (1.0 - l))) * 0.72 + 30.0 * (abs(l - clamp((q.x - was.x) / max(head_.x - was.x, 1.0), 0.0, 1.0))) - (1.0 + 5.0 * pow(abs(2.0 * l - 1.0), 3.0)) + (q.x < was.x || q.x > head_.x ? 40.0 : 0.0), 5.0);
		}
		was = head_;
	}
	return d;
}
vec4 venom(vec2 p) {
	vec2 q = vec2(p.x - box.x * 0.5, foot - p.y);
	float d = venom_d(q); float low = q.y + 9.0 * max(1.0 - q.x * q.x / pow(box.x * 0.5 - 20.0, 2.0), 0.0) + 4.0 * (fnoise(vec2(q.x * 0.07, seed)) - 0.5);
	if (d > 1.0 || low < -5.0) { return vec4(0.0); }
	vec2 g = vec2(venom_d(q + vec2(1.5, 0.0)) - venom_d(q - vec2(1.5, 0.0)), venom_d(q + vec2(0.0, 1.5)) - venom_d(q - vec2(0.0, 1.5))) / 3.0;
	float deep = clamp(-d / 25.0, 0.0, 1.0), nz = sqrt(clamp(1.0 - (1.0 - deep) * (1.0 - deep), 0.02, 1.0));
	float murk = ffbm(vec2(q.x * 0.058, (q.y + now * 46.0) * 0.020) + seed);
	vec3 n = normalize(vec3(g * sqrt(max(1.0 - nz * nz, 0.0)) * 1.1 + (vec2(fnoise(q * 0.09 + now), fnoise(q * 0.09 + 7.0 - now)) - 0.5) * 0.9, nz));
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), bk = side_of(suv, 5), sd = n.x > 0.0 ? side_of(suv, 0) : side_of(suv, 1), T = thrown_on(world, vec3(n.x, -n.y, n.z), 0.0);
	vec3 c = mix(vec3(0.045, 0.068, 0.010), vec3(0.25, 0.315, 0.042), clamp(murk * 1.15 - 0.14, 0.0, 1.0)) * (up * max(n.y * 0.7 + 0.35, 0.0) + sd * abs(n.x) * 0.65 + fr * n.z * 0.42 + T + 0.07);
	float rope = ffbm(vec2(q.x * 0.17 + 0.8 * sin(q.y * 0.03), (q.y + now * 60.0) * 0.016) + seed + 40.0);      // it runs down itself in cords
	c *= 0.74 + 0.62 * smoothstep(0.34, 0.66, rope); c += (up + 0.1) * vec3(0.55, 0.66, 0.30) * smoothstep(0.64, 0.70, rope) * smoothstep(0.80, 0.70, rope) * 0.34;
	c += vec3(0.24, 0.31, 0.04) * (bk + 0.08) * (1.0 - smoothstep(0.0, 0.5, deep)) * 0.55;      // where it is thin the light comes through
	float sp = pow(max(dot(n, normalize(vec3(-0.30, 0.62, 0.62))), 0.0), 26.0);
	c += (up + 0.12) * vec3(0.86, 0.95, 0.62) * smoothstep(0.35, 0.75, sp) * 0.72;
	float ink = smoothstep(-2.6, -0.8, d);
	c = mix(c, vec3(0.030, 0.045, 0.010), ink * 0.85);
	return vec4(c, smoothstep(0.9, -0.7, d) * mix(0.90, 0.985, deep) * smoothstep(-5.0, -2.0, low));
}
vec2 bow(float s) { return mix(mix(pa, pc, s), mix(pc, pb, s), s); }
// less than 0 inside. A heavy head, a body that swells and thins and hangs, a tail that parts into lumps.
float throw_d(vec2 p, out float along) {
	float d = 1e3; along = 0.0; float L = max(distance(pa, pb), 60.0) * (s1 - s0);
	for (int i = 0; i < 20; i++) {
		float k = float(i) / 19.0, s = mix(s0, s1, k), n = fnoise(vec2(s * 17.0 + seed, 2.0)), n2 = fnoise(vec2(s * 31.0 + seed, 9.0));
		vec2 c = bow(s) + vec2(0.0, (1.0 - k) * (10.0 + 20.0 * n) + 15.0 * (n2 - 0.5) * (1.0 - 0.5 * k));
		float r = wide_ * mix(0.10, 1.0, pow(k, 0.95)) * (0.42 + 1.05 * n) * (1.0 - 0.9 * smoothstep(0.40, 0.18, k) * smoothstep(0.45, 0.60, n2));
		float q = length(p - c) - r; if (q < d + 4.0) { along = k; }
		d = smin(d, q, 7.0);
	}
	return d + 6.0 * (fnoise(p * 0.085 + seed) - 0.5) + 2.0 * (fnoise(p * 0.23 + seed) - 0.5);
}
vec4 thrown_(vec2 p) {
	float k, k2, d = throw_d(p, k); if (d > 1.0) { return vec4(0.0); }
	vec2 g = vec2(throw_d(p + vec2(1.5, 0.0), k2) - d, throw_d(p + vec2(0.0, 1.5), k2) - d) / 1.5;
	float R = max(wide_ * 0.62 * mix(0.25, 1.0, k), 3.0), deep = clamp(-d / R, 0.0, 1.0), nz = sqrt(clamp(1.0 - (1.0 - deep) * (1.0 - deep), 0.02, 1.0));
	vec2 dir = normalize(bow(min(mix(s0, s1, k) + 0.02, 1.02)) - bow(mix(s0, s1, k))), q = vec2(dot(p - pa, dir), dot(p - pa, vec2(-dir.y, dir.x)));
	float cord = ffbm(vec2(q.x * 0.020 - now * 2.0, q.y * 0.15) + seed), murk = ffbm(p * 0.05 + seed);
	vec3 n = normalize(vec3(vec2(g.x, -g.y) * sqrt(max(1.0 - nz * nz, 0.0)) * 1.1 + (vec2(cord, murk) - 0.5) * 0.9, nz));
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), bk = side_of(suv, 5), sd = n.x > 0.0 ? side_of(suv, 0) : side_of(suv, 1);
	vec3 c = mix(vec3(0.045, 0.068, 0.010), vec3(0.25, 0.315, 0.042), clamp(murk * 0.7 + cord * 0.7 - 0.2, 0.0, 1.0)) * (up * max(n.y * 0.75 + 0.30, 0.0) * 1.2 + sd * abs(n.x) * 0.6 + fr * n.z * 0.45 + 0.07);
	c += vec3(0.24, 0.31, 0.04) * (bk + 0.08) * (1.0 - smoothstep(0.0, 0.5, deep)) * 0.5;
	c += (up + 0.12) * vec3(0.86, 0.95, 0.62) * smoothstep(0.30, 0.75, pow(max(dot(n, normalize(vec3(-0.30, 0.62, 0.62))), 0.0), 26.0)) * 0.62;
	c = mix(c, vec3(0.030, 0.045, 0.010), smoothstep(-2.6, -0.8, d) * 0.85);
	return vec4(c, smoothstep(0.9, -0.7, d) * mix(0.90, 0.985, deep));
}
vec4 fall(vec2 p) {
	float x = p.x - box.x * 0.5, h = foot - p.y, W = box.x * 0.5 - 20.0, T = foot;      // it comes from above the picture
	float t = u * 1.0, drop = T * (1.0 - pow(clamp(t / 0.20, 0.0, 1.0), 2.0)), rear = T * (1.25 - 1.45 * pow(clamp((t - 0.26) / 0.44, 0.0, 1.0), 1.7));      // where its front is, and its end
	float fl = now * 620.0;
	float fing = ffbm(vec2(x * 0.045 + seed, 1.0)), f2 = fnoise(vec2(x * 0.17 + seed, 4.0));
	float lo = drop - 60.0 * (fing - 0.45) * step(1.0, drop) - 22.0 * f2 * step(1.0, drop), hi = rear + 130.0 * (ffbm(vec2(x * 0.05 + 9.0 + seed, 2.0)) - 0.5) + 30.0 * (f2 - 0.5);
	float q = x / W, run = (h + fl) * 0.0072;
	float wide = W * (0.66 + 0.30 * smoothstep(0.55, 0.0, h / T) + 0.12 * (ffbm(vec2(run * 3.0, seed + 5.0 * step(0.0, x))) - 0.5) * 2.0);
	wide += 46.0 * smoothstep(46.0, 0.0, h) * smoothstep(0.16, 0.30, t);      // it breaks outward on the floor
	float d = min(min(h - lo, hi - h), wide - abs(x));
	if (d < -1.0 || h < -6.0) { return vec4(0.0); }
	float cords = ffbm(vec2(x * 0.060 + 0.7 * fnoise(vec2(run * 2.0, seed)), run) + seed), fine = ffbm(vec2(x * 0.19, run * 2.1) + seed + 17.0), mesh = ffbm(vec2(x * 0.072 + seed, run * 2.3) + 31.0);
	float gap = smoothstep(mix(0.64, 0.55, front), mix(0.69, 0.60, front), mesh) * smoothstep(-2.0, 40.0, d + 26.0 * front);      // torn open by its own fall
	float in_ = smoothstep(-0.8, 0.8, d) * (1.0 - gap) * smoothstep(-6.0, 2.0, h + 13.0 * (q * q) - 26.0 * max(ffbm(vec2(x * 0.055 + seed, now * 2.2)) - 0.36, 0.0) * 2.0 + 3.0);      // (in a bow, and ragged: it was cut off with a ruler)
	if (in_ < 0.01) { return vec4(0.0); }
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), bk = side_of(suv, 5), sd = x > 0.0 ? side_of(suv, 0) : side_of(suv, 1), T_ = thrown_on(world, vec3(0.0, 0.0, 1.0), 0.0);
	float side_ = smoothstep(0.45, 1.0, abs(q)), edge = smoothstep(7.0, 1.5, d) + gap * (1.0 - gap) * 3.0;
	vec3 c = mix(vec3(0.010, 0.020, 0.030), vec3(0.060, 0.130, 0.165), smoothstep(0.35, 0.72, cords)) * (up * 0.45 + fr * 0.35 + sd * (0.25 + 0.6 * side_) + bk * 0.3 + T_ + 0.05);
	float gl = smoothstep(0.60, 0.70, fine) * smoothstep(0.44, 0.62, cords) + edge * smoothstep(0.50, 0.62, fine) * 0.8;
	float foam = smoothstep(34.0, 0.0, h + 26.0 * (fine - 0.5)) * smoothstep(0.16, 0.26, t) * smoothstep(0.42, 0.60, ffbm(vec2(x * 0.115 + 0.6 * sin(h * 0.15 + now * 9.0), h * 0.17 - now * 7.0) + seed));
	c += (up * 0.8 + bk * 0.4 + 0.08) * vec3(0.72, 0.92, 1.0) * (gl * 0.48 + foam * 0.36);
	c = mix(c, vec3(0.004, 0.010, 0.016), smoothstep(2.6, 1.0, d) * 0.9);
	return vec4(c, in_ * mix(0.97, 0.90, front));
}
void fragment() {
	vec4 o; if (kind == 3) { o = thrown_(UV * box); } else if (kind == 2) { o = fall(UV * box); } else if (kind == 0) { o = water(UV * box); } else { o = venom(UV * box); }
	if (o.a < 0.01) { discard; }
	COLOR = vec4(clamp(o.rgb, 0.0, 1.0), o.a * COLOR.a);
}
