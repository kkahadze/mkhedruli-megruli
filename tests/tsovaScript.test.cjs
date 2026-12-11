const test = require('node:test')
const assert = require('node:assert/strict')
const { tsovaScript, tsovaLatin } = require('../coverage/model-tests/tsovaScript')
test('Tsova Tush greeting preserves dictionary spelling in both directions', () => {
  const script = 'ჰეჲ, მოჰ̡ ვაჰ̡ო̂?'
  assert.equal(tsovaScript('Hej, moħ vaħô?'), script)
  assert.equal(tsovaLatin(script), 'hej, moħ vaħô?')
})
test('Preserve ejectives, nasalization, marked vowels and punctuation', () => {
  const latin = 'čʼāⁿ, qʼqʼŏ ɬ ħ ʕ Ɂ šǯ.'
  assert.equal(tsovaLatin(tsovaScript(latin)), latin)
})
test('crossed loop and doubled spellings preserve consonant length', () => {
  for (const char of 'თტლსშყხჴ') {
    const latin = tsovaLatin(char)
    for (const s of [char+'͙', char+'ჾ', char+char, latin+'͙']) {
      assert.equal(tsovaLatin(s), latin+latin)
      assert.equal(tsovaScript(s), char+char)
    }
  }
  assert.equal(tsovaLatin('ჰჾ ჰ̡ ლʻ'), 'ħ ħ ɬ')
  assert.equal(tsovaScript('q q͙ q̣͙'), 'ჴ ჴჴ ყყ')
})
test('nasal vowels retain their length and nasality on swap', () => {
  assert.equal(tsovaScript('ã ā̃ ɫ'), 'აჼ ა̄ჼ ლʼ')
  assert.equal(tsovaLatin('ა̃ ა̄ჼ'), 'aⁿ āⁿ')
})
