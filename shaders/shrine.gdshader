shader_type canvas_item;
// What lies on the stone table in the church, and the pictures of it from near and far (scripts/shrine.gd). The table's top is a plane, so a picture taken from
// one place can be laid as it looks from any other: `h` carries each point of the stage there. `glow`: how much brighter each place is once the candle burns.
uniform mat3 h = mat3(1.0);
uniform float fade = 1.0;
uniform sampler2D glow : filter_linear, repeat_disable;
uniform float lit = 0.0;
uniform vec4 pic = vec4(-400.0, -125.0, 2400.0, 1250.0);   // where the whole picture lies on the stage
uniform float edge = 0.0;                                  // how far in its border is still soft, stage px
varying vec2 at;
varying float own;

void vertex() {
	at = VERTEX;
	own = COLOR.a;
	vec3 q = h * vec3(VERTEX, 1.0);
	VERTEX = q.xy / q.z;
}

void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 u = (at - pic.xy) / pic.zw;
	c.rgb *= mix(vec3(1.0), texture(glow, u).rgb * 2.5, lit);
	float a = own * fade;
	if (edge > 0.0) {
		vec2 d = min(at - pic.xy, pic.xy + pic.zw - at);
		a *= smoothstep(0.0, edge, min(d.x, d.y));
	}
	COLOR = vec4(c.rgb, c.a * a);
}
