shader_type canvas_item;
// The shadow a thing throws on a table (tools/art/items3d/shoot.py): red is the light left while it lies there, green while it is held a little above.
uniform float lift = 0.0;
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	COLOR = vec4(0.03, 0.015, 0.01, (1.0 - mix(t.r, t.g, clamp(lift, 0.0, 1.0))) * COLOR.a);
}
