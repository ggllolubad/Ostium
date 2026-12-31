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
	if (a < 0.004) { discard; }
	vec2 suv = stage_uv(world);
	vec3 L = side_of(suv, 0) * s.r * 0.42 + side_of(suv, 1) * s.b * 0.42 + side_of(suv, 2) * s.g * 0.55 + side_of(suv, 4) * 0.30;
	vec3 T = thrown_on(world, normalize(vec3(s.r - s.b, 0.55 - s.g, 0.6)), 0.0);
	COLOR = vec4(body.rgb * (L + T * (0.4 + 0.6 * s.g) + own), a * COLOR.a);
}
