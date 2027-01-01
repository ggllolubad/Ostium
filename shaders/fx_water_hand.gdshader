// A hand of water: five fingers out of one palm on the floor, round whoever stands there, that close (MoltenFx.grasp, 2026-12-31). One body by distances, lit and seen through as all water is (fx_water.gdshader).
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform float tall = 300.0;      // px a finger is long; the quad is 1.6 of it wide, 1.4 high, its floor at 0.12 from below
uniform float up = 1.0;          // 0 under the floor, 1 out
uniform float shut = 0.0;        // 0 spread, 1 closed
uniform float gone = 0.0;        // it falls back
uniform float age = 0.0;
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float seg(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 v = b - a; float h = clamp(dot(p - a, v) / max(dot(v, v), 1e-5), 0.0, 1.0); return length(p - a - v * h) - mix(ra, rb, h); }
float smin_(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
const float ROOT[5] = float[5](-0.33, -0.19, -0.02, 0.15, 0.31);
const float LONG[5] = float[5](0.60, 0.93, 1.04, 0.95, 0.74);
float field(vec2 p) {
	p.x += 0.010 * sin(p.y * 21.0 - age * 15.0) * smoothstep(0.1, 0.5, p.y) + 0.006 * sin(p.y * 47.0 + age * 22.0);
	float d = seg(p, vec2(-0.30, 0.0), vec2(0.30, 0.0), 0.085 * up, 0.075 * up);
	d = smin_(d, length((p - vec2(0.02, 0.05)) * vec2(0.55, 1.0)) - 0.13 * up, 0.10);
	for (int i = 0; i < 5; i++) {
		float fi = float(i);
		float b = ROOT[i];
		float L = LONG[i] * up * (1.0 - gone);
		float c = clamp(shut * 1.35 - 0.08 * abs(fi - 2.0), 0.0, 1.0);      // not all at once
		vec2 a = vec2(b, 0.02), k = vec2(b * mix(1.55, 1.75, c), L * mix(0.62, 0.66, c)), t = vec2(mix(b * 1.95, b * 0.10 - 0.05 * (fi - 2.0), c), L * mix(1.0, 0.78 - 0.05 * abs(fi - 2.0), c));
		vec2 m1 = mix(mix(a, k, 0.36), mix(k, t, 0.36), 0.36), m2 = mix(mix(a, k, 0.70), mix(k, t, 0.70), 0.70);
		float r = 0.060 * smoothstep(0.0, 0.25, L);
		float f = seg(p, a, m1, r * 1.25, r);
		f = min(f, seg(p, m1, m2, r, r * 0.78));
		f = min(f, seg(p, m2, t, r * 0.78, r * 0.40));
		d = smin_(d, f, 0.055);
	}
	return d + 0.007 * (fnoise(p * 17.0 + vec2(0.0, -age * 7.0)) - 0.5);
}
void fragment() {
	vec2 p = vec2((UV.x - 0.5) * 1.6, (1.0 - UV.y) * 1.4 - 0.12);
	float d = field(p);
	float px = 1.6 * fwidth(UV.x);
	float a = smoothstep(px, -px, d) * smoothstep(-0.115, -0.085, p.y) * (1.0 - smoothstep(0.75, 1.0, gone));
	if (a < 0.01) { discard; }
	vec2 g = vec2(field(p + vec2(0.006, 0.0)) - field(p - vec2(0.006, 0.0)), field(p + vec2(0.0, 0.006)) - field(p - vec2(0.0, 0.006))) / 0.012;
	float deep = clamp(-d / 0.055, 0.0, 1.0);
	vec2 rip = vec2(ffbm(p * vec2(9.0, 5.0) + vec2(0.0, -age * 4.0)), ffbm(p * vec2(9.0, 5.0) + vec2(4.0, -age * 4.0))) - 0.5;
	vec2 n = vec2(g.x, -g.y) * sqrt(max(1.0 - deep * deep, 0.0)) * 0.96 + rip * 0.9 * deep;
	n *= min(1.0, 0.98 / max(length(n), 1e-3));
	float nz = sqrt(max(1.0 - dot(n, n), 0.03)), thick = 0.35 + 0.65 * deep;
	vec2 cpx = SCREEN_PIXEL_SIZE / vec2(max(abs(dFdx(world.x)), 1e-4), max(abs(dFdy(world.y)), 1e-4));
	vec3 back = textureLod(screen_texture, SCREEN_UV - n * cpx * 24.0 * (0.35 + thick), 0.0).rgb;
	vec2 suv = stage_uv(world);
	vec3 top = side_of(suv, 2), rt = side_of(suv, 0), lt = side_of(suv, 1), fr = side_of(suv, 4), bk = side_of(suv, 5);
	vec3 round_ = (top * clamp(0.5 - n.y * 0.7, 0.0, 1.0) + (n.x > 0.0 ? rt : lt) * abs(n.x) + fr * nz * 0.4) * 0.75;
	vec3 T = thrown_on(world, vec3(n, nz), 0.0);
	vec3 c = back * exp(-vec3(0.95, 0.34, 0.22) * thick * 1.5);
	float foam = smoothstep(0.60, 0.72, ffbm(p * vec2(13.0, 8.0) + vec2(1.7, -age * 5.0)) + 0.22 * smoothstep(0.10, -0.06, p.y) + 0.12 * (1.0 - deep));
	c = mix(c, vec3(0.72, 0.86, 0.88) * (round_ + T), clamp(0.16 + 0.10 * thick + foam * 0.55, 0.0, 0.9));
	float F = 0.03 + 0.97 * pow(1.0 - nz, 4.0);
	c += (round_ * 0.8 + bk * 0.35) * F * 0.6;
	vec3 h1 = normalize(normalize(vec3(-0.12, -0.85, 0.45)) + vec3(0.0, 0.0, 1.0));
	c += (top * 0.9 + bk * 0.4) * pow(max(dot(vec3(n, nz), h1), 0.0), 40.0) * 1.1;
	c = mix(vec3(0.06, 0.10, 0.11), c, 0.35 + 0.65 * smoothstep(0.0, 0.011, -d));      // as everything in an inked room it has a line round it
	COLOR = vec4(clamp(c, 0.0, 1.0), a);
}
