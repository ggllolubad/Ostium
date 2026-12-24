// The merchant's table and what lies on it: his lamp makes a warm pool in the middle, the world he sits in colours what lies outside it (scripts/merchant_table.gd).
shader_type canvas_item;
#include "res://shaders/merchant_energy.gdshaderinc"
uniform vec3 world = vec3(0.8, 0.95, 1.0);
uniform vec2 pool = vec2(760.0, 500.0);
uniform vec2 reach = vec2(860.0, 560.0);
uniform vec2 spill_at = vec2(800.0, 40.0);      // where the light of his door falls out of him
uniform vec2 spill_reach = vec2(430.0, 330.0);
uniform float spill = 0.0;
varying vec2 at;

void vertex() {
	at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}

void fragment() {
	vec2 q = (at - pool) / reach;
	float d = dot(q, q);
	float k = exp(-d * 0.85);
	vec3 warm = vec3(1.10, 1.02, 0.92);
	vec3 cold = mix(vec3(1.0), world, 0.75) * mix(1.0, 0.42, smoothstep(0.7, 2.4, d));
	vec3 raw = COLOR.rgb;
	COLOR.rgb *= mix(cold, warm, k);
	if (spill > 0.0) { vec2 u = (at - spill_at) / spill_reach; COLOR.rgb += raw * hi * (spill * power_now() * 1.15 * exp(-dot(u, u) * 1.9)); }
	float m = max(COLOR.r, max(COLOR.g, COLOR.b));      // what is white stays short of white: bone, shell and paper keep their drawing under the lamp
	if (m > 0.60) COLOR.rgb *= (0.60 + 0.27 * (1.0 - exp(-(m - 0.60) / 0.27))) / m;
}
