'use client'

import {names, url} from '@/utils/languagePairs'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'

export default function SiteFooter() {
  const { language, t } = useLanguage()

  return (
    <footer className="border-t border-[color:var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <nav aria-label={language === 'ka' ? 'ქვედა მენიუ' : 'Footer'} className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {(['mingrelian','georgian','svan','tsova-tush'] as const).map(tool => (
            <Link key={tool} href={url(tool,language)} prefetch={false} className="transition-colors hover:text-[var(--accent)]">
              {names[language][tool]}
            </Link>
          ))}
          <Link href="/updates" className="transition-colors hover:text-[var(--accent)]">
            {t('footerUpdates')}
          </Link>
        </nav>
        <p className="text-xs text-[var(--muted)]">{t('footerLastUpdated')}</p>
      </div>
    </footer>
  )
}
