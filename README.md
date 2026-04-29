# PixelWorld - 像素麦金塔动态屏保

> 一个类似 macOS "Mac Plus" 屏保的像素风格网页，支持移动端和桌面端访问。

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)

## ✨ 特性

- 🖥️ **经典麦金塔**：还原 80 年代 Macintosh Plus 电脑外观
- 🎨 **像素动画**：多种精美的像素动画场景
- 👆 **交互支持**：点击/触摸屏幕元素进行交互
- 📱 **多端适配**：完美支持移动端和桌面端
- ⚡ **快速加载**：2秒内完成首次加载
- 🔧 **易于扩展**：模块化架构，轻松添加新场景

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:3000` 查看效果。

### 构建生产版本

```bash
npm run build
```

构建产物在 `dist/` 目录。

### 预览生产版本

```bash
npm run preview
```

## 📁 项目结构

```
pixelWorld/
├── public/              # 静态资源
│   ├── index.html       # 主页面
│   └── assets/          # 图片、字体等
├── src/
│   ├── core/            # 核心模块
│   ├── entities/        # 实体类
│   ├── scenes/          # 动画场景
│   ├── ui/              # UI 组件
│   ├── input/           # 输入处理
│   ├── utils/           # 工具函数
│   └── styles/          # 样式文件
├── docs/                # 项目文档
└── package.json
```

## 🛠️ 技术栈

- **前端**：HTML5 Canvas + TypeScript
- **构建**：Vite 5.x
- **部署**：Vercel / Netlify

## 📱 浏览器支持

| 浏览器 | 版本 |
|--------|------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |
| iOS Safari | 12+ |
| Android Chrome | 8+ |

## 🎯 开发指南

### 添加新的动画场景

1. 在 `src/scenes/` 创建新场景类：

```typescript
import { SceneBase } from './SceneBase';

export class MyScene extends SceneBase {
  onLoad(): void {
    // 初始化逻辑
  }

  onUpdate(deltaTime: number): void {
    // 更新逻辑
  }

  onRender(ctx: CanvasRenderingContext2D): void {
    // 渲染逻辑
  }
}
```

2. 在 `src/config.ts` 注册场景。

详细指南请参考 [docs/PROJECT_BRIEF.md](./docs/PROJECT_BRIEF.md)。

## 📚 文档

- [项目提示词文档](./docs/PROJECT_BRIEF.md) - 供 AI 和开发者使用
- [实现计划](./docs/IMPLEMENTATION.md) - 架构设计和实现细节
- [API 文档](./docs/API.md) - 核心 API 接口
- [资源规范](./docs/ASSET_GUIDE.md) - 图片资源格式要求

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

## 📄 许可证

[MIT License](LICENSE)

## 🙏 致谢

- macOS "Mac Plus" 屏幕保护程序
- Canvas API 和像素艺术社区

---

**Made with ❤️ by PixelWorld Team**
