import {
  LOCALE_META,
  readUiLocaleCookie,
  serializeUiLocaleCookie,
  type UiLocale,
} from "@/lib/i18n/locale"

const listeners = new Set<() => void>()

function emitLocaleChange(): void {
  for (const listener of listeners) listener()
}

export function subscribeUiLocale(listener: () => void): () => void {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function readClientUiLocale(): UiLocale {
  return readUiLocaleCookie(document.cookie)
}

export function getServerUiLocale(): UiLocale {
  return "en"
}

export function syncLocaleDocument(locale: UiLocale): void {
  if (typeof document === "undefined") return

  const meta = LOCALE_META[locale]

  document.documentElement.lang = meta.htmlLang
  document.documentElement.dir = meta.dir
}

export function hydrateUiLocaleFromCookie(): void {
  syncLocaleDocument(readClientUiLocale())
  emitLocaleChange()
}

export function setUiLocale(locale: UiLocale): boolean {
  const current = readClientUiLocale()

  document.cookie = serializeUiLocaleCookie(locale)
  syncLocaleDocument(locale)
  emitLocaleChange()

  return current !== locale
}
