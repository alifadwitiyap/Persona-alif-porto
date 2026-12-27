import * as THREE from 'three';
import type { CameraWaypoint, FlightSample } from './types';

const DEFAULT_WAYPOINTS: CameraWaypoint[] = [
  { id: 'hero', position: [0, 0, 14], lookAt: [0, 0, 0], bank: 0, focus: 4 },
  { id: 'identity-file', position: [-3, 1, 8], lookAt: [0, 0, 0], bank: -0.08, focus: 3 },
  { id: 'hall-of-fame', position: [3, -1, 2], lookAt: [0, 0, -2], bank: 0.1, focus: 2.4 },
  { id: 'skill-arsenal', position: [-2, 1, -5], lookAt: [0, 0, -7], bank: -0.12, focus: 2 },
  { id: 'mission-log', position: [2, 0, -12], lookAt: [0, 0, -15], bank: 0.12, focus: 3 },
  { id: 'case-files', position: [-2, -1, -19], lookAt: [0, 0, -21], bank: -0.08, focus: 2.2 },
  { id: 'open-channel', position: [0, 1, -27], lookAt: [0, 0, -29], bank: 0, focus: 4 },
];

const clamp01 = (value: number) => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));

export class CameraFlight {
  readonly waypoints: CameraWaypoint[];
  readonly curve: THREE.CatmullRomCurve3;
  private readonly looks: THREE.Vector3[];

  constructor(waypoints: CameraWaypoint[] = DEFAULT_WAYPOINTS) {
    const source = waypoints.length >= 2 ? waypoints : DEFAULT_WAYPOINTS;
    this.waypoints = source.map((waypoint, index) => ({ ...waypoint, id: waypoint.id || `chapter-${index}` }));
    const points = this.waypoints.map((waypoint) => new THREE.Vector3(...waypoint.position));
    this.curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
    this.looks = this.waypoints.map((waypoint) => new THREE.Vector3(...waypoint.lookAt));
  }

  sample(progress: number): FlightSample {
    const u = clamp01(progress);
    const position = this.curve.getPointAt(u);
    const tangent = this.curve.getTangentAt(u).normalize();
    const lookAt = this.interpolateLookAt(u);
    const segment = u * (this.waypoints.length - 1);
    const left = Math.floor(segment);
    const right = Math.min(this.waypoints.length - 1, left + 1);
    const t = segment - left;
    const bank = THREE.MathUtils.lerp(this.waypoints[left].bank || 0, this.waypoints[right].bank || 0, t);
    const focus = THREE.MathUtils.lerp(this.waypoints[left].focus || 2, this.waypoints[right].focus || 2, t);
    return { progress: u, position, lookAt, tangent, bank, focus, chapter: this.waypoints[right].id };
  }

  apply(camera: THREE.PerspectiveCamera, progress: number, smoothing = 0.14): FlightSample {
    const sample = this.sample(progress);
    camera.position.lerp(sample.position, smoothing);
    const target = new THREE.Vector3().copy(sample.lookAt);
    const current = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    current.lerp(target.sub(camera.position).normalize(), smoothing).normalize();
    camera.lookAt(camera.position.clone().add(current));
    camera.rotateZ(THREE.MathUtils.lerp(0, sample.bank, smoothing));
    return sample;
  }

  private interpolateLookAt(progress: number): THREE.Vector3 {
    const segment = progress * (this.looks.length - 1);
    const left = Math.floor(segment);
    const right = Math.min(this.looks.length - 1, left + 1);
    return this.looks[left].clone().lerp(this.looks[right], segment - left);
  }
}

export { DEFAULT_WAYPOINTS };

