shader_type canvas_item;
// The merchant: him in the light of the room, what the light of his door does to him, and that light itself, put together here in the colour of the world (tools/art/merchant/man.py draws the parts).
#include "res://shaders/merchant_energy.gdshaderinc"
uniform sampler2D light_tex : filter_linear_mipmap, repeat_disable;
uniform sampler2D glow_tex : filter_linear_mipmap, repeat_disable;   // R the gap of the door, G behind his ribs, B in his hood
uniform vec3 tint = vec3(1.0);         // the room's own light on him
uniform vec2 px = vec2(1000.0);        // how large he is drawn, stage px
uniform vec4 r_gap = vec4(0.0, 0.0, 1.0, 1.0);    // where each opening lies: middle, half size (0..1 of the picture)
uniform vec4 r_ribs = vec4(0.5, 0.5, 0.5, 0.5);
uniform vec4 r_hood = vec4(0.5, 0.5, 0.5, 0.5);
uniform float breath = 0.0;            // -1..1
uniform sampler2D front_tex : filter_linear_mipmap, repeat_disable;  // R what lies before the table
uniform float front = 0.0;
uniform float glowing = 1.0;           // 0: he is a dress of the frame, or a hand: nothing in it shines of itself

vec3 far_door(vec2 q) {                // the same door again, a long way back in the hood, a third open
	q -= vec2(0.10, -0.06); vec2 w = vec2(0.27, 0.42); float x = q.x + 0.06 * q.y, gx = -w.x + 0.17 + 0.012 * sin(q.y * 11.0), a = 0.012;
	float gap = max(max(-w.x - x, x - gx), abs(q.y) - w.y), leaf = max(max(gx + 0.02 - x, x - w.x), abs(q.y) - w.y);
	vec3 e = energy(vec2(q.x * 0.5, q.y * 0.9) + 5.0, vec2((x + w.x) * 5.0 - 0.5, q.y / w.y)); float g = smoothstep(a, -a, gap);
	float pl = abs(fract((x - gx) / 0.12) - 0.5);
	vec3 c = e * g * 1.15; c += hi * smoothstep(a, -a, leaf) * (0.045 + 0.16 * exp(-(x - gx) * 14.0)) * (pl > 0.44 ? 0.3 : 1.0);
	c += hi * (1.0 - g) * 0.15 * exp(-max(gap, 0.0) * 9.0); float fl = q.y - w.y;
	if (fl > 0.0) c += hi * 0.34 * exp(-fl * 6.0) * smoothstep(0.16 + fl * 0.5, 0.0, abs(x + w.x * 0.6 + fl * 0.5));
	return c;
}

void fragment() {
	vec2 uv = UV; uv.y += breath * 0.0022 * smoothstep(1.0, 0.25, UV.y); uv.x += breath * 0.0010 * (UV.x - 0.5) * 2.0 * smoothstep(0.95, 0.45, UV.y);
	vec4 b = texture(TEXTURE, uv); vec3 l = texture(light_tex, uv).rgb, g = texture(glow_tex, uv).rgb * glowing;
	float pw = power_now(); vec3 col = b.rgb * tint;
	col = 1.0 - (1.0 - clamp(col, 0.0, 1.0)) * (1.0 - clamp(l * mix(hi, vec3(dot(hi, vec3(0.34))), 0.10) * 1.45 * pw, 0.0, 1.0));
	vec2 p = uv * px / 100.0;
	if (g.r > 0.004) col = mix(col, energy(p, (uv - r_gap.xy) / r_gap.zw) * pw * 0.95, g.r);
	if (g.g > 0.004) { vec2 q = (uv - r_ribs.xy) / r_ribs.zw; col = mix(col, energy(p, q) * pw * mix(1.05, 0.22, smoothstep(0.15, 1.15, length(q * vec2(0.85, 0.8)))), g.g); }
	if (g.b > 0.004) col = mix(col, far_door((uv - r_hood.xy) / r_hood.zw) * pw, g.b);
	float al = b.a; if (front > 0.5) al *= texture(front_tex, uv).r;
	COLOR = vec4(col, al * clamp(COLOR.a / max(texture(TEXTURE, UV).a, 0.004), 0.0, 1.0));   // (what is left is his node's own fading)
}
