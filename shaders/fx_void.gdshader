// The void: a place where light goes in. Nothing behind it is bent (Cole: no drawing is bent or stretched; until 2027 it was a lens). It is a body of black that turns and draws itself
// inward, with arms that are pulled in and torn, one thin violet edge as the painter gives the heretics' fire, and a dusk about it where it has eaten the light.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform float clock = 0.0;
uniform float size = 15.0;         // radius of the dark, in own px
uniform float fade = 1.0;
uniform vec2 box = vec2(200.0, 200.0);
uniform vec2 root = vec2(100.0, 100.0);
uniform float dust = 1.0;
uniform float seed = 0.0;
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
// Streaks that wind in, finer and faster the nearer: what it pulls out of the air about it. 0 to 1.
float drawn(float a, float q, float k, float sh) {
	float w = a + 2.3 * log(q + 0.16) + clock * (1.7 + k), l = log(q + 0.3);
	float s1 = fnoise(vec2(cos(w), sin(w)) * 2.3 + vec2(l * 0.9 + clock * 1.3, seed + sh)), s2 = fnoise(vec2(cos(w * 2.0 + 1.0), sin(w * 2.0 + 1.0)) * 3.6 + vec2(l * 1.6 + clock * 2.1, seed * 1.7 + sh));
	float s3 = fnoise(vec2(cos(w * 3.0), sin(w * 3.0)) * 6.5 + vec2(l * 3.0 + clock * 3.0, seed * 2.3 + sh));
	return s1 * 0.50 + s2 * 0.32 + s3 * 0.18;
}
void fragment() {
	vec2 p = UV * box - root;
	float far = min(box.x, box.y) * 0.5, r = length(p), R = size;
	float reach = smoothstep(far, far * 0.55, r);
	if (reach <= 0.0) { discard; }
	float px = max(length(vec2(dFdx(UV.x) * box.x, dFdy(UV.x) * box.x)), 1e-3);      // one point of the screen, in ours
	float a = atan(p.y, p.x), q = r / R, t = drawn(a, q, 0.0, 0.0), t2 = drawn(a + 0.7, q, 0.9, 9.0);
	float lip = 0.96 + 0.30 * (fnoise(vec2(cos(a + clock * 1.9), sin(a + clock * 1.9)) * 1.9 + seed) - 0.5) + 0.07 * (t - 0.5);      // the mouth is not round
	float in_ = smoothstep(px / R, -px / R, q - lip);
	// the pull about it: torn veils of dark, thick at the mouth and threads farther out; no outline, for it is air
	float need = mix(0.30, 0.74, smoothstep(0.9, 3.3, q)), veil = smoothstep(need, need + 0.20, t) * smoothstep(3.9, 1.3, q), veil2 = smoothstep(need + 0.04, need + 0.30, t2) * smoothstep(5.0, 1.6, q) * 0.6;
	float dusk = 0.60 * exp(-max(q - 1.0, 0.0) * 1.05);      // it has eaten the light here
	vec3 o = vec3(0.016, 0.010, 0.028) + vec3(0.060, 0.034, 0.115) * smoothstep(need + 0.10, need + 0.32, t) * (1.0 - in_);
	float al = max(max(veil * 0.93, veil2), dusk);
	// light caught on its way in: fine threads of violet, brightest just before the mouth, on the side that turns toward us
	float side = 0.5 + 0.5 * sin(a * 1.0 - clock * 2.2 + seed), thread = pow(1.0 - abs(t2 * 2.0 - 1.0), 9.0) * smoothstep(2.9, 1.05, q) * smoothstep(0.80, 1.05, q);
	vec3 vi = mix(vec3(0.30, 0.15, 0.62), vec3(0.74, 0.58, 1.0), side);
	o += vi * thread * (0.15 + 0.85 * side) * 0.75;
	// the throat: walls that go down and round, lit at the lip and black long before the middle
	float d = clamp(q / lip, 0.0, 1.0), w = a + 3.4 * log(d + 0.10) + clock * 3.6;
	float wall = fnoise(vec2(cos(w), sin(w)) * 2.6 + vec2(d * 2.2 + clock * 2.4, 3.0)) * 0.6 + fnoise(vec2(cos(w * 2.0), sin(w * 2.0)) * 4.4 + vec2(d * 4.0 + clock * 3.3, 8.0)) * 0.4;
	float deep = pow(smoothstep(0.34, 1.0, d), 1.7);
	vec3 thr = vec3(0.004, 0.002, 0.009) + (vec3(0.15, 0.085, 0.29) * smoothstep(0.38, 0.74, wall) + vec3(0.030, 0.018, 0.055)) * deep;
	float rim = smoothstep(0.10, 0.0, abs(d - 0.975)) * in_;      // the lip: bright on one side only, lost on the other
	thr += vi * rim * smoothstep(0.35, 0.95, side + 0.5 * (wall - 0.5)) * 0.95;
	o = mix(o, thr, in_); al = max(al, in_);
	COLOR = vec4(o, al * reach * fade * COLOR.a);
}
