'use client'

import Image from 'next/image'
import Link from 'next/link'
import { translatorUrls } from '@/utils/translatorUrls'
import { useLanguage } from '@/contexts/LanguageContext'

interface NavbarProps {
  heading?: string
  switchTo?: string
  home?: string
  onSettingsClick?: () => void
  hasApiKey: boolean
  showSettings?: boolean
  translatorPage?: boolean
}

export default function Navbar({
  heading, switchTo, home,
  onSettingsClick,
  hasApiKey,
  showSettings = true,
  translatorPage = false,
}: NavbarProps) {
  const { language, setLanguage, t } = useLanguage()
  const BrandTitle = translatorPage ? 'h1' : 'span'

  const otherLanguage = language === 'en' ? 'ka' : 'en'
  const switchLabel = t(language === 'en' ? 'switchToGeorgian' : 'switchToEnglish')
  const switchContent = (
    <>
      <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
      </svg>
      <span lang={otherLanguage} className="hidden sm:inline">{otherLanguage === 'ka' ? 'ქარ' : 'EN'}</span>
    </>
  )
  const switchProps = {
    className: 'flex h-10 items-center gap-2 rounded-md border border-[color:var(--border)] bg-white px-3 text-sm font-medium text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
    title: switchLabel,
    'aria-label': switchLabel,
  }

  return (
    <nav className="border-b border-[color:var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link
            href={home ?? translatorUrls[language]}
            className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            aria-label={heading ?? t('appTitle')}
          >
            <Image
              src="/mkhedruli-logo.png"
              alt="Mkhedruli Logo"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-md"
            />
            <BrandTitle className="truncate text-[15px] font-semibold text-[var(--foreground)] sm:text-base">
              {heading ?? t('appTitle')}
            </BrandTitle>
          </Link>
          
          <div className="flex shrink-0 items-center gap-2">
            {/* Language Toggle */}
            {translatorPage ? (
              <Link scroll={false} href={switchTo ?? translatorUrls[otherLanguage]} hrefLang={otherLanguage} {...switchProps}>{switchContent}</Link>
            ) : (
              <button type="button" onClick={() => setLanguage(otherLanguage)} {...switchProps}>{switchContent}</button>
            )}

            {/* Settings Button - Only show if settings are enabled */}
            {showSettings && onSettingsClick && (
              <button
                onClick={onSettingsClick}
                className="relative flex h-10 items-center gap-2 rounded-md border border-[color:var(--border)] bg-white px-3 text-sm font-medium text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                title={t('settings')}
                aria-label={t('settings')}
              >
                <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="hidden sm:inline">{t('settings')}</span>
                {!hasApiKey && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
