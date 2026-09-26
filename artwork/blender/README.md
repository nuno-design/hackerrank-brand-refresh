# Editable glass sculpture

Open `chakra-glass.blend` in Blender. This is a real Cycles scene: eight solid meshes, a transparent background with a studio floor hidden from the camera, three area lights, and an orthographic camera. The packed reference image is for comparison only and is not used in the render.

- **Shape:** select a `Glass block` and edit its dimensions. The bevel modifier remains editable.
- **Whole ring:** transform the `Glass ring` parent.
- **Glass:** use the shared `Emerald glass` material. Transmission is 1; adjust roughness, IOR, or Volume Absorption color/density.
- **Lighting:** adjust the named Key, Rim and Fill area lights.
- **Composition:** adjust the camera's orthographic scale or angle.
- **Render:** F12. Output is `glass-ring-render.png` (RGBA with transparency).

For consistent changes to all eight blocks, edit `CONFIG` in `create_glass.py` and regenerate:

```sh
/Users/manan/Applications/Blender.app/Contents/MacOS/Blender --background --python artwork/blender/create_glass.py
```

The generator replaces the `.blend` and render files; save manual variations under another filename first. Custom properties on the ring record the generation settings; they are not live geometry controls.

## Live website model

The closing section loads `public/chakra-glass.glb` through Three.js, with live physical glass shading and stationary studio lighting. To update its geometry after editing the Blender file, run:

```sh
/Users/manan/Applications/Blender.app/Contents/MacOS/Blender --background --python artwork/blender/export_web.py
```

Only glass meshes are exported. The browser material is in `src/ChakraClosingGlass.jsx`; Cycles volume shaders are not portable to glTF, so the browser uses transmission, thickness and attenuation instead.

## Hero cylinder

`chakra-cylinder.blend` contains the eight upright panels, using the same Blender glass material as the radial sculpture. `create_cylinder.py` regenerates that scene and `public/chakra-cylinder.glb`. The live hero and closing sculpture share `src/glassMaterial.js`, so optical changes apply to both. The hero camera/rotation adapter is `src/blenderCylinderRenderer.js`.
