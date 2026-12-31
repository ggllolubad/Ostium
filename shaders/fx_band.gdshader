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
void fragment() {
	vec2 p = (UV - 0.5) * room; float a = atan(p.y / ab.y, p.x / ab.x);
	if (p.y * front < 0.0) { discard; }
	float gone = mod((a - from) * way, 6.28318) / 6.28318, tip = smoothstep(reach, reach - 0.10, gone);
	if (tip <= 0.0) { discard; }
	vec2 s1 = strand(p, a, 1.0), s2 = strand(p, a, -1.0), s = s1.x > s2.x ? s1 : s2;
	float in_ = s.x - (1.0 - tip) * 0.9; if (in_ <= 0.0) { discard; }
	float cover = smoothstep(0.0, 0.22, in_), y = s.y, nz = sqrt(max(1.0 - y * y, 0.0));
	vec2 suv = stage_uv(world); vec3 up = side_of(suv, 2), fr = side_of(suv, 4), bk = side_of(suv, 5), T = thrown_on(world, vec3(0.0, -y, nz), 0.0);
	vec3 lit = up * clamp(0.45 + y * 0.6, 0.0, 1.0) + fr * nz * 0.45 + T; float glint = smoothstep(0.42, 0.62, y) * smoothstep(0.92, 0.72, y);
	vec3 c; float al;
	if (kind == 0) { c = mix(vec3(0.20, 0.46, 0.52), vec3(0.52, 0.80, 0.84), clamp(0.5 + y * 0.6, 0.0, 1.0)) * (lit * 0.85 + 0.12) + (up + 0.25) * glint * smoothstep(0.35, 0.75, 0.5 + 0.5 * sin(a * 6.0 + now * 5.0)) * 0.55; al = 0.66 + 0.25 * (1.0 - nz); }
	else if (kind == 1) { c = vec3(0.32, 0.46, 0.06) * (lit * 0.9 + 0.10) + (up + 0.25) * vec3(0.8, 0.95, 0.45) * glint * 0.55; al = 0.86; }
	else if (kind == 3) { float heat = smoothstep(0.0, 0.9, in_) * (0.75 + 0.25 * sin(a * 13.0 - now * 17.0)); c = mix(vec3(0.90, 0.22, 0.03), vec3(1.0, 0.82, 0.34), heat); al = 0.95; }
	else { float rim = smoothstep(0.50, 0.10, in_); c = mix(vec3(0.02, 0.01, 0.045), vec3(0.62, 0.36, 1.0), rim * (0.65 + 0.35 * sin(a * 9.0 - now * 11.0))); al = 0.94; }
	COLOR = vec4(clamp(c, 0.0, 1.0), clamp(al, 0.0, 1.0) * cover * fade * COLOR.a);
}
