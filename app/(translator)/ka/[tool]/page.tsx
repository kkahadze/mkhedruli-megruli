import {toolParams, pageInfo} from '@/utils/translatorPages'
import type {Tool} from '@/utils/languagePairs'
export function generateStaticParams(){return toolParams()}
export function generateMetadata({params}:{params:{tool:Tool}}){return pageInfo(params.tool,'ka')}
export default function Page(){return null}
