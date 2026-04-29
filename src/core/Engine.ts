// PixelWorld - Rendering Engine

import { CONFIG, getSafeDPR, getCanvasSize, debugLog, errorLog } from '../config.js';

/**
 * 渲染引擎类
 * 负责 Canvas 初始化、渲染循环和性能优化
 */
export class Engine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private dpr: number;
  private lastTime = 0;
  private frameCount = 0;
  private fps = 0;
  private lastFPSUpdate = 0;
  private isRunning = false;
  private animationFrameId: number | null = null;

  // 回调函数
  private updateCallback: (deltaTime: number) => void;
  private renderCallback: (ctx: CanvasRenderingContext2D) => void;

  // 性能监控
  private fpsElement: HTMLElement | null = null;

  constructor(canvasId: string) {
    // 获取 Canvas 元素
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!this.canvas) {
      throw new Error(`Canvas element with id "${canvasId}" not found`);
    }

    // 获取 Canvas 上下文
    this.ctx = this.canvas.getContext('2d', {
      alpha: false,              // 不需要透明通道
      desynchronized: true,      // 提高性能
    });

    if (!this.ctx) {
      throw new Error('Failed to get Canvas 2D context');
    }

    // 获取设备像素比
    this.dpr = getSafeDPR();

    // 初始化
    this.setupCanvas();
    this.setupPixelPerfect();
    this.setupFPSCounter();

    // 绑定窗口调整事件
    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);

    debugLog('Engine initialized', {
      dpr: this.dpr,
      canvasSize: getCanvasSize(),
    });
  }

  /**
   * 设置 Canvas 尺寸
   */
  private setupCanvas(): void {
    const { width, height } = getCanvasSize();

    // 设置 Canvas 实际尺寸（考虑 DPR）
    this.canvas.width = width * this.dpr;
    this.canvas.height = height * this.dpr;

    // 设置 Canvas CSS 尺寸
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    // 缩放上下文
    if (this.ctx) {
      this.ctx.scale(this.dpr, this.dpr);
    }

    // 设置背景色
    if (this.ctx) {
      this.ctx.fillStyle = CONFIG.canvas.backgroundColor;
      this.ctx.fillRect(0, 0, width, height);
    }
  }

  /**
   * 设置像素完美渲染
   */
  private setupPixelPerfect(): void {
    if (!this.ctx) return;

    // 禁用图像平滑
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.webkitImageSmoothingEnabled = false;
    this.ctx.mozImageSmoothingEnabled = false;
    this.ctx.msImageSmoothingEnabled = false;

    debugLog('Pixel perfect rendering enabled');
  }

  /**
   * 设置 FPS 计数器
   */
  private setupFPSCounter(): void {
    if (!CONFIG.debug.showFPS) return;

    this.fpsElement = document.createElement('div');
    this.fpsElement.style.cssText = `
      position: absolute;
      top: 10px;
      left: 10px;
      color: #00FF00;
      font-size: 14px;
      font-family: monospace;
      z-index: 9999;
      background-color: rgba(0, 0, 0, 0.7);
      padding: 5px 10px;
      border-radius: 3px;
    `;
    document.body.appendChild(this.fpsElement);
  }

  /**
   * 处理窗口调整
   */
  private handleResize(): void {
    this.setupCanvas();
    debugLog('Canvas resized');
  }

  /**
   * 更新 FPS 计数
   */
  private updateFPS(timestamp: number): void {
    this.frameCount++;

    // 每秒更新一次 FPS
    if (timestamp - this.lastFPSUpdate >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.lastFPSUpdate = timestamp;

      if (this.fpsElement && CONFIG.debug.showFPS) {
        this.fpsElement.textContent = `FPS: ${this.fps}`;
      }
    }
  }

  /**
   * 渲染循环
   */
  private loop = (timestamp: number): void => {
    if (!this.isRunning) return;

    // 计算时间增量（秒）
    const deltaTime = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    // 更新 FPS
    this.updateFPS(timestamp);

    // 清空画布
    const { width, height } = getCanvasSize();
    if (this.ctx) {
      this.ctx.fillStyle = CONFIG.canvas.backgroundColor;
      this.ctx.fillRect(0, 0, width, height);
    }

    // 调用更新回调
    if (this.updateCallback) {
      this.updateCallback(deltaTime);
    }

    // 调用渲染回调
    if (this.renderCallback && this.ctx) {
      this.renderCallback(this.ctx);
    }

    // 请求下一帧
    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  /**
   * 启动引擎
   */
  public start(
    updateCallback: (deltaTime: number) => void,
    renderCallback: (ctx: CanvasRenderingContext2D) => void
  ): void {
    if (this.isRunning) {
      errorLog('Engine is already running');
      return;
    }

    this.updateCallback = updateCallback;
    this.renderCallback = renderCallback;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.lastFPSUpdate = this.lastTime;

    debugLog('Engine started');
    this.loop(this.lastTime);
  }

  /**
   * 停止引擎
   */
  public stop(): void {
    if (!this.isRunning) {
      errorLog('Engine is not running');
      return;
    }

    this.isRunning = false;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    debugLog('Engine stopped');
  }

  /**
   * 获取 Canvas 上下文
   */
  public getContext(): CanvasRenderingContext2D | null {
    return this.ctx;
  }

  /**
   * 获取 Canvas 元素
   */
  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  /**
   * 获取当前 FPS
   */
  public getFPS(): number {
    return this.fps;
  }

  /**
   * 获取 DPR
   */
  public getDPR(): number {
    return this.dpr;
  }

  /**
   * 清理资源
   */
  public dispose(): void {
    this.stop();
    window.removeEventListener('resize', this.handleResize);

    if (this.fpsElement) {
      document.body.removeChild(this.fpsElement);
    }

    debugLog('Engine disposed');
  }
}
