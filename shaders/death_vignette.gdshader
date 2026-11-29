// Near death (2026-11-28): a slow red-ink vignette that breathes at the screen edges while a hero is at Death's Door
// or badly hurt.
shader_type canvas_item;

uniform float strength = 0.0;
uniform sampler2D noise : filter_linear, repeat_enable;

void fragment() {
	vec2 q = (UV - 0.5) * vec2(1.6, 1.0);
	float r = length(q);
	float n = texture(noise, UV * 1.3 + vec2(TIME * 0.01, 0.0)).g;
	float pulse = 0.82 + 0.18 * sin(TIME * 1.9);
	float a = smoothstep(0.55, 1.05, r + (n - 0.5) * 0.25) * strength * pulse;
	COLOR = vec4(0.32, 0.02, 0.02, a * 0.7);
}
