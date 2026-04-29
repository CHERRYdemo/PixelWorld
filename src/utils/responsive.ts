// PixelWorld - Responsive Utilities

import { CONFIG, getCanvasSize, debugLog } from '../config.js';

/**
 * 响应式管理器
 * 处理不同设备和屏幕尺寸的适配
 */
export class ResponsiveManager {
  private currentDeviceType: 'mobile' | 'tablet' | 'desktop';
  private callbacks: Set<() => void> = new Set();

  constructor() {
    this.currentDeviceType = this.getDeviceType();
    this.setupResizeListener();
  }

  /**
   * 设置窗口调整监听
   */
  private setupResizeListener(): void {
    let resizeTimeout: number | null = null;

    window.addEventListener('resize', () => {
      // 防抖处理
      if (resizeTimeout !== null) {
        clearTimeout(resizeTimeout);
      }

      resizeTimeout = window.setTimeout(() => {
        const newDeviceType = this.getDeviceType();

        // 设备类型改变时触发回调
        if (newDeviceType !== this.currentDeviceType) {
          this.currentDeviceType = newDeviceType;
          this.notifyCallbacks();
          debugLog('Device type changed', newDeviceType);
        }

        resizeTimeout = null;
      }, 250);
    });
  }

  /**
   * 通知所有回调
   */
  private notifyCallbacks(): void {
    this.callbacks.forEach(callback => callback());
  }

  /**
   * 注册尺寸变化回调
   */
  public onResize(callback: () => void): void {
    this.callbacks.add(callback);
  }

  /**
   * 移除尺寸变化回调
   */
  public offResize(callback: () => void): void {
    this.callbacks.delete(callback);
  }

  /**
   * 获取当前设备类型
   */
  public getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
    return this.currentDeviceType;
  }

  /**
   * 是否为移动设备
   */
  public isMobile(): boolean {
    return this.currentDeviceType === 'mobile';
  }

  /**
   * 是否为平板设备
   */
  public isTablet(): boolean {
    return this.currentDeviceType === 'tablet';
  }

  /**
   * 是否为桌面设备
   */
  public isDesktop(): boolean {
    return this.currentDeviceType === 'desktop';
  }

  /**
   * 获取画布尺寸
   */
  public getCanvasSize(): { width: number; height: number } {
    return getCanvasSize();
  }

  /**
   * 获取缩放比例
   */
  public getScale(): number {
    const deviceType = this.getDeviceType();

    switch (deviceType) {
      case 'mobile':
        return 0.6;
      case 'tablet':
        return 0.8;
      case 'desktop':
        return 1.0;
      default:
        return 1.0;
    }
  }

  /**
   * 计算适配的坐标和尺寸
   */
  public adaptPosition(
    originalX: number,
    originalY: number,
    originalWidth: number,
    originalHeight: number
  ): {
    x: number;
    y: number;
    width: number;
    height: number;
  } {
    const canvasSize = this.getCanvasSize();
    const scale = this.getScale();

    const width = originalWidth * scale;
    const height = originalHeight * scale;
    const x = (canvasSize.width - width) / 2;
    const y = (canvasSize.height - height) / 2;

    return { x, y, width, height };
  }

  /**
   * 销毁管理器
   */
  public dispose(): void {
    this.callbacks.clear();
  }
}

/**
 * 像素工具类
 * 处理像素完美渲染相关的计算
 */
export class PixelUtils {
  /**
   * 将浮点数转换为整数（避免亚像素渲染）
   */
  public static toInteger(value: number): number {
    return Math.floor(value);
  }

  /**
   * 缩放尺寸
   */
  public static scaleSize(width: number, height: number, scale: number): {
    width: number;
    height: number;
  } {
    return {
      width: this.toInteger(width * scale),
      height: this.toInteger(height * scale),
    };
  }

  /**
   * 计算居中位置
   */
  public static centerPosition(
    containerWidth: number,
    containerHeight: number,
    itemWidth: number,
    itemHeight: number
  ): { x: number; y: number } {
    return {
      x: this.toInteger((containerWidth - itemWidth) / 2),
      y: this.toInteger((containerHeight - itemHeight) / 2),
    };
  }

  /**
   * 保持比例缩放以适应容器
   */
  public static scaleToFit(
    originalWidth: number,
    originalHeight: number,
    maxWidth: number,
    maxHeight: number
  ): {
    scale: number;
    width: number;
    height: number;
  } {
    const scaleX = maxWidth / originalWidth;
    const scaleY = maxHeight / originalHeight;
    const scale = Math.min(scaleX, scaleY);

    const width = this.toInteger(originalWidth * scale);
    const height = this.toInteger(originalHeight * scale);

    return { scale: Math.floor(scale), width, height };
  }

  /**
   * 保持比例缩放以填充容器
   */
  public static scaleToFill(
    originalWidth: number,
    originalHeight: number,
    containerWidth: number,
    containerHeight: number
  ): {
    scale: number;
    width: number;
    height: number;
    x: number;
    y: number;
  } {
    const scaleX = containerWidth / originalWidth;
    const scaleY = containerHeight / originalHeight;
    const scale = Math.max(scaleX, scaleY);

    const width = this.toInteger(originalWidth * scale);
    const height = this.toInteger(originalHeight * scale);

    const x = this.toInteger((containerWidth - width) / 2);
    const y = this.toInteger((containerHeight - height) / 2);

    return { scale: Math.floor(scale), width, height, x, y };
  }
}

/**
 * 触摸工具类
 * 判断是否为触摸设备
 */
export class TouchUtils {
  private static isTouchDevice: boolean | null = null;

  /**
   * 检测是否为触摸设备
   */
  public static isTouch(): boolean {
    if (this.isTouchDevice === null) {
      this.isTouchDevice =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-ignore
        navigator.msMaxTouchPoints > 0;
    }

    return this.isTouchDevice;
  }

  /**
   * 获取触摸点坐标
   */
  public static getTouchPosition(
    touch: Touch | MouseEvent,
    canvas: HTMLCanvasElement
  ): { x: number; y: number } {
    const rect = canvas.getBoundingClientRect();

    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    };
  }

  /**
   * 转换触摸事件为统一格式
   */
  public static normalizeEvent(
    event: TouchEvent | MouseEvent
  ): { x: number; y: number; type: string } {
    if (event instanceof MouseEvent) {
      return {
        x: event.clientX,
        y: event.clientY,
        type: event.type,
      };
    } else if (event instanceof TouchEvent) {
      const touch = event.touches[0] || event.changedTouches[0];
      return {
        x: touch.clientX,
        y: touch.clientY,
        type: event.type,
      };
    }

    return { x: 0, y: 0, type: '' };
  }
}

/**
 * 屏幕方向工具类
 */
export class OrientationUtils {
  /**
   * 获取当前屏幕方向
   */
  public static getOrientation(): 'portrait' | 'landscape' {
    return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
  }

  /**
   * 是否为竖屏
   */
  public static isPortrait(): boolean {
    return this.getOrientation() === 'portrait';
  }

  /**
   * 是否为横屏
   */
  public static isLandscape(): boolean {
    return this.getOrientation() === 'landscape';
  }

  /**
   * 监听屏幕方向变化
   */
  public static onOrientationChange(callback: () => void): void {
    window.addEventListener('resize', callback);
    window.addEventListener('orientationchange', callback);
  }

  /**
   * 移除屏幕方向变化监听
   */
  public static offOrientationChange(callback: () => void): void {
    window.removeEventListener('resize', callback);
    window.removeEventListener('orientationchange', callback);
  }
}
