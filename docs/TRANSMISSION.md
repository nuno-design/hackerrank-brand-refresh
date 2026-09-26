# Chakra glass: vgpu Transmission integration

## Verified upstream source

The exact requested command was run in this workspace:

```sh
npx vgpu examples pull transmission --out ./transmission
```

The CLI reported **12 files, 42,850 bytes**, verified at revision
`69160a127bc8c2b54c5963763469d55909a349857129d91b3bc76c10839222a9`.
Aggregate SHA-256: `c5331b81785466b90447c39c4c46ab6b2e6b03de3e7e34fa9e038c8203fd4716`.
The downloaded files in `transmission/` are unchanged. The integration lives separately in `src/transmission/`.
Upstream: https://github.com/vercel-labs/vgpu (MIT); material reference: https://vgpu.sh/examples.

## Integration

- Installed `vgpu@0.4.0`, `lil-gui` (required by the original example), and the matching `@vgpu/wgsl@0.4.0` Vite loader. The existing pnpm lockfile is updated. No native Node WebGPU build scripts were enabled: the site uses browser WebGPU.
- Kept the example's HDR environment bake, Gaussian mip pyramids, Snell entry/exit refraction, dispersion, Fresnel reflection, and final color conversion.
- Replaced the single cube with 18 shared beveled panel meshes. Exit-ray bounds now match each thin rectangular panel; transforms remain rigid. Added the green vertical absorption gradient and retained the white hero background.
- Sorted panels back-to-front and copied resolved layers before each panel. Each panel can refract the panes behind it, rather than only the empty background. Only blur levels reachable by the original roughness formula are generated/copied per layer.
- Added 4x MSAA. vgpu does not support preserving a multisampled target between passes; `copy.wgsl` restores the previous resolved layer into a fresh pass before drawing the next panel.
- Retained full device resolution up to 2x DPR. Waits asynchronously for GPU submissions to complete before scheduling another frame. Stops animation while offscreen, hidden, paused, or in reduced-motion mode.
- Removed the example's developer GUI and orbit capture from the live hero; preserved these in the untouched upstream example. The hero keeps its existing pause control, rotation speed, and split framing.
- React teardown cancels animation, disconnects observers, unsubscribes resize/visibility/motion handlers, and disposes the vgpu owner (including its GPU resources and surface). Initialization checks disposal after async work. The example's target-replacement and failure-cleanup routines are retained.
- Browsers without WebGPU, or with initialization/rendering failures, lazy-load the prior WebGL glass component from `src/GlassWallWebGL.jsx`.

## Validation

```sh
pnpm build
node scripts/check-transmission.mjs
```

The mock WebGPU check exercises 18-panel render passes, shader/uniform bindings, 4x MSAA, zero/default/full roughness, target replacement, and cleanup. It is not a real GPU shader validation or a browser performance/visual benchmark. Real-device WebGPU appearance and frame timing remain to be checked.
