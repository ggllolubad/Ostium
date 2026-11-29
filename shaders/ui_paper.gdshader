// Parchment panels everywhere (2026-11-28): multiplies a fine grain, slow mottling and the odd fox spot into the panel's
// own drawing, by screen position so no size is needed and neighbouring panels never repeat the same pattern.
shader_type canvas_item;

uniform sampler2D noise : filter_linear, repeat_enable;
uniform float grit = 1.0;
varying vec2 world;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}

void fragment() {
	vec3 n = texture(noise, world / 700.0).rgb;
	vec3 n2 = texture(noise, world / 1900.0 + vec2(0.37, 0.61)).rgb;
	float dark = grit * (0.045 * n.r + 0.05 * smoothstep(0.35, 0.95, 1.0 - n2.g) + 0.045 * n.b);
	COLOR.rgb *= mix(vec3(1.0), vec3(0.36, 0.24, 0.12), clamp(dark, 0.0, 1.0));
}
