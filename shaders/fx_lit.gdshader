// What is drawn by the game itself and is a thing in the room (sand, yarn, paper, splinters; scripts/power_fx.gd): its own colour, in the room's light and in whatever flashes near it.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform float keeps = 0.0;         // light of its own (0: none)
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 suv = stage_uv(world);
	vec3 L = side_of(suv, 2) * 0.55 + (side_of(suv, 0) + side_of(suv, 1)) * 0.24 + side_of(suv, 4) * 0.42;
	L = mix(L, vec3(dot(L, vec3(0.30, 0.55, 0.15))), 0.35) * 1.25;      // it keeps something of its own colour in a coloured room
	COLOR = vec4(COLOR.rgb * (max(L, vec3(keeps)) + thrown_on(world, vec3(0.0, 0.0, 1.0), 0.0) * 0.8), COLOR.a);
}
