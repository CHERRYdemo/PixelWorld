// Particle System for Morphing Animation

export interface Vector2 {
  x: number;
  y: number;
}

export class Particle {
  // Position
  x: number;
  y: number;

  // Target position
  target: Vector2 | null;

  // Velocity
  vx: number;
  vy: number;

  // Appearance
  size: number;
  color: string;
  alpha: number;

  // Animation state
  state: 'idle' | 'exploding' | 'moving' | 'settled';

  constructor(x: number, y: number, color: string = '#FFFFFF') {
    this.x = x;
    this.y = y;
    this.target = null;
    this.vx = 0;
    this.vy = 0;
    this.size = 2;
    this.color = color;
    this.alpha = 1;
    this.state = 'idle';
  }

  /**
   * Set target position for morphing
   */
  setTarget(x: number, y: number): void {
    this.target = { x, y };
    this.state = 'moving';
  }

  /**
   * Explode particle randomly
   */
  explode(force: number = 5): void {
    this.state = 'exploding';
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * force;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
  }

  /**
   * Update particle
   */
  update(deltaTime: number): void {
    if (this.state === 'exploding') {
      // Apply velocity
      this.x += this.vx;
      this.y += this.vy;

      // Apply friction
      this.vx *= 0.95;
      this.vy *= 0.95;

      // Slow down when close to target
      if (this.target && Math.abs(this.vx) < 0.1 && Math.abs(this.vy) < 0.1) {
        this.state = 'moving';
      }
    } else if (this.state === 'moving' && this.target) {
      // Move towards target
      const dx = this.target.x - this.x;
      const dy = this.target.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 1) {
        // Reached target
        this.x = this.target.x;
        this.y = this.target.y;
        this.state = 'settled';
      } else {
        // Ease towards target
        const speed = 0.08;
        this.x += dx * speed;
        this.y += dy * speed;
      }
    }
  }

  /**
   * Render particle
   */
  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.fillRect(
      Math.floor(this.x),
      Math.floor(this.y),
      this.size,
      this.size
    );
    ctx.restore();
  }

  /**
   * Check if particle has settled
   */
  isSettled(): boolean {
    return this.state === 'settled';
  }
}

export class ParticleSystem {
  private particles: Particle[] = [];

  /**
   * Add particles to the system
   */
  addParticles(particles: Particle[]): void {
    this.particles.push(...particles);
  }

  /**
   * Clear all particles
   */
  clear(): void {
    this.particles = [];
  }

  /**
   * Update all particles
   */
  update(deltaTime: number): void {
    this.particles.forEach(particle => particle.update(deltaTime));
  }

  /**
   * Render all particles
   */
  render(ctx: CanvasRenderingContext2D): void {
    this.particles.forEach(particle => particle.render(ctx));
  }

  /**
   * Get particle count
   */
  getCount(): number {
    return this.particles.length;
  }

  /**
   * Check if all particles have settled
   */
  allSettled(): boolean {
    return this.particles.every(p => p.isSettled());
  }
}
