// The air bent by a heavy blow (scripts/blow_fx.gd shock): a wave runs out and what stands behind it swims for a moment.
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform float t = 0.0;
uniform float much = 0.03;
void fragment() {
	vec2 p = UV * 2.0 - 1.0;
	float r = length(p);
	float R = 1.0 - pow(1.0 - t, 2.2);
	float band = exp(-pow((r - R * 0.86) * 9.0, 2.0)) * (1.0 - smoothstep(0.86, 1.0, r));
	float k = band * (1.0 - t);
	vec2 off = (r > 0.001 ? p / r : vec2(0.0)) * k * much;
	off.x *= SCREEN_PIXEL_SIZE.x / SCREEN_PIXEL_SIZE.y;
	vec3 c = textureLod(screen_texture, SCREEN_UV - off, 0.0).rgb;
	COLOR = vec4(c * (1.0 + 0.25 * k), smoothstep(0.0, 0.12, k));
}
