'use client'
import {useEffect,useId,useRef,useState} from 'react'
import {useLanguage} from '@/contexts/LanguageContext'
import {all,original,extra,names,type Code,type Pair,type Side} from '@/utils/languagePairs'

function Picker({options, label, current, active, pick, group}:{
  options:readonly Code[],label:string,current:Code,active?:boolean,pick:(code:Code)=>void,group:string
}){
  const {language}=useLanguage()
  const text=names[language]
  const id=useId()
  const [open,setOpen]=useState(false)
  const root=useRef<HTMLDivElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(!open)return
    const box=root.current!
    const close=(e:Event)=>{if(!box.contains(e.target as Node))setOpen(false)}
    document.addEventListener('pointerdown',close)
    document.addEventListener('focusin',close)
    const first=box.querySelector<HTMLButtonElement>('[aria-checked=true]')||box.querySelector<HTMLButtonElement>('[role=menuitemradio]')
    first?.focus({preventScroll:true})
    return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('focusin',close)}
  },[open])
  function dismiss(){setOpen(false);trigger.current?.focus({preventScroll:true})}
  const name=label||(language==='ka'?'სხვა ენა':'Change regional language')
  return <div className="picker" ref={root} onKeyDown={e=>{
    if(e.key==='Escape'){e.preventDefault();dismiss();return}
    if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
    e.preventDefault()
    if(!open){setOpen(true);return}
    const buttons=Array.from(root.current!.querySelectorAll<HTMLButtonElement>('[role=menuitemradio]'))
    const index=buttons.indexOf(document.activeElement as HTMLButtonElement)
    const i=e.key==='Home'?0:e.key==='End'?buttons.length-1:(buttons.length+index+(e.key==='ArrowDown'?1:-1))%buttons.length
    buttons[i]?.focus({preventScroll:true})
  }}>
    <button className={'lang-tab trigger'+(active?' selected':'')} ref={trigger} aria-label={group+' · '+name} type="button"
      aria-expanded={open} aria-haspopup="menu" aria-controls={open?id:undefined} onClick={()=>setOpen(!open)}>
      {label&&<span>{label}</span>}
      <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    {open&&<div className="language-pop" id={id} role="menu" aria-label={group}>
      {options.map(code=><button type="button" key={code} role="menuitemradio" aria-checked={code===current} tabIndex={-1}
        onClick={()=>{dismiss();pick(code)}}>{text[code]}{code===current&&<span aria-hidden="true">✓</span>}</button>)}
    </div>}
  </div>
}

export default function LanguageTabs({pair,pick,side}:{
  pair:Pair,pick:(side:Side,code:Code)=>void,side:Side
}){
  const {language,t}=useLanguage()
  const text=names[language]
  const row=useRef<HTMLDivElement>(null)
  const labels=useRef<HTMLSpanElement>(null)
  const [tabGap,setTabGap]=useState<number|null>(null)
  useEffect(()=>{
    const bar=row.current, names=labels.current
    if (!bar || !names) return
    // Measure the translated labels independently of the current selection.
    // Both rows can use the full width when the mobile layout stacks them.
    const fit=()=>{
      const spare=bar.getBoundingClientRect().width-names.getBoundingClientRect().width
      const gap=Math.floor(spare/(all.length-1))
      setTabGap(gap>=10 ? Math.min(gap,16) : null)
    }
    fit()
    const observer=new ResizeObserver(fit)
    observer.observe(bar)
    observer.observe(names)
    return ()=>observer.disconnect()
  },[language])
  const expanded=tabGap!==null
  const selected=pair[side], onChoose=(code:Code)=>pick(side,code)
  const group=t(side==='from'?'sourceLanguage':'targetLanguage')
  const shared={current:selected,group,pick:onChoose}
  const tab=(code:Code)=>(
    <button type="button" key={code} onClick={()=>onChoose(code)} aria-pressed={selected===code}
      className={[
        'whitespace-nowrap border-b-2 pb-1 text-[13px] font-medium transition-colors',
        selected===code
          ? 'border-[var(--accent)] text-[var(--accent)]'
          : 'border-transparent text-[var(--muted)] hover:text-[var(--foreground)]',
      ].join(' ')}
    >{text[code]}</button>
  )
  const showExtra=selected==='svan'||selected==='tsova-tush'
  return <div ref={row} className={['bar-side',side,'more','flex flex-wrap items-center justify-center gap-4',side==='from'?'sm:justify-start':'sm:justify-end'].join(' ')}
    style={expanded?{columnGap:tabGap}:undefined}
    role="group" aria-label={group}>
    <span className="invisible absolute h-0 w-0 overflow-hidden" aria-hidden="true">
      <span ref={labels} className="flex w-max whitespace-nowrap text-[13px] font-medium">
        {all.map(code=><span key={code}>{text[code]}</span>)}
      </span>
    </span>
    {original.map(tab)}
    {expanded ? extra.map(tab) :
      <Picker {...shared} options={extra} label={showExtra?text[selected]:(language==='ka'?'სხვა':'More')} active={showExtra}/>}
  </div>
}
