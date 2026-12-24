shader_type canvas_item;
// A ruler drawn in colour, set down on the map as an engraving in the world's own ink.
uniform vec3 ink : source_color = vec3(0.17, 0.11, 0.07);
uniform vec3 wash : source_color = vec3(0.72, 0.6, 0.45);
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float g = dot(c.rgb, vec3(0.3, 0.59, 0.11));
	COLOR = vec4(mix(ink, wash, smoothstep(0.05, 0.75, g)), c.a);
}
