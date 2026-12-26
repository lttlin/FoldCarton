import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'

const { plan, svg, validGap } = core
const tea = Object.freeze({ w: 64, d: 38, h: 65 })
const small = Object.freeze({ w: 22, d: 20, h: 25 })
const halfPage = (gap, fill = true) => plan(tea, 'A4', 'landscape', 0.5, { gap, fill })

test('a capacity estimate does not opt in to copies or change the scale', () => {
  const original = plan(tea, 'A4', 'landscape')
  assert.equal(original.placement.count, 1)
  assert.equal(original.sheet.grid.count, 1)
  assert.equal(original.scale, 1)
  const single = halfPage(4, false)
  assert.deepEqual(single.sheet.grid, { columns: 2, rows: 2, count: 4 })
  assert.deepEqual(single.placement.origins, [{ x: 94.5, y: 64.75 }])
  const filled = halfPage(4)
  assert.equal(filled.scale, single.scale)
  assert.deepEqual(filled.placement, {
    columns: 2, rows: 2, count: 4, marginX: 38.5, marginY: 22.5,
    origins: [
      { x: 38.5, y: 22.5 }, { x: 150.5, y: 22.5 },
      { x: 38.5, y: 107 }, { x: 150.5, y: 107 },
    ],
  })
  assert.deepEqual(halfPage(4, false), single)
})

test('only internal gaps count, exact boundaries work in both axes', () => {
  assert.equal(halfPage(21).placement.marginY, 14)
  assert.equal(halfPage(21).placement.count, 4)
  assert.equal(halfPage(21.1).placement.count, 2)
  assert.equal(halfPage(65).placement.marginX, 8)
  assert.equal(halfPage(65).placement.count, 2)
  assert.equal(halfPage(65.1).placement.count, 1)
  assert.equal(halfPage(300).placement.count, 1)
  const letter = gap => plan(small, 'US Letter', 'portrait', 1, { gap, fill: true })
  assert.equal(letter(7.9).placement.count, 4)
  assert.equal(letter(7.9).placement.marginX, 8)
  assert.equal(letter(8).placement.count, 2)
  assert.deepEqual(letter(4).placement.origins, [
    { x: 9.95, y: 52.7 }, { x: 109.95, y: 52.7 },
    { x: 9.95, y: 141.7 }, { x: 109.95, y: 141.7 },
  ])
})

test('orientation advice prefers more complete copies only in fill mode', () => {
  const one = plan(small, 'A4', 'landscape', 1, { gap: 2 })
  const many = plan(small, 'A4', 'landscape', 1, { gap: 2, fill: true })
  assert.equal(one.best, 'landscape')
  assert.equal(many.best, 'portrait')
  assert.equal(many.placement.count, 4)
  assert.deepEqual(many.options.portrait.grid, { columns: 2, rows: 3, count: 6 })
  const portrait = plan(small, 'A4', 'portrait', 1, { gap: 2, fill: true })
  assert.equal(portrait.placement.count, 6)
  assert.equal(portrait.placement.marginX, 8)
  assert.equal(portrait.placement.marginY, 19)
})

test('no full copy means no export, even with fill enabled', () => {
  const large = { w: 100, d: 80, h: 150 }
  const page = plan(large, 'A4', 'landscape', 0.75, { gap: 0, fill: true })
  assert.equal(page.sheet.grid.count, 0)
  assert.equal(page.placement, null)
  assert.equal(page.scale, 0.75)
  assert.equal(page.maxScale, 182 / 330)
  assert.throws(() => svg(page, String, 'mm'), RangeError)
  const warning = svg(page, String, 'mm', true)
  assert.match(warning, /data-copies="0"/)
  assert.doesNotMatch(warning, /id="calibration"|id="sheet-note"/)
  const reduced = plan(large, 'A4', page.best, page.maxScale, { gap: 4, fill: true })
  assert.equal(reduced.placement.count, 1)
  assert.equal(reduced.placement.marginY, 14)
  assert.ok(svg(reduced, String, 'mm').includes(`scale(${page.maxScale})`))
})

test('invalid spacing and unbounded copy requests are rejected before rendering', () => {
  for (const gap of [null, NaN, Infinity, -Infinity, '', '4', -0.1, 0.01, 300.1]) {
    assert.equal(validGap(gap), false)
    assert.throws(() => halfPage(gap), RangeError)
  }
  assert.throws(() => halfPage(4, 'false'), RangeError)
  assert.throws(() => plan(small, 'A4', 'portrait', Number.MIN_VALUE, { fill: true }), RangeError)
})

test('one physical SVG sheet repeats paths with unique IDs and exactly one unscaled ruler', () => {
  const layout = halfPage(4)
  const label = '4 copies · 38.5 mm on each side, 22.5 mm at top and bottom'
  const file = svg(layout, String, 'mm', false, label)
  const preview = svg(layout, String, 'mm', true, label)
  const one = svg(halfPage(4, false), String, 'mm')
  assert.equal(file.match(/<svg /g).length, 1)
  assert.match(file, /width="297mm" height="210mm" viewBox="0 0 297 210"/)
  assert.match(file, /data-copies="4" data-columns="2" data-rows="2" data-gap-mm="4"/)
  assert.match(file, /data-margin-x-mm="38.5" data-margin-y-mm="22.5"/)
  assert.ok(file.includes(label))
  assert.equal(file.match(/id="calibration"/g).length, 1)
  assert.match(file, /id="calibration" d="M10 202h20"/)
  assert.ok(file.indexOf('id="calibration"') < file.indexOf('id="net"'))
  assert.doesNotMatch(file, /panels|button|input|foreignObject|script|NaN|Infinity/)
  for (const xml of [file, preview]) {
    const ids = [...xml.matchAll(/ id="([^"]+)"/g)].map(m => m[1])
    assert.equal(new Set(ids).size, ids.length)
    const transforms = [...xml.matchAll(/transform="([^"]+)"/g)].map(m => m[1])
    assert.deepEqual(transforms, layout.placement.origins.map(({ x, y }) =>
      `translate(${x} ${y}) scale(0.5)`))
    for (const type of ['cut', 'fold']) {
      const paths = new RegExp(`id="${type}(?:-\\d+)?" d="([^"]+)"`, 'g')
      const [original] = one.matchAll(paths)
      const all = [...xml.matchAll(paths)]
      assert.equal(all.length, 4)
      assert.ok(all.every(m => m[1] === original[1]))
    }
  }
})

test('all placements are centered, maximal and inside the reserved area', () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} differs from ${b}`)
  for (const paper of ['A4', 'US Letter']) for (const orientation of ['landscape', 'portrait']) {
    for (const box of [tea, small, { w: 32, d: 20, h: 28 }, { w: 77.6, d: 65.7, h: 100.1 }]) {
      for (const scale of [1, 0.9, 0.75, 0.5, 0.25]) for (const gap of [0, 0.1, 4, 7.9, 300]) {
        const page = plan(box, paper, orientation, scale, { gap, fill: true })
        const { sheet, placement } = page
        if (!sheet.fits) {
          assert.equal(placement, null)
          continue
        }
        const { marginX, marginY, columns, rows, origins } = placement
        const width = page.width * scale
        const height = page.height * scale
        assert.ok(marginX >= 8 && marginY >= 14)
        assert.equal(origins.length, columns * rows)
        assert.equal(origins.length, sheet.grid.count)
        assert.ok((columns + 1) * width + columns * gap > sheet.usableWidth + 1e-8)
        assert.ok((rows + 1) * height + rows * gap > sheet.usableHeight + 1e-8)
        for (const [index, { x, y }] of origins.entries()) {
          if (index % columns) close(x - origins[index - 1].x - width, gap)
          else close(x, marginX)
          if (index >= columns) close(y - origins[index - columns].y - height, gap)
          else close(y, marginY)
        }
        close(sheet.pw - origins.at(-1).x - width, marginX)
        close(sheet.ph - origins.at(-1).y - height, marginY)
      }
    }
  }
})
