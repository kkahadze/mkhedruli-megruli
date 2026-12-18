import {isRegional, type Code, type Pair} from './languagePairs'
import {mkhedruliToLatinized} from './transliterate'
import {tsovaLatin,tsovaScript} from './tsovaScript'

export const apiCode = (code:Code) => code === 'tsova-tush' ? 'tsova_tush' : code
const georgian = /[ა-ჿᲐ-Ჿ]/
const letter = new RegExp('\\p{L}', 'u')
const latin = new RegExp('\\p{Script=Latin}', 'u')
const digits = (s:string) => (s.match(/[0-9]+/g) || []).sort().join('|')
const normalize = (s:string) => s.normalize('NFC').trim()
const folded = (s:string) => normalize(s).toLowerCase().replace(/[.!?\s]+$/g, '')

export function promptFor(input:string, source:Code) {
  return source === 'tsova-tush' && georgian.test(input)
    ? tsovaLatin(input.replace(/[Ა-Ჿ]/g, c=>c.toLowerCase())) : input
}

export class TranslationIssue extends Error {}
function reject():never {throw new TranslationIssue('unverified')}

export type DisplayAnswer = {text:string, secondary:string}

// Parse only a final Argo result. Source fields can contain the original user's
// text, so never fall back to a legacy field if the response is inconsistent.
export function verifyEvent(event:unknown, pair:Pair, prompt:string):DisplayAnswer {
  if (!event || typeof event !== 'object') reject()
  const data = event as Record<string,unknown>
  if (data.error || !data.result || typeof data.result !== 'object') reject()
  const r = data.result as Record<string,unknown>
  if (r.source_language !== apiCode(pair.from) || r.target_language !== apiCode(pair.to) ||
      typeof r.translated_text !== 'string' || !r.translated_text.trim()) reject()
  if (r.source_text !== undefined &&
      (typeof r.source_text !== 'string' || normalize(r.source_text)!==normalize(prompt))) reject()
  const info=data.translation_info as {connector?:unknown}|undefined
  const bridge=isRegional(pair.from) && isRegional(pair.to)
  if (bridge ? info?.connector !== 'english' : info?.connector != null) reject()
  const raw=normalize(r.translated_text)
  const target=apiCode(pair.to)
  const script=georgian.test(raw) ? 'mkhedruli' : 'latinized'
  const legacy=pair.to==='mingrelian'||pair.to==='tsova-tush' ? target+'_'+script : target
  for (const value of [r.target_text,r[legacy]]) {
    if (value != null && value !== '' && (typeof value !== 'string'||normalize(value)!==raw)) reject()
  }
  if (/<<<|>>>|FINAL_TRANSLATION_HERE|\uFFFD|[\u202A-\u202E\u2066-\u2069]|^\s*(?:as an ai|(?:final )?translation\s*:|i (?:cannot|can't) translate\b)/i.test(raw)) reject()
  if ((pair.from==='svan'||pair.to==='svan'||pair.from==='tsova-tush'||pair.to==='tsova-tush')
      && digits(raw)!==digits(prompt)) reject()

  if (pair.to==='tsova-tush') {
    // Latin is valid here. Reject source echoes and obvious provider prose
    // before converting it to Georgian letters, where it looks convincing.
    if (georgian.test(raw) && latin.test(raw)) reject()
    if (pair.from==='english' && folded(raw)===folded(prompt) && (raw===raw.toLowerCase() || /\s/.test(raw))) reject()
    if (/\b(?:i am|here is|this is|the translation|i don't|sorry,? i|i'm sorry|as an ai)\b/i.test(raw)) reject()
  }
  const text=pair.to==='tsova-tush' ? tsovaScript(raw) : raw
  const chars=Array.from(text).filter(c=>letter.test(c) && c!=='ʼ')
  const count=chars.filter(c=>pair.to==='english'?latin.test(c):georgian.test(c)).length
  if ((!chars.length && letter.test(prompt)) || count*2<chars.length) reject()
  // A partly transliterated word is worse than a clear failure. Only retain
  // Latin names/acronyms outside Tsova-Tush if they were in the request.
  if (pair.to==='tsova-tush') {
    // Some dictionary entries mark optional sounds as [ħ] or [v].
    const withoutOptionalSounds = text.replace(/[ა-ჿ\u0300-\u036f]\[[ა-ჿʼ\u0300-\u036f]{1,4}\]/g,'')
    if (count!==chars.length || /[<>§™¨¤£¥=|\[\]]/.test(withoutOptionalSounds)) reject()
  }
  if (pair.to==='english' && count!==chars.length) {
    const foreign = text.split(new RegExp('[^\\p{L}\\p{M}]+','u')).filter(word=>Array.from(word).some(c=>letter.test(c) && !latin.test(c) && c!=='ʼ'))
    if (foreign.some(word=>!prompt.includes(word))) reject()
  }
  if(pair.to!=='english' && /[ა-ჿ][a-z]|[a-z][ა-ჿ]/i.test(text)) reject()
  if(pair.to!=='english' && (text.match(/[a-z]+/gi)||[]).some(token=>!prompt.includes(token))) reject()
  const secondary=pair.to==='english' ? '' : pair.to==='tsova-tush'
    ? tsovaLatin(raw) : mkhedruliToLatinized(text.toLowerCase())
  return {text,secondary:secondary!==text ? secondary : ''}
}

// Argo sends a single final data event, optionally interspersed with SSE comments.
export function parseTranslation(body:string, pair:Pair, prompt:string, local=false) {
  let answer:DisplayAnswer|undefined
  for (const line of body.split(/\r?\n/)) {
    if(!line.startsWith('data:')) continue
    const payload=line.slice(5).trim()
    if(payload==='[DONE]') continue
    let event
    try { event=JSON.parse(payload) } catch {reject()}
    if(event?.error) {
      if (local && String(event.error).includes('Server-side API key not configured')) throw new TranslationIssue('offline')
      if (String(event.error).includes('capacity reached')) throw new TranslationIssue('busy')
      reject()
    }
    if(!event?.result || answer) reject()
    answer=verifyEvent(event,pair,prompt)
  }
  return answer??reject()
}
