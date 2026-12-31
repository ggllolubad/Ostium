// A figure that stands at the foot of a picture and goes over into the dark there, never to a cut edge; `side`: where it begins to go at its right, and as far in from its left (1: not at all).
shader_type canvas_item;
uniform float from = 0.70;
uniform float to = 0.97;
uniform float side = 1.0;
void fragment() {
	COLOR.a *= 1.0 - smoothstep(from, to, UV.y);
	if (side < 1.0) { COLOR.a *= (1.0 - smoothstep(side, 0.99, UV.x)) * smoothstep(0.01, 1.0 - side, UV.x); }
}
