import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'
const { dimensions, plan, svg, validSize } = core

const tea = { w: 64, d: 38, h: 65 }
const tall = { w: 40, d: 35, h: 130 }
const large = { w: 100, d: 80, h: 150 }
const page = (box, orientation = 'landscape', paper = 'A4') =>
  plan(box, paper, orientation)

test('tea box dimensions, fixed margins and shortfall on the rotated sheet', () => {
  assert.deepEqual(dimensions(64, 38, 65), [216, 161])
  assert.deepEqual(dimensions(100, 80, 150), [372, 330])
  const { options, best, sheet, maxScale } = page(tea, 'portrait')
  assert.equal(sheet.fits, false)
  assert.equal(best, 'landscape')
  assert.equal(maxScale, 1)
  assert.equal(options.landscape.fits, true)
  assert.deepEqual([options.landscape.dx, options.landscape.dy], [65, 21])
  assert.deepEqual([sheet.dx, sheet.dy], [-22, 108])
})

test('a tall box needs portrait without any reduction', () => {
  const { sheet, options, best, maxScale } = page(tall)
  assert.equal(sheet.fits, false)
  assert.equal(sheet.dy, -38)
  assert.equal(best, 'portrait')
  assert.equal(maxScale, 1)
  assert.deepEqual([options.portrait.dx, options.portrait.dy], [32, 49])
  assert.equal(page(tall, best).sheet.fits, true)
})

test('minimum dimensions fit both ways, ties keep the chosen orientation', () => {
  const minimum = page({ w: 22, d: 20, h: 25 })
  assert.deepEqual([minimum.width, minimum.height], [96, 85])
  assert.ok(minimum.options.portrait.fits && minimum.options.landscape.fits)
  assert.equal(minimum.maxScale, 1)
  for (const direction of ['landscape', 'portrait']) {
    const tie = page({ w: 51, d: 40, h: 82 }, direction)
    assert.equal(tie.best, direction)
    assert.equal(tie.sheet.fits, true)
  }
})

test('exact fits count, a tenth over either input limit does not', () => {
  for (const [paper, direction, w, d, h] of [
    ['A4', 'landscape', 88.5, 46, 70],
    ['A4', 'portrait', 41, 50, 149],
    ['US Letter', 'landscape', 80.7, 45, 77.9],
  ]) {
    const check = (w, h) => page({ w, d, h }, direction, paper).sheet
    const sheet = check(w, h)
    assert.deepEqual([sheet.dx, sheet.dy, sheet.fits], [0, 0, true])
    assert.equal(check(w + 0.1, h).dx, -0.2)
    assert.equal(check(w + 0.1, h).fits, false)
    assert.equal(check(w, Number((h + 0.1).toFixed(1))).dy, -0.1)
    assert.equal(check(w, Number((h + 0.1).toFixed(1))).fits, false)
  }
  const letter = page(tea, 'portrait', 'US Letter').sheet
  assert.deepEqual([letter.pw, letter.ph, letter.dx, letter.dy], [215.9, 279.4, -16.1, 90.4])
})

test('invalid, out-of-range and sub-step sizes never reach the renderer', () => {
  for (const id of ['w', 'd', 'h']) {
    const [min, max] = core.limits[id]
    for (const value of [null, undefined, NaN, Infinity, -Infinity, '64', '', 0,
      Number.MIN_VALUE, -1, min - 0.1, min + 0.01, max + 0.1, Number.MAX_VALUE]) {
      assert.equal(validSize(id, value), false)
      assert.throws(() => page({ ...tea, [id]: value }), RangeError)
    }
  }
  for (const scale of [0, -1, NaN, Infinity, 1.01, '0.5'])
    assert.throws(() => plan(tea, 'A4', 'landscape', scale), RangeError)
  assert.throws(() => page(tea, 'sideways'), RangeError)
  assert.throws(() => page(tea, 'landscape', 'toString'), RangeError)
})

test('suggestions can choose either sheet direction and preserve unscaled inputs', () => {
  for (const [box, best, ratio] of [
    [large, 'landscape', 182 / 330],
    [{ w: 45, d: 50, h: 150 }, 'portrait', 194 / 202],
  ]) {
    const original = page(Object.freeze(box))
    assert.equal(original.best, best)
    assert.equal(original.maxScale, ratio)
    assert.equal(original.scale, 1)
    assert.equal(original.sheet.fits, false)
    const scaled = plan(box, 'A4', best, ratio)
    assert.equal(scaled.sheet.fits, true)
    assert.ok(scaled.sheet.dx === 0 || scaled.sheet.dy === 0)
    assert.equal(plan(box, 'A4', best, ratio + 1e-6).sheet.fits, false)
    assert.deepEqual(page(box), original)
  }
})

test('maximum scale fits the full net including tabs on both paper sizes', () => {
  for (const [paper, long, short] of [['A4', 297, 210], ['US Letter', 279.4, 215.9]]) {
    for (const w of [22, 65.1, 100]) for (const d of [20, 35.8, 80]) {
      for (const h of [25, 95.4, 150]) {
        const box = { w, d, h }
        const { best, maxScale } = page(box, 'landscape', paper)
        const width = 2 * (w + d) + 12
        const height = h + 2 * d + 20
        const limit = (a, b) => Math.min((a - 16) / width, (b - 28) / height)
        const expected = Math.min(1, Math.max(limit(long, short), limit(short, long)))
        assert.ok(Math.abs(maxScale - expected) < 1e-12)
        const { sheet } = plan(box, paper, best, maxScale)
        assert.equal(sheet.fits, true)
        if (maxScale < 1) {
          const bigger = plan(box, paper, best, maxScale + 1e-6)
          assert.ok(!bigger.options.landscape.fits && !bigger.options.portrait.fits)
        }
      }
    }
  }
})

test('print SVG and preview share paths and transforms, never scale the 20 mm mark', () => {
  for (const layout of [
    page(tea), page(tall, 'portrait', 'US Letter'),
    plan(large, 'A4', 'landscape', 182 / 330),
  ]) {
    const { pw, ph } = layout.sheet
    const preview = svg(layout, String, 'mm', true)
    const file = svg(layout, String, 'mm')
    assert.ok(file.includes(`width="${pw}mm" height="${ph}mm" viewBox="0 0 ${pw} ${ph}"`))
    assert.match(file, /id="calibration" d="M10 [\d.]+h20"/)
    assert.ok(file.indexOf('id="calibration"') < file.indexOf('id="net"'))
    assert.ok(file.includes(`scale(${layout.scale})`))
    assert.match(preview, /id="panels"/)
    assert.doesNotMatch(file, /panels|button|input|foreignObject|script|style=|NaN|Infinity/)
    for (const pattern of [/<g id="net"[^>]*>/, /<path id="cut"[^>]*>/, /<path id="fold"[^>]*>/]) {
      assert.match(file, pattern)
      assert.equal(file.match(pattern)[0], preview.match(pattern)[0])
    }
  }
  const file = svg(page(tea), String, 'mm')
  assert.match(file, /translate\(40.5 24.5\) scale\(1\)/)
  assert.match(file, /M0 48v-38l3 -10h58l3 10v38/)
  assert.match(file, /M204 48l12 5v55l-12 5/)
  assert.match(file, /M64 48L64 113M102 48L102 113M166 48L166 113M204 48L204 113/)
  assert.match(file, /stroke-dasharray="2 1"/)
})

test('overflow keeps the actual sheet and cannot be exported', () => {
  assert.throws(() => svg(page(large), String, 'mm'), RangeError)
  const preview = svg(page(large), String, 'mm', true)
  assert.match(preview, /width="297mm" height="210mm" viewBox="-45.5 -74 388 358"/)
  assert.match(preview, /<rect width="297" height="210" fill="white"/)
})
