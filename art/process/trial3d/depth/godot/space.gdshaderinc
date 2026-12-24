// Where a point of the rig stands in space, and the figure turned about its own upright axis. Units: the rig's grid (a man is about 700 high).
uniform vec3 rig_x = vec3(1.0, 0.0, 0.0);      // canvas px -> rig grid: x = dot(rig_x, (px, 1))
uniform vec3 rig_y = vec3(0.0, 1.0, 0.0);
uniform vec4 rig_back = vec4(1.0, 0.0, 0.0, 1.0);   // rig grid -> canvas px, the linear part (two columns)
uniform float rig_turn = 0.0;                      // radians; + his right side comes round to us
uniform float axis_x = 392.0;
uniform vec4 view_rect = vec4(0.0, 0.0, 1.0, 1.0);   // the part of the grid the depth picture holds
const float Z0 = 320.0;                        // depth is kept as (z + Z0) / (2 Z0) in 16 bits

vec3 turned(vec3 p) {
	float c = cos(rig_turn), s = sin(rig_turn), x = p.x - axis_x;
	return vec3(axis_x + x * c + p.z * s, p.y, p.z * c - x * s);
}
vec2 to_rig(vec2 w) { return vec2(dot(rig_x, vec3(w, 1.0)), dot(rig_y, vec3(w, 1.0))); }
vec2 to_canvas(vec2 d) { return rig_back.xy * d.x + rig_back.zw * d.y; }
