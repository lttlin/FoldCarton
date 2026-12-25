# FoldCarton

输入三个尺寸，先看看纸盒能不能放进一张纸。

[English](README.md)  ·  [做一个茶叶盒 ↗](https://lttlin.github.io/FoldCarton/)

![纸盒展开图](docs/preview.zh.png)

## 做一个茶叶盒

1. 选 A4，宽 64、深 38、高 65 毫米。
2. 确认展开尺寸为 216 × 161 毫米，再保存 SVG。
3. 按原尺寸打印，先用尺量一下 20 毫米校准线。

## 看看纸张的极限

加大深度，观察展开后的长和宽怎样一起变化。

### 哪些线需要压折？

蓝色虚线是折线，沿实线剪裁，窄粘贴边贴在对面侧板内侧。 适合薄纸打样，没有计入厚纸板和打印缩放的误差。

## 本地运行

浏览器打开 \`index.html\` 即可。使用 Node.js 22 或更新版本可以运行 \`npm test\` 检查核心逻辑，或用 \`npm run build\` 生成静态目录 \`dist/\`。无需安装依赖。

灵感来自 [excalidraw/excalidraw](https://github.com/excalidraw/excalidraw)。本项目的实现和示例均独立编写。

[图文指南](https://lttlin.github.io/zh/tools/foldcarton/) · [MIT](LICENSE)
