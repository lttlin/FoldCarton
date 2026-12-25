'use strict'
const $ = (id) => document.getElementById(id)
const val = (id) => Number($(id).value)
let cn = navigator.language.toLowerCase().startsWith('zh')
const tr = (en, zh) => (cn ? zh : en)
function update() {
  document.documentElement.lang = tr('en', 'zh')
  $('lang').textContent = tr('中文', 'EN')
  document
    .querySelectorAll('input[type=range]')
    .forEach((el) => ($(el.id + 'Value').textContent = el.value))
  render()
}
function init() {
  $('lang').onclick = () => {
    cn = !cn
    update()
  }
  document.querySelector('main').addEventListener('input', (event) => {
    if (event.target.type !== 'file') update()
  })
  update()
}
function download(name, data, type) {
  const url = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function svgFile(node, name) {
  download(
    name + '.svg',
    new XMLSerializer().serializeToString(node),
    'image/svg+xml',
  )
}

function render() {
  const w = val('w'),
    d = val('d'),
    h = val('h'),
    [W, H] = dimensions(w, d, h)
  const [pw, ph] = $('paper').selectedIndex ? [279.4, 215.9] : [297, 210]
  const ok = W <= pw - 16 && H <= ph - 28
  const width = Math.max(W + 16, pw),
    height = Math.max(H + 28, ph)
  let cut = '',
    fold = '',
    panels = ''
  const base = d + 10,
    top = base + h
  // One long lid on each side of panel A, two short dust flaps.
  function segment(a, b, c, d) {
    return 'M' + a + ' ' + b + 'L' + c + ' ' + d
  }
  for (const y of [base, top]) {
    const z = y === base ? -1 : 1
    cut +=
      'M0 ' +
      y +
      'v' +
      d * z +
      'l3 ' +
      z * 10 +
      'h' +
      (w - 6) +
      'l3 ' +
      -10 * z +
      'v' +
      -d * z
    fold += segment(0, y + d * z, w, y + d * z)
    for (const x of [w, 2 * w + d]) {
      const m = Math.min(w * 0.45, d * 0.8) * z
      cut += 'M' + x + ' ' + y + 'l3 ' + m + 'h' + (d - 6) + 'l3 ' + -m
    }
    cut += segment(w + d, y, 2 * w + d, y)
    fold += segment(0, y, w + d, y) + segment(2 * w + d, y, W - 12, y)
  }
  cut +=
    segment(0, base, 0, top) +
    'M' +
    (W - 12) +
    ' ' +
    base +
    'l12 5v' +
    (h - 10) +
    'l-12 5'
  for (const x of [w, w + d, 2 * w + d, W - 12])
    fold += segment(x, base, x, top)
  let x = 0
  for (const [i, n] of [w, d, w, d].entries()) {
    panels +=
      '<rect x="' +
      x +
      '" y="' +
      base +
      '" width="' +
      n +
      '" height="' +
      h +
      '" fill="' +
      (i % 2 ? '#ecf3fc' : '#f9fbff') +
      '"/><text x="' +
      (x + n / 2) +
      '" y="' +
      (base + h / 2) +
      '" text-anchor="middle" font-size="4.5" fill="#1555cf">' +
      n +
      ' × ' +
      h +
      '</text>'
    x += n
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    'mm" height="' +
    height +
    'mm" viewBox="0 0 ' +
    width +
    ' ' +
    height +
    '" font-family="sans-serif" fill="#102d4f"><rect width="100%" height="100%" fill="white"/><text x="9" y="10" font-size="4.5">FoldCarton   /   ' +
    w +
    ' × ' +
    d +
    ' × ' +
    h +
    ' mm</text><g transform="translate(' +
    (width - W) / 2 +
    ' ' +
    (height - H) / 2 +
    ')">' +
    panels +
    '<path d="' +
    cut +
    '" fill="none" stroke="#163154" stroke-width=".5"/><path d="' +
    fold +
    '" fill="none" stroke="#1964ef" stroke-width=".4" stroke-dasharray="2 1"/></g><path d="M10 ' +
    (height - 8) +
    'h20" stroke="black" stroke-width=".5"/><text x="33" y="' +
    (height - 7) +
    '" font-size="3.5">20 mm</text></svg>'
  $('art').innerHTML = svg
  $('fit').classList.toggle('bad', !ok)
  $('fit').textContent = ok
    ? tr('Fits on ', '适合 ') + $('paper').value
    : tr('Too large. Reduce the dimensions.', '纸张放不下，请缩小尺寸。')
  $('save').disabled = !ok
  $('status').textContent =
    tr('Flat net', '展开尺寸') + '   ' + W + ' × ' + H + ' mm'
}
$('save').onclick = () => svgFile($('art').firstChild, 'fold-carton')

init()
