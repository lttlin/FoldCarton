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

  // The margins stay on the page. The tabs, flaps and panels scale together.
  function plan({ w, d, h }, paper, orientation, scale = 1) {
    if (!Object.hasOwn(sheets, paper) || !['landscape', 'portrait'].includes(orientation))
      throw new RangeError('Invalid sheet')
    if (!Number.isFinite(scale) || scale <= 0 || scale > 1)
      throw new RangeError('Invalid scale')
    const [width, height] = dimensions(w, d, h)
    const [long, short] = sheets[paper]

    function measure(pw, ph) {
      const usableWidth = clean(pw - 2 * sideMargin)
      const usableHeight = clean(ph - 2 * endMargin)
      const dx = clean(usableWidth - width * scale)
      const dy = clean(usableHeight - height * scale)
      return {
        pw, ph, usableWidth, usableHeight, dx, dy, fits: dx >= 0 && dy >= 0,
        capacity: Math.min(usableWidth / width, usableHeight / height),
      }
    }

    const options = {
      landscape: measure(long, short),
      portrait: measure(short, long),
    }
    const difference = clean(options.landscape.capacity - options.portrait.capacity)
    const best = difference === 0 ? orientation : difference > 0 ? 'landscape' : 'portrait'
    return {
      w, d, h, width, height, scale, options, best,
      sheet: options[orientation],
      maxScale: Math.min(1, options[best].capacity),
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

  function svg(layout, format, unit, preview = false) {
    const { w, d, h, width, height, scale, sheet } = layout
    const { pw, ph, usableWidth, usableHeight, fits, dx, dy } = sheet
    if (!preview && !fits) throw new RangeError('Carton does not fit')
    const { cut, fold } = paths(layout)
    const x = (pw - width * scale) / 2
    const y = (ph - height * scale) / 2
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
        const font = Math.min(4.5, (n - 2) / (label.length * 0.6))
        panels += `<rect x="${left}" y="${d + tuck}" width="${n}" height="${h}" fill="${i % 2 ? '#ecf3fc' : '#f9fbff'}"/>
          <text x="${left + n / 2}" y="${d + tuck + h / 2}" text-anchor="middle" font-size="${font}" fill="#1555cf">${label}</text>`
        left += n
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}mm" height="${ph}mm" viewBox="${view}" font-family="sans-serif" fill="#102d4f">
      ${fits ? '' : `<rect x="${-ex}" y="${-ey}" width="${pw + 2 * ex}" height="${ph + 2 * ey}" fill="#ffdece"/>`}
      <rect width="${pw}" height="${ph}" fill="white"/>
      ${fits ? `<text x="9" y="10" font-size="4.5">FoldCarton  /  ${size(w, d, h)} ${unit}</text>
        <path id="calibration" d="M10 ${ph - 8}h20" stroke="black" stroke-width=".5"/>
        <text x="33" y="${ph - 7}" font-size="3.5">20 ${unit}</text>` : ''}
      <g id="net" transform="translate(${x} ${y}) scale(${scale})">
        ${preview ? `<g id="panels" opacity="${fits ? 1 : 0.72}">${panels}</g>` : ''}
        <path id="cut" d="${cut}" fill="none" stroke="#163154" stroke-width=".5"/>
        <path id="fold" d="${fold}" fill="none" stroke="#1964ef" stroke-width=".4" stroke-dasharray="2 1"/>
      </g>
      ${fits ? '' : `<rect x="${sideMargin}" y="${endMargin}" width="${usableWidth}" height="${usableHeight}" fill="none" stroke="#b3461d" stroke-width=".6" stroke-dasharray="2 2"/>`}
    </svg>`
  }

  return { limits, validSize, dimensions, plan, svg }
})()

if (typeof module !== 'undefined') module.exports = FoldCarton
