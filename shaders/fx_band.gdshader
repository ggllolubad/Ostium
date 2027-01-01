// A band of water, venom or the void that goes round someone at an arm's length (scripts/elements.gd, embrace()): two strands of it twisted about each other, never broken. One quad holds what passes
// behind him, another what passes before him. It is worked out here; nothing behind it is bent.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform int kind = 0;              // 0 water, 1 venom, 2 the void, 3 fire
uniform vec2 ab = vec2(110.0, 22.0);   // its half axes, px
uniform vec2 room = vec2(280.0, 120.0);
uniform float front = 1.0;         // 1 the half before him, -1 the half behind
uniform float now = 0.0;
uniform float from = 3.1416;       // where it began, and which way it goes round
uniform float way = 1.0;
uniform float reach = 1.0;         // how much of the round it has gone, 0 to 1
uniform float thick = 9.0;
uniform float fade = 1.0;
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec2 strand(vec2 p, float a, float k) {      // how deep in it this point is (0 to 1), and how high on its round side
	float off = sin(a * 3.0 * k + now * 5.0 * way + k * 2.0) * thick * 0.85 + sin(a * 7.0 - now * 7.0 + k) * thick * 0.18; off *= (0.25 + 0.75 * abs(sin(a))) * (kind < 2 ? 0.72 : 1.0);      // at the two ends, where it turns, the strands lie together
	vec2 q = p - vec2(0.0, off), e = q / ab; float k0 = length(e), k1 = max(length(q / (ab * ab)), 1e-5), d = k0 * (k0 - 1.0) / k1;
	float t = thick * (0.60 + (kind < 2 ? 0.15 : 0.28) * sin(a * 4.0 - now * 6.0 * way + k * 4.0) + (kind < 2 ? 0.07 : 0.15) * sin(a * 11.0 + now * 9.0)) * (0.92 + 0.20 * sin(a));
	return vec2(1.0 - abs(d) / max(t, 0.5), d / max(t, 0.5) * sign(q.y) * -1.0);
}
// Water and venom do not stand in the air as a hose. Water: a thin sheet flung round him, clear, with a thick bright lip above and a hem that hangs in drops. Venom: a heavy rope of it, dark,
// lumpy, that sags and pulls threads.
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
	hem += drop; H *= tip; hem *= tip;
	float dt = v + H, db = hem - v; if (dt < -0.8 || db < -0.8) { return vec4(0.0); }
	float in_ = smoothstep(-0.8, 0.8, min(dt, db)), y = clamp(v / (v < 0.0 ? H : hem), -1.0, 1.0);
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), T = thrown_on(world, vec3(0.0, 0.2, 0.9), 0.0);
	float turn = clamp(0.35 / max(side_, 0.10), 0.35, 1.0);      // looked at along the sheet, at its two ends, there is more of it
	if (kind == 0) {
		float run = ffbm(vec2(a * 9.0 - now * 9.0 * way, v * 0.16 + a * 2.0)), fine = ffbm(vec2(a * 22.0 - now * 15.0 * way, v * 0.34 - a * 3.0)), lip = smoothstep(6.5, 1.0, dt), low = smoothstep(5.5, 0.5, db);
		float thick_ = clamp(max(max(lip, low * 0.9), smoothstep(0.52, 0.72, run) * 0.75), 0.0, 1.0);
		vec3 body = mix(vec3(0.16, 0.36, 0.40), vec3(0.50, 0.74, 0.77), thick_ * 0.7) * (up * 0.55 + fr * 0.40 + T + 0.10);
		float gl = smoothstep(0.58, 0.74, fine) * (0.35 + 0.65 * thick_) + smoothstep(3.6, 2.0, abs(dt - 3.0)) * smoothstep(0.42, 0.62, run) * 0.9;
		body += (up + 0.30) * gl * 0.80;
		return vec4(body, clamp((0.13 + 0.50 * thick_ + 0.55 * clamp(gl, 0.0, 1.0)) * (0.65 + 0.5 * turn), 0.0, 0.94) * in_);
	}
	float nz = sqrt(max(1.0 - y * y, 0.0)), murk = ffbm(vec2(a * 7.0 - now * 3.0 * way, v * 0.22)); vec3 body = mix(vec3(0.075, 0.115, 0.015), vec3(0.21, 0.30, 0.04), clamp(murk * 0.9 + 0.35 * nz - 0.15, 0.0, 1.0)) * (up * clamp(0.55 - y * 0.6, 0.0, 1.0) + fr * nz * 0.5 + T + 0.14);
	body += (up + 0.15) * vec3(0.62, 0.78, 0.34) * smoothstep(0.55, 0.75, -y + 0.3 * (murk - 0.5)) * smoothstep(0.98, 0.80, -y) * smoothstep(0.35, 0.65, ffbm(vec2(a * 8.0 - now * 4.0 * way, 2.0)) + 0.05) * 0.55;
	return vec4(body, in_ * mix(0.70, 0.95, smoothstep(0.0, 5.0, min(dt, db))));
}
void fragment() {
	vec4 o = vec4(0.0);
	if (kind < 2) { o = sheet((UV - 0.5) * room); if (o.a < 0.01) { discard; } }
	vec2 p = (UV - 0.5) * room; float a = atan(p.y / ab.y, p.x / ab.x);
	if (kind > 1 && p.y * front < 0.0) { discard; }
	float gone = mod((a - from) * way, 6.28318) / 6.28318, tip = smoothstep(reach, reach - 0.10, gone);
	if (kind > 1 && tip <= 0.0) { discard; }
	vec2 s1 = strand(p, a, 1.0), s2 = strand(p, a, -1.0), s = s1.x > s2.x ? s1 : s2;
	float in_ = s.x - (1.0 - tip) * 0.9; if (kind > 1 && in_ <= 0.0) { discard; }
	float cover = smoothstep(0.0, 0.22, in_), y = s.y, nz = sqrt(max(1.0 - y * y, 0.0));
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), bk = side_of(suv, 5), T = thrown_on(world, vec3(0.0, -y, nz), 0.0);
	vec3 lit = up * clamp(0.45 + y * 0.6, 0.0, 1.0) + fr * nz * 0.45 + T; float glint = smoothstep(0.42, 0.62, y) * smoothstep(0.92, 0.72, y);
	vec3 c; float al;
	if (kind < 2) { c = o.rgb; al = o.a; cover = 1.0; }
	else if (kind == 3) { float heat = smoothstep(0.0, 0.9, in_) * (0.75 + 0.25 * sin(a * 13.0 - now * 17.0)); c = mix(vec3(0.90, 0.22, 0.03), vec3(1.0, 0.82, 0.34), heat); al = 0.95; }
	else { float rim = smoothstep(0.50, 0.10, in_); c = mix(vec3(0.02, 0.01, 0.045), vec3(0.62, 0.36, 1.0), rim * (0.65 + 0.35 * sin(a * 9.0 - now * 11.0))); al = 0.94; }
	COLOR = vec4(clamp(c, 0.0, 1.0), clamp(al, 0.0, 1.0) * cover * fade * COLOR.a);
}
