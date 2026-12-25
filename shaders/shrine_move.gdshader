shader_type canvas_item;
// shaders/table_move.gdshader for the way from the church's doors to the stone table: the same, but the drawn pictures leave the doorways open (their alpha),
// so that the living views stand behind them on the way too, and the dusk that lies over the church (run_ui.gd) goes as the eye comes near.
uniform sampler2D a : filter_linear, repeat_disable;
uniform sampler2D b : filter_linear, repeat_disable;
uniform sampler2D fa : filter_linear, repeat_disable;
uniform sampler2D fb : filter_linear, repeat_disable;
uniform float ra = 1.0;
uniform float rb = 1.0;
uniform float s = 0.0;
uniform vec2 box = vec2(1920.0, 1200.0);
uniform vec4 a_rect = vec4(0.0, 0.0, 1920.0, 1200.0);
uniform float crisp_a = 0.0;
uniform float dusk_a = 1.0;
uniform float dusk_b = 1.0;
const float CRISP = 0.6;

vec2 flow(sampler2D f, vec2 p, float half_, float r) {
	vec2 q = clamp(p / box, vec2(0.002), vec2(0.998));
	return (texture(f, vec2(clamp(q.x * 0.5, 0.004, 0.496) + half_, q.y)).rg * 2.0 - 1.0) * r;
}

vec4 look(sampler2D t, vec2 u, float k) {
	vec4 c = texture(t, u);
	vec2 e = 1.0 / vec2(textureSize(t, 0));
	vec3 n = texture(t, u + vec2(e.x, 0.0)).rgb + texture(t, u - vec2(e.x, 0.0)).rgb + texture(t, u + vec2(0.0, e.y)).rgb + texture(t, u - vec2(0.0, e.y)).rgb;
	return vec4(clamp(c.rgb + (c.rgb - n * 0.25) * k, 0.0, 1.0), c.a);
}

void fragment() {
	vec2 px = UV * box;
	vec2 pa = px, pb = px;
	for (int i = 0; i < 4; i++) {
		pa = px - flow(fa, pa, 0.0, ra) * s;
		pb = px - flow(fb, pb, 0.5, rb) * (1.0 - s);
	}
	vec2 ua = (pa - a_rect.xy) / a_rect.zw, ub = pb / box;
	vec4 ca = look(a, ua, crisp_a), cb = look(b, ub, CRISP);
	ca.rgb *= dusk_a;
	cb.rgb *= dusk_b;
	float ina = step(0.0, ua.x) * step(ua.x, 1.0) * step(0.0, ua.y) * step(ua.y, 1.0);
	float inb = step(0.0, ub.x) * step(ub.x, 1.0) * step(0.0, ub.y) * step(ub.y, 1.0);
	float k = smoothstep(0.0, 1.0, s);
	k = ina < 0.5 ? 1.0 : (inb < 0.5 ? 0.0 : k);
	COLOR = vec4(mix(ca.rgb, cb.rgb, k), mix(ca.a, cb.a, k) * COLOR.a);
}
