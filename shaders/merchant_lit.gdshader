// The merchant's table and what lies on it: his lamp makes a warm pool in the middle, the world he sits in colours what lies outside it (scripts/merchant_table.gd).
shader_type canvas_item;
uniform vec3 world = vec3(0.8, 0.95, 1.0);
uniform vec2 pool = vec2(760.0, 500.0);
uniform vec2 reach = vec2(860.0, 560.0);
varying vec2 at;

void vertex() {
	at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}

void fragment() {
	vec2 q = (at - pool) / reach;
	float d = dot(q, q);
	float k = exp(-d * 0.85);
	vec3 warm = vec3(1.20, 1.06, 0.90);
	vec3 cold = mix(vec3(1.0), world, 0.75) * mix(1.0, 0.42, smoothstep(0.7, 2.4, d));
	COLOR.rgb *= mix(cold, warm, k);
}
