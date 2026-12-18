// Argo practical Latin, with the Bertlani dictionary's hooked ჰ.
// Decompose before matching so vowel length, reduction and tone marks survive.
const letters: Record<string, string> = {
  "qʼqʼ": "ყყ",
  "tʼtʼ": "ტტ",
  "čʼ": "ჭ",
  "cʼ": "წ",
  "kʼ": "კ",
  "pʼ": "პ",
  "qʼ": "ყ",
  "tʼ": "ტ",
  "ɬ": "ლʼ",
  "tt": "თთ",
  "ss": "სს",
  "ll": "ლლ",
  "xx": "ხხ",
  "qq": "ჴჴ",
  "ŏ": "ო̆",
  "ŭ": "უ̆",
  "č": "ჩ",
  "š": "შ",
  "ž": "ჟ",
  "ʒ": "ძ",
  "ǯ": "ჯ",
  "ğ": "ღ",
  "ħ": "ჰ̡",
  "ʕ": "ჵ",
  "Ɂ": "ჸ",
  "ⁿ": "ჼ",
  "a": "ა",
  "b": "ბ",
  "c": "ც",
  "d": "დ",
  "e": "ე",
  "g": "გ",
  "h": "ჰ",
  "i": "ი",
  "j": "ჲ",
  "k": "ქ",
  "l": "ლ",
  "m": "მ",
  "n": "ნ",
  "o": "ო",
  "p": "ფ",
  "q": "ჴ",
  "r": "რ",
  "s": "ს",
  "t": "თ",
  "u": "უ",
  "v": "ვ",
  "w": "ჳ",
  "x": "ხ",
  "z": "ზ"
}

function converter(entries: [string, string][], ignoreCase: boolean) {
  const table = new Map(entries.map(([key, value]) => [key.normalize('NFD').toLowerCase(), value]))
  const keys = Array.from(table.keys()).sort((a, b) => b.length - a.length)
  const pattern = new RegExp(keys.join('|'), ignoreCase ? 'gi' : 'g')
  return (text: string) => text.normalize('NFD')
    .replace(/([cčkptqჰლ]|č)['’ʻ]/gi, '$1ʼ')
    .replace(pattern, match => table.get(match.toLowerCase()) ?? match)
    .normalize('NFC')
}

const toScript = converter(Object.entries(letters), true)
const aliases = converter([
  ['ḳ','kʼ'], ['ṭ','tʼ'], ['p̣','pʼ'], ['q̣','qʼ'], ['c̣','cʼ'], ['č̣','čʼ'],
  ['ɫ','ɬ'], ['lʻ','ɬ'], ['lʼ','ɬ'], ['h̡','ħ'], ['hჾ','ħ'], ['h⁊','ħ'],
], true)

// The PDF decoder used U+0359 for a crossed loop. Preserve length.
function normalizeMarks(text: string) {
  return aliases(text).normalize('NFD')
    .replace(/([aeiouაეიოუ])([\u0300-\u036f]*̃[\u0300-\u036f]*)/gi,
      (_, vowel, marks) => vowel + marks.replace(/̃/g, '') + (/[აეიოუ]/.test(vowel) ? 'ჼ' : 'ⁿ'))
    .normalize('NFC').replace(/(qʼ|tʼ|[თტლსშყხჴtlsšxq])[͙ჾ]/gi, '$1$1')
}

export function tsovaScript(text: string) {
  // The IDS lexicon also uses y, ɣ and ʔ for these three letters.
  return toScript(normalizeMarks(text).replace(/[yY]/g,'j').replace(/ɣ/g,'ğ').replace(/ʔ/g,'Ɂ'))
}
const toLatin = converter([
  ...Object.entries(letters).map(([latin, script]): [string, string] => [script, latin]),
  ['ჰჾ','ħ'], ['ჰ⁊','ħ'], ['ჰʼ', 'ħ'], ['ჸჵ', 'ʕ'],
], false)

export const tsovaLatin = (text: string) => toLatin(normalizeMarks(text))
