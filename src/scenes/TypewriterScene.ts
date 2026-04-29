// Typewriter Input Scene

import { TypewriterUI, BirthdayInput } from '../ui/TypewriterUI.js';
import { addPixelNoise } from '../utils/pixelArt.js';

export type SceneState = 'input' | 'transitioning' | 'complete';
export type SceneCallback = (data: { type: string; birthday?: Date }) => void;

export class TypewriterScene {
  private ui: TypewriterUI;
  private canvas: HTMLCanvasElement;
  private state: SceneState = 'input';
  private onCompleteCallback: SceneCallback | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const { width, height } = canvas.getBoundingClientRect();
    this.ui = new TypewriterUI(width, height);

    this.setupInputHandlers();
  }

  /**
   * Set up input handlers - Fixed to prevent double input
   */
  private setupInputHandlers(): void {
    let isTouch = false;

    const handleClick = (e: MouseEvent | TouchEvent) => {
      if (this.state !== 'input') return;

      // Prevent double firing for touch devices
      if (e instanceof TouchEvent) {
        isTouch = true;
        // e.preventDefault(); // Commented out to allow scrolling if needed
      } else if (isTouch && e instanceof MouseEvent) {
        // Skip mouse events after touch events
        isTouch = false;
        return;
      }

      let x: number, y: number;

      if (e instanceof MouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        x = e.clientX - rect.left;
        y = e.clientY - rect.top;
      } else if (e instanceof TouchEvent && e.touches.length > 0) {
        const rect = this.canvas.getBoundingClientRect();
        x = e.touches[0].clientX - rect.left;
        y = e.touches[0].clientY - rect.top;
      } else {
        return;
      }

      const result = this.ui.handleClick(x, y);

      if (result.action === 'complete' && result.success) {
        this.handleComplete(result.date);
      }
    };

    // Clear any existing listeners first
    this.canvas.removeEventListener('mousedown', handleClick);
    this.canvas.removeEventListener('touchstart', handleClick);

    // Mouse events
    this.canvas.addEventListener('mousedown', handleClick, { once: false });

    // Touch events with passive: false to allow preventDefault
    this.canvas.addEventListener('touchstart', handleClick, { passive: false, once: false });
  }

  /**
   * Handle completion
   */
  private handleComplete(birthday?: Date): void {
    if (!birthday) return;

    this.state = 'transitioning';

    if (this.onCompleteCallback) {
      this.onCompleteCallback({
        type: 'complete',
        birthday,
      });
    }
  }

  /**
   * Set completion callback
   */
  onComplete(callback: SceneCallback): void {
    this.onCompleteCallback = callback;
  }

  /**
   * Update scene
   */
  update(deltaTime: number): void {
    if (this.state === 'input') {
      this.ui.update(deltaTime);
    }
  }

  /**
   * Render scene with Super Mario sky blue background
   */
  render(ctx: CanvasRenderingContext2D): void {
    // Clear canvas with Mario sky blue background
    const { width, height } = this.canvas.getBoundingClientRect();
    ctx.fillStyle = '#5C94FC'; // Classic Mario sky blue!
    ctx.fillRect(0, 0, width, height);

    // Add subtle pixel noise to background for texture
    this.addBackgroundNoise(ctx, width, height);

    // Ensure pixel-perfect rendering
    ctx.imageSmoothingEnabled = false;

    // Render UI
    this.ui.render(ctx);
  }

  /**
   * Add subtle pixel noise to background (cloud texture)
   */
  private addBackgroundNoise(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    addPixelNoise(
      ctx,
      0,
      0,
      width,
      height,
      'rgba(255, 255, 255, 0.08)', // Cloud white noise
      0.97, // 3% of pixels get noise
      8 // Larger pixels for background
    );
  }

  /**
   * Get state
   */
  getState(): SceneState {
    return this.state;
  }

  /**
   * Get UI instance
   */
  getUI(): TypewriterUI {
    return this.ui;
  }

  /**
   * Resize scene
   */
  resize(width: number, height: number): void {
    this.ui = new TypewriterUI(width, height);
  }

  /**
   * Clean up
   */
  dispose(): void {
    // Remove event listeners
    this.canvas.replaceWith(this.canvas.cloneNode(true));
  }
}
