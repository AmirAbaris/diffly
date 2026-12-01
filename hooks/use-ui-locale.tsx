"use client"

import * as React from "react"
import {
  getServerUiLocale,
  readClientUiLocale,
  setUiLocale,
  subscribeUiLocale,
} from "@/lib/i18n/locale-store"
import type { UiLocale } from "@/lib/i18n/locale"
import type { Translate } from "@/lib/i18n/message-types"
import { translate } from "@/lib/i18n/translate"

export type LocaleApi = {
  locale: UiLocale
  setLocale: (locale: UiLocale) => void
  t: Translate
}

const LocaleContext = React.createContext<LocaleApi | null>(null)

export function useUiLocale(): UiLocale {
  return React.useSyncExternalStore(
    subscribeUiLocale,
    readClientUiLocale,
    getServerUiLocale
  )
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
