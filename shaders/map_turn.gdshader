shader_type canvas_item;
// A stiff map lying on its face, lifted by its near edge and turned over where it lies, seen from above. Drawn on a rect as large as the table; all in stage px.
uniform sampler2D back : filter_linear_mipmap;
uniform vec4 table = vec4(-400.0, -120.0, 2400.0, 1240.0);   // the rect this is drawn on
uniform vec4 sheet = vec4(0.0, 90.0, 1600.0, 830.0);         // where the map's picture lies when it is down
uniform vec4 under = vec4(-8.0, 84.0, 1616.0, 868.0);        // and its underside's picture
uniform float hinge = 508.0;     // the line it turns about
uniform float reach_ = 400.0;    // from there to its edge
uniform float turn = 3.14159;    // the angle still to go: pi face down, 0 flat
uniform float eye = 2600.0;
const vec2 C = vec2(800.0, 500.0);
// one for each picture: a function may not take TEXTURE and a uniform in turn
vec4 cut(sampler2D t, vec4 r, vec2 p) {
	vec2 u = (p - r.xy) / r.zw;
	return (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) ? vec4(0.0) : textureLod(t, u, 0.0);
}
vec4 cut_back(vec2 p) {
	vec2 u = (p - under.xy) / under.zw;
	return (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) ? vec4(0.0) : textureLod(back, u, 0.0);
}
void fragment() {
	vec2 s = table.xy + UV * table.zw;
	vec2 d = s - C;
	float c = cos(turn);
	float n = sin(turn);
	vec4 o = vec4(0.0);
	// its shadow, straight under it and a little to the right
	vec2 g = s - vec2(26.0, 20.0) * n;
	float up = reach_ * n;          // the edge that stays down carries it: its middle rises
	float vs = (hinge - g.y) / (abs(c) < 0.02 ? 0.02 : c);
	if (abs(vs) < reach_ + 30.0 && n > 0.01) {
		float sh = cut(TEXTURE, sheet, vec2(g.x, hinge - vs)).a;
		o = vec4(0.0, 0.0, 0.0, sh * 0.55 * smoothstep(0.0, 0.2, n));
	}
	float k = c - d.y * n / eye;
	if (abs(k) > 0.0001) {
		float v = (hinge - s.y + d.y * up / eye) / k;
		float x = C.x + d.x * (eye - v * n - up) / eye;
		if (abs(v) < reach_ + 60.0) {
			bool face = k > 0.0;
			vec2 p = vec2(x, hinge - v);
			vec4 t = face ? cut(TEXTURE, sheet, p) : cut_back(p);
			float lit = face ? mix(0.42, 1.0, clamp(c, 0.0, 1.0)) + 0.55 * exp(-pow((turn - 0.55) / 0.16, 2.0)) * smoothstep(0.5, 1.0, t.g) : 0.55 + 0.35 * clamp(-c, 0.0, 1.0);
			o = mix(o, vec4(t.rgb * lit, 1.0), t.a);
		}
	}
	COLOR = o;
}
