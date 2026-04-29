// PixelWorld - Main Entry Point

import './styles/main.css';
import { Engine } from './core/Engine.js';
import { ResponsiveManager } from './utils/responsive.js';
import { TypewriterAnimator } from './utils/typewriter.js';
import { CONFIG, debugLog, errorLog } from './config.js';
import { TypewriterScene } from './scenes/TypewriterScene.js';
import { TransitionScene } from './scenes/TransitionScene.js';

/**
 * 应用程序类
 */
class Application {
  private engine: Engine | null = null;
  private responsive: ResponsiveManager | null = null;
  private typewriter: TypewriterAnimator | null = null;

  // Game scenes
  private currentScene: 'typewriter' | 'transition' | 'game' | 'victory' = 'typewriter';
  private typewriterScene: TypewriterScene | null = null;
  private transitionScene: TransitionScene | null = null;

  constructor() {
    this.init();
  }

  /**
   * 初始化应用
   */
  private async init(): Promise<void> {
    try {
      debugLog('Initializing PixelWorld...');

      // 初始化响应式管理器
      this.responsive = new ResponsiveManager();

      // 初始化渲染引擎
      this.engine = new Engine(CONFIG.canvas.id);

      // 初始化打字机动画器
      this.initTypewriter();

      // 初始化游戏场景
      this.initScenes();

      // 显示加载界面
      this.showLoadingScreen();

      // 模拟资源加载（后续替换为真实的资源加载器）
      await this.simulateLoading();

      // 隐藏加载界面
      this.hideLoadingScreen();

      // 启动引擎
      this.startEngine();

      debugLog('PixelWorld started successfully');
    } catch (error) {
      errorLog('Failed to initialize PixelWorld', error);
      this.showError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * 显示加载界面
   */
  private showLoadingScreen(): void {
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
      loadingElement.classList.remove('hidden');
    }
  }

  /**
   * 隐藏加载界面
   */
  private hideLoadingScreen(): void {
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
      loadingElement.classList.add('hidden');
    }
  }

  /**
   * 显示错误信息
   */
  private showError(message: string): void {
    const errorElement = document.getElementById('error');
    const errorMessage = document.getElementById('error-message');

    if (errorElement) {
      errorElement.classList.add('visible');
    }

    if (errorMessage) {
      errorMessage.textContent = message;
    }

    // 隐藏加载界面
    this.hideLoadingScreen();
  }

  /**
   * 初始化打字机动画器
   */
  private initTypewriter(): void {
    const demoText = 'Welcome to PixelWorld...';
    this.typewriter = new TypewriterAnimator(
      demoText,
      CONFIG.typewriter.speed,
      CONFIG.typewriter.cursorBlinkSpeed,
      CONFIG.typewriter.cursorChar
    );
  }

  /**
   * 初始化游戏场景
   */
  private initScenes(): void {
    if (!this.engine) return;

    const canvas = this.engine.getCanvas();

    // 创建打字机输入场景
    this.typewriterScene = new TypewriterScene(canvas);

    // 设置完成回调
    this.typewriterScene.onComplete((data) => {
      if (data.type === 'complete' && data.birthday) {
        this.startTransition(data.birthday);
      }
    });
  }

  /**
   * 模拟资源加载
   */
  private async simulateLoading(): Promise<void> {
    const progressBar = document.getElementById('loading-progress');
    const percentText = document.getElementById('loading-percent');

    const totalSteps = 100;
    const delay = 20; // 每步延迟（毫秒）

    for (let i = 0; i <= totalSteps; i++) {
      await new Promise(resolve => setTimeout(resolve, delay));

      if (progressBar) {
        progressBar.style.width = `${i}%`;
      }

      if (percentText) {
        percentText.textContent = `${i}%`;
      }
    }

    // 等待一下让用户看到 100%
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  /**
   * 启动引擎
   */
  private startEngine(): void {
    if (!this.engine) return;

    this.engine.start(
      // 更新回调
      (deltaTime: number) => {
        this.update(deltaTime);
      },
      // 渲染回调
      (ctx: CanvasRenderingContext2D) => {
        this.render(ctx);
      }
    );
  }

  /**
   * 更新逻辑
   */
  private update(deltaTime: number): void {
    // 更新当前场景
    switch (this.currentScene) {
      case 'typewriter':
        if (this.typewriterScene) {
          this.typewriterScene.update(deltaTime);
        }
        break;

      case 'transition':
        if (this.transitionScene) {
          this.transitionScene.update(deltaTime);
        }
        break;

      case 'game':
        // TODO: Implement game scene
        break;

      case 'victory':
        // TODO: Implement victory scene
        break;
    }
  }

  /**
   * 渲染逻辑
   */
  private render(ctx: CanvasRenderingContext2D): void {
    // 渲染当前场景
    switch (this.currentScene) {
      case 'typewriter':
        if (this.typewriterScene) {
          this.typewriterScene.render(ctx);
        }
        break;

      case 'transition':
        if (this.transitionScene) {
          this.transitionScene.render(ctx);
        }
        break;

      case 'game':
        // TODO: Render game scene
        this.renderGameScene(ctx);
        break;

      case 'victory':
        // TODO: Render victory scene
        break;
    }
  }

  /**
   * 开始过渡场景
   */
  private startTransition(birthday: Date): void {
    if (!this.typewriterScene || !this.engine) return;

    const canvas = this.engine.getCanvas();
    const typewriterUI = this.typewriterScene.getUI();

    // 创建过渡场景
    this.transitionScene = new TransitionScene(canvas, typewriterUI, birthday);

    // 设置完成回调
    this.transitionScene.onComplete(() => {
      this.currentScene = 'game';
      debugLog('Transition complete, starting game scene');
    });

    this.currentScene = 'transition';
    debugLog('Starting transition scene');
  }

  /**
   * 渲染游戏场景（临时）
   */
  private renderGameScene(ctx: CanvasRenderingContext2D): void {
    const canvas = this.engine?.getCanvas();
    if (!canvas) return;

    const { width, height } = canvas.getBoundingClientRect();

    // 临时：显示游戏场景占位符
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, width, height * 0.4);

    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, height * 0.5, width, height * 0.5);

    ctx.fillStyle = '#000000';
    ctx.font = '24px "VT323", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('游戏场景即将到来...', width / 2, height / 2);
  }

  /**
   * 清理资源
   */
  public dispose(): void {
    if (this.engine) {
      this.engine.dispose();
      this.engine = null;
    }

    if (this.responsive) {
      this.responsive.dispose();
      this.responsive = null;
    }

    debugLog('Application disposed');
  }
}

// 创建应用实例
let app: Application | null = null;

// DOM 加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    app = new Application();
  });
} else {
  app = new Application();
}

// 导出应用实例（用于调试）
// @ts-ignore
window.__PIXELWORLD__ = app;

// 页面卸载时清理
window.addEventListener('beforeunload', () => {
  if (app) {
    app.dispose();
    app = null;
  }
});
