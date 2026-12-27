import * as THREE from 'three';
import { fresnelFragment, halftoneFragment, halftoneVertex, ribbonFragment, ribbonVertex } from './shaders';
import type { QualityTier } from './types';

const crimson = new THREE.Color('#e51e2b');

function halftoneMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ vertexShader: halftoneVertex, fragmentShader: halftoneFragment, uniforms: { uColor: { value: crimson }, uTime: { value: 0 }, uDensity: { value: 3.5 } } });
}

function fresnelMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ vertexShader: halftoneVertex, fragmentShader: fresnelFragment, uniforms: { uColor: { value: crimson }, uTime: { value: 0 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
}

export function createHeroSetPiece(): THREE.Group {
  const group = new THREE.Group(); group.name = 'hero-monolith-portal';
  const monolith = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.2, .7), halftoneMaterial()); monolith.position.set(0, .2, -2); group.add(monolith);
  const portal = new THREE.Mesh(new THREE.TorusGeometry(2.2, .08, 12, 64), fresnelMaterial()); portal.rotation.x = Math.PI / 2; portal.position.z = -1.5; group.add(portal);
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(2.7, .035), new THREE.MeshBasicMaterial({ color: crimson, transparent: true, opacity: .65 })); scan.name = 'portrait-slit-scan-hook'; scan.position.set(0, 1.1, -.5); group.add(scan);
  return group;
}

export function createSkillConstellation(tier: QualityTier): THREE.Group {
  const group = new THREE.Group(); group.name = 'skill-constellation';
  const count = tier === 'high' ? 180 : tier === 'medium' ? 90 : 36;
  const geometry = new THREE.IcosahedronGeometry(.035, 0);
  const material = new THREE.MeshBasicMaterial({ color: crimson });
  const mesh = new THREE.InstancedMesh(geometry, material, count); mesh.name = 'skills-instanced-mesh';
  const matrix = new THREE.Matrix4(); const seed = (index: number) => (Math.sin(index * 12.9898) * 43758.5453) % 1;
  for (let i = 0; i < count; i += 1) { const angle = i * 2.39996; const radius = 1.3 + Math.abs(seed(i)) * 3.5; matrix.makeTranslation(Math.cos(angle) * radius, (seed(i + 9) - .5) * 3, Math.sin(angle) * radius - 6); mesh.setMatrixAt(i, matrix); }
  group.add(mesh); return group;
}

export function updateSkillConstellation(group: THREE.Group, pointer: THREE.Vector2, elapsed: number): void {
  const mesh = group.getObjectByName('skills-instanced-mesh') as THREE.InstancedMesh | undefined; if (!mesh) return;
  const matrix = new THREE.Matrix4(); const position = new THREE.Vector3();
  for (let i = 0; i < mesh.count; i += 1) { mesh.getMatrixAt(i, matrix); position.setFromMatrixPosition(matrix); position.x += (pointer.x * .35 - position.x * .015) * .02; position.y += (pointer.y * .25 - position.y * .015) * .02; position.z += Math.sin(elapsed + i) * .002; matrix.setPosition(position); mesh.setMatrixAt(i, matrix); }
  mesh.instanceMatrix.needsUpdate = true;
}

export function createMissionCorridor(): THREE.Group {
  const group = new THREE.Group(); group.name = 'mission-time-corridor';
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: crimson });
  for (let i = 0; i < 7; i += 1) { const node = new THREE.Mesh(new THREE.SphereGeometry(.16 + (i % 2) * .08, 12, 8), nodeMaterial); node.position.set(Math.sin(i * 1.7) * 1.8, Math.cos(i * 1.1) * .9, -10 - i * 2.3); group.add(node); }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 24 }, (_, i) => new THREE.Vector3(Math.sin(i * .7) * 1.2, Math.cos(i * .4) * .5, -9 - i * .7))), new THREE.LineBasicMaterial({ color: crimson, transparent: true, opacity: .35 })); line.name = 'mission-corridor-ribbon'; group.add(line);
  return group;
}

export function createCaseFilesPlane(): THREE.Group {
  const group = new THREE.Group(); group.name = 'case-files-liquid-plane';
  const material = new THREE.ShaderMaterial({ vertexShader: ribbonVertex, fragmentShader: ribbonFragment, uniforms: { uTime: { value: 0 }, uWarp: { value: 0 }, uColor: { value: crimson } }, transparent: true, side: THREE.DoubleSide });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.5, 24, 12), material); plane.position.set(0, 0, -20); group.add(plane); return group;
}

export function updateSetPieces(groups: { hero: THREE.Group; skills: THREE.Group; mission: THREE.Group; caseFiles: THREE.Group }, progress: number, pointer: THREE.Vector2, velocity: number, elapsed: number): void {
  groups.hero.rotation.y = Math.sin(elapsed * .2) * .05; groups.hero.position.x = Math.sin(progress * Math.PI * 2) * .2;
  updateSkillConstellation(groups.skills, pointer, elapsed); groups.mission.rotation.y = progress * .08;
  const plane = groups.caseFiles.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | undefined; if (plane?.material.uniforms) { plane.material.uniforms.uTime.value = elapsed; plane.material.uniforms.uWarp.value = Math.min(1, Math.abs(velocity) / 2); }
}

