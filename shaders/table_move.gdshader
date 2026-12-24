shader_type canvas_item;
// The camera on its way to a table (scripts/table_move.gd): two pictures of the move and, for each, where every place of it goes on the way to the
// other. Both are carried along to this very moment and laid over each other, so the move has as many pictures as the screen shows.
uniform sampler2D a : filter_linear, repeat_disable;      // the picture before
uniform sampler2D b : filter_linear, repeat_disable;      // the picture after
uniform sampler2D fa : filter_linear, repeat_disable;     // left half: where a goes to; right half: where it came from
uniform sampler2D fb : filter_linear, repeat_disable;
uniform float ra = 1.0;      // stage px that full red or green stands for
uniform float rb = 1.0;
uniform float s = 0.0;       // 0 at a, 1 at b
uniform vec2 box = vec2(1920.0, 1200.0);
uniform vec4 a_rect = vec4(0.0, 0.0, 1920.0, 1200.0);     // where picture a lies in the box (a look at the live room may be wider)

vec2 flow(sampler2D f, vec2 p, float half_, float r) {
	vec2 q = clamp(p / box, vec2(0.002), vec2(0.998));
	return (texture(f, vec2(clamp(q.x * 0.5, 0.004, 0.496) + half_, q.y)).rg * 2.0 - 1.0) * r;
}

uniform float crisp_a = 0.0;  // the drawn pictures are three quarters of the size: a little edge given back. The live room needs none
const float CRISP = 0.6;
vec3 look(sampler2D t, vec2 u, float k) {
	vec3 c = texture(t, u).rgb;
	vec2 e = 1.0 / vec2(textureSize(t, 0));
	vec3 n = texture(t, u + vec2(e.x, 0.0)).rgb + texture(t, u - vec2(e.x, 0.0)).rgb + texture(t, u + vec2(0.0, e.y)).rgb + texture(t, u - vec2(0.0, e.y)).rgb;
	return clamp(c + (c - n * 0.25) * k, 0.0, 1.0);
}

void fragment() {
	vec2 px = UV * box;
	vec2 pa = px, pb = px;
	for (int i = 0; i < 4; i++) {
		pa = px - flow(fa, pa, 0.0, ra) * s;
		pb = px - flow(fb, pb, 0.5, rb) * (1.0 - s);
	}
	vec2 ua = (pa - a_rect.xy) / a_rect.zw, ub = pb / box;
	vec3 ca = look(a, ua, crisp_a), cb = look(b, ub, CRISP);
	float ina = step(0.0, ua.x) * step(ua.x, 1.0) * step(0.0, ua.y) * step(ua.y, 1.0);
	float inb = step(0.0, ub.x) * step(ub.x, 1.0) * step(0.0, ub.y) * step(ub.y, 1.0);
	float k = smoothstep(0.0, 1.0, s);
	k = ina < 0.5 ? 1.0 : (inb < 0.5 ? 0.0 : k);
	COLOR = vec4(mix(ca, cb, k), COLOR.a);
}
