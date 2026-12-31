shader_type canvas_item;
// A thing that is not there: only its outline, drawn in chalk on the wood (scripts/home_page.gd, what stayed below).
uniform vec4 chalk : source_color = vec4(0.90, 0.86, 0.76, 0.85);
uniform float wide = 4.0;
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE * wide;
	float a = texture(TEXTURE, UV).a, lo = 1.0, hi = 0.0;
	for (int i = 0; i < 12; i++) {
		float t = 6.2832 * float(i) / 12.0;
		float b = texture(TEXTURE, UV + vec2(cos(t), sin(t)) * px).a;
		lo = min(lo, b);
		hi = max(hi, b);
	}
	float edge = smoothstep(0.25, 0.75, hi) * (1.0 - smoothstep(0.25, 0.75, lo));
	vec3 c = texture(TEXTURE, UV).rgb;
	vec2 q = TEXTURE_PIXEL_SIZE * 1.5;
	float inner = smoothstep(0.07, 0.24, length(c - texture(TEXTURE, UV + vec2(q.x, 0.0)).rgb) + length(c - texture(TEXTURE, UV + vec2(0.0, q.y)).rgb)) * a * 0.75;     // a few strokes of what is on it
	float grain = 0.55 + 0.45 * h(FRAGCOORD.xy / 1.6);
	COLOR = vec4(chalk.rgb, chalk.a * max(edge, inner) * grain * step(0.12, h(FRAGCOORD.xy / 2.7 + 7.0) + edge * 0.25));
}
