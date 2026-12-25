# FoldCarton

Set three dimensions and check whether the box will fit on one sheet before you cut.

[简体中文](README.zh-CN.md)  ·  [Test a tea box ↗](https://lttlin.github.io/FoldCarton/)

![Printable carton nets](docs/preview.png)

## Test a tea box

1. Choose A4 with width 64, depth 38 and height 65 mm.
2. Check the 216 × 161 mm net and save the SVG.
3. Print at actual size. Check the 20 mm line with a ruler before cutting.

## Find the paper limit

Increase the depth and watch both the height and the width of the flat net.

If w, d and h are the dimensions in millimeters, the net needs 2w + 2d + 12 across and h + 2d + 20 down. A separate margin makes room for the scale mark.

### Which lines should I crease?

Fold on blue dashes and cut along the solid outline. Glue the narrow tab inside the opposite panel. Designed for thin paper prototypes. No allowance for thick board or printer scaling.

## Run and test

Open \`index.html\` directly in a browser. With Node.js 22 or newer, run \`npm test\` for the core logic and \`npm run build\` for a static copy in \`dist/\`. No package installation is needed.

Inspiration · [excalidraw/excalidraw](https://github.com/excalidraw/excalidraw). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/foldcarton/) · [MIT](LICENSE)
