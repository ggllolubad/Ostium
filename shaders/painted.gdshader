shader_type canvas_item;
// One label written straight on the ground it lies on (LaidInk.paint): cloth, leather, stone. Light letters are paint: they take the light of the place and break a little where the weave or the
// stone is rough. Dark ones are ink: they darken what is under them. The laws are those of laid_ink.gdshader.
uniform sampler2D ground : hint_screen_texture, repeat_disable, filter_linear_mipmap;

float lum(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }

void fragment() {
	vec4 t = COLOR;
	vec3 g = textureLod(ground, SCREEN_UV, 0.0).rgb;
	vec3 s = textureLod(ground, SCREEN_UV, 3.5).rgb;
	float rough = clamp(lum(g) / max(lum(s), 0.02), 0.55, 1.45);
	float light = smoothstep(0.34, 0.62, lum(t.rgb));
	vec3 ink = g * min(t.rgb * 1.32, vec3(1.0));
	vec3 paint = t.rgb * mix(1.0, rough, 0.55) * clamp(0.80 + 0.7 * lum(s), 0.80, 1.08);
	COLOR = vec4(mix(ink, paint, light), t.a * mix(1.0, clamp(0.72 + 0.34 * rough, 0.0, 1.0), light));
}
