// A thing that hangs in a painted room, taken off its wall whole (tools/art/room_hang.py) and turned about its peg (scripts/room_hang.gd). It is part of the painting: it keeps its painted light, takes the
// fight's lights as the room does (shaders/room_fx.gdshader), and what stands nearer hides it.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D move_map : filter_linear, repeat_disable;       // a: how far off the room is there
uniform float stands = 5.0;
varying vec2 world;
varying vec4 vcol;
void vertex() { vcol = COLOR; world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 a = texture(TEXTURE, UV);
	vec2 rp = stage_xf.xy + world * stage_xf.zw;
	if (stage_on) {      // (asked at four points round about: a smooth edge)
		float lim = log2(max(stands - 0.25, 0.05) * 0.5) / 5.3, clear = 0.0;
		for (int i = 0; i < 4; i++) { clear += 0.25 * step(lim, texture(move_map, (rp + vec2(float(i & 1), float(i >> 1)) * 0.9 - 0.45) / vec2(1480.0, 624.0)).a); }
		a.a *= clear;
	}
	vec3 F = thrown_on(world, vec3(0.0, 0.2, 0.98), 0.0) * 0.76;
	COLOR = vcol * vec4(a.rgb * (1.0 + min(F, vec3(0.0)) * 1.2 + max(F, vec3(0.0)) * 1.6) + max(F, vec3(0.0)) * 0.02, a.a);
}
