import type {Metadata} from 'next'
import {title,url,names,type Tool} from './languagePairs'
import type {Language} from './translations'
export const toolParams=()=>['svan','tsova-tush','georgian'].map(tool=>({tool}))
export function pageInfo(tool:Tool, lang:Language):Metadata {
  const en=url(tool,'en'),ka=url(tool,'ka')
  const heading = title(tool,lang)+(tool==='tsova-tush'&&lang==='en'?' (Batsbi)':'')+(lang==='ka'?' — მხედრული':' — Mkhedruli')
  const description = lang==='en'?'Translate '+names.en[tool]+' with Mkhedruli.':title(tool,'ka')+' — მხედრული'
  return {
    title:heading,description,keywords:null,
    openGraph:{type:'website',url:url(tool,lang),siteName:'Mkhedruli',title:heading,description},
    twitter:{card:'summary',title:heading,description},
    alternates:{canonical:url(tool,lang),languages:{en,ka,'x-default':en}}
  }
}
