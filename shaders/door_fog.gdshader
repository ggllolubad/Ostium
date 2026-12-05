shader_type canvas_item;
// A slow haze drifting across the world seen through a church door (scripts/door_vista.gd): two layers of seamless
// noise moving at different speeds, thresholded into soft banks, in the world's own light.
uniform sampler2D noise : repeat_enable, filter_linear;
uniform vec4 tint : source_color = vec4(0.8, 0.78, 0.7, 0.25);
uniform float speed = 0.014;
uniform float seed = 0.0;

void fragment() {
	vec2 uv = UV * vec2(0.6, 1.0);
	float a = texture(noise, uv + vec2(TIME * speed + seed, TIME * speed * 0.25)).r;
	float b = texture(noise, uv * 1.7 + vec2(-TIME * speed * 0.6, seed * 0.5)).r;
	float n = smoothstep(0.5, 0.9, a * 0.65 + b * 0.55);   // banks, not an even veil
	n *= smoothstep(0.0, 0.35, UV.y) * (1.0 - 0.35 * UV.y);   // thinner at the top of the arch and at the floor
	COLOR = vec4(tint.rgb, n * tint.a);
}
