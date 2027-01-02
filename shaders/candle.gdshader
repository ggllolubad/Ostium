// A candle's flame in a painted room (2027-01-01). Simulated fire is a few points high there: its root lay beside the wick, and its tip was a red crumb on a pale wall. So it is drawn: a drop of
// light rooted exactly on the wick, straw at the heart, orange at the edge, never dark; it leans and stretches in the draught, each by itself, and has a small glow about it.
// The quad: x -1..1, y 1 at the wick up to 0. Played by FireBed-like CandleFlame in scripts/room_alive.gd.
shader_type canvas_item;
render_mode unshaded, blend_premul_alpha;
#include "res://shaders/fx_light.gdshaderinc"
uniform float now = 0.0;
uniform float seed = 0.0;
uniform sampler2D move_map : filter_linear, repeat_disable;
uniform float stands = 0.0;      // metres off: what is nearer hides it
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	float clear = 1.0;
	if (stands > 0.0) { vec2 rp = stage_xf.xy + world * stage_xf.zw; clear = smoothstep(0.0, 1.0, step(log2((stands - 0.25) * 0.5) / 5.3, texture(move_map, rp / vec2(1480.0, 624.0)).a)); }
	float t = now + seed * 17.0, gust = fnoise(vec2(t * 0.7, seed)), quick = fnoise(vec2(t * 5.5, seed + 3.0)) - 0.5, high = 0.60 + 0.14 * gust + 0.16 * quick;      // (of the quad)
	float y = (0.86 - UV.y) / high, lean = (0.55 * (fnoise(vec2(t * 1.3, seed + 7.0)) - 0.5) + 0.30 * (fnoise(vec2(t * 4.1, seed + 9.0)) - 0.5)) * clamp(y, 0.0, 1.0) * clamp(y, 0.0, 1.0), x = (UV.x - 0.5) * 2.0 - lean;
	float w = 0.40 * smoothstep(-0.14, 0.24, y) * pow(clamp(1.0 - y, 0.0, 1.0), 0.95) * 1.30, px = max(fwidth(UV.x) * 2.0, 0.02) * (1.0 + 2.2 * smoothstep(0.45, 1.0, y)), d = (w - abs(x)) / px;      // (narrow at the wick, widest a quarter up, and it runs out soft)
	float body = smoothstep(-0.7, 0.9, d) * step(-0.10, y) * step(y, 1.0), heart = smoothstep(0.15, 0.75, (w * 0.95 - abs(x)) / max(w, 0.02)) * smoothstep(1.05, 0.45, y);
	vec3 c = mix(vec3(1.0, 0.62, 0.20), vec3(1.0, 0.95, 0.72), heart);
	c = mix(c, vec3(0.30, 0.34, 0.62), 0.55 * smoothstep(0.16, -0.02, y)); c = mix(c, vec3(0.10, 0.06, 0.04), smoothstep(0.055, 0.02, abs(x)) * smoothstep(0.20, 0.10, y));      // blue at the foot, and the wick in it
	float r = length(vec2((UV.x - 0.5) * 2.0, (UV.y - 0.55) * 2.0)), glow = pow(clamp(1.0 - r, 0.0, 1.0), 2.0) * (0.34 + 0.10 * quick);
	COLOR = (vec4(c * body, body) + vec4(vec3(1.0, 0.66, 0.28) * glow * (1.0 - body), 0.0)) * COLOR.a * clear;
}
