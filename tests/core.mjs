import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'
const { dimensions } = core
test('FoldCarton · dimensions', () => {
  assert.deepEqual(dimensions(64, 38, 65), [216, 161])
  assert.ok(dimensions(100, 80, 150)[0] > 297)
})
