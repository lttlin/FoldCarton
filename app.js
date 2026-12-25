'use strict'

const $ = (id) => document.getElementById(id)
const { limits, validSize, plan, svg } = FoldCarton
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

function render() {
  const { box, errors } = readBox()
  const invalid = errors.length > 0
  const orientation = $('portrait').checked ? 'portrait' : 'landscape'
  layout = invalid ? null : plan(box, $('paper').value, orientation, reduction?.scale)
  const fits = !!layout?.sheet.fits
  $('save').disabled = !fits
  $('fit').classList.toggle('bad', !fits)
  $('sizeLabel').textContent = t(reduction ? 'original' : 'sizes')
  $('best').hidden = true
  $('shrink').hidden = true
  $('restore').hidden = true
  $('art').hidden = invalid
  $('invalid').hidden = !invalid
  document.body.classList.toggle('printable', fits)
  compare()

  if (invalid) {
    $('art').replaceChildren()
    $('art').removeAttribute('aria-label')
    $('pageStyle').textContent = ''
    $('status').textContent = ''
    $('sheetSize').textContent = ''
    $('invalid').textContent = $('result').textContent = t('invalid')
    $('detail').replaceChildren(...errors)
    return
  }

  const { w, d, h, width, height, scale, sheet, best, maxScale, options } = layout
  const paper = $('paper').selectedOptions[0].textContent
  const direction = t(orientation)
  $('art').innerHTML = svg(layout, format, t('unit'), true)
  $('status').textContent = t('net') + '  ' + size(width * scale, height * scale)
  $('sheetSize').textContent = paper + ' · ' + size(sheet.pw, sheet.ph)
  $('art').setAttribute('aria-label',
    [t('preview'), $('status').textContent, $('sheetSize').textContent, direction].join(', '))
  $('pageStyle').textContent = fits
    ? `@page { size: ${sheet.pw}mm ${sheet.ph}mm; margin: 0 }` : ''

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
    $('detail').textContent = t(fits ? 'room' : 'change')
    $('best').textContent = t('better', { direction: t(best).toLowerCase() })
    $('best').hidden = false
  }
  if (reduction) {
    $('detail').textContent = t('scaled', {
      percent: percent(scale), box: size(w * scale, d * scale, h * scale),
    })
    $('restore').hidden = false
  }
}

function download() {
  if (!layout?.sheet.fits) return
  const file = new Blob([svg(layout, format, t('unit'))], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'fold-carton.svg'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function edit() {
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
$('landscape').onchange = $('portrait').onchange = render
$('best').onclick = () => {
  $(layout.best).checked = true
  render()
  $('save').focus()
}
$('shrink').onclick = () => {
  reduction = {
    scale: layout.maxScale,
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
