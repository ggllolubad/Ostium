shader_type canvas_item;
// Lucan's drawing of a foe on a page of the Codex: the figure's own drawing in his brown ink, washed thin where it is light so that the vellum shows through.
uniform float known = 1.0;     // 0: only its shape, laid in with a grey wash

void fragment() {
	vec4 t = texture(TEXTURE, UV);
	float l = dot(t.rgb, vec3(0.30, 0.56, 0.14));
	float d = 1.0 - smoothstep(0.03, 0.72, l);
	vec3 ink = mix(vec3(0.36, 0.22, 0.12), vec3(0.13, 0.075, 0.045), d);
	float a = mix(0.10, 0.95, pow(d, 0.85));
	vec3 tint = mix(ink, t.rgb * vec3(0.92, 0.80, 0.62), 0.22 * (1.0 - d));
	COLOR = mix(vec4(0.16, 0.11, 0.08, t.a * 0.50), vec4(tint, t.a * a), known);
}
