# PixelWorld - 项目提示词文档

> 本文档供 AI 助手和开发者使用，说明 PixelWorld 项目的整体要求和技术规范。

## 项目概述

**PixelWorld** 是一个类似 macOS "Mac Plus" 屏保的像素风格动态网页。用户可以在浏览器中看到经典的麦金塔电脑，屏幕内播放各种像素动画，并与页面元素进行交互。

### 核心特性
- 🖥️ 经典麦金塔电脑外观（米色机身 + 黑色屏幕）
- 🎨 多种像素动画场景（圣诞、城市夜景、太空等）
- 👆 用户交互支持（点击、触摸屏幕元素）
- 📱 多端适配（移动端 + 桌面端）
- ⚡ 快速加载（< 2秒 on 4G）
- 🔧 易扩展（模块化架构）

## UI 风格要求

### 色彩方案
```
麦金塔机身：
- 主色：#E8E8E0（米灰白色）
- 阴影：#C0C0B8（深灰色）
- 高光：#F8F8F0（浅灰色）

屏幕区域：
- 背景色：#000000（纯黑）
- 文字色：#00FF00（绿色终端）或 #FFFFFF（白色）

像素动画：
- 8-bit 调色板（256色）
- 温馨、柔和的色彩过渡
```

### 像素密度
- **基础像素比例**：2x pixel scale
- **渲染模式**：像素完美（禁用图像平滑）
- **动画帧率**：12-15 fps（像素风格经典帧率）

### 字体
- **主字体**：8-bit 像素字体（如 "Press Start 2P"、"VT323"）
- **字号**：16px - 24px（屏幕显示）
- **样式**：无衬线、等宽

### 整体氛围
- **复古感**：80年代 Macintosh 风格
- **温馨**：柔和的色彩、缓慢的动画
- **简洁**：界面元素最小化、聚焦屏幕内容
- **精致**：像素完美的渲染、流畅的动画

## 运行平台

### 目标平台
- **主要平台**：Web 浏览器
- **设备支持**：移动端 + 桌面端

### 支持浏览器
```
移动端：
- iOS Safari 12+
- Android Chrome 8+
- 微信内置浏览器

桌面端：
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
```

### 网络环境
- **移动网络**：4G LTE
- **桌面宽带**：≥ 10 Mbps
- **加载目标**：首次加载 < 2秒（4G 环境）

### 屏幕适配
```
断点策略：
- Mobile:  < 768px  (320×480 - iPhone SE)
- Tablet:  < 1024px (768×1024 - iPad)
- Desktop: ≥ 1024px (1024×768 - Desktop)

DPR 处理：
- 桌面端：使用实际 DPR（1-3）
- 移动端：限制 DPR 最大为 2（性能优化）
```

## 技术规范

### 技术栈
```
前端框架：HTML5 Canvas API + Vanilla JavaScript + TypeScript
构建工具：Vite 5.x
语言：TypeScript 5.x
部署平台：Vercel / Netlify
```

### 核心依赖
- **零运行时依赖**：不使用 React/Vue/PixiJS 等框架
- **原生 Canvas API**：最佳性能和最小包大小
- **TypeScript**：类型安全和开发体验

### 性能要求
```typescript
// 性能目标
const PERFORMANCE_TARGETS = {
  firstLoad: '< 2s',        // 首次加载时间（4G网络）
  frameRate: '60fps',       // 桌面端帧率
  mobileFrameRate: '30fps', // 移动端帧率
  bundleSize: '< 500KB',    // 压缩后包大小
  memory: '< 50MB'          // 内存占用
};

// 渲染优化
const RENDER_CONFIG = {
  pixelPerfect: true,       // 像素完美渲染
  imageSmoothing: false,    // 禁用图像平滑
  integerCoordinates: true, // 使用整数坐标
  spriteScale: 2            // 精灵图缩放倍数
};
```

### 包大小限制
```
首次加载：< 500KB（gzip 压缩后）
├── HTML:     ~5KB
├── CSS:      ~10KB
├── JS:       ~200KB
└── 资源：    ~285KB（懒加载）
```

## 功能模块

### 1. 麦金塔电脑本体
**文件**：`src/entities/Macintosh.ts`

**职责**：
- 绘制麦金塔电脑外观（机身、屏幕、logo）
- 管理屏幕区域的坐标和尺寸
- 响应式缩放适配

**关键属性**：
```typescript
class Macintosh {
  x: number;              // 屏幕位置 X
  y: number;              // 屏幕位置 Y
  width: number;          // 机身宽度
  height: number;         // 机身高度
  screenWidth: number;    // 屏幕区域宽度
  screenHeight: number;   // 屏幕区域高度
  scale: number;          // 缩放比例
}
```

### 2. 屏幕动画系统
**文件**：`src/entities/Screen.ts`

**职责**：
- 管理当前播放的动画场景
- 场景切换过渡效果
- 裁剪超出屏幕的内容

**关键方法**：
```typescript
class Screen {
  loadScene(scene: AnimationScene): void;      // 加载场景
  switchScene(sceneId: string): Promise<void>; // 切换场景
  update(deltaTime: number): void;             // 更新动画
  render(ctx: CanvasRenderingContext2D): void; // 渲染屏幕
}
```

### 3. 交互系统
**文件**：`src/input/InputManager.ts`

**职责**：
- 统一鼠标和触摸事件处理
- 坐标转换（屏幕 → Canvas）
- 点击检测和事件分发

**支持事件**：
```typescript
type EventType =
  | 'click'       // 点击
  | 'mousedown'   // 鼠标按下
  | 'mouseup'     // 鼠标抬起
  | 'touchstart'  // 触摸开始
  | 'touchend'    // 触摸结束
  | 'drag'        // 拖拽;
```

### 4. 场景管理
**文件**：`src/scenes/SceneBase.ts`

**职责**：
- 动画场景基类
- 场景生命周期管理
- 场景间数据传递

**生命周期**：
```typescript
class SceneBase {
  onLoad(): void;                    // 场景加载
  onUpdate(deltaTime: number): void; // 每帧更新
  onRender(ctx: CanvasRenderingContext2D): void; // 渲染
  onExit(): void;                    // 场景退出
}
```

## 扩展指南

### 添加新的动画场景

**步骤**：
1. 在 `src/scenes/` 创建新场景类
2. 继承 `SceneBase` 基类
3. 实现场景的 `onLoad`、`onUpdate`、`onRender` 方法
4. 在 `src/config.ts` 注册场景

**示例**：
```typescript
// src/scenes/MyCustomScene.ts
import { SceneBase } from './SceneBase';

export class MyCustomScene extends SceneBase {
  onLoad(): void {
    // 加载资源
    // 初始化状态
  }

  onUpdate(deltaTime: number): void {
    // 更新动画状态
  }

  onRender(ctx: CanvasRenderingContext2D): void {
    // 渲染场景
  }
}
```

### 添加新的 UI 组件

**步骤**：
1. 在 `src/ui/` 创建新组件类
2. 继承 `UIElement` 基类
3. 实现组件的渲染和交互逻辑
4. 在场景中注册组件

**示例**：
```typescript
// src/ui/Button.ts
import { UIElement } from '../entities/UIElement';

export class Button extends UIElement {
  render(ctx: CanvasRenderingContext2D): void {
    // 绘制按钮
  }

  onClick(): void {
    // 点击处理
  }
}
```

### 添加新的交互事件

**步骤**：
1. 在 `src/input/InputManager.ts` 注册新事件
2. 实现坐标转换和检测逻辑
3. 在组件中绑定事件处理

## 注意事项

### 像素完美渲染
```typescript
// 必须禁用图像平滑
ctx.imageSmoothingEnabled = false;
ctx.webkitImageSmoothingEnabled = false;
ctx.mozImageSmoothingEnabled = false;

// 使用整数坐标
const x = Math.floor(position.x);
const y = Math.floor(position.y);
ctx.drawImage(image, x, y);
```

### 移动端优先
- 响应式设计，优先考虑移动端体验
- 触摸事件优先，鼠标事件兼容
- 性能优化，降低移动端资源消耗

### 性能优化
```typescript
// 对象池：复用对象，避免频繁创建销毁
class ObjectPool<T> {
  acquire(factory: () => T): T;
  release(obj: T): void;
}

// 懒加载：按需加载资源
async loadSceneAssets(sceneId: string): Promise<void>;

// 节流：降低非关键元素更新频率
if (frameCount % 2 === 0) {
  // 每2帧更新一次
}
```

### 错误处理
```typescript
// 资源加载失败
try {
  await assetLoader.loadAssets(manifest);
} catch (error) {
  console.error('Resource load failed:', error);
  // 显示友好的错误提示
}

// Canvas 不可用
if (!canvas.getContext) {
  alert('Your browser does not support Canvas');
}
```

## 开发工作流

### 启动开发服务器
```bash
npm run dev
```

### 类型检查
```bash
npm run type-check
```

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 相关资源

### 设计参考
- [Mac Plus Screensaver](https://www.youtube.com/watch?v=yourvideo)
- [Pixel Art Tutorials](https://www.2dgameartguru.com/)
- [8-bit Color Palette](https://lospec.com/palette-list)

### 技术文档
- [Canvas API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Vite Documentation](https://vitejs.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### 工具
- [Piskel - Pixel Art Editor](https://www.piskelapp.com/)
- [Aseprite - Pixel Art Studio](https://www.aseprite.org/)
- [TinyPNG - Image Compressor](https://tinypng.com/)

---

**文档版本**：1.0.0
**最后更新**：2026-04-28
**维护者**：PixelWorld Team
