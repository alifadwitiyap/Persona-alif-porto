import * as THREE from 'three';
import { CameraFlight, DEFAULT_WAYPOINTS } from './cameraFlight';
import { ScrollProgressAdapter, type ScrollIntegrator } from './lenisAdapter';
import { detectCapabilities, initialTier, AdaptiveQuality, type Capabilities } from './quality';
import { OpticalStack } from './opticalStack';
import { createCaseFilesPlane, createHeroSetPiece, createMissionCorridor, createSkillConstellation, updateSetPieces } from './setPieces';
import type { CameraWaypoint, SceneHooks } from './types';

export interface WebGLExperienceOptions {
  mount?: HTMLElement;
  waypoints?: CameraWaypoint[];
  scroll?: ScrollIntegrator;
  hooks?: SceneHooks;
  capabilities?: Capabilities;
}

export class WebGLExperience {
  readonly capabilities: Capabilities;
  readonly flight: CameraFlight;
  readonly scroll: ScrollProgressAdapter;
  readonly quality: AdaptiveQuality;
  readonly optical: OpticalStack;
  readonly renderer?: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly scene: THREE.Scene;
  readonly canvas?: HTMLCanvasElement;
  private readonly mount?: HTMLElement;
  private readonly hooks: SceneHooks;
  private readonly groups: { hero: THREE.Group; skills: THREE.Group; mission: THREE.Group; caseFiles: THREE.Group };
  private readonly pointer = new THREE.Vector2();
  private raf = 0;
  private running = false;
  private lastTime = 0;

  constructor(options: WebGLExperienceOptions = {}) {
    this.mount = options.mount;
    this.hooks = options.hooks || {};
    this.capabilities = options.capabilities || detectCapabilities(window);
    this.flight = new CameraFlight(options.waypoints || DEFAULT_WAYPOINTS);
    this.scroll = new ScrollProgressAdapter(options.scroll, this.capabilities.reducedMotion);
    this.quality = new AdaptiveQuality(initialTier(this.capabilities));
    this.optical = new OpticalStack(this.quality.tier, this.capabilities.reducedMotion);
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.FogExp2('#070709', .045);
    this.camera = new THREE.PerspectiveCamera(42, 1, .1, 100); this.camera.position.copy(this.flight.sample(0).position);
    this.groups = { hero: createHeroSetPiece(), skills: createSkillConstellation(this.quality.tier), mission: createMissionCorridor(), caseFiles: createCaseFilesPlane() };
    Object.values(this.groups).forEach((group) => this.scene.add(group));
    if (this.quality.tier !== 'editorial' && options.mount) {
      try { const renderer = new THREE.WebGLRenderer({ antialias: this.quality.tier === 'high', alpha: true, powerPreference: 'high-performance' }); const canvas = renderer.domElement; this.renderer = renderer; this.canvas = canvas; canvas.setAttribute('aria-hidden', 'true'); canvas.dataset.webgl = 'ready'; options.mount.appendChild(canvas); this.resize(); this.bind(); }
      catch { options.mount.dataset.webgl = 'fallback'; }
    } else if (options.mount) options.mount.dataset.webgl = 'fallback';
  }

  start(): void { if (!this.renderer || this.running) return; this.running = true; this.raf = requestAnimationFrame(this.frame); }
  stop(): void { this.running = false; cancelAnimationFrame(this.raf); }
  destroy(): void { this.stop(); window.removeEventListener('resize', this.resize); window.removeEventListener('pointermove', this.pointerMove); this.renderer?.dispose(); this.canvas?.remove(); }
  setProgress(progress: number): void { this.scroll.setProgress(progress); }

  private frame = (time: number): void => {
    if (!this.running || !this.renderer) return;
    const dt = this.lastTime ? Math.min(.1, (time - this.lastTime) / 1000) : 1 / 60; this.lastTime = time;
    this.scroll.update(time); const sample = this.flight.apply(this.camera, this.scroll.progress, this.capabilities.reducedMotion ? 1 : .18); this.optical.update(sample.focus, this.scroll.velocity, dt);
    updateSetPieces(this.groups, this.scroll.progress, this.pointer, this.scroll.velocity, time / 1000);
    this.hooks.hero?.(this.groups.hero, this.scroll.progress); this.hooks.skills?.(this.groups.skills, this.scroll.progress, this.pointer); this.hooks.mission?.(this.groups.mission, this.scroll.progress); this.hooks.caseFiles?.(this.groups.caseFiles, this.scroll.progress, this.scroll.velocity);
    this.renderer.render(this.scene, this.camera); const tier = this.quality.record(dt * 1000); this.optical.setTier(tier); this.raf = requestAnimationFrame(this.frame);
  };

  private resize = (): void => { if (!this.renderer || !this.mount) return; const width = this.mount.clientWidth || window.innerWidth; const height = this.mount.clientHeight || window.innerHeight; this.camera.aspect = width / Math.max(1, height); this.camera.updateProjectionMatrix(); this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.quality.tier === 'high' ? 2 : this.quality.tier === 'medium' ? 1.5 : 1)); this.renderer.setSize(width, height, false); };
  private pointerMove = (event: PointerEvent): void => { this.pointer.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1); };
  private bind(): void { window.addEventListener('resize', this.resize, { passive: true }); window.addEventListener('pointermove', this.pointerMove, { passive: true }); document.addEventListener('visibilitychange', () => document.hidden ? this.stop() : this.start()); this.canvas?.addEventListener('webglcontextlost', (event) => { event.preventDefault(); this.stop(); this.renderer?.dispose(); if (this.mount) { this.mount.dataset.webgl = 'fallback'; this.canvas?.remove(); } }); }
}

export * from './cameraFlight';
export * from './lenisAdapter';
export * from './opticalStack';
export * from './quality';
export * from './setPieces';
export * from './types';
export * from './wildcards';

