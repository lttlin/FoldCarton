import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import languages from '../i18n.js'
const { detect, preference, remember, messages } = languages

test('language list order, regional variants and English fallback', () => {
  assert.equal(detect(['fr-FR', 'es-MX', 'ko-KR'], 'ja'), 'es')
  assert.equal(detect(['en-GB', 'zh-CN'], 'zh-CN'), 'en')
  assert.equal(detect([], 'JA-jp'), 'ja')
  assert.equal(detect(undefined, 'ko_KR'), 'ko')
  assert.equal(detect(['es-419']), 'es')
  assert.equal(detect(['de-CH'], 'fr-CA'), 'en')
  assert.equal(detect([null, '', 'constructor', 'jargon']), 'en')
  assert.equal(detect(), 'en')
})

test('Chinese script wins over region, including HK, MO and TW', () => {
  for (const tag of ['zh', 'zh-CN', 'zh-SG', 'zh-Hans-TW', 'ZH_hans_hk', 'zh-Hans-MO'])
    assert.equal(detect([tag]), 'zh-Hans', tag)
  for (const tag of ['zh-Hant', 'zh-hant-cn', 'zh-TW', 'zh-HK', 'zh-MO', 'zh_Hant_SG'])
    assert.equal(detect([tag]), 'zh-Hant', tag)
})

test('native selector, translated labels, result placeholders and units', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const selector = html.match(/<select id="lang"[\s\S]*?<\/select>/)[0]
  const options = [...selector.matchAll(/<option value="(.*?)"/g)].map(m => m[1])
  assert.deepEqual(options, ['auto', 'en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es'])
  assert.deepEqual(Object.keys(messages), options.slice(1))
  const labels = [...html.matchAll(/data-t="(.*?)"/g)].map(m => m[1])
  const fields = value => (value.match(/\{\w+\}/g) || []).sort()
  for (const [language, dictionary] of Object.entries(messages)) {
    for (const key of new Set([...labels, ...Object.keys(messages.en)])) {
      assert.ok(dictionary[key]?.trim(), language + ' ' + key)
      assert.deepEqual(fields(dictionary[key]), fields(messages.en[key]), language + ' ' + key)
    }
    assert.ok(dictionary.print.includes('100') && dictionary.print.includes('20'))
  }
})

test('only the FoldCarton preference is stored, auto clears it, blocked storage is harmless', t => {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (before) Object.defineProperty(globalThis, 'localStorage', before)
    else delete globalThis.localStorage
  })
  const languagePreferenceName = 'lttlin.FoldCarton.lang.v1'
  const data = new Map([['lang', 'en'], [languagePreferenceName, 'invalid']])
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: name => data.get(name),
      setItem: (name, value) => data.set(name, value),
      removeItem: name => data.delete(name),
    },
  })
  assert.equal(preference(), 'auto')
  remember('ko')
  assert.equal(preference(), 'ko')
  assert.equal(data.get(languagePreferenceName), 'ko')
  remember('auto')
  assert.deepEqual([...data], [['lang', 'en']])
  assert.equal(preference(), 'auto')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('Storage blocked') },
  })
  assert.equal(preference(), 'auto')
  assert.doesNotThrow(() => remember('ja'))
  assert.doesNotThrow(() => remember('auto'))
})
