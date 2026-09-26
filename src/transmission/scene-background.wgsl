struct SceneCamera {
  half_width: f32,
  forward: vec3f,
  aspect: f32,
  right: vec3f,
  up: vec3f,
  position: vec3f,
  rotation: f32,
  paper: vec3f,
  brand_color: vec3f,
  dark: f32,
  settled: f32,
};
@group(0) @binding(0) var<uniform> scene_camera: SceneCamera;

struct VertexOut { @builtin(position) position: vec4f, @location(0) uv: vec2f };
@vertex
fn vs_main(@builtin(vertex_index) index: u32) -> VertexOut {
  var corners = array<vec2f, 3>(vec2f(-1.0,-1.0),vec2f(3.0,-1.0),vec2f(-1.0,3.0));
  let p = corners[index];
  return VertexOut(vec4f(p,1.0,1.0),vec2f(p.x*.5+.5,.5-p.y*.5));
}
// Flat, theme-aware studio background.
@fragment
fn fs_main() -> @location(0) vec4f {
  // Keep studio RGB for refraction, but mark empty pixels transparent.
  return vec4f(scene_camera.paper, 0.0);
}
