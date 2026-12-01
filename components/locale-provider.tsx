"use client"

import { useRouter } from "next/navigation"
import * as React from "react"
import {
  LocaleContextProvider,
  useUiLocale,
  type LocaleApi,
} from "@/hooks/use-ui-locale"
import { readUiLocaleCookie, type UiLocale } from "@/lib/i18n/locale"
import { setUiLocale, syncLocaleDocument } from "@/lib/i18n/locale-store"
import { translate } from "@/lib/i18n/translate"

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useUiLocale()
  const router = useRouter()

  React.useLayoutEffect(() => {
    syncLocaleDocument(readUiLocaleCookie(document.cookie))
  }, [])

  const setLocale = React.useCallback(
    (next: UiLocale) => {
      if (!setUiLocale(next)) return

      router.refresh()
    },
    [router]
  )

  const value = React.useMemo<LocaleApi>(
    () => ({
      locale,
      setLocale,
      t: (key, values) => translate(locale, key, values),
    }),
    [locale, setLocale]
  )

  return <LocaleContextProvider value={value}>{children}</LocaleContextProvider>
}
