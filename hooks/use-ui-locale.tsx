"use client"

import * as React from "react"
import type { UiLocale } from "@/lib/i18n/locale"
import {
  LOCALE_META,
  readUiLocaleCookie,
  serializeUiLocaleCookie,
} from "@/lib/i18n/locale"
import type { Translate } from "@/lib/i18n/message-types"
import { translate } from "@/lib/i18n/translate"

export type LocaleApi = {
  locale: UiLocale
  setLocale: (locale: UiLocale) => void
  t: Translate
}

const LocaleContext = React.createContext<LocaleApi | null>(null)

const listeners = new Set<() => void>()

function emitLocaleChange(): void {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): UiLocale {
  return readUiLocaleCookie(document.cookie)
}

function getServerSnapshot(): UiLocale {
  return "en"
}

export function syncLocaleDocument(locale: UiLocale): void {
  if (typeof document === "undefined") return

  const meta = LOCALE_META[locale]

  document.documentElement.lang = meta.htmlLang
  document.documentElement.dir = meta.dir
}

export function setUiLocale(locale: UiLocale): boolean {
  const current = readUiLocaleCookie(document.cookie)

  if (current === locale) return false

  document.cookie = serializeUiLocaleCookie(locale)
  syncLocaleDocument(locale)
  emitLocaleChange()

  return true
}

export function useUiLocale(): UiLocale {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function LocaleContextProvider({
  value,
  children,
}: {
  value: LocaleApi
  children: React.ReactNode
}) {
  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  )
}

export function useLocale(): LocaleApi {
  const context = React.useContext(LocaleContext)
  const locale = useUiLocale()

  if (context) return context

  return {
    locale,
    setLocale: setUiLocale,
    t: (key, values) => translate(locale, key, values),
  }
}
