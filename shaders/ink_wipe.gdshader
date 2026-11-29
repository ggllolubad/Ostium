// Screen change (2026-11-28): the new screen appears as a wash of ink drains away from it, blot first, edges last.
shader_type canvas_item;

uniform float t = 0.0;            // 0 fully inked, 1 clear
uniform vec2 box = vec2(1600.0, 1000.0);
uniform vec2 origin = vec2(0.5, 0.5);
uniform sampler2D noise : filter_linear, repeat_enable;

void fragment() {
	vec2 p = UV * box;
	float n = texture(noise, p / 900.0).g * 0.7 + texture(noise, p / 260.0).g * 0.3;
	float r = length((UV - origin) * vec2(1.6, 1.0));
	float v = r * 0.75 + n * 0.55;
	float edge = t * 1.45 - 0.1;
	float a = smoothstep(edge - 0.05, edge, v);
	float rim = (1.0 - smoothstep(0.0, 0.04, abs(v - edge))) * a;
	vec3 ink = mix(vec3(0.08, 0.05, 0.03), vec3(0.2, 0.12, 0.07), rim);
	COLOR = vec4(ink, a);
}
