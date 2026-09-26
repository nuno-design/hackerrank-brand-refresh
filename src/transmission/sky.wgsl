import { STUDIO_AXES, STUDIO_EXTENTS, STUDIO_POWER } from "./studio-lights.wgsl";
import { direction_from_equirect } from "./env-common.wgsl";

struct Sky {
  sun_direction: vec3f,
  sun_angular_size: f32,
  sun_color: vec3f,
  sun_intensity: f32,
  zenith_color: vec3f,
  cloud_coverage: f32,
  horizon_color: vec3f,
  cloud_scale: f32,
  ground_color: vec3f,
  ground_scale: f32,
};
@group(0) @binding(0) var<uniform> sky: Sky;

// Large photographic light sources produce continuous, polished reflections.
fn softbox(direction: vec3f, axis: vec3f, extent: vec2f) -> f32 {
  let n = normalize(axis);
  let right = normalize(cross(n, vec3f(0.0, 1.0, 0.0)));
  let up = cross(right, n);
  let facing = dot(direction, n);
  let p = abs(vec2f(dot(direction, right), dot(direction, up))) / max(facing, 0.001);
  let edge = vec2f(1.0) - smoothstep(extent * 0.82, extent, p);
  return edge.x * edge.y * smoothstep(0.0, 0.1, facing);
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let d = direction_from_equirect(uv);
  var color = mix(vec3f(0.82), vec3f(1.0), smoothstep(-0.3, 0.85, d.y));
  for (var i = 0; i < 3; i++) {
    color += vec3f(STUDIO_POWER[i]) * softbox(d, STUDIO_AXES[i], STUDIO_EXTENTS[i]);
  }
  // A dark flag gives the bevel a crisp silhouette without a metal frame.
  color *= 1.0 - 0.55 * softbox(d, vec3f(-1.0, 0.05, -0.6), vec2f(0.22, 0.9));
  return vec4f(color * sky.sun_color, 1.0);
}
