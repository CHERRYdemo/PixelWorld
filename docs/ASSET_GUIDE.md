# 资源规范文档

> 本文档说明 PixelWorld 项目的图片资源格式、命名规范和目录结构。

## 图片格式

### 首选格式

**WebP** - 现代浏览器支持，文件最小
- 优点：比 PNG 小 30-50%
- 缺点：旧浏览器不支持
- 使用：主要动画帧、精灵图

### 降级格式

**PNG-8** - 兼容性最好
- 优点：所有浏览器支持
- 缺点：文件较大
- 使用：不支持 WebP 时的降级方案

### 格式要求

```typescript
// 图片规格
const IMAGE_SPECS = {
  format: 'WebP / PNG-8',       // 文件格式
  colorDepth: 8,                // 色彩深度（8-bit，256色）
  compression: 'lossless',      // 压缩方式（无损）
  dimensions: 'original',       // 尺寸（原始像素尺寸）
  scale: 'code-handled'         // 缩放（由代码处理）
};

// 色彩配置
const COLOR_CONFIG = {
  palette: '8-bit',             // 8-bit 调色板
  colors: 256,                  // 最大颜色数
  transparency: true,           // 支持透明
  dithering: false              // 禁用抖动
};
```

## 文件命名规范

### 精灵图（Sprites）

```
格式：{name}.png
示例：
- macintosh.png       # 麦金塔机身
- screen.png          # 屏幕边框
- mouse.png           # 鼠标光标
```

### 动画帧（Animation Frames）

```
格式：{scene}_frame{index}.png
示例：
- christmas_frame0.png
- christmas_frame1.png
- christmas_frame2.png
```

### 图标（Icons）

```
格式：{icon-name}-{size}x{size}.png
示例：
- close-16x16.png     # 关闭按钮（16x16）
- menu-24x24.png      # 菜单图标（24x24）
```

### 字体（Fonts）

```
格式：{font-name}.woff2
示例：
- pixel-font.woff2    # 像素字体
- vt323.woff2         # VT323 字体
```

## 资源目录结构

```
public/assets/
├── sprites/              # 精灵图
│   ├── macintosh.png    # 麦金塔机身
│   ├── screen.png       # 屏幕边框
│   └── icons/           # 图标
│       ├── close-16x16.png
│       └── menu-24x24.png
├── animations/          # 动画帧
│   ├── christmas/       # 圣诞场景
│   │   ├── frame0.png
│   │   ├── frame1.png
│   │   └── ...
│   ├── city/            # 城市场景
│   │   ├── frame0.png
│   │   ├── frame1.png
│   │   └── ...
│   └── space/           # 太空场景
│       ├── frame0.png
│       ├── frame1.png
│       └── ...
└── fonts/               # 字体文件
    ├── pixel-font.woff2
    └── vt323.woff2
```

## 图片尺寸规范

### 麦金塔电脑

```
原始尺寸：512 × 512 像素
├── 机身：480 × 400 像素
├── 屏幕：360 × 280 像素
└── 缩放：由代码根据屏幕尺寸调整
```

### 动画场景

```
原始尺寸：360 × 280 像素（与屏幕尺寸一致）
├── 背景层：360 × 280 像素
├── 角色层：根据实际大小
└── 特效层：360 × 280 像素
```

### 图标

```
标准尺寸：16 × 16 像素
可选尺寸：
├── 16 × 16 像素（小图标）
├── 24 × 24 像素（中等图标）
└── 32 × 32 像素（大图标）
```

## 资源加载清单

### 资源清单格式

```typescript
// src/assets/manifest.ts
export const ASSET_MANIFEST = {
  sprites: [
    {
      id: 'macintosh',
      path: '/assets/sprites/macintosh.png',
      type: 'image'
    },
    {
      id: 'screen',
      path: '/assets/sprites/screen.png',
      type: 'image'
    }
  ],

  animations: [
    {
      id: 'christmas',
      path: '/assets/animations/christmas',
      frames: 24,    // 帧数
      fps: 12        // 帧率
    },
    {
      id: 'city',
      path: '/assets/animations/city',
      frames: 30,
      fps: 12
    }
  ],

  fonts: [
    {
      id: 'pixel-font',
      path: '/assets/fonts/pixel-font.woff2',
      type: 'font'
    }
  ]
};
```

## 资源优化建议

### 图片压缩

1. **使用 TinyPNG 或 Squoosh 压缩**
   - 目标：文件大小减少 50-70%
   - 保持：像素完美，无质量损失

2. **选择合适的格式**
   - 照片类：JPEG (质量 80)
   - 图形类：PNG-8 / WebP
   - 动画：GIF / WebP 动画

3. **使用精灵图**
   - 合并小图标减少请求
   - 使用 CSS 或 JS 切片

### 懒加载策略

```typescript
// 分组加载
const LOAD_STRATEGY = {
  priority: [
    'macintosh',  // 最高优先级
    'screen',     // 核心资源
    'pixel-font'  // 字体
  ],
  lazy: [
    'christmas',  // 按需加载
    'city',
    'space'
  ]
};

// 预加载下一场景
async preloadNextScene(currentScene: string): Promise<void> {
  const nextScene = getNextSceneId(currentScene);
  await assetLoader.loadAssets(nextScene);
}
```

### 缓存策略

```typescript
// HTTP 缓存头
Cache-Control: public, max-age=31536000, immutable

// Service Worker 缓存
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('pixel-world-v1').then((cache) => {
      return cache.addAll([
        '/assets/sprites/macintosh.png',
        '/assets/sprites/screen.png',
        // ...
      ]);
    })
  );
});
```

## 资源检查清单

### 上传前检查

- [ ] 所有图片已压缩优化
- [ ] 文件命名符合规范
- [ ] 文件格式正确（WebP/PNG）
- [ ] 色彩深度为 8-bit
- [ ] 透明背景正确
- [ ] 尺寸符合规范
- [ ] 已添加到资源清单

### 性能检查

- [ ] 单个图片 < 100KB
- [ ] 总资源 < 500KB
- [ ] 加载时间 < 2s (4G)
- [ ] 压缩率 > 50%

## 工具推荐

### 像素艺术编辑

- **Aseprite** - 专业像素艺术编辑器（付费）
- **Piskel** - 在线像素艺术编辑器（免费）
- **GraphicsGale** - Windows 像素艺术工具（免费）

### 图片压缩

- **Squoosh** - Google 图片压缩工具
- **TinyPNG** - 在线 PNG 压缩
- **ImageOptim** - Mac 图片优化工具

### 格式转换

- **CloudConvert** - 在线格式转换
- **XnConvert** - 批量图片转换
- **FFmpeg** - 动画转视频帧

## 常见问题

### Q: 为什么选择 WebP 而不是 PNG？

**A**: WebP 文件更小，质量相同。现代浏览器都支持 WebP，旧浏览器可以降级到 PNG。

### Q: 如何处理不支持 WebP 的浏览器？

**A**: 使用 `<picture>` 标签或 JavaScript 检测支持：

```html
<picture>
  <source srcset="image.webp" type="image/webp">
  <img src="image.png" alt="Fallback">
</picture>
```

### Q: 动画帧太多怎么办？

**A**: 考虑以下优化：
1. 减少帧数（降低帧率）
2. 使用帧差分（只存储变化部分）
3. 使用视频格式（WebM VP8/VP9）

### Q: 如何减少首次加载时间？

**A**: 优化策略：
1. 懒加载非关键资源
2. 使用 CDN 加速
3. 启用 HTTP 压缩（gzip/brotli）
4. 预加载关键资源

---

**文档版本**：1.0.0
**最后更新**：2026-04-28
