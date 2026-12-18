'use client'
import {usePathname} from 'next/navigation'

export default function SiteSchema({data}:{data:{'@graph':Array<{'@type':string}>}}) {
  const path=usePathname()
  const schema=['/','/ka','/updates'].includes(path)
    ? data
    : {...data, '@graph':data['@graph'].filter(item=>item['@type']!=='WebApplication')}
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g, '\\u003c')}} />
}
