'use strict'

const FoldCarton = (() => {
  const sheets = { A4: [297, 210], 'US Letter': [279.4, 215.9] }
  const limits = { w: [22, 100], d: [20, 80], h: [25, 150] }
  const sideMargin = 8
  const endMargin = 14
  const glue = 12
  const tuck = 10
  // Round away floating-point noise at an exact fit, never a printable fraction.
  const clean = (n) => Math.abs(n) < 1e-9 ? 0 : Number(n.toFixed(10))

  function validSize(key, value) {
    const [min, max] = limits[key]
    return Number.isFinite(value) && value >= min && value <= max &&
      Number.isInteger(value * 10)
  }

  function dimensions(w, d, h) {
    if (!validSize('w', w) || !validSize('d', d) || !validSize('h', h))
      throw new RangeError('Invalid carton dimensions')
    return [clean(2 * w + 2 * d + glue), clean(h + 2 * d + 2 * tuck)]
  }

  function validGap(gap) {
    return Number.isFinite(gap) && gap >= 0 && gap <= 300 && Number.isInteger(gap * 10)
  }

  // A gap is needed only between neighbours. Count complete bounding boxes,
  // including the glue tab and both tuck flaps, all in the same orientation.
  function grid(usableWidth, usableHeight, width, height, gap) {
    const along = (available, size) => Math.floor(clean((available + gap) / (size + gap)))
    const columns = along(usableWidth, width)
    const rows = along(usableHeight, height)
    return { columns, rows, count: columns * rows }
  }

  function placement(sheet, width, height, gap, fill) {
    if (!sheet.fits) return null
    const { columns, rows } = fill ? sheet.grid : { columns: 1, rows: 1 }
    const marginX = clean((sheet.pw - columns * width - (columns - 1) * gap) / 2)
    const marginY = clean((sheet.ph - rows * height - (rows - 1) * gap) / 2)
    const origins = []
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        origins.push({
          x: clean(marginX + col * (width + gap)),
          y: clean(marginY + row * (height + gap)),
        })
      }
    }
    return { columns, rows, count: origins.length, marginX, marginY, origins }
  }

  // The margins stay on the page. The tabs, flaps and panels scale together.
  function plan({ w, d, h }, paper, orientation, scale = 1, { gap = 4, fill = false } = {}) {
    if (!Object.hasOwn(sheets, paper) || !['landscape', 'portrait'].includes(orientation))
      throw new RangeError('Invalid sheet')
    if (!Number.isFinite(scale) || scale < 0.25 || scale > 1)
      throw new RangeError('Invalid scale')
    if (!validGap(gap) || typeof fill !== 'boolean')
      throw new RangeError('Invalid page layout')
    const [width, height] = dimensions(w, d, h)
    const netWidth = width * scale
    const netHeight = height * scale
    const [long, short] = sheets[paper]

    function measure(pw, ph) {
      const usableWidth = clean(pw - 2 * sideMargin)
      const usableHeight = clean(ph - 2 * endMargin)
      const dx = clean(usableWidth - netWidth)
      const dy = clean(usableHeight - netHeight)
      return {
        pw, ph, usableWidth, usableHeight, dx, dy, fits: dx >= 0 && dy >= 0,
        grid: grid(usableWidth, usableHeight, netWidth, netHeight, gap),
        capacity: Math.min(usableWidth / width, usableHeight / height),
      }
    }

    const options = {
      landscape: measure(long, short),
      portrait: measure(short, long),
    }
    const sheet = options[orientation]
    const { landscape, portrait } = options
    const difference = fill && (landscape.fits || portrait.fits)
      ? landscape.grid.count - portrait.grid.count
      : clean(landscape.capacity - portrait.capacity)
    const best = difference === 0 ? orientation : difference > 0 ? 'landscape' : 'portrait'
    return {
      w, d, h, width, height, scale, gap, fill, options, best, sheet,
      placement: placement(sheet, netWidth, netHeight, gap, fill),
      maxScale: Math.min(1, Math.max(landscape.capacity, portrait.capacity)),
    }
  }

  function paths({ w, d, h, width }) {
    const base = clean(d + tuck)
    const top = clean(base + h)
    const back = clean(w + d)
    const right = clean(2 * w + d)
    const edge = clean(width - glue)
    const segment = (x, y, u, v) => `M${x} ${y}L${u} ${v}`
    let cut = ''
    let fold = ''
    // Mirror the lid, tuck and dust flaps at the two ends of the box.
    for (const [y, sign] of [[base, -1], [top, 1]]) {
      const depth = sign * d
      const tip = sign * tuck
      const crease = clean(y + depth)
      cut += `M0 ${y}v${depth}l3 ${tip}h${w - 6}l3 ${-tip}v${-depth}`
      fold += segment(0, crease, w, crease)
      const flap = clean(Math.min(w * 0.45, d * 0.8) * sign)
      for (const x of [w, right])
        cut += `M${x} ${y}l3 ${flap}h${d - 6}l3 ${-flap}`
      cut += segment(back, y, right, y)
      fold += segment(0, y, back, y) + segment(right, y, edge, y)
    }
    cut += segment(0, base, 0, top) + `M${edge} ${base}l${glue} 5v${h - 10}l-${glue} 5`
    for (const x of [w, back, right, edge]) fold += segment(x, base, x, top)
    return { cut, fold }
  }

  function svg(layout, format, unit, preview = false, marginLabel = '') {
    const { w, d, h, width, height, scale, sheet, placement } = layout
    const { pw, ph, usableWidth, usableHeight, fits, dx, dy } = sheet
    if (!preview && !fits) throw new RangeError('Carton does not fit')
    const { cut, fold } = paths(layout)
    const origins = placement?.origins ?? [
      { x: (pw - width * scale) / 2, y: (ph - height * scale) / 2 },
    ]
    const size = (...values) => values.map(n => format(n * scale)).join(' × ')
    // For overflow, zoom out around the real sheet without enlarging the paper.
    const ex = Math.max(0, -dx / 2)
    const ey = Math.max(0, -dy / 2)
    const view = [-ex, -ey, pw + 2 * ex, ph + 2 * ey].join(' ')
    let panels = ''
    if (preview) {
      let left = 0
      for (const [i, n] of [w, d, w, d].entries()) {
        const label = size(n, h)
        const font = Math.min(4.5 / scale, (n - 2) / (label.length * 0.6), h / 3)
        panels += `<rect x="${left}" y="${d + tuck}" width="${n}" height="${h}" fill="${i % 2 ? '#ecf3fc' : '#f9fbff'}"/>
          <text x="${left + n / 2}" y="${d + tuck + h / 2}" text-anchor="middle" font-size="${font}" fill="#1555cf">${label}</text>`
        left += n
      }
    }

    // Keep the original single-net IDs and give every extra copy unique IDs.
    const nets = origins.map(({ x, y }, index) => {
      const suffix = index ? '-' + (index + 1) : ''
      return `<g id="net${suffix}" transform="translate(${x} ${y}) scale(${scale})" class="net">
        ${preview ? `<g id="panels${suffix}" class="panels" opacity="${fits ? 1 : 0.72}">${panels}</g>` : ''}
        <path id="cut${suffix}" d="${cut}" class="cut" fill="none" stroke="#163154" stroke-width=".5"/>
        <path id="fold${suffix}" d="${fold}" class="fold" fill="none" stroke="#1964ef" stroke-width=".4" stroke-dasharray="2 1"/>
      </g>`
    }).join('\n')
    const copies = placement?.count ?? 0
    const metadata = copies > 1
      ? `data-columns="${placement.columns}" data-rows="${placement.rows}" data-gap-mm="${layout.gap}" data-margin-x-mm="${placement.marginX}" data-margin-y-mm="${placement.marginY}"`
      : ''
    const label = marginLabel.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}mm" height="${ph}mm" viewBox="${view}" font-family="sans-serif" fill="#102d4f" data-copies="${copies}" ${metadata}>
      ${fits ? '' : `<rect x="${-ex}" y="${-ey}" width="${pw + 2 * ex}" height="${ph + 2 * ey}" fill="#ffdece"/>`}
      <rect width="${pw}" height="${ph}" fill="white"/>
      ${fits ? `<text x="9" y="10" font-size="4.5">FoldCarton  /  ${size(w, d, h)} ${unit}</text>
        <path id="calibration" d="M10 ${ph - 8}h20" stroke="black" stroke-width=".5"/>
        <text x="33" y="${ph - 7}" font-size="3.5">20 ${unit}</text>` : ''}
      ${copies > 1 && label ? `<text id="sheet-note" text-anchor="end" x="${pw - 9}" y="${ph - 7}" font-size="3.5">${label}</text>` : ''}
      ${nets}
      ${fits ? '' : `<rect x="${sideMargin}" y="${endMargin}" width="${usableWidth}" height="${usableHeight}" fill="none" stroke="#b3461d" stroke-width=".6" stroke-dasharray="2 2"/>`}
    </svg>`
  }

  return { limits, validSize, validGap, dimensions, plan, svg }
})()

if (typeof module !== 'undefined') module.exports = FoldCarton
