import * as THREE from 'three';

export type ChapterId = 'hero' | 'identity-file' | 'hall-of-fame' | 'skill-arsenal' | 'mission-log' | 'case-files' | 'open-channel';

export interface CameraWaypoint {
  id: ChapterId | string;
  position: [number, number, number];
  lookAt: [number, number, number];
  bank?: number;
  focus?: number;
}

export interface FlightSample {
  progress: number;
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  tangent: THREE.Vector3;
  bank: number;
  focus: number;
  chapter: string;
}

export type QualityTier = 'high' | 'medium' | 'low' | 'editorial';

export interface OpticalState {
  focus: number;
  blur: number;
  radial: number;
  directional: number;
  chromatic: number;
  velocity: number;
}

export interface SceneHooks {
  hero?: (group: THREE.Group, progress: number) => void;
  skills?: (group: THREE.Group, progress: number, pointer: THREE.Vector2) => void;
  mission?: (group: THREE.Group, progress: number) => void;
  caseFiles?: (group: THREE.Group, progress: number, velocity: number) => void;
}

