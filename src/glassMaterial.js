import { MeshPhysicalMaterial } from 'three';

// Shared optical settings for both Blender-exported glass sculptures.
export function createGlassMaterial() {
  return new MeshPhysicalMaterial({
    color: '#75d598', metalness: 0, roughness: .035, transmission: 1,
    thickness: .38, ior: 1.5, attenuationColor: '#009c49',
    attenuationDistance: 1.5, envMapIntensity: 1.2,
  });
}
