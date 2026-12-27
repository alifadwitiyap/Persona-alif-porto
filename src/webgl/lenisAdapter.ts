export interface ScrollIntegrator {
  on(event: 'scroll', callback: (event: { progress?: number; velocity?: number }) => void): void;
  raf(time: number): void;
  destroy?(): void;
}

export class ScrollProgressAdapter {
  progress = 0;
  velocity = 0;
  private target = 0;
  private lastTime = 0;
  private readonly reducedMotion: boolean;
  private readonly integrator?: ScrollIntegrator;

  constructor(integrator?: ScrollIntegrator, reducedMotion = false) {
    this.integrator = integrator;
    this.reducedMotion = reducedMotion;
    integrator?.on('scroll', ({ progress, velocity }) => {
      if (Number.isFinite(progress)) this.target = Math.min(1, Math.max(0, progress as number));
      if (Number.isFinite(velocity)) this.velocity = velocity as number;
    });
  }

  update(time: number): void {
    this.integrator?.raf(time);
    const dt = this.lastTime ? Math.max(0.001, (time - this.lastTime) / 1000) : 1 / 60;
    this.lastTime = time;
    const amount = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 14);
    const previous = this.progress;
    this.progress += (this.target - this.progress) * amount;
    this.velocity *= Math.exp(-dt * 10);
    if (!this.integrator) this.velocity = (this.progress - previous) / dt;
  }

  setProgress(progress: number): void {
    this.target = Math.min(1, Math.max(0, progress));
    if (this.reducedMotion) this.progress = this.target;
  }
}

