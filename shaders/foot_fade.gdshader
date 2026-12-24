// A figure that stands at the foot of a picture and goes over into the dark there, never to a cut edge.
shader_type canvas_item;
uniform float from = 0.70;
uniform float to = 0.97;
void fragment() {
	COLOR.a *= 1.0 - smoothstep(from, to, UV.y);
}
