// The shadow of a card that lies in a scene: hard and dark where the card touches, wide and pale where it stands off. UV: metres from the card's middle; COLOR.r its height there.
shader_type canvas_item;
uniform vec2 half_size = vec2(0.165, 0.223);
uniform float rim = 0.075;
uniform float up = 0.0;
uniform float held = 0.35;       // how much of its shadow a card loses on its way up
uniform float burn = 0.0;        // the card burns from its middle outward: its shadow goes with it
varying float high;

void vertex() {
	high = COLOR.r / 12.0;
}

void fragment() {
	vec2 q = abs(UV) - half_size;
	float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
	float w = 0.0022 + high * 0.62;
	float a = 1.0 - smoothstep(-w * 0.55, w, d);
	float k = 0.92 / (1.0 + high * 9.0);
	// what little light gets under the rim: a soft dark all round
	float amb = 0.50 * (1.0 - smoothstep(0.0, 0.016 + high * 0.8, d));
	COLOR = vec4(0.018, 0.014, 0.016, clamp(max(a * k, amb), 0.0, 1.0) * (1.0 - smoothstep(rim * 0.8, rim, d)) * (1.0 - held * up) * (burn > 0.0 ? smoothstep(-0.02, 0.10, length(UV) / (2.0 * length(half_size)) - burn * 1.12 + 0.06) : 1.0));
}
