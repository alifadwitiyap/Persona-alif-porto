import type { QualityTier } from './types';

export interface Capabilities {
  webgl: boolean;
  reducedMotion: boolean;
  touch: boolean;
  width: number;
  deviceMemory?: number;
}

export function detectCapabilities(root: Window = window): Capabilities {
  const reducedMotion = root.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const touch = 'ontouchstart' in root || (root.navigator.maxTouchPoints || 0) > 0;
  const canvas = root.document.createElement('canvas');
  const webgl = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  return { webgl, reducedMotion, touch, width: root.innerWidth, deviceMemory: (root.navigator as Navigator & { deviceMemory?: number }).deviceMemory };
}

export function initialTier(capabilities: Capabilities): QualityTier {
  if (!capabilities.webgl || capabilities.reducedMotion) return 'editorial';
  if (capabilities.width < 640 || capabilities.touch || (capabilities.deviceMemory || 8) <= 4) return 'medium';
  return 'high';
}

export class AdaptiveQuality {
  tier: QualityTier;
  private samples: number[] = [];
  private settled = false;

  constructor(start: QualityTier) { this.tier = start; }

  record(frameMs: number): QualityTier {
    if (this.settled || this.tier === 'editorial') return this.tier;
    this.samples.push(frameMs);
    if (this.samples.length < 45) return this.tier;
    const average = this.samples.reduce((sum, value) => sum + value, 0) / this.samples.length;
    this.samples = [];
    if (average > 30) this.tier = 'low';
    else if (average > 22 && this.tier === 'high') this.tier = 'medium';
    this.settled = true;
    return this.tier;
  }

  reset(): void { this.samples = []; this.settled = false; }
}

