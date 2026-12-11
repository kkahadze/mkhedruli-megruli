/** Apply the visible language gate and supported pair rules to saved preferences. */
export function isSavedLanguagePairEnabled(
  source: string | null,
  target: string | null,
  tsovaPreview: boolean
): boolean {
  const languages = ['english', 'georgian', 'mingrelian']
  if (tsovaPreview) languages.push('tsova_tush')
  return source !== null && target !== null &&
    languages.includes(source) && languages.includes(target) &&
    source !== target
}
