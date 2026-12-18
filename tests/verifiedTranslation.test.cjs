const {test} = require('node:test')
const assert = require('node:assert/strict')
const {all, isRegional} = require('../coverage/model-tests/languagePairs')
const {verifyEvent,parseTranslation,promptFor,apiCode} = require('../coverage/model-tests/verifiedTranslation')
const {tsovaScript,tsovaLatin}=require('../coverage/model-tests/tsovaScript')
const words={mingrelian:'სერი',english:'night',georgian:'ღამე',svan:'ლე̄თ','tsova-tush':'buysā'}
const event=({from,to},value=words[to])=>({
  result:{source_language:apiCode(from),target_language:apiCode(to),source_text:words[from],translated_text:value,target_text:value},
  translation_info:isRegional(from)&&isRegional(to)?{connector:'english'}:undefined
})
for (const from of all) for (const to of all) {
 if (from===to) continue
 const pair={from,to}
 test(from+' → '+to+' validates final result and rejects mismatches',()=>{
   const e=event(pair)
   assert.equal(verifyEvent(e,pair,words[from]).text,to==='tsova-tush'?'ბუჲსა̄':words[to])
   for(const change of [{source_language:apiCode(to)},{target_language:apiCode(from)},{source_text:'stale request'}, {translated_text:' '},{target_text:'conflict'},{translated_text:7}]){
     assert.throws(()=>verifyEvent({...e,result:{...e.result,...change}},pair,words[from]),/unverified/)
   }
   assert.throws(()=>verifyEvent({...e,translation_info:e.translation_info?undefined:{connector:'english'}},pair,words[from]))
   assert.throws(()=>verifyEvent(event(pair,'Привет!'),pair,words[from]))
 })
}
test('does not launder an English intermediate, analysis, errors or extraction artifacts',()=>{
 for (const [to,bad] of Object.entries({'tsova-tush':['night','I am a student.','<<<TRANSLATION>>>','§ foo','[tt]','[unverified hint]','FINAL_TRANSLATION_HERE','here is your result','latin f','ნანy'],svan:['This is wrong','добрый','ლიც water','�'],mingrelian:['Hello','English answer'],georgian:['hello','This is wrong']})){
   const p={from:'english',to}
   for (const x of bad)assert.throws(()=>verifyEvent(event(p,x),p,'night'),/unverified/,x)
 }
 const p={from:'svan',to:'english'}
 for(const bad of ['ღამე','hello мать','hello ღამე'])assert.throws(()=>verifyEvent(event(p,bad),p,words.svan))
 const tt={from:'georgian',to:'tsova-tush'}
 assert.equal(verifyEvent(event(tt,'sogo[ħ]'),tt,words.georgian).text,'სოგო[ჰ̡]')
})
test('no duplicate, truncated or conflicting SSE final events, accepts CRLF and comments',()=>{
 const p={from:'english',to:'svan'},line='data: '+JSON.stringify(event(p))
 for(const body of ['',line+'\n'+line,line+'\ndata: {','data: {"error":"bad"}\n'+line,line+'\ndata: {"error":"bad"}'])assert.throws(()=>parseTranslation(body,p,'night'))
 assert.equal(parseTranslation(': keepalive\r\n'+line+'\r\n\r\n',p,'night').text,words.svan)
 assert.throws(()=>parseTranslation('data: {"error":"Server-side API key not configured"}',p,'night',true),/offline/)
})
test('do not drop, change or invent digits',()=>{
 const p={from:'english',to:'svan'},e=event(p,'ნინოს 7-ჟი ლოხტუ̈ლ.')
 const input='Call Nino at 7.'
 e.result.source_text=input
 assert.equal(verifyEvent(e,p,input).text,e.result.translated_text)
 for(const x of ['ნინოს ლოხტუ̈ლ.','ნინოს 9-ჟი ლოხტუ̈ლ.','ნინოს 7-ჟი ლოხტუ̈ლ. 7']){
  assert.throws(()=>verifyEvent({...e,result:{...e.result,translated_text:x,target_text:x}},p,input))
 }
})
test('script handling for punctuation, Georgian capitals, aliases and mixed input',()=>{
 assert.equal(tsovaScript('buysā'),'ბუჲსა̄')
 assert.equal(tsovaScript('yɣʔ'),'ჲღჸ')
 assert.equal(promptFor('“ნან”','tsova-tush'),'“nan”')
 assert.equal(promptFor('…ᲜᲐᲜ','tsova-tush'),'…nan')
 assert.equal(promptFor('42 ნან + Nino','tsova-tush'),'42 nan + Nino')
 assert.equal(promptFor('მიყვარხარ','georgian'),'მიყვარხარ')
 assert.equal(tsovaLatin(tsovaScript('Hej, moħ vaħô?')),'hej, moħ vaħô?')
})

test('language choices and swaps always lead to a distinct, routable pair',()=>{
 const {choose, startPair, url, pathTool, pairTool}=require('../coverage/model-tests/languagePairs')
 for(const locale of ['en','ka']){
  assert.deepEqual(startPair('mingrelian',locale),{from:locale==='ka'?'georgian':'english',to:'mingrelian'})
  for (const from of all) for (const to of all) {
   if (from===to) continue
   for(const side of ['from','to']) for(const lang of all) {
    const next=choose({from,to},side,lang)
    assert.equal(next[side],lang)
    assert.notEqual(next.from,next.to)
    assert.equal(pathTool(url(pairTool(next),locale)),pairTool(next))
   }
  }
 }
})
