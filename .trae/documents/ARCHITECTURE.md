## 1. 架构设计

单页纯前端应用，无后端依赖。核心分为三层：状态管理层、渲染层（Canvas + DOM）、交互事件层。

```mermaid
flowchart TB
    subgraph "状态层"
        S1["控制点坐标 P1(x1,y1) P2(x2,y2)"]
        S2["动画时长 duration"]
        S3["播放状态 playing"]
        S4["当前预设 preset"]
    end
    subgraph "渲染层"
        R1["Canvas 贝塞尔曲线绘制"]
        R2["CSS 小球动画"]
        R3["代码字符串生成"]
    end
    subgraph "交互层"
        I1["Canvas 鼠标拖拽事件"]
        I2["预设按钮点击"]
        I3["播放控制按钮"]
        I4["时长滑块"]
        I5["复制按钮"]
    end
    S1 --> R1
    S1 --> R3
    S2 --> R2
    S3 --> R2
    S4 --> S1
    I1 --> S1
    I2 --> S4
    I3 --> S3
    I4 --> S2
```

## 2. 技术描述

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：TailwindCSS 3
- **字体**：Google Fonts - JetBrains Mono（代码）+ Poppins（正文）
- **无需后端、无需数据库**

选择理由：React 方便管理复杂状态与组件化；Canvas 原生 API 绘制曲线足够简洁；TailwindCSS 快速搭建现代 UI。

## 3. 路由定义

| 路由 | 用途 |
|-----|-----|
| / | 缓动曲线编辑器主页（唯一页面） |

## 4. API 定义

无后端 API。纯前端工具类应用。

## 5. 核心模块与文件结构

```
src/
├── App.tsx              # 主布局容器，状态管理中枢
├── components/
│   ├── BezierCanvas.tsx # Canvas 贝塞尔曲线编辑器组件
│   ├── PresetSelector.tsx # 预设缓动按钮组
│   ├── AnimationCompare.tsx # 双球动画对比区
│   ├── CodeOutput.tsx   # CSS 代码生成与复制
│   └── ControlPanel.tsx # 播放/暂停/重置/时长
├── utils/
│   ├── easingPresets.ts # 缓动预设数据 (ease, ease-in 等映射到坐标)
│   └── bezierUtils.ts   # cubic-bezier 数学工具、预设名称匹配
├── main.tsx
└── index.css
```

## 6. 关键实现要点

### 6.1 Canvas 绘制
- 坐标系转换：将逻辑坐标 (0~1) 映射到 Canvas 像素，Y 轴翻转（CSS easing 中 y=1 在底部）
- 绘制顺序：网格 → 坐标轴 → 辅助线(P0-P1, P3-P2) → 贝塞尔曲线 → 控制点圆+标签
- 拖拽命中检测：鼠标按下时判断距 P1/P2 的距离 < 阈值（如 12px）

### 6.2 预设匹配
根据当前 (x1,y1,x2,y2) 与预设库坐标欧氏距离最小（且 < 0.01）时，提示匹配的预设名称如 "等同于 ease-in-out"。

### 6.3 动画对比
通过切换 class 触发 transform: translateX() 的 transition，自定义小球的 transition-timing-function 由状态中的 cubic-bezier 实时拼接。标准小球固定使用 ease。
