// PixelWorld - Configuration

/**
 * 应用程序配置
 */
export const CONFIG = {
  // 应用信息
  app: {
    name: 'PixelWorld',
    version: '1.0.0',
    description: '像素麦金塔动态屏保'
  },

  // Canvas 配置
  canvas: {
    id: 'game-canvas',
    backgroundColor: '#5C94FC', // Mario sky blue
    pixelPerfect: true,        // 像素完美渲染
    imageSmoothing: false,     // 禁用图像平滑
  },

  // 性能配置
  performance: {
    targetFPS: 60,             // 目标帧率（桌面）
    mobileFPS: 30,             // 目标帧率（移动）
    maxDPR: 2,                 // 最大设备像素比（移动端）
    enableObjectPool: true,    // 启用对象池
  },

  // 渲染配置
  render: {
    scale: 2,                  // 精灵图缩放倍数
    integerCoordinates: true,  // 使用整数坐标
    lazyLoading: true,         // 懒加载资源
  },

  // 响应式断点
  breakpoints: {
    mobile: 768,
    tablet: 1024,
    desktop: 1440,
  },

  // 尺寸配置
  sizes: {
    mobile: { width: 320, height: 480 },
    tablet: { width: 768, height: 1024 },
    desktop: { width: 1024, height: 768 },
  },

  // 动画配置
  animation: {
    defaultFPS: 12,           // 默认动画帧率
    transitionDuration: 500,  // 场景切换时长（ms）
  },

  // 打字机配置
  typewriter: {
    speed: 15,                // 每秒字符数
    cursorBlinkSpeed: 5,      // 光标每秒闪烁次数
    fontFamily: '"VT323", monospace',
    fontSize: 32,
    lineHeight: 1.5,
    color: '#00FF00',         // 文字颜色
    cursorChar: '█',          // 光标字符

    // 8-bit pixel art colors - Super Mario Style!
    colors: {
      body: '#E52521',           // Mario red (body)
      bodyHighlight: '#FF9999', // Light red highlight
      bodyShadow: '#8B0000',     // Dark red shadow
      keyBase: '#FBD000',        // Coin gold (keys)
      keyHighlight: '#FFF000',   // Bright gold highlight
      keyShadow: '#C68C00',      // Dark gold shadow
      keyText: '#E52521',        // Mario red text
      paper: '#FCF8F0',          // Cloud white paper
      paperShadow: '#E8E0D0',    // Light shadow
      accent: '#00A800',         // Luigi green accent
      metal: '#00A8F8',          // Sky blue metal (Mario overalls)
    },

    // Pixel art settings
    pixelSize: 4,              // Size of "pixels" for drawing
    enableNoise: true,         // Add paper texture noise
    keyShape: 'circle',        // 'circle' or 'hexagon'
  },

  // 资源路径
  paths: {
    sprites: '/assets/sprites',
    animations: '/assets/animations',
    fonts: '/assets/fonts',
  },

  // 调试配置
  debug: {
    enabled: false,           // 是否启用调试模式
    showFPS: false,           // 显示帧率
    showBounds: false,        // 显示边界框
    logEvents: false,         // 记录事件
  },
};

/**
 * 场景配置
 */
export const SCENE_CONFIG = {
  // 圣诞场景
  christmas: {
    id: 'christmas',
    name: 'Christmas Scene',
    path: '/assets/animations/christmas',
    frames: 24,
    fps: 12,
  },

  // 城市场景
  city: {
    id: 'city',
    name: 'City Night Scene',
    path: '/assets/animations/city',
    frames: 30,
    fps: 12,
  },

  // 太空场景
  space: {
    id: 'space',
    name: 'Space Scene',
    path: '/assets/animations/space',
    frames: 20,
    fps: 12,
  },
};

/**
 * 麦金塔配置
 */
export const MAC_CONFIG = {
  // 原始尺寸（像素）
  originalWidth: 512,
  originalHeight: 512,

  // 屏幕尺寸
  screenWidth: 360,
  screenHeight: 280,

  // 颜色
  colors: {
    body: '#E8E8E0',           // 米灰色机身
    shadow: '#C0C0B8',         // 深灰色阴影
    highlight: '#F8F8F0',      // 浅灰色高光
    screen: '#000000',         // 黑色屏幕
    screenBorder: '#808080',   // 屏幕边框
  },

  // 缩放配置
  minScale: 0.5,              // 最小缩放
  maxScale: 2.0,              // 最大缩放
  defaultScale: 1.0,          // 默认缩放
};

/**
 * 性能目标
 */
export const PERFORMANCE_TARGETS = {
  firstLoad: '< 2s',           // 首次加载时间（4G）
  frameRate: 60,               // 桌面端帧率
  mobileFrameRate: 30,         // 移动端帧率
  bundleSize: '< 500KB',       // 压缩后包大小
  memory: '< 50MB',            // 内存占用
};

/**
 * 工具函数
 */

/**
 * 获取当前设备类型
 */
export function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  const width = window.innerWidth;

  if (width < CONFIG.breakpoints.mobile) {
    return 'mobile';
  } else if (width < CONFIG.breakpoints.tablet) {
    return 'tablet';
  } else {
    return 'desktop';
  }
}

/**
 * 获取目标帧率
 */
export function getTargetFPS(): number {
  const deviceType = getDeviceType();
  return deviceType === 'mobile' ? CONFIG.performance.mobileFPS : CONFIG.performance.targetFPS;
}

/**
 * 获取设备像素比（限制最大值）
 */
export function getSafeDPR(): number {
  const dpr = window.devicePixelRatio || 1;
  const deviceType = getDeviceType();

  // 移动端限制 DPR 为 2
  if (deviceType === 'mobile') {
    return Math.min(dpr, CONFIG.performance.maxDPR);
  }

  return dpr;
}

/**
 * 获取画布尺寸
 */
export function getCanvasSize(): { width: number; height: number } {
  const deviceType = getDeviceType();
  return CONFIG.sizes[deviceType];
}

/**
 * 是否为移动设备
 */
export function isMobile(): boolean {
  return getDeviceType() === 'mobile';
}

/**
 * 是否为触摸设备
 */
export function isTouchDevice(): boolean {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/**
 * 调试日志
 */
export function debugLog(message: string, ...args: any[]): void {
  if (CONFIG.debug.enabled) {
    console.log(`[PixelWorld] ${message}`, ...args);
  }
}

/**
 * 错误日志
 */
export function errorLog(message: string, error?: any): void {
  console.error(`[PixelWorld Error] ${message}`, error);
}
