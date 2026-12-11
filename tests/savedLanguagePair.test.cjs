const test = require('node:test')
const assert = require('node:assert/strict')
const { isSavedLanguagePairEnabled } = require('../coverage/model-tests/savedLanguagePair.js')

test('saved Tsova selections follow the preview flag in both directions', () => {
  for (const partner of ['english', 'georgian', 'mingrelian']) {
    for (const [source, target] of [['tsova_tush', partner], [partner, 'tsova_tush']]) {
      assert.equal(isSavedLanguagePairEnabled(source, target, false), false)
      assert.equal(isSavedLanguagePairEnabled(source, target, true), true)
    }
  }
})
test('saved ordinary pairs remain enabled and unsupported pairs are rejected', () => {
  assert.equal(isSavedLanguagePairEnabled('georgian', 'mingrelian', false), true)
  assert.equal(isSavedLanguagePairEnabled('mingrelian', 'english', false), true)
  for (const pair of [['tsova_tush', 'tsova_tush'],
                      ['english', 'english'], [null, 'english'], ['unknown', 'english']]) {
    assert.equal(isSavedLanguagePairEnabled(...pair, true), false)
  }
})
