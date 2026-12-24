shader_type canvas_item;
render_mode unshaded;
// Someone sitting at the camp fire (2026-12-24, scripts/camp_seat.gd). The figure itself is lit by rig_lit from the fire's place; here comes what only their outline can tell: the bright rim on the side turned to
// the fire, the dark back, the ground's glow under them, and the pen's heavier line round the whole.
uniform vec2 fire = vec2(1.6, 0.86);     // where the fire is, in this picture's UV
uniform float aspect = 1.0;              // width over height
uniform float power = 1.0;
uniform vec3 warm : source_color = vec3(1.0, 0.60, 0.26);
uniform vec3 room = vec3(0.10, 0.12, 0.15);
uniform float contour = 1.5;
uniform float stage_h = 500.0;           // this picture's height, stage px
uniform float back = 0.0;                // 0..1 how far they are out of the light (someone else is looked at)
void fragment() {
	vec4 c = COLOR;
	vec2 px = vec2(1.0 / (stage_h * aspect), 1.0 / stage_h);           // a stage px
	vec2 to = (fire - UV) * vec2(aspect, 1.0);
	float far = length(to);
	vec2 dir = to / max(far, 1e-3);
	float reach = 1.0 / (1.0 + pow(far / 0.62, 2.0));
	float o1 = 1.0 - textureLod(TEXTURE, UV + dir * px * 2.6, 0.0).a, o2 = 1.0 - textureLod(TEXTURE, UV + dir * px * 6.5, 0.0).a;
	float b1 = 1.0 - textureLod(TEXTURE, UV - dir * px * 12.0, 0.0).a, b2 = 1.0 - textureLod(TEXTURE, UV - dir * px * 26.0, 0.0).a;
	float l = dot(c.rgb, vec3(0.3, 0.59, 0.11));
	c.rgb *= 1.0 - 0.34 * (0.6 * b1 + 0.4 * b2);
	c.rgb += warm * (0.34 + 0.9 * l) * (0.70 * o1 + 0.30 * o2) * reach * 1.35 * power;
	c.rgb += room * 0.35 * b1 * (0.25 + l);                             // the room's own light on their backs
	float low = smoothstep(0.70, 1.0, UV.y);
	c.rgb *= mix(vec3(1.0), vec3(0.80, 0.72, 0.66), low * 0.5);
	c.rgb *= mix(vec3(1.0), vec3(0.46, 0.46, 0.52), back);
	float am = 0.0;
	for (int i = 0; i < 12; i++) {
		float a = float(i) * 0.5236;
		am = max(am, texture(TEXTURE, UV + vec2(cos(a), sin(a)) * px * contour).a);
	}
	float a = max(c.a, clamp(am - c.a, 0.0, 1.0) * 0.95);
	COLOR = vec4(mix(vec3(0.055, 0.042, 0.036), clamp(c.rgb, 0.0, 1.0), c.a / max(a, 1e-4)), a);
}
