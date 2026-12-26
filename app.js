'use strict'

const $ = (id) => document.getElementById(id)
const { limits, validSize, validGap, plan, svg } = FoldCarton
const { messages, detect, preference, remember } = CartonLanguages
let words, format, percent
let reduction = null
let layout = null

function t(key, values = {}) {
  return words[key].replace(/\{(\w+)\}/g, (_, name) => values[name])
}

function translate() {
  const choice = $('lang').value
  const language = choice === 'auto'
    ? detect(navigator.languages, navigator.language)
    : choice
  document.documentElement.lang = language
  words = messages[language]
  format = new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format
  percent = new Intl.NumberFormat(language, {
    style: 'percent', maximumFractionDigits: 2,
  }).format
  document.querySelectorAll('[data-t]').forEach(el => {
    el.textContent = t(el.dataset.t)
  })
  $('lang').setAttribute('aria-label', t('language'))
  for (const option of $('printScale').options) {
    if (option.value !== 'fit') option.textContent = percent(Number(option.value))
  }
  render()
}

function size(...values) {
  return values.map(format).join(' × ') + ' ' + t('unit')
}

function space(delta) {
  if (delta === 0) return t('exact')
  const n = format(Math.abs(delta))
  const key = delta < 0 ? 'short' : 'left'
  const singular = key + 'One'
  return t(n === '1' && words[singular] ? singular : key, {
    n: n === '0' ? '< ' + format(0.01) : n,
  })
}

function compare() {
  for (const direction of ['landscape', 'portrait']) {
    const option = layout?.options[direction]
    const label = [t(direction)]
    const count = $(direction + 'Count')
    count.textContent = option ? copies(option.grid.count) : ''
    if (option) label.push(count.textContent)
    for (const [axis, amount, title] of [
      ['W', option?.dx, 'horizontal'], ['H', option?.dy, 'vertical'],
    ]) {
      const cell = $(direction + axis)
      cell.textContent = option ? space(amount) : '—'
      cell.classList.toggle('short', amount < 0)
      label.push(t(title) + ' ' + cell.textContent)
    }
    $(direction).setAttribute('aria-label', label.join(', '))
  }
}

function copies(n) {
  return n === 1 ? t('oneCopy') : t('copies', { n })
}

function marginLabel() {
  if (!layout?.placement) return ''
  const { count, marginX, marginY } = layout.placement
  return t('edgeMargins', { copies: copies(count), x: size(marginX), y: size(marginY) })
}

function showLayout(gapError) {
  const grid = layout?.sheet.grid
  const checkbox = $('fillSheet')
  // Keep the user's choice through edits, even when only one copy now fits.
  checkbox.disabled = !checkbox.checked && (!grid || grid.count < 2)
  const capacity = $('capacity')
  capacity.classList.toggle('short', !!gapError || grid?.count === 0)
  if (!grid) capacity.textContent = gapError || t('invalid')
  else if (!grid.count) capacity.textContent = t('noCopies')
  else if (grid.count === 1) capacity.textContent = t('onlyOne')
  else capacity.textContent = t('capacity', grid)
  $('edgeMargins').textContent = marginLabel()
  const count = layout?.placement?.count
  $('downloadLabel').textContent = grid?.count > 1
    ? t('downloadMany', { copies: copies(count) }) : t('download')
}

function readBox() {
  const box = {}
  const errors = []
  for (const [id, [min, max]] of Object.entries(limits)) {
    const input = $(id + 'Value')
    box[id] = input.valueAsNumber
    const valid = validSize(id, box[id]) && !input.validity.badInput
    input.setAttribute('aria-label', t(id) + ' (' + t('unit') + ')')
    input.setAttribute('aria-invalid', String(!valid))
    if (valid) {
      input.setCustomValidity('')
      input.removeAttribute('aria-describedby')
      $(id).value = input.value
    } else {
      const message = document.createElement('div')
      message.id = id + 'Error'
      message.textContent = t('range', { field: t(id), min, max })
      errors.push(message)
      input.setCustomValidity(message.textContent)
      input.setAttribute('aria-describedby', message.id)
    }
    $(id).setAttribute('aria-valuetext', size($(id).valueAsNumber))
  }
  return { box, errors }
}

function readGap() {
  const gap = $('gap').valueAsNumber
  const gapError = validGap(gap) && !$('gap').validity.badInput ? '' : t('gapRange')
  $('gap').setCustomValidity(gapError)
  $('gap').setAttribute('aria-invalid', String(!!gapError))
  if (gapError) $('gap').setAttribute('aria-describedby', 'capacity')
  else $('gap').removeAttribute('aria-describedby')
  return { gap, gapError }
}

function currentScale() {
  const select = $('printScale')
  if (reduction) {
    // Never feed the rounded percentage back into the dimensions.
    const option = $('fitScale') || document.createElement('option')
    option.id = 'fitScale'
    option.value = 'fit'
    option.textContent = '≈ ' + percent(reduction.scale)
    if (!option.parentNode) select.append(option)
    select.value = 'fit'
    return reduction.scale
  }
  $('fitScale')?.remove()
  return Number(select.value)
}

function render() {
  const { box, errors } = readBox()
  const { gap, gapError } = readGap()
  const invalid = errors.length > 0 || !!gapError
  const orientation = $('portrait').checked ? 'portrait' : 'landscape'
  const scale = currentScale()
  const fill = $('fillSheet').checked
  layout = invalid ? null : plan(box, $('paper').value, orientation, scale, { gap, fill })
  const fits = !!layout?.sheet.fits
  $('save').disabled = !fits
  $('fit').classList.toggle('bad', !fits)
  $('sizeLabel').textContent = t(scale < 1 ? 'original' : 'sizes')
  $('best').hidden = true
  $('shrink').hidden = true
  $('restore').hidden = true
  $('art').hidden = invalid
  $('invalid').hidden = !invalid
  document.body.classList.toggle('printable', fits)
  compare()
  showLayout(gapError)

  if (invalid) {
    $('art').replaceChildren()
    $('art').removeAttribute('aria-label')
    $('pageStyle').textContent = ''
    $('status').textContent = ''
    $('sheetSize').textContent = ''
    $('invalid').textContent = $('result').textContent = gapError || t('invalid')
    $('detail').replaceChildren(...errors)
    return
  }

  const { width, height, sheet } = layout
  const paper = $('paper').selectedOptions[0].textContent
  const direction = t(orientation)
  $('art').innerHTML = svg(layout, format, t('unit'), true, marginLabel())
  $('status').textContent = t('net') + '  ' + size(width * scale, height * scale)
  $('sheetSize').textContent = paper + ' · ' + size(sheet.pw, sheet.ph)
  $('art').setAttribute('aria-label',
    [t('preview'), $('status').textContent, $('sheetSize').textContent, direction, marginLabel()]
      .filter(Boolean).join(', '))
  $('pageStyle').textContent = fits
    ? `@page { size: ${sheet.pw}mm ${sheet.ph}mm; margin: 0 }` : ''
  showFit(paper, orientation)
}

function showFit(paper, orientation) {
  const { w, d, h, scale, fill, sheet: { fits }, best, maxScale, options } = layout
  const direction = t(orientation)
  $('result').textContent = t(fits ? 'fits' : 'overflow', { paper, direction })
  $('detail').textContent = ''
  if (!options[best].fits) {
    $('result').textContent = t('neither')
    $('detail').textContent = t('suggest', {
      direction: t(best), percent: percent(maxScale),
      box: size(w * maxScale, d * maxScale, h * maxScale),
    })
    $('shrink').hidden = false
  } else if (orientation !== best) {
    $('detail').textContent = fill && fits ? t('moreCopies') : t(fits ? 'room' : 'change')
    $('best').textContent = t('better', { direction: t(best).toLowerCase() })
    $('best').hidden = false
  }
  if (reduction) {
    $('detail').textContent = t('scaled', {
      percent: percent(scale), box: size(w * scale, d * scale, h * scale),
    })
    $('restore').textContent = reduction.previousScale === '1'
      ? t('restore')
      : t('restoreScale', { percent: percent(Number(reduction.previousScale)) })
    $('restore').hidden = false
  } else if (scale < 1 && options[best].fits) {
    const actual = t('manualSize', { box: size(w * scale, d * scale, h * scale) })
    $('detail').textContent = [actual, $('detail').textContent].filter(Boolean).join(' ')
  }
}

function download() {
  if (!layout?.sheet.fits) return
  const file = new Blob([svg(layout, format, t('unit'), false, marginLabel())], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  const count = layout.placement.count
  link.download = count > 1 ? `fold-carton-${count}.svg` : 'fold-carton.svg'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function edit() {
  if (reduction) $('printScale').value = reduction.previousScale
  reduction = null
  render()
}

for (const [id, [min, max]] of Object.entries(limits)) {
  const slider = $(id)
  const input = $(id + 'Value')
  input.min = slider.min = min
  input.max = slider.max = max
  input.step = slider.step
  input.required = true
  slider.oninput = () => {
    input.value = slider.value
    edit()
  }
  input.oninput = edit
}
$('paper').onchange = edit
$('gap').oninput = render
$('fillSheet').onchange = () => {
  render()
  if ($('fillSheet').disabled) $('gap').focus()
}
$('printScale').onchange = () => {
  if ($('printScale').value !== 'fit') reduction = null
  render()
}
$('landscape').onchange = $('portrait').onchange = render
$('best').onclick = () => {
  $(layout.best).checked = true
  render()
  $('save').focus()
}
$('shrink').onclick = () => {
  reduction = {
    scale: layout.maxScale,
    previousScale: $('printScale').value,
    previous: $('portrait').checked ? 'portrait' : 'landscape',
  }
  $(layout.best).checked = true
  render()
  $('restore').focus()
}
$('restore').onclick = () => {
  $(reduction.previous).checked = true
  edit()
  $('shrink').focus()
}
$('save').onclick = download
$('lang').value = preference()
$('lang').onchange = () => {
  remember($('lang').value)
  translate()
}
window.addEventListener('languagechange', () => {
  if ($('lang').value === 'auto') translate()
})
translate()
