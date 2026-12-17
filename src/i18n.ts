import { en } from './locales/en'
import { uk, type Dictionary, type TranslationKey } from './locales/uk'

export type Locale = 'uk' | 'en'

const dictionaries: Record<Locale, Dictionary> = {
  uk,
  en,
}

const STORAGE_KEY = 'ironband.locale'
const DEFAULT_LOCALE: Locale = 'uk'

let currentLocale: Locale = readStoredLocale()

function isLocale(value: string | null): value is Locale {
  return value !== null && Object.prototype.hasOwnProperty.call(dictionaries, value)
}

function readStoredLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLocale(saved)) return saved
  } catch {
    // Storage may be disabled.
  }
  return DEFAULT_LOCALE
}

export function getLocale(): Locale {
  return currentLocale
}

export function setLocale(locale: Locale): void {
  currentLocale = locale
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // Storage may be disabled.
  }
  applyTranslations()
}

export function t(key: TranslationKey): string {
  return dictionaries[currentLocale][key] ?? dictionaries[DEFAULT_LOCALE][key]
}

export function applyTranslations(root: ParentNode = document): void {
  document.documentElement.lang = currentLocale
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n as TranslationKey | undefined
    if (key && Object.prototype.hasOwnProperty.call(dictionaries[DEFAULT_LOCALE], key)) {
      el.textContent = t(key)
    }
  })
}