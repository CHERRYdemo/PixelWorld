# 简易版游戏流程描述
1. 整体页面仿照像素游戏的UI风格；游戏交互类似与超级马里奥一样的，前进，跳跃过障碍物。
2. 页面上慢慢出现一台方块像素拼成的老式打字机，打字机键盘部分，只有数字，英文的标点.，和一个删除按钮，一个完成按钮；
3. 打字机上方是一张纸，上面写：’请输入诞生日：xxxx.xx.xx‘，’xxxx.xx.xx‘分别对应年月日；
4. 用户点打字机上的数字，依次替换纸上的 ’xxxx.xx.xx‘ 部分；点英文的标点.，切换到月，日的输入；点删除则清楚年月日所有内容，等用户重新输入；
5. 输入完成后点完成按钮，页面上除了年月日的其他元素，全都缓慢消失，变成我后续描述的背景动画；年月日的数字变换成一个小人，可以用👧代替；
6. 背景动画依旧为像素游戏的风格，上方为天空区域，中间是小人前进的道路，下发是按钮区域，有向上，向右的按钮，用户可以点按钮，操作小人前进，和向上跳；
7. 天空区域，模仿太阳右边升起，左边降落的弧形轨迹运动，让太阳和月亮，一替一个的慢慢右升左落；
8. 人物固定在中间偏左的位置，随着前进，道路上的障碍物向人物靠近，人物可通过跳过，跨过障碍物；
9. 障碍物依次为 🌱，⛰，🌊，📚，终点为🚪🚩；
10. 到达终点后，地面部分和障碍物都消失，屏幕上显示文案：
🎉恭喜您地球online第xx关闯关成功🎉
🎂愿您岁岁平安，事事顺遂，生日快乐🎂
11. 其中’第xx关’的xx为年龄，使用前面填写的出生年份计算得到的年龄；

---

# 技术实现详细设计

## 技术栈与架构
- **TypeScript 5.3+** + **Canvas API**：原生渲染，无框架依赖
- **Vite 5.x**：构建工具
- **模块化架构**：Engine、Scene、Entity、Input 分层设计

```
src/
├── core/Engine.ts              # 渲染引擎（已有）
├── scenes/
│   ├── TypewriterScene.ts     # 打字机输入场景
│   ├── TransitionScene.ts     # 数字变形过渡
│   ├── GameScene.ts           # 游戏主场景
│   └── VictoryScene.ts        # 胜利场景
├── entities/
│   ├── Player.ts              # 小人角色
│   ├── Obstacle.ts            # 障碍物
│   └── CelestialBody.ts       # 日月天体
├── input/InputManager.ts      # 输入管理
└── ui/
    ├── TypewriterUI.ts        # 打字机UI组件
    └── VirtualDpad.ts         # 虚拟方向键
```

---

## Phase 2: 打字机输入场景

### UI 结构
```
┌─────────────────────────────────────┐
│  ┌───────────────────────────────┐  │
│  │   纸张区域                     │  │
│  │   请输入诞生日：               │  │
│  │   ▢▢▢▢ . ▢▢ . ▢▢             │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │  1 2 3   4 5 6   7 8 9        │  │
│  │  .  0     ⌫    ✓              │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

### 输入逻辑
- **数字按钮**：在当前字段输入数字
  - 支持单数字输入（如月份输入"2"或"02"都可以）
  - 不自动补零，等用户自己输入完整
  - 字段满了之后继续输入则覆盖最旧的数字
  - **自动切换字段**：
    - 输入4位年份数字后，自动切换到月份输入
    - 输入2位月份数字后，自动切换到日期输入
    - 日期输入完成后不自动切换，等待用户点击完成按钮

- **点号按钮 (.)**：切换到下一个字段并自动补零
  - 年 → 月 → 日 → 年（循环）
  - 当前字段只有1位数字时，自动补零到2位（如"2" → "02"）
  - 年份不足4位时，自动补零到4位（如"199" → "1990"）
  - 不验证当前字段，允许任意切换

- **删除按钮 (⌫)**：清空所有字段（年、月、日全部重置）

- **完成按钮 (✓)**：
  - 验证日期有效性
  - 若无效，显示错误提示（不阻止继续输入）
  - 若有效，进入 Phase 3

### 边界情况处理
| 场景 | 处理方式 |
|------|---------|
| 年份 < 1900 | 提示"年份不能早于1900年" |
| 年份 > 当前年 | 提示"年份不能晚于今年" |
| 月份 < 1 或 > 12 | 提示"月份无效" |
| 日期超出当月天数 | 提示"该月没有这一天" |
| 闰年2月29日 | 根据年份判断是否有效 |

### 数据结构
```typescript
interface BirthdayInput {
  year: string;      // 
  month: string;     // "6" 或 "06" -> 显示 "6"
  day: string;       // "5" 或 "05" -> 显示 "5"
  currentField: ‘year’ | ‘month’ | ‘day’;
}

// 格式化显示：保持用户输入的原样
function formatDisplay(input: BirthdayInput): string {
  return `${input.year}.${input.month}.${input.day}`;
}
```

---

## Phase 3: 数字变形过渡

### 动画流程
1. **打字机淡出**（800ms）：
   - 键盘部分下沉淡出
   - 纸张区域缩小至屏幕中央

2. **数字粒子化**（600ms）：
   - 年月日数字分解为像素粒子
   - 粒子扩散成云状

3. **粒子重组**（400ms）：
   - 粒子聚拢成小人形状（👧）
   - 小人从粒子中显现

4. **背景展开**（600ms）：
   - 天空从上往下展开
   - 地面从底部升起

### 技术实现
```typescript
class MorphAnimation {
  // 1. 将文本渲染到离屏Canvas，提取像素点
  explodeToParticles(text: string): Particle[] {
    const offscreen = new OffscreenCanvas(200, 50);
    const ctx = offscreen.getContext(‘2d’);
    ctx.fillText(text, 0, 0);

    const imageData = ctx.getImageData(0, 0, 200, 50);
    const particles = [];

    // 每个非透明像素转为粒子
    for (let y = 0; y < 50; y++) {
      for (let x = 0; x < 200; x++) {
        const alpha = imageData.data[(y * 200 + x) * 4 + 3];
        if (alpha > 0) {
          particles.push(new Particle(x, y));
        }
      }
    }
    return particles;
  }

  // 2. 粒子移动到目标位置（小人形状）
  morphToPlayer(particles: Particle[], playerSprite: Sprite) {
    const targetPositions = playerSprite.getPixelPositions();
    particles.forEach((p, i) => {
      p.target = targetPositions[i];
      p.easing = ‘easeInOutCubic’;
    });
  }
}
```

---

## Phase 4: 游戏主场景

### 场景布局
```
┌─────────────────────────────────────┐
│     天空区域 (40%)                   │
│     ☀️/🌙 日月交替                    │
├─────────────────────────────────────┤
│     游戏区域 (50%)                   │
│  👧      🌱    ⛰️   🌊   📚   🚪🚩   │
│  (固定)   (障碍物向左移动)            │
├─────────────────────────────────────┤
│     按钮区域 (10%)                   │
│     [↑ 跳跃]      [→ 前进]           │
└─────────────────────────────────────┘
```

### 角色控制
```typescript
class Player {
  position: Vector2;     // 固定在屏幕 x=25%
  velocity: Vector2;
  state: ‘idle’ | ‘running’ | ‘jumping’;

  jump() {
    if (this.isOnGround()) {
      this.velocity.y = -12;  // 跳跃力度
      this.state = ‘jumping’;
    }
  }

  update() {
    // 重力
    this.velocity.y += 0.6;
    this.position.y += this.velocity.y;

    // 地面碰撞
    if (this.position.y >= GROUND_LEVEL) {
      this.position.y = GROUND_LEVEL;
      this.velocity.y = 0;
      this.state = ‘running’;
    }
  }
}
```

### 障碍物系统（无失败判定）
```typescript
class Obstacle {
  type: ‘seedling’ | ‘mountain’ | ‘wave’ | ‘books’ | ‘door’;
  x: number;          // 从屏幕右侧进入
  y: number;          // 固定在地面上
  width: number;
  height: number;
  speed: number;      // 向左移动速度
  isBlocking: boolean; // 是否阻挡玩家
}

// 障碍物生成顺序（固定）
const OBSTACLE_SEQUENCE = [
  ‘🌱’,   // 幼苗 - 低矮
  ‘⛰️’,   // 山 - 高
  ‘🌊’,   // 波浪 - 中等
  ‘📚’,   // 书堆 - 中等
  ‘🚪🚩’  // 终点
];
```

### 碰撞检测（阻挡而非死亡）
```typescript
function checkCollision(player: Player, obstacle: Obstacle): boolean {
  // AABB碰撞检测
  return (
    player.x < obstacle.x + obstacle.width &&
    player.x + player.width > obstacle.x &&
    player.y < obstacle.y + obstacle.height &&
    player.y + player.height > obstacle.y
  );
}

function handleCollision(player: Player, obstacle: Obstacle) {
  if (checkCollision(player, obstacle)) {
    // 不是死亡，而是停在障碍物前
    player.velocity.x = 0;

    // 调整位置到障碍物左侧
    player.x = obstacle.x - player.width - 2;

    // 显示提示（可选）
    showHint("点击跳跃按钮跳过！");
  }
}
```

**重要**：不会 GAME OVER，只是等待玩家操作跳跃

### 天空系统（日月交替）
```typescript
class CelestialSystem {
  cycleDuration: number = 20000; // 20秒一个周期
  sunPosition: Vector2;
  moonPosition: Vector2;

  update(time: number) {
    // 计算当前周期进度 (0 ~ 1)
    const progress = (time % this.cycleDuration) / this.cycleDuration;

    // 太阳：右升左落（半圆轨迹）
    const angle = progress * Math.PI; // 0 ~ π
    this.sunPosition.x = Math.cos(angle) * SKY_RADIUS;
    this.sunPosition.y = Math.sin(angle) * SKY_RADIUS;

    // 月亮：与太阳相对
    this.moonPosition.x = -this.sunPosition.x;
    this.moonPosition.y = -this.sunPosition.y;
  }
}
```

### 背景颜色渐变
```typescript
function getSkyColor(progress: number): string {
  // progress: 0 ~ 1 (0=日出, 0.5=正午, 1=日落)
  if (progress < 0.2) {
    return lerpColor(‘#1A1A2E’, ‘#87CEEB’, progress * 5); // 夜→晨
  } else if (progress < 0.8) {
    return ‘#87CEEB’; // 白天
  } else {
    return lerpColor(‘#87CEEB’, ‘#FF6B6B’, (progress - 0.8) * 5); // 晚
  }
}
```

---

## Phase 5: 胜利场景

### 触发条件
- 小人接触 `🚪🚩` 终点
- 播放开门动画（像素门从中间向两边打开）
- 小人走进门中（缩小消失）

### 动画流程
1. **障碍物淡出**（500ms）：
   - 所有障碍物缩小并消失
   - 地面下沉淡出

2. **烟花效果**（2000ms）：
   - 从底部升起像素烟花
   - 多彩粒子爆炸
   - 重力下落

3. **文案显示**（打字机效果）：
   ```typescript
   const age = calculateAge(userBirthday);
   const line1 = `🎉恭喜您地球online第${age}关闯关成功🎉`;
   const line2 = `🎂愿您岁岁平安，事事顺遂，生日快乐🎂`;

   typewriter.type(line1, { speed: 80, onComplete: () => {
     typewriter.type(line2, { speed: 80, delay: 500 });
   }});
   ```

### 年龄计算
```typescript
function calculateAge(birthday: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthday.getFullYear();

  // 如果今年还没过生日，减一岁
  const monthDiff = today.getMonth() - birthday.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthday.getDate())) {
    age--;
  }

  return age;
}
```

### 交互按钮
- **再玩一次**：返回 Phase 2（打字机输入）
- **分享**（可选）：生成游戏截图

---

## 核心常量配置

```typescript
// src/config.ts
export const GAME_CONFIG = {
  // 物理
  GRAVITY: 0.6,
  JUMP_FORCE: -12,
  GROUND_Y: 0.75,  // 地面占屏幕高度75%

  // 角色位置
  PLAYER_X_RATIO: 0.25,  // 玩家在屏幕25%位置
  PLAYER_WIDTH: 24,
  PLAYER_HEIGHT: 32,

  // 障碍物
  OBSTACLE_SPEED: 2,
  OBSTACLE_INTERVAL: 3000,  // 3秒生成一个

  // 天空
  DAY_CYCLE_DURATION: 20000,  // 20秒日夜循环
  SKY_RADIUS: 0.35,  // 天体旋转半径（屏幕宽度35%）

  // 动画
  TRANSITION_DURATION: 1000,
  FADE_DURATION: 500,
  PARTICLE_COUNT: 500,  // 变形动画粒子数

  // 碰撞
  COLLISION_PADDING: 4,  // 碰撞宽容度
};
```

---

## 实现优先级

### ✅ Phase 1: 基础框架（已完成）
- Engine.ts、responsive.ts、typewriter.ts

### 🚧 Phase 2: 输入场景（当前）
- [ ] TypewriterScene.ts
- [ ] TypewriterUI.ts（打字机组件）
- [ ] 日期验证逻辑

### 📋 Phase 3: 过渡动画
- [ ] TransitionScene.ts
- [ ] 粒子系统
- [ ] 变形动画

### 📋 Phase 4: 游戏场景
- [ ] GameScene.ts
- [ ] Player.ts（角色控制）
- [ ] Obstacle.ts（障碍物管理）
- [ ] CelestialBody.ts（日月系统）
- [ ] 碰撞检测（阻挡逻辑）

### 📋 Phase 5: 胜利场景
- [ ] VictoryScene.ts
- [ ] 烟花粒子效果
- [ ] 年龄计算

### 📋 Phase 6: 打磨优化
- [ ] 音效控制
- [ ] 性能优化
- [ ] 多设备适配

---

**文档版本**：v2.2
**最后更新**：2026-04-29
**重要修正**：
- 无失败判定，碰撞后停在障碍物前
- 输入宽容：月份，日期"2"和"02"都有效
- 点号切换字段，自动补零
- **自动切换字段**：输入4位年份→自动到月份，输入2位月份→自动到日期，日期完成后不自动切换
- **移动端优化**：键盘布局改为3列竖排，适应手机屏幕

