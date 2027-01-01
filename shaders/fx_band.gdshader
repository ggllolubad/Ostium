// A band of water, venom or the void that goes round someone at an arm's length (scripts/elements.gd, embrace()): two strands of it twisted about each other, never broken. One quad holds what passes
// behind him, another what passes before him. It is worked out here; nothing behind it is bent.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform int kind = 0;              // 0 water, 1 venom, 2 the void, 3 fire, 4 lightning
uniform vec2 ab = vec2(110.0, 22.0);   // its half axes, px
uniform vec2 room = vec2(280.0, 120.0);
uniform float front = 1.0;         // 1 the half before him, -1 the half behind
uniform float now = 0.0;
uniform float from = 3.1416;       // where it began, and which way it goes round
uniform float way = 1.0;
uniform float reach = 1.0;         // how much of the round it has gone, 0 to 1
uniform float thick = 9.0;
uniform float fade = 1.0;
uniform float tail = 0.0;          // the void: how much of it has run on round and into the hole at its head
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec2 strand(vec2 p, float a, float k) {      // how deep in it this point is (0 to 1), and how high on its round side
	float off = sin(a * 3.0 * k + now * 5.0 * way + k * 2.0) * thick * 0.85 + sin(a * 7.0 - now * 7.0 + k) * thick * 0.18; off *= (0.25 + 0.75 * abs(sin(a))) * (kind < 2 ? 0.72 : 1.0);      // at the two ends, where it turns, the strands lie together
	vec2 q = p - vec2(0.0, off), e = q / ab; float k0 = length(e), k1 = max(length(q / (ab * ab)), 1e-5), d = k0 * (k0 - 1.0) / k1;
	float t = thick * (0.60 + (kind < 2 ? 0.15 : 0.28) * sin(a * 4.0 - now * 6.0 * way + k * 4.0) + (kind < 2 ? 0.07 : 0.15) * sin(a * 11.0 + now * 9.0)) * (0.92 + 0.20 * sin(a)) * (0.05 + 0.95 * smoothstep(0.0, 0.85, fade));
	return vec2(1.0 - abs(d) / max(t, 0.5), d / max(t, 0.5) * sign(q.y) * -1.0);
}
// Water and venom do not stand in the air as a hose. Water: a thin sheet flung round him, clear, with a thick bright lip above and a hem that hangs in drops. Venom: a heavy rope of it, dark,
// lumpy, that sags and pulls threads.
vec3 bk_(vec2 suv) { return side_of(suv, 5); }
vec4 sheet(vec2 p) {
	float xx = clamp(p.x / ab.x, -1.0, 1.0), side_ = sqrt(max(1.0 - xx * xx, 0.0)), a = atan(front * side_, xx), v = p.y - front * side_ * ab.y;      // px under the line it runs along
	float gone = mod((a - from) * way, 6.28318) / 6.28318, tip = smoothstep(reach, reach - 0.22, gone);
	if (abs(p.x) > ab.x + 1.5 || tip <= 0.0) { return vec4(0.0); }
	float w = a * 3.0 - now * 5.0 * way, H = kind == 0 ? 25.0 + 9.0 * sin(w) + 5.0 * sin(a * 7.0 + now * 4.0) : 8.5 + 2.6 * sin(a * 5.0 - now * 4.0 * way) + 1.6 * sin(a * 11.0 + now * 3.0);
	float hem = kind == 0 ? 6.0 + 3.0 * sin(a * 9.0 + now * 6.0) : 6.0 + 2.4 * sin(a * 4.0 + now * 3.0), drop = 0.0;      // what hangs from it: drops, or threads that grow and let go
	for (int l = 0; l < 2; l++) {
		float n = kind == 0 ? 17.0 + 8.0 * float(l) : 11.0 + 6.0 * float(l), c = a / 6.28318 * n + float(l) * 0.37 - now * way * 0.35, id = floor(c), u = fract(now * (kind == 0 ? 1.5 : 1.25) + fhash(vec2(id, 3.0 + float(l)))), k = kind == 0 ? 13.0 : 34.0;
		drop = max(drop, k * u * (1.0 - smoothstep(0.82, 1.0, u)) * exp(-pow((fract(c) - 0.5) * (kind == 0 ? 4.6 : 6.5), 2.0)) * step(0.35, fhash(vec2(id, 11.0))));
	}
	hem += drop; float left = smoothstep(0.0, 1.0, fade); float cap = sqrt(clamp((ab.x + 1.5 - abs(p.x)) / 10.0, 0.0, 1.0)), here = smoothstep(0.0, 0.30, left * 1.30 - fnoise(vec2(a * 2.3 + 5.0, 1.0))); v -= 46.0 * (1.0 - here) * (1.0 - here); H *= tip * sqrt(here) * cap; hem *= tip * sqrt(here) * cap;      // at the end it gives way in one place after another and falls (Elements.embrace lets the drops go there)
	float dt = v + H, db = hem - v; if (dt < -0.8 || db < -0.8 || H + hem < 5.0) { return vec4(0.0); }
	float in_ = smoothstep(-0.8, 0.8, min(dt, db)), y = clamp(v / (v < 0.0 ? H : hem), -1.0, 1.0);
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), T = thrown_on(world, vec3(0.0, 0.2, 0.9), 0.0);
	float turn = clamp(0.35 / max(side_, 0.10), 0.35, 1.0);      // looked at along the sheet, at its two ends, there is more of it
	if (kind == 0) {
		float run = ffbm(vec2(a * 9.0 - now * 9.0 * way, v * 0.16 + a * 2.0)), fine = ffbm(vec2(a * 22.0 - now * 15.0 * way, v * 0.34 - a * 3.0)), lip = smoothstep(6.5, 1.0, dt) * smoothstep(0.34, 0.62, ffbm(vec2(a * 5.0 - now * 6.0 * way, 2.0))), low = smoothstep(5.5, 0.5, db);
		float thick_ = clamp(max(max(lip, low * 0.9), smoothstep(0.52, 0.72, run) * 0.75), 0.0, 1.0);
		vec3 body = mix(vec3(0.16, 0.36, 0.40), vec3(0.50, 0.74, 0.77), thick_ * 0.7) * (up * 0.55 + fr * 0.40 + T + 0.10);
		float gl = smoothstep(0.58, 0.74, fine) * (0.35 + 0.65 * thick_) + smoothstep(3.6, 2.0, abs(dt - 3.0)) * smoothstep(0.42, 0.62, run) * 0.9;
		body += (up + 0.30) * gl * 0.62;
		return vec4(body, clamp((0.13 + 0.50 * thick_ + 0.55 * clamp(gl, 0.0, 1.0)) * (0.65 + 0.5 * turn), 0.0, 0.94) * in_);
	}
	float nz = sqrt(max(1.0 - y * y, 0.0)), murk = ffbm(vec2(a * 7.0 - now * 3.0 * way, v * 0.22)); vec3 body = mix(vec3(0.050, 0.075, 0.010), vec3(0.27, 0.34, 0.045), clamp(murk * 1.5 + 0.30 * nz - 0.50, 0.0, 1.0)) * (up * clamp(0.55 - y * 0.75, 0.0, 1.0) + fr * nz * 0.5 + T + 0.12);
	body += vec3(0.20, 0.27, 0.03) * (bk_(suv) * 0.8 + 0.1) * smoothstep(0.55, 1.0, y) * (1.0 - smoothstep(0.96, 1.0, y));      // light comes through where it is thin, below
	body += (up + 0.15) * vec3(0.62, 0.78, 0.34) * smoothstep(0.55, 0.75, -y + 0.3 * (murk - 0.5)) * smoothstep(0.98, 0.80, -y) * smoothstep(0.42, 0.56, ffbm(vec2(a * 8.0 - now * 4.0 * way, 2.0))) * 1.05;
	body += (fr + 0.1) * smoothstep(0.70, 0.78, ffbm(vec2(a * 16.0 - now * 4.0 * way, v * 0.30 + 3.0))) * 0.35;
	return vec4(body, in_ * mix(0.70, 0.95, smoothstep(0.0, 5.0, min(dt, db))));
}
// Lightning runs round him as one bent line that never lets go: each shape of it stands for a moment and the next is already there, so nothing snaps on or off.
float zig(float a, float n, float s) { float k = a / 6.28318 * n, i = floor(k), f = k - i; return mix(fhash(vec2(mod(i, n), s)), fhash(vec2(mod(i + 1.0, n), s)), f) - 0.5; }      // straight pieces between points, the same again after a whole round
float crook(float a, float s, float y) { return (zig(a, 9.0, s) * 24.0 + zig(a, 23.0, s + 3.0) * 20.0 + zig(a, 61.0, s + 7.0) * 9.0) * y; }
vec4 bolt(vec2 p) {
	float xx = clamp(p.x / ab.x, -1.0, 1.0), past = max(abs(p.x) - ab.x, 0.0), side_ = sqrt(1.0 - xx * xx), a = atan(front * side_, xx), v = p.y - front * side_ * ab.y, gone = mod((a - from) * way, 6.28318) / 6.28318, o = 0.0, halo = 0.0;
	float tip = smoothstep(reach, reach - 0.03, gone), head = exp(-pow((reach - gone) * 16.0, 2.0)) * step(reach, 1.0), e = 2.0 / ab.x, wild = 0.10 + 0.90 * smoothstep(0.05, 0.55, side_);
	if (tip <= 0.0) { return vec4(0.0); }
	float a2 = atan(front * sqrt(max(1.0 - (xx + e) * (xx + e), 0.0)), min(xx + e, 1.0));
	for (int g = 0; g < 2; g++) {      // two shapes at a time, one coming up as the other dies
		float c = now * 8.0 + 0.5 * float(g), s = floor(c) + 50.0 * float(g), k = pow(1.0 - fract(c), 0.8) * smoothstep(0.0, 0.10, fract(c));
		for (int b = 0; b < 2; b++) {      // the line, and a thin one that leaves it here and there and comes back
			float q = s + 13.0 * float(b), y0 = crook(a, q, wild), y1 = crook(a2, q, wild), on_ = 1.0;
			if (b == 1) { float l = smoothstep(0.0, 0.5, zig(a, 7.0, q + 1.0)); on_ = smoothstep(0.02, 0.2, l); y0 = crook(a, s, wild) + (y0 * 1.3 + 16.0 * sign(fhash(vec2(q, 5.0)) - 0.5)) * l; y1 = crook(a2, s, wild) + (y1 * 1.3 + 16.0 * sign(fhash(vec2(q, 5.0)) - 0.5)) * l; }
			float m = clamp((y1 - y0) / 2.0, -4.0, 4.0), d = length(vec2(abs(v - y0) / sqrt(1.0 + m * m), past)), w = (b == 0 ? 0.55 + 1.9 * pow(fnoise(vec2(a * 3.0, s)), 1.5) : 0.45) * (0.85 + 0.25 * front) * thick / 8.0 * (0.25 + 0.95 * k) * (0.2 + 0.8 * fade);      // it dies by getting thin, not by turning to grey glass
			o = max(o, smoothstep(w + 0.8, w - 0.5, d) * smoothstep(0.0, 0.35, k) * on_); halo = max(halo, exp(-d * d / (b == 0 ? 90.0 : 24.0)) * k * on_ * (b == 0 ? 0.55 : 0.3) * (0.35 + 0.65 * smoothstep(0.10, 0.45, side_)));
		}
	}
	halo += head * exp(-(v * v + past * past) / 160.0) * 0.5; o = max(o, head * smoothstep(5.0, 1.0, length(vec2(v - crook(a, floor(now * 8.0), wild), past))) * 0.8);
	float al = clamp(max(o, halo * 0.75), 0.0, 1.0) * tip; return vec4(mix(vec3(0.42, 0.36, 1.0), vec3(0.97, 0.96, 1.0), clamp(o * 1.2, 0.0, 1.0)), al);
}
// Fire: tongues that stand up from the line it runs along, hottest at the root, and tear off.
vec4 burn(vec2 p) {
	float xx = clamp(p.x / ab.x, -1.0, 1.0), past = max(abs(p.x) - ab.x, 0.0), side_ = sqrt(1.0 - xx * xx), a = atan(front * side_, xx), h = -(p.y - front * side_ * ab.y), gone = mod((a - from) * way, 6.28318) / 6.28318, tip = smoothstep(reach, reach - 0.14, gone);
	if (tip <= 0.0) { return vec4(0.0); }
	h += (ffbm(vec2(a * 2.4 - now * 1.6 * way, 3.0)) - 0.5) * 26.0 * smoothstep(0.0, 0.5, side_) + (fnoise(vec2(a * 9.0, now * 2.0)) - 0.5) * 7.0;
	float lean = a * 13.0 - way * h * 0.022 + 0.75 * sin(h * 0.060 - now * 10.0 + a * 4.0) * smoothstep(4.0, 40.0, h), big = ffbm(vec2(lean * 0.55 + 3.0 + now * 0.9, h * 0.016 - now * 3.4)), fine = ffbm(vec2(lean * 1.7, h * 0.05 - now * 5.0)), left = smoothstep(0.0, 0.34, fade * 1.34 - fnoise(vec2(a * 2.1 + 2.0, 4.0))), H = (9.0 + 78.0 * big * big) * tip * (0.15 + 0.85 * left) * thick / 5.0;
	float root = smoothstep(-3.0 - 9.0 * fnoise(vec2(a * 15.0, now * 4.0)), 3.0, h), body = root * (1.0 - clamp(h / H, 0.0, 1.5)) + (fine - 0.5) * 1.1 * smoothstep(0.0, 14.0, h) + (big - 0.5) * 0.5; body *= root;
	body -= past * 0.10 + (1.0 - left) * (0.25 + 1.1 * fine) + 0.22 * smoothstep(8.0, -4.0, h) * (0.5 + fine); float al = smoothstep(0.06, 0.26, body); if (al <= 0.0) { return vec4(0.0); }
	float heat = clamp(body * 1.02 - 0.10 + 0.55 * (fine - 0.5), 0.0, 1.0);
	vec3 c = mix(vec3(0.62, 0.10, 0.01), vec3(1.0, 0.42, 0.06), smoothstep(0.08, 0.42, heat)); c = mix(c, vec3(1.0, 0.80, 0.32), smoothstep(0.42, 0.72, heat)); c = mix(c, vec3(1.0, 0.95, 0.72), smoothstep(0.74, 1.0, heat));
	return vec4(c, al * mix(0.72, 0.97, heat));
}
void fragment() {
	if (kind > 2) { vec4 b = kind == 3 ? burn((UV - 0.5) * room) : bolt((UV - 0.5) * room); if (b.a < 0.01) { discard; } COLOR = vec4(b.rgb, b.a * smoothstep(0.02, 0.30, fade) * COLOR.a); }
	else {
	vec4 o = vec4(0.0);
	if (kind < 2) { o = sheet((UV - 0.5) * room); if (o.a < 0.01) { discard; } }
	vec2 p = (UV - 0.5) * room; float a = atan(p.y / ab.y, p.x / ab.x);
	if (kind > 1 && p.y * front < 0.0) { discard; }
	float gone = mod((a - from) * way, 6.28318) / 6.28318, tip = smoothstep(reach, reach - 0.30, gone) * (tail > 0.0 ? smoothstep(tail - 0.02, tail + 0.24, gone) : 1.0);
	if (kind > 1 && tip <= 0.0) { discard; }
	vec2 s1 = strand(p, a, 1.0), s2 = strand(p, a, -1.0), s = s1.x > s2.x ? s1 : s2;
	float in_ = s.x - (1.0 - tip) * 1.1; if (kind > 1 && in_ <= -2.2) { discard; }
	float cover = smoothstep(0.0, 0.22, in_), y = s.y, nz = sqrt(max(1.0 - y * y, 0.0));
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), bk = side_of(suv, 5), T = thrown_on(world, vec3(0.0, -y, nz), 0.0);
	vec3 lit = up * clamp(0.45 + y * 0.6, 0.0, 1.0) + fr * nz * 0.45 + T; float glint = smoothstep(0.42, 0.62, y) * smoothstep(0.92, 0.72, y);
	vec3 c; float al;
	if (kind < 2) { c = o.rgb; al = o.a; cover = 1.0; }
	else {      // a throat seen from outside: black in the middle, veils of plum wound round it that run with it, light only where its upper edge turns; round it the light goes out of the air
		float wind_ = ffbm(vec2(a * 5.0 - now * 7.0 * way, y * 1.6 + a * 2.0)), fold = smoothstep(0.50, 0.72, wind_) * smoothstep(0.02, 0.35, in_), edge = smoothstep(0.34, 0.06, in_) * smoothstep(0.38, 0.62, ffbm(vec2(a * 4.0 - now * 9.0 * way, 8.0))) * smoothstep(-0.25, 0.55, y);
		c = mix(vec3(0.010, 0.006, 0.022), vec3(0.155, 0.070, 0.300), fold * (0.45 + 0.55 * nz)); c = mix(c, vec3(0.60, 0.36, 0.98), edge);
		float veil = exp(-max(-in_, 0.0) * 2.0) * (0.30 + 0.45 * ffbm(vec2(a * 7.0 - now * 5.0 * way, in_ * 2.0))) * smoothstep(-2.2, -1.2, in_) * tip; al = mix(veil, 0.96, smoothstep(0.0, 0.14, in_)); cover = 1.0; if (in_ < 0.0) { c = vec3(0.012, 0.006, 0.026); } }
	COLOR = vec4(clamp(c, 0.0, 1.0), clamp(al, 0.0, 1.0) * cover * smoothstep(0.02, 0.30, fade) * COLOR.a);
	}
}
