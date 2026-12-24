shader_type canvas_item;
// Where a thing lay, gone over in chalk: the rim of its picture, broken where the cloth is rough.
uniform float wide = 3.0;       // px of the picture
uniform vec4 chalk : source_color = vec4(0.86, 0.84, 0.76, 0.75);
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	float a = texture(TEXTURE, UV).a, lo = a;
	for (int i = 0; i < 8; i++) {
		float t = float(i) * 0.7853982;
		lo = min(lo, texture(TEXTURE, UV + vec2(cos(t), sin(t)) * wide * TEXTURE_PIXEL_SIZE).a);
	}
	vec2 q = UV / TEXTURE_PIXEL_SIZE;
	float g = 0.45 + 0.55 * smoothstep(0.25, 0.6, 0.5 * h(q * 0.45) + 0.5 * h(q * 0.17));
	COLOR = vec4(chalk.rgb, smoothstep(0.2, 0.7, a - lo) * chalk.a * g * COLOR.a);
}
