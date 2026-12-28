import * as THREE from 'three';
import type { OpticalState, QualityTier } from './types';

export class OpticalStack {
  readonly state: OpticalState = { focus: 3, blur: 0, radial: 0, directional: 0, chromatic: 0, velocity: 0 };
  private readonly reducedMotion: boolean;
  private tier: QualityTier;

  constructor(tier: QualityTier, reducedMotion = false) { this.tier = tier; this.reducedMotion = reducedMotion; }
  setTier(tier: QualityTier): void { this.tier = tier; }

  update(focus: number, velocity: number, dt = 1 / 60): OpticalState {
    const speed = this.reducedMotion ? 0 : Math.min(1, Math.abs(velocity) / 2.2);
    const smoothing = 1 - Math.exp(-dt * 9);
    this.state.focus += (Math.max(.1, focus) - this.state.focus) * smoothing;
    this.state.velocity += (speed - this.state.velocity) * smoothing;
    const cap = this.tier === 'high' ? 1 : this.tier === 'medium' ? .65 : 0;
    this.state.blur = this.state.velocity * .85 * cap;
    this.state.radial = this.state.velocity * .55 * cap;
    this.state.directional = this.state.velocity * .35 * cap;
    this.state.chromatic = this.state.velocity * .12 * cap;
    return this.state;
  }

  apply(uniforms: Record<string, THREE.IUniform | undefined>): void {
    for (const [name, value] of Object.entries({ ...this.state, uFocus: this.state.focus, uBlur: this.state.blur, uRadial: this.state.radial, uDirectional: this.state.directional, uChromatic: this.state.chromatic })) {
      if (uniforms[name]) uniforms[name]!.value = value;
    }
  }
}

