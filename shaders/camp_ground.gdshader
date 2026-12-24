shader_type canvas_item;
render_mode unshaded;
// Whatever lies round the camp fire (the ground, the blanket, things): its picture was drawn with the fire at full; `fire_map` says how much of each place's light is left when the fire is at half.
// `power` is how high the fire burns now, 1 as drawn. `share`: which part of the map this picture covers. tone: this place's own colour of light, laid on what is the same in every world.
uniform sampler2D fire_map : filter_linear, repeat_disable, hint_default_white;
uniform float power = 1.0;
uniform vec3 tone = vec3(1.0);
uniform float night = 0.0;              // the ground of the place: how dark it is away from the fire
uniform vec2 hub = vec2(0.5, 0.42);     // the fire's place in that picture
uniform vec4 share = vec4(0.0, 0.0, 1.0, 1.0);
void fragment() {
	vec4 c = COLOR;
	float q = texture(fire_map, clamp(share.xy + UV * share.zw, vec2(0.002), vec2(0.998))).r;
	float k = max(0.05, 1.0 + (1.0 - q) * (power - 1.0) * 2.0);
	c.rgb *= k * mix(tone, vec3(1.0), clamp(k * 0.35, 0.0, 1.0));
	float far = length((UV - hub) * vec2(1.55, 1.05));
	c.rgb *= mix(vec3(1.0), vec3(0.44, 0.48, 0.58), night * smoothstep(0.20, 0.72, far));
	COLOR = c;
}
