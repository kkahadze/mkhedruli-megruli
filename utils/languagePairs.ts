import type {Language} from './translations'

export const original = ['mingrelian','georgian','english'] as const
export const extra = ['svan','tsova-tush'] as const
export const regional = ['mingrelian',...extra] as const
export const all = [...original,...extra] as const
export type Code = typeof all[number]
export type Tool = Exclude<Code,'english'>
export type Pair = {from:Code,to:Code}
export type Side = keyof Pair
export const isRegional = (k:Code): k is typeof regional[number] => k !== 'georgian' && k !== 'english'
export const pairTool = ({from,to}:Pair): Tool => isRegional(to) ? to : isRegional(from) ? from : 'georgian'
export const pathTool = (path:string): Tool => {
  const last=path.split('/').filter(Boolean).pop()
  return last==='svan'||last==='tsova-tush'||last==='georgian' ? last : 'mingrelian'
}
export const url = (tool:Tool,lang:Language) => ((lang==='ka'?'/ka':'')+(tool==='mingrelian'?'':'/'+tool)) || '/'
export const names = {
  en: {mingrelian:'Mingrelian', georgian:'Georgian', english:'English', svan:'Svan', 'tsova-tush':'Tsova-Tush'},
  ka: {mingrelian:'მეგრული', georgian:'ქართული', english:'ინგლისური', svan:'სვანური', 'tsova-tush':'წოვა-თუშური'},
}
export function title(tool:Tool, lang:Language) {
  return names[lang][tool]+(lang==='ka'?' მთარგმნელი':' Translator')
}
export function startPair(tool:Tool, lang:Language):Pair {
  if(tool==='georgian' && lang==='ka')return {from:'georgian',to:'english'}
  return {from:lang==='ka'?'georgian':'english',to:tool}
}
export function choose(pair:Pair, side:Side, code:Code):Pair {
  const other=side==='from'?'to':'from'
  if (original.some(k=>k===pair.from) && original.some(k=>k===pair.to) && original.some(k=>k===code)) {
    const fallback = code==='mingrelian' ? 'georgian' : 'mingrelian'
    return {...pair, [side]:code, [other]:pair[other]===code ? fallback : pair[other]}
  }
  const next={...pair, [side]:code}
  if(next[other]===code) next[other]=pair[side]
  return next
}
