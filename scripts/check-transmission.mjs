import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { init, target, getMockGPUDeviceInstrumentation } from 'vgpu/mock';
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
let gpu;
try {
  const { createScene, renderScene, replaceTargets, destroyScene, DEFAULT_CONTROLS } = await server.ssrLoadModule('/src/transmission/scene.ts');
  const { cameraView, DEFAULT_YAW, DEFAULT_PITCH } = await server.ssrLoadModule('/src/transmission/camera.ts');
  // Every vertical panel edge must project to the same x at its top and bottom.
  for (const aspect of [0.8, 1.55, 2.4]) {
    const matrix = cameraView(DEFAULT_YAW, DEFAULT_PITCH, aspect).viewProjection;
    const screenX = (x,y,z) => (matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12]) /
      (matrix[3]*x+matrix[7]*y+matrix[11]*z+matrix[15]);
    for (let i=0; i<18; i++) {
      const angle = i*Math.PI*2/18;
      const x = Math.sin(angle)*5.1, z = Math.cos(angle)*5.1;
      assert.ok(Math.abs(screenX(x,.025,z)-screenX(x,3.425,z))<1e-6, 'Panel edge must stay vertical');
    }
  }
  gpu = await init();
  const output = target(gpu, { size: [640,480], format: 'rgba8unorm' });
  const scene = await createScene(gpu, output);
  const instrumentation = getMockGPUDeviceInstrumentation(gpu.gpu);
  const pipelines = [...instrumentation.createRenderPipelineDescriptors, ...instrumentation.createRenderPipelineAsyncDescriptors];
  const copyPipeline = pipelines.find(pipeline => pipeline.label?.includes('glass-background-copy'));
  assert.ok(copyPipeline, 'Background-copy pipeline is compiled');
  assert.equal(copyPipeline.depthStencil.depthWriteEnabled, false, 'Background must not occlude glass');
  assert.equal(copyPipeline.depthStencil.depthCompare, 'always');
  assert.equal(scene.panels.length, 18);
  assert.equal(scene.targets.hdr.sampleCount, 4);
  for (const roughness of [0, .06, 1]) {
    renderScene(gpu, scene, output, cameraView(DEFAULT_YAW, DEFAULT_PITCH, 640/480), { ...DEFAULT_CONTROLS, roughness }, .2);
  }
  renderScene(gpu, scene, output, cameraView(DEFAULT_YAW, DEFAULT_PITCH, 640/480), DEFAULT_CONTROLS, .2, [.003677, .004391, .006512, 1]);
  const previous = scene.targets;
  replaceTargets(gpu, scene, [800,600]);
  assert.notEqual(previous, scene.targets);
  output.resize([800,600]);
  renderScene(gpu, scene, output, cameraView(DEFAULT_YAW, DEFAULT_PITCH, 800/600), DEFAULT_CONTROLS, .4);
  destroyScene(scene);
  console.log('PASS: 18 panels, shader bindings, MSAA, roughness range, resize, and cleanup (mock WebGPU).');
} finally { gpu?.dispose(); await server.close(); }
