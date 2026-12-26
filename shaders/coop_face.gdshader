// a hero's likeness cut round, on a dark ground, for the iron rings of the company's sign (scripts/coop_wood.gd)
shader_type canvas_item;
uniform vec2 box = vec2(33.0, 33.0);
varying vec2 at;
void vertex() {
	at = VERTEX;
}
void fragment() {
	float r = length((at / box - 0.5) * 2.0);
	vec4 t = texture(TEXTURE, UV);
	vec3 c = mix(vec3(0.085, 0.066, 0.05), t.rgb * 1.1, t.a);
	COLOR = vec4(c * mix(1.0, 0.55, smoothstep(0.6, 1.0, r)), 1.0 - smoothstep(0.95, 1.0, r));
}
