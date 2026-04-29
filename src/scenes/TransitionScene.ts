// Transition Scene - Number Morphing Animation

import { Particle, ParticleSystem } from '../entities/Particle.js';
import { GAME_CONFIG } from '../config/game.js';
import { TypewriterUI } from '../ui/TypewriterUI.js';

export type TransitionState = 'fading' | 'exploding' | 'reforming' | 'expanding' | 'complete';
export type TransitionCallback = () => void;

export class TransitionScene {
  private canvas: HTMLCanvasElement;
  private typewriterUI: TypewriterUI;
  private particleSystem: ParticleSystem;
  private birthday: Date;

  private state: TransitionState = 'fading';
  private animationTime: number = 0;
  private onCompleteCallback: TransitionCallback | null = null;

  // Animation phases
  private fadeProgress: number = 0;
  private explodeProgress: number = 0;
  private reformProgress: number = 0;
  private expandProgress: number = 0;

  // Birthday text for particle extraction
  private birthdayText: string;

  constructor(canvas: HTMLCanvasElement, typewriterUI: TypewriterUI, birthday: Date) {
    this.canvas = canvas;
    this.typewriterUI = typewriterUI;
    this.birthday = birthday;
    this.particleSystem = new ParticleSystem();

    // Format birthday text
    const year = birthday.getFullYear();
    const month = String(birthday.getMonth() + 1).padStart(2, '0');
    const day = String(birthday.getDate()).padStart(2, '0');
    this.birthdayText = `${year}.${month}.${day}`;

    // Start animation
    this.startAnimation();
  }

  /**
   * Start the transition animation
   */
  private startAnimation(): void {
    // Phase 1: Fade out typewriter (except paper)
    this.state = 'fading';
  }

  /**
   * Create particles from text
   */
  private createTextParticles(): Particle[] {
    const particles: Particle[] = [];

    // Create offscreen canvas to render text
    const offscreen = document.createElement('canvas');
    const ctx = offscreen.getContext('2d');
    if (!ctx) return particles;

    const fontSize = 32;
    const fontFamily = '"VT323", monospace';
    ctx.font = `${fontSize}px ${fontFamily}`;

    // Measure text
    const metrics = ctx.measureText(this.birthdayText);
    const textWidth = metrics.width;
    const textHeight = fontSize;

    // Set canvas size
    offscreen.width = Math.ceil(textWidth) + 10;
    offscreen.height = textHeight + 10;

    // Render text
    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(this.birthdayText, 5, 5);

    // Extract pixels
    const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
    const paperPos = this.typewriterUI.getPaperPosition();
    const centerX = paperPos.x + paperPos.width / 2;
    const centerY = paperPos.y + paperPos.height / 2;

    // Create particles from non-transparent pixels
    for (let y = 0; y < offscreen.height; y++) {
      for (let x = 0; x < offscreen.width; x++) {
        const alpha = imageData.data[(y * offscreen.width + x) * 4 + 3];
        if (alpha > 128) {
          const particle = new Particle(
            centerX - textWidth / 2 + x,
            centerY - textHeight / 2 + y,
            '#FFFFFF'
          );
          particles.push(particle);
        }
      }
    }

    return particles;
  }

  /**
   * Create target positions for player sprite
   */
  private createPlayerTargetPositions(): { x: number; y: number }[] {
    const targets: { x: number; y: number }[] = [];

    const { width, height } = this.canvas.getBoundingClientRect();
    const centerX = width / 2;
    const centerY = height / 2;

    // Simple 👧 shape (girl emoji approximation in pixels)
    const shape = [
      // Head (circle)
      ...this.createCirclePoints(centerX, centerY - 20, 20, 30),
      // Body
      ...this.createRectPoints(centerX - 10, centerY, 20, 30),
      // Arms
      ...this.createRectPoints(centerX - 20, centerY + 5, 10, 5),
      ...this.createRectPoints(centerX + 10, centerY + 5, 10, 5),
      // Legs
      ...this.createRectPoints(centerX - 8, centerY + 30, 6, 15),
      ...this.createRectPoints(centerX + 2, centerY + 30, 6, 15),
    ];

    return shape;
  }

  /**
   * Create circle points
   */
  private createCirclePoints(cx: number, cy: number, radius: number, count: number): { x: number; y: number }[] {
    const points: { x: number; y: number }[] = [];

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      points.push({ x, y });
    }

    return points;
  }

  /**
   * Create rectangle points
   */
  private createRectPoints(x: number, y: number, width: number, height: number): { x: number; y: number }[] {
    const points: { x: number; y: number }[] = [];
    const density = 2; // Pixels per point

    for (let py = y; py < y + height; py += density) {
      for (let px = x; px < x + width; px += density) {
        points.push({ x: px, y: py });
      }
    }

    return points;
  }

  /**
   * Update animation
   */
  update(deltaTime: number): void {
    this.animationTime += deltaTime * 1000; // Convert to ms

    switch (this.state) {
      case 'fading':
        this.updateFading(deltaTime);
        break;
      case 'exploding':
        this.updateExploding(deltaTime);
        break;
      case 'reforming':
        this.updateReforming(deltaTime);
        break;
      case 'expanding':
        this.updateExpanding(deltaTime);
        break;
      case 'complete':
        // Animation complete
        break;
    }
  }

  /**
   * Update fading phase
   */
  private updateFading(deltaTime: number): void {
    this.fadeProgress += deltaTime * 1000 / GAME_CONFIG.TYPEWRITER_FADE_DURATION;

    if (this.fadeProgress >= 1) {
      this.fadeProgress = 1;
      this.state = 'exploding';
      this.explodeProgress = 0;

      // Create particles from text
      const particles = this.createTextParticles();
      this.particleSystem.addParticles(particles);

      // Explode particles
      this.particleSystem.clear();
      const explodedParticles = particles.map(p => {
        p.explode(10);
        return p;
      });
      this.particleSystem.addParticles(explodedParticles);
    } else {
      // Fade out keyboard (but keep paper visible)
      const fadeAmount = 1 - this.fadeProgress;
      this.typewriterUI.setFade(fadeAmount);
    }
  }

  /**
   * Update exploding phase
   */
  private updateExploding(deltaTime: number): void {
    this.explodeProgress += deltaTime * 1000 / GAME_CONFIG.NUMBER_EXPLODE_DURATION;

    this.particleSystem.update(deltaTime);

    if (this.explodeProgress >= 1) {
      this.explodeProgress = 1;
      this.state = 'reforming';
      this.reformProgress = 0;

      // Set target positions for player shape
      const targets = this.createPlayerTargetPositions();
      const particles = this.particleSystem['particles'];

      // Assign targets to particles
      particles.forEach((particle, index) => {
        if (index < targets.length) {
          particle.setTarget(targets[index].x, targets[index].y);
        } else {
          // Extra particles fade out
          particle.alpha = 0;
          particle.state = 'settled';
        }
      });
    }
  }

  /**
   * Update reforming phase
   */
  private updateReforming(deltaTime: number): void {
    this.reformProgress += deltaTime * 1000 / GAME_CONFIG.PARTICLE_REFORM_DURATION;

    this.particleSystem.update(deltaTime);

    if (this.reformProgress >= 1) {
      this.reformProgress = 1;
      this.state = 'expanding';
      this.expandProgress = 0;
    }
  }

  /**
   * Update expanding phase
   */
  private updateExpanding(deltaTime: number): void {
    this.expandProgress += deltaTime * 1000 / GAME_CONFIG.BACKGROUND_EXPAND_DURATION;

    this.particleSystem.update(deltaTime);

    if (this.expandProgress >= 1) {
      this.expandProgress = 1;
      this.state = 'complete';

      if (this.onCompleteCallback) {
        this.onCompleteCallback();
      }
    }
  }

  /**
   * Render scene
   */
  render(ctx: CanvasRenderingContext2D): void {
    const { width, height } = this.canvas.getBoundingClientRect();

    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, width, height);

    switch (this.state) {
      case 'fading':
        // Render fading typewriter
        this.typewriterUI.render(ctx);
        break;

      case 'exploding':
        // Render fading paper
        const paperFade = 1 - this.explodeProgress;
        ctx.save();
        ctx.globalAlpha = paperFade;
        this.typewriterUI.render(ctx);
        ctx.restore();

        // Render particles
        this.particleSystem.render(ctx);
        break;

      case 'reforming':
        // Render particles reforming
        this.particleSystem.render(ctx);
        break;

      case 'expanding':
        // Render expanding background
        this.renderExpandingBackground(ctx);
        this.particleSystem.render(ctx);
        break;

      case 'complete':
        // Render full background
        this.renderFullBackground(ctx);
        // Render player emoji
        this.renderPlayer(ctx);
        break;
    }
  }

  /**
   * Render expanding background
   */
  private renderExpandingBackground(ctx: CanvasRenderingContext2D): void {
    const { width, height } = this.canvas.getBoundingClientRect();

    // Sky from top
    const skyHeight = height * 0.4 * this.expandProgress;
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, width, skyHeight);

    // Ground from bottom
    const groundHeight = height * 0.5 * this.expandProgress;
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, height - groundHeight, width, groundHeight);
  }

  /**
   * Render full background
   */
  private renderFullBackground(ctx: CanvasRenderingContext2D): void {
    const { width, height } = this.canvas.getBoundingClientRect();

    // Sky
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, width, height * 0.4);

    // Ground
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, height * 0.5, width, height * 0.5);
  }

  /**
   * Render player emoji
   */
  private renderPlayer(ctx: CanvasRenderingContext2D): void {
    const { width, height } = this.canvas.getBoundingClientRect();
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.font = '60px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('👧', centerX, centerY);
  }

  /**
   * Set completion callback
   */
  onComplete(callback: TransitionCallback): void {
    this.onCompleteCallback = callback;
  }

  /**
   * Get state
   */
  getState(): TransitionState {
    return this.state;
  }

  /**
   * Get birthday
   */
  getBirthday(): Date {
    return this.birthday;
  }

  /**
   * Resize scene
   */
  resize(width: number, height: number): void {
    // Handle resize if needed
  }

  /**
   * Clean up
   */
  dispose(): void {
    this.particleSystem.clear();
  }
}
