// Smoke, steam, cold breath, foul vapour (tools/fx/gas_sim.py): R lit from the right, G from above, B from the left, A how thick. It has no light of its own:
// it takes the room's from each side, and what burns or flashes near it.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D tex : filter_linear, repeat_disable;
uniform vec2 grid = vec2(8.0, 4.0);
uniform float frames = 32.0;
uniform bool loops = false;
uniform float frame = 0.0;
uniform float fade = 1.0;
uniform vec4 body : source_color = vec4(0.82, 0.84, 0.86, 1.0);      // its own colour and how much light it keeps back
uniform float thick = 1.0;
uniform vec2 wind = vec2(0.0);
uniform float crisp = 0.0;     // 1: it has an edge and a line, as gas has that is heavy and foul (blurred, it was an airbrush beside ink)
uniform float own = 0.0;       // light of its own (a charged cloud)
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec4 cell(vec2 uv, float f) {
	f = loops ? mod(f, frames) : clamp(f, 0.0, frames - 1.0);
	vec2 px = 0.75 / vec2(textureSize(tex, 0)) * grid;
	uv = clamp(uv, px, 1.0 - px);
	return textureLod(tex, (vec2(mod(f, grid.x), floor(f / grid.x)) + uv) / grid, 0.0);
}
void fragment() {
	vec2 uv = UV - vec2(wind.x * UV.y * UV.y, 0.0);
	if (uv.x < 0.0 || uv.x > 1.0) { discard; }
	float f0 = floor(frame);
	vec4 s = mix(cell(uv, f0), cell(uv, f0 + 1.0), frame - f0);
	float a = 1.0 - pow(1.0 - min(s.a, 0.995), thick * body.a);
	a *= smoothstep(0.0, 0.4, fade * 1.4 - (1.0 - s.a));
	float line_ = 0.0;
	if (crisp > 0.0) {
		float n_ = ffbm(UV * vec2(9.0, 8.0) + vec2(frame * 0.05, -frame * 0.07)), a_ = a + (n_ - 0.5) * 0.34 * smoothstep(0.02, 0.2, a), lim = 0.26;
		float w_ = max(fwidth(a_), 0.004); line_ = smoothstep(lim - w_, lim + w_, a_) * smoothstep(lim + 7.0 * w_, lim + 1.5 * w_, a_) * crisp * smoothstep(0.35, 0.6, fnoise(UV * 11.0 + 4.0));
		a = mix(a, smoothstep(lim - 0.05, lim + 0.10, a_) * (0.50 + 0.50 * smoothstep(0.2, 0.8, s.a)) * body.a, crisp);
	}
	if (a < 0.004) { discard; }
	vec2 suv = stage_uv(world);
	vec3 L = side_of(suv, 0) * s.r * 0.42 + side_of(suv, 1) * s.b * 0.42 + side_of(suv, 2) * s.g * 0.55 + side_of(suv, 4) * 0.30;
	vec3 T = thrown_on(world, normalize(vec3(s.r - s.b, 0.55 - s.g, 0.6)), 0.0);
	vec3 T_ = T / (1.0 + 0.55 * max(T.r, max(T.g, T.b)));      // (near a great light it burnt out to plain white)
	COLOR = vec4(body.rgb * (L * mix(1.0, 0.72 + 0.5 * s.g, crisp) + T_ * (0.4 + 0.6 * s.g) + own) * (1.0 - 0.55 * line_), a * COLOR.a);
}
