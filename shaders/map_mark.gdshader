shader_type canvas_item;
// A mark of the map (assets/art/map/marks: R how light, G how red, B solid black, A cover) in the world's own inks.
uniform vec3 ink : source_color = vec3(0.17, 0.11, 0.07);
uniform vec3 fill : source_color = vec3(0.9, 0.85, 0.7);
uniform vec3 red : source_color = vec3(0.6, 0.1, 0.1);
uniform vec3 wash : source_color = vec3(0.6, 0.6, 0.5);
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	vec3 c = mix(ink, fill, t.r);
	c = mix(c, wash, t.b);
	c = mix(c, red * (0.55 + 0.45 * t.r), smoothstep(0.25, 0.75, t.g));
	COLOR = vec4(c, t.a) * vec4(1.0, 1.0, 1.0, COLOR.a);
}
