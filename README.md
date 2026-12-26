# FoldCarton

Set three dimensions, compare both paper orientations and download a carton net at the size you choose.

[简体中文](README.zh-CN.md)  ·  [Test a tea box ↗](https://lttlin.github.io/FoldCarton/)

![Printable carton nets](docs/preview.png)

<details>
<summary>View the worked example</summary>

![Four tea-box nets centered on landscape A4 with a four-millimeter gap](docs/practice.png)

</details>

## Test a tea box

1. Choose A4 and set width to 64, depth to 38 and height to 65 mm.
2. The flat net measures 216 × 161 mm. Landscape leaves 65 mm across and 21 mm down. Portrait is 22 mm short across.
3. Choose landscape, download the SVG and print at **100% / actual size**. Select the same sheet and orientation, disable “Fit to page” and turn off browser headers and footers. Check that the reference line measures 20 mm before cutting.

## Print several copies on one sheet

**Copies per sheet** sits below the preview. The editor starts with one net at 100%. The orientation table shows the maximum copy count for each direction alongside the space left or missing for **one** net.

1. Start with the tea box above. For a half-size model, choose **50%** under **Net scale** and leave **Safety gap** at **4 mm**. The box will measure 32 × 19 × 32.5 mm, with a 108 × 80.5 mm net. The estimate is four copies. The preview and download still contain one.
2. Check **Fill sheet**. The preview now shows two columns and two rows. Each side margin is 38.5 mm. Top and bottom margins are 22.5 mm each. Download `fold-carton-4.svg` for one 297 × 210 mm vector page with four sets of cuts and creases, a margin note and one 20 mm reference line.
3. Uncheck **Fill sheet** to return to one centered copy at the same scale. Select **100%** to return to the original box size. To try four **full-size** copies, enter 32 × 20 × 28 mm at 100% on landscape A4 with the same 4 mm gap.

The grid uses complete, equally oriented nets. The gap (0–300 mm in 0.1 mm steps) separates adjacent net bounds horizontally and vertically. At zero the outlines can touch. For each axis, the number that fits is `floor((usable length + gap) / (scaled net length + gap))`. The grid is centered and the displayed margins run from the sheet edges to the outer nets. If only one fits, the page contains one copy. If none fits, download stays disabled. Neither the gap nor the copy count changes the box size.

The **net scale** changes the whole design, including tabs. Your chosen preset stays in effect when changing the sheet, dimensions, gap, language or layout. Print the resulting page at **100%**, even for a reduced design.

## Compare the paper limits

Use the sliders or enter tenths of a millimeter. The original ranges are 22–100 mm for width, 20–80 mm for depth and 25–150 mm for height. The width and height of the net are `2w + 2d + 12` and `h + 2d + 20` mm, including the glue tab and tuck flaps.

The app reserves 8 mm at each side and 14 mm at the top and bottom for the caption, check line and clearance. The comparison shows the **total** space left or missing on each axis after these margins. The dashed orange rectangle marks the usable area when the net overflows. Download is disabled if the measurements are invalid or the selected orientation does not fit.

| Sheet | Landscape usable area | Portrait usable area |
| --- | --- | --- |
| A4 | 281 × 182 mm | 194 × 269 mm |
| US Letter | 263.4 × 187.9 mm | 199.9 × 251.4 mm |

- Try **40 × 35 × 130 mm** on A4. Landscape is 38 mm short in height. Choose **Use portrait** to keep the original dimensions.
- Try **45 × 50 × 150 mm** on A4. Neither orientation fits. For each orientation, the app takes the smaller of usable width divided by net width and usable height divided by net height. The larger of these two ratios gives the maximum scale, about **96.04% in portrait**.
- **Apply reduction** uses the suggested scale only after you select it. The display rounds the values. The SVG keeps the full ratio and the 20 mm check line stays at actual size. Restore returns to your previous orientation and scale (100% by default). Editing a measurement or changing the sheet also clears this suggested reduction and restores your previous scale.

### Which lines should I crease?

Cut along the solid outline and fold on the blue dashes. Glue the narrow tab inside the opposite panel. The exported SVG uses the selected sheet's real millimeter dimensions and the same cut and fold paths as the preview. The shaded panels, editing controls and overflow guides stay off the printout. Allow for your printer's own margins. The design assumes thin paper and does not compensate for board thickness.

## Languages and privacy

Choose English, 简体中文, 繁體中文, 日本語, 한국어 or Español without losing your settings. Auto follows the browser's language preferences and falls back to English. Explicit Chinese script tags take priority over region. Hong Kong, Macao and Taiwan default to Traditional Chinese.

All calculations and SVG generation run in this browser. Only a manual language choice is saved locally, under `lttlin.FoldCarton.lang.v1`. Auto clears that preference. If storage is unavailable, the language switch still works for the current session.

## Run and test

Double-click `index.html` to use FoldCarton offline. No installation or server is needed. With Node.js 22 or newer, run `npm test` to check geometry, paper limits, copy placement, SVG and language handling. Run `npm run build` for a static copy in `dist/`. Open `dist/index.html` directly to check the build.

Inspiration · [excalidraw/excalidraw](https://github.com/excalidraw/excalidraw). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/foldcarton/) · [MIT](LICENSE)
