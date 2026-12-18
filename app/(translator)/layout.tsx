'use client'

import { useState, useEffect, useMemo, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { mkhedruliToLatinized, latinizedToMkhedruli } from '@/utils/transliterate'
import Navbar from '@/components/Navbar'
import SettingsModal from '@/components/SettingsModal'
import { useLanguage } from '@/contexts/LanguageContext'
import { isTranslationLanguage } from '@/utils/siteDefaults'
import { usePathname, useRouter } from 'next/navigation'
import { choose, isRegional, names, pairTool, pathTool, startPair, title, url, type Code, type Pair, type Side } from '@/utils/languagePairs'
import { tsovaScript } from '@/utils/tsovaScript'
import LanguageTabs from '@/components/LanguageBar'
import './languageMenu.css'

import {apiCode, parseTranslation, promptFor, TranslationIssue, type DisplayAnswer} from '@/utils/verifiedTranslation'
import {
  DEFAULT_MODEL,
  getReasoningEffortForModel,
  loadSelectedModel,
  MODEL_STORAGE_KEY,
  models,
  SERVER_KEY_MODELS,
} from '@/utils/translationModels'

// Toggle this to show/hide settings UI (API keys will be handled server-side when false)
const SHOW_SETTINGS = true
const VISITOR_ID_STORAGE_KEY = 'mingrelian_visitor_id'
const VISITOR_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/
const AUTO_TRANSLATE_DELAY_MS = 1000
const LEGACY_API_KEY_STORAGE_KEYS = [
  'mingrelian_openai_key',
  'mingrelian_anthropic_key',
  'mingrelian_remember_openai_key',
  'mingrelian_remember_anthropic_key',
] as const

const createAnonymousVisitorId = () => {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID()
  }

  return `visitor_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`
}

const getAnonymousVisitorId = () => {
  try {
    const savedVisitorId = localStorage.getItem(VISITOR_ID_STORAGE_KEY)
    if (savedVisitorId && VISITOR_ID_PATTERN.test(savedVisitorId)) {
      return savedVisitorId
    }

    const nextVisitorId = createAnonymousVisitorId()
    localStorage.setItem(VISITOR_ID_STORAGE_KEY, nextVisitorId)
    return nextVisitorId
  } catch {
    return createAnonymousVisitorId()
  }
}

export default function TranslatorLayout({ children }: { children: ReactNode }) {
  const { language, t } = useLanguage()
  const [inputText, setInputText] = useState('')
  const path = usePathname()
  const router = useRouter()
  const tool = pathTool(path)
  const heading = title(tool,language)
  const [pairs,setPairs] = useState<Partial<Record<typeof tool, Pair>>>({})
  const pair = pairs[tool] ?? startPair(tool,language)
  const {from:sourceLanguage,to:targetLanguage} = pair

  const usesEnglish = isRegional(sourceLanguage) && isRegional(targetLanguage)

  function go(next:Pair) {
    const key = pairTool(next)
    setPairs(prev=>({...prev,[key]:next}))
    if (key !== tool) router.push(url(key,language),{scroll:false})
  }
  function pick(side:Side,code:Code) { go(choose(pair,side,code)) }
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL)
  const [openaiKey, setOpenaiKey] = useState('')
  const [anthropicKey, setAnthropicKey] = useState('')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeRequestRef = useRef<AbortController | null>(null)
  const requestIdRef = useRef(0)
  const translateRef = useRef<() => void>(() => {})
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [preferencesReady, setPreferencesReady] = useState(false)
  const [answer,setAnswer] = useState<(DisplayAnswer & {request:string}) | null>(null)
  const request = JSON.stringify([sourceLanguage,targetLanguage,inputText,selectedModel])
  // Effects run after paint. Never relabel the previous result for that one frame.
  const result = answer?.request===request ? answer : null

  // Load saved preferences
  useEffect(() => {
    // Remove keys saved by older versions. New credentials stay in memory.
    for (const key of LEGACY_API_KEY_STORAGE_KEYS) {
      localStorage.removeItem(key)
    }

    const source = localStorage.getItem('mingrelian_source_lang')
    const target = localStorage.getItem('mingrelian_target_lang')
    if (isTranslationLanguage(source) && isTranslationLanguage(target) && source !== target) {
      const saved = {from:source,to:target}
      setPairs({[pairTool(saved)]: saved})
    }
    setSelectedModel(loadSelectedModel(localStorage))
    setPreferencesReady(true)
  }, [])

  // Save preferences when they change
  useEffect(() => {
    if (!preferencesReady) return
    localStorage.setItem(MODEL_STORAGE_KEY, selectedModel)
  }, [preferencesReady, selectedModel])

  useEffect(() => {
    // Visiting another language must never replace the homepage preference.
    const saved = pairs.mingrelian
    if (preferencesReady && saved && isTranslationLanguage(saved.from) && isTranslationLanguage(saved.to)) {
      localStorage.setItem('mingrelian_source_lang', saved.from)
      localStorage.setItem('mingrelian_target_lang', saved.to)
    }
  }, [preferencesReady, pairs.mingrelian])

  const getProvider = () => {
    return models.find(m => m.value === selectedModel)?.provider || 'openai'
  }

  const getApiKeyForProvider = (provider: string) => {
    if (provider === 'anthropic') return anthropicKey
    return openaiKey
  }

  const selectedModelSupportsServerKey = () => {
    return SERVER_KEY_MODELS.has(selectedModel)
  }

  const hasApiKey = () => {
    if (selectedModelSupportsServerKey()) return true
    return getApiKeyForProvider(getProvider()).length > 0
  }

  // Use the Tsova-Tush script conventions for the input preview too.
  const inputTransliteration = useMemo(() => {
    if (!inputText.trim()) return ''
    if (sourceLanguage === 'english') return ''
    
    const isGeorgian = /[ა-ჿᲐ-Ჿ]/.test(inputText)
    if (sourceLanguage === 'tsova-tush') {
      return isGeorgian ? promptFor(inputText,sourceLanguage) : tsovaScript(inputText)
    }
    if (sourceLanguage === 'svan' && !isGeorgian) return ''
    if (isGeorgian) {
      return mkhedruliToLatinized(inputText)
    } else {
      return latinizedToMkhedruli(inputText)
    }
  }, [inputText, sourceLanguage])

  const handleTranslate = async () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }

    activeRequestRef.current?.abort()
    activeRequestRef.current = null
    const requestId = ++requestIdRef.current
    const provider = getProvider()
    const userApiKey = getApiKeyForProvider(provider)
    
    // Use an empty api_key when the user has not provided one; the backend can fall back to server-side credentials.
    const apiKey = SHOW_SETTINGS 
      ? userApiKey
      : ''

    if (usesEnglish && (selectedModel !== DEFAULT_MODEL || apiKey)) {
      setError(language === 'ka'
        ? 'ამ ენებს შორის თარგმნისთვის პარამეტრებში აირჩიეთ GPT-6 Astra და დატოვეთ API გასაღების ველი ცარიელი.'
        : 'For this language pair, choose GPT-6 Astra in Settings and leave the API key blank.')
      return
    }

    if (SHOW_SETTINGS && !selectedModelSupportsServerKey() && !userApiKey) {
      const providerName = provider === 'anthropic' ? 'Anthropic' : 'OpenAI'
      setError(`${t('noApiKey')} ${providerName} ${t('apiKey')}`)
      return
    }

    if (!inputText.trim()) {
      setError(t('enterSourceText'))
      return
    }

    if (inputText.length > 100) {
      setError(
        language === 'ka'
          ? `ტექსტი ძალიან გრძელია (${inputText.length} ${t('characters')}). გთხოვთ შეზღუდოთ შეყვანა 100 სიმბოლომდე უკეთესი თარგმანის ხარისხისთვის.`
          : `Text is too long (${inputText.length} ${t('characters')}). Please limit your input to 100 characters for better translation quality.`
      )
      return
    }

    if (sourceLanguage === targetLanguage) {
      setError(t('sourceAndTargetMustDiffer'))
      return
    }

    setAnswer(null)
    setError('')
    setLoading(true)

    const controller = new AbortController()
    activeRequestRef.current = controller

    const reasoningEffort = getReasoningEffortForModel(selectedModel)
    const requestBody = {
      prompt: promptFor(inputText,sourceLanguage),
      api_key: apiKey,
      source_language: apiCode(sourceLanguage),
      target_language: apiCode(targetLanguage),
      model: selectedModel,
      provider: provider,
      visitor_id: getAnonymousVisitorId(),
      ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {})
    }

    const timeoutId = setTimeout(() => {
      controller.abort()
      console.error('Request timed out after 1 minute')
    }, 60000) // 1 minute timeout

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://argo-translator.onrender.com'
      
      const response = await fetch(`${apiUrl}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      })

      if (!response.ok || !response.headers.get('content-type')?.includes('text/event-stream')) {
        throw new TranslationIssue('unavailable')
      }
      const body = await response.text()
      if (requestId !== requestIdRef.current) return
      if (controller.signal.aborted) throw new TranslationIssue('unavailable')
      const verified = parseTranslation(body, pair, requestBody.prompt,
        response.headers.get('X-Preview-Mode')==='dictionary')
      setAnswer({...verified,request})
    } catch (err) {
      if (requestId !== requestIdRef.current) return
      const reason=err instanceof TranslationIssue ? err.message : 'unavailable'
      const ka=language==='ka'
      setError(reason==='offline'
        ? (ka?'ამ ტექსტის თარგმნას ენობრივი მოდელი სჭირდება. ადგილობრივ ვერსიაში ის გამორთულია.':'This text needs a language model. The local preview only supports dictionary matches.')
        : reason==='busy'
          ? (ka?'ცოტა ხანში ხელახლა სცადეთ.':'Please try again in a moment.')
          : reason==='unverified'
            ? (ka?'თარგმანი ვერ გადავამოწმეთ. სცადეთ სხვა ფორმულირება.':'We couldn’t verify this translation. Try rephrasing the text.')
            : (ka?'თარგმნა ვერ მოხერხდა. სცადეთ ხელახლა.':'Translation unavailable. Please try again.'))
    } finally {
      clearTimeout(timeoutId)
      if (requestId === requestIdRef.current) {
        activeRequestRef.current = null
        setLoading(false)
      }
    }
  }

  translateRef.current = () => {
    void handleTranslate()
  }

  useEffect(() => {
    if (!preferencesReady) return

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }
    activeRequestRef.current?.abort()
    activeRequestRef.current = null
    requestIdRef.current += 1
    setLoading(false)
    setError('')
    setAnswer(null)

    if (!inputText.trim() || inputText.length > 100 || sourceLanguage === targetLanguage) {
      debounceTimerRef.current = null
      return
    }

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null
      translateRef.current()
    }, AUTO_TRANSLATE_DELAY_MS)

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
    }
  }, [inputText, preferencesReady, selectedModel, sourceLanguage, targetLanguage])

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort()
    }
  }, [])

  const handleInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return

    event.preventDefault()
    if (!loading) {
      translateRef.current()
    }
  }

  const clearSettings = () => {
    for (const key of ['mingrelian_source_lang','mingrelian_target_lang',MODEL_STORAGE_KEY,...LEGACY_API_KEY_STORAGE_KEYS]) localStorage.removeItem(key)

    setOpenaiKey('')
    setAnthropicKey('')
    setSelectedModel(DEFAULT_MODEL)
    setInputText('')
    setError('')
    setAnswer(null)
    setPairs({})
  }

  return (
    <>
      <Navbar 
        onSettingsClick={SHOW_SETTINGS ? () => setIsSettingsOpen(true) : undefined}
        hasApiKey={hasApiKey()}
        showSettings={SHOW_SETTINGS}
        translatorPage
        heading={heading}
        home={url('mingrelian',language)}
        switchTo={url(tool,language==='ka'?'en':'ka')}
      />
      
      {SHOW_SETTINGS && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          openaiKey={openaiKey}
          setOpenaiKey={setOpenaiKey}
          anthropicKey={anthropicKey}
          setAnthropicKey={setAnthropicKey}
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          models={models}
          onClearSettings={clearSettings}
        />
      )}

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div id="about">{children}</div>

        {/* Language Selector Bar */}
        <div className="language-strip mb-4 flex flex-col items-stretch justify-center gap-3 rounded-lg border border-[color:var(--border)] bg-[var(--surface)] px-4 py-3 sm:flex-row sm:items-center sm:gap-5">
          <div className="w-full sm:flex-1">
            <LanguageTabs pair={pair} side="from" pick={pick} />
          </div>

          <button
            onClick={() => {
              go({from:targetLanguage,to:sourceLanguage})

              // Swap text content if there's a result
              if (result) {
                setInputText(result.text)
                setAnswer(null)
              }
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-md border border-[color:var(--border)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            title={t('swapLanguages')}
            aria-label={t('swapLanguages')}
          >
            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </button>

          <div className="w-full sm:flex-1">
            <LanguageTabs pair={pair} side="to" pick={pick} />
          </div>
        </div>

        {/* Main Translation Interface */}
      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        {/* Input Section */}
        <div className="space-y-3">

          <div className="flex min-h-[292px] flex-col rounded-lg border border-[color:var(--border)] bg-[var(--surface)]">
            <div className="relative flex-1 px-5 pt-5">
              <textarea
                value={inputText}
                onChange={(e) => {
                  // Keep the direction of a draft when switching the interface language.
                  if (!pairs[tool]) setPairs(prev=>({...prev,[tool]:pair}))
                  setInputText(e.target.value)
                }}
                onKeyDown={handleInputKeyDown}
                placeholder={t('sourceTextPlaceholder')}
                aria-label={t('sourceText')}
                className="h-[212px] w-full resize-none border-0 bg-transparent p-0 text-base leading-7 text-[var(--foreground)] outline-none placeholder:text-[#959c98]"
              />
              {inputTransliteration && (
                <div className="pointer-events-none absolute bottom-2 left-5 right-5 rounded-md bg-[var(--surface-muted)] px-3 py-2 text-xs italic text-[var(--muted)]">
                  {inputTransliteration}
                </div>
              )}
            </div>
            {/* Character counter */}
            <div className="border-t border-[color:var(--border)] px-5 py-3 text-right">
              <span className={`text-xs ${inputText.length > 100 ? 'font-semibold text-red-700' : 'text-[var(--muted)]'}`}>
                {inputText.length}/100 {t('characters')}
              </span>
            </div>
          </div>
          
          {loading && (
            <div className="flex h-12 items-center justify-center gap-3 rounded-md border border-[color:var(--border)] bg-[var(--surface)]">
              <div className="flex gap-1">
                <div className="h-2 w-2 animate-bounce rounded-full bg-[var(--accent)]" style={{ animationDelay: '0ms' }}></div>
                <div className="h-2 w-2 animate-bounce rounded-full bg-[var(--accent)]" style={{ animationDelay: '150ms' }}></div>
                <div className="h-2 w-2 animate-bounce rounded-full bg-[var(--accent)]" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-sm font-medium text-[var(--muted)]">
                {t('translating')}...
              </span>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}
        </div>

        {/* Output Section */}
        <div>
          {result && (
            <div className="space-y-4">
              <div className="flex min-h-[292px] flex-col rounded-lg border border-[color:var(--border)] bg-[var(--surface)] p-5">
                <div className="mb-4 text-xs font-medium text-[var(--muted)]">
                  {names[language][targetLanguage]}{usesEnglish && (language === 'ka' ? ' · ინგლისურის გავლით' : ' · via English')}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="min-h-[170px] flex-1 whitespace-pre-wrap break-words pb-2 text-lg leading-relaxed text-[var(--foreground)]">
                    {result.text}
                  </div>
                  {result.secondary && (
                    <div className="rounded-md bg-[var(--surface-muted)] px-3 py-2 text-xs italic text-[var(--muted)]">
                      {result.secondary}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="flex min-h-[292px] items-center justify-center rounded-lg border border-[color:var(--border)] bg-[var(--surface)] px-5 text-center">
              <p className="text-sm text-[var(--muted)]">{t('translationWillAppear')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Contact Section */}
      <div id="feedback" className="mt-20 scroll-mt-24 border-t border-[color:var(--border)] pt-8 sm:mt-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[var(--foreground)]">
              {t('contactTitle')}
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {language === 'ka' ? t('contactMessage').replace('მეგრული მთარგმნელის', heading + 'ს') : t('contactMessage').replace(t('appTitle'),heading)}
            </p>
          </div>
          <a 
            href="mailto:konstantine@kahadze.com"
            className="inline-flex items-center gap-2 break-all text-sm font-medium text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)] sm:break-normal"
          >
            <svg className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="break-all">konstantine@kahadze.com</span>
          </a>
        </div>
      </div>
    </main>
    </>
  )
}
